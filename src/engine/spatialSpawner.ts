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

const TEN_MIN_MS = 10 * 60 * 1000;
const MAX_SPAWNS_PER_10_MIN = 28;
const MIN_POISSON_DIST = 1.45;
const MAX_ACTIVE_COLLECTIBLES = 4;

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
    boostActive = false,
    yaw = 0
  ): SpawnedCollectible[] {
    const now = Date.now();
    this.pruneOldTimestamps(now);

    const active = existing.filter((c) => !c.collected);
    const created: SpawnedCollectible[] = [];
    const columnCounts = [0, 0, 0];
    active.forEach((item, index) => {
      const columnIndex =
        item.columnIndex ?? ((index % 3) as 0 | 1 | 2);
      columnCounts[columnIndex]++;
    });
    const spawnCount = Math.min(
      count,
      Math.max(0, MAX_ACTIVE_COLLECTIBLES - active.length)
    );

    let stairStepsPlaced = 0;
    let doorwayPlaced = false;

    for (let i = 0; i < spawnCount; i++) {
      if (this.spawnTimestamps.length >= MAX_SPAWNS_PER_10_MIN) break;

      const kind = this.pickKind(collectedPuzzlePieces, boostActive);
      const columnIndex = this.pickBalancedColumn(columnCounts);
      columnCounts[columnIndex]++;
      let zone: SceneZone = sceneAnalysis?.placementZone ?? 'road';

      let pos: { x: number; y: number; z: number } | null = null;

      if (sceneAnalysis?.hasStairs && stairStepsPlaced < 3) {
        zone = 'stair';
        const forward = 2.2 + stairStepsPlaced * 0.8;
        const laneAngle = (columnIndex - 1) * 0.55;
        const side =
          Math.tan(laneAngle) * forward + (stairStepsPlaced - 1) * 0.12;
        pos = {
          x: playerPos.x - Math.sin(yaw) * forward + Math.cos(yaw) * side,
          y: -1.1 + stairStepsPlaced * 0.22,
          z: playerPos.z - Math.cos(yaw) * forward - Math.sin(yaw) * side,
        };
        stairStepsPlaced++;
      } else if (sceneAnalysis?.hasDoorway && !doorwayPlaced) {
        zone = sceneAnalysis.placementZone;
        const sideMult = sceneAnalysis.doorSide === 'left' ? -1 : 1;
        const forward = 2.8;
        const laneAngle = (columnIndex - 1) * 0.55;
        const side = Math.tan(laneAngle) * forward + sideMult * 0.25;
        pos = {
          x: playerPos.x - Math.sin(yaw) * forward + Math.cos(yaw) * side,
          y: -0.4,
          z: playerPos.z - Math.cos(yaw) * forward - Math.sin(yaw) * side,
        };
        doorwayPlaced = true;
      } else {
        const surfaceY =
          sceneAnalysis?.placementZone === 'table' ? -0.75 : -1.1;
        pos = this.findPoissonPosition(
          [...active, ...created],
          playerPos,
          yaw,
          surfaceY,
          columnIndex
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
        columnIndex,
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

  private pickBalancedColumn(counts: number[]): 0 | 1 | 2 {
    const availableColumns = counts
      .map((count, index) => ({ count, index }))
      .filter(({ count }) => count < 2);
    const minimumCount = Math.min(
      ...availableColumns.map(({ count }) => count)
    );
    const leastPopulated = availableColumns.filter(
      ({ count }) => count === minimumCount
    );
    const selected =
      leastPopulated[Math.floor(Math.random() * leastPopulated.length)];
    return selected.index as 0 | 1 | 2;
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
    playerPos: { x: number; z: number },
    yaw: number,
    surfaceY: number,
    columnIndex: 0 | 1 | 2
  ): { x: number; y: number; z: number } | null {
    for (let attempt = 0; attempt < 16; attempt++) {
      const laneAngle = (columnIndex - 1) * 0.55 + (Math.random() - 0.5) * 0.12;
      const forward = 3 + Math.random() * 2.2;
      const side = Math.tan(laneAngle) * forward;
      const x =
        playerPos.x - Math.sin(yaw) * forward + Math.cos(yaw) * side;
      const z =
        playerPos.z - Math.cos(yaw) * forward - Math.sin(yaw) * side;
      const y = surfaceY;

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
