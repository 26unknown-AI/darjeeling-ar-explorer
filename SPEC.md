# Project Specification: Darjeeling AR Explorer (`darjeeling-ar-explorer`)

## 1. Project Overview & Tech Stack
Build a mobile-first and desktop-responsive WebAR exploration game themed around **Darjeeling, West Bengal**. The game works in any real-world location (college campus, Sukna demo routes, or Darjeeling itself), using live camera vision, GPS/motion modes, and organic spatial placement while delivering Darjeeling riddles, heritage scrolls, and a blind jigsaw puzzle.

- **Framework:** React 18 + TypeScript + Vite
- **3D & WebAR Engine:** Three.js + `GLTFExporter` for `.glb` mesh generation/export
- **Scene Semantics & Vision:** `@tensorflow/tfjs` + `@tensorflow-models/deeplab` (with fast canvas fallback) + HTML5 Canvas luminance/variance obstruction detector
- **Styling & Responsive HUD:** Tailwind CSS (supports both **Mobile Portrait** and **Laptop/Desktop Landscape** orientations dynamically)
- **HTTPS Dev Tunneling:** `@vitejs/plugin-basic-ssl` in `vite.config.ts` so mobile browsers allow camera (`getUserMedia`) and GPS (`navigator.geolocation`) over HTTPS.
- **State Persistence:** `localStorage` for player profile, EXP, coins, active boost timer, unlocked scrolls, blind puzzle placement state, and local + mock leaderboard rankings.

---

## 2. Folder Structure & Raw Collectible Pipeline
```text
darjeeling-ar-explorer/
├── public/
│   └── assets/
│       └── raw/
│           ├── boost.jpeg
│           ├── coin.jpeg
│           ├── cube.jpeg
│           ├── exp.jpeg
│           ├── puzzle-piece.jpeg
│           └── scroll.jpeg
├── src/
│   ├── components/
│   │   ├── ARViewport.tsx          # Live camera feed + Three.js WebGL overlay + obstruction banner
│   │   ├── HUDTopBar.tsx           # Account/Leaderboard (top-left), Travel Mode (top-center), EXP/Coins (top-right)
│   │   ├── HUDDock.tsx             # Puzzle Vault icon + Scroll Journal icon (bottom)
│   │   ├── BlindPuzzleModal.tsx    # 3x3 blind jigsaw board (no translucent ghost) + snap-validation feedback
│   │   ├── RiddleCubeModal.tsx     # 1-2 sentence Darjeeling riddle popup with reference image
│   │   ├── ScrollJournalModal.tsx  # Darjeeling map/list + collected tourist site history cards
│   │   └── LeaderboardModal.tsx    # Player profile & ranked explorer leaderboard
│   ├── data/
│   │   └── darjeelingSites.ts      # 10 verified Darjeeling tourist sites, history, riddles & visual fallbacks
│   ├── engine/
│   │   ├── assetTo3D.ts            # Transparent background extractor + 3D mesh & .glb builder
│   │   ├── sceneAnalyzer.ts        # Sky/Road/Obstruction classification + Dark/Void detection
│   │   ├── spatialSpawner.ts       # Non-uniform Poisson-Disc + Golden-Angle + 10-min rate/quota spawner
│   │   └── motionController.ts     # Walking GPS mode vs. Moving Train / Seated Phone mode + orientation sync
│   └── App.tsx
└── SPEC.md