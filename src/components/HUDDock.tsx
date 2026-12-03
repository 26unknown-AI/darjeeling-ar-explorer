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
  'flex min-w-[76px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1.5 text-slate-700 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 sm:min-w-[100px] sm:px-2';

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
    aria-label="Missions"
    className="absolute bottom-3 left-1/2 z-30 flex w-[min(100%-1rem,480px)] -translate-x-1/2 flex-col rounded-2xl border border-stone-200 bg-[#FAF7F2]/95 p-1 shadow-2xl backdrop-blur-md sm:bottom-4 sm:p-1.5"
  >
    <h2 className="px-2 pt-1 text-center text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
      Missions
    </h2>
    <div role="tablist" aria-label="Mission sub-tabs" className="flex items-stretch gap-1 sm:gap-2">
      <button
        type="button"
        role="tab"
        onClick={onOpenTeaMood}
        className={dockButtonClass}
      >
        <Coffee className="h-5 w-5 text-emerald-700" />
        <span className="text-[11px] font-bold sm:text-sm">Tea</span>
        <span className="text-[9px] text-slate-500 sm:text-[10px]">
          Weather match
        </span>
      </button>
      <button
        type="button"
        role="tab"
        onClick={onOpenPuzzle}
        className={dockButtonClass}
      >
        <Puzzle className="h-5 w-5 text-violet-700" />
        <span className="text-[11px] font-bold sm:text-sm">Puzzle</span>
        <span className="text-[9px] text-slate-500 sm:text-[10px]">
          {completedPuzzlesCount}/{totalPuzzles} restored
        </span>
      </button>
      <button
        type="button"
        role="tab"
        onClick={onOpenScrolls}
        className={dockButtonClass}
      >
        <BookOpen className="h-5 w-5 text-amber-800" />
        <span className="text-[11px] font-bold sm:text-sm">Scroll</span>
        <span className="text-[9px] text-slate-500 sm:text-[10px]">
          {unlockedPagesCount}/{totalPages} pages
        </span>
      </button>
    </div>
  </nav>
);
