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
    className="relative flex h-10 w-[110px] items-center rounded-full border-2 border-stone-300 bg-white p-[3px] shadow-inner sm:w-36 sm:p-1"
  >
    <span className="absolute left-0.5 top-1/2 z-10 h-5 w-1.5 -translate-y-1/2 rounded-full bg-white shadow-[1px_0_2px_rgba(15,23,42,0.28)] sm:h-6" />
    <span className="absolute right-0.5 top-1/2 z-10 h-5 w-1.5 -translate-y-1/2 rounded-full bg-white shadow-[-1px_0_2px_rgba(15,23,42,0.28)] sm:h-6" />
    <div className="relative h-full w-full overflow-hidden rounded-full bg-stone-100">
      <div
        className={`absolute inset-y-0 left-0 rounded-full ${color} ${trackColor} transition-[width] duration-700 ease-out`}
        style={{ width: `${Math.min(100, Math.max(0, (value / cap) * 100))}%` }}
      />
      <div className="relative z-10 flex h-full items-center justify-between gap-0.5 px-1.5 text-[8px] font-bold text-slate-800 sm:px-2 sm:text-[10px]">
        <span className="flex items-center gap-0.5">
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
        className="pointer-events-auto flex min-w-0 items-center gap-1.5 rounded-full border border-stone-200 bg-[#FAF7F2]/95 py-1 pl-1.5 pr-2.5 shadow-lg backdrop-blur-md transition hover:bg-white sm:gap-2 sm:pl-2 sm:pr-3"
      >
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-slate-800 sm:h-8 sm:w-8 sm:text-xs"
          style={{ backgroundColor: player.avatarColor }}
        >
          {player.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex min-w-0 flex-col text-left leading-tight">
          <span className="max-w-[72px] truncate text-[11px] font-semibold text-slate-800 sm:max-w-none sm:text-xs">
            {player.name}
          </span>
          <span className="flex items-center gap-1 text-[9px] text-slate-500 sm:text-[10px]">
            <Trophy className="h-5 w-5 text-amber-600" />
            Account
          </span>
        </div>
      </button>

      <div className="pointer-events-none hidden rounded-full border border-stone-200 bg-[#FAF7F2]/90 px-3.5 py-1.5 text-xs font-bold tracking-wide text-slate-700 shadow backdrop-blur-md md:flex">
        Ghoom &amp; Beyond: Darjeeling AR
      </div>

      <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
        {boostActive && (
          <div className="flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2 py-1.5 text-[10px] font-bold text-orange-800 shadow sm:px-2.5 sm:text-xs">
            <Zap className="h-5 w-5" />
            <span>{boostSecs}s</span>
          </div>
        )}
        <ResourceCylinder
          label="Coins"
          value={player.coins}
          cap={1500}
          color="bg-amber-300"
          trackColor="bg-gradient-to-r from-amber-200 to-amber-400"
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
          color="bg-sky-300"
          trackColor="bg-gradient-to-r from-sky-200 to-sky-400"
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
          className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-[#FAF7F2]/95 text-slate-700 shadow-lg backdrop-blur-md transition hover:bg-white sm:h-10 sm:w-10"
        >
          <Settings className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};
