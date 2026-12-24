import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AtlasAudio {
  private mgr: AudioManager;
  private unlocked = false;
  private bgmLoaded = false;
  private bgmStarted = false;
  private padOscs: OscillatorNode[] = [];
  private padGain: GainNode | null = null;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'solar_extremes_atlas_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    const next = this.mgr.toggleMute();
    if (!next && this.unlocked && !this.bgmStarted) {
      this.startBgm();
    }
    return next;
  }

  public async unlockAndStart(): Promise<void> {
    if (!this.unlocked) {
      this.unlocked = true;
      await this.mgr.unlock();
      try {
        const res = await this.mgr.load({
          bgm: 'assets/audio/cosmos_bgm.mp3',
        });
        this.bgmLoaded = res.loaded.includes('bgm');
      } catch {
        this.bgmLoaded = false;
      }
    }
    if (!this.bgmStarted && !this.mgr.isMuted()) {
      this.startBgm();
    }
  }

  private startBgm(): void {
    this.bgmStarted = true;
    if (this.bgmLoaded) {
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
      return;
    }
    // Web Audio API synthesized ambient cosmic pad fallback if audio file decode is unavailable
    const ctx = this.mgr.context;
    const bgmBus = this.mgr.bgmGain;
    if (!ctx || !bgmBus || this.padOscs.length > 0) return;
    const gain = ctx.createGain();
    gain.gain.value = 0.08;
    gain.connect(bgmBus);
    this.padGain = gain;
    const freqs = [110, 164.81, 220, 329.63];
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.connect(gain);
      osc.start();
      this.padOscs.push(osc);
    }
  }

  public playClick(): void {
    this.synthTone(640, 820, 0.055, 'sine', 0.14);
  }

  public playPickup(): void {
    this.synthTone(390, 580, 0.085, 'triangle', 0.18);
  }

  public playPlace(slotIndex: number): void {
    const base = 330 + slotIndex * 65;
    this.synthTone(base, base * 1.18, 0.11, 'triangle', 0.22);
    // Subtle fulcrum metallic clink
    this.synthTone(base * 2.5, base * 2.2, 0.06, 'sine', 0.09, 0.02);
  }

  public playTilt(): void {
    this.synthTone(190, 245, 0.12, 'sine', 0.09);
  }

  public playHint(): void {
    this.synthTone(523.25, 659.25, 0.12, 'sine', 0.18, 0);
    this.synthTone(783.99, 1046.5, 0.16, 'triangle', 0.18, 0.09);
  }

  public playCorrect(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.synthTone(n, n, 0.24, 'triangle', 0.22, i * 0.08);
    });
  }

  public playWrong(): void {
    this.synthTone(220, 175, 0.16, 'sawtooth', 0.14, 0);
    this.synthTone(175, 145, 0.22, 'sawtooth', 0.12, 0.11);
  }

  public playUnlock(): void {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, i) => {
      this.synthTone(n, n * 1.01, 0.34, 'triangle', 0.2, i * 0.075);
    });
  }

  private synthTone(
    startFreq: number,
    endFreq: number,
    durationSec: number,
    type: OscillatorType,
    peakGain: number,
    delaySec = 0
  ): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.015, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public dispose(): void {
    for (const o of this.padOscs) {
      try {
        o.stop();
      } catch {
        // ignore
      }
    }
    this.padOscs = [];
    this.padGain?.disconnect();
    this.mgr.dispose();
  }
}
