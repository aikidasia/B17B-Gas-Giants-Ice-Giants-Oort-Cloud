import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class MissionAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'voyager1977_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/grand_tour_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 1200 });
    }
  }

  toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.manager.isMuted()) return null;
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  playClick(pitch = 660): void {
    const a = this.getCtxAndOut();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.35, now + 0.045);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playSwitch(on: boolean): void {
    const a = this.getCtxAndOut();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(on ? 380 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 680 : 260, now + 0.065);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playBurn(): void {
    const a = this.getCtxAndOut();
    if (!a) return;
    const now = a.ctx.currentTime;
    // Filtered noise burst for rocket thruster
    const bufSize = Math.floor(a.ctx.sampleRate * 0.45);
    const buf = a.ctx.createBuffer(1, bufSize, a.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 0.7);
    }
    const noise = a.ctx.createBufferSource();
    noise.buffer = buf;

    const filter = a.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.45);
    filter.Q.value = 1.4;

    const gain = a.ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    noise.connect(filter).connect(gain).connect(a.out);
    noise.start(now);
  }

  playSlingshot(): void {
    const a = this.getCtxAndOut();
    if (!a) return;
    const now = a.ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 523.25];
    notes.forEach((freq, idx) => {
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t0 + 0.35);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.14, t0 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(gain).connect(a.out);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  }

  playTapeCapture(): void {
    const a = this.getCtxAndOut();
    if (!a) return;
    const now = a.ctx.currentTime;
    [880, 1174.66].forEach((freq, idx) => {
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.11, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
      osc.connect(gain).connect(a.out);
      osc.start(t0);
      osc.stop(t0 + 0.08);
    });
  }

  playRadioPing(received = false): void {
    const a = this.getCtxAndOut();
    if (!a) return;
    const now = a.ctx.currentTime;
    const seq = received ? [523.25, 659.25, 783.99, 1046.5] : [1046.5, 783.99];
    seq.forEach((freq, i) => {
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'sine';
      const t0 = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.13, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain).connect(a.out);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  playWarning(): void {
    const a = this.getCtxAndOut();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.setValueAtTime(175, now + 0.09);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  playVictoryFanfare(): void {
    const a = this.getCtxAndOut();
    if (!a) return;
    const now = a.ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 493.88, 523.25, 659.25];
    chord.forEach((freq, i) => {
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.1;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.14, t0 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.9);
      osc.connect(gain).connect(a.out);
      osc.start(t0);
      osc.stop(t0 + 0.95);
    });
  }
}
