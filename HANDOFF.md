# Darjeeling AR — Agent Handoff

Read this file and [SPEC.md](./SPEC.md) before making changes. This document
records the repository as inspected on 2026-12-04; it distinguishes the current
implementation from the target requirements in `SPEC.md`.

## 1. Project Overview & Current State

### Product

**Ghoom & beyond: Darjeeling AR** is a portrait-first browser exploration game
about Darjeeling landmarks, tea, archival puzzles, and journals. Authentication
leads to a translucent tap-to-start title screen, then to the game hub and AR
stage.

### Deployment and local development

- There is no configured hosting provider, deployment pipeline, backend
  deployment, Docker setup, or platform-specific infrastructure in this repo.
  The intended deliverable is a static Vite build in `dist/`; it can be hosted
  by a static web host, but no production target has been selected.
- `npm run dev` starts Vite on port 5173, bound to all interfaces, over HTTPS
  using `@vitejs/plugin-basic-ssl`. HTTPS is important for browser camera,
  geolocation, and sensor permissions.
- `npm run build` runs `tsc && vite build`. `npm run preview` serves the
  production bundle via Vite.
- There is no test or lint script and no test framework configured.
- The production build passed during handoff preparation. Vite reports a
  large JavaScript chunk (about 1.9 MB before gzip); optimize only when
  necessary for the feature being changed.

### Current UI and orientation

- The game stage is portrait-only on phones, laptops, and desktops. Wide
  viewports center the portrait shell against the dark page background; no
  orientation-blocking overlay is shown.
- The hub uses dark translucent controls. Account is at the top-left; Settings
  is at the top-right. Coins, EXP, site scans, jigsaw, and journal totals are
  in the slideable **Your Progress** panel on the right, not in the top-right
  HUD.
- The left slideable **Missions** panel opens Tea, Puzzle, and Scroll. There is
  no bottom navigation bar. Panels and Account/Settings dialogs use pointer
  capture and transform-based dragging via `useDraggablePanel`.
- New players see account creation/login first. A successful session leads to
  the translucent title screen; tapping it enters the hub.

### Implemented

- Local and optional Supabase authentication, v3 player/settings storage,
  account profile editing, logout, and account deletion UI.
- Rear-camera preview with a drawn Darjeeling fallback when unavailable or
  hidden; dark location-aware map PiP with smooth view swapping; portrait
  three-column Camera Scan playfield; touch trail; drag-look; keyboard movement;
  `Step Forward (+2m)`.
- Local x/y/z collectible anchors, balanced three-column spawning (up to four
  active and no more than two per assigned column), scene heuristics, optional
  MediaPipe object detection, tap-only claiming, reward burst, chime, and player
  progression. Collectibles are not rendered on the map.
- Mystery Cube/riddle boxes have a 6% spawn weight; Scroll Boost increases
  Scroll weight without making cubes common.
- GPS-based nearby checks for ten Darjeeling sites and three DHR stations.
- Tea guidance using Open-Meteo current weather with manual mood selection and
  a Darjeeling coordinate fallback.
- Nine 3×3 vintage puzzles, image normalization, piece tray, pointer
  drag-and-drop, swaps/returns, tap placement fallback, and completion rewards.
- Scroll journal for eight sites, five pages per site (40 pages total), page
  unlocks using scroll collectibles or Coins/EXP, and optional speech output.
- Local music manifest support and Music On/Off setting. `game-bgm.mpeg` is
  currently under `public/assets/sfx/` and is discovered as the default loop;
  additional tracks can be added under `public/assets/music/`.
- Sound Effects discovers WAV files under `public/assets/sfx/`.
  `game-notification.wav` plays only after account creation, and
  `sound-effect1.wav` only on Tea, Puzzle, or Scroll tab selection. Missing
  event WAVs are a safe no-op.

### Important gap: specification vs. source

`SPEC.md` describes the desired product, but a few requirements are only partly
implemented:

