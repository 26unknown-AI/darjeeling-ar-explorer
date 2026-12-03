import React from 'react';
import { Settings, Trophy, Zap } from 'lucide-react';
import { PlayerState } from '../types/game';

interface HUDTopBarProps {
  player: PlayerState;
  onOpenAccountHub: () => void;
  onOpenSettings: () => void;
}

interface ResourceCylinderProps {
  label: string;
  value: number;
  cap: number;
  color: string;
  trackColor: string;
  icon: React.ReactNode;
}

const ResourceCylinder: React.FC<ResourceCylinderProps> = ({
  label,
  value,
  cap,
  color,
  trackColor,
  icon,
}) => (
  <div
    aria-label={`${label}: ${value.toLocaleString()} of ${cap.toLocaleString()}`}
    className="relative flex h-10 w-[110px] items-center rounded-full border border-white/15 bg-slate-950/75 p-[3px] shadow-lg backdrop-blur-xl sm:w-36 sm:p-1"
  >
    <span className="absolute left-0.5 top-1/2 z-10 h-5 w-1.5 -translate-y-1/2 rounded-full bg-white/15 sm:h-6" />
    <span className="absolute right-0.5 top-1/2 z-10 h-5 w-1.5 -translate-y-1/2 rounded-full bg-white/15 sm:h-6" />
    <div className="relative h-full w-full overflow-hidden rounded-full bg-white/5">
      <div
        className={`absolute inset-y-0 left-0 rounded-full ${color} ${trackColor} transition-[width] duration-700 ease-out`}
        style={{ width: `${Math.min(100, Math.max(0, (value / cap) * 100))}%` }}
      />
      <div className="relative z-10 flex h-full items-center justify-between gap-0.5 px-1.5 text-[8px] font-bold text-white sm:px-2 sm:text-[10px]">
        <span className="flex items-center gap-1">
          {icon}
          <span>{label}</span>
        </span>
        <span className="whitespace-nowrap">
          {value.toLocaleString()} / {cap.toLocaleString()}
        </span>
      </div>
    </div>
  </div>
);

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
    <header className="pointer-events-none absolute left-0 right-0 top-0 z-30 flex items-center justify-between gap-1.5 p-2 sm:gap-2 sm:p-4">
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
          <span className="max-w-[72px] truncate text-[11px] font-semibold text-white sm:max-w-none sm:text-xs">
            {player.name}
          </span>
          <span className="flex items-center gap-1 text-[9px] text-slate-300 sm:text-[10px]">
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            Account
          </span>
        </div>
      </button>

      <div className="pointer-events-none hidden rounded-full border border-white/15 bg-slate-950/65 px-3.5 py-1.5 text-xs font-bold tracking-wide text-white shadow backdrop-blur-xl md:flex">
        Ghoom &amp; beyond: Darjeeling AR
      </div>

      <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
        {boostActive && (
          <div className="flex items-center gap-1 rounded-full border border-orange-300/25 bg-orange-950/60 px-2 py-1.5 text-[10px] font-bold text-orange-200 shadow sm:px-2.5 sm:text-xs">
            <Zap className="h-5 w-5" />
            <span>{boostSecs}s</span>
          </div>
        )}
        <ResourceCylinder
          label="Coins"
          value={player.coins}
          cap={1500}
          color="bg-amber-400/35"
          trackColor="bg-gradient-to-r from-amber-500/20 to-amber-300/35"
          icon={
            <img
              src="/assets/raw/coin.png"
              alt=""
              className="h-5 w-5 shrink-0 object-contain"
            />
          }
        />
        <ResourceCylinder
          label="EXP"
          value={player.exp}
          cap={5000}
          color="bg-sky-400/35"
          trackColor="bg-gradient-to-r from-sky-500/20 to-sky-300/35"
          icon={
            <img
              src="/assets/raw/exp.png"
              alt=""
              className="h-5 w-5 shrink-0 object-contain"
            />
          }
        />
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
