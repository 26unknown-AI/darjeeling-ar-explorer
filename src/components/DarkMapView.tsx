import React, { useId } from 'react';
import { DARJEELING_SITES, DHR_STATIONS } from '../data/darjeelingSites';

interface DarkMapViewProps {
  coordinates: { lat: number | null; lng: number | null };
  compact?: boolean;
}

const MAP_WIDTH = 360;
const MAP_HEIGHT = 640;
const DEFAULT_CENTER = { lat: 27.041, lng: 88.2663 };
const LATITUDE_SPAN = 0.13;
const LONGITUDE_SPAN = 0.1;

export const DarkMapView: React.FC<DarkMapViewProps> = ({
  coordinates,
  compact = false,
}) => {
  const gradientId = `map-glow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const centerLat = coordinates.lat ?? DEFAULT_CENTER.lat;
  const centerLng = coordinates.lng ?? DEFAULT_CENTER.lng;
  const points = [
    ...DARJEELING_SITES.map((site) => ({
      id: site.id,
      name: site.name,
      lat: site.coordinates.lat,
      lng: site.coordinates.lng,
      kind: 'site' as const,
    })),
    ...DHR_STATIONS.map((station) => ({
      id: station.id,
      name: station.name,
      lat: station.coordinates.lat,
      lng: station.coordinates.lng,
      kind: 'station' as const,
    })),
  ]
    .map((point) => ({
      ...point,
      x:
        MAP_WIDTH / 2 +
        ((point.lng - centerLng) / LONGITUDE_SPAN) * MAP_WIDTH,
      y:
        MAP_HEIGHT / 2 -
        ((point.lat - centerLat) / LATITUDE_SPAN) * MAP_HEIGHT,
    }))
    .filter(
      (point) =>
        point.x >= 0 &&
        point.x <= MAP_WIDTH &&
        point.y >= 0 &&
        point.y <= MAP_HEIGHT
    );

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#07111b] text-white">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Dark Darjeeling map with the player's location and nearby landmarks"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#153344" />
            <stop offset="100%" stopColor="#07111b" />
          </radialGradient>
        </defs>
        <rect
          width={MAP_WIDTH}
          height={MAP_HEIGHT}
          fill={`url(#${gradientId})`}
        />
        <g
          fill="none"
          stroke="#294250"
          strokeWidth="1"
          strokeOpacity="0.35"
        >
          <path d="M-50 118C40 52 114 159 203 89S332 61 410 117" />
          <path d="M-50 143C45 77 116 184 207 113S332 86 410 141" />
          <path d="M-50 168C47 102 121 209 211 138S333 110 410 166" />
          <path d="M-50 398C41 334 117 437 204 369S332 340 410 397" />
          <path d="M-50 423C43 359 120 462 208 394S334 366 410 421" />
          <path d="M-50 448C46 384 123 487 211 419S335 391 410 446" />
        </g>
        <g fill="none" stroke="#375666" strokeWidth="5" strokeOpacity="0.42">
          <path d="M-30 510C53 455 77 380 147 333S244 263 267 190 326 89 390 54" />
          <path d="M-25 237C52 277 105 283 143 337S207 414 244 452 307 521 390 566" />
          <path d="M88 -30C117 70 98 133 142 201S218 316 200 390 188 510 224 670" />
        </g>
        <g fill="none" stroke="#638090" strokeDasharray="3 8" strokeWidth="1">
          <path d="M-30 510C53 455 77 380 147 333S244 263 267 190 326 89 390 54" />
          <path d="M-25 237C52 277 105 283 143 337S207 414 244 452 307 521 390 566" />
        </g>
        {!compact &&
          points.map((point) => (
            <g key={point.id}>
              <title>{point.name}</title>
              <circle
                cx={point.x}
                cy={point.y}
                r="7"
                fill={point.kind === 'station' ? '#38bdf8' : '#fbbf24'}
                fillOpacity="0.18"
              />
              <circle
                cx={point.x}
                cy={point.y}
                r="3"
                fill={point.kind === 'station' ? '#7dd3fc' : '#fde68a'}
              />
            </g>
          ))}
        <g transform={`translate(${MAP_WIDTH / 2} ${MAP_HEIGHT / 2})`}>
          <circle r="19" fill="#22d3ee" fillOpacity="0.12" />
          <circle r="9" fill="#22d3ee" fillOpacity="0.22" />
          <path d="M0-12 5 4 0 1-5 4Z" fill="#a5f3fc" />
          <circle r="2" fill="#ecfeff" />
        </g>
      </svg>

      {!compact && (
        <>
          <div className="absolute left-4 top-20 rounded-xl border border-white/10 bg-slate-950/65 px-3 py-2 shadow-lg backdrop-blur-md">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-100">
              Darjeeling Explorer Map
            </p>
            <p className="mt-1 text-[9px] text-slate-400">
              {coordinates.lat === null
                ? 'Approximate location · GPS unavailable'
                : 'Live GPS location'}
            </p>
          </div>
          <div className="absolute bottom-24 left-4 flex flex-wrap gap-2 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-[9px] text-slate-300 shadow-lg backdrop-blur-md">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-300" />
              Heritage sites
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-300" />
              DHR stations
            </span>
          </div>
          <p className="absolute bottom-4 right-4 rounded-full bg-slate-950/55 px-2.5 py-1 text-[9px] text-slate-400">
            Schematic location map
          </p>
        </>
      )}
    </div>
  );
};
