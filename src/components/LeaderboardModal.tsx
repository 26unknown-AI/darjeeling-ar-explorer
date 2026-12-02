import React, { useState } from 'react';
import {
  Award,
  Coins,
  History,
  LogOut,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AuthSession,
  deleteAccount,
  isSupabaseConfigured,
  loginAccount,
  logoutAccount,
  signUpAccount,
} from '../services/accountDb';
import { LeaderboardEntry, PlayerState } from '../types/game';

interface LeaderboardModalProps {
  player: PlayerState;
  session: AuthSession | null;
  onUpdateName: (name: string) => void;
  onAuthChange: (session: AuthSession | null, loadedState?: PlayerState) => void;
  onAccountDeleted: () => void;
  onClose: () => void;
}

const MOCK_EXPLORERS: LeaderboardEntry[] = [
  { id: 'npc-1', name: 'Tenzing_Mist', exp: 1420, coins: 480, scrolls: 9 },
  { id: 'npc-2', name: 'Kurseong_Walker', exp: 980, coins: 310, scrolls: 7 },
  { id: 'npc-3', name: 'ToyTrain_99', exp: 640, coins: 225, scrolls: 5 },
  { id: 'npc-4', name: 'TeaLeaf_Scout', exp: 390, coins: 140, scrolls: 3 },
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  player,
  session,
  onUpdateName,
  onAuthChange,
  onAccountDeleted,
  onClose,
}) => {
  const [tab, setTab] = useState<'rankings' | 'account' | 'history'>('rankings');
  const [editingName, setEditingName] = useState(player.name);

  // Auth form state
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signupName, setSignupName] = useState(player.name);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const entries: LeaderboardEntry[] = [
    ...MOCK_EXPLORERS,
    {
      id: 'self',
      name: player.name,
      exp: player.exp,
      coins: player.coins,
      scrolls: player.unlockedScrollIds.length,
      isSelf: true,
    },
  ].sort((a, b) => b.exp - a.exp);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = editingName.trim();
    if (trimmed) onUpdateName(trimmed.slice(0, 18));
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!email.trim() || password.length < 6) {
      setAuthError('Enter a valid email and a password (min 6 characters).');
      return;
    }
    setAuthBusy(true);
    try {
      if (authMode === 'signup') {
        const res = await signUpAccount(email, password, signupName, player);
        if (res.error) {
          setAuthError(res.error);
        } else {
          onAuthChange(res.session);
          setPassword('');
        }
      } else {
        const res = await loginAccount(email, password);
        if (res.error || !res.session) {
          setAuthError(res.error ?? 'Login failed.');
        } else {
          onAuthChange(res.session, res.loadedState);
          setPassword('');
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    setAuthBusy(true);
    await logoutAccount(session);
    onAuthChange(null);
    setAuthBusy(false);
  };

  const handleDelete = async () => {
    setAuthBusy(true);
    await deleteAccount(session);
    setConfirmDelete(false);
    setAuthBusy(false);
    onAccountDeleted();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="hud-glass rounded-3xl max-w-md w-full p-5 text-slate-100 shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Explorer Hub</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-slate-900/90 p-1 rounded-2xl mb-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('rankings')}
            className={`py-1.5 rounded-xl transition ${
              tab === 'rankings'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Rankings
          </button>
          <button
            type="button"
            onClick={() => setTab('account')}
            className={`py-1.5 rounded-xl transition ${
              tab === 'account'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Account
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`py-1.5 rounded-xl transition ${
              tab === 'history'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            History ({player.playHistory.length})
          </button>
        </div>

        {tab === 'rankings' && (
          <>
            <form onSubmit={handleSaveName} className="flex gap-2 mb-4">
              <input
                type="text"
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                maxLength={18}
                placeholder="Explorer name"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300 transition"
              >
                Save
              </button>
            </form>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {entries.map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border ${
                    entry.isSelf
                      ? 'bg-amber-400/15 border-amber-400/50'
                      : 'bg-slate-900/70 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400 w-5">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-white">
                        {entry.name} {entry.isSelf && '(You)'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {entry.scrolls} Scrolls unlocked
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-semibold">
                    <span className="text-sky-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {entry.exp}
                    </span>
                    <span className="text-amber-300 flex items-center gap-1">
                      <Coins className="w-3 h-3" />
                      {entry.coins}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'account' && (
          <div className="space-y-3 overflow-y-auto pr-1">
            <div className="text-[11px] text-slate-400 bg-slate-900/70 border border-slate-800 rounded-xl px-3 py-2">
              Database:{' '}
              <span className="text-emerald-300 font-semibold">
                {isSupabaseConfigured()
                  ? 'Supabase Cloud Connected'
                  : 'Local Account Storage (Offline-Safe Fallback)'}
              </span>
            </div>

            {session ? (
              <div className="bg-slate-900/80 border border-slate-700/70 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2.5">
                  <UserCheck className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="text-sm font-bold text-white">
                      {session.name}
                    </div>
                    <div className="text-xs text-slate-400">{session.email}</div>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleLogout}
                    className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Log Out
                  </button>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => setConfirmDelete(true)}
                    className="flex-1 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 hover:bg-rose-500/25 text-xs font-semibold text-rose-300 flex items-center justify-center gap-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Account
                  </button>
                </div>

                {confirmDelete && (
                  <div className="bg-rose-950/60 border border-rose-500/50 rounded-xl p-3 space-y-2">
                    <p className="text-xs text-rose-200">
                      Permanently delete your profile, play history, and account?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={handleDelete}
                        className="flex-1 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-bold hover:bg-rose-400"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="flex-1 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-2.5">
                <div className="flex gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError(null);
                    }}
                    className={`flex-1 py-1.5 rounded-xl border ${
                      authMode === 'login'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthError(null);
                    }}
                    className={`flex-1 py-1.5 rounded-xl border ${
                      authMode === 'signup'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {authMode === 'signup' && (
                  <input
                    type="text"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Explorer Name"
                    maxLength={18}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                )}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />

                {authError && (
                  <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl px-3 py-2">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300 transition disabled:opacity-50"
                >
                  {authBusy
                    ? 'Please wait...'
                    : authMode === 'signup'
                    ? 'Create Explorer Account'
                    : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {player.playHistory.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                <History className="w-6 h-6 mx-auto mb-2 opacity-60" />
                No play history yet. Collect items or scan a landmark!
              </div>
            ) : (
              player.playHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/75 border border-slate-800 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-semibold text-white truncate">
                      {item.title}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[11px] font-semibold">
                    {item.expDelta ? (
                      <span className="text-sky-300">+{item.expDelta} EXP</span>
                    ) : null}
                    {item.coinsDelta ? (
                      <span className="text-amber-300">
                        +{item.coinsDelta} C
                      </span>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
