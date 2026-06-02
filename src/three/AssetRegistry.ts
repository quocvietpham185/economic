import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { SceneGame } from './WorldStateStore';

class AssetRegistryClass {
  private models = new Map<string, THREE.Group>();
  private textures = new Map<string, THREE.Texture>();
  private cache = new Map<string, Promise<THREE.Group>>();
  private gltfLoader = new GLTFLoader();
  private textureLoader = new THREE.TextureLoader();

  constructor() {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    this.gltfLoader.setDRACOLoader(dracoLoader);
  }

  async getModel(name: string) {
    if (this.models.has(name)) return this.models.get(name)!.clone(true);
    if (this.cache.has(name)) return (await this.cache.get(name)!).clone(true);

    const promise = new Promise<THREE.Group>((resolve) => {
      this.gltfLoader.load(
        `/assets/models/${name}.glb`,
        (gltf) => {
          gltf.scene.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              child.geometry.computeBoundingBox();
            }
          });
          this.models.set(name, gltf.scene);
          resolve(gltf.scene);
        },
        undefined,
        () => resolve(this.createFallbackModel(name)),
      );
    });

    this.cache.set(name, promise);
    return (await promise).clone(true);
  }

  async getTexture(name: string) {
    if (this.textures.has(name)) return this.textures.get(name)!;

    return new Promise<THREE.Texture | null>((resolve) => {
      this.textureLoader.load(
        `/assets/textures/${name}.jpg`,
        (texture) => {
          texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
          texture.repeat.set(4, 4);
          this.textures.set(name, texture);
          resolve(texture);
        },
        undefined,
        () => resolve(null),
      );
    });
  }

  createFallbackModel(name: string) {
    const group = new THREE.Group();
    group.name = name;

    const fallbacks: Record<string, THREE.Object3D> = {
      mentor: this.makeProfessor(),
      market_bot: this.makeRobotBroker(),
      npc_customer: this.makeCapsuleCharacter(0xe67e22, 1.55),
      npc_trader: this.makeCapsuleCharacter(0x8e44ad, 1.7),
      npc_official: this.makeCapsuleCharacter(0xc0392b, 1.75),
      market_stall: this.makeMarketStall(),
      fruit_display: this.makeFruitDisplay(),
      umbrella: this.makeUmbrella(0xff4444),
      trading_desk: this.makeTradingDesk(),
      monitor: this.makeMonitor(),
      ticker_board: this.makeTickerBoard(),
      office_desk: this.makeBox(2.5, 0.75, 1.2, 0x8b7355),
      whiteboard: this.makeWhiteboard(),
      chair: this.makeChair(0x2c2c2c),
      podium: this.makeBox(1.5, 1.2, 1, 0x8b6914),
      seat: this.makeChair(0x8b4513),
      default: this.makeBox(1, 1, 1, 0x888888),
    };

    group.add(fallbacks[name] || fallbacks.default);
    group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return group;
  }

  private makeProfessor() {
    const group = new THREE.Group();
    const coat = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.34, 0.8, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.65 }),
    );
    coat.position.y = 0.92;
    const shirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.58, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x171923, roughness: 0.55 }),
    );
    shirt.position.set(0, 1.05, 0.23);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xffc88f, roughness: 0.5 }),
    );
    head.position.y = 1.63;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x1b1a17 }),
    );
    hair.position.y = 1.76;
    const glasses = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.008, 6, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd000 }),
    );
    glasses.scale.x = 2.2;
    glasses.position.set(0, 1.63, 0.22);
    const tablet = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.28, 0.035),
      new THREE.MeshStandardMaterial({ color: 0x05070a, emissive: 0x0a4f36, emissiveIntensity: 0.55 }),
    );
    tablet.position.set(0.3, 1.12, 0.37);
    tablet.rotation.y = -0.2;
    group.add(coat, shirt, head, hair, glasses, tablet);
    return group;
  }

  private makeRobotBroker() {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.8, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x1d3557, metalness: 0.35, roughness: 0.28 }),
    );
    body.position.y = 0.8;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.3, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x00c2ff, emissive: 0x004466, emissiveIntensity: 0.4 }),
    );
    head.position.y = 1.35;
    group.add(body, head);
    return group;
  }

  private makeCapsuleCharacter(color: number, height: number) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.22, height * 0.5, 8, 16),
      new THREE.MeshLambertMaterial({ color }),
    );
    body.position.y = height * 0.46;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 10),
      new THREE.MeshLambertMaterial({ color: 0xffdbac }),
    );
    head.position.y = height * 0.85;
    group.add(body, head);
    return group;
  }

  private makeBox(w: number, h: number, d: number, color: number) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.65 }),
    );
    mesh.position.y = h / 2;
    return mesh;
  }

  private makeMarketStall() {
    const group = new THREE.Group();
    group.add(this.makeBox(2, 0.9, 1.2, 0x9b5a2e));
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(1.35, 0.45, 4),
      new THREE.MeshStandardMaterial({ color: 0xe21a22, roughness: 0.5 }),
    );
    roof.position.y = 1.35;
    roof.rotation.y = Math.PI / 4;
    group.add(roof);
    return group;
  }

  private makeFruitDisplay() {
    const group = new THREE.Group();
    group.add(this.makeBox(1.4, 0.2, 0.75, 0x8b4513));
    for (let i = 0; i < 9; i += 1) {
      const fruit = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 12, 8),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffd000 : 0xe21a22 }),
      );
      fruit.position.set(-0.5 + (i % 3) * 0.35, 0.23, -0.2 + Math.floor(i / 3) * 0.22);
      group.add(fruit);
    }
    return group;
  }

  private makeUmbrella(color: number) {
    const group = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 8), new THREE.MeshStandardMaterial({ color: 0x777777 }));
    pole.position.y = 1.05;
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.34, 16), new THREE.MeshStandardMaterial({ color }));
    top.position.y = 2.22;
    group.add(pole, top);
    return group;
  }

  private makeTradingDesk() {
    const group = new THREE.Group();
    const desk = this.makeBox(2.7, 0.78, 1.05, 0x243447);
    const keyboard = this.makeBox(0.9, 0.04, 0.26, 0x050505);
    keyboard.position.set(0, 0.82, 0.22);
    group.add(desk, keyboard);
    return group;
  }

  private makeMonitor() {
    const group = new THREE.Group();
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.52, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x05070a, emissive: 0x0b8f5a, emissiveIntensity: 0.75 }),
    );
    screen.position.y = 0.72;
    const stand = this.makeBox(0.12, 0.34, 0.08, 0x111111);
    stand.position.y = 0.28;
    group.add(screen, stand);
    return group;
  }

  private makeTickerBoard() {
    const group = new THREE.Group();
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.25, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x020403, emissive: 0x230000, emissiveIntensity: 0.4 }),
    );
    board.position.y = 1.8;
    for (let i = 0; i < 8; i += 1) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.28 + Math.random() * 0.34, 0.045, 0.025),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xe21a22 : 0x22c55e }),
      );
      bar.position.set(-1.65 + i * 0.48, 1.78 + (i % 2) * 0.22, 0.065);
      group.add(bar);
    }
    group.add(board);
    return group;
  }

  private makeWhiteboard() {
    const group = new THREE.Group();
    const board = this.makeBox(2.8, 1.5, 0.05, 0xf5f5f5);
    board.position.y = 1.6;
    group.add(board);
    return group;
  }

  private makeChair(color: number) {
    const group = new THREE.Group();
    const seat = this.makeBox(0.58, 0.08, 0.58, color);
    seat.position.y = 0.48;
    const back = this.makeBox(0.58, 0.68, 0.06, color);
    back.position.set(0, 0.88, -0.27);
    group.add(seat, back);
    return group;
  }

  preloadScene(sceneName: SceneGame) {
    const sceneAssets: Record<SceneGame, string[]> = {
      phienCho: ['mentor', 'npc_customer', 'market_stall', 'fruit_display', 'umbrella'],
      sanHOSE: ['mentor', 'market_bot', 'npc_trader', 'trading_desk', 'monitor', 'ticker_board'],
      ceoStartup: ['mentor', 'market_bot', 'office_desk', 'whiteboard', 'chair'],
      quocHoi: ['mentor', 'npc_official', 'podium', 'seat'],
      arena: ['mentor', 'market_bot', 'npc_trader'],
    };
    return Promise.all(sceneAssets[sceneName].map((asset) => this.getModel(asset)));
  }
}

export const AssetRegistry = new AssetRegistryClass();
