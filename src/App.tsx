import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ARViewport } from './components/ARViewport';
import { BlindPuzzleModal } from './components/BlindPuzzleModal';
import { HUDDock } from './components/HUDDock';
import { HUDTopBar } from './components/HUDTopBar';
import { LeaderboardModal } from './components/LeaderboardModal';
import { RiddleCubeModal } from './components/RiddleCubeModal';
import { ScrollJournalModal } from './components/ScrollJournalModal';
import { DARJEELING_SITES } from './data/darjeelingSites';
import { SpatialSpawner } from './engine/spatialSpawner';
import {
  DarjeelingSite,
  PlayerState,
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
    };
  } catch {
    return DEFAULT_PLAYER;
  }
}

export function App() {
  const [player, setPlayer] = useState<PlayerState>(loadPlayerState);
  const [collectibles, setCollectibles] = useState<SpawnedCollectible[]>([]);
  const [activeModal, setActiveModal] = useState<
    'puzzle' | 'scrolls' | 'leaderboard' | null
  >(null);
  const [activeRiddleSite, setActiveRiddleSite] =
    useState<DarjeelingSite | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const spawnerRef = useRef<SpatialSpawner>(new SpatialSpawner());

  // Persist player state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
    } catch {
      // Ignore storage quota errors
    }
  }, [player]);

  // Show temporary toast
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  // Initial spawn
  const spawnMore = useCallback(() => {
    setCollectibles((prev) => {
      const batch = spawnerRef.current.spawnBatch(
        prev,
        player.unlockedScrollIds,
        player.puzzle.collectedPieces,
        7
      );
      return [...prev.filter((c) => !c.collected), ...batch];
    });
  }, [player.puzzle.collectedPieces, player.unlockedScrollIds]);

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
        case 'coin':
          setPlayer((p) => ({ ...p, coins: p.coins + 10 * mult }));
          showToast(`+${10 * mult} Darjeeling Coins`);
          break;
        case 'exp':
          setPlayer((p) => ({ ...p, exp: p.exp + 25 * mult }));
          showToast(`+${25 * mult} Explorer EXP`);
          break;
        case 'boost':
          setPlayer((p) => ({ ...p, boostUntil: Date.now() + 60_000 }));
          showToast('2x EXP & Coin Boost active for 60s!');
          break;
        case 'puzzle': {
          const pieceIdx = item.payloadIndex ?? 0;
          setPlayer((p) => {
            if (p.puzzle.collectedPieces.includes(pieceIdx)) {
              return { ...p, coins: p.coins + 15 * mult };
            }
            return {
              ...p,
              exp: p.exp + 20 * mult,
              puzzle: {
                ...p.puzzle,
                collectedPieces: [...p.puzzle.collectedPieces, pieceIdx],
              },
            };
          });
          showToast(`Collected Puzzle Piece #${pieceIdx + 1}!`);
          break;
        }
        case 'scroll': {
          const site =
            DARJEELING_SITES.find((s) => s.id === item.siteId) ??
            DARJEELING_SITES[0];
          setPlayer((p) => {
            const already = p.unlockedScrollIds.includes(site.id);
            return {
              ...p,
              exp: p.exp + (already ? 15 : 60) * mult,
              unlockedScrollIds: already
                ? p.unlockedScrollIds
                : [...p.unlockedScrollIds, site.id],
            };
          });
          showToast(`Unlocked Scroll: ${site.name}!`);
          break;
        }
        case 'cube': {
          const site =
            DARJEELING_SITES.find((s) => s.id === item.siteId) ??
            DARJEELING_SITES[0];
          setActiveRiddleSite(site);
          break;
        }
      }
    },
    [player.boostUntil, showToast]
  );

  const handleSolveRiddle = (siteId: string, correct: boolean) => {
    setActiveRiddleSite(null);
    if (correct) {
      setPlayer((p) => ({
        ...p,
        exp: p.exp + 80,
        coins: p.coins + 30,
        solvedRiddleSiteIds: p.solvedRiddleSiteIds.includes(siteId)
          ? p.solvedRiddleSiteIds
          : [...p.solvedRiddleSiteIds, siteId],
      }));
      showToast('Correct! +80 EXP & +30 Coins');
    } else {
      setPlayer((p) => ({ ...p, exp: p.exp + 10 }));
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
        ? 'Walking GPS Mode active'
        : 'Toy Train / Seated Mode active'
    );
  };

  return (
    <main className="relative w-full h-full overflow-hidden bg-slate-950">
      <ARViewport
        collectibles={collectibles}
        travelMode={player.travelMode}
        onCollect={handleCollect}
        onRequestRespawn={spawnMore}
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
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 hud-glass px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-amber-300 shadow-xl pointer-events-none">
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
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'leaderboard' && (
        <LeaderboardModal
          player={player}
          onUpdateName={(name) => setPlayer((p) => ({ ...p, name }))}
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
