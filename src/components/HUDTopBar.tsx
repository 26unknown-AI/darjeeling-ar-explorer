import React from 'react';
import { Coins, Compass, Sparkles, Trophy, Zap } from 'lucide-react';
import { PlayerState } from '../types/game';

interface HUDTopBarProps {
  player: PlayerState;
  onOpenAccountHub: () => void;
}

export const HUDTopBar: React.FC<HUDTopBarProps> = ({
  player,
  onOpenAccountHub,
}) => {
  const boostActive =
    player.boostUntil !== null && player.boostUntil > Date.now();
  const boostSecs = boostActive
    ? Math.ceil(((player.boostUntil as number) - Date.now()) / 1000)
    : 0;

  return (
    <header className="absolute top-0 left-0 right-0 z-30 p-3 sm:p-4 flex items-center justify-between gap-2 pointer-events-none">
      {/* Top-Left: Account, Rankings & History */}
      <button
        onClick={onOpenAccountHub}
        className="pointer-events-auto hud-glass rounded-full pl-2 pr-3 py-1.5 flex items-center gap-2 hover:bg-slate-800/80 transition shadow-lg"
      >
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-slate-950"
          style={{ backgroundColor: player.avatarColor }}
        >
          {player.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold text-white">{player.name}</span>
          <span className="text-[10px] text-slate-300 flex items-center gap-1">
            <Trophy className="w-2.5 h-2.5 text-amber-400" />
            Account &amp; History
          </span>
        </div>
      </button>

      {/* Top-Center: App Brand */}
      <div className="hidden md:flex hud-glass rounded-full px-3.5 py-1.5 text-xs font-bold text-amber-300 tracking-wide">
        Ghoom &amp; Beyond: Darjeeling AR
      </div>

      {/* Top-Right: EXP, Coins & Boost */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        {boostActive && (
          <div className="hud-glass rounded-full px-2.5 py-1.5 flex items-center gap-1 text-orange-400 text-xs font-bold animate-pulse">
            <Zap className="w-3.5 h-3.5" />
            <span>Boost {boostSecs}s</span>
          </div>
        )}
        <div className="hud-glass rounded-full px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-sky-300">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{player.exp}</span>
        </div>
        <div className="hud-glass rounded-full px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
          <Coins className="w-3.5 h-3.5" />
          <span>{player.coins}</span>
        </div>
        <div className="hidden sm:flex hud-glass rounded-full p-1.5 text-slate-300">
          <Compass className="w-4 h-4" />
        </div>
      </div>
    </header>
  );
};
