import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'scan'
  | 'discovery'
  | 'aurora'
  | 'radiation'
  | 'thruster'
  | 'puzzleClick'
  | 'puzzleSuccess'
  | 'uiClick';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_cosmic.mp3',
  scan: 'assets/audio/scan_ping.wav',
  discovery: 'assets/audio/discovery_chime.wav',
  aurora: 'assets/audio/aurora_shimmer.wav',
  radiation: 'assets/audio/radiation_crackle.wav',
  thruster: 'assets/audio/thruster_pulse.wav',
  puzzleClick: 'assets/audio/puzzle_click.wav',
  puzzleSuccess: 'assets/audio/puzzle_success.wav',
  uiClick: 'assets/audio/ui_click.wav',
};

export class AudioSystem {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'juno_polar_plunge_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async unlockAndStartBgm(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }): void {
    if (!this.loaded) return;
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
