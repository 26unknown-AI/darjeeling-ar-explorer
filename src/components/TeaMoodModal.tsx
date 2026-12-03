import React, { useEffect, useRef, useState } from 'react';
import {
  CloudFog,
  CloudRain,
  Coffee,
  Leaf,
  Mountain,
  Sparkles,
  Sprout,
  Sun,
  Thermometer,
  X,
} from 'lucide-react';
import { ReadAloudButton } from './ReadAloudButton';

export type WeatherMoodKey = 'sunny' | 'misty' | 'rainy' | 'warm';

interface TeaMoodModalProps {
  coords: { lat: number | null; lng: number | null };
  username: string;
  onClose: () => void;
}

type TeaId =
  | 'first-flush'
  | 'second-flush'
  | 'monsoon-flush'
  | 'autumn-flush'
  | 'white-silver-needle'
  | 'oolong';

interface TeaCardData {
  id: TeaId;
  name: string;
  harvest: string;
  description: string;
  tastingNote: string;
  thumbnail: string;
  icon: React.ReactNode;
}

const teaImages = import.meta.glob(
  '../assets/tea/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}',
  { eager: true, import: 'default' }
) as Record<string, string>;

const normalizeTeaSlug = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, '');

const teaImagesBySlug = Object.entries(teaImages).reduce<
  Record<string, string>
>((imagesBySlug, [path, imageUrl]) => {
  const filename = path
    .slice(path.lastIndexOf('/') + 1)
    .replace(/\.[^.]+$/, '');
  const slug = normalizeTeaSlug(filename);
  if (slug && !imagesBySlug[slug]) imagesBySlug[slug] = imageUrl;
  return imagesBySlug;
}, {});

const TEA_IMAGE_ALIASES: Record<TeaId, string[]> = {
  'first-flush': ['firstflush', 'img1'],
  'second-flush': ['secondflush', 'img2'],
  'monsoon-flush': ['monsoonflush', 'img3'],
  'autumn-flush': ['autumnflush', 'img4'],
  'white-silver-needle': ['whitesilverneedle', 'silverneedle', 'img1'],
  oolong: ['oolong', 'img4'],
};

function getTeaImage(teaId: TeaId): string | undefined {
  return TEA_IMAGE_ALIASES[teaId]
    .map((slug) => teaImagesBySlug[normalizeTeaSlug(slug)])
    .find((imageUrl): imageUrl is string => Boolean(imageUrl));
}

const TEA_CARDS: TeaCardData[] = [
  {
    id: 'first-flush',
    name: 'Spring / First Flush',
    harvest: 'Spring · usually March to mid-April',
    description:
      'The first tender growth after winter dormancy. Lightly processed batches are prized for a bright, brisk cup and fresh floral character.',
    tastingNote: 'Fresh greens, flowers, and a clean, lively finish.',
    thumbnail: 'from-lime-100 via-emerald-50 to-white',
    icon: <Sprout className="h-8 w-8 text-emerald-800" />,
  },
  {
    id: 'second-flush',
    name: 'Summer / Second Flush',
    harvest: 'Early summer · commonly May to June',
    description:
      'Leaves mature in warmer weather and are often made into fuller-bodied orthodox teas. The famous muscatel style is associated with selected lots and careful processing.',
    tastingNote: 'Rounder body, ripe fruit, and a distinctive muscatel note.',
    thumbnail: 'from-amber-100 via-yellow-50 to-white',
    icon: <Sun className="h-8 w-8 text-amber-800" />,
  },
  {
    id: 'monsoon-flush',
    name: 'Monsoon Flush',
    harvest: 'Monsoon · generally July to September',
    description:
      'Heavy seasonal rain brings rapid growth. Monsoon teas are commonly more robust and are often used for everyday blends rather than the most delicate high-elevation lots.',
    tastingNote: 'Brisk, deep colour, and a hearty cup for wet weather.',
    thumbnail: 'from-sky-100 via-cyan-50 to-white',
    icon: <CloudRain className="h-8 w-8 text-sky-800" />,
  },
  {
    id: 'autumn-flush',
    name: 'Autumn Flush',
    harvest: 'Autumn · typically October to November',
    description:
      'Cooler, drier days slow the bushes before winter. The resulting leaf is often made into a warm, rounded cup with a softer edge than high-season teas.',
    tastingNote: 'Coppery, mellow, and gently woody.',
    thumbnail: 'from-orange-100 via-rose-50 to-white',
    icon: <Leaf className="h-8 w-8 text-orange-800" />,
  },
  {
    id: 'white-silver-needle',
    name: 'White / Silver Needle',
    harvest: 'Early spring · tender buds, picked in small lots',
    description:
      'A carefully handled, minimally processed style made from fine buds. Production is limited and varies by estate; the name describes a tea style, not a separate harvest season.',
    tastingNote: 'Delicate, silky, and softly sweet; brew gently.',
    thumbnail: 'from-stone-100 via-slate-50 to-white',
    icon: <Mountain className="h-8 w-8 text-slate-700" />,
  },
  {
    id: 'oolong',
    name: 'Darjeeling Oolong',
    harvest: 'Season-dependent · selected spring or summer lots',
    description:
      'Oolong is a processing style with partial oxidation. Estate, cultivar, plucking standard, and maker all shape the result, so it can vary substantially between batches.',
    tastingNote: 'Floral to fruity, with a layered and lingering finish.',
    thumbnail: 'from-violet-100 via-fuchsia-50 to-white',
    icon: <Coffee className="h-8 w-8 text-violet-800" />,
  },
];

