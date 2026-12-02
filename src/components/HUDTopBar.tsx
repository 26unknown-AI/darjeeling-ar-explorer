import React from 'react';
import { Coins, Compass, Footprints, Sparkles, Train, Trophy, Zap } from 'lucide-react';
import { PlayerState, TravelMode } from '../types/game';

interface HUDTopBarProps {
  player: PlayerState;
  onToggleTravelMode: (mode: TravelMode) => void;
  onOpenLeaderboard: () => void;
}

export const HUDTopBar: React.FC<HUDTopBarProps> = ({
  player,
  onToggleTravelMode,
  onOpenLeaderboard,
}) => {
  const boostActive = player.boostUntil !== null && player.boostUntil > Date.now();
  const boostSecs = boostActive
    ? Math.ceil(((player.boostUntil as number) - Date.now()) / 1000)
    : 0;

  return (
    <header className="absolute top-0 left-0 right-0 z-30 p-3 sm:p-4 flex items-center justify-between gap-2 pointer-events-none">
      {/* Top-Left: Account / Leaderboard */}
      <button
        onClick={onOpenLeaderboard}
        className="pointer-events-auto hud-glass rounded-full pl-2 pr-3 py-1.5 flex items-center gap-2 hover:bg-slate-800/80 transition shadow-lg"
      >
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-slate-950"
          style={{ backgroundColor: player.avatarColor }}
        >
          {player.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="hidden sm:flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold text-white">{player.name}</span>
          <span className="text-[10px] text-slate-300 flex items-center gap-1">
            <Trophy className="w-2.5 h-2.5 text-amber-400" />
            Rankings
          </span>
        </div>
      </button>

      {/* Top-Center: Travel Mode Switcher */}
      <div className="pointer-events-auto hud-glass rounded-full p-1 flex items-center gap-1 shadow-lg">
        <button
          onClick={() => onToggleTravelMode('walking')}
          className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 transition ${
            player.travelMode === 'walking'
              ? 'bg-emerald-500 text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Footprints className="w-3.5 h-3.5" />
          <span className="hidden xs:inline sm:inline">Walking</span>
        </button>
        <button
          onClick={() => onToggleTravelMode('train')}
          className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 transition ${
            player.travelMode === 'train'
              ? 'bg-amber-400 text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Train className="w-3.5 h-3.5" />
          <span className="hidden xs:inline sm:inline">Toy Train</span>
        </button>
      </div>

      {/* Top-Right: EXP, Coins & Boost */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        {boostActive && (
          <div className="hud-glass rounded-full px-2.5 py-1.5 flex items-center gap-1 text-orange-400 text-xs font-bold animate-pulse">
            <Zap className="w-3.5 h-3.5" />
            <span>2x {boostSecs}s</span>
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
        <div className="hidden md:flex hud-glass rounded-full p-1.5 text-slate-300">
          <Compass className="w-4 h-4" />
        </div>
      </div>
    </header>
  );
};
