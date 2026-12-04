# Ghoom & beyond: Darjeeling AR

## 1. Product and precedence

This document is the authoritative product specification for the Darjeeling AR
exploration game. Where older notes or implementation details conflict with
this document, the requirements here take precedence. These are target product
requirements, not a claim that every current component already conforms.

The experience is a portrait-only WebAR game set around Darjeeling, West
Bengal. Players create or log into an explorer account, enter a scenic hub,
then explore local surroundings to collect items, discover landmarks, solve
riddles, restore archival puzzles, and unlock journal pages.

### Decisions that supersede older specifications

- Gameplay and the hub use a centered portrait stage on phones, laptops, and
  desktops. Wide viewports frame the stage against a dark background; the game
  remains directly playable without an orientation-blocking prompt.
- Authentication is the first step for users without an active session. The
  translucent tap-to-start title screen follows authentication and precedes
  the hub.
- The main hub uses dark translucent glass controls over Darjeeling scenery or
  the live AR camera view. Cream-colored cards may remain inside content
  dialogs, but are not the main HUD treatment.
- Navigation belongs in a slideable left rail/panel; progress belongs in a
  slideable right panel. There is no bottom button bar.
- Collectible artwork uses the standardized PNG assets below, not the former
  JPEG filenames.
- Placement metadata is limited to **Table**, **Road**, and **Stair**.

## 2. Account entry and player data

1. A new or signed-out player first sees Account Creation / Login. Account
   creation is the default choice, with login available on the same screen.
2. After successful authentication, show a full-screen translucent title card
   reading **“Ghoom & beyond: Darjeeling AR”**. Tapping anywhere on it smoothly
   transitions into the portrait hub.
3. A returning player with a valid saved session may skip the account form but
   still sees the title card before entering the hub.
4. Start new progress at **0 Coins and 0 EXP**, with no scans, unlocked pages,
   puzzle pieces, completed puzzles, or play history carried forward from an
   older storage version.
5. Use the fresh `darjeeling_ar_v3_*` storage namespace for player data,
   accounts, sessions, and settings. Do not silently migrate old player
   progress into v3.
6. Account controls provide profile management, logout, and a confirmed
   Delete Account action that clears the account and its saved game data.

## 3. Portrait hub, HUD, and panels

### Visual direction

- Use an immersive Darjeeling mountain/hub scene as the portrait backdrop.
  The AR view may use the live rear-camera feed; when the camera is unavailable,
  provide a scenic Darjeeling fallback rather than a blank or broken view.
- Main HUD elements are dark, translucent glass pills and cards with readable
  contrast, restrained borders, blur, and subtle transitions.
- Keep the scene visible. Avoid large opaque panels over the play area.

### Fixed HUD anchors

- **Top-left:** Account entry point.
- **Top-right:** Coins counter with `coin.png`, diamond-shaped EXP counter with
  `exp.png`, and Settings.
- **Left:** A compact navigation rail that can slide open and collapse.
- **Right:** A `Your Progress` card that can slide open and collapse.
- **Bottom:** No persistent button bar or duplicate mission dock.

### Draggable and slideable panels

- Both side panels can be opened/collapsed with clear controls and repositioned
  by dragging their handles. Account and Settings cards are draggable from
  their title-bar handles. Use pointer capture, bounded `translate3d` movement,
  and direct transform updates so dragging does not trigger a render per
  pointer event or compete with the camera gesture.
- In the narrow portrait shell, opening one side panel tucks the other and
  keeps a clear gap between them. Drag bounds follow the shell and the other
  panel so neither panel can overlap or leave the play frame.
- Panel dragging must not initiate camera look or player movement.
- The right panel is dedicated to **Your Progress**: Coins, EXP, places scanned
  or explored, puzzle completion, and journal-page progress.
- The left navigation contains the **Missions** section. Its sub-tabs are
  **Tea**, **Puzzle**, and **Scroll**. Keep game navigation in this rail rather
  than adding a bottom bar.
- Put profile, account, and game-preference controls inside Account / Settings
  panels so they do not clutter the hub.

### Account and Settings

- Settings includes **Music On/Off**, sound effects, and standard gameplay
  preferences such as camera-feed visibility. The Sound Effects toggle governs
  all game sounds.
