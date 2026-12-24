import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class MuseumAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'saturn_oddity_moons_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/museum_cosmic_bgm.mp3',
        pickup: 'assets/audio/sfx_pickup.wav',
        correct: 'assets/audio/sfx_correct.wav',
        rewind: 'assets/audio/sfx_rewind.wav',
        levelup: 'assets/audio/sfx_levelup.wav',
        scan: 'assets/audio/sfx_scan.wav',
        click: 'assets/audio/sfx_click.wav',
        tick: 'assets/audio/sfx_conveyor_tick.wav',
      });
    } catch {
      // Audio failure is non-fatal
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  playPickup(): void {
    this.audio.playSfx('pickup', { volume: 0.65, jitter: 0.08 });
  }

  playCorrect(streak: number): void {
    const rate = Math.min(1.28, 0.96 + streak * 0.04);
    this.audio.playSfx('correct', { volume: 0.72, rate });
  }

  playRewind(): void {
    this.audio.playSfx('rewind', { volume: 0.65 });
  }

  playLevelUp(): void {
    this.audio.playSfx('levelup', { volume: 0.8 });
  }

  playScan(): void {
    this.audio.playSfx('scan', { volume: 0.6 });
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.05 });
  }

  playTick(): void {
    this.audio.playSfx('tick', { volume: 0.28, minGapMs: 300 });
  }

  dispose(): void {
    this.audio.dispose();
  }
}
