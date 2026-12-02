import React, { useEffect, useState } from 'react';
import { CloudFog, CloudRain, Coffee, Sun, Thermometer, X } from 'lucide-react';

export type WeatherMoodKey = 'sunny' | 'misty' | 'rainy' | 'warm';

interface TeaMoodModalProps {
  coords: { lat: number | null; lng: number | null };
  onClose: () => void;
}

interface TeaRecommendation {
  label: string;
  weatherSummary: string;
  primaryTea: string;
  secondaryTea: string;
  notes: string;
  brewTip: string;
}

const TEA_MOODS: Record<WeatherMoodKey, TeaRecommendation> = {
  sunny: {
    label: 'Sunny & Mild',
    weatherSummary: 'Crisp Himalayan sunshine & clear valley air',
    primaryTea: 'Darjeeling Silver Needle (White)',
    secondaryTea: 'Darjeeling First Flush',
    notes:
      'Delicate floral aromatics, natural honeyed warmth, and ripe melon/peach sweetness balanced by brisk spring blossoms.',
    brewTip: 'Steep at 80°C for 3 minutes in preheated porcelain.',
  },
  misty: {
    label: 'Cool & Misty',
    weatherSummary: 'Drifting ridge fog & cool mountain breeze',
    primaryTea: 'Darjeeling Second Flush',
    secondaryTea: 'Muscatel Estate Reserve',
    notes:
      'Signature fruity muscatel grape character with a rounded, warm amber body that cuts through the Darjeeling mist.',
    brewTip: 'Steep at 90°C for 3.5 minutes; enjoy plain without milk.',
  },
  rainy: {
    label: 'Rainy / Chilly',
    weatherSummary: 'Monsoon drizzle or brisk evening chill',
    primaryTea: 'Roasted Autumn Flush / Castleton Oolong',
    secondaryTea: 'Himalayan Spiced Chai',
    notes:
      'Toasted nutty hazelnut and almond warmth from autumn-roasted leaves, or comforting cardamom-ginger spiced chai.',
    brewTip: 'Steep oolong at 92°C for 4 minutes for rich nutty depth.',
  },
  warm: {
    label: 'Warm Afternoon',
    weatherSummary: 'Bright midday warmth along the foothills',
    primaryTea: 'Darjeeling Green Tea',
    secondaryTea: 'Cold-Brewed First Flush',
    notes:
      'Clean, grassy, and briskly refreshing with subtle sweet-pea notes and zero bitterness.',
    brewTip: 'Steep at 75–80°C for 2 minutes or cold-steep overnight.',
  },
};

function mapOpenMeteoToMood(tempC: number, weatherCode: number): WeatherMoodKey {
  // WMO weather codes: >= 51 drizzle/rain/thunder, 45/48 fog
  if (weatherCode >= 51 || tempC < 12) return 'rainy';
  if (weatherCode === 45 || weatherCode === 48 || weatherCode === 3 || tempC < 18) {
    return 'misty';
  }
  if (tempC >= 24) return 'warm';
  return 'sunny';
}

export const TeaMoodModal: React.FC<TeaMoodModalProps> = ({
  coords,
  onClose,
}) => {
  const [mood, setMood] = useState<WeatherMoodKey>('misty');
  const [liveTemp, setLiveTemp] = useState<number | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>(
    'Darjeeling Ridge Default'
  );

  useEffect(() => {
    const lat = coords.lat ?? 27.041;
    const lng = coords.lng ?? 88.2663;
    let cancelled = false;

    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code`
    )
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        const temp = json?.current?.temperature_2m;
        const code = json?.current?.weather_code;
        if (typeof temp === 'number' && typeof code === 'number') {
          setLiveTemp(temp);
          setMood(mapOpenMeteoToMood(temp, code));
          setSourceLabel(
            coords.lat !== null
              ? 'Live Open-Meteo (Your Coordinates)'
              : 'Live Open-Meteo (Darjeeling)'
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSourceLabel('Offline Weather Mode (Manual Toggle)');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [coords.lat, coords.lng]);

  const active = TEA_MOODS[mood];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="hud-glass rounded-3xl max-w-md w-full p-5 text-slate-100 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coffee className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-lg font-bold text-white">
                Darjeeling Tea Mood
              </h2>
              <p className="text-[11px] text-slate-400">
                {sourceLabel}
                {liveTemp !== null ? ` • ${liveTemp.toFixed(1)}°C` : ''}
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

        {/* Manual Weather Toggle */}
        <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMood('sunny')}
            className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 transition ${
              mood === 'sunny'
                ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                : 'bg-slate-900/70 border-slate-800 text-slate-300'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Sunny &amp; Mild
          </button>
          <button
            type="button"
            onClick={() => setMood('misty')}
            className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 transition ${
              mood === 'misty'
                ? 'bg-sky-400/20 border-sky-400 text-sky-300'
                : 'bg-slate-900/70 border-slate-800 text-slate-300'
            }`}
          >
            <CloudFog className="w-3.5 h-3.5" />
            Cool &amp; Misty
          </button>
          <button
            type="button"
            onClick={() => setMood('rainy')}
            className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 transition ${
              mood === 'rainy'
                ? 'bg-indigo-400/20 border-indigo-400 text-indigo-300'
                : 'bg-slate-900/70 border-slate-800 text-slate-300'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            Rainy / Chilly
          </button>
          <button
            type="button"
            onClick={() => setMood('warm')}
            className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 transition ${
              mood === 'warm'
                ? 'bg-emerald-400/20 border-emerald-400 text-emerald-300'
                : 'bg-slate-900/70 border-slate-800 text-slate-300'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            Warm Afternoon
          </button>
        </div>

        {/* Tea Recommendation Card */}
        <div className="bg-slate-900/85 border border-amber-400/30 rounded-2xl p-4 space-y-2.5">
          <div className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider">
            {active.label} • {active.weatherSummary}
          </div>
          <div className="text-base font-bold text-white">
            {active.primaryTea}
          </div>
          <div className="text-xs text-emerald-300 font-medium">
            Also recommended: {active.secondaryTea}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {active.notes}
          </p>
          <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
            Brewing Tip: {active.brewTip}
          </div>
        </div>
      </div>
    </div>
  );
};
