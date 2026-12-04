import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ARViewport, NearbyTarget } from './components/ARViewport';
import { AuthGateModal } from './components/AuthGateModal';
import { BlindPuzzleModal } from './components/BlindPuzzleModal';
import { HUDDock } from './components/HUDDock';
import { HUDTopBar } from './components/HUDTopBar';
import { LeaderboardModal } from './components/LeaderboardModal';
import { ProgressPanel } from './components/ProgressPanel';
import { RiddleCubeModal } from './components/RiddleCubeModal';
import { ScannerModal } from './components/ScannerModal';
import { GameSettings, SettingsModal } from './components/SettingsModal';
import {
  PAGE_UNLOCK_COINS,
  PAGE_UNLOCK_EXP,
  ScrollJournalModal,
} from './components/ScrollJournalModal';
import { TeaMoodModal } from './components/TeaMoodModal';
import {
  DARJEELING_SITES,
  SCROLL_JOURNAL_PAGE_COUNT,
  SCROLL_JOURNAL_SITES,
} from './data/darjeelingSites';
import { VINTAGE_PUZZLES } from './data/vintagePuzzles';
import { SpatialSpawner } from './engine/spatialSpawner';
import {
  AuthSession,
  clearLegacyStorage,
  deleteAccountAndAllData,
  getSavedSession,
  PLAYER_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  syncAccountState,
} from './services/accountDb';
import { setAmbientMusicEnabled } from './engine/ambientMusic';
import { preloadSoundEffects } from './engine/sfxAudio';
import {
  DarjeelingSite,
  PlayerState,
  PlaySessionRecord,
  SceneAnalysis,
  SinglePuzzleProgress,
  SpawnedCollectible,
} from './types/game';

clearLegacyStorage();

function createInitialPuzzles(): Record<string, SinglePuzzleProgress> {
  const map: Record<string, SinglePuzzleProgress> = {};
  VINTAGE_PUZZLES.forEach((vp) => {
    map[vp.id] = {
      collectedPieces: [],
      boardSlots: Array(9).fill(null),
      completed: false,
    };
  });
  return map;
}

function createFreshPlayer(name = 'Explorer'): PlayerState {
  return {
    name,
    avatarColor: '#facc15',
    exp: 0,
    coins: 0,
    boostUntil: null,
    unlockedPagesBySite: {},
    scannedLocationIds: [],
    solvedRiddleSiteIds: [],
    puzzles: createInitialPuzzles(),
    activePuzzleId: VINTAGE_PUZZLES[0].id,
    playHistory: [],
    redeemedCollectibleIds: [],
  };
}

function loadPlayerState(): PlayerState {
  try {
    const raw = localStorage.getItem(PLAYER_STORAGE_KEY);
    if (!raw) return createFreshPlayer();
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    return {
      ...createFreshPlayer(parsed.name),
      ...parsed,
      puzzles: {
        ...createInitialPuzzles(),
        ...(parsed.puzzles ?? {}),
      },
      unlockedPagesBySite: parsed.unlockedPagesBySite ?? {},
      scannedLocationIds: Array.isArray(parsed.scannedLocationIds)
        ? parsed.scannedLocationIds
        : [],
      playHistory: Array.isArray(parsed.playHistory) ? parsed.playHistory : [],
      redeemedCollectibleIds: Array.isArray(parsed.redeemedCollectibleIds)
        ? parsed.redeemedCollectibleIds.filter(
            (id): id is string => typeof id === 'string'
          )
        : [],
    };
  } catch {
    return createFreshPlayer();
  }
}

function makeSessionRecord(
  locationName: string,
  itemsClaimed: number,
  expEarned: number,
  coinsEarned: number,
  summary: string,
  collectibleId?: string
): PlaySessionRecord {
  return {
    id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    locationName,
    itemsClaimed,
    expEarned,
    coinsEarned,
    summary,
    ...(collectibleId ? { collectibleId } : {}),
  };
}

