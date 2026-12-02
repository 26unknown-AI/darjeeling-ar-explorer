import React from 'react';
import { BookOpen, Coffee, Puzzle } from 'lucide-react';

interface HUDDockProps {
  completedPuzzlesCount: number;
  totalPuzzles: number;
  unlockedPagesCount: number;
  totalPages: number;
  onOpenTeaMood: () => void;
  onOpenPuzzle: () => void;
  onOpenScrolls: () => void;
}

const dockButtonClass =
  'flex min-w-[82px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-slate-700 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 sm:min-w-[108px]';

export const HUDDock: React.FC<HUDDockProps> = ({
  completedPuzzlesCount,
  totalPuzzles,
  unlockedPagesCount,
  totalPages,
  onOpenTeaMood,
  onOpenPuzzle,
  onOpenScrolls,
}) => (
  <nav
    aria-label="Game tabs"
    className="absolute bottom-3 left-1/2 z-30 flex w-[min(100%-1rem,380px)] -translate-x-1/2 items-stretch gap-1 rounded-2xl border border-stone-200 bg-[#FAF7F2]/95 p-1.5 shadow-2xl backdrop-blur-md sm:bottom-4 sm:w-auto sm:gap-2 sm:p-2"
  >
    <button
      type="button"
      onClick={onOpenTeaMood}
      className={dockButtonClass}
    >
      <Coffee className="h-6 w-6 text-emerald-700" />
      <span className="text-xs font-bold sm:text-sm">Tea</span>
      <span className="text-[9px] text-slate-500 sm:text-[10px]">
        Weather match
      </span>
    </button>
    <button
      type="button"
      onClick={onOpenPuzzle}
      className={dockButtonClass}
    >
      <Puzzle className="h-6 w-6 text-violet-700" />
      <span className="text-xs font-bold sm:text-sm">Puzzle</span>
      <span className="text-[9px] text-slate-500 sm:text-[10px]">
        {completedPuzzlesCount}/{totalPuzzles} restored
      </span>
    </button>
    <button
      type="button"
      onClick={onOpenScrolls}
      className={dockButtonClass}
    >
      <BookOpen className="h-6 w-6 text-amber-800" />
      <span className="text-xs font-bold sm:text-sm">Scroll</span>
      <span className="text-[9px] text-slate-500 sm:text-[10px]">
        {unlockedPagesCount}/{totalPages} pages
      </span>
    </button>
  </nav>
);
