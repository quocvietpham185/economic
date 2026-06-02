import type { SceneGame } from './WorldStateStore';
import type { useWorldState } from './WorldStateStore';

export interface SceneConfig {
  name: string;
  skyColor: number;
  fogColor: number;
  fogNear: number;
  fogFar: number;
  ambientColor: number;
  ambientIntensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPosition: [number, number, number];
  groundColor: number;
  groundTexture: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  cameraFov: number;
  environment: 'market' | 'trading_floor' | 'office' | 'parliament' | 'arena';
  weatherParticles: string | null;
}

type WorldStateSnapshot = ReturnType<typeof useWorldState.getState>;

export const SCENE_CONFIGS: Record<SceneGame, SceneConfig> = {
  phienCho: {
    name: 'Phiên Chợ Hà Nội',
    skyColor: 0xffd4a3,
    fogColor: 0xffe8c8,
    fogNear: 18,
    fogFar: 58,
    ambientColor: 0xfff5e0,
    ambientIntensity: 0.72,
    sunColor: 0xffd700,
    sunIntensity: 1.2,
    sunPosition: [10, 18, 10],
    groundColor: 0xc4a882,
    groundTexture: 'cobblestone',
    cameraPos: [0, 5.4, 10.5],
    cameraTarget: [0, 0.8, 0],
    cameraFov: 58,
    environment: 'market',
    weatherParticles: null,
  },
  sanHOSE: {
    name: 'Sàn Chứng Khoán HOSE',
    skyColor: 0x101323,
    fogColor: 0x07080f,
    fogNear: 22,
    fogFar: 72,
    ambientColor: 0x2738ff,
    ambientIntensity: 0.34,
    sunColor: 0x00ffff,
    sunIntensity: 0.86,
    sunPosition: [0, 18, 4],
    groundColor: 0x16182a,
    groundTexture: 'marble_floor',
    cameraPos: [0, 4.2, 8.2],
    cameraTarget: [0, 1.25, -0.8],
    cameraFov: 54,
    environment: 'trading_floor',
    weatherParticles: 'neon_particles',
  },
  ceoStartup: {
    name: 'Văn Phòng CEO',
    skyColor: 0x87ceeb,
    fogColor: 0xe0f0ff,
    fogNear: 24,
    fogFar: 68,
    ambientColor: 0xffffff,
    ambientIntensity: 0.78,
    sunColor: 0xfffacd,
    sunIntensity: 1,
    sunPosition: [12, 18, 4],
    groundColor: 0x8b8b8b,
    groundTexture: 'office_floor',
    cameraPos: [0, 4.8, 8.8],
    cameraTarget: [0, 1, 0],
    cameraFov: 52,
    environment: 'office',
    weatherParticles: null,
  },
  quocHoi: {
    name: 'Quốc Hội Giả Lập',
    skyColor: 0x2c3e50,
    fogColor: 0x1a2530,
    fogNear: 20,
    fogFar: 52,
    ambientColor: 0xffd700,
    ambientIntensity: 0.42,
    sunColor: 0xffcc44,
    sunIntensity: 0.62,
    sunPosition: [0, 24, -8],
    groundColor: 0x2c2c2c,
    groundTexture: 'wood_panel',
    cameraPos: [0, 6.2, 10.2],
    cameraTarget: [0, 1.4, 0],
    cameraFov: 50,
    environment: 'parliament',
    weatherParticles: null,
  },
  arena: {
    name: 'Viet Market Arena',
    skyColor: 0x0a0a1a,
    fogColor: 0x050510,
    fogNear: 26,
    fogFar: 88,
    ambientColor: 0xff0022,
    ambientIntensity: 0.24,
    sunColor: 0xff4444,
    sunIntensity: 0.58,
    sunPosition: [12, 26, 10],
    groundColor: 0x111122,
    groundTexture: 'neon_grid',
    cameraPos: [0, 5.2, 10.5],
    cameraTarget: [0, 1.1, 0],
    cameraFov: 58,
    environment: 'arena',
    weatherParticles: 'neon_particles',
  },
};

export function resolveSceneConfig(baseConfig: SceneConfig, worldState: WorldStateSnapshot): SceneConfig {
  const { macro, gamePhase, activeEvents } = worldState;
  const config = { ...baseConfig };

  if (macro.marketSentiment < 0.2) {
    config.skyColor = darkenColor(baseConfig.skyColor, 0.5);
    config.ambientColor = 0xff2200;
    config.ambientIntensity = 0.16;
    config.fogNear = baseConfig.fogNear * 0.6;
  } else if (macro.marketSentiment > 0.8) {
    config.ambientColor = 0xffdd44;
    config.ambientIntensity = 0.95;
    config.sunIntensity = baseConfig.sunIntensity * 1.25;
  }

  const timeOverrides = {
    morning: { skyColor: 0xffd4a3, ambientIntensity: 0.72 },
    afternoon: { skyColor: 0x87ceeb, ambientIntensity: 0.92 },
    evening: { skyColor: 0xff8c42, ambientIntensity: 0.48 },
    night: { skyColor: 0x0d1b2a, ambientIntensity: 0.22 },
  };
  Object.assign(config, timeOverrides[macro.timeOfDay]);

  if (macro.weather === 'rain') {
    config.weatherParticles = 'heavy_rain';
    config.fogNear = Math.min(config.fogNear, 10);
  } else if (macro.weather === 'storm') {
    config.weatherParticles = 'dark_rain';
    config.ambientColor = 0x334455;
    config.fogNear = 7;
  }

  if (gamePhase === 'crisis') {
    config.fogNear = Math.max(5, baseConfig.fogNear * 0.4);
    config.weatherParticles = 'red_particles';
  } else if (gamePhase === 'victory') {
    config.weatherParticles = 'confetti';
  }

  if (activeEvents.includes('flood')) {
    config.weatherParticles = 'heavy_rain';
    config.skyColor = 0x445566;
    config.fogNear = 8;
  }
  if (activeEvents.includes('holiday')) {
    config.weatherParticles = 'fireworks';
  }
  if (activeEvents.includes('market_crash')) {
    config.ambientColor = 0xff1100;
    config.ambientIntensity = 0.12;
    config.fogNear = 6;
    config.weatherParticles = 'red_particles';
  }

  return config;
}

function darkenColor(hex: number, factor: number) {
  const r = Math.floor(((hex >> 16) & 0xff) * factor);
  const g = Math.floor(((hex >> 8) & 0xff) * factor);
  const b = Math.floor((hex & 0xff) * factor);
  return (r << 16) | (g << 8) | b;
}
