export type CollectibleKind =
  | 'coin'
  | 'exp'
  | 'boost'
  | 'puzzle'
  | 'cube'
  | 'scroll';

export type SceneZone = 'table' | 'road' | 'stair';

export interface SceneAnalysis {
  isObstructed: boolean;
  obstructionReason: string | null;
  meanLuminance: number;
  variance: number;
  skyRatio: number;
  groundRatio: number;
  hasStairs: boolean;
  hasDoorway: boolean;
  placementZone: SceneZone;
  hasFloorPlane: boolean;
  doorSide: 'left' | 'right' | null;
  isIndoor: boolean;
  timestamp: number;
  visionSignature: string | null;
}

export interface ArchivalPage {
  pageNumber: number;
  title: string;
  era: string;
  blNote: string;
  fact: string;
  referenceUrl: string;
}

export interface DarjeelingSite {
  id: string;
  name: string;
  elevation: string;
  coordinates: { lat: number; lng: number };
  radiusMeters: number;
  category:
    | 'Heritage'
    | 'Viewpoint'
    | 'Monastery'
    | 'Tea Estate'
    | 'Nature'
    | 'Railway';
  history: string;
  riddle: string;
  riddleHint: string;
  answer: string;
  options: string[];
  accentColor: string;
  fallbackVisual: string;
  archivalPages: ArchivalPage[];
}

export interface GatewayStation {
  id: string;
  name: string;
  elevation: string;
  coordinates: { lat: number; lng: number };
  radiusMeters: number;
  summary: string;
  mechanics: string;
  trivia: string;
  milestones: string[];
  accentColor: string;
  fallbackVisual: string;
}

export interface VintagePuzzle {
  id: string;
  title: string;
  year: string;
  caption: string;
  pieceLabels: string[];
  imageUrl: string;
}

export interface SpawnedCollectible {
  id: string;
  kind: CollectibleKind;
  zone: SceneZone;
  position: { x: number; y: number; z: number };
  columnIndex?: 0 | 1 | 2;
  payloadIndex?: number;
  siteId?: string;
  createdAt: number;
  collected: boolean;
}

export interface SinglePuzzleProgress {
  collectedPieces: number[];
  boardSlots: (number | null)[];
  completed: boolean;
}

export interface PlaySessionRecord {
  id: string;
  timestamp: number;
  locationName: string;
  itemsClaimed: number;
  expEarned: number;
  coinsEarned: number;
  summary: string;
  collectibleId?: string;
}

export interface PlayerState {
  name: string;
  avatarColor: string;
  exp: number;
  coins: number;
  boostUntil: number | null;
  /** Map of siteId -> unlocked page numbers (1..10) */
  unlockedPagesBySite: Record<string, number[]>;
  /** Visited/scanned site or station IDs */
  scannedLocationIds: string[];
  solvedRiddleSiteIds: string[];
  /** 9 separate vintage puzzles keyed by puzzleId */
  puzzles: Record<string, SinglePuzzleProgress>;
  activePuzzleId: string;
  playHistory: PlaySessionRecord[];
  redeemedCollectibleIds: string[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  exp: number;
  coins: number;
  pages: number;
  isSelf?: boolean;
}
