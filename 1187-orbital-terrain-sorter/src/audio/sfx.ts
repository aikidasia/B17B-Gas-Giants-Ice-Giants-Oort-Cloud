import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import type { Sculptor } from '../types';

const SCULPTOR_FREQ: Record<Sculptor, number> = {
  impacts: 330,
  volcanism: 392,
  tectonics: 440,
  erosion: 523.25,
};

export class GameAudio {
  public readonly manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'orbital_terrain_sorter_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/bgm_orbital_lab.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.26, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    const next = this.manager.toggleMute();
    if (!next && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.26, fadeMs: 300 });
    }
    return next;
  }

  private getCtx(): { ctx: AudioContext; out: GainNode } | null {
    if (this.manager.isMuted()) return null;
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return { ctx, out };
  }

  public playUiClick(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playToolToggle(active: boolean): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'sine';
    const f0 = active ? 520 : 780;
    const f1 = active ? 980 : 480;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playGateSnap(sculptor: Sculptor): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'square';
    const base = SCULPTOR_FREQ[sculptor];
    osc.frequency.setValueAtTime(base * 0.5, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.85, now + 0.04);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playCorrect(streak: number): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const semitoneBoost = Math.min(streak, 8);
    const root = 523.25 * Math.pow(2, semitoneBoost / 24);
    const notes = [root, root * 1.25, root * 1.5];

    notes.forEach((freq, i) => {
      const t = now + i * 0.045;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain).connect(a.out);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playWrong(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const osc2 = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.18);
    osc2.frequency.setValueAtTime(155, now);
    osc2.frequency.exponentialRampToValueAtTime(110, now + 0.18);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(a.out);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.23);
    osc2.stop(now + 0.23);
  }

  public playConveyorTick(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.03);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playWorldDeduced(correct: boolean): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const freqs = correct
      ? [392, 493.88, 587.33, 783.99]
      : [311.13, 277.18, 233.08];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.08;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = correct ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(correct ? 0.17 : 0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain).connect(a.out);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }
}
