import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { CollectibleKind } from '../types/game';

export const RAW_ASSET_PATHS: Record<CollectibleKind, string> = {
  boost: '/assets/raw/rush.png',
  coin: '/assets/raw/coin.png',
  cube: '/assets/raw/mystery-box.png',
  exp: '/assets/raw/exp.png',
  puzzle: '/assets/raw/puzzle.png',
  scroll: '/assets/raw/scroll.png',
};

const KIND_COLORS: Record<CollectibleKind, number> = {
  coin: 0xfacc15,
  exp: 0x38bdf8,
  boost: 0xf97316,
  puzzle: 0xa855f7,
  cube: 0xec4899,
  scroll: 0x10b981,
};

const textureCache = new Map<CollectibleKind, THREE.CanvasTexture>();
let glowSpriteTexture: THREE.CanvasTexture | null = null;

function getGlowSpriteTexture(): THREE.CanvasTexture {
  if (glowSpriteTexture) return glowSpriteTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.65)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  glowSpriteTexture = tex;
  return tex;
}

/**
 * Loads a raw collectible image, removes the background using a 4-corner
 * flood-fill (threshold = 55) with smooth alpha feathering, crops to the
 * artwork bounds, and centers it on a 256x256 CanvasTexture.
 */
export async function loadExtractedTexture(
  kind: CollectibleKind
): Promise<THREE.CanvasTexture | null> {
  if (textureCache.has(kind)) {
    return textureCache.get(kind)!;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 256;
      const workCanvas = document.createElement('canvas');
      workCanvas.width = size;
      workCanvas.height = size;
      const workCtx = workCanvas.getContext('2d');
      if (!workCtx) {
        resolve(null);
        return;
      }

      workCtx.drawImage(img, 0, 0, size, size);
      const imageData = workCtx.getImageData(0, 0, size, size);
      const data = imageData.data;

      const threshold = 55;
      const featherBand = 24;
      const totalPixels = size * size;
      const bgMask = new Uint8Array(totalPixels);
      const visited = new Uint8Array(totalPixels);
      const queue = new Int32Array(totalPixels);

      const corners: [number, number][] = [
        [0, 0],
        [size - 1, 0],
        [0, size - 1],
        [size - 1, size - 1],
      ];

      // Flood-fill from all 4 corners against each corner's background color
      for (const [cx, cy] of corners) {
        const startIdx = cy * size + cx;
        if (visited[startIdx]) continue;

        const baseOffset = startIdx * 4;
        const refR = data[baseOffset];
        const refG = data[baseOffset + 1];
        const refB = data[baseOffset + 2];
        const refA = data[baseOffset + 3];

        let head = 0;
        let tail = 0;
        queue[tail++] = startIdx;
        visited[startIdx] = 1;

        while (head < tail) {
          const p = queue[head++];
          const off = p * 4;
          const a = data[off + 3];
          const dist = Math.hypot(
            data[off] - refR,
            data[off + 1] - refG,
            data[off + 2] - refB
          );

          const isTransparent = a < 16 || refA < 16;
          if (!isTransparent && dist > threshold) {
            continue;
          }

          bgMask[p] = 1;
          const x = p % size;
          const y = (p - x) / size;

          if (x > 0 && !visited[p - 1]) {
            visited[p - 1] = 1;
            queue[tail++] = p - 1;
          }
          if (x < size - 1 && !visited[p + 1]) {
            visited[p + 1] = 1;
            queue[tail++] = p + 1;
          }
          if (y > 0 && !visited[p - size]) {
            visited[p - size] = 1;
            queue[tail++] = p - size;
          }
          if (y < size - 1 && !visited[p + size]) {
            visited[p + size] = 1;
            queue[tail++] = p + size;
          }
        }
      }

      // Apply transparency and smooth 1-2px alpha feathering along edges
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const p = y * size + x;
          const off = p * 4;
          if (bgMask[p]) {
            data[off + 3] = 0;
            continue;
          }

          let bgNeighbors = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
                if (bgMask[ny * size + nx]) bgNeighbors++;
              }
            }
          }

          if (bgNeighbors > 0) {
            const distCorner = Math.hypot(
              data[off] - data[0],
              data[off + 1] - data[1],
              data[off + 2] - data[2]
            );
            const edgeFactor = Math.max(
              0.2,
              Math.min(1, 1 - bgNeighbors * 0.14)
            );
            const colorFactor =
              distCorner < threshold + featherBand
                ? Math.max(0.25, (distCorner - threshold * 0.5) / featherBand)
                : 1;
            data[off + 3] = Math.round(
              data[off + 3] * Math.min(edgeFactor, colorFactor)
            );
          }
        }
      }

      workCtx.putImageData(imageData, 0, 0);

      // Crop to opaque artwork bounds and center cleanly on final 256x256 canvas
      let minX = size;
      let minY = size;
      let maxX = -1;
      let maxY = -1;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (data[(y * size + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = size;
      finalCanvas.height = size;
      const finalCtx = finalCanvas.getContext('2d')!;

      if (maxX > minX && maxY > minY) {
        const cropW = maxX - minX + 1;
        const cropH = maxY - minY + 1;
        const targetSpan = size * 0.86;
        const scale = Math.min(targetSpan / cropW, targetSpan / cropH);
        const drawW = cropW * scale;
        const drawH = cropH * scale;
        const drawX = (size - drawW) / 2;
        const drawY = (size - drawH) / 2;
        finalCtx.drawImage(
          workCanvas,
          minX,
          minY,
          cropW,
          cropH,
          drawX,
          drawY,
          drawW,
          drawH
        );
      } else {
        finalCtx.drawImage(workCanvas, 0, 0, size, size);
      }

      const tex = new THREE.CanvasTexture(finalCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      textureCache.set(kind, tex);
      resolve(tex);
    };
    img.onerror = () => {
      console.warn(`Failed to load collectible artwork: ${RAW_ASSET_PATHS[kind]}`);
      resolve(null);
    };
    img.src = RAW_ASSET_PATHS[kind];
  });
}

