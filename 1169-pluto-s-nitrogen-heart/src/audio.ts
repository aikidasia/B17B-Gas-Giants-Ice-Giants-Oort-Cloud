import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const SFX_TRACKS = {
  bgm: 'assets/audio/pluto_ambient.mp3',
  chime: 'assets/audio/docent_chime.wav',
  click: 'assets/audio/ui_click.wav',
  tick: 'assets/audio/slider_tick.wav',
  lock: 'assets/audio/scan_lock.wav',
  freeze: 'assets/audio/freeze_alert.wav',
} as const;

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'pluto_heart_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async initAndUnlock(): Promise<void> {
    this.audio.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.audio.load(SFX_TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playClick(): void {
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.04, minGapMs: 40 });
  }

  public playTick(): void {
    this.audio.playSfx('tick', { volume: 0.38, jitter: 0.06, minGapMs: 65 });
  }

  public playDocentChime(): void {
    this.audio.playSfx('chime', { volume: 0.85, minGapMs: 180 });
  }

  public playScanLock(): void {
    this.audio.playSfx('lock', { volume: 0.75, minGapMs: 150 });
  }

  public playFreezeAlert(): void {
    this.audio.playSfx('freeze', { volume: 0.85, minGapMs: 500 });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
