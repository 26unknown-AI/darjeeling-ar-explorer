import React, { useState } from 'react';
import { Compass, KeyRound, Mountain, UserPlus } from 'lucide-react';
import {
  AuthSession,
  isSupabaseConfigured,
  loginAccount,
  signUpAccount,
} from '../services/accountDb';
import { PlayerState } from '../types/game';

interface AuthGateModalProps {
  initialPlayer: PlayerState;
  onAuthenticated: (session: AuthSession, loadedState?: PlayerState) => void;
}

export const AuthGateModal: React.FC<AuthGateModalProps> = ({
  initialPlayer,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [explorerName, setExplorerName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim()) {
      setError('Please enter your email or username.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const res = await signUpAccount(
          identifier,
          password,
          explorerName || identifier.split('@')[0],
          initialPlayer
        );
        if (res.error) {
          setError(res.error);
        } else {
          onAuthenticated(res.session);
        }
      } else {
        const res = await loginAccount(identifier, password);
        if (res.error || !res.session) {
          setError(res.error ?? 'Login failed.');
        } else {
          onAuthenticated(res.session, res.loadedState);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-slate-950 via-teal-950/90 to-slate-950 flex items-center justify-center p-4 overflow-y-auto">
      <div className="hud-glass rounded-3xl max-w-md w-full p-6 text-slate-100 shadow-2xl border border-amber-400/20">
        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 mb-3">
            <Mountain className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Ghoom &amp; Beyond: Darjeeling AR
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Sign in or create an explorer account to begin your Himalayan AR
            journey at 0 EXP &amp; 0 Coins.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-slate-900/90 p-1 rounded-2xl mb-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition ${
              mode === 'signup'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Create Account
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition ${
              mode === 'login'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Login
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Explorer Display Name
              </label>
              <input
                type="text"
                value={explorerName}
                onChange={(e) => setExplorerName(e.target.value)}
                placeholder="e.g. TenzingScout"
                maxLength={18}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="scout@darjeeling.in"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          {error && (
            <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-2xl bg-amber-400 text-slate-950 text-sm font-bold hover:bg-amber-300 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Compass className="w-4 h-4" />
            {busy
              ? 'Connecting...'
              : mode === 'signup'
              ? 'Create Account & Enter AR'
              : 'Sign In & Resume Journey'}
          </button>
        </form>

        <p className="text-[10px] text-center text-slate-400 mt-4">
          Storage:{' '}
          {isSupabaseConfigured()
            ? 'Supabase Cloud Sync Active'
            : 'Local Explorer Database (Offline-Safe Fallback)'}
        </p>
      </div>
    </div>
  );
};
