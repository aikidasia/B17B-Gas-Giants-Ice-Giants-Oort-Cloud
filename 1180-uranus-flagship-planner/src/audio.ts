import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'click'
  | 'beep'
  | 'launch'
  | 'slingshot'
  | 'card'
  | 'alert'
  | 'probe'
  | 'milestone';

export class MissionAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'uranus_flagship_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_mission.mp3',
      click: 'assets/audio/sfx_click.wav',
      beep: 'assets/audio/sfx_beep.wav',
      launch: 'assets/audio/sfx_launch.wav',
      slingshot: 'assets/audio/sfx_slingshot.wav',
      card: 'assets/audio/sfx_card.wav',
      alert: 'assets/audio/sfx_alert.wav',
      probe: 'assets/audio/sfx_probe.wav',
      milestone: 'assets/audio/sfx_milestone.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  public play(name: SfxName, volume?: number): void {
    this.audio.unlock();
    this.audio.playSfx(name, { volume });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
