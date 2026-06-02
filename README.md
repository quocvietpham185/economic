# Viet Market Arena

Interactive Vietnamese market simulation built with React, TypeScript, Vite, Zustand, Recharts, Framer Motion, and Tailwind CSS.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Docker

Build and run the production Nginx container:

```bash
docker compose up --build
```

Open `http://localhost:8080`.

Manual Docker commands:

```bash
docker build -t marketarena:latest .
docker run --rm -p 8080:80 marketarena:latest
```

## Notes

- The current MVP uses a lightweight hologram/icon mentor instead of a raster character image. This keeps load time low and matches the dashboard style.
- Prototype v3 files that are not wired into the current app are kept in the repo, but the production TypeScript build compiles from `src/main.tsx` and its real dependency graph.

## Three.js Scene System

The 3D layer is under `src/three/`:

- `WorldStateStore.ts`: scene state, active game, macro conditions, characters, events.
- `SceneConfig.ts`: add new scenes through `SCENE_CONFIGS`.
- `AssetRegistry.ts`: loads `/assets/models/[name].glb` when present and falls back to Three.js primitives when missing.
- `CharacterManager.ts`: spawns and animates mentor, market bot, and NPCs.
- `EnvironmentManager.ts`: builds market, HOSE trading floor, office, parliament, and arena environments.
- `SceneOrchestrator.ts`: subscribes to scene state and coordinates all managers.
- `GameCanvas.tsx`: React canvas wrapper.
- `useSceneController.ts`: game logic API for switching scenes, triggering crisis/victory, weather, time, market data, mentor states, and NPC crowds.

Optional model and texture drop-in paths:

```text
public/assets/models/[name].glb
public/assets/textures/[name].jpg
```

## Runtime Systems

The app now has a central runtime layer under `src/runtime/`:

- `EventBus.ts`: one event source for game, scene, AI mentor, audio, analytics, notifications, and replay.
- `TimeEngine.ts`: unified game clock with game-time scheduling and automatic time-of-day updates.
- `NotificationBus.ts`: global toast pipeline.
- `AudioEngine.ts`: Web Audio background modes and SFX for scene phases, trades, mentor cues, crisis, and victory.
- `ReplayStore.ts`: localStorage-backed snapshots for important decisions and teaching moments.
- `AnalyticsEngine.ts`: tracks player behavior and emits adaptive mentor signals.
- `PerformanceMonitor.ts`: FPS sampling, render frame cap, and adaptive Three.js pixel ratio quality.
- `bootstrapRuntime.ts`: starts all runtime services once from `App.tsx`.
