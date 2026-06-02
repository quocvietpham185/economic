import { EventBus } from './EventBus';

class TimeEngineClass {
  private startedAt = Date.now();
  private gameTimeMs = 0;
  private speed = 60;
  private intervalId: number | null = null;
  private lastRealTick = Date.now();

  start() {
    if (this.intervalId !== null) return;
    this.lastRealTick = Date.now();
    this.intervalId = window.setInterval(() => this.tick(), 1000);
    document.addEventListener('visibilitychange', this.handleVisibility);
  }

  stop() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    document.removeEventListener('visibilitychange', this.handleVisibility);
  }

  setSpeed(speed: number) {
    this.speed = Math.max(1, Math.min(speed, 600));
  }

  getSnapshot() {
    return {
      startedAt: this.startedAt,
      realNow: Date.now(),
      gameTimeMs: this.gameTimeMs,
      speed: this.speed,
      gameHour: Math.floor((this.gameTimeMs / 3_600_000) % 24),
    };
  }

  schedule(delayGameMs: number, callback: () => void) {
    const target = this.gameTimeMs + delayGameMs;
    const unsubscribe = EventBus.on('time.tick', () => {
      if (this.gameTimeMs >= target) {
        unsubscribe();
        callback();
      }
    });
    return unsubscribe;
  }

  private tick() {
    const now = Date.now();
    const realDeltaMs = now - this.lastRealTick;
    this.lastRealTick = now;
    this.gameTimeMs += realDeltaMs * this.speed;
    EventBus.setGameTime(this.gameTimeMs);
    EventBus.emit('time.tick', this.getSnapshot(), 'TimeEngine');
  }

  private handleVisibility = () => {
    this.lastRealTick = Date.now();
    EventBus.emit(
      'notification.push',
      {
        title: document.hidden ? 'Tạm dừng nhịp mô phỏng' : 'Tiếp tục mô phỏng',
        message: document.hidden ? 'Tab ẩn, clock sẽ giữ nhịp an toàn.' : 'Clock đã đồng bộ lại.',
        variant: 'info',
      },
      'TimeEngine',
    );
  };
}

export const TimeEngine = new TimeEngineClass();
