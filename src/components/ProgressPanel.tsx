import React, { useRef, useState } from 'react';
import { Grip, MapPinned, Sparkles } from 'lucide-react';
import { PlayerState } from '../types/game';

interface ProgressPanelProps {
  player: PlayerState;
  completedPuzzles: number;
  totalPuzzles: number;
  unlockedPages: number;
  totalPages: number;
}

export const ProgressPanel: React.FC<ProgressPanelProps> = ({
  player,
  completedPuzzles,
  totalPuzzles,
  unlockedPages,
  totalPages,
}) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    active: boolean;
    x: number;
    y: number;
    originX: number;
    originY: number;
  }>({ active: false, x: 0, y: 0, originX: 0, originY: 0 });

  const startDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      active: true,
      x: event.clientX,
      y: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const moveDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.active) return;
    setOffset({
      x: dragRef.current.originX + event.clientX - dragRef.current.x,
      y: dragRef.current.originY + event.clientY - dragRef.current.y,
    });
  };

  return (
    <aside
      aria-label="Your Progress"
      className="absolute right-3 top-1/2 z-20 hidden w-44 -translate-y-1/2 rounded-2xl border border-white/20 bg-slate-950/75 p-3 text-white shadow-xl backdrop-blur-md sm:block"
      style={{ transform: `translate(${offset.x}px, calc(-50% + ${offset.y}px))` }}
    >
      <button
        type="button"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
        className="mb-2 flex w-full touch-none items-center justify-between text-left"
        aria-label="Drag Your Progress panel"
        title="Drag to reposition your progress"
      >
        <span className="text-xs font-bold uppercase tracking-wider">
          Your Progress
        </span>
        <Grip className="h-4 w-4 text-slate-300" />
      </button>
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-amber-200">
            <img src="/assets/raw/coin.png" alt="" className="h-4 w-4" />
            Coins
          </span>
          <strong>{player.coins.toLocaleString()}</strong>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sky-200">
            <img src="/assets/raw/exp.png" alt="" className="h-4 w-4" />
            EXP
          </span>
          <strong>{player.exp.toLocaleString()}</strong>
        </div>
        <div className="flex items-center justify-between text-slate-200">
          <span className="flex items-center gap-1.5">
            <MapPinned className="h-3.5 w-3.5 text-emerald-300" />
            Places explored
          </span>
          <strong>{player.scannedLocationIds.length}</strong>
        </div>
        <div className="flex items-center justify-between text-slate-200">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-violet-300" />
            Puzzles
          </span>
          <strong>{completedPuzzles}/{totalPuzzles}</strong>
        </div>
        <div className="flex items-center justify-between text-slate-200">
          <span>Journal pages</span>
          <strong>{unlockedPages}/{totalPages}</strong>
        </div>
      </div>
    </aside>
  );
};
