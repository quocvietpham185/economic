import * as THREE from 'three';
import { AssetRegistry } from './AssetRegistry';
import type { SceneConfig } from './SceneConfig';

export class EnvironmentManager {
  private scene: THREE.Scene;
  private envObjects: THREE.Object3D[] = [];
  private lights: { ambient?: THREE.AmbientLight; sun?: THREE.DirectionalLight } = {};
  particles: THREE.Points | null = null;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  async buildEnvironment(config: SceneConfig) {
    this.dispose();

    this.scene.background = new THREE.Color(config.skyColor);
    this.scene.fog = new THREE.Fog(config.fogColor, config.fogNear, config.fogFar);

    const ambient = new THREE.AmbientLight(config.ambientColor, config.ambientIntensity);
    const sun = new THREE.DirectionalLight(config.sunColor, config.sunIntensity);
    sun.position.set(...config.sunPosition);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    this.scene.add(ambient, sun);
    this.lights = { ambient, sun };

    const texture = await AssetRegistry.getTexture(config.groundTexture);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: config.groundColor,
      roughness: 0.68,
      metalness: config.environment === 'trading_floor' ? 0.2 : 0.04,
      map: texture || undefined,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(38, 38), groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
    this.envObjects.push(ground);

    await this.buildEnvironmentObjects(config.environment);
    if (config.weatherParticles) this.buildParticles(config.weatherParticles);
  }

  async buildEnvironmentObjects(environment: SceneConfig['environment']) {
    if (environment === 'trading_floor') {
      await this.buildTradingFloor();
    } else if (environment === 'market') {
      await this.buildMarket();
    } else if (environment === 'office') {
      await this.buildOffice();
    } else if (environment === 'parliament') {
      await this.buildParliament();
    } else {
      await this.buildArena();
    }
  }

  private async buildTradingFloor() {
    const ticker = await AssetRegistry.getModel('ticker_board');
    ticker.position.set(0, 0, -3.4);
    this.addEnv(ticker);

    for (let i = 0; i < 3; i += 1) {
      const desk = await AssetRegistry.getModel('trading_desk');
      desk.position.set(-2.6 + i * 2.6, 0, -0.9);
      this.addEnv(desk);

      const monitor = await AssetRegistry.getModel('monitor');
      monitor.position.set(-2.6 + i * 2.6, 0.78, -1.05);
      this.addEnv(monitor);
    }

    const terminalGlow = new THREE.PointLight(0x00ff99, 2.2, 6);
    terminalGlow.position.set(0, 1.35, -0.75);
    this.scene.add(terminalGlow);
    this.envObjects.push(terminalGlow);

    this.addWallStrips(0x00ffaa, 0xe21a22);
  }

  private async buildMarket() {
    for (let i = 0; i < 4; i += 1) {
      const stall = await AssetRegistry.getModel('market_stall');
      stall.position.set(-3 + i * 2, 0, -1.5 + (i % 2) * 1.1);
      stall.rotation.y = (i % 2 ? -0.16 : 0.18);
      this.addEnv(stall);

      const fruit = await AssetRegistry.getModel('fruit_display');
      fruit.position.set(-3 + i * 2, 0.55, -0.8 + (i % 2) * 1.1);
      this.addEnv(fruit);
    }

    const umbrella = await AssetRegistry.getModel('umbrella');
    umbrella.position.set(2.7, 0, 1.1);
    this.addEnv(umbrella);
  }

  private async buildOffice() {
    const desk = await AssetRegistry.getModel('office_desk');
    desk.position.set(0, 0, -0.6);
    this.addEnv(desk);

    const monitor = await AssetRegistry.getModel('monitor');
    monitor.position.set(0, 0.78, -0.74);
    this.addEnv(monitor);

    const board = await AssetRegistry.getModel('whiteboard');
    board.position.set(-2.6, 0, -2.2);
    board.rotation.y = 0.25;
    this.addEnv(board);

    for (let i = 0; i < 3; i += 1) {
      const chair = await AssetRegistry.getModel('chair');
      chair.position.set(-1.3 + i * 1.3, 0, 1.1);
      chair.rotation.y = Math.PI;
      this.addEnv(chair);
    }
  }