- Include a confirmed **Delete Account** action in Settings; account
  management may also be available from Account.
- Keep Account and Settings usable inside the portrait stage at every viewport
  size.

### Portrait-only layout

- Keep the AR stage portrait-shaped at every viewport size, including a
  centered frame up to 430px wide on laptops and desktops.
- Never stretch or rearrange the stage into landscape, and do not block
  gameplay with an orientation prompt on wide viewports.
- Keep camera-fallback status compact and dismissible, and place scan/movement
  actions together above the shell's bottom safe area.

## 4. AR movement, placement, and claiming

- Camera Scan is the default full-screen view inside the portrait shell. Show a
  dark, location-aware map as a compact picture-in-picture preview; tapping the
  preview or its swap control smoothly exchanges which view is full-screen.
  Keep the PiP clear of the HUD, side panels, and bottom controls.
- The Camera Scan view combines the live camera feed, three-column collectible
  playfield, and location/movement controls. The map may show location and
  landmark markers, but never collectible items or collectible pins. Support
  device orientation and GPS where available, plus desktop keyboard and
  drag-look controls.
- Divide the portrait playfield into **Column 0**, **Column 1**, and
  **Column 2**. Keep at most four active collectibles on screen, balanced
  across the columns with no more than two in any one column.
- Render every collectible at its assigned column's horizontal center, with
  enough padding to keep its badge inside the column and above bottom controls.
- Collectibles remain fixed at their world coordinates. Reproject them from the
  current player position and camera heading; never animate them independently
  or despawn them for being missed. They remain available until tapped in the
  Camera Scan view.
- Claim collectibles only on an explicit tap of their Camera Scan badge.
  Walking, stepping, and entering any distance threshold must never auto-claim
  an item. Trigger its reward burst and persist its collectible ID in redeemed
  progress and play history.
- Spawn no more than four active items, balanced across the columns, only after
  meaningful player movement and a stable, changed view or scene. Use gyroscope
  deadbands and stable scene/object signatures to ignore camera shake. Keep a
  cooldown between spawns and pause spawning when the player and view remain in
  the same area.
- Draw a short, fading pointer/touch trail while the player taps or drags across
  the stage. Its canvas must use `pointer-events: none` so it never blocks UI or
  collectible input.
- Analyze camera frames using lightweight scene heuristics and the
  MediaPipe Tasks Vision EfficientDet-Lite0 object detector in video mode.
  Fall back to the heuristics if the WASM runtime or model weights cannot be
  loaded.
- Every collectible receives one placement zone:
  - **Table:** indoor/table-like placement.
  - **Road:** outdoor ground or road placement.
  - **Stair:** placement aligned with detected steps.
- Keep placement metadata and player-facing labels consistent with those three
  names. Doorway or floor analysis may inform placement, but must not introduce
  additional collectible zones.
- Once spawned, a collectible remains fixed at its world coordinate. Walking,
  camera rotation, GPS updates, and **Step Forward (+2m)** move the player or
  camera only; they must never translate collectibles or make them drift away.
- Re-centering or changing coordinate origins must preserve the collectible's
  world anchor and its correct relationship to the player.
- Keep projection stable across movement so a two-meter step cannot make an
  anchor drift. Movement changes visibility and spawn state only; it never
  claims an item without a tap.
- On claim, play the scale/pop burst, show the reward, and update the
  appropriate Coins, diamond EXP, or jigsaw-piece inventory.

## 5. Collectible artwork and audio assets

### PNG collectible set

Use the following image files under `public/assets/raw/` for all collectible
graphics:

| Collectible | Asset |
| --- | --- |
| Coin | `coin.png` |
| EXP diamond | `exp.png` |
| Mystery box / cube | `mystery-box.png` |
| Puzzle piece | `puzzle.png` |
| Rush / boost | `rush.png` |
| Scroll | `scroll.png` |

Preserve the PNG alpha channel. If an input image has a white background,
remove or soften that background during asset preparation/extraction so it
does not render as a harsh white square. Frame each collectible tightly,
preserve its aspect ratio, and blend it into the camera/scene with transparent
materials and a subtle glow or shadow rather than an opaque white tile.

### Music

