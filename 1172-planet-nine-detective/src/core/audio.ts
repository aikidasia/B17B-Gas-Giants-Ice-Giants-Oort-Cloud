import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'ping'
  | 'anomaly'
  | 'filter'
  | 'gravity'
  | 'scan'
  | 'modal'
  | 'victory';

export class ObservatoryAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'p9_detective_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/observatory_ambient.mp3',
      click: 'assets/audio/sfx_click.wav',
      ping: 'assets/audio/sfx_radar_ping.wav',
      anomaly: 'assets/audio/sfx_anomaly_found.wav',
      filter: 'assets/audio/sfx_static_filter.wav',
      gravity: 'assets/audio/sfx_gravity_hum.wav',
      scan: 'assets/audio/sfx_sector_scan.wav',
      modal: 'assets/audio/sfx_modal.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  setMuted(muted: boolean): void {
    this.manager.setMuted(muted);
  }

  dispose(): void {
    this.manager.dispose();
  }
}
