import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'scan_chime'
  | 'scan_complete'
  | 'ion_boost'
  | 'geyser_blast'
  | 'launch'
  | 'capture_success'
  | 'ui_click'
  | 'roche_shatter';

class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: 'triton_sim_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      ambient_space: 'assets/audio/ambient_space.mp3',
      scan_chime: 'assets/audio/sfx_scan_chime.wav',
      scan_complete: 'assets/audio/sfx_scan_complete.wav',
      ion_boost: 'assets/audio/sfx_ion_boost.wav',
      geyser_blast: 'assets/audio/sfx_geyser_blast.wav',
      launch: 'assets/audio/sfx_launch.wav',
      capture_success: 'assets/audio/sfx_capture_success.wav',
      ui_click: 'assets/audio/sfx_ui_click.wav',
      roche_shatter: 'assets/audio/sfx_roche_shatter.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('ambient_space', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }): void {
    this.mgr.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const gameAudio = new GameAudio();