- Reserve `public/assets/music/` for user-uploaded or otherwise properly
  licensed audio tracks.
- Discover supported audio formats case-insensitively, including MP3 and MPEG.
  The supplied `game-bgm` MP3/MPEG is the default loop even if it is placed in
  `public/assets/sfx/`; additional tracks can be added to `public/assets/music/`.
- Settings' Music On/Off control governs playback. Audio playback must respect
  browser gesture/autoplay restrictions and must not require a third-party
  download.
- The game remains playable when the folder contains no tracks.

### Sound effects

- Discover `.wav` files in `public/assets/sfx/`; keep the folder present with a
  `.gitkeep` when no sounds have been supplied. Missing event files are a safe
  no-op and must not block gameplay.
- `account-creation.wav` (also accept `account-created.wav`,
  `create-account.wav`, `new-account.wav`, `signup.wav`, or `register.wav`)
  and `game-notification.wav` play only after successful new-account creation,
  never on login.
- `tab-click.wav` (also accept `mission-tab-click.wav`,
  `missions-tab-click.wav`, `click-tab.wav`, or `sound-effect1.wav`) plays only
  when Tea, Puzzle, or Scroll is selected in Missions. Do not play these WAV
  effects for generic buttons or taps elsewhere.
- The Settings **Sound Effects** toggle governs these WAV effects and the
  existing collectible chime.

## 6. Missions and Darjeeling content

The Missions section exposes these sub-tabs:

- **Tea:** Weather-aware Darjeeling tea guide and recommendation.
- Keep the weather summary and personalized tea recommendation stacked within
  the narrow portrait shell, including when a wide desktop viewport surrounds
  the 430px game frame.
- **Puzzle:** Nine vintage 3×3 archival jigsaws. Claiming a `puzzle.png`
  collectible grants one still-uncollected piece from an incomplete puzzle.
  Collected pieces are saved in the player's inventory; Missions → Puzzle
  provides the 3×3 board and an Unplaced Pieces tray for placement, swaps,
  returning pieces, reset, and completion rewards. Normalize mixed source
  image dimensions to a consistent 4:3 board crop before slicing into 3×3
  tiles. Support pointer drag-and-drop on touch and mouse, with tap-to-select
  and tap-to-place as a fallback.
- **Scroll:** Archival site journal with unlockable pages and Coins/EXP unlock
  options.

### Mission image assets

- Puzzle art is discovered from `src/assets/puzzles/` by basename:
  `vintage-01` through `vintage-09`. Tea and journal art use matching
  basenames in `src/assets/tea/` and `src/assets/journal/`.
- All three mission asset loaders accept `.jpeg`, `.jpg`, `.png`, and `.webp`
  extensions case-insensitively and normalize filename slugs without regard
  to case or separators. The tea filenames are `first-flush`, `second-flush`,
  `monsoon-flush`, `autumn-flush`, `white-silver-needle`, and `oolong`; the
  current numbered tea photocards `img1`–`img4` are compatibility aliases.
  Journal extras use `<site-slug>-extra` and appear in that site's journal.
- Keep the three asset folders in the repository even before artwork is
  supplied. Puzzle art retains its built-in archival illustration fallback
  until a matching image is available.
- The nine puzzles contain 81 total unique pieces. `Your Progress` reports
  collected pieces out of 81 and completed puzzles out of 9.

The current site data in `src/data/darjeelingSites.ts` defines ten Darjeeling
destinations:

1. Ghoom Railway Station & Yiga Choeling Monastery
2. Padmaja Naidu Himalayan Zoological Park
3. Lloyd Botanical Garden
4. Chowrasta & The Mall
5. Darjeeling Himalayan Railway (DHR Toy Train)
6. Batasia Loop & War Memorial
7. Tiger Hill Sunrise Point
8. Happy Valley Tea Estate
9. Himalayan Mountaineering Institute (HMI)
10. Japanese Peace Pagoda

The same source defines three DHR gateway locations: Sukna Station, Tindharia
Station & Workshop, and Kurseong Station. GPS scanning uses the configured site
and station coordinates and their individual proximity radii.

## 7. Implementation boundaries and source of truth

