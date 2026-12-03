import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Grip,
  MapPinned,
  Puzzle,
  Sparkles,
} from 'lucide-react';
import { PlayerState } from '../types/game';

interface ProgressPanelProps {
  player: PlayerState;
  completedPuzzles: number;
  totalPuzzles: number;
  collectedJigsawPieces: number;
  unlockedPages: number;
  totalPages: number;
}

export const ProgressPanel: React.FC<ProgressPanelProps> = ({
  player,
  completedPuzzles,
  totalPuzzles,
  collectedJigsawPieces,
  unlockedPages,
  totalPages,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const panelRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    originX: number;
    originY: number;
  } | null>(null);

  const startDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      left: rect.left,
      top: rect.top,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const moveDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    const rect = panelRef.current?.getBoundingClientRect();
    if (!drag || !rect) return;
    const minLeft = Math.min(
      window.innerWidth / 2 + 8,
      Math.max(8, window.innerWidth - rect.width - 8)
    );
    const maxLeft = Math.max(minLeft, window.innerWidth - rect.width - 8);
    const minTop = 64;
    const maxTop = Math.max(minTop, window.innerHeight - rect.height - 64);
    const left = Math.max(
      minLeft,
      Math.min(maxLeft, drag.left + event.clientX - drag.x)
    );
    const top = Math.max(
      minTop,
      Math.min(maxTop, drag.top + event.clientY - drag.y)
    );
    setOffset({
      x: drag.originX + left - drag.left,
      y: drag.originY + top - drag.top,
    });
  };

  return (
    <aside
      ref={panelRef}
      aria-label="Your Progress"
      className={`absolute right-3 top-1/2 z-30 max-h-[78vh] -translate-y-1/2 overflow-hidden rounded-2xl border border-white/15 bg-slate-950/75 text-white shadow-2xl backdrop-blur-xl transition-[width,transform] duration-300 ${
        expanded ? 'w-52' : 'w-14'
      }`}
      style={{ transform: `translate(${offset.x}px, calc(-50% + ${offset.y}px))` }}
    >
      <header className="flex items-center justify-between gap-1 border-b border-white/10 p-2">
        <button
          type="button"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
          className="flex min-w-0 flex-1 touch-none items-center gap-2 rounded-xl px-1 py-1 text-left"
          aria-label="Drag Your Progress panel"
          title="Drag to reposition your progress"
        >
          <Grip className="h-4 w-4 shrink-0 text-slate-400" />
          {expanded && (
            <span className="truncate text-xs font-bold uppercase tracking-wider">
              Your Progress
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse Your Progress panel' : 'Expand Your Progress panel'}
          className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10"
        >
          {expanded ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </header>
      {expanded && (
        <div className="max-h-[calc(78vh-3.5rem)] space-y-3 overflow-y-auto p-3 text-xs">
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
