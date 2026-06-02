import { AnalyticsEngine } from './AnalyticsEngine';
import { AudioEngine } from './AudioEngine';
import { EventBus } from './EventBus';
import { bootstrapNotificationBus } from './NotificationBus';
import { bootstrapReplayStore } from './ReplayStore';
import { TimeEngine } from './TimeEngine';
import { useWorldState } from '../three/WorldStateStore';

let bootstrapped = false;

export function bootstrapRuntime() {
  if (bootstrapped) return;
  bootstrapped = true;

  bootstrapNotificationBus();
  bootstrapReplayStore();
  AnalyticsEngine.bootstrap();
  AudioEngine.bootstrap();
  TimeEngine.start();
  EventBus.on<{ gameHour: number }>('time.tick', (event) => {
    const hour = event.payload.gameHour;
    const timeOfDay = hour >= 6 && hour < 11 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night';
    if (useWorldState.getState().macro.timeOfDay !== timeOfDay) {
      useWorldState.getState().updateMacro({ timeOfDay });
    }
  });
  EventBus.on<{ vnindex?: number; changePct?: number }>('market.tick', (event) => {
    const changePct = event.payload.changePct || 0;
    useWorldState.getState().updateMacro({
      vnindex: event.payload.vnindex || useWorldState.getState().macro.vnindex,
      vnindex_trend: changePct < -2 ? 'crash' : changePct < -0.15 ? 'down' : changePct > 0.15 ? 'up' : 'sideways',
      marketSentiment: Math.max(0.05, Math.min(0.95, 0.55 + changePct / 5)),
    });
  });
  EventBus.emit('runtime.ready', { version: 'v1' }, 'bootstrapRuntime');
}
