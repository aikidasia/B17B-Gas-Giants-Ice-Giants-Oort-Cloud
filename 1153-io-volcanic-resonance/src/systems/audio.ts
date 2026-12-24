import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'io_volcanic_resonance_muted',
      defaultSfxMinGapMs: 65,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    await this.audio.load({
      bgm: 'assets/audio/bgm_io_ambient.mp3',
      success: 'assets/audio/sfx_success.wav',
      click: 'assets/audio/sfx_click.wav',
      alert: 'assets/audio/sfx_alert.wav',
      eruption: 'assets/audio/sfx_eruption.wav',
      shield: 'assets/audio/sfx_shield.wav',
      damage: 'assets/audio/sfx_damage.wav',
    });
    this.loaded = true;
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  playSuccess(): void {
    this.audio.playSfx('success', { volume: 0.85, minGapMs: 120 });
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.45, jitter: 0.06, minGapMs: 50 });
  }

  playAlert(): void {
    this.audio.playSfx('alert', { volume: 0.65, minGapMs: 300 });
  }

  playEruption(): void {
    this.audio.playSfx('eruption', { volume: 0.55, jitter: 0.08, minGapMs: 400 });
  }

  playShield(): void {
    this.audio.playSfx('shield', { volume: 0.65, minGapMs: 250 });
  }

  playDamage(): void {
    this.audio.playSfx('damage', { volume: 0.72, minGapMs: 250 });
  }

  toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
