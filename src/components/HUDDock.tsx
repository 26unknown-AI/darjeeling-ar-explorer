import React from 'react';
import { BookOpen, Puzzle } from 'lucide-react';

interface HUDDockProps {
  completedPuzzlesCount: number;
  totalPuzzles: number;
  unlockedPagesCount: number;
  totalPages: number;
  onOpenPuzzle: () => void;
  onOpenScrolls: () => void;
}

export const HUDDock: React.FC<HUDDockProps> = ({
  completedPuzzlesCount,
  totalPuzzles,
  unlockedPagesCount,
  totalPages,
  onOpenPuzzle,
  onOpenScrolls,
}) => {
  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 sm:gap-4">
      <button
        onClick={onOpenPuzzle}
        className="hud-glass rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-slate-800/80 transition shadow-xl"
      >
        <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300">
          <Puzzle className="w-5 h-5" />
        </div>
        <div className="text-left leading-tight">
          <div className="text-xs font-semibold text-white">Vintage Puzzles</div>
          <div className="text-[11px] text-purple-300">
            {completedPuzzlesCount}/{totalPuzzles} Solved
          </div>
        </div>
      </button>

      <button
        onClick={onOpenScrolls}
        className="hud-glass rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-slate-800/80 transition shadow-xl"
      >
        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
          <BookOpen className="w-5 h-5" />
        </div>
        <div className="text-left leading-tight">
          <div className="text-xs font-semibold text-white">Scroll Journal</div>
          <div className="text-[11px] text-emerald-300">
            {unlockedPagesCount}/{totalPages} Pages
          </div>
        </div>
      </button>
    </div>
  );
};
