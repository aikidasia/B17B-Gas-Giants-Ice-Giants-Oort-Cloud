import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'launch'
  | 'merge'
  | 'shatter'
  | 'orbit'
  | 'scan';

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muted: initialMuted,
      muteStorageKey: 'kuiper_snowman_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async initOnGesture(): Promise<void> {
    try {
      await this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load({
          bgm: 'assets/audio/kuiper_ambient.mp3',
          click: 'assets/audio/ui_click.wav',
          launch: 'assets/audio/thruster_launch.wav',
          merge: 'assets/audio/merge_chime.wav',
          shatter: 'assets/audio/shatter_crack.wav',
          orbit: 'assets/audio/orbit_whoosh.wav',
          scan: 'assets/audio/spectrometer_ping.wav',
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 1200 });
      }
    } catch {
      // Ignore audio errors in restricted headless environments
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number }): void {
    if (!this.loaded) return;
    try {
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 0.7,
        rate: opts?.rate ?? 1.0,
        jitter: 0.04,
      });
    } catch {
      // Non-fatal
    }
  }

  toggleMute(): boolean {
    const next = this.mgr.toggleMute();
    return next;
  }

  setMuted(muted: boolean): void {
    this.mgr.setMuted(muted);
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
