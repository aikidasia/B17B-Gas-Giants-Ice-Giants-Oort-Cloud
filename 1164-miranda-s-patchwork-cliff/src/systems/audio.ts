import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SurveyAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'miranda_cliff_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/miranda_bgm.mp3',
      launch: 'assets/audio/launch.wav',
      ping: 'assets/audio/ping.wav',
      collect: 'assets/audio/collect.wav',
      hit: 'assets/audio/hit.wav',
      click: 'assets/audio/ui_click.wav',
      journal: 'assets/audio/journal_save.wav',
      thruster: 'assets/audio/thruster.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  play(key: 'launch' | 'ping' | 'collect' | 'hit' | 'click' | 'journal' | 'thruster', opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