export async function loadExtractedImageDataUrl(
  kind: CollectibleKind
): Promise<string | null> {
  const texture = await loadExtractedTexture(kind);
  if (!texture) return null;
  const image = texture.image;
  return image instanceof HTMLCanvasElement ? image.toDataURL('image/png') : null;
}

function addFrontBackFaces(
  group: THREE.Group,
  texture: THREE.CanvasTexture | null,
  width: number,
  height: number,
  zOffset: number,
  id: string,
  kind: CollectibleKind
): void {
  if (!texture) return;
  const faceMat = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.12,
    roughness: 0.35,
    metalness: 0.15,
    emissive: 0xffffff,
    emissiveMap: texture,
    emissiveIntensity: 0.12,
    side: THREE.FrontSide,
  });

  const front = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  front.position.z = zOffset;
  front.userData = { collectibleId: id, kind };
  group.add(front);

  const back = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  back.position.z = -zOffset;
  back.rotation.y = Math.PI;
  back.userData = { collectibleId: id, kind };
  group.add(back);
}

function addSparklePoints(
  group: THREE.Group,
  color: number,
  count: number,
  radius: number
): void {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = radius * (0.75 + Math.random() * 0.45);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color,
    size: 0.055,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData = { effect: 'sparkles' };
  group.add(pts);
}

/**
 * Builds a high-detail 3D Three.js Group for a given collectible kind,
 * with crisp front/back artwork faces, metallic rims, energy cages,
 * light beams, and ground shadow rings.
 */
