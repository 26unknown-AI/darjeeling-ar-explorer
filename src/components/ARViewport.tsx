import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  CameraOff,
  Footprints,
  Radar,
  Sparkles,
} from 'lucide-react';
import {
  animateCollectibleEffects,
  createCollectibleMesh,
} from '../engine/assetTo3D';
import { SceneAnalyzer } from '../engine/sceneAnalyzer';
import { MotionController } from '../engine/motionController';
import { SceneAnalysis, SpawnedCollectible, TravelMode } from '../types/game';

interface ARViewportProps {
  collectibles: SpawnedCollectible[];
  travelMode: TravelMode;
  onCollect: (item: SpawnedCollectible) => void;
  onRequestRespawn: (
    playerPos: { x: number; z: number },
    analysis: SceneAnalysis | null
  ) => void;
  onScanLandmark: (payload: {
    gpsLat: number | null;
    gpsLng: number | null;
    playerPos: { x: number; z: number };
    analysis: SceneAnalysis | null;
  }) => void;
}

interface ParticleBurst {
  points: THREE.Points;
  velocities: Float32Array;
  age: number;
  maxAge: number;
}

interface ExpandingRing {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
}

const MAGNETIC_PULL_DISTANCE = 2.8;
const AUTO_CLAIM_DISTANCE = 1.25;
const WALK_SPEED_MPS = 3.2;

let sharedAudioCtx: AudioContext | null = null;

/** Synthesizes a bright two-tone chime using the Web Audio API. */
function playCollectChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }

    const now = sharedAudioCtx.currentTime;
    const notes = [880, 1318.5];
    notes.forEach((freq, idx) => {
      if (!sharedAudioCtx) return;
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.065 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.28);
      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.3);
    });
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

/** Creates a 20-particle golden/cyan Three.js Points burst at the claimed position. */
function spawnClaimBurst(
  scene: THREE.Scene,
  origin: THREE.Vector3
): ParticleBurst {
  const count = 20;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);

  const gold = new THREE.Color(0xfacc15);
  const cyan = new THREE.Color(0x38bdf8);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = origin.x;
    positions[i * 3 + 1] = origin.y;
    positions[i * 3 + 2] = origin.z;

    const c = i % 2 === 0 ? gold : cyan;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 1.6 + Math.random() * 2.2;
    velocities[i * 3] = speed * Math.sin(phi) * Math.cos(theta);
    velocities[i * 3 + 1] = speed * Math.cos(phi) + 0.6;
    velocities[i * 3 + 2] = speed * Math.sin(phi) * Math.sin(theta);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.11,
    vertexColors: true,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);
  return { points, velocities, age: 0, maxAge: 0.75 };
}

/** Spawns an expanding glowing shockwave ring on redemption. */
function spawnExpandingRing(
  scene: THREE.Scene,
  origin: THREE.Vector3
): ExpandingRing {
  const geo = new THREE.RingGeometry(0.18, 0.28, 32);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(origin);
  mesh.rotation.x = -Math.PI / 2;
  scene.add(mesh);
  return { mesh, age: 0, maxAge: 0.55 };
}

/** Spawns a small glowing trail particle behind a magnetically pulled collectible. */
function spawnTrailParticle(
  scene: THREE.Scene,
  origin: THREE.Vector3
): ParticleBurst {
  const positions = new Float32Array([
    origin.x + (Math.random() - 0.5) * 0.14,
    origin.y + (Math.random() - 0.5) * 0.14,
    origin.z + (Math.random() - 0.5) * 0.14,
  ]);
  const colors = new Float32Array([1.0, 0.85, 0.25]);
  const velocities = new Float32Array([0, 0.15, 0]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.09,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);
  return { points, velocities, age: 0, maxAge: 0.35 };
}

