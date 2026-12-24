import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.68,
      muteStorageKey: 'cosmic_channel_mixer_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_space_lab.mp3',
      click: 'assets/audio/sfx_click.wav',
      slider: 'assets/audio/sfx_slider.wav',
      lock: 'assets/audio/sfx_lock.wav',
      chime: 'assets/audio/sfx_chime.wav',
      blink: 'assets/audio/sfx_blink.wav',
      popup: 'assets/audio/sfx_popup.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  playClick(): void {
    this.audio.unlock();
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.04, minGapMs: 30 });
  }

  playSliderTick(): void {
    this.audio.unlock();
    this.audio.playSfx('slider', { volume: 0.32, jitter: 0.06, minGapMs: 55 });
  }

  playLock(): void {
    this.audio.unlock();
    this.audio.playSfx('lock', { volume: 0.65, minGapMs: 120 });
  }

  playChime(): void {
    this.audio.unlock();
    this.audio.playSfx('chime', { volume: 0.78, minGapMs: 250 });
  }

  playBlink(): void {
    this.audio.unlock();
    this.audio.playSfx('blink', { volume: 0.5, minGapMs: 60 });
  }

  playPopup(): void {
    this.audio.unlock();
    this.audio.playSfx('popup', { volume: 0.52, minGapMs: 100 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
