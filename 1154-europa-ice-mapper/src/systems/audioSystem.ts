import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AudioSystem {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'europa_ice_mapper_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_orbital.mp3',
      radar: 'assets/audio/radar_ping.wav',
      plume: 'assets/audio/plume_sample.wav',
      thinIce: 'assets/audio/thin_ice_found.wav',
      radWarn: 'assets/audio/rad_warn.wav',
      launch: 'assets/audio/launch.wav',
      complete: 'assets/audio/flyby_complete.wav',
      click: 'assets/audio/ui_click.wav',
      fail: 'assets/audio/mission_fail.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 900 });
    }
  }

  public play(
    key: 'radar' | 'plume' | 'thinIce' | 'radWarn' | 'launch' | 'complete' | 'click' | 'fail',
    opts?: { volume?: number; jitter?: number; minGapMs?: number }
  ): void {
    this.mgr.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
