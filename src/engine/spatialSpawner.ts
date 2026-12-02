import {
  DARJEELING_SITES,
  SCROLL_JOURNAL_SITES,
} from '../data/darjeelingSites';
import {
  CollectibleKind,
  SceneAnalysis,
  SceneZone,
  SpawnedCollectible,
} from '../types/game';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const TEN_MIN_MS = 10 * 60 * 1000;
const MAX_SPAWNS_PER_10_MIN = 28;
const MIN_POISSON_DIST = 1.45;

export class SpatialSpawner {
  private spawnTimestamps: number[] = [];
  private sequenceIndex = 0;

  private pruneOldTimestamps(now: number): void {
    this.spawnTimestamps = this.spawnTimestamps.filter(
      (t) => now - t < TEN_MIN_MS
    );
  }

  /**
   * Generates a batch of organically placed collectibles relative to playerPos,
   * adapting to detected stairs, doorways, and Boost (45s Scroll & Cube rate increase).
   */
  spawnBatch(
    existing: SpawnedCollectible[],
    collectedPuzzlePieces: number[],
    count = 7,
    playerPos: { x: number; z: number } = { x: 0, z: 0 },
    sceneAnalysis?: SceneAnalysis | null,
    boostActive = false
  ): SpawnedCollectible[] {
    const now = Date.now();
    this.pruneOldTimestamps(now);

    const active = existing.filter((c) => !c.collected);
    const created: SpawnedCollectible[] = [];

    let stairStepsPlaced = 0;
    let doorwayPlaced = false;

    for (let i = 0; i < count; i++) {
      if (this.spawnTimestamps.length >= MAX_SPAWNS_PER_10_MIN) break;

      const kind = this.pickKind(collectedPuzzlePieces, boostActive);
      let zone: SceneZone =
        kind === 'scroll' || kind === 'boost'
          ? 'sky'
          : kind === 'puzzle' || kind === 'coin'
          ? 'ground'
          : 'air';

      let pos: { x: number; y: number; z: number } | null = null;

      if (sceneAnalysis?.hasStairs && stairStepsPlaced < 3) {
        zone = 'stairs';
        pos = {
          x: playerPos.x + (stairStepsPlaced - 1) * 0.25,
          y: -0.25 + stairStepsPlaced * 0.28,
          z: playerPos.z - (2.1 + stairStepsPlaced * 0.7),
        };
        stairStepsPlaced++;
      } else if (sceneAnalysis?.hasDoorway && !doorwayPlaced) {
        zone = 'doorway';
        const sideMult = sceneAnalysis.doorSide === 'left' ? -1 : 1;
        pos = {
          x: playerPos.x + sideMult * 1.1,
          y: 0.05,
          z: playerPos.z - 2.6,
        };
        doorwayPlaced = true;
      } else {
        pos = this.findPoissonPosition(
          [...active, ...created],
          zone,
          playerPos
        );
      }

      if (!pos) continue;

      const siteIndex = this.sequenceIndex % DARJEELING_SITES.length;
      const journalSiteIndex =
        this.sequenceIndex % SCROLL_JOURNAL_SITES.length;
      const site =
        kind === 'scroll'
          ? SCROLL_JOURNAL_SITES[journalSiteIndex]
          : DARJEELING_SITES[siteIndex];

      const item: SpawnedCollectible = {
        id: `sp-${now}-${this.sequenceIndex}`,
        kind,
        zone,
        position: pos,
        siteId: kind === 'scroll' || kind === 'cube' ? site.id : undefined,
        payloadIndex:
          kind === 'puzzle'
            ? this.pickMissingPuzzleIndex(collectedPuzzlePieces)
            : undefined,
        createdAt: now,
        collected: false,
      };

      this.sequenceIndex++;
      this.spawnTimestamps.push(now);
      created.push(item);
    }

    return created;
  }

  private pickKind(
    collectedPuzzlePieces: number[],
    boostActive: boolean
  ): CollectibleKind {
    const roll = Math.random();
    if (boostActive) {
      // Boost (45s) significantly increases Scroll & Mystery Cube spawn probability
      if (roll < 0.34) return 'scroll';
      if (roll < 0.66) return 'cube';
      if (roll < 0.78 && collectedPuzzlePieces.length < 9) return 'puzzle';
      if (roll < 0.9) return 'coin';
      return 'exp';
    }

    if (roll < 0.24) return 'coin';
    if (roll < 0.44) return 'exp';
    if (roll < 0.56) return 'boost';
    if (roll < 0.72 && collectedPuzzlePieces.length < 9) return 'puzzle';
    if (roll < 0.86) return 'cube';
    return 'scroll';
  }

  private pickMissingPuzzleIndex(collected: number[]): number {
    const missing = Array.from({ length: 9 }, (_, i) => i).filter(
      (i) => !collected.includes(i)
    );
    if (missing.length === 0) return Math.floor(Math.random() * 9);
    return missing[Math.floor(Math.random() * missing.length)];
  }

  private findPoissonPosition(
    others: SpawnedCollectible[],
    zone: SceneZone,
    playerPos: { x: number; z: number }
  ): { x: number; y: number; z: number } | null {
    for (let attempt = 0; attempt < 16; attempt++) {
      const idx = this.sequenceIndex + attempt + 1;
      const angle = idx * GOLDEN_ANGLE + (Math.random() - 0.5) * 0.4;
      const radius = 2 + Math.sqrt((idx % 9) + 1) * 0.45;
      const x = playerPos.x + Math.cos(angle) * radius;
      const z = playerPos.z + Math.sin(angle) * radius;
      // Keep vertical y within comfortable HUD-safe horizon (-0.45m .. +0.75m)
      const y =
        zone === 'sky'
          ? 0.45 + Math.random() * 0.35
          : zone === 'ground'
          ? -0.45 + Math.random() * 0.25
          : -0.1 + Math.random() * 0.4;

      const tooClose = others.some((o) => {
        const dx = o.position.x - x;
        const dy = o.position.y - y;
        const dz = o.position.z - z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz) < MIN_POISSON_DIST;
      });

      if (!tooClose) {
        return { x, y, z };
      }
    }
    return null;
  }
}