const MOOD_DETAILS: Record<
  WeatherMoodKey,
  { label: string; summary: string; teaId: TeaId }
> = {
  sunny: {
    label: 'Sunny & Mild',
    summary: 'Clear skies and comfortable air',
    teaId: 'first-flush',
  },
  misty: {
    label: 'Cool & Misty',
    summary: 'Cool air or drifting ridge fog',
    teaId: 'second-flush',
  },
  rainy: {
    label: 'Rainy / Chilly',
    summary: 'Rain, drizzle, or a cold spell',
    teaId: 'monsoon-flush',
  },
  warm: {
    label: 'Warm Afternoon',
    summary: 'A warmer spell along the hills',
    teaId: 'oolong',
  },
};

function mapOpenMeteoToMood(
  tempC: number,
  weatherCode: number
): WeatherMoodKey {
  if (weatherCode >= 51 || tempC < 12) return 'rainy';
  if (weatherCode === 45 || weatherCode === 48 || weatherCode === 3 || tempC < 18) {
    return 'misty';
  }
  if (tempC >= 24) return 'warm';
  return 'sunny';
}

export const TeaMoodModal: React.FC<TeaMoodModalProps> = ({
  coords,
  username,
  onClose,
}) => {
  const [mood, setMood] = useState<WeatherMoodKey>('misty');
  const [liveTemp, setLiveTemp] = useState<number | null>(null);
  const [sourceLabel, setSourceLabel] = useState('Checking current location weather…');
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [selectedTeaId, setSelectedTeaId] = useState<TeaId | null>(null);
  const [poppedTeaId, setPoppedTeaId] = useState<TeaId | null>(null);
  const teaCardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const lat = coords.lat ?? 27.041;
    const lng = coords.lng ?? 88.2663;
    const controller = new AbortController();

    setWeatherError(null);
    setSourceLabel(
      coords.lat !== null
        ? 'Checking GPS weather…'
        : 'Using Darjeeling weather until GPS is available…'
    );

    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code`,
      { signal: controller.signal }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Weather service returned ${response.status}.`);
        }
        return response.json();
      })
      .then((json) => {
        const temp = json?.current?.temperature_2m;
        const code = json?.current?.weather_code;
        if (typeof temp !== 'number' || typeof code !== 'number') {
          throw new Error('Current weather data was incomplete.');
        }
        setLiveTemp(temp);
        setMood(mapOpenMeteoToMood(temp, code));
        setSourceLabel(
          coords.lat !== null
            ? 'Live weather at your GPS location'
            : 'Live weather for Darjeeling'
        );
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        setWeatherError(
          error instanceof Error ? error.message : 'Weather could not be loaded.'
        );
        setSourceLabel('GPS weather unavailable · showing local tea guide');
      });

    return () => controller.abort();
  }, [coords.lat, coords.lng]);

  const recommendedTea = TEA_CARDS.find(
    (tea) => tea.id === MOOD_DETAILS[mood].teaId
  )!;
  const WeatherIcon =
    mood === 'sunny'
      ? Sun
      : mood === 'misty'
      ? CloudFog
      : mood === 'rainy'
      ? CloudRain
      : Thermometer;
  const recommendedTeaImage = getTeaImage(recommendedTea.id);

  const revealRecommendation = () => {
    const teaId = recommendedTea.id;
    setRevealed(true);
    setSelectedTeaId(teaId);
    setPoppedTeaId(teaId);
    window.setTimeout(() => setPoppedTeaId(null), 420);
    window.setTimeout(
      () => teaCardRefs.current[teaId]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      60
    );
  };

  const setManualMood = (nextMood: WeatherMoodKey) => {
    setMood(nextMood);
    setRevealed(false);
    setSelectedTeaId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-2 backdrop-blur-sm sm:p-4">
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF7F2] text-slate-800 shadow-2xl sm:rounded-3xl">
        <header className="flex items-center justify-between gap-3 border-b border-stone-200 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Coffee className="h-5 w-5 shrink-0 text-emerald-800" />
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-800">
                Missions · Tea
              </p>
              <h2 className="truncate text-lg font-bold text-slate-800">
                Darjeeling Tea Guide
              </h2>
              <p className="truncate text-[11px] text-slate-500">
                {sourceLabel}
                {liveTemp !== null ? ` · ${liveTemp.toFixed(1)}°C` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Tea Guide"
            className="shrink-0 rounded-full p-2 text-slate-600 transition hover:bg-stone-200"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="overflow-y-auto p-4 sm:p-6">
          <section className="grid gap-4 rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-emerald-50 to-amber-50 p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-100">
                <WeatherIcon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-800">
                  Weather right now
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-800">
                  {MOOD_DETAILS[mood].label}
                  {liveTemp !== null ? ` · ${liveTemp.toFixed(1)}°C` : ''}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {sourceLabel}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-3 border-t border-emerald-100 pt-3 sm:min-w-[280px] sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Hey {username}, today&apos;s perfect tea is...
                </p>
                {revealed && recommendedTeaImage && (
                  <img
                    src={recommendedTeaImage}
                    alt={recommendedTea.name}
                    className={`mt-2 h-20 w-28 rounded-xl object-cover shadow-sm ${
                      poppedTeaId === recommendedTea.id ? 'tea-reveal-pop' : ''
                    }`}
                  />
                )}
                <p
                  aria-live="polite"
                  className={`mt-1 text-xs text-slate-600 ${
                    poppedTeaId === recommendedTea.id ? 'tea-reveal-pop' : ''
                  }`}
                >
                  {revealed
                    ? `${recommendedTea.name} — ${recommendedTea.tastingNote}`
                    : `Matched to ${MOOD_DETAILS[mood].summary.toLowerCase()}${liveTemp !== null ? ` at ${liveTemp.toFixed(1)}°C` : ''}.`}
                </p>
              </div>
              <button
                type="button"
                onClick={revealRecommendation}
                className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-900"
              >
                <Sparkles className="h-5 w-5" />
                {revealed ? 'Reveal again' : 'Reveal my tea'}
              </button>
            </div>
            {weatherError && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 sm:col-span-2">
                {weatherError} You can still browse the tea guide or choose a
                weather mood below.
              </p>
            )}
          </section>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ['sunny', <Sun className="h-4 w-4" />, 'Sunny'],
                ['misty', <CloudFog className="h-4 w-4" />, 'Misty'],
                ['rainy', <CloudRain className="h-4 w-4" />, 'Rainy'],
                ['warm', <Thermometer className="h-4 w-4" />, 'Warm'],
              ] as const
            ).map(([key, icon, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={mood === key}
                onClick={() => setManualMood(key)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                  mood === key
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-stone-200 bg-white text-slate-600 hover:bg-stone-100'
                }`}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TEA_CARDS.map((tea) => {
              const isSelected = selectedTeaId === tea.id;
              const isRecommended = revealed && recommendedTea.id === tea.id;
              const teaImage = getTeaImage(tea.id);
              return (
                <article
                  key={tea.id}
                  className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition duration-300 ${
                    isSelected
                      ? 'scale-[1.025] border-emerald-500 shadow-lg ring-2 ring-emerald-200'
                      : 'border-stone-200 hover:border-stone-300'
                  } ${poppedTeaId === tea.id ? 'scale-[1.05]' : ''}`}
                >
                  <button
                    ref={(element) => {
                      teaCardRefs.current[tea.id] = element;
                    }}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedTeaId(tea.id);
                      setRevealed(false);
                    }}
                    className="block w-full text-left"
                  >
                    <div
                      className={`relative flex h-24 items-center justify-between overflow-hidden bg-gradient-to-br px-5 ${tea.thumbnail}`}
                    >
                      {teaImage && (
                        <>
                          <img
                            src={teaImage}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-slate-950/10" />
                        </>
                      )}
                      <div className="absolute -right-4 -top-8 h-28 w-28 rounded-full border border-white/80" />
                      <div className="absolute -right-1 -top-2 h-20 w-20 rounded-full border border-white/70" />
                      {!teaImage && (
                        <div className="relative rounded-2xl border border-white/70 bg-white/70 p-3 shadow-sm">
                          {tea.icon}
                        </div>
                      )}
                      <span className="relative rounded-full border border-white/80 bg-white/85 px-2.5 py-1 text-[10px] font-bold text-slate-700">
                        {isRecommended ? 'Today’s match' : 'Darjeeling tea'}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-bold text-slate-800">
                        {tea.name}
                      </h3>
                      <p className="mt-1 text-[11px] font-semibold text-emerald-800">
                        {tea.harvest}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {tea.description}
                      </p>
                      <p className="mt-2 text-xs italic text-slate-500">
                        {tea.tastingNote}
                      </p>
                    </div>
                  </button>
                  <div className="border-t border-stone-100 px-4 py-2">
                    <ReadAloudButton text={activeSpeechForTea(tea)} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

function activeSpeechForTea(tea: TeaCardData): string {
  return `${tea.name}. Harvest timing: ${tea.harvest}. ${tea.description} ${tea.tastingNote}`;
}
