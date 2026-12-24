import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_cosmos.mp3',
  toggle: 'assets/audio/sfx_toggle.wav',
  scan: 'assets/audio/sfx_scan.wav',
  stamp_ok: 'assets/audio/sfx_stamp_ok.wav',
  confetti: 'assets/audio/sfx_confetti.wav',
  error: 'assets/audio/sfx_error.wav',
  spin: 'assets/audio/sfx_spin.wav',
  waypoint: 'assets/audio/sfx_waypoint.wav',
  tierup: 'assets/audio/sfx_tierup.wav',
  popup: 'assets/audio/sfx_popup.wav'
};

class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'kuiper_zoo_muted',
      defaultSfxMinGapMs: 45
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load(TRACKS)
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
          }
        })
        .catch(() => {
          // Graceful no-op if audio fails in headless environment
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 400 });
    }
  }

  public playSfx(
    key: 'toggle' | 'scan' | 'stamp_ok' | 'confetti' | 'error' | 'spin' | 'waypoint' | 'tierup' | 'popup',
    rate = 1.0
  ): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, { rate, jitter: 0.03 });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const sound = new SoundController();
