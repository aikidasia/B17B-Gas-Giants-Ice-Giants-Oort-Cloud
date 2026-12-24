import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'lock'
  | 'spectra'
  | 'flare_warn'
  | 'flare_hit'
  | 'puzzle_win'
  | 'click';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'comet_tail_nav_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/space_bgm.mp3',
      lock: 'assets/audio/sfx_lock.wav',
      spectra: 'assets/audio/sfx_spectra.wav',
      flare_warn: 'assets/audio/sfx_flare_warn.wav',
      flare_hit: 'assets/audio/sfx_flare_hit.wav',
      puzzle_win: 'assets/audio/sfx_puzzle_win.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.audio.unlock();
    this.audio.playSfx(key, opts);
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted && this.bgmStarted) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 300 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
