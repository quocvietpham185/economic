import { EventBus } from './EventBus';

type MusicMode = 'arena' | 'market' | 'trading' | 'crisis' | 'victory';

class AudioEngineClass {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicOsc: OscillatorNode | null = null;
  private musicGain: GainNode | null = null;
  private enabled = false;
  private mode: MusicMode = 'arena';
  private bootstrapped = false;

  bootstrap() {
    if (this.bootstrapped) return;
    this.bootstrapped = true;

    window.addEventListener(
      'pointerdown',
      () => {
        void this.enable();
      },
      { once: true },
    );

    EventBus.on('scene.changed', (event) => {
      const payload = event.payload as { game?: string };
      const mode: MusicMode =
        payload.game === 'sanHOSE'
          ? 'trading'
          : payload.game === 'phienCho'
            ? 'market'
            : 'arena';
      this.setMusicMode(mode);
    });

    EventBus.on('scene.phase.changed', (event) => {
      const payload = event.payload as { phase?: string };
      if (payload.phase === 'crisis') this.setMusicMode('crisis');
      if (payload.phase === 'victory') this.playFanfare();
    });

    EventBus.on('trade.executed', () => this.playTradeSfx(true));
    EventBus.on('trade.rejected', () => this.playTradeSfx(false));
    EventBus.on('mentor.teaching_moment', () => this.playMentorCue());
  }

  async enable() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.12;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.enabled = true;
    this.startMusic();
  }

  setMusicMode(mode: MusicMode) {
    this.mode = mode;
    if (!this.enabled) return;
    this.startMusic();
  }

  private startMusic() {
    if (!this.ctx || !this.master) return;
    this.musicOsc?.stop();
    this.musicGain?.disconnect();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const frequency = {
      arena: 98,
      market: 130.81,
      trading: 110,
      crisis: 73.42,
      victory: 196,
    }[this.mode];

    osc.type = this.mode === 'crisis' ? 'sawtooth' : 'triangle';
    osc.frequency.value = frequency;
    gain.gain.value = this.mode === 'crisis' ? 0.035 : 0.025;
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    this.musicOsc = osc;
    this.musicGain = gain;
  }

  private playTone(freq: number, duration = 0.12, type: OscillatorType = 'sine', volume = 0.18) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  private playTradeSfx(success: boolean) {
    if (success) {
      this.playTone(880, 0.08, 'square', 0.1);
      window.setTimeout(() => this.playTone(1174, 0.08, 'square', 0.08), 70);
    } else {
      this.playTone(160, 0.18, 'sawtooth', 0.12);
    }
  }

  private playMentorCue() {
    this.playTone(523.25, 0.08, 'triangle', 0.09);
    window.setTimeout(() => this.playTone(659.25, 0.1, 'triangle', 0.08), 80);
  }

  private playFanfare() {
    this.setMusicMode('victory');
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
      window.setTimeout(() => this.playTone(freq, 0.18, 'triangle', 0.11), index * 95);
    });
  }
}

export const AudioEngine = new AudioEngineClass();
