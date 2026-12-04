import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeftRight,
  AlertTriangle,
  CameraOff,
  Footprints,
  Map as MapIcon,
  Radar,
  X,
} from 'lucide-react';
import { DARJEELING_SITES, DHR_STATIONS } from '../data/darjeelingSites';
import { DarkMapView } from './DarkMapView';
import { MotionController } from '../engine/motionController';
import { SceneAnalyzer } from '../engine/sceneAnalyzer';
import { RAW_ASSET_PATHS } from '../engine/assetTo3D';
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
  onMovementSpawn: (
    playerPos: { x: number; z: number },
    analysis: SceneAnalysis | null,
    yaw: number,
    count: number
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
  columnIndex: 0 | 1 | 2;
  screenX: number;
  screenY: number;
  sizePx: number;
  distanceM: number;
  zone: SceneZone;
}

interface ColumnMotion {
  columnIndex: 0 | 1 | 2;
  homeColumnIndex: 0 | 1 | 2;
}

interface TrailPoint {
  x: number;
  y: number;
  at: number;
}

interface PointerTrail {
  id: number;
  points: TrailPoint[];
}

interface RadialBurst {
  id: string;
  x: number;
  y: number;
  color: string;
  reward: string;
}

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

const WALK_SPEED_MPS = 3.2;
const SPAWN_COOLDOWN_MS = 9000;
const MEANINGFUL_MOVE_METERS = 1.8;
const MEANINGFUL_VIEW_ROTATION = 0.4;

const BASE_REWARDS: Record<CollectibleKind, { exp: number; coins: number }> = {
  coin: { exp: 5, coins: 10 },
  exp: { exp: 25, coins: 5 },
  boost: { exp: 15, coins: 10 },
  puzzle: { exp: 20, coins: 10 },
  cube: { exp: 15, coins: 10 },
  scroll: { exp: 45, coins: 15 },
};

let sharedAudioCtx: AudioContext | null = null;

function normalizeAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function sceneChangedMeaningfully(
  previous: SceneAnalysis | null,
  current: SceneAnalysis | null
): boolean {
  if (!previous || !current) return false;
  return (
    previous.placementZone !== current.placementZone ||
    previous.hasStairs !== current.hasStairs ||
    previous.hasDoorway !== current.hasDoorway ||
    Math.abs(previous.meanLuminance - current.meanLuminance) >= 24 ||
    Math.abs(previous.variance - current.variance) >= 32 ||
    Math.abs(previous.skyRatio - current.skyRatio) >= 0.14 ||
    Math.abs(previous.groundRatio - current.groundRatio) >= 0.14 ||
    (previous.visionSignature !== null &&
      current.visionSignature !== null &&
      previous.visionSignature !== current.visionSignature)
  );
}

