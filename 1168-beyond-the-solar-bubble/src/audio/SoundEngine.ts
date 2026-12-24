import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private pitchEnabled = true;

  // Real-time Plasma-Wave Pitch-Shift Synthesizer nodes (attached to audio.context -> audio.sfxGain)
  private plasmaOscMain: OscillatorNode | null = null;
  private plasmaOscHarm: OscillatorNode | null = null;
  private plasmaLfo: OscillatorNode | null = null;
  private plasmaLfoGain: GainNode | null = null;
  private plasmaFilter: BiquadFilterNode | null = null;
  private plasmaGain: GainNode | null = null;
  private plasmaRunning = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muteStorageKey: 'beyond_solar_bubble_mute',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/heliosphere_bgm.mp3',
      click: 'assets/audio/sfx_click.wav',
      calibrate: 'assets/audio/sfx_calibrate.wav',
      shieldOn: 'assets/audio/sfx_shield_on.wav',
      deflect: 'assets/audio/sfx_deflect.wav',
      hit: 'assets/audio/sfx_hit.wav',
      pickup: 'assets/audio/sfx_pickup.wav',
      discovery: 'assets/audio/sfx_discovery.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.4, fadeMs: 650 });
    }
    this.ensurePlasmaSynth();
  }

  public playSfx(
    key: 'click' | 'calibrate' | 'shieldOn' | 'deflect' | 'hit' | 'pickup' | 'discovery',
    rate = 1.0
  ): void {
    this.audio.unlock();
    this.audio.playSfx(key, { rate, jitter: 0.03 });
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    const next = this.audio.toggleMute();
    if (next) {
      this.setPlasmaWaveTarget(0.4, 0, false);
    }
    return next;
  }

  public isPitchAudioEnabled(): boolean {
    return this.pitchEnabled;
  }

  public togglePitchAudio(): boolean {
    this.pitchEnabled = !this.pitchEnabled;
    if (!this.pitchEnabled) {
      this.setPlasmaWaveTarget(0.4, 0, false);
    }
    return this.pitchEnabled;
  }

  private ensurePlasmaSynth(): void {
    if (this.plasmaRunning) return;
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain) return;

    try {
      const oscMain = ctx.createOscillator();
      oscMain.type = 'sine';
      oscMain.frequency.value = 340;

      const oscHarm = ctx.createOscillator();
      oscHarm.type = 'triangle';
      oscHarm.frequency.value = 680;

      const harmGain = ctx.createGain();
      harmGain.gain.value = 0.22;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 600;
      filter.Q.value = 2.4;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 5.5;

      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 6;

      lfo.connect(lfoGain);
      lfoGain.connect(oscMain.frequency);

      oscMain.connect(filter);
      oscHarm.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(sfxGain);

      oscMain.start();
      oscHarm.start();
      lfo.start();

      this.plasmaOscMain = oscMain;
      this.plasmaOscHarm = oscHarm;
      this.plasmaLfo = lfo;
      this.plasmaLfoGain = lfoGain;
      this.plasmaFilter = filter;
      this.plasmaGain = masterGain;
      this.plasmaRunning = true;
    } catch {
      // Ignore WebAudio creation failures on headless environments
    }
  }

  /**
   * Smoothly updates the real-time Plasma-Wave audio pitch to reflect local plasma frequency (kHz)
   * and turbulence (0..1), mimicking NASA's Voyager PWS sonification!
   */
  public setPlasmaWaveTarget(
    plasmaFreqKhz: number,
    turbulence: number,
    active: boolean,
    volumeBoost = 1.0
  ): void {
    if (!this.plasmaRunning) {
      if (active && this.pitchEnabled && !this.audio.isMuted()) {
        this.ensurePlasmaSynth();
      }
      if (!this.plasmaRunning) return;
    }

    const ctx = this.audio.context;
    if (!ctx || !this.plasmaOscMain || !this.plasmaOscHarm || !this.plasmaFilter || !this.plasmaGain || !this.plasmaLfo || !this.plasmaLfoGain) {
      return;
    }

    const now = ctx.currentTime;
    // Map plasmaFreqKhz (~0.35 kHz solar wind .. ~2.6 kHz interstellar) to audible musical pitch (~240 Hz .. ~1750 Hz)
    const clampedKhz = Math.max(0.25, Math.min(3.2, plasmaFreqKhz));
    const audibleHz = 180 + clampedKhz * 560;

    this.plasmaOscMain.frequency.setTargetAtTime(audibleHz, now, 0.08);
    this.plasmaOscHarm.frequency.setTargetAtTime(audibleHz * 1.5, now, 0.08);
    this.plasmaFilter.frequency.setTargetAtTime(audibleHz * 1.25, now, 0.08);

    // Turbulence adds subtle plasma-wave shimmer
    this.plasmaLfo.frequency.setTargetAtTime(4.0 + turbulence * 12.0, now, 0.1);
    this.plasmaLfoGain.gain.setTargetAtTime(3.0 + turbulence * 32.0, now, 0.1);

    const shouldSound = active && this.pitchEnabled && !this.audio.isMuted();
    const targetVol = shouldSound ? Math.min(0.16, 0.075 * volumeBoost) : 0.0001;
    this.plasmaGain.gain.setTargetAtTime(targetVol, now, 0.1);
  }

  public dispose(): void {
    try {
      this.plasmaOscMain?.stop();
      this.plasmaOscHarm?.stop();
      this.plasmaLfo?.stop();
    } catch {
      // ignore
    }
    this.plasmaRunning = false;
    this.audio.dispose();
  }
}
