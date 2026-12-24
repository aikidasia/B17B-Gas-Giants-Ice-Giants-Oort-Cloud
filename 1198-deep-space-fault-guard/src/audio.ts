import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmRequested = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'dsfg_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    await this.audio.load({
      bgm: 'assets/audio/deep_space_bgm.mp3',
      bit_flip: 'assets/audio/sfx_bit_flip.wav',
      vote_ok: 'assets/audio/sfx_vote_ok.wav',
      vote_repair: 'assets/audio/sfx_vote_repair.wav',
      scrub: 'assets/audio/sfx_scrub.wav',
      safe_mode: 'assets/audio/sfx_safe_mode.wav',
      reboot: 'assets/audio/sfx_reboot.wav',
      antenna_lock: 'assets/audio/sfx_antenna_lock.wav',
      ui_click: 'assets/audio/sfx_ui_click.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
    this.loaded = true;
    if (this.bgmRequested) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  unlock(): void {
    this.audio.unlock();
    if (!this.loaded) {
      void this.preload();
    }
  }

  startBgm(): void {
    this.bgmRequested = true;
    this.unlock();
    if (this.loaded) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  playBitFlip(): void {
    if (!this.loaded) return;
    this.audio.playSfx('bit_flip', { volume: 0.72, jitter: 0.08 });
  }

  playVoteOk(): void {
    if (!this.loaded) return;
    this.audio.playSfx('vote_ok', { volume: 0.22, jitter: 0.04, minGapMs: 320 });
  }

  playVoteRepair(): void {
    if (!this.loaded) return;
    this.audio.playSfx('vote_repair', { volume: 0.62, jitter: 0.05 });
  }

  playScrub(): void {
    if (!this.loaded) return;
    this.audio.playSfx('scrub', { volume: 0.65, jitter: 0.05 });
  }

  playSafeMode(): void {
    if (!this.loaded) return;
    this.audio.playSfx('safe_mode', { volume: 0.78, minGapMs: 400 });
  }

  playReboot(): void {
    if (!this.loaded) return;
    this.audio.playSfx('reboot', { volume: 0.75 });
  }

  playAntennaLock(): void {
    if (!this.loaded) return;
    this.audio.playSfx('antenna_lock', { volume: 0.72 });
  }

  playUiClick(): void {
    if (!this.loaded) return;
    this.audio.playSfx('ui_click', { volume: 0.5, jitter: 0.04 });
  }

  playVictory(): void {
    if (!this.loaded) return;
    this.audio.playSfx('victory', { volume: 0.8 });
  }
}
