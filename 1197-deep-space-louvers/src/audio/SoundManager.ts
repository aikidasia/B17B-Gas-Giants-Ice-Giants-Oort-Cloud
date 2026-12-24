import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'deep_space_louvers_muted',
      defaultSfxMinGapMs: 60
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_deep_space.mp3',
      louver: 'assets/audio/louver_click.wav',
      rhu_pickup: 'assets/audio/rhu_pickup.wav',
      rhu_snap: 'assets/audio/rhu_snap.wav',
      boost: 'assets/audio/battery_boost.wav',
      warning: 'assets/audio/warning_chime.wav',
      repair_step: 'assets/audio/repair_step.wav',
      repair_done: 'assets/audio/repair_complete.wav',
      phase_done: 'assets/audio/phase_complete.wav',
      ui: 'assets/audio/ui_click.wav'
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public play(key: string, volume = 1.0, rate = 1.0): void {
    this.audio.unlock();
    this.audio.playSfx(key, { volume, rate, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
