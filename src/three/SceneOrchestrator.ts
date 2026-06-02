import * as THREE from 'three';
import { AssetRegistry } from './AssetRegistry';
import { CharacterManager } from './CharacterManager';
import { EnvironmentManager } from './EnvironmentManager';
import { SCENE_CONFIGS, resolveSceneConfig } from './SceneConfig';
import { useWorldState, type SceneGame } from './WorldStateStore';
import { EventBus } from '../runtime/EventBus';
import { PerformanceMonitor } from '../runtime/PerformanceMonitor';

export class SceneOrchestrator {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);
  private clock = new THREE.Clock();
  private animFrameId = 0;
  private isDisposed = false;
  private isTransitioning = false;
  private envManager = new EnvironmentManager(this.scene);
  private charManager = new CharacterManager(this.scene);
  private unsubscribers: Array<() => void> = [];
  private performanceMonitor = new PerformanceMonitor();
  private lastRenderedAt = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;

    this.resize();
    this.startAnimationLoop();
    this.subscribeToWorldState();
    void this.loadInitialScene();
  }

  private subscribeToWorldState() {
    const store = useWorldState;

    this.unsubscribers.push(
      store.subscribe(
        (state) => state.activeGame,
        (newGame, prevGame) => {
          if (newGame !== prevGame) void this.switchScene(newGame);
        },
      ),
    );

    this.unsubscribers.push(
      store.subscribe(
        (state) => state.macro,
        () => {
          if (this.isDisposed) return;
          const resolved = resolveSceneConfig(this.getCurrentConfig(), useWorldState.getState());
          this.envManager.transitionLighting(resolved, 800);
        },
      ),
    );

    this.unsubscribers.push(
      store.subscribe(
        (state) => state.gamePhase,
        (newPhase, prevPhase) => {
          if (newPhase !== prevPhase) void this.onGamePhaseChange(newPhase);
        },
      ),
    );

    this.unsubscribers.push(
      store.subscribe(
        (state) => state.activeEvents,
        () => this.onEventsChange(),
      ),
    );

    this.unsubscribers.push(
      store.subscribe(
        (state) => state.characters,
        (characters) => void this.charManager.syncCharacters(characters),
      ),
    );
  }

  private async loadInitialScene() {
    await this.switchScene(useWorldState.getState().activeGame);
  }

  async switchScene(gameName: SceneGame) {
    if (this.isTransitioning || this.isDisposed) return;
    this.isTransitioning = true;

    await AssetRegistry.preloadScene(gameName);
    this.envManager.dispose();
    this.charManager.dispose();

    const worldState = useWorldState.getState();
    const resolved = resolveSceneConfig(SCENE_CONFIGS[gameName] || SCENE_CONFIGS.arena, worldState);

    await this.envManager.buildEnvironment(resolved);
    await this.charManager.syncCharacters(worldState.characters);
    this.moveCameraTo(resolved.cameraPos, resolved.cameraTarget, 900, resolved.cameraFov);
    EventBus.emit('scene.changed', { game: gameName, name: resolved.name }, 'SceneOrchestrator');

    this.isTransitioning = false;
  }

  private async onGamePhaseChange(phase: string) {
    const resolved = resolveSceneConfig(this.getCurrentConfig(), useWorldState.getState());
    await this.envManager.buildEnvironment(resolved);
    await this.charManager.syncCharacters(useWorldState.getState().characters);

    const phaseCharacterState: Record<string, 'idle' | 'worried' | 'celebrating'> = {
      intro: 'idle',
      playing: 'idle',
      crisis: 'worried',
      victory: 'celebrating',
      defeat: 'worried',
      transitioning: 'idle',
    };
    useWorldState.getState().updateCharacter('mentor', { state: phaseCharacterState[phase] || 'idle' });
  }

  private onEventsChange() {
    const resolved = resolveSceneConfig(this.getCurrentConfig(), useWorldState.getState());
    if (resolved.weatherParticles) {
      this.envManager.buildParticles(resolved.weatherParticles);
    }
  }

  private getCurrentConfig() {
    const game = useWorldState.getState().activeGame;
    return SCENE_CONFIGS[game] || SCENE_CONFIGS.arena;
  }

  private moveCameraTo(
    targetPos: [number, number, number],
    targetLook: [number, number, number],
    duration = 1000,
    fov?: number,
  ) {
    const startPos = this.camera.position.clone();
    const endPos = new THREE.Vector3(...targetPos);
    const lookAt = new THREE.Vector3(...targetLook);
    const startTime = Date.now();
    const startFov = this.camera.fov;

    const animate = () => {
      if (this.isDisposed) return;
      const t = Math.min(1, (Date.now() - startTime) / duration);
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      this.camera.position.lerpVectors(startPos, endPos, ease);
      if (fov) {
        this.camera.fov = THREE.MathUtils.lerp(startFov, fov, ease);
        this.camera.updateProjectionMatrix();
      }
      this.camera.lookAt(lookAt);
      if (t < 1) requestAnimationFrame(animate);
    };
    animate();
  }

  private startAnimationLoop() {
    const animate = () => {
      if (this.isDisposed) return;
      this.animFrameId = requestAnimationFrame(animate);
      const now = performance.now();
      if (now - this.lastRenderedAt < this.performanceMonitor.getTargetFrameInterval()) return;
      this.lastRenderedAt = now;
      const delta = this.clock.getDelta();
      this.charManager.update(delta);
      this.envManager.updateParticles(delta);
      this.renderer.render(this.scene, this.camera);
      this.performanceMonitor.frame(this.renderer);
    };
    animate();
  }

  resize() {
    const canvas = this.renderer.domElement;
    const parent = canvas.parentElement;
    if (!parent) return;
    const width = parent.clientWidth || 640;
    const height = parent.clientHeight || 400;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    this.isDisposed = true;
    cancelAnimationFrame(this.animFrameId);
    this.unsubscribers.forEach((unsubscribe) => unsubscribe());
    this.envManager.dispose();
    this.charManager.dispose();
    this.renderer.dispose();
  }
}
