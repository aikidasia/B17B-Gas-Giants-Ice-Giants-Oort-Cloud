import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'card_snap'
  | 'ui_click'
  | 'match_correct'
  | 'hint_gentle'
  | 'zone_unlock'
  | 'orrery_fanfare';

class AtlasAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'cosmic_atlas_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/cosmic_atlas_bgm.mp3',
      card_snap: 'assets/audio/card_snap.wav',
      ui_click: 'assets/audio/ui_click.wav',
      match_correct: 'assets/audio/match_correct.wav',
      hint_gentle: 'assets/audio/hint_gentle.wav',
      zone_unlock: 'assets/audio/zone_unlock.wav',
      orrery_fanfare: 'assets/audio/orrery_fanfare.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playSfx(key: SfxKey, rate = 1.0): void {
    this.manager.unlock();
    this.manager.playSfx(key, { rate, jitter: 0.03 });
  }

  toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const atlasAudio = new AtlasAudio();
