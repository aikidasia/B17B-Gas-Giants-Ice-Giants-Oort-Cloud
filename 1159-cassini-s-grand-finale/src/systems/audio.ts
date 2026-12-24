import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private thrusterOsc: OscillatorNode | null = null;
  private thrusterGain: GainNode | null = null;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muteStorageKey: 'cassini_muted',
      defaultSfxMinGapMs: 45
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_saturn_orbit.mp3',
      deflect: 'assets/audio/sfx_deflect.wav',
      hull_hit: 'assets/audio/sfx_hull_hit.wav',
      telemetry_lock: 'assets/audio/sfx_telemetry_lock.wav',
      storm_static: 'assets/audio/sfx_storm_static.wav',
      dive_complete: 'assets/audio/sfx_dive_complete.wav',
      ui_click: 'assets/audio/sfx_ui_click.wav',
      launch: 'assets/audio/sfx_launch.wav',
      plunge: 'assets/audio/sfx_plunge.wav'
    });
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    this.ensureThrusterSynth();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.45, fadeMs: 900 });
    }
  }

  private ensureThrusterSynth(): void {
    const ctx = this.mgr.context;
    const sfxGain = this.mgr.sfxGain;
    if (!ctx || !sfxGain || this.thrusterOsc) return;
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 68;
      filter.type = 'lowpass';
      filter.frequency.value = 190;
      gain.gain.value = 0.0;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(sfxGain);
      osc.start();
      this.thrusterOsc = osc;
      this.thrusterGain = gain;
    } catch {
      // Ignore if AudioContext cannot start yet
    }
  }

  public setThrusterIntensity(intensity: number): void {
    if (!this.thrusterGain || !this.thrusterOsc || !this.mgr.context) return;
    const clamped = Math.max(0, Math.min(1, intensity));
    const now = this.mgr.context.currentTime;
    this.thrusterGain.gain.setTargetAtTime(clamped * 0.085, now, 0.05);
    this.thrusterOsc.frequency.setTargetAtTime(62 + clamped * 44, now, 0.06);
  }

  public playDeflect(): void {
    this.mgr.playSfx('deflect', { volume: 0.65, jitter: 0.08, minGapMs: 60 });
  }

  public playHullHit(): void {
    this.mgr.playSfx('hull_hit', { volume: 0.78, jitter: 0.05, minGapMs: 140 });
  }

  public playTelemetryLock(): void {
    this.mgr.playSfx('telemetry_lock', { volume: 0.45, minGapMs: 900 });
  }

  public playStormStatic(): void {
    this.mgr.playSfx('storm_static', { volume: 0.42, minGapMs: 850 });
  }

  public playDiveComplete(): void {
    this.mgr.playSfx('dive_complete', { volume: 0.75, minGapMs: 300 });
  }

  public playUiClick(): void {
    this.mgr.playSfx('ui_click', { volume: 0.55, minGapMs: 40 });
  }

  public playLaunch(): void {
    this.mgr.playSfx('launch', { volume: 0.72, minGapMs: 200 });
  }

  public playPlunge(): void {
    this.mgr.playSfx('plunge', { volume: 0.72, minGapMs: 500 });
  }

  public toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