1. A previous conversation requested MapLibre GL JS, OpenFreeMap, PMTiles,
   geographic anchors, and an offline map. Those changes are **not** in the
   current checkout, and that MapLibre requirement is **not present in the
   current `SPEC.md`**. The current spec describes camera-relative world
   coordinates. No `maplibre-gl` or `pmtiles` dependency/source is present.
   The current map is a local schematic; MapLibre and third-party map tiles
   remain out of scope.
2. Collectibles are claimed only by tapping their Camera Scan badges. Distance
   positions and labels the projected items but does not gate or trigger a
   claim; there is no pickup radius or path auto-redemption.
3. Scene/model data influences spawning, but movement/heading/pitch thresholds
   can satisfy the view-change checks without a separately confirmed stable
   changed scene. The current spec asks for meaningful movement **and** a
   stable changed view/scene; tighten this gate if matching that requirement.
4. `assetTo3D.ts` contains detailed Three.js mesh/texture/GLB utilities, but
   `ARViewport.tsx` does not create a Three.js renderer or render those meshes.
   Active collectible artwork is displayed in HTML `<img>` badges; Three.js is
   currently used for vectors/math and the mesh helper module is otherwise
   unused by the viewport.
5. Top HUD Coins/EXP counters described in the spec are currently in the right
   progress panel. `HUDTopBar.tsx` only provides Account, boost timer, and
   Settings.
6. `MotionController` contains simulator/recenter methods, but there is no
   current UI calling them. The current spec asks for simulated-location
   controls for development/fallback.
7. This is not currently an installable/offline PWA: no web app manifest,
   service worker, or offline asset cache is present.

Treat `SPEC.md` as desired behavior where it is explicit, and verify current
source before assuming a prior handoff or conversation summary matches this
checkout.

## 2. A-to-Z Tech Stack & Implementation

### Frontend, language, build, and style

| Technology | Declared version | Use |
| --- | --- | --- |
| React | `^18.3.1` | UI components, app/modal state, hooks. Entry is `src/main.tsx`; main state and reward orchestration are in `src/App.tsx`. |
| React DOM | `^18.3.1` | Mounts `<App />` under `React.StrictMode`. |
| TypeScript and declaration packages | `typescript ^5.6.3`; `@types/react ^18.3.12`, `@types/react-dom ^18.3.1`, `@types/three ^0.170.0` | Strict type checking (`tsconfig.json`); `npm run build` type-checks before bundling. The `@types/*` packages provide editor/compiler declarations, not runtime features. |
| Vite | `^5.4.11` (installed build reported 5.4.21) | Dev server and production bundler. Configured in `vite.config.ts`. |
| `@vitejs/plugin-react` | `^4.3.4` | React/TSX transformation and Fast Refresh. |
| `@vitejs/plugin-basic-ssl` | `^1.2.0` | HTTPS development server for secure-context browser APIs. |
| Tailwind CSS | `^3.4.15` | Utility-first component styling; content globs in `tailwind.config.js`. |
| PostCSS | `^8.4.49` | Runs Tailwind and Autoprefixer from `postcss.config.js`. |
| Autoprefixer | `^10.4.20` | CSS vendor-prefix processing. |
| `lucide-react` | `^0.460.0` | Icons throughout HUD, dialogs, and mission UI. |
| Node built-ins | Node runtime | `vite.music-manifest.ts` uses `node:fs/promises` and `node:path` only while Vite runs/builds. |
| npm | Lockfile v3 | Installs the dependency tree from `package-lock.json`; no other package manager is configured. |

`src/index.css` defines Tailwind layers, full-screen/no-scroll page behavior,
glass-panel styling, and collectible/tea animations. `index.html` provides the
mobile viewport meta and root element.

### 3D, camera, motion, and scene analysis

