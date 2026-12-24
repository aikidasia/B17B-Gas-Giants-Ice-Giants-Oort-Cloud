import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private bgmStarted = false;
  private loaded = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: 'solar_probe_architect_muted',
      defaultSfxMinGapMs: 30,
    });
  }

  public async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/bgm_blueprint.mp3',
      });
    } catch {
      // BGM file optional fallback
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 900 });
    }
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  private synthTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.22,
    delay = 0,
  ): void {
    if (this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.synthTone(680, 920, 0.055, 'triangle', 0.16);
  }

  public playSnap(): void {
    this.synthTone(320, 640, 0.075, 'triangle', 0.22, 0);
    this.synthTone(960, 1280, 0.09, 'sine', 0.18, 0.045);
  }

  public playRemove(): void {
    this.synthTone(520, 240, 0.095, 'triangle', 0.18);
  }

  public playError(): void {
    this.synthTone(220, 150, 0.14, 'sawtooth', 0.14, 0);
    this.synthTone(180, 120, 0.18, 'sawtooth', 0.14, 0.11);
  }

  public playRadarPing(): void {
    this.synthTone(1120, 1120, 0.16, 'sine', 0.15);
    this.synthTone(1680, 1680, 0.12, 'sine', 0.09, 0.05);
  }

  public playStagePass(): void {
    this.synthTone(523.25, 523.25, 0.09, 'triangle', 0.16, 0);
    this.synthTone(783.99, 783.99, 0.14, 'sine', 0.18, 0.06);
  }

  public playStageFail(): void {
    this.synthTone(260, 195, 0.2, 'sawtooth', 0.15, 0);
  }

  public playLaunch(): void {
    this.synthTone(110, 440, 0.45, 'sawtooth', 0.14, 0);
    this.synthTone(220, 880, 0.4, 'triangle', 0.14, 0.08);
  }

  public playSuccess(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.synthTone(n, n, 0.28, 'triangle', 0.2, idx * 0.09);
      this.synthTone(n * 2, n * 2, 0.22, 'sine', 0.08, idx * 0.09);
    });
  }
}
