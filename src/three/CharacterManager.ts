import * as THREE from 'three';
import { AssetRegistry } from './AssetRegistry';
import type { CharacterState, NPCConfig } from './WorldStateStore';

interface CharacterConfig {
  visible: boolean;
  state: CharacterState;
  position?: 'left' | 'center' | 'right';
  type?: string;
}

interface CharacterInstance {
  group: THREE.Group;
  state: CharacterState;
  baseY: number;
}

export class CharacterManager {
  private scene: THREE.Scene;
  private instances = new Map<string, CharacterInstance>();
  private time = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  async syncCharacters(charactersState: {
    mentor: CharacterConfig;
    marketBot: CharacterConfig;
    npcs: NPCConfig[];
  }) {
    await this.syncCharacter('mentor', charactersState.mentor);
    await this.syncCharacter('marketBot', charactersState.marketBot);
    await this.syncNPCs(charactersState.npcs);
  }

  async syncCharacter(id: string, config: CharacterConfig) {
    if (!config.visible) {
      this.removeCharacter(id);
      return;
    }

    if (!this.instances.has(id)) {
      await this.spawnCharacter(id, config);
      return;
    }

    this.updateCharacterState(id, config.state);
  }

  async spawnCharacter(id: string, config: CharacterConfig) {
    const modelName = this.resolveModelName(id, config);
    const group = await AssetRegistry.getModel(modelName);
    const pos = this.resolvePosition(config.position, id);
    group.position.set(...pos);
    group.rotation.y = id === 'mentor' ? Math.PI * 0.05 : -Math.PI * 0.08;
    this.scene.add(group);
    this.instances.set(id, { group, state: config.state, baseY: group.position.y });
  }

  async syncNPCs(npcs: NPCConfig[]) {
    for (const id of [...this.instances.keys()]) {
      if (id.startsWith('npc_') && !npcs.some((npc) => npc.id === id)) {
        this.removeCharacter(id);
      }
    }

    await Promise.all(
      npcs.map(async (npc) => {
        if (this.instances.has(npc.id)) {
          this.updateCharacterState(npc.id, npc.state);
          return;
        }
        const modelName = this.resolveNPCModel(npc.type);
        const group = await AssetRegistry.getModel(modelName);
        group.position.set(...npc.position);
        group.rotation.y = Math.random() * Math.PI * 2;
        this.scene.add(group);
        this.instances.set(npc.id, { group, state: npc.state, baseY: npc.position[1] });
      }),
    );
  }

  update(delta: number) {
    this.time += delta;

    for (const [id, instance] of this.instances) {
      const { group, state, baseY } = instance;
      const speed = id.startsWith('npc_') ? 1.5 : 1;
      group.position.y = baseY + Math.sin(this.time * 2.1 * speed + id.length) * 0.035;

      if (state === 'talking') {
        group.rotation.y += Math.sin(this.time * 10) * 0.003;
      } else if (state === 'worried') {
        group.rotation.z = Math.sin(this.time * 8) * 0.025;
      } else if (state === 'celebrating' || state === 'excited') {
        group.position.y = baseY + Math.abs(Math.sin(this.time * 4.5)) * 0.18;
        group.rotation.y += delta * 0.8;
      } else {
        group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, 0, delta * 4);
      }
    }
  }

  updateCharacterState(id: string, state: CharacterState) {
    const instance = this.instances.get(id);
    if (!instance) return;
    instance.state = state;
  }

  removeCharacter(id: string) {
    const instance = this.instances.get(id);
    if (!instance) return;
    this.scene.remove(instance.group);
    this.disposeObject(instance.group);
    this.instances.delete(id);
  }

  dispose() {
    for (const id of [...this.instances.keys()]) {
      this.removeCharacter(id);
    }
  }

  private resolveModelName(id: string, config: CharacterConfig) {
    if (id === 'mentor') return 'mentor';
    if (id === 'marketBot') return config.type === 'trader' ? 'npc_trader' : 'market_bot';
    return 'default';
  }

  private resolveNPCModel(type: string) {
    const map: Record<string, string> = {
      customer: 'npc_customer',
      trader: 'npc_trader',
      official: 'npc_official',
      broker: 'market_bot',
    };
    return map[type] || 'npc_customer';
  }

  private resolvePosition(position: CharacterConfig['position'], id: string): [number, number, number] {
    if (id === 'marketBot') return [-1.55, 0, 0.2];
    if (position === 'left') return [-1.8, 0, 0.3];
    if (position === 'center') return [0, 0, 0.1];
    return [1.55, 0, 0.25];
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