| Technology/API | Use and wiring |
| --- | --- |
| Three.js (`three`, `^0.170.0`) | `ARViewport.tsx` uses `THREE.Vector3` and `THREE.MathUtils` for local collectible anchors/projection math. `engine/assetTo3D.ts` provides texture extraction, collectible mesh construction, effect animation, and `GLTFExporter` helpers, but the viewport does not currently call the mesh-building or GLB-export functions. No Three.js `WebGLRenderer` is initialized. |
| `@mediapipe/tasks-vision` (`1.2.3`) | `SceneAnalyzer` dynamically imports the package, loads the EfficientDet-Lite0 ObjectDetector in VIDEO mode, tries GPU then CPU, and produces a stable object-category signature. WASM/model files are fetched from jsDelivr and Google Cloud Storage. Failure logs a warning and uses canvas heuristics. |
| `@tensorflow/tfjs` (`^4.22.0`) | Dynamically imported by `SceneAnalyzer.initSemanticModel()` to call `tf.ready()` as a non-blocking warm-up. No segmentation inference is performed. |
| `@tensorflow-models/deeplab` (`^0.2.1`) | Declared dependency but **not imported or used** in current source. |
| `navigator.mediaDevices.getUserMedia` | `ARViewport.tsx` requests rear/environment video, preferably 720×1280, with no microphone. The stream is attached to a `<video>`; tracks are stopped on cleanup. Camera denial/unavailability switches to an SVG mountain backdrop. |
| Canvas 2D | `SceneAnalyzer` samples a 64×48 video frame for luminance, variance, sky/ground ratios, stair-like horizontal edges, doorway-like vertical edges, and obstruction. `ARViewport` also draws fading touch trails on a transparent canvas with `pointer-events: none`. `assetTo3D.ts` uses canvas to process collectible PNGs. |
| `navigator.geolocation` | `MotionController` watches GPS and updates the player's local x/z offsets for fixes within accuracy threshold; `ARViewport` independently calculates Haversine distance to sites/stations. GPS is also passed to the tea weather view. `getCurrentPosition` is available for recentering but no current UI invokes it. |
| `deviceorientation` | `MotionController` maps `alpha`/`beta` to yaw/pitch. No explicit iOS permission-request UI is present. |
| Pointer Events / Pointer Capture | Stage drag-to-look, puzzle drag/drop, and draggable HUD panels. Panel movement is applied to CSS transforms using refs and requestAnimationFrame rather than React state on every pointer movement. |
| Keyboard Events | WASD/arrow keys move the local player; window listeners are installed by `ARViewport`. |
| `requestAnimationFrame` | Continuous movement/projection loop, local collectible checks, and trail rendering. |
| `matchMedia` | Not used for orientation blocking; the portrait shell remains active at every viewport size. |
| Web Audio API (`AudioContext`) | `ARViewport.tsx` synthesizes a short two-note collection chime when sound effects are enabled. |
| HTML Audio (`Audio`) | `engine/ambientMusic.ts` loads a track URL from the generated music manifest and plays tracks in sequence after the user enables Music in Settings. It sets volume to 0.3 and handles autoplay/play errors. |
| HTML Audio (WAV effects) | `engine/sfxAudio.ts` discovers optional effects through `/assets/sfx/manifest.json`; signup and Missions-tab playback are gated by the Sound Effects setting. |
| Web Speech API | `ReadAloudButton.tsx` uses `speechSynthesis` and `SpeechSynthesisUtterance`; prefers an English voice, with `en-IN` as fallback. Used for tea, riddles, and journal pages. |

There is **no WebXR/WebXR AR session**, MapLibre GL JS, PMTiles package, offline
map, or map tile service in the current source/dependency manifest. The current
spec does not ask for MapLibre; see the prior-conversation caveat above. The
live camera is a background, not a calibrated camera pose or visual SLAM system.

### Weather, auth, persistence, and external services

- **Open-Meteo current weather:** `TeaMoodModal.tsx` fetches
  `https://api.open-meteo.com/v1/forecast` with `temperature_2m,weather_code`
  using browser `fetch` and `AbortController`. It uses current GPS coordinates
  or defaults to approximately `27.041, 88.2663`. Fetch errors leave manual
  weather mood selection available. No API key is used.
