export type RuntimeEventType =
  | 'runtime.ready'
  | 'time.tick'
  | 'scene.changed'
  | 'scene.phase.changed'
  | 'scene.event.triggered'
  | 'scene.event.cleared'
  | 'trade.executed'
  | 'trade.rejected'
  | 'market.tick'
  | 'world.event.triggered'
  | 'mentor.teaching_moment'
  | 'notification.push'
  | 'audio.command'
  | 'replay.snapshot'
  | 'analytics.signal'
  | 'performance.sample'
  | 'performance.quality_changed';

export interface RuntimeEvent<TPayload = unknown> {
  id: string;
  type: RuntimeEventType;
  payload: TPayload;
  timestamp: number;
  gameTimeMs: number;
  source?: string;
}

type EventHandler<TPayload = unknown> = (event: RuntimeEvent<TPayload>) => void;
type AnyHandler = (event: RuntimeEvent) => void;

class EventBusClass {
  private handlers = new Map<RuntimeEventType, Set<EventHandler>>();
  private anyHandlers = new Set<AnyHandler>();
  private history: RuntimeEvent[] = [];
  private gameTimeMs = 0;

  emit<TPayload>(type: RuntimeEventType, payload: TPayload, source?: string) {
    const event: RuntimeEvent<TPayload> = {
      id: `${type}_${Date.now()}_${Math.random().toString(16).slice(2)}`,
      type,
      payload,
      timestamp: Date.now(),
      gameTimeMs: this.gameTimeMs,
      source,
    };

    this.history.push(event as RuntimeEvent);
    if (this.history.length > 500) this.history.shift();

    this.handlers.get(type)?.forEach((handler) => handler(event));
    this.anyHandlers.forEach((handler) => handler(event as RuntimeEvent));
    return event;
  }

  on<TPayload>(type: RuntimeEventType, handler: EventHandler<TPayload>) {
    const set = this.handlers.get(type) || new Set<EventHandler>();
    set.add(handler as EventHandler);
    this.handlers.set(type, set);
    return () => set.delete(handler as EventHandler);
  }

  onAny(handler: AnyHandler) {
    this.anyHandlers.add(handler);
    return () => this.anyHandlers.delete(handler);
  }

  setGameTime(gameTimeMs: number) {
    this.gameTimeMs = gameTimeMs;
  }

  getGameTime() {
    return this.gameTimeMs;
  }

  getHistory() {
    return [...this.history];
  }
}

export const EventBus = new EventBusClass();