export const ARViewport: React.FC<ARViewportProps> = ({
  collectibles,
  travelMode,
  onCollect,
  onRequestRespawn,
  onScanLandmark,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const meshMapRef = useRef<Map<string, THREE.Group>>(new Map());
  const burstsRef = useRef<ParticleBurst[]>([]);
  const ringsRef = useRef<ExpandingRing[]>([]);
  const claimedIdsRef = useRef<Set<string>>(new Set());
  const collectiblesRef = useRef<SpawnedCollectible[]>(collectibles);
  const onCollectRef = useRef(onCollect);
  const travelModeRef = useRef<TravelMode>(travelMode);
  const keysRef = useRef<Set<string>>(new Set());
  const motionRef = useRef<MotionController>(new MotionController());
  const analyzerRef = useRef<SceneAnalyzer>(new SceneAnalyzer());
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    x: number;
    y: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
  });

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<SceneAnalysis | null>(null);
  const [steps, setSteps] = useState(0);
  const [isIndoorMode, setIsIndoorMode] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    collectiblesRef.current = collectibles;
  }, [collectibles]);

  useEffect(() => {
    onCollectRef.current = onCollect;
  }, [onCollect]);

  // Sync travel mode
  useEffect(() => {
    travelModeRef.current = travelMode;
    motionRef.current.setMode(travelMode);
  }, [travelMode]);

  // Keyboard WASD / Arrow movement in Walking mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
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

  // Initialize camera stream (rear camera priority) + SceneAnalyzer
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
            'Camera permission denied or no camera found. Using simulated Himalayan backdrop.'
          );
        }
      }
    }

    startCamera();
    analyzerRef.current.initSemanticModel();

    const interval = window.setInterval(() => {
      if (videoRef.current && !cameraError) {
        const nextAnalysis = analyzerRef.current.analyzeVideoFrame(
          videoRef.current
        );
        setAnalysis(nextAnalysis);
        motionRef.current.setIndoorHint(nextAnalysis.isIndoor);
      }
    }, 800);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [cameraError]);

  const redeemCollectible = (id: string, group: THREE.Group) => {
    const scene = sceneRef.current;
    if (!scene || claimedIdsRef.current.has(id)) return;

    claimedIdsRef.current.add(id);
    burstsRef.current.push(spawnClaimBurst(scene, group.position));
    ringsRef.current.push(spawnExpandingRing(scene, group.position));
    playCollectChime();

    // Remove mesh immediately for instant visual feedback
    scene.remove(group);
    meshMapRef.current.delete(id);

    const item = collectiblesRef.current.find(
      (c) => c.id === id && !c.collected
    );
    if (item) {
      onCollectRef.current(item);
    }
  };

  // Initialize Three.js WebGL overlay
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      65,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3-point lighting: Hemisphere sky/ground + Directional key + Rim point light
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 1.4, 18);
    rimLight.position.set(-3, 2, -4);
    scene.add(rimLight);

    motionRef.current.start((st) => {
      setSteps(st.steps);
      setIsIndoorMode(st.isIndoorOrLowGps);
    });

    let animId = 0;
    const clock = new THREE.Clock();
    let trailAccum = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // Desktop/laptop WASD & Arrow simulation in Walking mode, or Train wave drift
      if (travelModeRef.current === 'walking') {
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
      } else {
        motionRef.current.updateTrainWave(dt, t);
      }

      const motion = motionRef.current.getState();
      camera.position.set(motion.posX, 0, motion.posZ);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = motion.yaw;
      camera.rotation.x = motion.pitch;

      trailAccum += dt;
      const emitTrail = trailAccum >= 0.045;
      if (emitTrail) trailAccum = 0;

      // Proximity Magnetic Pull (< 2.8m) & Auto-Claim (< 1.25m)
      meshMapRef.current.forEach((group, id) => {
        if (claimedIdsRef.current.has(id)) return;

        const d = camera.position.distanceTo(group.position);

        if (d < AUTO_CLAIM_DISTANCE) {
          redeemCollectible(id, group);
          return;
        }

        let spinMultiplier = 1;
        if (d < MAGNETIC_PULL_DISTANCE) {
          const pullAlpha = Math.min(1, dt * 3.6);
          group.position.lerp(camera.position, pullAlpha);
          spinMultiplier = 1 + (MAGNETIC_PULL_DISTANCE - d) * 2.8;
          if (emitTrail) {
            burstsRef.current.push(spawnTrailParticle(scene, group.position));
          }
        }

        animateCollectibleEffects(group, t, dt, spinMultiplier);
      });

      // Animate and clean up claim bursts & magnetic trails
      for (let i = burstsRef.current.length - 1; i >= 0; i--) {
        const burst = burstsRef.current[i];
        burst.age += dt;
        const progress = burst.age / burst.maxAge;
        if (progress >= 1) {
          scene.remove(burst.points);
          burst.points.geometry.dispose();
          (burst.points.material as THREE.Material).dispose();
          burstsRef.current.splice(i, 1);
          continue;
        }

        const posAttr = burst.points.geometry.getAttribute(
          'position'
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let p = 0; p < arr.length / 3; p++) {
          arr[p * 3] += burst.velocities[p * 3] * dt;
          arr[p * 3 + 1] += burst.velocities[p * 3 + 1] * dt;
          arr[p * 3 + 2] += burst.velocities[p * 3 + 2] * dt;
          burst.velocities[p * 3 + 1] -= 2.4 * dt;
        }
        posAttr.needsUpdate = true;
        (burst.points.material as THREE.PointsMaterial).opacity =
          1 - progress;
      }

      // Animate and clean up expanding shockwave rings
      for (let i = ringsRef.current.length - 1; i >= 0; i--) {
        const ring = ringsRef.current[i];
        ring.age += dt;
        const progress = ring.age / ring.maxAge;
        if (progress >= 1) {
          scene.remove(ring.mesh);
          ring.mesh.geometry.dispose();
          (ring.mesh.material as THREE.Material).dispose();
          ringsRef.current.splice(i, 1);
          continue;
        }
        const scale = 1 + progress * 4.5;
        ring.mesh.scale.set(scale, scale, 1);
        (ring.mesh.material as THREE.MeshBasicMaterial).opacity =
          0.95 * (1 - progress);
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect =
        container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      motionRef.current.stop();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync collectibles to Three.js scene
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const activeIds = new Set(
      collectibles.filter((c) => !c.collected).map((c) => c.id)
    );

    // Remove collected or stale meshes
    meshMapRef.current.forEach((group, id) => {
      if (!activeIds.has(id)) {
        scene.remove(group);
        meshMapRef.current.delete(id);
        claimedIdsRef.current.delete(id);
      }
    });

    // Add new meshes
    collectibles.forEach((item) => {
      if (item.collected || meshMapRef.current.has(item.id)) return;
      createCollectibleMesh(item.kind, item.id).then((group) => {
        if (item.collected || !sceneRef.current) return;
        group.position.set(item.position.x, item.position.y, item.position.z);
        sceneRef.current.add(group);
        meshMapRef.current.set(item.id, group);
      });
    });
  }, [collectibles]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    motionRef.current.applyLookDelta(dx, dy);
  };

  // Backup direct-tap raycast redemption if player taps a collectible without dragging
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasDragging =
      dragRef.current.active &&
      (Math.abs(e.clientX - dragRef.current.startX) > 8 ||
        Math.abs(e.clientY - dragRef.current.startY) > 8);
    dragRef.current.active = false;
    if (wasDragging) return;

    const container = containerRef.current;
    const camera = cameraRef.current;
    if (!container || !camera) return;

    const rect = container.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);

    const meshes = Array.from(meshMapRef.current.values());
    const hits = raycaster.intersectObjects(meshes, true);
    if (hits.length > 0) {
      let obj: THREE.Object3D | null = hits[0].object;
      while (obj && !obj.userData?.collectibleId) {
        obj = obj.parent;
      }
      const id = obj?.userData?.collectibleId as string | undefined;
      if (id) {
        const group = meshMapRef.current.get(id);
        if (group) {
          redeemCollectible(id, group);
        }
      }
    }
  };

  const handleScanClick = () => {
    if (isScanning) return;
    setIsScanning(true);
    const motion = motionRef.current.getState();
    window.setTimeout(() => {
      setIsScanning(false);
      onScanLandmark({
        gpsLat: motion.gpsLat,
        gpsLng: motion.gpsLng,
        playerPos: { x: motion.posX, z: motion.posZ },
        analysis,
      });
    }, 650);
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
          cameraError ? 'hidden' : 'block'
        }`}
      />

      {/* Simulated Himalayan Backdrop when camera is unavailable */}
      {cameraError && (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center opacity-40">
          <div className="w-72 h-72 rounded-full bg-amber-400/10 blur-3xl" />
        </div>
      )}

      {/* Three.js WebGL Overlay */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Scan Sweep Overlay */}
      {isScanning && (
        <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
          <div className="w-64 h-64 rounded-full border-2 border-emerald-400/80 animate-ping" />
        </div>
      )}

      {/* Pedometer & Indoor/GPS Status Pill */}
      <div className="absolute top-16 left-3 sm:left-4 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => motionRef.current.triggerManualStep()}
          title="Pedometer step count (tap to add a manual step)"
          className="hud-glass rounded-full px-3 py-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-800/80 transition"
        >
          <Footprints className="w-3.5 h-3.5 text-emerald-400" />
          <span>{steps} steps</span>
          <span className="text-slate-400">•</span>
          <span className={isIndoorMode ? 'text-amber-300' : 'text-sky-300'}>
            {isIndoorMode ? 'Indoor/Pedometer' : 'GPS'}
          </span>
        </button>
        {(analysis?.hasStairs || analysis?.hasDoorway) && (
          <span className="hud-glass rounded-full px-2.5 py-1 text-[10px] font-semibold text-cyan-300">
            {analysis.hasStairs ? 'Stairs Detected' : 'Doorway Detected'}
          </span>
        )}
      </div>

      {/* Obstruction / Dark Void Warning Banner */}
      {analysis?.isObstructed && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 max-w-sm w-[90%] hud-glass rounded-xl px-4 py-2.5 flex items-center gap-2.5 text-amber-300 text-xs sm:text-sm shadow-lg">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{analysis.obstructionReason}</span>
        </div>
      )}

      {/* Camera Fallback Notice */}
      {cameraError && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 max-w-md w-[90%] hud-glass rounded-xl px-3.5 py-2 flex items-center gap-2 text-slate-200 text-xs">
          <CameraOff className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {cameraError} Drag to look, walk (WASD) or tap items to collect!
          </span>
        </div>
      )}

      {/* Scan Area / Landmark Button (Bottom-Left) */}
      <button
        type="button"
        onClick={handleScanClick}
        disabled={isScanning}
        className="absolute bottom-24 left-4 sm:bottom-5 sm:left-5 z-30 hud-glass px-3.5 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-semibold text-emerald-300 hover:bg-slate-800/80 active:scale-95 transition shadow-xl disabled:opacity-60"
      >
        <Radar className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
        <span>{isScanning ? 'Scanning...' : 'Scan Area / Landmark'}</span>
      </button>

      {/* Desktop Walk Simulation: Step Forward (+2m) (Bottom-Right) */}
      {travelMode === 'walking' && (
        <button
          type="button"
          onClick={() => motionRef.current.stepForward(2)}
          title="Simulate walking 2 meters forward (or use WASD / Arrow keys)"
          className="absolute bottom-24 right-4 sm:bottom-5 sm:right-5 z-30 hud-glass px-3.5 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-semibold text-amber-300 hover:bg-slate-800/80 active:scale-95 transition shadow-xl"
        >
          <Footprints className="w-4 h-4" />
          <span>Step Forward (+2m)</span>
        </button>
      )}

      {/* Respawn helper when all nearby items are collected */}
      {activeCount === 0 && (
        <button
          onClick={() => {
            const st = motionRef.current.getState();
            onRequestRespawn({ x: st.posX, z: st.posZ }, analysis);
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 hud-glass px-5 py-3 rounded-full flex items-center gap-2 text-sm font-semibold text-amber-300 hover:bg-slate-800/80 transition"
        >
          <Sparkles className="w-4 h-4" />
          Scan Area for More Collectibles
        </button>
      )}
    </div>
  );
};
