import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

// D Lydian celestial pentatonic/modal frequencies for poetic chimes
const CHIME_SCALE = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51];

export class ChronologistAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private chimeStep = 0;
  private lastWarnTime = 0;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'ring_rain_chronologist_muted',
      defaultSfxMinGapMs: 40
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load({ bgm: 'assets/audio/cosmic_bgm.mp3' });
    } catch {
      // Fallback safely if audio load fails in headless environment
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    const next = this.mgr.toggleMute();
    if (!next && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
    return next;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  /** Resonant crystalline chime on moonlet/comet capture */
  playCaptureChime(isComet = false): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const baseFreq = CHIME_SCALE[this.chimeStep % CHIME_SCALE.length];
    this.chimeStep = (this.chimeStep + 1) % CHIME_SCALE.length;

    const notes = isComet ? [baseFreq, baseFreq * 1.25, baseFreq * 1.5] : [baseFreq, baseFreq * 1.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);

      gain.gain.setValueAtTime(0.0001, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.16 : 0.09, now + i * 0.045 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + (isComet ? 0.95 : 0.65));

      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 1.0);
    });
  }

  /** Soft sparkling whoosh when deflecting rocky space debris */
  playDebrisDeflect(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    // Filtered noise whoosh
    const dur = 0.22;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + dur);
    filter.Q.value = 2.2;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(bus);
    noise.start(now);

    // Crisp sparkle ping
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, now);
    osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.16);
    oGain.gain.setValueAtTime(0.08, now);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(oGain);
    oGain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  /** Dull rocky shatter when debris destroys an incoming moonlet */
  playShatter(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.26);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Resonant harmonic Shepherd Pulse */
  playShepherdPulse(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const chord = [293.66, 440.0, 587.33, 739.99]; // D major 9 shimmer
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.03);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.9);

      gain.gain.setValueAtTime(0.0001, now + i * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.03 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + i * 0.03);
      osc.stop(now + 1.05);
    });
  }

  /** Gentle low warning pulse when ring mass is critically low */
  playLowWarning(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    if (now - this.lastWarnTime < 2.2) return;
    this.lastWarnTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(174.61, now + 0.35);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  /** Uplifting celestial arpeggio when completing a planet's Golden Window */
  playPlanetComplete(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const arp = [440, 587.33, 739.99, 880, 1174.66];
    arp.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.0001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.13, now + i * 0.09 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 1.1);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 1.15);
    });
  }

  playUiClick(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.09);
  }
}
