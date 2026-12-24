import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'star_select'
  | 'star_lock'
  | 'star_mismatch'
  | 'thruster'
  | 'glare_alert'
  | 'science_capture'
  | 'mission_complete'
  | 'ui_click';

const AUDIO_FILES: Record<string, string> = {
  bgm: 'assets/audio/bgm_deep_space.mp3',
  star_select: 'assets/audio/sfx_star_select.wav',
  star_lock: 'assets/audio/sfx_star_lock.wav',
  star_mismatch: 'assets/audio/sfx_star_mismatch.wav',
  thruster: 'assets/audio/sfx_thruster.wav',
  glare_alert: 'assets/audio/sfx_glare_alert.wav',
  science_capture: 'assets/audio/sfx_science_capture.wav',
  mission_complete: 'assets/audio/sfx_mission_complete.wav',
  ui_click: 'assets/audio/sfx_ui_click.wav',
};

export class SpaceAudioController {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private wheelOsc: OscillatorNode | null = null;
  private wheelGain: GainNode | null = null;
  private wheelFilter: BiquadFilterNode | null = null;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'star_tracker_cmd_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load(AUDIO_FILES);
    } catch {
      // Non-fatal if audio fails in headless environment
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
    this.ensureWheelHumNode();
  }

  private ensureWheelHumNode(): void {
    if (this.wheelOsc || !this.mgr.context || !this.mgr.sfxGain) return;
    try {
      const ctx = this.mgr.context;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = 110;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 260;
      filter.Q.value = 2.4;

      const gain = ctx.createGain();
      gain.gain.value = 0.0;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.mgr.sfxGain);
      osc.start();

      this.wheelOsc = osc;
      this.wheelFilter = filter;
      this.wheelGain = gain;
    } catch {
      // Ignore if AudioContext not yet active
    }
  }

  /** Smoothly modulates subtle gyroscope reaction wheel hum based on combined wheel RPM */
  updateWheelHum(wheelX: number, wheelY: number, isTorquing: boolean, active: boolean): void {
    if (!this.wheelOsc || !this.wheelGain || !this.wheelFilter || !this.mgr.context) return;
    const now = this.mgr.context.currentTime;
    const speedMag = Math.min(1, Math.hypot(wheelX, wheelY) / 110);
    if (!active || (speedMag < 0.05 && !isTorquing)) {
      this.wheelGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }
    const targetFreq = 95 + speedMag * 210 + (isTorquing ? 35 : 0);
    const targetGain = Math.min(0.085, speedMag * 0.045 + (isTorquing ? 0.032 : 0));
    this.wheelOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
    this.wheelFilter.frequency.setTargetAtTime(targetFreq * 1.8, now, 0.06);
    this.wheelGain.gain.setTargetAtTime(targetGain, now, 0.07);
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; minGapMs?: number }): void {
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    try {
      this.wheelOsc?.stop();
    } catch {
      // ignore
    }
    this.wheelOsc = null;
    this.wheelGain = null;
    this.wheelFilter = null;
    this.mgr.dispose();
  }
}
