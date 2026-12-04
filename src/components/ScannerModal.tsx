import React from 'react';
import { CheckCircle2, Compass, Mountain, Train, X } from 'lucide-react';
import { NearbyTarget } from './ARViewport';

interface ScannerModalProps {
  target: NearbyTarget;
  alreadyScanned: boolean;
  onClaimScan: (target: NearbyTarget) => void;
  onClose: () => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({
  target,
  alreadyScanned,
  onClaimScan,
  onClose,
}) => {
  const isSukna = target.kind === 'station' && target.data.id === 'sukna-station';

  return (
    <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center overflow-y-auto p-4">
      <div className="hud-glass rounded-3xl max-w-lg w-full overflow-hidden text-slate-100 shadow-2xl max-h-[calc(100%_-_2rem)] flex flex-col">
        <div className="relative h-36 bg-slate-900 shrink-0">
          <img
            src={target.data.fallbackVisual}
            alt={target.data.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-950/75 text-white hover:bg-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
          <div
            aria-live="polite"
            aria-label={`GPS verified nearby, ${Math.round(target.distanceM)} meters away`}
            className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5"
          >
            {target.kind === 'station' ? (
              <Train className="w-3.5 h-3.5" />
            ) : (
              <Mountain className="w-3.5 h-3.5" />
            )}
            <span>
              GPS Verified ({Math.round(target.distanceM)}m) •{' '}
              {target.data.elevation}
            </span>
          </div>
        </div>

        <div className="p-5 space-y-3 overflow-y-auto">
          <h2 className="text-lg font-bold text-white">{target.data.name}</h2>

          {target.kind === 'station' ? (
            <>
              {isSukna && (
                <div className="px-3 py-1.5 rounded-xl bg-lime-500/15 border border-lime-400/40 text-xs font-bold text-lime-300 inline-block">
                  Sukna Gateway Brief Unlocked
                </div>
              )}
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {target.data.summary}
              </p>
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 space-y-1.5">
                <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  Narrow-Gauge Adhesion Mechanics
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {target.data.mechanics}
                </p>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 space-y-1.5">
                <div className="text-[11px] font-bold text-sky-300 uppercase tracking-wider">
                  Heritage Station Board Trivia
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {target.data.trivia}
                </p>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                  Upcoming Climb Milestones
                </div>
                <ul className="space-y-1 text-xs text-slate-300">
                  {target.data.milestones.map((m) => (
                    <li key={m} className="flex items-start gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {target.data.history}
            </p>
          )}

          <button
            type="button"
            onClick={() => onClaimScan(target)}
            className="w-full py-3 rounded-2xl bg-emerald-500 text-slate-950 text-sm font-bold hover:bg-emerald-400 transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            {alreadyScanned
              ? 'Re-Scan & Claim (+25 EXP, +15 Coins)'
              : 'Complete Scan & Claim (+75 EXP, +40 Coins)'}
          </button>
        </div>
      </div>
    </div>
  );
};
