import { useWorldState, type SceneGame } from './WorldStateStore';
import { EventBus } from '../runtime/EventBus';

export function useSceneController() {
  const {
    setActiveGame,
    setGamePhase,
    triggerEvent,
    clearEvent,
    updateCharacter,
    updateMacro,
    spawnNPC,
    clearNPCs,
  } = useWorldState();

  return {
    switchToGame: (game: SceneGame) => {
      setActiveGame(game);
      setGamePhase('playing');
      EventBus.emit('scene.changed', { game }, 'useSceneController');
      EventBus.emit('scene.phase.changed', { phase: 'playing' }, 'useSceneController');
    },
    triggerCrisis: () => {
      setGamePhase('crisis');
      triggerEvent('market_crash');
      updateCharacter('mentor', { state: 'worried' });
      EventBus.emit('scene.phase.changed', { phase: 'crisis' }, 'useSceneController');
      EventBus.emit('scene.event.triggered', { eventId: 'market_crash' }, 'useSceneController');
    },
    triggerVictory: () => {
      setGamePhase('victory');
      updateCharacter('mentor', { state: 'celebrating' });
      EventBus.emit('scene.phase.changed', { phase: 'victory' }, 'useSceneController');
    },
    setWeather: (weather: 'clear' | 'cloudy' | 'rain' | 'storm') => updateMacro({ weather }),
    setTimeOfDay: (timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night') => updateMacro({ timeOfDay }),
    updateMarket: (data: Partial<ReturnType<typeof useWorldState.getState>['macro']>) => updateMacro(data),
    mentorSpeak: () => updateCharacter('mentor', { state: 'talking' }),
    mentorIdle: () => updateCharacter('mentor', { state: 'idle' }),
    mentorExcited: () => updateCharacter('mentor', { state: 'excited' }),
    spawnCrowd: (count: number, type = 'customer') => {
      clearNPCs();
      for (let i = 0; i < count; i += 1) {
        spawnNPC({
          id: `npc_${type}_${i}`,
          type,
          position: [(Math.random() - 0.5) * 6.5, 0, (Math.random() - 0.5) * 4.5 + 0.3],
          state: 'idle',
          mood: Math.random() > 0.5 ? 'happy' : 'neutral',
        });
      }
    },
    floodEvent: () => {
      triggerEvent('flood');
      EventBus.emit('scene.event.triggered', { eventId: 'flood' }, 'useSceneController');
    },
    holidayEvent: () => {
      triggerEvent('holiday');
      EventBus.emit('scene.event.triggered', { eventId: 'holiday' }, 'useSceneController');
    },
    ipoEvent: () => {
      triggerEvent('ipo');
      EventBus.emit('scene.event.triggered', { eventId: 'ipo' }, 'useSceneController');
    },
    clearAllEvents: () =>
      useWorldState.getState().activeEvents.forEach((eventId) => {
        clearEvent(eventId);
        EventBus.emit('scene.event.cleared', { eventId }, 'useSceneController');
      }),
  };
}
