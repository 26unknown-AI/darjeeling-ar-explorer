import React, { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Grip,
  Puzzle,
} from 'lucide-react';
import { playSoundEffect } from '../engine/sfxAudio';
import { useDraggablePanel } from '../hooks/useDraggablePanel';

interface HUDDockProps {
  completedPuzzlesCount: number;
  totalPuzzles: number;
  unlockedPagesCount: number;
  totalPages: number;
  expanded: boolean;
  soundEffectsEnabled: boolean;
  onToggle: () => void;
  onOpenTeaMood: () => void;
  onOpenPuzzle: () => void;
  onOpenScrolls: () => void;
}

type MissionTab = 'tea' | 'puzzle' | 'scroll';

const missionButtons: {
  id: MissionTab;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: 'tea', label: 'Tea', icon: <Coffee className="h-5 w-5" /> },
  { id: 'puzzle', label: 'Puzzle', icon: <Puzzle className="h-5 w-5" /> },
  { id: 'scroll', label: 'Scroll', icon: <BookOpen className="h-5 w-5" /> },
];

export const HUDDock: React.FC<HUDDockProps> = ({
  completedPuzzlesCount,
  totalPuzzles,
  unlockedPagesCount,
  totalPages,
  expanded,
  soundEffectsEnabled,
  onToggle,
  onOpenTeaMood,
  onOpenPuzzle,
  onOpenScrolls,
}) => {
  const [activeTab, setActiveTab] = useState<MissionTab>('tea');
  const { panelRef, dragStyle, dragHandleProps } =
    useDraggablePanel<HTMLElement>('left', expanded);

  const activateTab = (tab: MissionTab) => {
    setActiveTab(tab);
    void playSoundEffect('tab-click', soundEffectsEnabled);
    if (tab === 'tea') onOpenTeaMood();
    if (tab === 'puzzle') onOpenPuzzle();
    if (tab === 'scroll') onOpenScrolls();
  };

  const detailFor = (tab: MissionTab) => {
    if (tab === 'puzzle') {
      return `${completedPuzzlesCount}/${totalPuzzles} restored`;
    }
    if (tab === 'scroll') return `${unlockedPagesCount}/${totalPages} pages`;
    return 'Weather match';
  };

  return (
    <aside
      ref={panelRef}
      aria-label="Missions navigation"
      data-panel-region="left"
      className={`absolute left-3 top-1/2 z-30 max-h-[78dvh] overflow-hidden rounded-2xl border border-white/15 bg-slate-950/75 text-white shadow-2xl backdrop-blur-xl ${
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
              aria-label="Drag Missions panel"
              title="Drag to reposition Missions"
              className="flex min-w-0 flex-1 touch-none cursor-grab items-center gap-2 rounded-xl px-1 py-1 text-left text-xs font-bold uppercase tracking-wider text-slate-200 active:cursor-grabbing"
            >
              <Grip className="h-4 w-4 shrink-0 text-slate-400" />
              <span>Missions</span>
            </button>
            <button
              type="button"
              onClick={onToggle}
              aria-expanded="true"
              aria-label="Collapse Missions panel"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              {...dragHandleProps}
              aria-label="Drag Missions panel"
              title="Drag to reposition Missions"
              className="flex h-5 w-5 touch-none items-center justify-center rounded-md text-slate-400"
            >
              <Grip className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggle}
              aria-expanded="false"
              aria-label="Expand Missions panel"
              className="flex h-5 w-5 items-center justify-center rounded-md text-slate-300 hover:bg-white/10"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </header>

      <nav
        role="tablist"
        aria-label="Mission sub-tabs"
        className="max-h-[calc(78dvh_-_3.5rem)] space-y-1 overflow-y-auto p-2"
      >
        {missionButtons.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-label={label}
            title={expanded ? undefined : label}
            onClick={() => activateTab(id)}
            className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition ${
              activeTab === id
                ? 'bg-white/15 text-white ring-1 ring-white/15'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <span
              className={`shrink-0 ${
                id === 'tea'
                  ? 'text-emerald-300'
                  : id === 'puzzle'
                  ? 'text-violet-300'
                  : 'text-amber-200'
              }`}
            >
              {icon}
            </span>
            {expanded && (
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block truncate text-[10px] text-slate-400">
                  {detailFor(id)}
                </span>
              </span>
            )}
          </button>
        ))}
      </nav>
    </aside>
  );
};
