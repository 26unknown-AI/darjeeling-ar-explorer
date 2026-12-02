import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ARViewport } from './components/ARViewport';
import { BlindPuzzleModal } from './components/BlindPuzzleModal';
import { HUDDock } from './components/HUDDock';
import { HUDTopBar } from './components/HUDTopBar';
import { LeaderboardModal } from './components/LeaderboardModal';
import { RiddleCubeModal } from './components/RiddleCubeModal';
import {
  SCROLL_UNLOCK_COINS,
  SCROLL_UNLOCK_EXP,
  ScrollJournalModal,
} from './components/ScrollJournalModal';
import { DARJEELING_SITES } from './data/darjeelingSites';
import { SpatialSpawner } from './engine/spatialSpawner';
import {
  AuthSession,
  getSavedSession,
  syncAccountState,
} from './services/accountDb';
import {
  DarjeelingSite,
  PlayerState,
  PlayHistoryEntry,
  SceneAnalysis,
  SpawnedCollectible,
  TravelMode,
} from './types/game';

const STORAGE_KEY = 'darjeeling_ar_player_v1';

const DEFAULT_PLAYER: PlayerState = {
  name: 'HimalayanScout',
  avatarColor: '#facc15',
  exp: 0,
  coins: 0,
  boostUntil: null,
  unlockedScrollIds: [],
  solvedRiddleSiteIds: [],
  puzzle: {
    collectedPieces: [],
    boardSlots: Array(9).fill(null),
    completedCount: 0,
  },
  travelMode: 'walking',
  playHistory: [],
};

function loadPlayerState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PLAYER;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    return {
      ...DEFAULT_PLAYER,
      ...parsed,
      puzzle: {
        ...DEFAULT_PLAYER.puzzle,
        ...(parsed.puzzle ?? {}),
      },
      playHistory: Array.isArray(parsed.playHistory) ? parsed.playHistory : [],
    };
  } catch {
    return DEFAULT_PLAYER;
  }
}

function makeHistoryEntry(
  type: PlayHistoryEntry['type'],
  title: string,
  expDelta?: number,
  coinsDelta?: number
): PlayHistoryEntry {
  return {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    type,
    title,
    expDelta,
    coinsDelta,
  };
}

function findNearestSite(
  lat: number | null,
  lng: number | null,
  unlockedIds: string[]
): DarjeelingSite {
  if (lat !== null && lng !== null) {
    let best = DARJEELING_SITES[0];
    let bestDist = Infinity;
    for (const site of DARJEELING_SITES) {
      const d = Math.hypot(
        site.coordinates.lat - lat,
        site.coordinates.lng - lng
      );
      if (d < bestDist) {
        bestDist = d;
        best = site;
      }
    }
    return best;
  }
  return (
    DARJEELING_SITES.find((s) => !unlockedIds.includes(s.id)) ??
    DARJEELING_SITES[0]
  );
}

