import React from 'react';
import { Lock, MapPin, X } from 'lucide-react';
import { DARJEELING_SITES } from '../data/darjeelingSites';

interface ScrollJournalModalProps {
  unlockedIds: string[];
  onClose: () => void;
}

export const ScrollJournalModal: React.FC<ScrollJournalModalProps> = ({
  unlockedIds,
  onClose,
}) => {
  const unlockedSet = new Set(unlockedIds);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="hud-glass rounded-3xl max-w-2xl w-full p-5 text-slate-100 shadow-2xl max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white">Darjeeling Scroll Journal</h2>
            <p className="text-xs text-slate-400">
              {unlockedIds.length} of {DARJEELING_SITES.length} heritage sites unlocked
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">
          {DARJEELING_SITES.map((site) => {
            const unlocked = unlockedSet.has(site.id);
            return (
              <div
                key={site.id}
                className={`rounded-2xl border overflow-hidden transition ${
                  unlocked
                    ? 'border-emerald-500/40 bg-slate-900/80'
                    : 'border-slate-800 bg-slate-900/40 opacity-70'
                }`}
              >
                <div className="relative h-28 bg-slate-800">
                  <img
                    src={site.fallbackVisual}
                    alt={site.name}
                    className={`w-full h-full object-cover ${
                      unlocked ? '' : 'grayscale blur-[2px]'
                    }`}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
                      <Lock className="w-6 h-6 text-slate-300" />
                    </div>
                  )}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-950/75 text-emerald-300">
                    {site.category} • {site.elevation}
                  </span>
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    {unlocked ? site.name : 'Undiscovered Site'}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {unlocked
                      ? site.history
                      : 'Collect a floating Heritage Scroll in AR to unlock this Darjeeling landmark.'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
