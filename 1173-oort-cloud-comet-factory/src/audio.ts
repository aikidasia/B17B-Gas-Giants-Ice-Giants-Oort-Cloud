import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'star_nudge'
  | 'galactic_tide'
  | 'frost_line'
  | 'perihelion'
  | 'jupiter_slingshot'
  | 'solar_flare'
  | 'shield_recalibrate'
  | 'ui_click';

export class ObservatoryAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.45,
      muteStorageKey: 'oort_cloud_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async init(): Promise<void> {
    try {
      const result = await this.manager.load({
        bgm: 'assets/audio/ambient_space.mp3',
      });
      this.bgmLoaded = result.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 1200 });
    }
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  setMuted(muted: boolean): void {
    this.manager.setMuted(muted);
  }

  toggleMute(): boolean {
    const next = this.manager.toggleMute();
    if (!next && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 800 });
    }
    return next;
  }

  playSfx(name: SfxName): void {
    if (this.manager.isMuted()) return;
    const ctx = this.manager.context;
    const dest = this.manager.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;

    switch (name) {
      case 'ui_click': {
        this.tone(ctx, dest, 'sine', 660, 880, now, 0.06, 0.14);
        break;
      }
      case 'star_nudge': {
        // Ethereal harmonic chime + deep gravitational sub-pulse
        this.tone(ctx, dest, 'sine', 196, 130.8, now, 0.55, 0.22);
        this.tone(ctx, dest, 'triangle', 587.33, 880, now + 0.03, 0.42, 0.16);
        this.tone(ctx, dest, 'sine', 1174.66, 1318.5, now + 0.08, 0.45, 0.1);
        break;
      }
      case 'galactic_tide': {
        this.tone(ctx, dest, 'sine', 110, 164.8, now, 0.9, 0.24);
        this.tone(ctx, dest, 'triangle', 329.63, 440, now + 0.06, 0.85, 0.14);
        this.tone(ctx, dest, 'sine', 659.25, 987.77, now + 0.12, 0.75, 0.1);
        break;
      }
      case 'frost_line': {
        // Crystalline sublimation shimmer
        this.tone(ctx, dest, 'sine', 880, 1318.5, now, 0.35, 0.14);
        this.tone(ctx, dest, 'sine', 1318.5, 1760, now + 0.08, 0.38, 0.12);
        break;
      }
      case 'perihelion': {
        // Sweeping luminous whoosh
        this.tone(ctx, dest, 'triangle', 260, 520, now, 0.4, 0.16);
        this.tone(ctx, dest, 'sine', 520, 390, now + 0.18, 0.45, 0.14);
        break;
      }
      case 'jupiter_slingshot': {
        // Deep gravity-assist bend
        this.tone(ctx, dest, 'sawtooth', 146.8, 220, now, 0.48, 0.1);
        this.tone(ctx, dest, 'sine', 293.66, 587.33, now + 0.06, 0.52, 0.18);
        break;
      }
      case 'solar_flare': {
        // Dramatic electromagnetic wave sweep
        this.tone(ctx, dest, 'sawtooth', 320, 92, now, 0.75, 0.13);
        this.tone(ctx, dest, 'triangle', 640, 180, now + 0.05, 0.65, 0.11);
        break;
      }
      case 'shield_recalibrate': {
        // Crisp affirmative telemetry lock
        this.tone(ctx, dest, 'sine', 523.25, 659.25, now, 0.14, 0.18);
        this.tone(ctx, dest, 'sine', 659.25, 1046.5, now + 0.11, 0.28, 0.2);
        break;
      }
    }
  }

  private tone(
    ctx: AudioContext,
    dest: AudioNode,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.03, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  dispose(): void {
    this.manager.dispose();
  }
}
