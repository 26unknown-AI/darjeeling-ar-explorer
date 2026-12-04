import React, { useState } from 'react';
import {
  Award,
  Coins,
  Grip,
  LogOut,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useDraggablePanel } from '../hooks/useDraggablePanel';
import {
  AuthSession,
  deleteAccountAndAllData,
  isSupabaseConfigured,
  logoutAccount,
} from '../services/accountDb';
import {
  SCROLL_JOURNAL_PAGE_COUNT,
  SCROLL_JOURNAL_SITES,
} from '../data/darjeelingSites';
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
  const [tab, setTab] = useState<'account' | 'rankings'>('account');
  const [editingName, setEditingName] = useState(player.name);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const { panelRef, dragStyle, dragHandleProps } =
    useDraggablePanel<HTMLDivElement>();

  const unlockedPagesTotal = SCROLL_JOURNAL_SITES.reduce(
    (sum, site) =>
      sum +
      (player.unlockedPagesBySite[site.id] ?? []).filter(
        (pageNumber) =>
          pageNumber >= 1 && pageNumber <= SCROLL_JOURNAL_PAGE_COUNT
      ).length,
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
    <div className="absolute inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-md">
      <div
        ref={panelRef}
        style={dragStyle}
        className="flex max-h-[calc(100%_-_1rem)] w-full max-w-md flex-col overflow-y-auto rounded-3xl border border-white/15 bg-slate-950/90 p-5 text-white shadow-2xl backdrop-blur-xl"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              {...dragHandleProps}
              aria-label="Drag Account panel"
              title="Drag to reposition Account"
              className="touch-none cursor-grab rounded-lg p-1 text-slate-400 hover:bg-white/10 active:cursor-grabbing"
            >
              <Grip className="h-4 w-4" />
            </button>
            <Award className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold text-white sm:text-base">
                Explorer Account
              </h2>
              <p className="text-[10px] font-semibold text-slate-300 sm:text-xs">
                Ghoom &amp; beyond: Darjeeling AR
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-300 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('account')}
            className={`py-1.5 rounded-xl transition ${
              tab === 'account'
                ? 'bg-white/15 text-white'
                  : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Account
          </button>
          <button
            type="button"
            onClick={() => setTab('rankings')}
            className={`py-1.5 rounded-xl transition ${
              tab === 'rankings'
                ? 'bg-white/15 text-white'
                  : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Rankings
          </button>
        </div>

        {tab === 'account' && (
          <div className="space-y-3 overflow-y-auto pr-1">
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-slate-300">
              Database:{' '}
              <span className="font-semibold text-emerald-300">
                {isSupabaseConfigured()
                  ? 'Supabase Cloud Connected'
                  : 'Local Explorer Database (Offline-Safe Fallback)'}
              </span>
            </div>

            {session && (
              <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2.5">
                  <UserCheck className="w-5 h-5 text-emerald-700" />
                  <div>
                    <div                     className="text-sm font-bold text-white">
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
                    className="flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
                  >
                    Rename
                  </button>
                </form>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleLogout}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Log Out
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmDelete(true)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/10 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Account &amp; Data
                  </button>
                </div>

                {confirmDelete && (
                  <div className="space-y-2 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3">
                    <p className="text-xs text-rose-100">
                      This permanently wipes your profile, play history, and
                      account and returns to the login screen.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleDelete}
                        className="flex-1 rounded-lg bg-rose-700 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
                      >
                        Confirm Wipe &amp; Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="flex-1 rounded-lg border border-white/15 bg-white/5 py-1.5 text-xs text-slate-200"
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

        {tab === 'rankings' && (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {entries.map((entry, idx) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border ${
                  entry.isSelf
                    ? 'border-amber-300/30 bg-amber-400/10'
                    : 'border-white/10 bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 text-xs font-bold text-slate-400">
                    #{idx + 1}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-white sm:text-sm">
                      {entry.name} {entry.isSelf && '(You)'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {entry.pages} Journal Pages
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="flex items-center gap-1 text-sky-200">
                    <Sparkles className="w-3 h-3" />
                    {entry.exp}
                  </span>
                  <span className="flex items-center gap-1 text-amber-200">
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
