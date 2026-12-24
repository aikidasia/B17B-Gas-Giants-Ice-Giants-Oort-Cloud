import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'launch'
  | 'advance'
  | 'breakthrough'
  | 'hazard'
  | 'repair'
  | 'victory';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_space.mp3',
  click: 'assets/audio/ui_click.wav',
  launch: 'assets/audio/launch_probe.wav',
  advance: 'assets/audio/year_advance.wav',
  breakthrough: 'assets/audio/breakthrough.wav',
  hazard: 'assets/audio/hazard_alert.wav',
  repair: 'assets/audio/repair_probe.wav',
  victory: 'assets/audio/victory.wav',
};

export class SoundController {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.7,
      muteStorageKey: 'chm_audio_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public async unlockAndStartBgm(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.manager.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public play(key: SfxKey): void {
    if (!this.loaded) return;
    this.manager.playSfx(key, { volume: 0.72, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }
}
