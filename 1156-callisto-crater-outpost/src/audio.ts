import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'select'
  | 'build'
  | 'upgrade'
  | 'launch'
  | 'upload'
  | 'storm_warn'
  | 'power_low'
  | 'victory';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/callisto_bgm.mp3',
  select: 'assets/audio/sfx_select.wav',
  build: 'assets/audio/sfx_build.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
  launch: 'assets/audio/sfx_launch.wav',
  upload: 'assets/audio/sfx_upload.wav',
  storm_warn: 'assets/audio/sfx_storm_warn.wav',
  power_low: 'assets/audio/sfx_power_low.wav',
  victory: 'assets/audio/sfx_victory.wav',
};

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'callisto_outpost_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(AUDIO_TRACKS);
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number }): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