- **UI:** React 18, TypeScript, Vite, and Tailwind CSS.
- **AR and motion:** Rear-camera `getUserMedia`, GPS and device-orientation
  inputs, keyboard/drag controls, camera-relative collectible projection and
  tap claiming, and three-column portrait rendering.
- **Scene analysis:** MediaPipe Tasks Vision EfficientDet-Lite0 object
  detection in video mode plus canvas-based luminance, obstruction, stair, and
  doorway heuristics. The game must continue if model weights or camera
  analysis are unavailable.
- **Spatial spawning:** `src/engine/spatialSpawner.ts` caps active collectibles
  at four and distributes them across three columns. Spawn requests are paced
  by meaningful movement and camera/scene changes. World positions remain
  fixed and are projected into the Camera Scan view. Mystery Cube/riddle boxes
  use a 6% spawn weight (about 6–7% when puzzle rewards are exhausted); boosts
  increase Scroll weight without making cubes common.
- **Player data:** `PlayerState` in `src/types/game.ts`, persisted through the
  v3 account/player keys in `src/services/accountDb.ts`.
- **Content:** `src/data/darjeelingSites.ts` is the source of truth for site,
  journal, and DHR gateway content.
- **Main hub structure:** `src/App.tsx`, `src/components/ARViewport.tsx`,
  `src/components/HUDTopBar.tsx`, `src/components/HUDDock.tsx`, and the side
  panel components. `HUDDock` content belongs in the Missions side panel; it
  must not be presented as a bottom button bar.

## 8. Acceptance criteria

- A new visitor must create an account or log in before entering the hub.
- The authenticated player sees the exact game name on a translucent,
  tap-to-start title screen before the hub.
- The portrait stage remains portrait-shaped across mobile, laptop, and
  desktop. Wide viewports show the stage centered against a dark background,
  with no orientation-blocking prompt.
- The portrait hub has a left navigation rail, a draggable/collapsible
  `Your Progress` panel on the right, Account top-left, and Coins, diamond EXP,
  and Settings top-right. No bottom button bar is present.
- Camera Scan starts full-screen with a dark map PiP; tapping the PiP or swap
  control smoothly exchanges their full-screen and mini-view positions.
- Tea, Puzzle, and Scroll are available as sub-tabs under Missions.
- Each AR puzzle collectible grants a unique missing piece for an incomplete
  vintage puzzle, and player data persists collected/unplaced pieces.
- Missions → Puzzle displays image-backed 3×3 boards and an Unplaced Pieces
  tray. Progress shows unique pieces collected out of 81 and puzzles completed
  out of 9.
- Mixed-dimension puzzle art is displayed without distortion or tile seams;
  pieces support touch/mouse drag placement and board swaps, plus tap fallback.
- Mission artwork is discovered from the specified folders with `.jpeg`,
  `.jpg`, `.png`, and `.webp` support; matching tea, journal, and puzzle assets
  appear in their respective experiences.
- Settings supports Music On/Off and confirmed account deletion.
- Sound Effects controls playback; account-creation and mission-tab WAV sounds
  play only for their specified events, and missing WAVs do not disrupt play.
- All six collectible references resolve to the PNG assets listed above, with
  no harsh white image squares.
- The AR playfield shows Columns 0, 1, and 2, with no more than four active
  collectibles and no more than two assigned to any column. Each badge is
  centered with horizontal padding and stays clear of bottom controls.
- Collectibles render only on Camera Scan, stay fixed in world coordinates, and
  are claimed only by tapping their badges; walking into range never claims one.
  Taps show a reward burst and persist redeemed history.
- Mystery Cube/riddle boxes remain rare at roughly 6% of spawn weight, including
  while a Scroll Boost is active.
- New collectibles spawn gradually only after meaningful movement and stable
  view/scene changes; minor camera shake does not cause drift or spawning. The
  MediaPipe detector falls back to heuristics when its WASM/model is unavailable.
- Pointer/touch input draws a fading trail across the AR stage without
  intercepting panel, modal, or collectible interaction.
- Table, Road, and Stair remain the only placement labels. World positions are
  used for distance labels and camera-relative collectible projection; GPS
  proximity applies only to site/station scanning.
- Missing camera, GPS, or optional music assets do not prevent the core game
  from loading and being played.
