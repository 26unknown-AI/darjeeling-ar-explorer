import React, { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  Coins,
  ExternalLink,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { DARJEELING_SITES } from '../data/darjeelingSites';
import { DarjeelingSite } from '../types/game';

export const PAGE_UNLOCK_COINS = 25;
export const PAGE_UNLOCK_EXP = 50;

interface ScrollJournalModalProps {
  unlockedPagesBySite: Record<string, number[]>;
  coins: number;
  exp: number;
  onUnlockPageWithCoins: (siteId: string, pageNumber: number) => void;
  onUnlockPageWithExp: (siteId: string, pageNumber: number) => void;
  onClose: () => void;
}

export const ScrollJournalModal: React.FC<ScrollJournalModalProps> = ({
  unlockedPagesBySite,
  coins,
  exp,
  onUnlockPageWithCoins,
  onUnlockPageWithExp,
  onClose,
}) => {
  const [selectedSite, setSelectedSite] = useState<DarjeelingSite | null>(null);

  const totalUnlocked = Object.values(unlockedPagesBySite).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="hud-glass rounded-3xl max-w-2xl w-full p-5 text-slate-100 shadow-2xl max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {selectedSite && (
              <button
                type="button"
                onClick={() => setSelectedSite(null)}
                className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <div>
              <h2 className="text-lg font-bold text-white">
                {selectedSite
                  ? selectedSite.name
                  : 'Darjeeling Archival Scroll Journal'}
              </h2>
              <p className="text-xs text-slate-400">
                {selectedSite
                  ? `${(unlockedPagesBySite[selectedSite.id] ?? []).length} of 10 archival pages unlocked`
                  : `${totalUnlocked} of ${DARJEELING_SITES.length * 10} archival pages unlocked (10 Sites × 10 Pages)`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!selectedSite ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">
            {DARJEELING_SITES.map((site) => {
              const unlockedCount = (unlockedPagesBySite[site.id] ?? []).length;
              return (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => setSelectedSite(site)}
                  className="text-left rounded-2xl border border-slate-800 hover:border-emerald-400/50 bg-slate-900/75 overflow-hidden transition"
                >
                  <div className="relative h-24 bg-slate-800">
                    <img
                      src={site.fallbackVisual}
                      alt={site.name}
                      className={`w-full h-full object-cover ${
                        unlockedCount > 0 ? '' : 'grayscale opacity-75'
                      }`}
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-950/80 text-emerald-300">
                      {site.category} • {site.elevation}
                    </span>
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/85 text-amber-300">
                      {unlockedCount}/10 Pages
                    </span>
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{site.name}</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                      {site.history}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3 overflow-y-auto pr-1">
            {selectedSite.archivalPages.map((page) => {
              const unlocked = (
                unlockedPagesBySite[selectedSite.id] ?? []
              ).includes(page.pageNumber);
              return (
                <div
                  key={page.pageNumber}
                  className={`rounded-2xl border p-3.5 ${
                    unlocked
                      ? 'bg-slate-900/85 border-emerald-500/40'
                      : 'bg-slate-900/45 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-emerald-300">
                      Page {page.pageNumber}/10 • {page.title}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {page.era}
                    </span>
                  </div>

                  {unlocked ? (
                    <div className="space-y-1.5">
                      <p className="text-[11px] italic text-amber-200/90">
                        {page.blNote}
                      </p>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        {page.fact}
                      </p>
                      <a
                        href={page.referenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-300 hover:underline pt-0.5"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Archival Reference
                      </a>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        Collect a Scroll in AR or unlock early:
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={coins < PAGE_UNLOCK_COINS}
                          onClick={() =>
                            onUnlockPageWithCoins(
                              selectedSite.id,
                              page.pageNumber
                            )
                          }
                          className="px-2.5 py-1 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[11px] font-semibold flex items-center gap-1 hover:bg-amber-400/25 disabled:opacity-40"
                        >
                          <Coins className="w-3 h-3" />
                          {PAGE_UNLOCK_COINS} Coins
                        </button>
                        <button
                          type="button"
                          disabled={exp < PAGE_UNLOCK_EXP}
                          onClick={() =>
                            onUnlockPageWithExp(
                              selectedSite.id,
                              page.pageNumber
                            )
                          }
                          className="px-2.5 py-1 rounded-xl bg-sky-400/15 border border-sky-400/40 text-sky-300 text-[11px] font-semibold flex items-center gap-1 hover:bg-sky-400/25 disabled:opacity-40"
                        >
                          <Sparkles className="w-3 h-3" />
                          {PAGE_UNLOCK_EXP} EXP
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
