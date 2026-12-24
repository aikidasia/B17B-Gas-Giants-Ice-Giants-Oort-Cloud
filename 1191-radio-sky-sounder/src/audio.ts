import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private manager: AudioManager;
  private bgmStarted = false;
  private carrierOsc: OscillatorNode | null = null;
  private carrierGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private synthInitialized = false;
  private lastFilterBlipTime = 0;
  private lastScatterTime = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.55,
      muteStorageKey: 'radio_sky_sounder_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async initAndUnlock(): Promise<void> {
    await this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      await this.manager.load({
        observatory: 'assets/audio/bgm_observatory.mp3',
      });
      this.manager.playBgm('observatory', { loop: true, volume: 0.32, fadeMs: 600 });
    }
    this.ensureLiveSignalSynth();
  }

  private ensureLiveSignalSynth(): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.synthInitialized) return;
    this.synthInitialized = true;

    // Continuous subtle radio carrier hum
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 260;

    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.0;

    osc.connect(oscGain);
    oscGain.connect(sfxBus);
    osc.start();

    this.carrierOsc = osc;
    this.carrierGain = oscGain;

    // Continuous filtered cosmic static / ring-scatter noise buffer
    const sampleRate = ctx.sampleRate;
    const bufferSize = sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 1.4;

    const nGain = ctx.createGain();
    nGain.gain.value = 0.0;

    noiseSrc.connect(filter);
    filter.connect(nGain);
    nGain.connect(sfxBus);
    noiseSrc.start();

    this.noiseSource = noiseSrc;
    this.noiseFilter = filter;
    this.noiseGain = nGain;
  }

  /** Updates live radio telemetry hum & static texture every frame */
  updateTelemetryAudio(params: {
    active: boolean;
    noiseLevel: number;
    scatterLevel: number;
    thermalLevel: number;
    lockQuality: number;
    bendStrength: number;
  }): void {
    const ctx = this.manager.context;
    if (!ctx || !this.carrierOsc || !this.carrierGain || !this.noiseGain || !this.noiseFilter) {
      return;
    }
    const now = ctx.currentTime;
    if (!params.active || this.manager.isMuted()) {
      this.carrierGain.gain.setTargetAtTime(0, now, 0.06);
      this.noiseGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    // Carrier pitch shifts down slightly with dense refraction, surges up on thermal spikes
    const baseFreq = 240 - params.bendStrength * 55 + params.thermalLevel * 185 + params.lockQuality * 45;
    this.carrierOsc.frequency.setTargetAtTime(Math.max(110, baseFreq), now, 0.05);
    this.carrierGain.gain.setTargetAtTime(0.035 + params.lockQuality * 0.04, now, 0.06);

    // Static / scatter crackle volume
    const totalStatic = Math.min(1, params.noiseLevel * 0.75 + params.scatterLevel * 0.55);
    this.noiseFilter.frequency.setTargetAtTime(900 + params.scatterLevel * 2200, now, 0.05);
    this.noiseGain.gain.setTargetAtTime(totalStatic * 0.055, now, 0.05);

    // Occasional icy ring crackle ticks during active scatter
    if (params.scatterLevel > 0.45 && performance.now() - this.lastScatterTime > 170) {
      this.lastScatterTime = performance.now();
      this.playScatterCrackle(params.scatterLevel);
    }
  }

  playFilterSweep(normalized: number): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.manager.isMuted()) return;
    const nowMs = performance.now();
    if (nowMs - this.lastFilterBlipTime < 75) return;
    this.lastFilterBlipTime = nowMs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300 + normalized * 520, now);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  private playScatterCrackle(intensity: number): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.manager.isMuted()) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400 + Math.random() * 1800, now);
    gain.gain.setValueAtTime(0.025 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  playThermalShimmer(): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.manager.isMuted()) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playLayerLock(): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.manager.isMuted()) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  playUiClick(): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.manager.isMuted()) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playCertificateFanfare(): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.manager.isMuted()) return;
    const now = ctx.currentTime;
    const chord = [392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    try {
      this.carrierOsc?.stop();
      this.noiseSource?.stop();
    } catch {
      // ignore if already stopped
    }
    this.manager.dispose();
  }
}