  private async buildParliament() {
    const podium = await AssetRegistry.getModel('podium');
    podium.position.set(0, 0, -1.4);
    this.addEnv(podium);

    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const seat = await AssetRegistry.getModel('seat');
        seat.position.set(-2.4 + col * 1.2, 0, 0.6 + row * 0.9);
        seat.rotation.y = Math.PI;
        this.addEnv(seat);
      }
    }
  }

  private async buildArena() {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.025, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0xffd000 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.04;
    this.addEnv(ring);

    const portalColors = [0x22c55e, 0xffd000, 0xe21a22];
    [-2.4, 0, 2.4].forEach((x, index) => {
      const portal = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.018, 8, 72),
        new THREE.MeshBasicMaterial({ color: portalColors[index], transparent: true, opacity: 0.55 }),
      );
      portal.position.set(x, 0.82, -1.5);
      portal.rotation.x = Math.PI / 2.7;
      portal.userData.spin = 0.5 + index * 0.12;
      this.addEnv(portal);
    });
  }

  private addWallStrips(left: number, right: number) {
    for (let i = 0; i < 6; i += 1) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.05, 3.6),
        new THREE.MeshBasicMaterial({ color: i % 2 ? left : right }),
      );
      strip.position.set(i % 2 ? -4.2 : 4.2, 1.8 + (i % 3) * 0.34, -2.2);
      strip.rotation.y = i % 2 ? -0.42 : 0.42;
      this.addEnv(strip);
    }
  }

  buildParticles(type: string) {
    if (this.particles) {
      this.scene.remove(this.particles);
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
      this.particles = null;
    }

    const configs: Record<string, { count: number; color: number; size: number; speed: number; spread: number; angle: number }> = {
      dark_rain: { count: 900, color: 0x334455, size: 0.04, speed: 0.18, spread: 20, angle: 0.08 },
      heavy_rain: { count: 1200, color: 0x5577aa, size: 0.035, speed: 0.24, spread: 22, angle: 0.14 },
      confetti: { count: 360, color: 0xffdd00, size: 0.13, speed: -0.035, spread: 16, angle: 0 },
      neon_particles: { count: 420, color: 0xffd000, size: 0.07, speed: 0.025, spread: 14, angle: 0 },
      red_particles: { count: 640, color: 0xff2200, size: 0.06, speed: 0.05, spread: 16, angle: 0 },
      fireworks: { count: 300, color: 0xffaa00, size: 0.18, speed: -0.05, spread: 14, angle: 0 },
    };
    const cfg = configs[type] || configs.neon_particles;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(cfg.count * 3);
    const velocities = new Float32Array(cfg.count * 3);

    for (let i = 0; i < cfg.count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * cfg.spread;
      positions[i * 3 + 1] = Math.random() * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * cfg.spread;
      velocities[i * 3] = (Math.random() - 0.5) * cfg.angle;
      velocities[i * 3 + 1] = cfg.speed;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * cfg.angle;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    const material = new THREE.PointsMaterial({
      color: cfg.color,
      size: cfg.size,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.particles = new THREE.Points(geometry, material);
    this.particles.userData.spread = cfg.spread;
    this.scene.add(this.particles);
  }

  updateParticles(delta: number) {
    if (!this.particles) {
      for (const obj of this.envObjects) {
        if (obj.userData.spin) obj.rotation.z += delta * obj.userData.spin;
      }
      return;
    }

    const position = this.particles.geometry.attributes.position;
    const velocity = this.particles.geometry.attributes.velocity;
    const pos = position.array as Float32Array;
    const vel = velocity.array as Float32Array;
    const spread = this.particles.userData.spread as number;

    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += vel[i];
      pos[i + 1] += vel[i + 1];
      pos[i + 2] += vel[i + 2];
      if (pos[i + 1] < -1 || pos[i + 1] > 9) {
        pos[i] = (Math.random() - 0.5) * spread;
        pos[i + 1] = vel[i + 1] > 0 ? -1 : 8;
        pos[i + 2] = (Math.random() - 0.5) * spread;
      }
    }
    position.needsUpdate = true;

    for (const obj of this.envObjects) {
      if (obj.userData.spin) obj.rotation.z += delta * obj.userData.spin;
    }
  }

  transitionLighting(newConfig: SceneConfig, duration = 1000) {
    if (!this.lights.ambient || !this.lights.sun) return;
    const start = Date.now();
    const fromAmbient = this.lights.ambient.color.clone();
    const toAmbient = new THREE.Color(newConfig.ambientColor);
    const fromIntensity = this.lights.ambient.intensity;

    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      this.lights.ambient?.color.lerpColors(fromAmbient, toAmbient, t);
      if (this.lights.ambient) {
        this.lights.ambient.intensity = THREE.MathUtils.lerp(fromIntensity, newConfig.ambientIntensity, t);
      }
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.near = THREE.MathUtils.lerp(this.scene.fog.near, newConfig.fogNear, t);
      }
      if (t < 1) requestAnimationFrame(tick);
    };
    tick();
  }

  dispose() {
    for (const obj of this.envObjects) {
      this.scene.remove(obj);
      this.disposeObject(obj);
    }
    this.envObjects = [];
    if (this.particles) {
      this.scene.remove(this.particles);
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
      this.particles = null;
    }
    Object.values(this.lights).forEach((light) => light && this.scene.remove(light));
    this.lights = {};
  }

  private addEnv(object: THREE.Object3D) {
    this.scene.add(object);
    this.envObjects.push(object);
  }

  private disposeObject(object: THREE.Object3D) {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((material) => material.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }
}
