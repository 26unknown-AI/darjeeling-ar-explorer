import React, { useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Grip,
  Puzzle,
} from 'lucide-react';

interface HUDDockProps {
  completedPuzzlesCount: number;
  totalPuzzles: number;
  unlockedPagesCount: number;
  totalPages: number;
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
  onOpenTeaMood,
  onOpenPuzzle,
  onOpenScrolls,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<MissionTab>('tea');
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
    const minLeft = 8;
    const maxLeft = Math.max(8, window.innerWidth / 2 - rect.width - 8);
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

  const activateTab = (tab: MissionTab) => {
    setActiveTab(tab);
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
      className={`absolute left-3 top-1/2 z-30 max-h-[78vh] -translate-y-1/2 overflow-hidden rounded-2xl border border-white/15 bg-slate-950/75 text-white shadow-2xl backdrop-blur-xl transition-[width,transform] duration-300 ${
        expanded ? 'w-56' : 'w-14'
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
          aria-label="Drag Missions panel"
          title="Drag to reposition Missions"
          className="flex min-w-0 flex-1 touch-none items-center gap-2 rounded-xl px-1 py-1 text-left text-xs font-bold uppercase tracking-wider text-slate-200"
        >
          <Grip className="h-4 w-4 shrink-0 text-slate-400" />
          {expanded && <span>Missions</span>}
        </button>
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse Missions panel' : 'Expand Missions panel'}
          className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10"
        >
          {expanded ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </button>
      </header>

      <nav
        role="tablist"
        aria-label="Mission sub-tabs"
        className="max-h-[calc(78vh-3.5rem)] space-y-1 overflow-y-auto p-2"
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
