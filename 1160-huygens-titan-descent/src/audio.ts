import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class MissionAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'huygens_titan_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/titan_descent_bgm.mp3',
      chute: 'assets/audio/sfx_chute_deploy.wav',
      lock: 'assets/audio/sfx_sensor_lock.wav',
      static: 'assets/audio/sfx_thermal_static.wav',
      impact: 'assets/audio/sfx_penetrometer_thud.wav',
      success: 'assets/audio/sfx_success.wav',
      warn: 'assets/audio/sfx_warning.wav',
      click: 'assets/audio/sfx_ui_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.mgr.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 800 });
      }
    });
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  playChute(): void { this.mgr.playSfx('chute', { volume: 0.85 }); }
  playLock(): void { this.mgr.playSfx('lock', { volume: 0.6, minGapMs: 350 }); }
  playThermalStatic(): void { this.mgr.playSfx('static', { volume: 0.7, minGapMs: 400 }); }
  playImpact(): void { this.mgr.playSfx('impact', { volume: 0.9 }); }
  playSuccess(): void { this.mgr.playSfx('success', { volume: 0.75 }); }
  playWarn(): void { this.mgr.playSfx('warn', { volume: 0.6, minGapMs: 250 }); }
  playClick(): void { this.mgr.playSfx('click', { volume: 0.45, minGapMs: 60 }); }
}
