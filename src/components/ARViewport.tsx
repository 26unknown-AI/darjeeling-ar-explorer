import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  CameraOff,
  Crosshair,
  Footprints,
  Grip,
  Radar,
  Sparkles,
} from 'lucide-react';
import { DARJEELING_SITES, DHR_STATIONS } from '../data/darjeelingSites';
import { MotionController } from '../engine/motionController';
import { SceneAnalyzer } from '../engine/sceneAnalyzer';
import { loadExtractedImageDataUrl } from '../engine/assetTo3D';
import {
  CollectibleKind,
  DarjeelingSite,
  GatewayStation,
  SceneAnalysis,
  SceneZone,
  SpawnedCollectible,
} from '../types/game';

export type NearbyTarget =
  | { kind: 'site'; data: DarjeelingSite; distanceM: number }
  | { kind: 'station'; data: GatewayStation; distanceM: number };

interface ARViewportProps {
  collectibles: SpawnedCollectible[];
  onCollect: (item: SpawnedCollectible) => void;
  onRequestRespawn: (
    playerPos: { x: number; z: number },
    analysis: SceneAnalysis | null,
    yaw: number
  ) => void;
  onOpenScanner: (target: NearbyTarget) => void;
  onGpsCoordsChange: (coords: { lat: number | null; lng: number | null }) => void;
  boostActive: boolean;
  showCameraFeed: boolean;
  soundEffectsEnabled: boolean;
}

interface ProjectedSprite {
  id: string;
  kind: CollectibleKind;
  screenX: number;
  screenY: number;
  sizePx: number;
  distanceM: number;
  zone: SceneZone;
}

interface RadialBurst {
  id: string;
  x: number;
  y: number;
  color: string;
  reward: string;
}

const ASSET_IMAGES: Record<CollectibleKind, string> = {
  boost: '/assets/raw/rush.png',
  coin: '/assets/raw/coin.png',
  cube: '/assets/raw/mystery-box.png',
  exp: '/assets/raw/exp.png',
  puzzle: '/assets/raw/puzzle.png',
  scroll: '/assets/raw/scroll.png',
};

const KIND_STYLES: Record<
  CollectibleKind,
  { label: string; ring: string; glow: string; hex: string }
> = {
  coin: {
    label: 'Coin',
    ring: 'border-amber-400',
    glow: 'shadow-[0_0_24px_rgba(250,204,21,0.75)]',
    hex: '#facc15',
  },
  exp: {
    label: 'EXP',
    ring: 'border-sky-400',
    glow: 'shadow-[0_0_24px_rgba(56,189,248,0.75)]',
    hex: '#38bdf8',
  },
  boost: {
    label: 'Boost',
    ring: 'border-orange-400',
    glow: 'shadow-[0_0_26px_rgba(249,115,22,0.85)]',
    hex: '#f97316',
  },
  puzzle: {
    label: 'Puzzle',
    ring: 'border-purple-400',
    glow: 'shadow-[0_0_24px_rgba(168,85,247,0.8)]',
    hex: '#a855f7',
  },
  cube: {
    label: 'Cube',
    ring: 'border-pink-400',
    glow: 'shadow-[0_0_26px_rgba(236,72,153,0.85)]',
    hex: '#ec4899',
  },
  scroll: {
    label: 'Scroll',
    ring: 'border-emerald-400',
    glow: 'shadow-[0_0_26px_rgba(16,185,129,0.85)]',
    hex: '#10b981',
  },
};

const PICKUP_RADIUS_METERS = 1.4;
const WALK_SPEED_MPS = 3.2;

const BASE_REWARDS: Record<CollectibleKind, { exp: number; coins: number }> = {
  coin: { exp: 5, coins: 10 },
  exp: { exp: 25, coins: 5 },
  boost: { exp: 15, coins: 10 },
  puzzle: { exp: 20, coins: 10 },
  cube: { exp: 15, coins: 10 },
  scroll: { exp: 45, coins: 15 },
};

let sharedAudioCtx: AudioContext | null = null;

function playCollectChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    const now = sharedAudioCtx.currentTime;
    [880, 1318.5].forEach((freq, idx) => {
      if (!sharedAudioCtx) return;
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.06 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.28);
      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.3);
    });
  } catch {
    // Ignore audio errors
  }
}

function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const ARViewport: React.FC<ARViewportProps> = ({
  collectibles,
  onCollect,
  onRequestRespawn,
  onOpenScanner,
  onGpsCoordsChange,
  boostActive,
  showCameraFeed,
  soundEffectsEnabled,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const worldPosRef = useRef<Map<string, THREE.Vector3>>(new Map());
  const claimedIdsRef = useRef<Set<string>>(new Set());
  const collectiblesRef = useRef<SpawnedCollectible[]>(collectibles);
  const onCollectRef = useRef(onCollect);
  const boostActiveRef = useRef(boostActive);
  const soundEffectsEnabledRef = useRef(soundEffectsEnabled);
  const keysRef = useRef<Set<string>>(new Set());
  const motionRef = useRef<MotionController>(new MotionController());
  const analyzerRef = useRef<SceneAnalyzer>(new SceneAnalyzer());
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });
  const leftPanelDragRef = useRef<{
    active: boolean;
    x: number;
    y: number;
    originX: number;
    originY: number;
  }>({ active: false, x: 0, y: 0, originX: 0, originY: 0 });

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<SceneAnalysis | null>(null);
  const [sprites, setSprites] = useState<ProjectedSprite[]>([]);
  const [bursts, setBursts] = useState<RadialBurst[]>([]);
  const [gpsCoords, setGpsCoords] = useState<{
    lat: number | null;
    lng: number | null;
  }>({ lat: null, lng: null });
  const [simId, setSimId] = useState<string>('');
  const [locationError, setLocationError] = useState<string | null>(null);
  const [leftPanelOffset, setLeftPanelOffset] = useState({ x: 0, y: 0 });
  const [preparedAssets, setPreparedAssets] =
    useState<Record<CollectibleKind, string>>(ASSET_IMAGES);
  boostActiveRef.current = boostActive;
  soundEffectsEnabledRef.current = soundEffectsEnabled;

  useEffect(() => {
    onGpsCoordsChange(gpsCoords);
  }, [gpsCoords, onGpsCoordsChange]);

  useEffect(() => {
    collectiblesRef.current = collectibles;
    const activeIds = new Set(
      collectibles.filter((c) => !c.collected).map((c) => c.id)
    );
    worldPosRef.current.forEach((_, id) => {
      if (!activeIds.has(id)) {
        worldPosRef.current.delete(id);
        claimedIdsRef.current.delete(id);
      }
    });
    collectibles.forEach((item) => {
      if (!item.collected && !worldPosRef.current.has(item.id)) {
        worldPosRef.current.set(
          item.id,
          new THREE.Vector3(item.position.x, item.position.y, item.position.z)
        );
      }
    });
  }, [collectibles]);

  useEffect(() => {
    onCollectRef.current = onCollect;
  }, [onCollect]);

  useEffect(() => {
    let active = true;
    const entries = Object.entries(ASSET_IMAGES) as [
      CollectibleKind,
      string
    ][];
    Promise.all(
      entries.map(async ([kind, original]) => [
        kind,
        (await loadExtractedImageDataUrl(kind)) ?? original,
      ] as const)
    ).then((loaded) => {
      if (active) setPreparedAssets(Object.fromEntries(loaded) as Record<CollectibleKind, string>);
    });
    return () => {
      active = false;
    };
  }, []);

  // Keyboard WASD / Arrow movement
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      keysRef.current.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Initialize rear camera + SceneAnalyzer
  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;

    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Camera API unavailable. Using simulated Himalayan backdrop.'
        );
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (!cancelled && videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setCameraError(null);
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            'Camera unavailable. Using simulated Himalayan backdrop.'
          );
        }
      }
    }

    startCamera();
    analyzerRef.current.initSemanticModel();

    const interval = window.setInterval(() => {
      if (videoRef.current && !cameraError) {
        setAnalysis(analyzerRef.current.analyzeVideoFrame(videoRef.current));
      }
    }, 800);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [cameraError]);

  const triggerBurstAt = (x: number, y: number, kind: CollectibleKind) => {
    const burstId = `burst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const multiplier = boostActiveRef.current ? 2 : 1;
    const reward = BASE_REWARDS[kind];
    setBursts((prev) => [
      ...prev,
      {
        id: burstId,
        x,
        y,
        color: KIND_STYLES[kind].hex,
        reward: `+${reward.exp * multiplier} EXP · +${reward.coins * multiplier} Coins`,
      },
    ]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 900);
  };

  const redeemItem = (
    id: string,
    screenX: number,
    screenY: number
  ) => {
    if (claimedIdsRef.current.has(id)) return;
    const item = collectiblesRef.current.find(
      (c) => c.id === id && !c.collected
    );
    if (!item) return;

    claimedIdsRef.current.add(id);
    worldPosRef.current.delete(id);
    if (soundEffectsEnabledRef.current) playCollectChime();
    triggerBurstAt(screenX, screenY, item.kind);
    onCollectRef.current(item);
  };

  // Projection + Proximity Loop
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const camera = new THREE.PerspectiveCamera(
      65,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    cameraRef.current = camera;

    motionRef.current.start((st) => {
      setGpsCoords((prev) =>
        prev.lat === st.gpsLat && prev.lng === st.gpsLng
          ? prev
          : { lat: st.gpsLat, lng: st.gpsLng }
      );
    });

    let animId = 0;
    let lastTime = performance.now();
    const projVec = new THREE.Vector3();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      // Desktop WASD / Arrow movement
      const keys = keysRef.current;
      let forward = 0;
      let strafe = 0;
      if (keys.has('w') || keys.has('arrowup')) forward += 1;
      if (keys.has('s') || keys.has('arrowdown')) forward -= 1;
      if (keys.has('d') || keys.has('arrowright')) strafe += 1;
      if (keys.has('a') || keys.has('arrowleft')) strafe -= 1;
      if (forward !== 0 || strafe !== 0) {
        const len = Math.hypot(forward, strafe);
        motionRef.current.moveRelative(
          (forward / len) * WALK_SPEED_MPS * dt,
          (strafe / len) * WALK_SPEED_MPS * dt
        );
      }

      const previousPlayerPosition = camera.position.clone();
      const motion = motionRef.current.getState();
      camera.position.set(motion.posX, 0, motion.posZ);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = motion.yaw;
      camera.rotation.x = motion.pitch;
      camera.updateMatrixWorld();

      const w = container.clientWidth;
      const h = container.clientHeight;
      const nextSprites: ProjectedSprite[] = [];

      worldPosRef.current.forEach((pos, id) => {
        if (claimedIdsRef.current.has(id)) return;
        const item = collectiblesRef.current.find(
          (c) => c.id === id && !c.collected
        );
        if (!item) return;

        const d = camera.position.distanceTo(pos);

        // Project 3D world coordinate to screen space
        projVec.copy(pos);
        projVec.y += Math.sin(t * 2.4 + id.length) * 0.08; // floating bob
        projVec.project(camera);

        const rawX = (projVec.x * 0.5 + 0.5) * w;
        const rawY = (-projVec.y * 0.5 + 0.5) * h;
        // Safe HUD clearance margins (avoid top bar & bottom dock)
        const clampedY = Math.max(92, Math.min(h - 130, rawY));

        const movement = camera.position.clone().sub(previousPlayerPosition);
        const movementLengthSq = movement.lengthSq();
        const closestPoint =
          movementLengthSq > 0 && movementLengthSq <= 9
            ? previousPlayerPosition
                .clone()
                .addScaledVector(
                  movement,
                  THREE.MathUtils.clamp(
                    pos.clone().sub(previousPlayerPosition).dot(movement) /
                      movementLengthSq,
                    0,
                    1
                  )
                )
            : camera.position;
        if (closestPoint.distanceTo(pos) <= PICKUP_RADIUS_METERS) {
          redeemItem(id, Math.max(48, Math.min(w - 48, rawX)), clampedY);
          return;
        }

        // Only render if in front of camera (z < 1)
        if (projVec.z < 1 && rawX >= -60 && rawX <= w + 60) {
          const sizePx = Math.max(
            112,
            Math.min(176, Math.round(440 / Math.max(2.2, d)))
          );
          nextSprites.push({
            id,
            kind: item.kind,
            screenX: rawX,
            screenY: clampedY,
            sizePx,
            distanceM: d,
            zone: item.zone,
          });
        }
      });

      setSprites(nextSprites);
    };

    animId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      camera.aspect =
        container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      motionRef.current.stop();
    };
  }, []);

  // Compute nearest Darjeeling site or DHR station within GPS radius
  const nearbyTarget: NearbyTarget | null = useMemo(() => {
    if (gpsCoords.lat === null || gpsCoords.lng === null) return null;

    let best: NearbyTarget | null = null;
    for (const station of DHR_STATIONS) {
      const d = haversineMeters(
        gpsCoords.lat,
        gpsCoords.lng,
        station.coordinates.lat,
        station.coordinates.lng
      );
      if (d <= station.radiusMeters && (!best || d < best.distanceM)) {
        best = { kind: 'station', data: station, distanceM: d };
      }
    }
    for (const site of DARJEELING_SITES) {
      const d = haversineMeters(
        gpsCoords.lat,
        gpsCoords.lng,
        site.coordinates.lat,
        site.coordinates.lng
      );
      if (d <= site.radiusMeters && (!best || d < best.distanceM)) {
        best = { kind: 'site', data: site, distanceM: d };
      }
    }
    return best;
  }, [gpsCoords.lat, gpsCoords.lng]);

  const handleSimulatorChange = (val: string) => {
    setSimId(val);
    if (!val) {
      motionRef.current.setSimulatedLocation(null, null, null);
      return;
    }
    const station = DHR_STATIONS.find((s) => s.id === val);
    if (station) {
      motionRef.current.setSimulatedLocation(
        station.id,
        station.coordinates.lat,
        station.coordinates.lng
      );
      return;
    }
    const site = DARJEELING_SITES.find((s) => s.id === val);
    if (site) {
      motionRef.current.setSimulatedLocation(
        site.id,
        site.coordinates.lat,
        site.coordinates.lng
      );
    }
  };

  const handleRecenter = async () => {
    try {
      await motionRef.current.recenterCurrentLocation();
      setSimId('');
      setLocationError(null);
    } catch (error) {
      setLocationError(
        error instanceof Error ? error.message : 'Could not get your current location.'
      );
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    motionRef.current.applyLookDelta(dx, dy);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleLeftPanelPointerDown = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    leftPanelDragRef.current = {
      active: true,
      x: event.clientX,
      y: event.clientY,
      originX: leftPanelOffset.x,
      originY: leftPanelOffset.y,
    };
  };

  const handleLeftPanelPointerMove = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    const drag = leftPanelDragRef.current;
    if (!drag.active) return;
    setLeftPanelOffset({
      x: drag.originX + event.clientX - drag.x,
      y: drag.originY + event.clientY - drag.y,
    });
  };

  const handleLeftPanelPointerUp = () => {
    leftPanelDragRef.current.active = false;
  };

  const activeCount = collectibles.filter((c) => !c.collected).length;

  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-b from-slate-900 via-teal-950 to-slate-950">
      {/* Live Camera Feed */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover ${
          cameraError || !showCameraFeed ? 'hidden' : 'block'
        }`}
      />

      {/* Simulated Himalayan Backdrop when camera is unavailable */}
      {(cameraError || !showCameraFeed) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-slate-900 via-[#143b4a] to-[#07151e]"
        >
          <div className="absolute inset-x-0 bottom-0 h-3/4 opacity-70">
            <svg
              viewBox="0 0 1440 600"
              preserveAspectRatio="xMidYMax slice"
              className="h-full w-full"
            >
              <path
                d="M0 390 170 220 310 330 520 110 710 340 930 150 1120 310 1300 120 1440 270V600H0Z"
                fill="#173744"
              />
              <path
                d="m0 470 210-180 170 140 210-150 205 160 190-180 210 170 145-120 100 90v200H0Z"
                fill="#0b2632"
              />
              <path
                d="m0 520 230-110 160 55 190-115 200 130 210-105 180 80 165-100 105 55v190H0Z"
                fill="#081820"
              />
            </svg>
          </div>
          <div className="absolute left-1/2 top-1/3 h-56 w-56 -translate-x-1/2 rounded-full bg-amber-200/10 blur-3xl" />
        </div>
      )}

      {/* Drag-to-Look Layer */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      >
        {/* Crisp, Larger 2D Collectible Sprites */}
        {sprites.map((sp) => {
          const style = KIND_STYLES[sp.kind];
          return (
            <div
              key={sp.id}
              style={{
                left: sp.screenX,
                top: sp.screenY,
                width: sp.sizePx,
                height: sp.sizePx,
                transform: 'translate(-50%, -50%)',
              }}
              className={`pointer-events-none absolute z-10 flex flex-col items-center justify-center rounded-full border border-white/25 bg-slate-950/45 p-2 shadow-xl ring-1 ring-white/10 backdrop-blur-md ${style.glow}`}
            >
              <img
                src={preparedAssets[sp.kind]}
                alt={style.label}
                className="pointer-events-none h-full w-full rounded-full object-contain p-2 drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)]"
              />
              <span
                className={`absolute -bottom-3 rounded-full border border-white/15 bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold text-white shadow-md whitespace-nowrap`}
              >
                {style.label} · {sp.zone === 'stair' ? 'Stair' : sp.zone === 'table' ? 'Table' : 'Road'} · {sp.distanceM.toFixed(1)}m
              </span>
            </div>
          );
        })}

        {/* Reward burst when the player reaches a collectible */}
        {bursts.map((b) => (
          <div
            key={b.id}
            style={{
              left: b.x,
              top: b.y,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute z-20"
          >
            <div
              style={{ borderColor: b.color, boxShadow: `0 0 30px ${b.color}` }}
              className="collectible-pop h-24 w-24 rounded-full border-4"
            />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-white/80 bg-slate-950/90 px-3 py-1.5 text-xs font-extrabold text-white shadow-xl animate-bounce">
              {b.reward}
            </span>
          </div>
        ))}
      </div>

      {/* GPS controls */}
      <div
        className="absolute top-16 left-3 z-20 flex flex-col gap-1 sm:left-4"
        style={{
          transform: `translate(${leftPanelOffset.x}px, ${leftPanelOffset.y}px)`,
        }}
      >
        <button
          type="button"
          onPointerDown={handleLeftPanelPointerDown}
          onPointerMove={handleLeftPanelPointerMove}
          onPointerUp={handleLeftPanelPointerUp}
          onPointerCancel={handleLeftPanelPointerUp}
          className="hud-glass flex w-fit touch-none items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold text-slate-300"
          aria-label="Drag location controls"
          title="Drag to reposition location controls"
        >
          <Grip className="h-3 w-3" />
          Location
        </button>
        <div className="flex flex-wrap items-center gap-2">
        <div className="hud-glass rounded-full px-2.5 py-1 flex items-center gap-1.5 text-[11px] text-slate-200">
          <select
            value={simId}
            onChange={(e) => handleSimulatorChange(e.target.value)}
            aria-label="GPS Location Simulator"
            className="bg-transparent text-[11px] text-slate-100 focus:outline-none cursor-pointer max-w-[155px]"
          >
            <option value="" className="bg-slate-900">
              Simulate location
            </option>
            <optgroup label="DHR Gateway Stations" className="bg-slate-900">
              {DHR_STATIONS.map((s) => (
                <option key={s.id} value={s.id} className="bg-slate-900">
                  Sim: {s.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Darjeeling Sites" className="bg-slate-900">
              {DARJEELING_SITES.map((s) => (
                <option key={s.id} value={s.id} className="bg-slate-900">
                  Sim: {s.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Center on my current location"
          title="Center on my current location"
          className="hud-glass flex h-9 w-9 items-center justify-center rounded-full text-slate-100 transition hover:bg-slate-800/80 active:scale-95"
        >
          <Crosshair className="h-5 w-5" />
        </button>

        {(analysis?.hasStairs || analysis?.hasDoorway) && (
          <span className="hud-glass rounded-full px-2.5 py-1 text-[10px] font-semibold text-cyan-300">
            {analysis.hasStairs ? 'Stairs Detected' : 'Doorway Detected'}
          </span>
        )}
        </div>
      </div>
      {locationError && (
        <div
          role="alert"
          className="absolute left-3 top-28 z-20 max-w-xs rounded-xl bg-slate-950/85 px-3 py-2 text-xs text-amber-200 shadow-lg"
        >
          {locationError}
        </div>
      )}

      {/* Obstruction Warning */}
      {analysis?.isObstructed && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-20 max-w-sm w-[90%] hud-glass rounded-xl px-4 py-2 flex items-center gap-2 text-amber-300 text-xs shadow-lg">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{analysis.obstructionReason}</span>
        </div>
      )}

      {/* Camera Fallback Notice */}
      {cameraError && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-20 max-w-md w-[90%] hud-glass rounded-xl px-3.5 py-2 flex items-center gap-2 text-slate-200 text-xs">
          <CameraOff className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {cameraError} Move with WASD, arrow keys, or Step Forward to collect.
          </span>
        </div>
      )}

      {/* Bottom-Left: GPS-Gated Landmark / Station Scanner */}
      <div className="absolute bottom-32 left-4 sm:bottom-5 sm:left-5 z-30">
        {nearbyTarget ? (
          <button
            type="button"
            onClick={() => onOpenScanner(nearbyTarget)}
            className="hud-glass px-3.5 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-semibold text-emerald-300 border border-emerald-400/50 hover:bg-slate-800/80 active:scale-95 transition shadow-xl"
          >
            <Radar className="w-5 h-5 animate-pulse" />
            <span>
              Scan {nearbyTarget.kind === 'station' ? 'Station' : 'Site'}
            </span>
          </button>
        ) : (
          <div
            title="Walk to one of the 10 Darjeeling sites or Sukna/Tindharia/Kurseong station (or use the GPS Simulator) to unlock Scan"
            className="hud-glass px-3 py-2 rounded-2xl flex items-center gap-1.5 text-[11px] text-slate-400 opacity-75"
          >
            <Radar className="w-5 h-5" />
            <span className="hidden sm:inline">Scan (GPS at Site/Station)</span>
            <span className="sm:hidden">Scan Locked</span>
          </div>
        )}
      </div>

      {/* Bottom-Right: Step Forward (+2m) */}
      <button
        type="button"
        onClick={() => motionRef.current.stepForward(2)}
        title="Walk 2 meters forward (or use WASD / Arrow keys)"
        className="absolute bottom-32 right-4 sm:bottom-5 sm:right-5 z-30 hud-glass px-3 py-2 rounded-2xl flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800/80 active:scale-95 transition shadow-xl"
      >
        <Footprints className="w-5 h-5" />
        <span>Step Forward (+2m)</span>
      </button>

      {/* Respawn helper when all nearby items are collected */}
      {activeCount === 0 && (
        <button
          onClick={() => {
            const st = motionRef.current.getState();
            onRequestRespawn({ x: st.posX, z: st.posZ }, analysis, st.yaw);
          }}
          className="absolute left-3 top-28 z-20 hud-glass px-3 py-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800/80 transition sm:left-4"
        >
          <Sparkles className="w-5 h-5" />
          Spawn Nearby Collectibles
        </button>
      )}
    </div>
  );
};