export function App() {
  const [player, setPlayer] = useState<PlayerState>(loadPlayerState);
  const [session, setSession] = useState<AuthSession | null>(getSavedSession);
  const [collectibles, setCollectibles] = useState<SpawnedCollectible[]>([]);
  const [activeModal, setActiveModal] = useState<
    'puzzle' | 'scrolls' | 'leaderboard' | null
  >(null);
  const [activeRiddleSite, setActiveRiddleSite] =
    useState<DarjeelingSite | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const spawnerRef = useRef<SpatialSpawner>(new SpatialSpawner());

  // Persist player state & sync to account DB
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
    } catch {
      // Ignore storage quota errors
    }
    if (session) {
      syncAccountState(session, player, player.playHistory[0]);
    }
  }, [player, session]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const spawnMore = useCallback(
    (
      playerPos: { x: number; z: number } = { x: 0, z: 0 },
      analysis: SceneAnalysis | null = null
    ) => {
      setCollectibles((prev) => {
        const batch = spawnerRef.current.spawnBatch(
          prev,
          player.unlockedScrollIds,
          player.puzzle.collectedPieces,
          7,
          playerPos,
          analysis
        );
        return [...prev.filter((c) => !c.collected), ...batch];
      });
    },
    [player.puzzle.collectedPieces, player.unlockedScrollIds]
  );

  useEffect(() => {
    if (collectibles.length === 0) {
      spawnMore();
    }
  }, [collectibles.length, spawnMore]);

  // Refresh boost timer HUD every second when active
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!player.boostUntil || player.boostUntil <= Date.now()) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [player.boostUntil]);

  const handleCollect = useCallback(
    (item: SpawnedCollectible) => {
      setCollectibles((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, collected: true } : c))
      );

      const mult =
        player.boostUntil && player.boostUntil > Date.now() ? 2 : 1;

      switch (item.kind) {
        case 'coin': {
          const coinsGain = 10 * mult;
          const expGain = 5 * mult;
          setPlayer((p) => ({
            ...p,
            coins: p.coins + coinsGain,
            exp: p.exp + expGain,
            playHistory: [
              makeHistoryEntry('collect', 'Collected Darjeeling Coin', expGain, coinsGain),
              ...p.playHistory.slice(0, 49),
            ],
          }));
          showToast(`+${coinsGain} Coins • +${expGain} EXP`);
          break;
        }
        case 'exp': {
          const expGain = 25 * mult;
          const coinsGain = 5 * mult;
          setPlayer((p) => ({
            ...p,
            exp: p.exp + expGain,
            coins: p.coins + coinsGain,
            playHistory: [
              makeHistoryEntry('collect', 'Collected Explorer Orb', expGain, coinsGain),
              ...p.playHistory.slice(0, 49),
            ],
          }));
          showToast(`+${expGain} EXP • +${coinsGain} Coins`);
          break;
        }
        case 'boost': {
          const expGain = 15 * mult;
          const coinsGain = 10 * mult;
          setPlayer((p) => ({
            ...p,
            exp: p.exp + expGain,
            coins: p.coins + coinsGain,
            boostUntil: Date.now() + 60_000,
            playHistory: [
              makeHistoryEntry('collect', 'Activated 2x Himalayan Boost', expGain, coinsGain),
              ...p.playHistory.slice(0, 49),
            ],
          }));
          showToast(`2x Boost! +${expGain} EXP • +${coinsGain} Coins`);
          break;
        }
        case 'puzzle': {
          const pieceIdx = item.payloadIndex ?? 0;
          const expGain = 20 * mult;
          const coinsGain = 10 * mult;
          setPlayer((p) => {
            const already = p.puzzle.collectedPieces.includes(pieceIdx);
            return {
              ...p,
              exp: p.exp + expGain,
              coins: p.coins + (already ? 15 * mult : coinsGain),
              puzzle: already
                ? p.puzzle
                : {
                    ...p.puzzle,
                    collectedPieces: [...p.puzzle.collectedPieces, pieceIdx],
                  },
              playHistory: [
                makeHistoryEntry(
                  'collect',
                  `Collected Puzzle Piece #${pieceIdx + 1}`,
                  expGain,
                  already ? 15 * mult : coinsGain
                ),
                ...p.playHistory.slice(0, 49),
              ],
            };
          });
          showToast(`Puzzle Piece #${pieceIdx + 1}! +${expGain} EXP • +${coinsGain} Coins`);
          break;
        }
        case 'scroll': {
          const site =
            DARJEELING_SITES.find((s) => s.id === item.siteId) ??
            DARJEELING_SITES[0];
          const expGain = 60 * mult;
          const coinsGain = 20 * mult;
          setPlayer((p) => {
            const already = p.unlockedScrollIds.includes(site.id);
            return {
              ...p,
              exp: p.exp + (already ? 15 * mult : expGain),
              coins: p.coins + coinsGain,
              unlockedScrollIds: already
                ? p.unlockedScrollIds
                : [...p.unlockedScrollIds, site.id],
              playHistory: [
                makeHistoryEntry(
                  'collect',
                  `Scroll Unlocked: ${site.name}`,
                  already ? 15 * mult : expGain,
                  coinsGain
                ),
                ...p.playHistory.slice(0, 49),
              ],
            };
          });
          showToast(`Scroll Unlocked: ${site.name}! +${expGain} EXP`);
          break;
        }
        case 'cube': {
          const site =
            DARJEELING_SITES.find((s) => s.id === item.siteId) ??
            DARJEELING_SITES[0];
          const expGain = 15 * mult;
          const coinsGain = 10 * mult;
          setPlayer((p) => ({
            ...p,
            exp: p.exp + expGain,
            coins: p.coins + coinsGain,
            playHistory: [
              makeHistoryEntry('collect', `Found Riddle Cube (${site.name})`, expGain, coinsGain),
              ...p.playHistory.slice(0, 49),
            ],
          }));
          showToast(`Riddle Cube! +${expGain} EXP • +${coinsGain} Coins`);
          setActiveRiddleSite(site);
          break;
        }
      }
    },
    [player.boostUntil, showToast]
  );

  const handleScanLandmark = useCallback(
    ({
      gpsLat,
      gpsLng,
      playerPos,
      analysis,
    }: {
      gpsLat: number | null;
      gpsLng: number | null;
      playerPos: { x: number; z: number };
      analysis: SceneAnalysis | null;
    }) => {
      const site = findNearestSite(gpsLat, gpsLng, player.unlockedScrollIds);
      const already = player.unlockedScrollIds.includes(site.id);
      const expGain = already ? 20 : 50;
      const coinsGain = already ? 10 : 25;

      setPlayer((p) => ({
        ...p,
        exp: p.exp + expGain,
        coins: p.coins + coinsGain,
        unlockedScrollIds: already
          ? p.unlockedScrollIds
          : [...p.unlockedScrollIds, site.id],
        playHistory: [
          makeHistoryEntry(
            'scan',
            `Scanned Landmark: ${site.name}`,
            expGain,
            coinsGain
          ),
          ...p.playHistory.slice(0, 49),
        ],
      }));

      spawnMore(playerPos, analysis);
      showToast(
        already
          ? `Scanned ${site.name} (+${expGain} EXP, +${coinsGain} Coins)`
          : `Landmark Discovered: ${site.name}! (+${expGain} EXP)`
      );
    },
    [player.unlockedScrollIds, showToast, spawnMore]
  );

  const handleUnlockScrollWithCoins = (siteId: string) => {
    const site = DARJEELING_SITES.find((s) => s.id === siteId);
    if (!site) return;
    setPlayer((p) => {
      if (p.coins < SCROLL_UNLOCK_COINS || p.unlockedScrollIds.includes(siteId)) {
        return p;
      }
      return {
        ...p,
        coins: p.coins - SCROLL_UNLOCK_COINS,
        unlockedScrollIds: [...p.unlockedScrollIds, siteId],
        playHistory: [
          makeHistoryEntry('unlock', `Unlocked Scroll (${site.name}) via Coins`),
          ...p.playHistory.slice(0, 49),
        ],
      };
    });
    showToast(`Unlocked ${site.name} with ${SCROLL_UNLOCK_COINS} Coins!`);
  };

  const handleUnlockScrollWithExp = (siteId: string) => {
    const site = DARJEELING_SITES.find((s) => s.id === siteId);
    if (!site) return;
    setPlayer((p) => {
      if (p.exp < SCROLL_UNLOCK_EXP || p.unlockedScrollIds.includes(siteId)) {
        return p;
      }
      return {
        ...p,
        exp: p.exp - SCROLL_UNLOCK_EXP,
        unlockedScrollIds: [...p.unlockedScrollIds, siteId],
        playHistory: [
          makeHistoryEntry('unlock', `Unlocked Scroll (${site.name}) via EXP`),
          ...p.playHistory.slice(0, 49),
        ],
      };
    });
    showToast(`Unlocked ${site.name} with ${SCROLL_UNLOCK_EXP} EXP!`);
  };

  const handleSolveRiddle = (siteId: string, correct: boolean) => {
    setActiveRiddleSite(null);
    const siteName =
      DARJEELING_SITES.find((s) => s.id === siteId)?.name ?? 'Darjeeling Site';
    if (correct) {
      setPlayer((p) => ({
        ...p,
        exp: p.exp + 80,
        coins: p.coins + 30,
        solvedRiddleSiteIds: p.solvedRiddleSiteIds.includes(siteId)
          ? p.solvedRiddleSiteIds
          : [...p.solvedRiddleSiteIds, siteId],
        playHistory: [
          makeHistoryEntry('riddle', `Solved Riddle: ${siteName}`, 80, 30),
          ...p.playHistory.slice(0, 49),
        ],
      }));
      showToast('Correct! +80 EXP & +30 Coins');
    } else {
      setPlayer((p) => ({
        ...p,
        exp: p.exp + 10,
        playHistory: [
          makeHistoryEntry('riddle', `Attempted Riddle: ${siteName}`, 10, 0),
          ...p.playHistory.slice(0, 49),
        ],
      }));
      showToast('Good try! +10 EXP');
    }
  };

  const handlePlacePuzzlePiece = (slotIndex: number, pieceIndex: number) => {
    setPlayer((p) => {
      const nextSlots = [...p.puzzle.boardSlots];
      nextSlots[slotIndex] = pieceIndex;
      const isNowSolved = nextSlots.every((val, idx) => val === idx);
      return {
        ...p,
        exp: isNowSolved ? p.exp + 150 : p.exp,
        coins: isNowSolved ? p.coins + 50 : p.coins,
        puzzle: {
          ...p.puzzle,
          boardSlots: nextSlots,
          completedCount: isNowSolved
            ? p.puzzle.completedCount + 1
            : p.puzzle.completedCount,
        },
        playHistory: isNowSolved
          ? [
              makeHistoryEntry('puzzle', 'Completed Blind Darjeeling Puzzle', 150, 50),
              ...p.playHistory.slice(0, 49),
            ]
          : p.playHistory,
      };
    });
  };

  const handleResetPuzzleBoard = () => {
    setPlayer((p) => ({
      ...p,
      puzzle: {
        ...p.puzzle,
        boardSlots: Array(9).fill(null),
      },
    }));
  };

  const handleToggleTravelMode = (mode: TravelMode) => {
    setPlayer((p) => ({ ...p, travelMode: mode }));
    showToast(
      mode === 'walking'
        ? 'Walking / Pedometer Mode active'
        : 'Toy Train / Seated Wave Mode active'
    );
  };

  const handleAuthChange = (
    nextSession: AuthSession | null,
    loadedState?: PlayerState
  ) => {
    setSession(nextSession);
    if (loadedState) {
      setPlayer(loadedState);
      showToast(`Welcome back, ${loadedState.name}!`);
    } else if (nextSession) {
      setPlayer((p) => ({ ...p, name: nextSession.name }));
      showToast(`Signed in as ${nextSession.name}`);
    } else {
      showToast('Signed out');
    }
  };

  const handleAccountDeleted = () => {
    setSession(null);
    setPlayer(DEFAULT_PLAYER);
    localStorage.removeItem(STORAGE_KEY);
    setActiveModal(null);
    showToast('Account & play history deleted.');
  };

  return (
    <main className="relative w-full h-full overflow-hidden bg-slate-950">
      <ARViewport
        collectibles={collectibles}
        travelMode={player.travelMode}
        onCollect={handleCollect}
        onRequestRespawn={spawnMore}
        onScanLandmark={handleScanLandmark}
      />

      <HUDTopBar
        player={player}
        onToggleTravelMode={handleToggleTravelMode}
        onOpenLeaderboard={() => setActiveModal('leaderboard')}
      />

      <HUDDock
        collectedPiecesCount={player.puzzle.collectedPieces.length}
        unlockedScrollsCount={player.unlockedScrollIds.length}
        totalScrolls={DARJEELING_SITES.length}
        onOpenPuzzle={() => setActiveModal('puzzle')}
        onOpenScrolls={() => setActiveModal('scrolls')}
      />

      {toast && (
        <div className="fixed bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-40 hud-glass px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-amber-300 shadow-xl pointer-events-none">
          {toast}
        </div>
      )}

      {activeModal === 'puzzle' && (
        <BlindPuzzleModal
          puzzle={player.puzzle}
          onPlacePiece={handlePlacePuzzlePiece}
          onResetBoard={handleResetPuzzleBoard}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'scrolls' && (
        <ScrollJournalModal
          unlockedIds={player.unlockedScrollIds}
          coins={player.coins}
          exp={player.exp}
          onUnlockWithCoins={handleUnlockScrollWithCoins}
          onUnlockWithExp={handleUnlockScrollWithExp}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'leaderboard' && (
        <LeaderboardModal
          player={player}
          session={session}
          onUpdateName={(name) => setPlayer((p) => ({ ...p, name }))}
          onAuthChange={handleAuthChange}
          onAccountDeleted={handleAccountDeleted}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeRiddleSite && (
        <RiddleCubeModal
          site={activeRiddleSite}
          onSolve={handleSolveRiddle}
          onClose={() => setActiveRiddleSite(null)}
        />
      )}
    </main>
  );
}

export default App;
