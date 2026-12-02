import { DARJEELING_SITES } from '../data/darjeelingSites';
import { CollectibleKind, SceneZone, SpawnedCollectible } from '../types/game';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5)); // ~137.508 deg
const TEN_MIN_MS = 10 * 60 * 1000;
const MAX_SPAWNS_PER_10_MIN = 20;
const MIN_POISSON_DIST = 1.6;

export class SpatialSpawner {
  private spawnTimestamps: number[] = [];
  private sequenceIndex = 0;

  private pruneOldTimestamps(now: number): void {
    this.spawnTimestamps = this.spawnTimestamps.filter((t) => now - t < TEN_MIN_MS);
  }

  canSpawn(now = Date.now()): boolean {
    this.pruneOldTimestamps(now);
    return this.spawnTimestamps.length < MAX_SPAWNS_PER_10_MIN;
  }

  /**
   * Generates a batch of organically placed collectibles using Golden-Angle +
   * Poisson-Disc minimum spacing, respecting the 10-minute rate quota.
   */
  spawnBatch(
    existing: SpawnedCollectible[],
    unlockedScrollIds: string[],
    collectedPuzzlePieces: number[],
    count = 6
  ): SpawnedCollectible[] {
    const now = Date.now();
    this.pruneOldTimestamps(now);

    const active = existing.filter((c) => !c.collected);
    const created: SpawnedCollectible[] = [];

    for (let i = 0; i < count; i++) {
      if (this.spawnTimestamps.length >= MAX_SPAWNS_PER_10_MIN) break;

      const kind = this.pickKind(unlockedScrollIds, collectedPuzzlePieces);
      const zone: SceneZone =
        kind === 'scroll' || kind === 'boost'
          ? 'sky'
          : kind === 'puzzle' || kind === 'coin'
          ? 'ground'
          : 'air';

      const pos = this.findPoissonPosition([...active, ...created], zone);
      if (!pos) continue;

      const siteIndex = this.sequenceIndex % DARJEELING_SITES.length;
      const site = DARJEELING_SITES[siteIndex];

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
    unlockedScrollIds: string[],
    collectedPuzzlePieces: number[]
  ): CollectibleKind {
    const roll = Math.random();
    if (roll < 0.28) return 'coin';
    if (roll < 0.52) return 'exp';
    if (roll < 0.64) return 'boost';
    if (roll < 0.78 && collectedPuzzlePieces.length < 9) return 'puzzle';
    if (roll < 0.9) return 'cube';
    if (unlockedScrollIds.length < DARJEELING_SITES.length) return 'scroll';
    return 'coin';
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
    zone: SceneZone
  ): { x: number; y: number; z: number } | null {
    for (let attempt = 0; attempt < 16; attempt++) {
      const idx = this.sequenceIndex + attempt + 1;
      const angle = idx * GOLDEN_ANGLE + (Math.random() - 0.5) * 0.4;
      const radius = 2.6 + Math.sqrt((idx % 9) + 1) * 0.9;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y =
        zone === 'sky'
          ? 0.75 + Math.random() * 0.7
          : zone === 'ground'
          ? -0.65 + Math.random() * 0.35
          : -0.1 + Math.random() * 0.6;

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
