import React from 'react';
import { BookOpen, Puzzle } from 'lucide-react';

interface HUDDockProps {
  collectedPiecesCount: number;
  unlockedScrollsCount: number;
  totalScrolls: number;
  onOpenPuzzle: () => void;
  onOpenScrolls: () => void;
}

export const HUDDock: React.FC<HUDDockProps> = ({
  collectedPiecesCount,
  unlockedScrollsCount,
  totalScrolls,
  onOpenPuzzle,
  onOpenScrolls,
}) => {
  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-4">
      <button
        onClick={onOpenPuzzle}
        className="hud-glass rounded-2xl px-4 py-2.5 flex items-center gap-2.5 hover:bg-slate-800/80 transition shadow-xl"
      >
        <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300">
          <Puzzle className="w-5 h-5" />
        </div>
        <div className="text-left leading-tight">
          <div className="text-xs font-semibold text-white">Puzzle Vault</div>
          <div className="text-[11px] text-purple-300">{collectedPiecesCount}/9 Pieces</div>
        </div>
      </button>

      <button
        onClick={onOpenScrolls}
        className="hud-glass rounded-2xl px-4 py-2.5 flex items-center gap-2.5 hover:bg-slate-800/80 transition shadow-xl"
      >
        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
          <BookOpen className="w-5 h-5" />
        </div>
        <div className="text-left leading-tight">
          <div className="text-xs font-semibold text-white">Scroll Journal</div>
          <div className="text-[11px] text-emerald-300">
            {unlockedScrollsCount}/{totalScrolls} Sites
          </div>
        </div>
      </button>
    </div>
  );
};
