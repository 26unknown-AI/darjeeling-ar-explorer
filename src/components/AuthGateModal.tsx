import React, { useState } from 'react';
import { Compass, KeyRound, Mountain, UserPlus } from 'lucide-react';
import {
  AuthSession,
  isSupabaseConfigured,
  loginAccount,
  signUpAccount,
} from '../services/accountDb';
import { playSoundEffect } from '../engine/sfxAudio';
import { PlayerState } from '../types/game';

interface AuthGateModalProps {
  initialPlayer: PlayerState;
  soundEffectsEnabled: boolean;
  onAuthenticated: (session: AuthSession, loadedState?: PlayerState) => void;
}

export const AuthGateModal: React.FC<AuthGateModalProps> = ({
  initialPlayer,
  soundEffectsEnabled,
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
          void playSoundEffect('account-creation', soundEffectsEnabled);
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
    <div className="absolute inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-[#FAF7F2] p-6 text-slate-800 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-5">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-stone-300 bg-white text-emerald-800">
            <Mountain className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">
            Ghoom &amp; beyond: Darjeeling AR
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Sign in or create an explorer account to begin your Himalayan AR
            journey at 0 EXP &amp; 0 Coins.
          </p>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-stone-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition ${
              mode === 'signup'
                ? 'bg-slate-800 text-white'
                : 'text-slate-600 hover:bg-stone-100'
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
                ? 'bg-slate-800 text-white'
                : 'text-slate-600 hover:bg-stone-100'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Login
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Explorer Display Name
              </label>
              <input
                type="text"
                value={explorerName}
                onChange={(e) => setExplorerName(e.target.value)}
                placeholder="e.g. TenzingScout"
                maxLength={18}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-slate-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="scout@darjeeling.in"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-slate-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-800 py-3 text-sm font-bold text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            <Compass className="w-4 h-4" />
            {busy
              ? 'Connecting...'
              : mode === 'signup'
              ? 'Create Account & Continue'
              : 'Sign In & Continue'}
          </button>
        </form>

        <p className="mt-4 text-center text-[10px] text-slate-500">
          Storage:{' '}
          {isSupabaseConfigured()
            ? 'Supabase Cloud Sync Active'
            : 'Local Explorer Database (Offline-Safe Fallback)'}
        </p>
      </div>
    </div>
  );
};
