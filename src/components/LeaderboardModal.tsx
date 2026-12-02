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
  deleteAccountAndAllData,
  isSupabaseConfigured,
  logoutAccount,
} from '../services/accountDb';
import { LeaderboardEntry, PlayerState } from '../types/game';

interface LeaderboardModalProps {
  player: PlayerState;
  session: AuthSession | null;
  onUpdateName: (name: string) => void;
  onLoggedOut: () => void;
  onAccountDeleted: () => void;
  onClose: () => void;
}

const MOCK_EXPLORERS: LeaderboardEntry[] = [
  { id: 'npc-1', name: 'Tenzing_Mist', exp: 1420, coins: 480, pages: 42 },
  { id: 'npc-2', name: 'Kurseong_Walker', exp: 980, coins: 310, pages: 28 },
  { id: 'npc-3', name: 'ToyTrain_99', exp: 640, coins: 225, pages: 19 },
  { id: 'npc-4', name: 'TeaLeaf_Scout', exp: 390, coins: 140, pages: 11 },
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  player,
  session,
  onUpdateName,
  onLoggedOut,
  onAccountDeleted,
  onClose,
}) => {
  const [tab, setTab] = useState<'account' | 'history' | 'rankings'>('account');
  const [editingName, setEditingName] = useState(player.name);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const unlockedPagesTotal = Object.values(player.unlockedPagesBySite).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  const entries: LeaderboardEntry[] = [
    ...MOCK_EXPLORERS,
    {
      id: 'self',
      name: player.name,
      exp: player.exp,
      coins: player.coins,
      pages: unlockedPagesTotal,
      isSelf: true,
    },
  ].sort((a, b) => b.exp - a.exp);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = editingName.trim();
    if (trimmed) onUpdateName(trimmed.slice(0, 18));
  };

  const handleLogout = async () => {
    setBusy(true);
    await logoutAccount(session);
    setBusy(false);
    onLoggedOut();
  };

  const handleDelete = async () => {
    setBusy(true);
    await deleteAccountAndAllData(session);
    setBusy(false);
    setConfirmDelete(false);
    onAccountDeleted();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="hud-glass rounded-3xl max-w-md w-full p-5 text-slate-100 shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">
              Account &amp; Play History
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 bg-slate-900/90 p-1 rounded-2xl mb-4 text-xs font-semibold">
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
        </div>

        {tab === 'account' && (
          <div className="space-y-3 overflow-y-auto pr-1">
            <div className="text-[11px] text-slate-400 bg-slate-900/70 border border-slate-800 rounded-xl px-3 py-2">
              Database:{' '}
              <span className="text-emerald-300 font-semibold">
                {isSupabaseConfigured()
                  ? 'Supabase Cloud Connected'
                  : 'Local Explorer Database (Offline-Safe Fallback)'}
              </span>
            </div>

            {session && (
              <div className="bg-slate-900/80 border border-slate-700/70 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2.5">
                  <UserCheck className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="text-sm font-bold text-white">
                      {player.name}
                    </div>
                    <div className="text-xs text-slate-400">{session.email}</div>
                  </div>
                </div>

                <form onSubmit={handleSaveName} className="flex gap-2">
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    maxLength={18}
                    placeholder="Display name"
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300"
                  >
                    Rename
                  </button>
                </form>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleLogout}
                    className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Log Out
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmDelete(true)}
                    className="flex-1 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 hover:bg-rose-500/25 text-xs font-semibold text-rose-300 flex items-center justify-center gap-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Account &amp; Data
                  </button>
                </div>

                {confirmDelete && (
                  <div className="bg-rose-950/60 border border-rose-500/50 rounded-xl p-3 space-y-2">
                    <p className="text-xs text-rose-200">
                      This permanently wipes your profile, play history, and
                      account and returns to the login screen.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleDelete}
                        className="flex-1 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-bold hover:bg-rose-400"
                      >
                        Confirm Wipe &amp; Delete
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
            )}
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {player.playHistory.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                <History className="w-6 h-6 mx-auto mb-2 opacity-60" />
                No play sessions yet. Collect items or scan a site!
              </div>
            ) : (
              player.playHistory.map((item) => (
                <div
                  key={item.id}
                  className="px-3 py-2.5 rounded-xl bg-slate-900/75 border border-slate-800 text-xs space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white truncate">
                      {item.summary}
                    </span>
                    <div className="flex items-center gap-2 shrink-0 text-[11px] font-semibold">
                      {item.expEarned > 0 && (
                        <span className="text-sky-300">
                          +{item.expEarned} EXP
                        </span>
                      )}
                      {item.coinsEarned > 0 && (
                        <span className="text-amber-300">
                          +{item.coinsEarned} C
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center justify-between">
                    <span>
                      {item.locationName} • {item.itemsClaimed} item(s)
                    </span>
                    <span>{new Date(item.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'rankings' && (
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
                      {entry.pages}/100 Archival Pages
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
        )}
      </div>
    </div>
  );
};
