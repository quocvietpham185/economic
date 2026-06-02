import { create } from 'zustand';
import { EventBus } from './EventBus';

export type RenderQuality = 'high' | 'medium' | 'low';

interface PerformanceState {
  fps: number;
  quality: RenderQuality;
  samples: number;
}

export const usePerformanceStore = create<PerformanceState>(() => ({
  fps: 60,
  quality: 'high',
  samples: 0,
}));

export class PerformanceMonitor {
  private lastSampleAt = performance.now();
  private frames = 0;
  private quality: RenderQuality = 'high';
  private dpr = Math.min(window.devicePixelRatio, 2);

  frame(renderer: { setPixelRatio: (ratio: number) => void }) {
    this.frames += 1;
    const now = performance.now();
    if (now - this.lastSampleAt < 1000) return;

    const fps = Math.round((this.frames * 1000) / (now - this.lastSampleAt));
    this.frames = 0;
    this.lastSampleAt = now;
    const nextQuality = this.resolveQuality(fps);

    if (nextQuality !== this.quality) {
      this.quality = nextQuality;
      this.dpr = nextQuality === 'high' ? Math.min(window.devicePixelRatio, 2) : nextQuality === 'medium' ? 1.25 : 1;
      renderer.setPixelRatio(this.dpr);
      EventBus.emit('performance.quality_changed', { quality: nextQuality, fps }, 'PerformanceMonitor');
      EventBus.emit(
        'notification.push',
        {
          title: 'Tự điều chỉnh đồ họa',
          message: `FPS ${fps}. Chất lượng render chuyển sang ${nextQuality}.`,
          variant: 'info',
        },
        'PerformanceMonitor',
      );
    }

    usePerformanceStore.setState((state) => ({ fps, quality: this.quality, samples: state.samples + 1 }));
    EventBus.emit('performance.sample', { fps, quality: this.quality }, 'PerformanceMonitor');
  }

  getTargetFrameInterval() {
    return this.quality === 'low' ? 1000 / 30 : this.quality === 'medium' ? 1000 / 45 : 1000 / 60;
  }

  private resolveQuality(fps: number): RenderQuality {
    if (fps < 34) return 'low';
    if (fps < 50) return 'medium';
    if (fps > 56) return 'high';
    return this.quality;
  }
}
