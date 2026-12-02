import { PlayerState, PlayHistoryEntry } from '../types/game';

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  accessToken?: string;
  provider: 'supabase' | 'local';
}

interface LocalAccountRecord {
  userId: string;
  email: string;
  passwordHash: string;
  name: string;
  playerState: PlayerState;
}

const ACCOUNTS_KEY = 'darjeeling_ar_local_accounts_v1';
const SESSION_KEY = 'darjeeling_ar_auth_session_v1';

const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env;
const SUPABASE_URL = metaEnv?.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = metaEnv?.VITE_SUPABASE_ANON_KEY;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(password);
}

function loadLocalAccounts(): Record<string, LocalAccountRecord> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LocalAccountRecord>) : {};
  } catch {
    return {};
  }
}

function saveLocalAccounts(accounts: Record<string, LocalAccountRecord>): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

function saveSession(session: AuthSession | null): void {
  try {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function supabaseFetch(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<Response> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY!,
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return fetch(`${SUPABASE_URL}${path}`, { ...options, headers });
}

export async function signUpAccount(
  email: string,
  password: string,
  name: string,
  initialPlayer: PlayerState
): Promise<{ session: AuthSession; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim() || 'HimalayanScout';

  if (isSupabaseConfigured()) {
    try {
      const res = await supabaseFetch('/auth/v1/signup', {
        method: 'POST',
        body: JSON.stringify({
          email: cleanEmail,
          password,
          data: { name: cleanName },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        return {
          session: { userId: '', email: cleanEmail, name: cleanName, provider: 'supabase' },
          error: json.msg || json.error_description || 'Sign-up failed.',
        };
      }
      const userId = json.user?.id || json.id || `sb-${Date.now()}`;
      const accessToken = json.access_token as string | undefined;
      if (accessToken) {
        await supabaseFetch(
          '/rest/v1/profiles',
          {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates' },
            body: JSON.stringify({
              id: userId,
              name: cleanName,
              exp: initialPlayer.exp,
              coins: initialPlayer.coins,
              unlocked_scroll_ids: initialPlayer.unlockedScrollIds,
            }),
          },
          accessToken
        ).catch(() => {});
      }
      const session: AuthSession = {
        userId,
        email: cleanEmail,
        name: cleanName,
        accessToken,
        provider: 'supabase',
      };
      saveSession(session);
      return { session };
    } catch {
      // Fall through to local fallback if offline
    }
  }

  const accounts = loadLocalAccounts();
  if (accounts[cleanEmail]) {
    return {
      session: { userId: '', email: cleanEmail, name: cleanName, provider: 'local' },
      error: 'An account with this email already exists.',
    };
  }

  const passwordHash = await hashPassword(password);
  const userId = `local-${Date.now()}`;
  accounts[cleanEmail] = {
    userId,
    email: cleanEmail,
    passwordHash,
    name: cleanName,
    playerState: { ...initialPlayer, name: cleanName },
  };
  saveLocalAccounts(accounts);

  const session: AuthSession = {
    userId,
    email: cleanEmail,
    name: cleanName,
    provider: 'local',
  };
  saveSession(session);
  return { session };
}

export async function loginAccount(
  email: string,
  password: string
): Promise<{ session: AuthSession | null; loadedState?: PlayerState; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    try {
      const res = await supabaseFetch('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        return {
          session: null,
          error: json.error_description || json.msg || 'Invalid email or password.',
        };
      }
      const userId = json.user?.id as string;
      const accessToken = json.access_token as string;
      const name =
        (json.user?.user_metadata?.name as string | undefined) ||
        cleanEmail.split('@')[0];
      const session: AuthSession = {
        userId,
        email: cleanEmail,
        name,
        accessToken,
        provider: 'supabase',
      };
      saveSession(session);
      return { session };
    } catch {
      // Fall through to local fallback
    }
  }

  const accounts = loadLocalAccounts();
  const rec = accounts[cleanEmail];
  if (!rec) {
    return { session: null, error: 'Account not found.' };
  }
  const passwordHash = await hashPassword(password);
  if (rec.passwordHash !== passwordHash) {
    return { session: null, error: 'Incorrect password.' };
  }

  const session: AuthSession = {
    userId: rec.userId,
    email: rec.email,
    name: rec.name,
    provider: 'local',
  };
  saveSession(session);
  return { session, loadedState: rec.playerState };
}

export async function syncAccountState(
  session: AuthSession | null,
  playerState: PlayerState,
  latestHistoryEntry?: PlayHistoryEntry
): Promise<void> {
  if (!session) return;

  if (session.provider === 'supabase' && session.accessToken && isSupabaseConfigured()) {
    try {
      await supabaseFetch(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(session.userId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            name: playerState.name,
            exp: playerState.exp,
            coins: playerState.coins,
            unlocked_scroll_ids: playerState.unlockedScrollIds,
          }),
        },
        session.accessToken
      );
      if (latestHistoryEntry) {
        await supabaseFetch(
          '/rest/v1/play_history',
          {
            method: 'POST',
            body: JSON.stringify({
              id: latestHistoryEntry.id,
              user_id: session.userId,
              type: latestHistoryEntry.type,
              title: latestHistoryEntry.title,
              exp_delta: latestHistoryEntry.expDelta ?? 0,
              coins_delta: latestHistoryEntry.coinsDelta ?? 0,
              created_at: new Date(latestHistoryEntry.timestamp).toISOString(),
            }),
          },
          session.accessToken
        );
      }
    } catch {
      // Ignore network errors during background sync
    }
  }

  const accounts = loadLocalAccounts();
  if (accounts[session.email]) {
    accounts[session.email].name = playerState.name;
    accounts[session.email].playerState = playerState;
    saveLocalAccounts(accounts);
  }
}

export async function logoutAccount(session: AuthSession | null): Promise<void> {
  if (session?.provider === 'supabase' && session.accessToken && isSupabaseConfigured()) {
    await supabaseFetch(
      '/auth/v1/logout',
      { method: 'POST' },
      session.accessToken
    ).catch(() => {});
  }
  saveSession(null);
}

export async function deleteAccount(session: AuthSession | null): Promise<void> {
  if (session?.provider === 'supabase' && session.accessToken && isSupabaseConfigured()) {
    try {
      await supabaseFetch(
        `/rest/v1/play_history?user_id=eq.${encodeURIComponent(session.userId)}`,
        { method: 'DELETE' },
        session.accessToken
      );
      await supabaseFetch(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(session.userId)}`,
        { method: 'DELETE' },
        session.accessToken
      );
      await supabaseFetch(
        '/rest/v1/rpc/delete_user_account',
        { method: 'POST' },
        session.accessToken
      ).catch(() => {});
    } catch {
      // Continue clearing local session & records
    }
  }

  if (session) {
    const accounts = loadLocalAccounts();
    delete accounts[session.email];
    saveLocalAccounts(accounts);
  }
  saveSession(null);
}
