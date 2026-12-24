import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  // Continuous plasma & atmospheric rumble nodes (connected to manager.sfxGain)
  private plasmaNoise: AudioBufferSourceNode | null = null;
  private plasmaFilter: BiquadFilterNode | null = null;
  private plasmaGain: GainNode | null = null;
  private rumbleOsc: OscillatorNode | null = null;
  private rumbleGain: GainNode | null = null;
  private lastWarningMs = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.75,
      muteStorageKey: 'heatshield_lab_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    const res = await this.manager.load({
      bgm: 'assets/audio/bgm_orbital_lab.mp3',
    });
    this.bgmLoaded = res.loaded.includes('bgm');
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
    this.ensurePlasmaLoop();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  private ensurePlasmaLoop(): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.plasmaGain) return;

    // Create 2-second filtered pink-ish noise buffer for plasma hiss & atmospheric roar
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    noise.start();

    // Low atmospheric structural rumble oscillator
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 46;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 115;

    const rGain = ctx.createGain();
    rGain.gain.value = 0.0001;

    osc.connect(rumbleFilter);
    rumbleFilter.connect(rGain);
    rGain.connect(sfxBus);
    osc.start();

    this.plasmaNoise = noise;
    this.plasmaFilter = filter;
    this.plasmaGain = gain;
    this.rumbleOsc = osc;
    this.rumbleGain = rGain;
  }

  updatePlasmaAudio(intensity: number, gLoadNorm: number, active: boolean): void {
    const ctx = this.manager.context;
    if (!ctx || !this.plasmaGain || !this.plasmaFilter || !this.rumbleGain || !this.rumbleOsc) {
      return;
    }
    const now = ctx.currentTime;
    const clampedHeat = active ? Math.max(0, Math.min(1.4, intensity)) : 0;
    const clampedG = active ? Math.max(0, Math.min(1.2, gLoadNorm)) : 0;

    const targetNoiseGain = clampedHeat > 0.02 ? Math.min(0.45, clampedHeat * 0.34) : 0.0001;
    const targetFreq = 260 + clampedHeat * 1450;
    const targetRumbleGain = clampedG > 0.03 ? Math.min(0.24, clampedG * 0.2) : 0.0001;
    const targetRumbleHz = 38 + clampedG * 34;

    this.plasmaGain.gain.setTargetAtTime(targetNoiseGain, now, 0.08);
    this.plasmaFilter.frequency.setTargetAtTime(targetFreq, now, 0.08);
    this.rumbleGain.gain.setTargetAtTime(targetRumbleGain, now, 0.08);
    this.rumbleOsc.frequency.setTargetAtTime(targetRumbleHz, now, 0.1);
  }

  playClick(pitch = 680): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.25, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playLaunch(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const notes = [392, 523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.11, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  playWarning(urgent = false): void {
    const nowMs = performance.now();
    const gap = urgent ? 340 : 650;
    if (nowMs - this.lastWarningMs < gap) return;
    this.lastWarningMs = nowMs;

    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(urgent ? 980 : 760, now);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playChuteDeploy(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.22);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playSuccess(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.12, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t0);
      osc.stop(t0 + 0.7);
    });
  }

  playFail(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const notes = [310, 240, 165];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 600;
      const t0 = now + i * 0.13;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t0 + 0.24);
      gain.gain.setValueAtTime(0.11, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  dispose(): void {
    try {
      this.plasmaNoise?.stop();
      this.rumbleOsc?.stop();
    } catch {
      // Ignore already-stopped nodes
    }
    this.manager.dispose();
  }
}