- **Supabase (optional):** `services/accountDb.ts` reads
  `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from Vite env. With both
  configured it calls Supabase Auth REST endpoints, `profiles`, `play_history`,
  and `rpc/delete_user_account`; otherwise it uses the local account database.
  No Supabase schema or migrations are included in this repository.
- **Local persistence:** Browser `localStorage` stores accounts, session,
  player state, and settings under the v3 keys in section 4. Player state is
  written when signed in. App startup also deletes three known v1 keys via
  `clearLegacyStorage()`.
- **Password storage caution:** The local fallback stores a client-side
  SHA-256 digest (or base64 fallback) in localStorage. It is a demo/offline
  fallback, not production-grade credential storage. Prefer a server identity
  provider for production.
- **Model downloads:** MediaPipe WASM and the object detector model are loaded
  from external CDN/GCS URLs; camera inference requires network access on first
  load. Heuristic analysis is the fallback.
- No other map, database, analytics, telemetry, or weather provider is wired.

### Vision model status

`SceneAnalyzer.initObjectDetector()` loads EfficientDet-Lite0 and samples
object categories no more often than every 1.5 seconds. `initSemanticModel()`
only warms TensorFlow.js; DeepLab is not instantiated and its declared package
is currently unused. For an offline/production deployment, model hosting,
licensing, download size, CSP, and fallback behavior need explicit review.

## 3. Directory & File Map

### Root

| Path | Responsibility |
| --- | --- |
| `SPEC.md` | Product requirements and target acceptance criteria; some requirements (for example simulated-location controls and strict stable-scene spawn gating) are ahead of implementation. |
| `HANDOFF.md` | This current-state map and continuation guide. |
| `package.json`, `package-lock.json` | Scripts and exact dependency graph. |
| `vite.config.ts` | React, HTTPS dev server, and music-manifest plugins; host all interfaces, port 5173. |
| `vite.music-manifest.ts` | Scans `public/assets/music/` plus the supplied `game-bgm` in SFX; serves no-store dev manifests and emits production manifests. |
| `tsconfig.json` | Strict TypeScript, ES2020/DOM, bundler module resolution, no emit. |
| `tailwind.config.js`, `postcss.config.js` | Tailwind theme/content and PostCSS plugins. |
| `index.html` | Browser viewport metadata, title, root element, Vite entry. |
| `.gitignore` | Ignores `node_modules/`, `dist/`, and `.env*`. |

### `src/`

| Path | Responsibility |
| --- | --- |
| `main.tsx` | React root, StrictMode, imports global CSS. |
| `App.tsx` | Authentication/title flow, player/settings state, persistence, reward handling, spawning orchestration, mission/account/settings/scanner modal routing, portrait viewport. |
| `index.css` | Tailwind layers, app-wide screen behavior, glass surface, collectible burst, tea reveal animation. |
| `types/game.ts` | Domain types: player, puzzles, collectibles, local scene zones, sites/stations, history, and leaderboards. Collectibles currently use local `{x,y,z}` anchors. |
| `services/accountDb.ts` | Supabase REST adapter and local account/session fallback; v3 key constants, signup/login/sync/logout/delete. |
| `hooks/useDraggablePanel.ts` | Pointer-captured, bounded, requestAnimationFrame-coalesced panel transforms. |
| `data/darjeelingSites.ts` | Ten site records, three DHR station records, eight journal sites, five-page journal documents, GPS coordinates/radii, fallback SVG cards. |
| `data/vintagePuzzles.ts` | Nine puzzle definitions and eager image glob; supports canonical `vintage-01`…`vintage-09` and current legacy `vintage1`…`vintage9`, with generated SVG fallbacks. |
| `engine/motionController.ts` | Local yaw/pitch and x/z movement; GPS watch/delta, device orientation, Step Forward, and simulator/recenter methods. |
| `engine/spatialSpawner.ts` | Reward kind selection, balanced columns, local anchor placement, stair/doorway adaptation, active/spawn-rate caps. |
| `engine/sceneAnalyzer.ts` | Canvas heuristics, MediaPipe object detector initialization/signature, optional TFJS warm-up, disposal/fallback handling. |
| `engine/assetTo3D.ts` | Raw PNG path table, corner flood-fill background transparency, Three.js collectible mesh/effect and GLB export helpers. Only `RAW_ASSET_PATHS` is used by the current viewport. |
| `engine/ambientMusic.ts` | Loads generated music manifest and controls the HTML audio player. |
| `engine/sfxAudio.ts` | Loads matching WAV assets from the SFX manifest and plays only account-creation and Missions tab effects. |

### `src/components/`

| File | Responsibility |
| --- | --- |
| `ARViewport.tsx` | Camera/map view swap, three-column Camera Scan rendering, movement/projection loop, tap-to-claim badges, reward bursts, collection chime, GPS scanner proximity, pointer trail. |
| `AuthGateModal.tsx` | First-step signup/login form. |
| `HUDTopBar.tsx` | Account button, active boost timer, Settings button. |
| `HUDDock.tsx` | Left draggable/collapsible Missions panel with Tea/Puzzle/Scroll tabs; it is not a bottom dock. |
| `ProgressPanel.tsx` | Right draggable/collapsible Your Progress card; contains Coins, EXP, explored sites, jigsaw and journal counts. |
| `SettingsModal.tsx` | Music/SFX/camera-feed switches and confirmed account deletion. |
| `LeaderboardModal.tsx` | Account profile rename/logout/delete and a local mock leaderboard. |
| `TeaMoodModal.tsx` | Open-Meteo tea recommendation, manual weather mood selection, six tea cards, local image lookup, speech button. |
| `BlindPuzzleModal.tsx` | 3×3 image-backed jigsaw board, canvas-normalized 4:3 crop, tray, drag/tap placement, swapping and returns. |
| `ScrollJournalModal.tsx` | Site photocards, page navigation, locked-page unlocks, five-page archive reader, image lookup, speech. |
| `ScannerModal.tsx` | GPS verified site/station history and scan reward confirmation. |
| `RiddleCubeModal.tsx` | Multiple-choice site riddle and reward callback. |
| `ReadAloudButton.tsx` | Browser speech synthesis toggle. |

### Assets

| Path | Current contents / use |
| --- | --- |
| `public/assets/raw/` | `coin.png`, `exp.png`, `mystery-box.png`, `puzzle.png`, `rush.png`, `scroll.png`; `assetTo3D.ts` maps coin/exp/boost/cube/puzzle/scroll to these root-relative URLs. |
| `public/assets/music/` | `.gitkeep` only; user-added tracks are supported in AAC, FLAC, M4A, MP3, MPEG, OGG, WAV, and WebM formats. The default `game-bgm.mpeg` currently lives in SFX and is exposed as music. |
| `src/assets/puzzles/` | `.gitkeep` plus `vintage1.jpeg`…`vintage9.jpeg`. |
| `src/assets/tea/` | `.gitkeep` plus `img1.png`…`img4.png`. |
| `src/assets/journal/` | `.gitkeep`; site subfolders `batasia-loop/`, `botanical-garden/`, `ghoom-monastery/`, `happy-valley/`, `mall/`, `padma-zoo/`, `tiger-hill/`, `toy-train/`; each has `.gitkeep` and `imgN.jpeg` files. |
| `src/assets/photocards/` | `.gitkeep` plus `toy-train.png`, `tiger-hill.png`, `padma-zoo.png`, `mall.png`, `happy-valley.png`, `ghoom&monastery.png`, `botanical-garden.png`, `batasia-loop.png`. HMI and Peace Pagoda have no matching photocard yet. |

## 4. Asset Conventions & Data Flows

### Asset discovery and names

- **Collectibles:** Keep the six public assets at
  `public/assets/raw/<name>.png` using exactly the names in the table above.
  `assetTo3D.ts` maps `boost` → `rush.png`, `cube` → `mystery-box.png`, and
  the remaining kinds to their same-named artwork. The 3D helper uses a
  corner-connected color flood-fill and alpha feathering to reduce white
  backgrounds; active viewport badges load the PNG directly and show a
  text fallback on image error.
- **Puzzle art:** `data/vintagePuzzles.ts` uses eager
  `import.meta.glob('../assets/puzzles/*.{png,jpg,jpeg,webp}')`. It resolves
  both `vintage-01`…`vintage-09` and legacy `vintage1`…`vintage9` basenames
  (case-folded basename comparison), then generates SVG if no file matches.
  `BlindPuzzleModal` normalizes each source into a centered 1200×900 canvas
  crop and slices with 300% background sizing. Current files use the legacy
  `vintage1.jpeg`…`vintage9.jpeg` names.
- **Tea cards:** `TeaMoodModal.tsx` eagerly globs lower- and uppercase PNG,
  JPG, JPEG, and WebP extensions; it lowercases and strips punctuation from
  basenames. Desired slugs are `first-flush`, `second-flush`, `monsoon-flush`,
  `autumn-flush`, `white-silver-needle`, and `oolong`. Legacy aliases map these
  to `img1`…`img4`; current source has only four tea images, so silver needle
  reuses `img1` and Oolong reuses `img4`. Add six correctly named matching
  images to avoid these aliases.
- **Journal / photocards:** `ScrollJournalModal.tsx` eagerly globs lowercase
  `png,jpg,jpeg,webp` image extensions under `assets/photocards/` and
  `assets/journal/**/*`. Site covers match filename keywords; journal art is
  grouped by site directory and selected by page order. A page-one extra image
  is looked up by `<site-slug>-extra`; none is present in the current tree.
  Missing covers render a generated color placeholder.
- **Music:** Add properly licensed files to `public/assets/music/`. The Vite
  plugin produces `/assets/music/manifest.json`; Settings reads it and turns
  Music on only if the list is nonempty. The plugin supports `.aac`, `.flac`,
  `.m4a`, `.mp3`, `.mpeg`, `.ogg`, `.wav`, `.webm` case-insensitively, ignores
  `.gitkeep`, and URL-encodes filenames. It also exposes `game-bgm.mp3` or
  `game-bgm.mpeg` from `public/assets/sfx/` as a background track. Music is not
  fetched from a third-party music service.
- **Sound effects:** Put WAV files in `public/assets/sfx/`. The same Vite plugin
  emits `/assets/sfx/manifest.json`; matching account-creation and tab-click
  names are loaded if present and omitted otherwise. `game-notification.wav`
  maps to account creation, and `sound-effect1.wav` maps to Missions tab clicks.

Vite's `import.meta.glob` is evaluated at build time. Add mission art to the
source asset directories and rebuild; use exact supported extensions. The
music plugin scans the public audio directories at dev/build time.

### Player state and progression

`PlayerState` is defined in `src/types/game.ts`. It includes display name and
avatar color, EXP, Coins, boost timer, unlocked journal pages by site, scanned
locations, solved riddles, nine puzzle progress records, active puzzle,
bounded play history, and redeemed collectible IDs.

Current localStorage keys (all prefixed `darjeeling_ar_v3_`):

- `darjeeling_ar_v3_accounts`
- `darjeeling_ar_v3_session`
- `darjeeling_ar_v3_player`
- `darjeeling_ar_v3_settings`

`App.tsx` creates new players at 0 Coins/EXP with empty unlocks/history and all
nine puzzles initialized. Local login loads its stored account's `playerState`;
the player is also stored under the standalone player key while authenticated.
`clearLegacyStorage()` removes the known v1 player/accounts/session keys at app
module startup. Do not copy/migrate v1 progress into v3 without an explicit
product decision.

### Claim-to-mission flow

1. `SpatialSpawner` chooses a kind (`coin`, `exp`, `boost`, `puzzle`, `cube`,
   `scroll`), assigns one of three columns and a local anchor, and attaches
   optional site/puzzle metadata.
2. `ARViewport` tracks each spawned anchor in a `THREE.Vector3` and projects it
   relative to local player position/yaw. Collectibles appear only on Camera
   Scan and the badge is tap-to-claim at any projected distance.
3. On redemption, the viewport triggers the burst and optional Web Audio chime,
   then calls `App.handleCollect`. App rejects already-redeemed IDs, records the
   ID, updates Coins/EXP/boost/puzzle/journal state, appends play history, and
   persists through local storage/Supabase sync.
4. A puzzle collectible awards one missing piece from the first incomplete
   puzzle. `BlindPuzzleModal` places collected pieces on a 3×3 board. Correct
   completion awards 150 EXP and 50 Coins.
5. A scroll collectible unlocks a random locked page for its assigned journal
   site and grants 45 EXP/15 Coins before any boost multiplier. Manual page
   unlock costs 25 Coins or 50 EXP.
6. A cube opens a site riddle. Scanner rewards are +75 EXP/+40 Coins initially
   and +25 EXP/+15 Coins for rescans. Other collectible base rewards are
   encoded in `App.tsx` and `ARViewport.tsx`; keep those duplicated constants
   synchronized if editing reward values.

The site source currently defines ten destinations and three gateway stations.
The journal sub-list is eight destinations × five pages = 40 total pages.

## 5. Immediate Next Steps & Agent Rules

### Prioritized follow-up

1. **Map limitations.** The dark map is a location-aware schematic using the
   site's and stations' coordinates, not a road-accurate or tiled map. No
   MapLibre/OpenFreeMap/PMTiles dependency or map tile service is used.
2. **Tighten spawn gating.** The spec requires meaningful movement plus a
   stable, changed view/scene. Current logic can pass both internal checks
   using the same movement/heading/pitch threshold. Make the two conditions
   independently meaningful and verify camera jitter does not cause repeated
   spawning.
3. **Verify the tap-only claiming contract.** Test taps while Camera Scan is
   main, ensure no collectibles render in either map view, and verify walking,
   Step Forward, and GPS movement never claim without a tap. Each
   `redeemedCollectibleIds` entry must be recorded exactly once.
4. **Complete mission art conventions.** Add/normalize the six tea image
   slugs, provide page-one `<site-slug>-extra` journal art if required, and
   fill missing HMI/Peace Pagoda photocards if those sites should be in the
   journal. Confirm JPEG case/extension handling in all globs.
5. **Review persistence/auth edge cases before production.** Supabase login
   currently does not fetch the stored `profiles.player_state`; the local
   fallback is not secure authentication. Account deletion clears local
   player/account/session data but leaves the v3 settings key; Supabase
   responses are not consistently checked. Decide and implement the desired
   behavior, and ensure failures are surfaced.
6. **Decide PWA and leaderboard scope.** No manifest/service worker/offline
   support exists, and the Rankings panel uses hard-coded mock explorers rather
   than a live leaderboard.
7. **Test and tune performance/accessibility.** Add focused automated tests for
   world-anchor stability, movement/path claiming, puzzle inventory integrity,
   and account deletion when the related behavior is changed. Consider
   code-splitting the TensorFlow/vision bundle; current production build warns
   about a roughly 1.9 MB minified chunk. Test camera/sensor permissions on
   mobile HTTPS and ensure panels remain usable at narrow portrait sizes.

### Rules for the next agent

- Read `HANDOFF.md` and `SPEC.md` before editing, then inspect the current
  source at the call sites you will change. This handoff is a snapshot, not
  authority over a newer checkout.
- Treat the current source and manifest as evidence of what is implemented;
  treat `SPEC.md` as the target where it is explicit. Resolve contradictions
  openly rather than claiming the target already exists.
- Keep changes surgical, preserve the v3 namespace and existing player data,
  do not migrate or delete saved data without explicit scope, and do not add
  unlicensed assets or secrets.
- Use existing scripts first: `npm run build` is the available type-check and
  production-bundle validation. There is no configured test/lint script.
- For camera, geolocation, and orientation testing, use an HTTPS origin and
  explicitly test denial/unavailable paths as well as success.
- Keep model/API failures graceful, but surface user-actionable auth, deletion,
  audio, and network errors. Do not turn failed operations into apparent
  success.
- The `.env*` files are ignored. Configure optional Supabase variables locally
  or in the chosen host's secure environment; never commit credentials.
