import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Grip,
  MapPinned,
  Puzzle,
  Sparkles,
} from 'lucide-react';
import { PlayerState } from '../types/game';
import { useDraggablePanel } from '../hooks/useDraggablePanel';

interface ProgressPanelProps {
  player: PlayerState;
  completedPuzzles: number;
  totalPuzzles: number;
  collectedJigsawPieces: number;
  unlockedPages: number;
  totalPages: number;
  expanded: boolean;
  onToggle: () => void;
}

export const ProgressPanel: React.FC<ProgressPanelProps> = ({
  player,
  completedPuzzles,
  totalPuzzles,
  collectedJigsawPieces,
  unlockedPages,
  totalPages,
  expanded,
  onToggle,
}) => {
  const { panelRef, dragStyle, dragHandleProps } =
    useDraggablePanel<HTMLElement>('right', expanded);

  return (
    <aside
      ref={panelRef}
      aria-label="Your Progress"
      data-panel-region="right"
      className={`absolute right-3 top-1/2 z-30 max-h-[78dvh] overflow-hidden rounded-2xl border border-white/15 bg-slate-950/75 text-white shadow-2xl backdrop-blur-xl ${
        expanded ? 'w-[calc(100%_-_6.5rem)]' : 'w-16'
      }`}
      style={dragStyle}
    >
      <header className="flex items-center justify-between gap-1 border-b border-white/10 p-2">
        {expanded ? (
          <>
            <button
              type="button"
              {...dragHandleProps}
              className="flex min-w-0 flex-1 touch-none cursor-grab items-center gap-2 rounded-xl px-1 py-1 text-left active:cursor-grabbing"
              aria-label="Drag Your Progress panel"
              title="Drag to reposition your progress"
            >
              <Grip className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate text-xs font-bold uppercase tracking-wider">
                Your Progress
              </span>
            </button>
            <button
              type="button"
              onClick={onToggle}
              aria-expanded="true"
              aria-label="Collapse Your Progress panel"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              {...dragHandleProps}
              aria-label="Drag Your Progress panel"
              title="Drag to reposition Your Progress"
              className="flex h-5 w-5 touch-none items-center justify-center rounded-md text-slate-400"
            >
              <Grip className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggle}
              aria-expanded="false"
              aria-label="Expand Your Progress panel"
              className="flex h-5 w-5 items-center justify-center rounded-md text-slate-300 hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </>
        )}
      </header>
      {expanded && (
        <div className="max-h-[calc(78dvh_-_3.5rem)] space-y-3 overflow-y-auto p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-amber-100">
              <img src="/assets/raw/coin.png" alt="" className="h-5 w-5" />
              Coins
            </span>
            <strong>{player.coins.toLocaleString()}</strong>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sky-100">
              <img src="/assets/raw/exp.png" alt="" className="h-5 w-5" />
              Diamond EXP
            </span>
            <strong>{player.exp.toLocaleString()}</strong>
          </div>
          <div className="flex items-center justify-between text-slate-200">
            <span className="flex items-center gap-2">
              <MapPinned className="h-4 w-4 text-emerald-300" />
              Places explored
            </span>
            <strong>{player.scannedLocationIds.length}</strong>
          </div>
          <div className="flex items-center justify-between text-slate-200">
            <span className="flex items-center gap-2">
              <Puzzle className="h-4 w-4 text-violet-300" />
              Jigsaw pieces
            </span>
            <strong>{collectedJigsawPieces}/81</strong>
          </div>
          <div className="flex items-center justify-between text-slate-200">
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-300" />
              Puzzles restored
            </span>
            <strong>{completedPuzzles}/{totalPuzzles}</strong>
          </div>
          <div className="flex items-center justify-between text-slate-200">
            <span>Journal pages</span>
            <strong>
              {unlockedPages}/{totalPages}
            </strong>
          </div>
        </div>
      )}
    </aside>
  );
};
