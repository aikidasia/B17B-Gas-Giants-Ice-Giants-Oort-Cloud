import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'click'
  | 'dish'
  | 'radar'
  | 'grav'
  | 'rotor'
  | 'chute'
  | 'lock'
  | 'alarm'
  | 'badge'
  | 'error'
  | 'victory';

export class CommandAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private unlocked = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.55,
      muteStorageKey: 'grand_tour_command_mute'
    });
  }

  public async init(): Promise<void> {
    try {
      const res = await this.mgr.load({ bgm: 'assets/audio/deep_space_bgm.mp3' });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.mgr.unlock();
      this.unlocked = true;
    }
    if (!this.bgmStarted && this.bgmLoaded) {
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 1200 });
      this.bgmStarted = true;
    }
  }

  public toggleMute(): boolean {
    this.unlockAndStartBgm();
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public playSfx(name: SfxName): void {
    if (this.mgr.isMuted()) return;
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out) return;

    const now = ctx.currentTime;
    try {
      switch (name) {
        case 'click':
          this.tone(ctx, out, 680, 860, 0.055, 'triangle', 0.18, now);
          break;
        case 'dish':
          this.tone(ctx, out, 420, 740, 0.11, 'sine', 0.22, now);
          this.tone(ctx, out, 740, 990, 0.1, 'sine', 0.15, now + 0.06);
          break;
        case 'radar':
          this.tone(ctx, out, 920, 1480, 0.14, 'sine', 0.24, now);
          this.tone(ctx, out, 1480, 620, 0.18, 'sine', 0.14, now + 0.11);
          break;
        case 'grav':
          this.tone(ctx, out, 280, 880, 0.28, 'sawtooth', 0.18, now);
          this.tone(ctx, out, 560, 1180, 0.25, 'triangle', 0.2, now + 0.08);
          break;
        case 'rotor':
          this.tone(ctx, out, 180, 260, 0.18, 'triangle', 0.22, now);
          this.tone(ctx, out, 260, 320, 0.16, 'sine', 0.14, now + 0.08);
          break;
        case 'chute':
          this.tone(ctx, out, 520, 310, 0.16, 'sine', 0.22, now);
          this.tone(ctx, out, 640, 960, 0.14, 'triangle', 0.18, now + 0.1);
          break;
        case 'lock':
          this.tone(ctx, out, 587, 880, 0.1, 'sine', 0.22, now);
          this.tone(ctx, out, 880, 1175, 0.14, 'sine', 0.22, now + 0.09);
          break;
        case 'alarm':
          this.tone(ctx, out, 520, 440, 0.16, 'sawtooth', 0.2, now);
          this.tone(ctx, out, 520, 440, 0.16, 'sawtooth', 0.2, now + 0.22);
          break;
        case 'error':
          this.tone(ctx, out, 240, 150, 0.14, 'sawtooth', 0.18, now);
          break;
        case 'badge':
          this.tone(ctx, out, 523.25, 523.25, 0.1, 'triangle', 0.22, now);
          this.tone(ctx, out, 659.25, 659.25, 0.1, 'triangle', 0.22, now + 0.09);
          this.tone(ctx, out, 783.99, 783.99, 0.14, 'triangle', 0.24, now + 0.18);
          this.tone(ctx, out, 1046.5, 1046.5, 0.26, 'sine', 0.25, now + 0.28);
          break;
        case 'victory':
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
            this.tone(ctx, out, freq, freq, 0.24, 'triangle', 0.22, now + i * 0.1);
          });
          break;
      }
    } catch {
      // Ignore WebAudio scheduling edge cases
    }
  }

  private tone(
    ctx: AudioContext,
    dest: AudioNode,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (startFreq !== endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}
