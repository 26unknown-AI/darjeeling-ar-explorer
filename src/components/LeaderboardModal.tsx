import React, { useState } from 'react';
import { Award, Coins, Sparkles, X } from 'lucide-react';
import { LeaderboardEntry, PlayerState } from '../types/game';

interface LeaderboardModalProps {
  player: PlayerState;
  onUpdateName: (name: string) => void;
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
  onUpdateName,
  onClose,
}) => {
  const [editingName, setEditingName] = useState(player.name);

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

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="hud-glass rounded-3xl max-w-md w-full p-5 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Explorer Rankings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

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
      </div>
    </div>
  );
};