export async function createCollectibleMesh(
  kind: CollectibleKind,
  id: string
): Promise<THREE.Group> {
  const group = new THREE.Group();
  group.name = `collectible-${kind}-${id}`;
  group.userData = {
    collectibleId: id,
    kind,
    phase: (id.charCodeAt(id.length - 1) || 1) * 0.7,
  };

  const texture = await loadExtractedTexture(kind);
  const accent = KIND_COLORS[kind];

  const metallicRimMat = new THREE.MeshStandardMaterial({
    color: accent,
    metalness: 0.85,
    roughness: 0.2,
    emissive: accent,
    emissiveIntensity: 0.22,
  });

  if (kind === 'coin' || kind === 'exp') {
    // Thick metallic disc with beveled torus rim + crisp top/bottom cap faces
    const discRadius = kind === 'coin' ? 0.3 : 0.29;
    const discDepth = 0.075;

    const capMat = texture
      ? new THREE.MeshStandardMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.12,
          roughness: 0.28,
          metalness: 0.35,
        })
      : metallicRimMat;

    const coreGeo = new THREE.CylinderGeometry(
      discRadius,
      discRadius,
      discDepth,
      36
    );
    coreGeo.rotateX(Math.PI / 2);
    const coreMesh = new THREE.Mesh(coreGeo, [
      metallicRimMat,
      capMat,
      capMat,
    ]);
    coreMesh.userData = { collectibleId: id, kind };
    group.add(coreMesh);

    // Thick metallic beveled rim
    const bevelRim = new THREE.Mesh(
      new THREE.TorusGeometry(discRadius, 0.038, 16, 40),
      metallicRimMat
    );
    bevelRim.userData = { collectibleId: id, kind };
    group.add(bevelRim);

    // Crisp upright front & back artwork planes
    addFrontBackFaces(
      group,
      texture,
      discRadius * 1.55,
      discRadius * 1.55,
      discDepth / 2 + 0.008,
      id,
      kind
    );

    // Orbiting glowing ring
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.015, 12, 48),
      new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      })
    );
    orbitRing.rotation.x = Math.PI / 2.6;
    orbitRing.userData = { collectibleId: id, kind, effect: 'orbitRing' };
    group.add(orbitRing);

    // Vertical light beam pillar underneath
    const beamGeo = new THREE.CylinderGeometry(0.06, 0.24, 1.3, 20, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = -0.78;
    beam.userData = { effect: 'beam' };
    group.add(beam);
  } else if (kind === 'boost' || kind === 'cube') {
    // Core cube / boost prism with crisp front & back artwork
    const coreSize = kind === 'cube' ? 0.34 : 0.3;
    const coreMat = new THREE.MeshStandardMaterial({
      color: accent,
      metalness: 0.6,
      roughness: 0.25,
      emissive: accent,
      emissiveIntensity: 0.28,
      map: kind === 'cube' && texture ? texture : undefined,
    });
    const coreGeo =
      kind === 'cube'
        ? new THREE.BoxGeometry(coreSize, coreSize, coreSize)
        : new THREE.OctahedronGeometry(0.24, 0);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.userData = { collectibleId: id, kind };
    group.add(coreMesh);

    addFrontBackFaces(
      group,
      texture,
      0.38,
      0.38,
      kind === 'cube' ? coreSize / 2 + 0.008 : 0.25,
      id,
      kind
    );

    // Wireframe outer energy cage rotating in the opposite direction
    const cageGeo =
      kind === 'cube'
        ? new THREE.BoxGeometry(0.52, 0.52, 0.52)
        : new THREE.IcosahedronGeometry(0.42, 0);
    const cageMat = new THREE.MeshBasicMaterial({
      color: accent,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });
    const cage = new THREE.Mesh(cageGeo, cageMat);
    cage.userData = { collectibleId: id, kind, effect: 'energyCage' };
    group.add(cage);

    // Pulsing emissive halo sprite (AdditiveBlending)
    const spriteMat = new THREE.SpriteMaterial({
      map: getGlowSpriteTexture(),
      color: accent,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(spriteMat);
    halo.scale.set(1.1, 1.1, 1);
    halo.userData = { effect: 'haloSprite' };
    group.add(halo);

    // Floating sparkle particles
    addSparklePoints(group, accent, 16, 0.52);
  } else {
    // Puzzle Piece & Scroll: tactile 3D body + crisp front/back artwork + golden ground shadow ring
    if (kind === 'puzzle') {
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.42, 0.06),
        metallicRimMat
      );
      plaque.userData = { collectibleId: id, kind };
      group.add(plaque);
      addFrontBackFaces(group, texture, 0.4, 0.4, 0.036, id, kind);
    } else {
      // Scroll cylinder + golden end caps
      const bodyGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.46, 24);
      bodyGeo.rotateZ(Math.PI / 2);
      const scrollMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        roughness: 0.45,
        metalness: 0.1,
      });
      const body = new THREE.Mesh(bodyGeo, scrollMat);
      body.userData = { collectibleId: id, kind };
      group.add(body);

      for (const side of [-1, 1]) {
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.13, 0.13, 0.04, 20),
          metallicRimMat
        );
        cap.rotation.z = Math.PI / 2;
        cap.position.x = side * 0.24;
        cap.userData = { collectibleId: id, kind };
        group.add(cap);
      }

      addFrontBackFaces(group, texture, 0.44, 0.44, 0.135, id, kind);
    }

    // Golden ground shadow ring for clear spatial depth against camera feed
    const shadowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.36, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    shadowRing.rotation.x = -Math.PI / 2;
    shadowRing.position.y = -0.58;
    shadowRing.userData = { effect: 'groundShadowRing' };
    group.add(shadowRing);
  }

  return group;
}