function findNextIncompletePuzzlePieces(
  puzzles: Record<string, SinglePuzzleProgress>
): {
  puzzleId: string;
  collectedPieceIndexes: number[];
  missingPieceIndexes: number[];
} | null {
  for (const puzzle of VINTAGE_PUZZLES) {
    const progress = puzzles[puzzle.id];
    if (progress?.completed) continue;

    const collectedPieceIndexes = Array.from(
      new Set(
        (progress?.collectedPieces ?? []).filter(
          (pieceIndex) =>
            Number.isInteger(pieceIndex) && pieceIndex >= 0 && pieceIndex < 9
        )
      )
    );
    const missingPieceIndexes = Array.from({ length: 9 }, (_, index) => index)
      .filter((pieceIndex) => !collectedPieceIndexes.includes(pieceIndex));

    if (missingPieceIndexes.length > 0) {
      return {
        puzzleId: puzzle.id,
        collectedPieceIndexes,
        missingPieceIndexes,
      };
    }
  }
  return null;
}

const StartScreen: React.FC<{
  fading: boolean;
  onStart: () => void;
}> = ({ fading, onStart }) => {
  const [promptVisible, setPromptVisible] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(
      () => setPromptVisible((visible) => !visible),
      2200
    );
    return () => window.clearInterval(timer);
  }, []);

  return (
    <button
      type="button"
      onClick={onStart}
      aria-label="Start Ghoom and Beyond Darjeeling AR"
      className={`absolute inset-0 z-[100] flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-slate-950/80 via-teal-950/75 to-slate-950/85 px-6 text-center text-white backdrop-blur-sm transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(180,205,190,0.18),transparent_58%)]" />
      <span className="relative text-xs font-semibold uppercase tracking-[0.3em] text-emerald-100/80 sm:text-sm">
        Darjeeling Himalayan Expedition
      </span>
      <span className="relative mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
        Ghoom &amp; beyond: Darjeeling AR
      </span>
      <span
        className={`relative mt-14 rounded-full border border-white/35 bg-white/10 px-10 py-3 text-lg font-bold tracking-[0.35em] shadow-xl backdrop-blur-md transition-opacity duration-1000 sm:text-xl ${
          promptVisible ? 'opacity-100' : 'opacity-25'
        }`}
      >
        START
      </span>
      <span className="relative mt-4 text-sm text-white/75">
        Tap anywhere to begin
      </span>
    </button>
  );
};

export function App() {
  const [session, setSession] = useState<AuthSession | null>(getSavedSession);
  const [player, setPlayer] = useState<PlayerState>(loadPlayerState);
  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return {
          soundEffectsEnabled: true,
          showCameraFeed: true,
          ...(JSON.parse(saved) as Partial<GameSettings>),
          musicEnabled: false,
        };
      }
      return {
        musicEnabled: false,
        soundEffectsEnabled: true,
        showCameraFeed: true,
      };
    } catch {
      return {
        musicEnabled: false,
        soundEffectsEnabled: true,
        showCameraFeed: true,
      };
    }
  });
  const [hasStarted, setHasStarted] = useState(false);
  const [startFading, setStartFading] = useState(false);
  const [collectibles, setCollectibles] = useState<SpawnedCollectible[]>([]);
  const [activeModal, setActiveModal] = useState<
    'puzzle' | 'scrolls' | 'account' | 'settings' | null
  >(null);
  const [activeRiddleSite, setActiveRiddleSite] =
    useState<DarjeelingSite | null>(null);
  const [scannerTarget, setScannerTarget] = useState<NearbyTarget | null>(null);
  const [teaMoodCoords, setTeaMoodCoords] = useState<{
    lat: number | null;
    lng: number | null;
  } | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{
    lat: number | null;
    lng: number | null;
  }>({ lat: null, lng: null });
  const [toast, setToast] = useState<string | null>(null);
  const [expandedPanel, setExpandedPanel] = useState<
    'missions' | 'progress' | null
  >(null);
  const spawnerRef = useRef<SpatialSpawner>(new SpatialSpawner());

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
    } catch {
      // Ignore storage quota errors
    }
    syncAccountState(session, player, player.playHistory[0]);
  }, [player, session]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Settings remain active for this session if storage is unavailable.
    }
  }, [settings]);

  useEffect(() => {
    if (!session) {
      void setAmbientMusicEnabled(false);
    }
  }, [session]);

  useEffect(
    () => () => {
      void setAmbientMusicEnabled(false);
    },
    []
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  useEffect(() => {
    if (!settings.soundEffectsEnabled) return;
    let active = true;
    preloadSoundEffects().catch((error: unknown) => {
      if (!active) return;
      showToast(
        error instanceof Error ? error.message : 'Sound effects could not be loaded.'
      );
    });
    return () => {
      active = false;
    };
  }, [settings.soundEffectsEnabled, showToast]);

  useEffect(() => {
    const handleSoundEffectError = (event: Event) => {
      const { detail } = event as CustomEvent<string>;
      showToast(detail);
    };
    window.addEventListener('darjeeling-sfx-error', handleSoundEffectError);
    return () =>
      window.removeEventListener('darjeeling-sfx-error', handleSoundEffectError);
  }, [showToast]);

  const handleStart = () => {
    if (startFading) return;
    setStartFading(true);
    window.setTimeout(() => setHasStarted(true), 500);
  };

  useEffect(() => {
    const handleMusicError = (event: Event) => {
      const { detail } = event as CustomEvent<string>;
      setSettings((current) => ({ ...current, musicEnabled: false }));
      showToast(detail);
    };
    window.addEventListener('darjeeling-music-error', handleMusicError);
    return () =>
      window.removeEventListener('darjeeling-music-error', handleMusicError);
  }, [showToast]);

  const handleToggleMusic = async (enabled: boolean, tracks: string[]) => {
    await setAmbientMusicEnabled(enabled, tracks);
    setSettings((current) => ({ ...current, musicEnabled: enabled }));
  };

  const handleDeleteAccount = async () => {
    await deleteAccountAndAllData(session);
    setSession(null);
    setPlayer(createFreshPlayer());
    setCollectibles([]);
    setHasStarted(false);
    setStartFading(false);
    setActiveModal(null);
  };

  const spawnMore = useCallback(
    (
      playerPos: { x: number; z: number } = { x: 0, z: 0 },
      analysis: SceneAnalysis | null = null,
      yaw = 0,
      count = 1
    ) => {
      const boostActive =
        player.boostUntil !== null && player.boostUntil > Date.now();
      const puzzlePieces =
        findNextIncompletePuzzlePieces(player.puzzles)?.collectedPieceIndexes ??
        Array.from({ length: 9 }, (_, index) => index);
      setCollectibles((prev) => {
        const batch = spawnerRef.current.spawnBatch(
          prev,
          puzzlePieces,
          count,
          playerPos,
          analysis,
          boostActive,
          yaw
        );
        return [...prev.filter((c) => !c.collected), ...batch];
      });
    },
    [player.boostUntil, player.puzzles]
  );

  // Refresh boost timer HUD every second when active
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!player.boostUntil || player.boostUntil <= Date.now()) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [player.boostUntil]);

  const handleCollect = useCallback(
    (item: SpawnedCollectible) => {
      if (player.redeemedCollectibleIds.includes(item.id)) return;
      setCollectibles((prev) => prev.filter((c) => c.id !== item.id));
      setPlayer((current) => ({
        ...current,
        redeemedCollectibleIds: [
          ...current.redeemedCollectibleIds,
          item.id,
        ],
      }));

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
              makeSessionRecord(
                'AR Field',
                1,
                expGain,
                coinsGain,
                'Collected Darjeeling Coin',
                item.id
              ),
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
              makeSessionRecord(
                'AR Field',
                1,
                expGain,
                coinsGain,
                'Collected EXP Orb',
                item.id
              ),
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
            boostUntil: Date.now() + 45_000,
            playHistory: [
              makeSessionRecord(
                'AR Field',
                1,
                expGain,
                coinsGain,
                'Activated 45s Scroll & Cube Boost',
                item.id
              ),
              ...p.playHistory.slice(0, 49),
            ],
          }));
          showToast(`45s Scroll & Cube Boost! +${expGain} EXP`);
          break;
        }
        case 'puzzle': {
          const expGain = 20 * mult;
          const coinsGain = 10 * mult;
          const canAwardPiece =
            findNextIncompletePuzzlePieces(player.puzzles) !== null;
          setPlayer((p) => {
            const target = findNextIncompletePuzzlePieces(p.puzzles);
            if (!target) {
              return {
                ...p,
                exp: p.exp + expGain,
                coins: p.coins + coinsGain,
                playHistory: [
                  makeSessionRecord(
                    'AR Field',
                    1,
                    expGain,
                    coinsGain,
                    'Collected Puzzle Reward',
                    item.id
                  ),
                  ...p.playHistory.slice(0, 49),
                ],
              };
            }

            const cur = p.puzzles[target.puzzleId] ?? {
              collectedPieces: [],
              boardSlots: Array(9).fill(null),
              completed: false,
            };
            const missing = target.missingPieceIndexes;
            const pieceIdx =
              typeof item.payloadIndex === 'number' &&
              missing.includes(item.payloadIndex)
                ? item.payloadIndex
                : missing[Math.floor(Math.random() * missing.length)];
            const nextPuzzle: SinglePuzzleProgress = {
              ...cur,
              collectedPieces: [...target.collectedPieceIndexes, pieceIdx],
            };
            return {
              ...p,
              exp: p.exp + expGain,
              coins: p.coins + coinsGain,
              activePuzzleId: target.puzzleId,
              puzzles: { ...p.puzzles, [target.puzzleId]: nextPuzzle },
              playHistory: [
                makeSessionRecord(
                  'AR Field',
                  1,
                  expGain,
                  coinsGain,
                  `Found Vintage Puzzle Fragment #${pieceIdx + 1}`,
                  item.id
                ),
                ...p.playHistory.slice(0, 49),
              ],
            };
          });
          showToast(
            canAwardPiece
              ? `Vintage Puzzle Piece! +${expGain} EXP • +${coinsGain} Coins`
              : `All 81 puzzle pieces collected! +${expGain} EXP • +${coinsGain} Coins`
          );
          break;
        }
        case 'scroll': {
          const site =
            SCROLL_JOURNAL_SITES.find((s) => s.id === item.siteId) ??
            SCROLL_JOURNAL_SITES[
              Math.floor(Math.random() * SCROLL_JOURNAL_SITES.length)
            ];
          const expGain = 45 * mult;
          const coinsGain = 15 * mult;

          setPlayer((p) => {
            const unlocked = p.unlockedPagesBySite[site.id] ?? [];
            const lockedPages = Array.from(
              { length: SCROLL_JOURNAL_PAGE_COUNT },
              (_, i) => i + 1
            ).filter((n) => !unlocked.includes(n));
            const chosenPage =
              lockedPages.length > 0
                ? lockedPages[Math.floor(Math.random() * lockedPages.length)]
                : null;

            const nextMap =
              chosenPage !== null
                ? {
                    ...p.unlockedPagesBySite,
                    [site.id]: [...unlocked, chosenPage],
                  }
                : p.unlockedPagesBySite;

            return {
              ...p,
              exp: p.exp + expGain,
              coins: p.coins + coinsGain,
              unlockedPagesBySite: nextMap,
              playHistory: [
                makeSessionRecord(
                  site.name,
                  1,
                  expGain,
                  coinsGain,
                  chosenPage !== null
                    ? `Unlocked ${site.name} Page ${chosenPage}/${SCROLL_JOURNAL_PAGE_COUNT}`
                  : `Collected Scroll (${site.name})`,
                  item.id
                ),
                ...p.playHistory.slice(0, 49),
              ],
            };
          });
          showToast(`Archival Scroll: ${site.name}! +${expGain} EXP`);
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
              makeSessionRecord(
                site.name,
                1,
                expGain,
                coinsGain,
                `Found Mystery Cube (${site.name})`,
                item.id
              ),
              ...p.playHistory.slice(0, 49),
            ],
          }));
          showToast(`Mystery Cube! +${expGain} EXP • +${coinsGain} Coins`);
          setActiveRiddleSite(site);
          break;
        }
      }
    },
    [player.boostUntil, player.puzzles, player.redeemedCollectibleIds, showToast]
  );

  const handleClaimScan = (target: NearbyTarget) => {
    const id = target.data.id;
    const already = player.scannedLocationIds.includes(id);
    const expGain = already ? 25 : 75;
    const coinsGain = already ? 15 : 40;

    setPlayer((p) => ({
      ...p,
      exp: p.exp + expGain,
      coins: p.coins + coinsGain,
      scannedLocationIds: already
        ? p.scannedLocationIds
        : [...p.scannedLocationIds, id],
      playHistory: [
        makeSessionRecord(
          target.data.name,
          1,
          expGain,
          coinsGain,
          `Scanned ${target.data.name}`
        ),
        ...p.playHistory.slice(0, 49),
      ],
    }));

    setScannerTarget(null);
    showToast(`Scanned ${target.data.name}! +${expGain} EXP • +${coinsGain} Coins`);
  };

  const handleUnlockPageWithCoins = (siteId: string, pageNumber: number) => {
    const site = SCROLL_JOURNAL_SITES.find((s) => s.id === siteId);
    if (!site || pageNumber < 1 || pageNumber > SCROLL_JOURNAL_PAGE_COUNT) return;
    setPlayer((p) => {
      const existing = p.unlockedPagesBySite[siteId] ?? [];
      if (p.coins < PAGE_UNLOCK_COINS || existing.includes(pageNumber)) return p;
      return {
        ...p,
        coins: p.coins - PAGE_UNLOCK_COINS,
        unlockedPagesBySite: {
          ...p.unlockedPagesBySite,
          [siteId]: [...existing, pageNumber],
        },
        playHistory: [
          makeSessionRecord(
            site.name,
            1,
            0,
            0,
            `Unlocked ${site.name} Page ${pageNumber}/${SCROLL_JOURNAL_PAGE_COUNT} (Coins)`
          ),
          ...p.playHistory.slice(0, 49),
        ],
      };
    });
    showToast(
      `Unlocked Page ${pageNumber}/${SCROLL_JOURNAL_PAGE_COUNT} with ${PAGE_UNLOCK_COINS} Coins!`
    );
  };

  const handleUnlockPageWithExp = (siteId: string, pageNumber: number) => {
    const site = SCROLL_JOURNAL_SITES.find((s) => s.id === siteId);
    if (!site || pageNumber < 1 || pageNumber > SCROLL_JOURNAL_PAGE_COUNT) return;
    setPlayer((p) => {
      const existing = p.unlockedPagesBySite[siteId] ?? [];
      if (p.exp < PAGE_UNLOCK_EXP || existing.includes(pageNumber)) return p;
      return {
        ...p,
        exp: p.exp - PAGE_UNLOCK_EXP,
        unlockedPagesBySite: {
          ...p.unlockedPagesBySite,
          [siteId]: [...existing, pageNumber],
        },
        playHistory: [
          makeSessionRecord(
            site.name,
            1,
            0,
            0,
            `Unlocked ${site.name} Page ${pageNumber}/${SCROLL_JOURNAL_PAGE_COUNT} (EXP)`
          ),
          ...p.playHistory.slice(0, 49),
        ],
      };
    });
    showToast(
      `Unlocked Page ${pageNumber}/${SCROLL_JOURNAL_PAGE_COUNT} with ${PAGE_UNLOCK_EXP} EXP!`
    );
  };

  const handleSolveRiddle = (siteId: string, correct: boolean) => {
    setActiveRiddleSite(null);
    const siteName =
      DARJEELING_SITES.find((s) => s.id === siteId)?.name ?? 'Darjeeling';
    const expGain = correct ? 80 : 15;
    const coinsGain = correct ? 30 : 5;
    setPlayer((p) => ({
      ...p,
      exp: p.exp + expGain,
      coins: p.coins + coinsGain,
      solvedRiddleSiteIds:
        correct && !p.solvedRiddleSiteIds.includes(siteId)
          ? [...p.solvedRiddleSiteIds, siteId]
          : p.solvedRiddleSiteIds,
      playHistory: [
        makeSessionRecord(
          siteName,
          1,
          expGain,
          coinsGain,
          correct ? `Solved Riddle: ${siteName}` : `Explored Riddle: ${siteName}`
        ),
        ...p.playHistory.slice(0, 49),
      ],
    }));
    showToast(
      correct
        ? `Correct! +${expGain} EXP • +${coinsGain} Coins`
        : `Riddle Bonus! +${expGain} EXP • +${coinsGain} Coins`
    );
  };

  const handleCloseRiddle = () => {
    const siteName = activeRiddleSite?.name ?? 'Darjeeling';
    setActiveRiddleSite(null);
    setPlayer((p) => ({
      ...p,
      exp: p.exp + 10,
      coins: p.coins + 5,
      playHistory: [
        makeSessionRecord(siteName, 1, 10, 5, `Inspected Cube (${siteName})`),
        ...p.playHistory.slice(0, 49),
      ],
    }));
    showToast('Cube Inspected! +10 EXP • +5 Coins');
  };

  const checkPuzzleCompletion = (
    puzzleId: string,
    nextSlots: (number | null)[],
    prev: PlayerState
  ): PlayerState => {
    const cur = prev.puzzles[puzzleId];
    const isNowSolved = nextSlots.every((val, idx) => val === idx);
    const newlyCompleted = isNowSolved && !cur.completed;
    return {
      ...prev,
      exp: newlyCompleted ? prev.exp + 150 : prev.exp,
      coins: newlyCompleted ? prev.coins + 50 : prev.coins,
      puzzles: {
        ...prev.puzzles,
        [puzzleId]: {
          ...cur,
          boardSlots: nextSlots,
          completed: cur.completed || isNowSolved,
        },
      },
      playHistory: newlyCompleted
        ? [
            makeSessionRecord(
              'Vintage Puzzle Vault',
              1,
              150,
              50,
              `Restored Vintage Plate (${puzzleId})`
            ),
            ...prev.playHistory.slice(0, 49),
          ]
        : prev.playHistory,
    };
  };

  const handlePlacePiece = (
    puzzleId: string,
    slotIndex: number,
    pieceIndex: number
  ) => {
    setPlayer((p) => {
      const cur = p.puzzles[puzzleId];
      if (!cur) return p;
      const nextSlots = [...cur.boardSlots];
      nextSlots[slotIndex] = pieceIndex;
      return checkPuzzleCompletion(puzzleId, nextSlots, p);
    });
  };

  const handleSwapSlots = (puzzleId: string, slotA: number, slotB: number) => {
    setPlayer((p) => {
      const cur = p.puzzles[puzzleId];
      if (!cur) return p;
      const nextSlots = [...cur.boardSlots];
      const temp = nextSlots[slotA];
      nextSlots[slotA] = nextSlots[slotB];
      nextSlots[slotB] = temp;
      return checkPuzzleCompletion(puzzleId, nextSlots, p);
    });
  };

  const handleReturnToTray = (puzzleId: string, slotIndex: number) => {
    setPlayer((p) => {
      const cur = p.puzzles[puzzleId];
      if (!cur) return p;
      const nextSlots = [...cur.boardSlots];
      nextSlots[slotIndex] = null;
      return {
        ...p,
        puzzles: {
          ...p.puzzles,
          [puzzleId]: { ...cur, boardSlots: nextSlots },
        },
      };
    });
  };

  const handleResetBoard = (puzzleId: string) => {
    setPlayer((p) => {
      const cur = p.puzzles[puzzleId];
      if (!cur) return p;
      return {
        ...p,
        puzzles: {
          ...p.puzzles,
          [puzzleId]: { ...cur, boardSlots: Array(9).fill(null) },
        },
      };
    });
  };

  if (!session) {
    return (
      <main className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-slate-950">
        <div className="portrait-shell" data-portrait-shell>
          <AuthGateModal
            initialPlayer={createFreshPlayer()}
            soundEffectsEnabled={settings.soundEffectsEnabled}
            onAuthenticated={(newSession, loadedState) => {
              setSession(newSession);
              const authenticatedPlayer =
                loadedState ?? createFreshPlayer(newSession.name);
              setPlayer({
                ...authenticatedPlayer,
                redeemedCollectibleIds: Array.isArray(
                  authenticatedPlayer.redeemedCollectibleIds
                )
                  ? authenticatedPlayer.redeemedCollectibleIds
                  : [],
              });
              setCollectibles([]);
            }}
          />
        </div>
      </main>
    );
  }

  if (!hasStarted) {
    return (
      <main className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-slate-950">
        <div className="portrait-shell" data-portrait-shell>
          <StartScreen fading={startFading} onStart={handleStart} />
        </div>
      </main>
    );
  }

  const completedPuzzlesCount = VINTAGE_PUZZLES.filter(
    (puzzle) => player.puzzles[puzzle.id]?.completed
  ).length;
  const collectedJigsawPiecesCount = VINTAGE_PUZZLES.reduce(
    (total, puzzle) => {
      const collectedPieces = player.puzzles[puzzle.id]?.collectedPieces ?? [];
      const validPieceIndexes = collectedPieces.filter(
        (pieceIndex) =>
          Number.isInteger(pieceIndex) && pieceIndex >= 0 && pieceIndex < 9
      );
      return total + new Set(validPieceIndexes).size;
    },
    0
  );
  const unlockedPagesCount = SCROLL_JOURNAL_SITES.reduce(
    (sum, site) =>
      sum +
      (player.unlockedPagesBySite[site.id] ?? []).filter(
        (pageNumber) =>
          pageNumber >= 1 && pageNumber <= SCROLL_JOURNAL_PAGE_COUNT
      ).length,
    0
  );

  return (
    <main className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-slate-950">
      <div className="portrait-shell" data-portrait-shell>
      <ARViewport
        collectibles={collectibles}
        onCollect={handleCollect}
        onMovementSpawn={spawnMore}
        onOpenScanner={(target) => setScannerTarget(target)}
        onGpsCoordsChange={setGpsCoords}
        showCameraFeed={settings.showCameraFeed}
        soundEffectsEnabled={settings.soundEffectsEnabled}
        boostActive={
          player.boostUntil !== null && player.boostUntil > Date.now()
        }
      />

      <HUDTopBar
        player={player}
        onOpenAccountHub={() => setActiveModal('account')}
        onOpenSettings={() => setActiveModal('settings')}
      />

      <ProgressPanel
        player={player}
        completedPuzzles={completedPuzzlesCount}
        totalPuzzles={VINTAGE_PUZZLES.length}
        collectedJigsawPieces={collectedJigsawPiecesCount}
        unlockedPages={unlockedPagesCount}
        totalPages={SCROLL_JOURNAL_SITES.length * SCROLL_JOURNAL_PAGE_COUNT}
        expanded={expandedPanel === 'progress'}
        onToggle={() =>
          setExpandedPanel((current) =>
            current === 'progress' ? null : 'progress'
          )
        }
      />

      <HUDDock
        completedPuzzlesCount={completedPuzzlesCount}
        totalPuzzles={VINTAGE_PUZZLES.length}
        unlockedPagesCount={unlockedPagesCount}
        totalPages={SCROLL_JOURNAL_SITES.length * SCROLL_JOURNAL_PAGE_COUNT}
        expanded={expandedPanel === 'missions'}
        soundEffectsEnabled={settings.soundEffectsEnabled}
        onToggle={() =>
          setExpandedPanel((current) =>
            current === 'missions' ? null : 'missions'
          )
        }
        onOpenTeaMood={() => setTeaMoodCoords(gpsCoords)}
        onOpenPuzzle={() => setActiveModal('puzzle')}
        onOpenScrolls={() => setActiveModal('scrolls')}
      />

      {toast && (
        <div className="absolute bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-40 hud-glass px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-amber-300 shadow-xl pointer-events-none">
          {toast}
        </div>
      )}

      {activeModal === 'puzzle' && (
        <BlindPuzzleModal
          puzzles={player.puzzles}
          activePuzzleId={player.activePuzzleId}
          onSelectPuzzle={(id) =>
            setPlayer((p) => ({ ...p, activePuzzleId: id }))
          }
          onPlacePiece={handlePlacePiece}
          onSwapSlots={handleSwapSlots}
          onReturnToTray={handleReturnToTray}
          onResetBoard={handleResetBoard}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'scrolls' && (
        <ScrollJournalModal
          unlockedPagesBySite={player.unlockedPagesBySite}
          coins={player.coins}
          exp={player.exp}
          onUnlockPageWithCoins={handleUnlockPageWithCoins}
          onUnlockPageWithExp={handleUnlockPageWithExp}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'account' && (
        <LeaderboardModal
          player={player}
          session={session}
          onUpdateName={(name) => setPlayer((p) => ({ ...p, name }))}
          onLoggedOut={() => {
            setSession(null);
            setActiveModal(null);
            setHasStarted(false);
            setStartFading(false);
          }}
          onAccountDeleted={() => {
            setSession(null);
            setPlayer(createFreshPlayer());
            setCollectibles([]);
            setActiveModal(null);
            setHasStarted(false);
            setStartFading(false);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={setSettings}
          onToggleMusic={handleToggleMusic}
          onDeleteAccount={handleDeleteAccount}
          onClose={() => setActiveModal(null)}
        />
      )}

      {scannerTarget && (
        <ScannerModal
          target={scannerTarget}
          alreadyScanned={player.scannedLocationIds.includes(
            scannerTarget.data.id
          )}
          onClaimScan={handleClaimScan}
          onClose={() => setScannerTarget(null)}
        />
      )}

      {teaMoodCoords && (
        <TeaMoodModal
          coords={teaMoodCoords}
          username={player.name}
          onClose={() => setTeaMoodCoords(null)}
        />
      )}

      {activeRiddleSite && (
        <RiddleCubeModal
          site={activeRiddleSite}
          onSolve={handleSolveRiddle}
          onClose={handleCloseRiddle}
        />
      )}
      </div>
    </main>
  );
}

export default App;
