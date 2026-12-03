import React from 'react';
import { Settings, Trophy, Zap } from 'lucide-react';
import { PlayerState } from '../types/game';

interface HUDTopBarProps {
  player: PlayerState;
  onOpenAccountHub: () => void;
  onOpenSettings: () => void;
}

export const HUDTopBar: React.FC<HUDTopBarProps> = ({
  player,
  onOpenAccountHub,
  onOpenSettings,
}) => {
  const boostActive =
    player.boostUntil !== null && player.boostUntil > Date.now();
  const boostSecs = boostActive
    ? Math.ceil(((player.boostUntil as number) - Date.now()) / 1000)
    : 0;

  return (
    <header className="pointer-events-none absolute left-0 right-0 top-0 z-50 flex items-center justify-between gap-1.5 p-2 sm:gap-2 sm:p-4">
      <button
        type="button"
        onClick={onOpenAccountHub}
        className="pointer-events-auto flex min-w-0 items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 py-1 pl-1.5 pr-2.5 text-white shadow-lg backdrop-blur-xl transition hover:bg-slate-900/90 sm:gap-2 sm:pl-2 sm:pr-3"
      >
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-slate-950 sm:h-8 sm:w-8 sm:text-xs"
          style={{ backgroundColor: player.avatarColor }}
        >
          {player.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex min-w-0 flex-col text-left leading-tight">
          <span className="max-w-[72px] truncate text-[11px] font-semibold text-white sm:max-w-[120px] sm:text-xs">
            {player.name}
          </span>
          <span className="flex items-center gap-1 text-[9px] text-slate-300 sm:text-[10px]">
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            Account
          </span>
        </div>
      </button>

      <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
        {boostActive && (
          <div className="flex items-center gap-1 rounded-full border border-orange-300/25 bg-orange-950/60 px-2 py-1.5 text-[10px] font-bold text-orange-200 shadow sm:px-2.5 sm:text-xs">
            <Zap className="h-5 w-5" />
            <span>{boostSecs}s</span>
          </div>
        )}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Settings"
          title="Settings"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-slate-950/75 text-slate-100 shadow-lg backdrop-blur-xl transition hover:bg-slate-900/90 sm:h-10 sm:w-10"
        >
          <Settings className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};
