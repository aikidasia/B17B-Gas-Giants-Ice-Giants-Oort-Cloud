import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private manager: AudioManager;
  private initialized = false;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private humFilter: BiquadFilterNode | null = null;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'saturn_hexagon_muted',
      defaultSfxMinGapMs: 40
    });
  }

  public unlockAndStart(): void {
    this.manager.unlock();
    if (!this.initialized) {
      this.initialized = true;
      void this.manager
        .load({
          bgm: 'assets/audio/lab_ambient.mp3',
          click: 'assets/audio/sfx_click.wav',
          tick: 'assets/audio/sfx_tick.wav',
          lockin: 'assets/audio/sfx_lockin.wav',
          ripple: 'assets/audio/sfx_ripple.wav',
          popup: 'assets/audio/sfx_popup.wav',
          milestone: 'assets/audio/sfx_milestone.wav'
        })
        .then(() => {
          this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 700 });
        });
      this.setupFluidHum();
    }
  }

  private setupFluidHum(): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.humOsc) return;
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 82;
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.value = 0.0;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(sfxBus);
      osc.start();
      this.humOsc = osc;
      this.humFilter = filter;
      this.humGain = gain;
    } catch {
      // Ignore if audio context is unavailable in headless environments
    }
  }

  public updateFluidHum(spinRate: number, coherence: number, active: boolean): void {
    const ctx = this.manager.context;
    if (!ctx || !this.humOsc || !this.humGain || !this.humFilter) return;
    const now = ctx.currentTime;
    const targetFreq = 65 + (spinRate / 100) * 95;
    const targetGain = active && !this.manager.isMuted() ? 0.028 + coherence * 0.032 : 0;
    this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
    this.humFilter.frequency.setTargetAtTime(140 + coherence * 260, now, 0.1);
    this.humGain.gain.setTargetAtTime(targetGain, now, 0.12);
  }

  public playClick(): void {
    this.manager.playSfx('click', { volume: 0.55, rate: 1.0, jitter: 0.04, minGapMs: 35 });
  }

  public playTick(pitchFactor = 1.0): void {
    this.manager.playSfx('tick', { volume: 0.32, rate: 0.85 + pitchFactor * 0.35, minGapMs: 45 });
  }

  public playLockIn(): void {
    this.manager.playSfx('lockin', { volume: 0.78, minGapMs: 250 });
  }

  public playRipple(): void {
    this.manager.playSfx('ripple', { volume: 0.72, minGapMs: 250 });
  }

  public playPopup(): void {
    this.manager.playSfx('popup', { volume: 0.5, minGapMs: 120 });
  }

  public playMilestone(): void {
    this.manager.playSfx('milestone', { volume: 0.75, minGapMs: 300 });
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (this.humGain && this.manager.context) {
      this.humGain.gain.setTargetAtTime(muted ? 0 : 0.03, this.manager.context.currentTime, 0.06);
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