/**
 * Animates per-collectible sub-effects (orbiting rings, opposite-rotating cages,
 * pulsing halo sprites, sparkle clouds, and gentle levitation bob).
 */
export function animateCollectibleEffects(
  group: THREE.Group,
  t: number,
  dt: number,
  spinMultiplier = 1
): void {
  const phase = (group.userData.phase as number) ?? 0;
  const kind = group.userData.kind as CollectibleKind | undefined;

  group.rotation.y += dt * 1.15 * spinMultiplier;

  // Gentle levitation bob (stronger for puzzle & scroll)
  const bobAmp = kind === 'puzzle' || kind === 'scroll' ? 0.0022 : 0.0012;
  const bobOffset = Math.sin(t * 2.2 + phase) * bobAmp;
  group.position.y += bobOffset;

  group.children.forEach((child) => {
    const effect = child.userData?.effect as string | undefined;
    if (!effect) return;

    if (effect === 'orbitRing') {
      child.rotation.z += dt * 2.1 * spinMultiplier;
      child.rotation.x = Math.PI / 2.6 + Math.sin(t * 1.6 + phase) * 0.2;
    } else if (effect === 'energyCage') {
      child.rotation.y -= dt * 2.4 * spinMultiplier;
      child.rotation.x += dt * 0.9 * spinMultiplier;
    } else if (effect === 'haloSprite') {
      const pulse = 0.92 + Math.sin(t * 3.8 + phase) * 0.22;
      child.scale.set(pulse, pulse, 1);
    } else if (effect === 'sparkles') {
      child.rotation.y -= dt * 0.9;
      child.rotation.z += dt * 0.4;
    } else if (effect === 'groundShadowRing') {
      // Keep ground shadow ring steady relative to world ground
      child.position.y = -0.58 - Math.sin(t * 2.2 + phase) * 0.04;
      const ringPulse = 1 + Math.sin(t * 2.2 + phase) * 0.08;
      child.scale.set(ringPulse, ringPulse, 1);
    }
  });
}

/**
 * Exports any Three.js Object3D as a binary .glb Blob using GLTFExporter.
 */
export function exportMeshAsGLB(object: THREE.Object3D): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      object,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(new Blob([result], { type: 'model/gltf-binary' }));
        } else {
          const json = JSON.stringify(result);
          resolve(new Blob([json], { type: 'model/gltf+json' }));
        }
      },
      (error) => reject(error),
      { binary: true }
    );
  });
}