function getSceneSignature(analysis: SceneAnalysis): string {
  return [
    analysis.placementZone,
    analysis.hasStairs,
    analysis.hasDoorway,
    Math.floor(analysis.meanLuminance / 24),
    Math.floor(analysis.variance / 32),
    Math.floor(analysis.skyRatio / 0.14),
    Math.floor(analysis.groundRatio / 0.14),
    analysis.visionSignature ?? 'vision-pending',
  ].join(':');
}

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
  onMovementSpawn,
  onOpenScanner,
  onGpsCoordsChange,
  boostActive,
  showCameraFeed,
  soundEffectsEnabled,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const worldPosRef = useRef<Map<string, THREE.Vector3>>(new Map());
  const columnMotionRef = useRef<Map<string, ColumnMotion>>(new Map());
  const claimedIdsRef = useRef<Set<string>>(new Set());
  const failedAssetKindsRef = useRef<Set<CollectibleKind>>(new Set());
  const collectiblesRef = useRef<SpawnedCollectible[]>(collectibles);
  const onCollectRef = useRef(onCollect);
  const onMovementSpawnRef = useRef(onMovementSpawn);
  const analysisRef = useRef<SceneAnalysis | null>(null);
  const boostActiveRef = useRef(boostActive);
  const soundEffectsEnabledRef = useRef(soundEffectsEnabled);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailStrokesRef = useRef<PointerTrail[]>([]);
  const activeTrailRef = useRef<{ pointerId: number; trailId: number } | null>(
    null
  );
  const nextTrailIdRef = useRef(0);
  const keysRef = useRef<Set<string>>(new Set());
  const motionRef = useRef<MotionController>(new MotionController());
  const analyzerRef = useRef<SceneAnalyzer>(new SceneAnalyzer());
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [mainView, setMainView] = useState<'camera' | 'map'>('camera');
  const [dismissedCameraError, setDismissedCameraError] = useState<
    string | null
  >(null);
  const [analysis, setAnalysis] = useState<SceneAnalysis | null>(null);
  const [sprites, setSprites] = useState<ProjectedSprite[]>([]);
  const [bursts, setBursts] = useState<RadialBurst[]>([]);
  const [gpsCoords, setGpsCoords] = useState<{
    lat: number | null;
    lng: number | null;
  }>({ lat: null, lng: null });
  const [failedAssetKinds, setFailedAssetKinds] = useState<
    Partial<Record<CollectibleKind, boolean>>
  >({});
  boostActiveRef.current = boostActive;
  soundEffectsEnabledRef.current = soundEffectsEnabled;
  analysisRef.current = analysis;

  useEffect(() => {
    const analyzer = new SceneAnalyzer();
    analyzerRef.current = analyzer;
    return () => analyzer.dispose();
  }, []);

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
        columnMotionRef.current.delete(id);
        claimedIdsRef.current.delete(id);
      }
    });
    const columnCounts = [0, 0, 0];
    collectibles.forEach((item) => {
      if (item.collected) return;
      if (!worldPosRef.current.has(item.id)) {
        worldPosRef.current.set(
          item.id,
          new THREE.Vector3(item.position.x, item.position.y, item.position.z)
        );
      }

      const currentMotion = columnMotionRef.current.get(item.id);
      if (currentMotion) {
        columnCounts[currentMotion.homeColumnIndex]++;
        return;
      }

      let columnIndex =
        item.columnIndex ??
        (columnCounts.indexOf(Math.min(...columnCounts)) as 0 | 1 | 2);
      if (columnCounts[columnIndex] >= 2) {
        columnIndex = columnCounts.indexOf(Math.min(...columnCounts)) as
          | 0
          | 1
          | 2;
      }
      columnCounts[columnIndex]++;
      columnMotionRef.current.set(item.id, {
        columnIndex,
        homeColumnIndex: columnIndex,
      });
    });
  }, [collectibles]);

  useEffect(() => {
    onCollectRef.current = onCollect;
  }, [onCollect]);

  useEffect(() => {
    onMovementSpawnRef.current = onMovementSpawn;
  }, [onMovementSpawn]);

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
            width: { ideal: 720 },
            height: { ideal: 1280 },
          },
          audio: false,
        });
        if (!cancelled && videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setCameraError(null);
          setDismissedCameraError(null);
          void analyzerRef.current.initObjectDetector();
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
    columnMotionRef.current.delete(id);
    if (soundEffectsEnabledRef.current) playCollectChime();
    triggerBurstAt(screenX, screenY, item.kind);
    onCollectRef.current(item);
  };

  // Keep the camera-relative collectible projection synchronized with movement.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    motionRef.current.start((st) => {
      setGpsCoords((prev) =>
        prev.lat === st.gpsLat && prev.lng === st.gpsLng
          ? prev
          : { lat: st.gpsLat, lng: st.gpsLng }
      );
    });

    let animId = 0;
    let lastTime = performance.now();
    const initialMotion = motionRef.current.getState();
    let previousX = initialMotion.posX;
    let previousZ = initialMotion.posZ;
    let spawnYaw = initialMotion.yaw;
    let spawnPitch = initialMotion.pitch;
    let yawTarget = initialMotion.yaw;
    let projectedYaw = initialMotion.yaw;
    let distanceSinceSpawn = 0;
    let lastSpawnAt = Number.NEGATIVE_INFINITY;
    let spawnScene = analysisRef.current;
    let lastAnalysisTimestamp = -1;
    let candidateSceneKey: string | null = null;
    let candidateSceneSince = 0;
    let candidateSceneSamples = 0;
    let stableSceneChange = false;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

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

      const motion = motionRef.current.getState();
      const currentX = motion.posX;
      const currentZ = motion.posZ;
      const movementX = currentX - previousX;
      const movementZ = currentZ - previousZ;
      const movementLengthSq = movementX * movementX + movementZ * movementZ;
      const movementDistance = Math.sqrt(movementLengthSq);
      distanceSinceSpawn += movementDistance;
      const yawFromSpawn = Math.abs(normalizeAngle(motion.yaw - spawnYaw));
      const pitchFromSpawn = Math.abs(motion.pitch - spawnPitch);
      const yawTargetDelta = normalizeAngle(motion.yaw - yawTarget);
      if (Math.abs(yawTargetDelta) >= 0.035) yawTarget = motion.yaw;
      projectedYaw = normalizeAngle(
        projectedYaw +
          normalizeAngle(yawTarget - projectedYaw) * Math.min(1, dt * 9)
      );

      const currentAnalysis = analysisRef.current;
      if (!spawnScene && currentAnalysis) spawnScene = currentAnalysis;
      if (
        spawnScene &&
        currentAnalysis?.visionSignature !== null &&
        currentAnalysis?.visionSignature !== undefined &&
        spawnScene.visionSignature === null
      ) {
        spawnScene = {
          ...spawnScene,
          visionSignature: currentAnalysis.visionSignature,
        };
      }
      if (
        currentAnalysis &&
        currentAnalysis.timestamp !== lastAnalysisTimestamp
      ) {
        lastAnalysisTimestamp = currentAnalysis.timestamp;
        if (sceneChangedMeaningfully(spawnScene, currentAnalysis)) {
          const sceneKey = getSceneSignature(currentAnalysis);
          if (sceneKey === candidateSceneKey) {
            candidateSceneSamples++;
          } else {
            candidateSceneKey = sceneKey;
            candidateSceneSince = now;
            candidateSceneSamples = 1;
          }
          stableSceneChange =
            candidateSceneSamples >= 2 && now - candidateSceneSince >= 600;
        } else {
          candidateSceneKey = null;
          candidateSceneSamples = 0;
          stableSceneChange = false;
        }
      }
      const movedMeaningfully =
        distanceSinceSpawn >= MEANINGFUL_MOVE_METERS ||
        yawFromSpawn >= MEANINGFUL_VIEW_ROTATION ||
        pitchFromSpawn >= 0.28;
      const viewChangedMeaningfully =
        stableSceneChange ||
        yawFromSpawn >= MEANINGFUL_VIEW_ROTATION ||
        pitchFromSpawn >= 0.28 ||
        distanceSinceSpawn >= MEANINGFUL_MOVE_METERS;
      const activeCollectibles = collectiblesRef.current.filter(
        (item) => !item.collected
      ).length;
      if (
        movedMeaningfully &&
        viewChangedMeaningfully &&
        activeCollectibles < 4 &&
        now - lastSpawnAt >= SPAWN_COOLDOWN_MS
      ) {
        onMovementSpawnRef.current(
          { x: currentX, z: currentZ },
          currentAnalysis,
          motion.yaw,
          1
        );
        distanceSinceSpawn = 0;
        spawnYaw = motion.yaw;
        spawnPitch = motion.pitch;
        lastSpawnAt = now;
        spawnScene = currentAnalysis;
        candidateSceneKey = null;
        candidateSceneSamples = 0;
        stableSceneChange = false;
      }

      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const columnWidth = w / 3;
      const horizontalPadding = Math.max(10, w * 0.025);
      const sizePx = Math.max(
        1,
        Math.min(
          96,
          Math.round(w / 4.2),
          Math.floor(columnWidth - horizontalPadding * 2)
        )
      );
      const topPadding = Math.min(120, h * 0.12);
      const bottomSafeArea = Math.max(200, h * 0.2);
      const lowestCenterY = Math.max(
        topPadding + sizePx / 2,
        h - bottomSafeArea - sizePx / 2
      );
      const nextSprites: ProjectedSprite[] = [];

      worldPosRef.current.forEach((pos, id) => {
        if (claimedIdsRef.current.has(id)) return;
        const item = collectiblesRef.current.find(
          (c) => c.id === id && !c.collected
        );
        if (!item) return;
        const lane = columnMotionRef.current.get(id);
        if (!lane) return;

        const offsetX = pos.x - currentX;
        const offsetZ = pos.z - currentZ;
        const distanceM = Math.hypot(pos.x - currentX, pos.z - currentZ);

        const relativeBearing = normalizeAngle(
          Math.atan2(offsetX, -offsetZ) + projectedYaw
        );
        const horizontalFov = 0.96;
        const projectedX =
          w / 2 +
          (Math.tan(relativeBearing) / Math.tan(horizontalFov)) * (w / 2);
        const columnIndex = Math.max(
          0,
          Math.min(2, Math.floor((THREE.MathUtils.clamp(projectedX, 0, w) / w) * 3))
        ) as 0 | 1 | 2;
        lane.columnIndex = columnIndex;
        const depth = THREE.MathUtils.clamp(distanceM / 18, 0, 1);
        const screenX = (columnIndex + 0.5) * columnWidth;
        const screenY =
          topPadding + (1 - depth) * (lowestCenterY - topPadding);

        if (Math.abs(relativeBearing) > horizontalFov) return;

        nextSprites.push({
          id,
          kind: item.kind,
          columnIndex,
          screenX,
          screenY,
          sizePx,
          distanceM,
          zone: item.zone,
        });
      });

      previousX = currentX;
      previousZ = currentZ;
      setSprites(nextSprites);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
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

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, [data-collectible]')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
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

  const handleAssetError = (kind: CollectibleKind) => {
    if (failedAssetKindsRef.current.has(kind)) return;
    failedAssetKindsRef.current.add(kind);
    console.warn(`Failed to load collectible artwork: ${RAW_ASSET_PATHS[kind]}`);
    setFailedAssetKinds((current) => ({ ...current, [kind]: true }));
  };

  useEffect(() => {
    const canvas = trailCanvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = Math.round(bounds.width * pixelRatio);
      canvas.height = Math.round(bounds.height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const addPointerDown = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      ) {
        return;
      }

      const trailId = nextTrailIdRef.current++;
      trailStrokesRef.current.push({
        id: trailId,
        points: [
          {
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top,
            at: performance.now(),
          },
        ],
      });
      activeTrailRef.current = { pointerId: event.pointerId, trailId };
    };

    const addPointerMove = (event: PointerEvent) => {
      const activeTrail = activeTrailRef.current;
      if (!activeTrail || activeTrail.pointerId !== event.pointerId) return;
      const bounds = canvas.getBoundingClientRect();
      const stroke = trailStrokesRef.current.find(
        (candidate) => candidate.id === activeTrail.trailId
      );
      if (!stroke) return;

      const point = {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
        at: performance.now(),
      };
      const previous = stroke.points[stroke.points.length - 1];
      if (Math.hypot(point.x - previous.x, point.y - previous.y) >= 2) {
        stroke.points.push(point);
        if (stroke.points.length > 180) stroke.points.shift();
      }
    };

    const endPointerTrail = (event: PointerEvent) => {
      if (activeTrailRef.current?.pointerId === event.pointerId) {
        activeTrailRef.current = null;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointerdown', addPointerDown, true);
    window.addEventListener('pointermove', addPointerMove, true);
    window.addEventListener('pointerup', endPointerTrail, true);
    window.addEventListener('pointercancel', endPointerTrail, true);

    let animationFrame = 0;
    const drawTrail = (now: number) => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = window.devicePixelRatio || 1;
      if (
        canvas.width !== Math.round(bounds.width * pixelRatio) ||
        canvas.height !== Math.round(bounds.height * pixelRatio)
      ) {
        resizeCanvas();
      }
      context.clearRect(0, 0, bounds.width, bounds.height);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.shadowColor = 'rgba(103, 232, 249, 0.8)';
      context.shadowBlur = 10;

      trailStrokesRef.current = trailStrokesRef.current
        .map((stroke) => ({
          ...stroke,
          points: stroke.points.filter((point) => now - point.at < 850),
        }))
        .filter((stroke) => stroke.points.length > 0);

      trailStrokesRef.current.forEach((stroke) => {
        if (stroke.points.length === 1) {
          const point = stroke.points[0];
          const opacity = Math.max(0, 1 - (now - point.at) / 850);
          context.beginPath();
          context.arc(point.x, point.y, 3 + opacity * 4, 0, Math.PI * 2);
          context.fillStyle = `rgba(165, 243, 252, ${opacity})`;
          context.fill();
          return;
        }

        for (let index = 1; index < stroke.points.length; index++) {
          const previous = stroke.points[index - 1];
          const point = stroke.points[index];
          const opacity = Math.max(0, 1 - (now - point.at) / 850);
          context.beginPath();
          context.moveTo(previous.x, previous.y);
          context.lineTo(point.x, point.y);
          context.strokeStyle = `rgba(103, 232, 249, ${opacity})`;
          context.lineWidth = 2 + opacity * 2;
          context.stroke();
        }
      });
      context.shadowBlur = 0;
      animationFrame = window.requestAnimationFrame(drawTrail);
    };
    animationFrame = window.requestAnimationFrame(drawTrail);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointerdown', addPointerDown, true);
      window.removeEventListener('pointermove', addPointerMove, true);
      window.removeEventListener('pointerup', endPointerTrail, true);
      window.removeEventListener('pointercancel', endPointerTrail, true);
    };
  }, []);

  const cameraIsMain = mainView === 'camera';
  const mapIsMain = mainView === 'map';
  const cameraPaneLayout = cameraIsMain
    ? 'inset-0 z-0 h-full w-full rounded-none'
    : 'right-3 top-14 z-20 h-40 w-28 rounded-2xl border border-white/30 shadow-2xl';
  const mapPaneLayout = mapIsMain
    ? 'inset-0 z-0 h-full w-full rounded-none'
    : 'right-3 top-14 z-20 h-40 w-28 rounded-2xl border border-white/30 shadow-2xl';

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950">
      <div
        role="region"
        aria-label="Camera Scan"
        className={`absolute overflow-hidden bg-gradient-to-b from-slate-900 via-teal-950 to-slate-950 transition-all duration-500 ease-in-out ${cameraPaneLayout}`}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 h-full w-full object-cover ${
            cameraError || !showCameraFeed ? 'hidden' : 'block'
          }`}
        />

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

        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`absolute inset-0 h-full w-full ${
            cameraIsMain
              ? 'touch-none cursor-grab active:cursor-grabbing'
              : 'pointer-events-none'
          }`}
        >
          {cameraIsMain && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] grid grid-cols-3"
            >
              {[0, 1, 2].map((columnIndex) => (
                <div
                  key={columnIndex}
                  className={`relative border-white/10 ${
                    columnIndex < 2 ? 'border-r' : ''
                  }`}
                >
                  <span className="absolute left-1/2 top-24 flex -translate-x-1/2 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-slate-950/25 px-2 py-1 text-[8px] font-semibold tracking-[0.16em] text-white/45">
                    COLUMN {columnIndex}
                  </span>
                </div>
              ))}
            </div>
          )}

          {cameraIsMain &&
            sprites.map((sp) => {
              const style = KIND_STYLES[sp.kind];
              return (
                <button
                  type="button"
                  key={sp.id}
                  data-collectible
                  aria-label={`${style.label} in column ${sp.columnIndex}, tap to collect`}
                  title="Tap to collect"
                  onClick={() => redeemItem(sp.id, sp.screenX, sp.screenY)}
                  style={{
                    left: sp.screenX,
                    top: sp.screenY,
                    width: sp.sizePx,
                    height: sp.sizePx,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute z-10 flex cursor-pointer flex-col items-center justify-center rounded-full border border-white/25 bg-slate-950/55 p-2 text-white shadow-xl ring-2 ring-white/10 backdrop-blur-md transition hover:scale-110 ${style.glow} ${style.ring}`}
                >
                  {failedAssetKinds[sp.kind] ? (
                    <span className="pointer-events-none px-1 text-center text-xs font-bold text-white">
                      {style.label}
                    </span>
                  ) : (
                    <img
                      src={RAW_ASSET_PATHS[sp.kind]}
                      alt={style.label}
                      onError={() => handleAssetError(sp.kind)}
                      className={`pointer-events-none h-full w-full object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)] ${
                        sp.kind === 'puzzle' ? 'mix-blend-multiply' : ''
                      }`}
                    />
                  )}
                  <span className="pointer-events-none absolute -bottom-4 whitespace-nowrap rounded-full border border-white/15 bg-slate-950/90 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-md">
                    {style.label} ·{' '}
                    {sp.zone === 'stair'
                      ? 'Stair'
                      : sp.zone === 'table'
                      ? 'Table'
                      : 'Road'}{' '}
                    · {sp.distanceM.toFixed(1)}m · TAP
                  </span>
                </button>
              );
            })}

          {cameraIsMain &&
            bursts.map((burst) => (
              <div
                key={burst.id}
                style={{
                  left: burst.x,
                  top: burst.y,
                  transform: 'translate(-50%, -50%)',
                }}
                className="pointer-events-none absolute z-20"
              >
                <div
                  style={{
                    borderColor: burst.color,
                    boxShadow: `0 0 30px ${burst.color}`,
                  }}
                  className="collectible-pop h-24 w-24 rounded-full border-4"
                />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-white/80 bg-slate-950/90 px-3 py-1.5 text-xs font-extrabold text-white shadow-xl animate-bounce">
                  {burst.reward}
                </span>
              </div>
            ))}
        </div>

        {!cameraIsMain && (
          <button
            type="button"
            onClick={() => setMainView('camera')}
            aria-label="Swap Camera Scan to the main view"
            title="Show Camera Scan"
            className="absolute inset-0 z-20 flex items-end justify-between bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40 p-2 text-left text-[9px] font-bold uppercase tracking-wider text-white"
          >
            <span>{cameraError || !showCameraFeed ? 'Scenic Scan' : 'Camera Scan'}</span>
            <span className="rounded-full border border-white/20 bg-slate-950/70 p-1.5">
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </span>
          </button>
        )}
      </div>

      <div
        role="region"
        aria-label="Dark Map"
        className={`absolute overflow-hidden bg-[#07111b] transition-all duration-500 ease-in-out ${mapPaneLayout}`}
      >
        <DarkMapView coordinates={gpsCoords} compact={!mapIsMain} />
        {!mapIsMain && (
          <button
            type="button"
            onClick={() => setMainView('map')}
            aria-label="Swap Dark Map to the main view"
            title="Show Dark Map"
            className="absolute inset-0 z-20 flex items-end justify-between bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/35 p-2 text-left text-[9px] font-bold uppercase tracking-wider text-white"
          >
            <span className="flex items-center gap-1">
              <MapIcon className="h-3 w-3" />
              Dark Map
            </span>
            <span className="rounded-full border border-white/20 bg-slate-950/70 p-1.5">
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </span>
          </button>
        )}
      </div>

      {/* Obstruction Warning */}
      {cameraIsMain && analysis?.isObstructed && (
        <div className="absolute left-1/2 top-[14rem] z-40 flex w-[90%] max-w-sm -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-2 text-xs text-amber-300 shadow-lg hud-glass">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{analysis.obstructionReason}</span>
        </div>
      )}

      {/* Camera Fallback Notice */}
      {cameraIsMain &&
        cameraError &&
        dismissedCameraError !== cameraError && (
          <div
            title={cameraError}
            className="absolute left-2 top-14 z-40 flex max-w-[calc(100%_-_9rem)] items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] text-slate-200 hud-glass"
          >
            <CameraOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="max-w-[13rem] truncate">
              Camera unavailable · using scenic fallback
            </span>
            <button
              type="button"
              aria-label="Dismiss camera status"
              onClick={() => setDismissedCameraError(cameraError)}
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-slate-300 hover:bg-white/10"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

      {/* GPS scan and movement actions share a safe-area-aware bottom row. */}
      <div
        className="absolute inset-x-2 z-40 flex items-center justify-between gap-1.5 px-1"
        style={{ bottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
      >
        {nearbyTarget ? (
          <button
            type="button"
            onClick={() => onOpenScanner(nearbyTarget)}
            className="hud-glass flex min-h-10 min-w-0 items-center gap-1.5 rounded-2xl border border-emerald-400/50 px-2.5 text-[11px] font-semibold text-emerald-300 shadow-xl transition hover:bg-slate-800/80 active:scale-95"
          >
            <Radar className="h-4 w-4 shrink-0 animate-pulse" />
            <span className="truncate">
              Scan {nearbyTarget.kind === 'station' ? 'Station' : 'Site'}
            </span>
          </button>
        ) : (
          <div
            title="Walk to a Darjeeling site or DHR station to unlock Scan"
            className="hud-glass flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-2xl px-2.5 text-[11px] text-slate-400 opacity-75"
          >
            <Radar className="h-4 w-4 shrink-0" />
            <span>Scan</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => motionRef.current.stepForward(2)}
          title="Walk 2 meters forward (or use WASD / Arrow keys)"
          className="hud-glass flex min-h-10 min-w-0 items-center gap-1 rounded-2xl px-2 text-[10px] font-semibold text-amber-300 shadow-xl transition hover:bg-slate-800/80 active:scale-95"
        >
          <Footprints className="h-4 w-4 shrink-0" />
          <span className="truncate">Step Forward (+2m)</span>
        </button>
      </div>

      <canvas
        ref={trailCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[80] h-full w-full"
      />
    </div>
  );
};
