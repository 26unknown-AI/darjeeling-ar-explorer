import React, { useState } from 'react';
import { HelpCircle, Sparkles, X } from 'lucide-react';
import { ReadAloudButton } from './ReadAloudButton';
import { DarjeelingSite } from '../types/game';

interface RiddleCubeModalProps {
  site: DarjeelingSite;
  onSolve: (siteId: string, correct: boolean) => void;
  onClose: () => void;
}

export const RiddleCubeModal: React.FC<RiddleCubeModalProps> = ({
  site,
  onSolve,
  onClose,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = (option: string) => {
    setSelected(option);
    const isCorrect = option === site.answer;
    window.setTimeout(() => {
      onSolve(site.id, isCorrect);
    }, 550);
  };

  return (
    <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center overflow-y-auto p-4">
      <div className="hud-glass rounded-3xl max-h-[calc(100%_-_2rem)] max-w-md w-full overflow-y-auto text-slate-100 shadow-2xl">
        <div className="relative h-40 w-full bg-slate-900">
          <img
            src={site.fallbackVisual}
            alt={site.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Riddle Cube"
            className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-950/75 text-white hover:bg-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 text-[11px] font-semibold text-amber-300 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Mystery Riddle Cube
          </div>
        </div>

        <div className="p-5">
          <p className="text-sm sm:text-base font-medium text-white leading-relaxed mb-3">
            {site.riddle}
          </p>

          <div className="mb-3">
            <ReadAloudButton
              text={`${site.name}. ${site.history} ${site.riddle}`}
              label="Read place description"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="text-xs text-amber-300 hover:text-amber-200 flex items-center gap-1 mb-3"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showHint ? site.riddleHint : 'Need a hint?'}
          </button>

          <div className="grid grid-cols-1 gap-2">
            {site.options.map((opt) => {
              const isPicked = selected === opt;
              const isCorrect = opt === site.answer;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => handleSubmit(opt)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition ${
                    isPicked
                      ? isCorrect
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                        : 'bg-rose-500/25 border-rose-400 text-rose-200'
                      : 'bg-slate-800/70 border-slate-700 hover:border-amber-400 text-slate-200'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
