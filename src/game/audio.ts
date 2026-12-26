import type { AudioSettings } from './types';

/**
 * Offline-first local Web Audio synthesizer for all Ludo sound effects & background music.
 * Requires zero external audio files or CDN fetches.
 */
class LudoAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private settings: AudioSettings = {
    soundEnabled: true,
    musicEnabled: false,
    volume: 0.7,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateSettings(next: AudioSettings): void {
    this.settings = { ...next };
    if (next.musicEnabled && next.volume > 0) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && this.settings.musicEnabled && this.settings.volume > 0) {
      this.startMusic();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainScale = 0.25,
    delay = 0,
    endFreq?: number
  ): void {
    if (!this.settings.soundEnabled || this.settings.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    const peak = Math.max(0.001, gainScale * this.settings.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(540, 0.06, 'triangle', 0.16, 0, 380);
  }

  public playDiceRoll(): void {
    if (!this.settings.soundEnabled || this.settings.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Tactile rattle clicks simulating wooden/acrylic die tumbling
    const offsets = [0, 0.07, 0.14, 0.22, 0.31, 0.41];
    offsets.forEach((off, i) => {
      const pitch = 240 + Math.random() * 190 + i * 18;
      this.playTone(pitch, 0.048, 'square', 0.09, off, pitch * 0.6);
    });
    // Settle thud
    this.playTone(180, 0.09, 'sine', 0.2, 0.48, 95);
  }

  public playStep(): void {
    this.playTone(420, 0.075, 'sine', 0.17, 0, 560);
  }

  public playRelease(): void {
    this.playTone(392, 0.09, 'triangle', 0.18, 0);
    this.playTone(523.25, 0.12, 'triangle', 0.2, 0.07);
    this.playTone(659.25, 0.16, 'triangle', 0.22, 0.14);
  }

  public playCapture(): void {
    this.playTone(340, 0.12, 'sawtooth', 0.18, 0, 120);
    this.playTone(210, 0.22, 'square', 0.14, 0.06, 75);
    this.playTone(587.33, 0.12, 'triangle', 0.16, 0.16);
  }

  public playSafe(): void {
    this.playTone(523.25, 0.12, 'sine', 0.15, 0);
    this.playTone(783.99, 0.18, 'sine', 0.14, 0.08);
  }

  public playHomeFinish(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.22, idx * 0.075);
    });
  }

  public playWin(): void {
    const melody: Array<[number, number, number]> = [
      [523.25, 0, 0.18],
      [659.25, 0.14, 0.18],
      [783.99, 0.28, 0.18],
      [1046.5, 0.44, 0.34],
      [783.99, 0.72, 0.16],
      [1046.5, 0.88, 0.55],
    ];
    for (const [freq, delay, dur] of melody) {
      this.playTone(freq, dur, 'triangle', 0.24, delay);
      this.playTone(freq / 2, dur, 'sine', 0.1, delay);
    }
  }

  public startMusic(): void {
    if (this.musicTimer !== null || !this.settings.musicEnabled || this.settings.volume <= 0) {
      return;
    }
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66];
    this.musicTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled || this.settings.volume <= 0) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const note = scale[this.musicStep % scale.length];
      this.musicStep += 1;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      const peak = Math.max(0.001, 0.032 * this.settings.volume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.68);
    }, 720);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioEngine = new LudoAudioEngine();
