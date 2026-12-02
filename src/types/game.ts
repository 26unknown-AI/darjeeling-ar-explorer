export type CollectibleKind =
  | 'coin'
  | 'exp'
  | 'boost'
  | 'puzzle'
  | 'cube'
  | 'scroll';

export type TravelMode = 'walking' | 'train';

export type SceneZone = 'sky' | 'ground' | 'air' | 'stairs' | 'doorway';

export interface SceneAnalysis {
  isObstructed: boolean;
  obstructionReason: string | null;
  meanLuminance: number;
  variance: number;
  skyRatio: number;
  groundRatio: number;
  hasStairs: boolean;
  hasDoorway: boolean;
  doorSide: 'left' | 'right' | null;
  isIndoor: boolean;
  timestamp: number;
}

export interface DarjeelingSite {
  id: string;
  name: string;
  elevation: string;
  coordinates: { lat: number; lng: number };
  category:
    | 'Heritage'
    | 'Viewpoint'
    | 'Monastery'
    | 'Tea Estate'
    | 'Nature'
    | 'Station';
  history: string;
  riddle: string;
  riddleHint: string;
  answer: string;
  options: string[];
  accentColor: string;
  /** SVG data URL or gradient fallback if no external image is available */
  fallbackVisual: string;
}

export interface SpawnedCollectible {
  id: string;
  kind: CollectibleKind;
  zone: SceneZone;
  /** World-space position relative to anchor */
  position: { x: number; y: number; z: number };
  /** 0..8 for puzzle pieces, siteId for scroll/cube */
  payloadIndex?: number;
  siteId?: string;
  createdAt: number;
  collected: boolean;
}

export interface PuzzleState {
  /** Which of the 9 pieces (0..8) the player has collected */
  collectedPieces: number[];
  /** Board slots 0..8 -> piece index (0..8) or null if empty */
  boardSlots: (number | null)[];
  completedCount: number;
}

export interface PlayHistoryEntry {
  id: string;
  timestamp: number;
  type: 'collect' | 'scan' | 'unlock' | 'riddle' | 'puzzle' | 'account';
  title: string;
  expDelta?: number;
  coinsDelta?: number;
}

export interface PlayerState {
  name: string;
  avatarColor: string;
  exp: number;
  coins: number;
  boostUntil: number | null;
  unlockedScrollIds: string[];
  solvedRiddleSiteIds: string[];
  puzzle: PuzzleState;
  travelMode: TravelMode;
  playHistory: PlayHistoryEntry[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  exp: number;
  coins: number;
  scrolls: number;
  isSelf?: boolean;
}
