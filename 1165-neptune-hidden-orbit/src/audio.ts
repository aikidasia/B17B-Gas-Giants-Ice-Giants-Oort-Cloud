import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class ObservatoryAudio {
  private readonly manager: AudioManager;
  private bgmStarted = false;
  private lastTickTime = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: 'neptune_hidden_orbit_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async init(): Promise<void> {
    await this.manager.load({
      bgm: 'assets/audio/observatory_bgm.mp3',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  private getSfxTarget(): { ctx: AudioContext; dest: GainNode } | null {
    if (this.manager.isMuted()) return null;
    const ctx = this.manager.context;
    const dest = this.manager.sfxGain;
    if (!ctx || !dest || ctx.state !== 'running') return null;
    return { ctx, dest };
  }

  /** Crisp mechanical brass gear click for astrolabe / sliders */
  playBrassClick(pitchMultiplier = 1): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, dest } = target;
    const now = ctx.currentTime;
    if (now - this.lastTickTime < 0.045) return;
    this.lastTickTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920 * pitchMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(340 * pitchMultiplier, now + 0.04);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /** Soft chalkboard tap for educational cards & wiggle inspection */
  playChalkTap(): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, dest } = target;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.07);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Telescope brass shutter click + focus chime */
  playTelescopeShutter(): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, dest } = target;
    const now = ctx.currentTime;

    // Mechanical shutter click (filtered noise burst)
    const bufferSize = Math.floor(ctx.sampleRate * 0.06);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.setValueAtTime(2.5, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.35, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(dest);
    noise.start(now);

    // Subtle metallic ring
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now + 0.02);
    oGain.gain.setValueAtTime(0.12, now + 0.02);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(oGain);
    oGain.connect(dest);
    osc.start(now + 0.02);
    osc.stop(now + 0.24);
  }

  /** Celebratory discovery fanfare (warm chamber brass/harp arpeggio) */
  playDiscoveryFanfare(): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, dest } = target;
    const now = ctx.currentTime;

    const notes = [392.0, 493.88, 587.33, 783.99, 987.77]; // G4 B4 D5 G5 B5
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 2, start);

      const dur = idx === notes.length - 1 ? 0.95 : 0.42;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(dest);

      osc.start(start);
      osc2.start(start);
      osc.stop(start + dur + 0.05);
      osc2.stop(start + dur + 0.05);
    });
  }

  /** Supersonic methane wind whoosh + atmospheric probe ping */
  playWindWhoosh(intensity = 1): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, dest } = target;
    const now = ctx.currentTime;

    const dur = 0.48;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1100 * intensity, now + 0.18);
    filter.frequency.exponentialRampToValueAtTime(340, now + dur);
    filter.Q.setValueAtTime(3.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.26, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);

    // Probe telemetry ping
    const ping = ctx.createOscillator();
    const pGain = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(880, now + 0.06);
    ping.frequency.exponentialRampToValueAtTime(1320, now + 0.22);
    pGain.gain.setValueAtTime(0.16, now + 0.06);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    ping.connect(pGain);
    pGain.connect(dest);
    ping.start(now + 0.06);
    ping.stop(now + 0.36);
  }

  /** Soft warning buzz when an action isn't ready yet */
  playSoftWarn(): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, dest } = target;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.linearRampToValueAtTime(165, now + 0.14);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  dispose(): void {
    this.manager.dispose();
  }
}
