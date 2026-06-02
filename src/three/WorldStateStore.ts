import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export type SceneGame = 'phienCho' | 'sanHOSE' | 'ceoStartup' | 'quocHoi' | 'arena';
export type GamePhase = 'intro' | 'playing' | 'crisis' | 'victory' | 'defeat' | 'transitioning';
export type CharacterState = 'idle' | 'talking' | 'excited' | 'worried' | 'celebrating';

export interface NPCConfig {
  id: string;
  type: string;
  position: [number, number, number];
  state: CharacterState;
  mood?: 'happy' | 'neutral' | 'worried';
}

interface WorldSceneState {
  macro: {
    vnindex: number;
    vnindex_trend: 'up' | 'down' | 'sideways' | 'crash';
    usdvnd: number;
    inflation: number;
    marketSentiment: number;
    economicHealth: number;
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
    weather: 'clear' | 'cloudy' | 'rain' | 'storm';
    season: 'dry' | 'rainy';
  };
  activeGame: SceneGame;
  gamePhase: GamePhase;
  characters: {
    mentor: {
      visible: boolean;
      state: CharacterState;
      position: 'left' | 'center' | 'right';
      outfit: 'professor';
    };
    marketBot: {
      visible: boolean;
      state: CharacterState;
      type: 'broker' | 'trader' | 'analyst';
    };
    npcs: NPCConfig[];
  };
  activeEvents: string[];
  updateMacro: (data: Partial<WorldSceneState['macro']>) => void;
  setActiveGame: (game: SceneGame) => void;
  setGamePhase: (phase: GamePhase) => void;
  triggerEvent: (eventId: string) => void;
  clearEvent: (eventId: string) => void;
  updateCharacter: (
    name: 'mentor' | 'marketBot',
    data: Partial<WorldSceneState['characters']['mentor']> | Partial<WorldSceneState['characters']['marketBot']>,
  ) => void;
  spawnNPC: (npc: NPCConfig) => void;
  clearNPCs: () => void;
}

export const useWorldState = create<WorldSceneState>()(
  subscribeWithSelector((set) => ({
    macro: {
      vnindex: 1248,
      vnindex_trend: 'sideways',
      usdvnd: 25310,
      inflation: 3.2,
      marketSentiment: 0.55,
      economicHealth: 0.62,
      timeOfDay: 'morning',
      weather: 'clear',
      season: 'dry',
    },
    activeGame: 'arena',
    gamePhase: 'playing',
    characters: {
      mentor: {
        visible: true,
        state: 'idle',
        position: 'right',
        outfit: 'professor',
      },
      marketBot: {
        visible: true,
        state: 'idle',
        type: 'broker',
      },
      npcs: [],
    },
    activeEvents: [],
    updateMacro: (data) => set((state) => ({ macro: { ...state.macro, ...data } })),
    setActiveGame: (game) => set({ activeGame: game }),
    setGamePhase: (phase) => set({ gamePhase: phase }),
    triggerEvent: (eventId) =>
      set((state) => ({
        activeEvents: state.activeEvents.includes(eventId)
          ? state.activeEvents
          : [...state.activeEvents, eventId],
      })),
    clearEvent: (eventId) =>
      set((state) => ({ activeEvents: state.activeEvents.filter((event) => event !== eventId) })),
    updateCharacter: (name, data) =>
      set((state) => ({
        characters: {
          ...state.characters,
          [name]: { ...state.characters[name], ...data },
        },
      })),
    spawnNPC: (npc) =>
      set((state) => ({
        characters: {
          ...state.characters,
          npcs: [...state.characters.npcs.filter((item) => item.id !== npc.id), npc],
        },
      })),
    clearNPCs: () =>
      set((state) => ({
        characters: { ...state.characters, npcs: [] },
      })),
  })),
);
