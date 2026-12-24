import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { TUNING_FORKS } from '../data/resonances';
import { RatioId } from '../types';

const ROOT_FREQ = 261.63; // C4

interface PadVoice {
  osc1: OscillatorNode;
  osc2: OscillatorNode;
  gain: GainNode;
  ratioId: RatioId;
}

/**
 * Rich Web Audio orchestral & music-box synthesizer layered over
 * @pillowfort/web-kit/audio for ambient cosmic BGM, harmonic chord swells,
 * celesta beat chimes, and discordant static clashes.
 */
export class HarmonySynth {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private padMaster: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private padVoices: Map<RatioId, PadVoice> = new Map();
  private lastStability = 0.5;
  private activeRatiosKey = '';

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.85,
      muteStorageKey: 'orbital_resonance_muted',
      defaultSfxMinGapMs: 25,
    });
  }

  async preload(): Promise<void> {
    try {
      const res = await this.audio.load({
        cosmic_bgm: 'assets/audio/cosmic_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('cosmic_bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlock(): void {
    this.audio.unlock();
    this.ensurePadBus();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('cosmic_bgm', { loop: true, volume: 0.24, fadeMs: 1200 });
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  private ensurePadBus(): void {
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || this.padMaster) return;

    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 650;
    this.padFilter.Q.value = 0.9;

    this.padMaster = ctx.createGain();
    this.padMaster.gain.value = 0.0001;

    this.padFilter.connect(this.padMaster);
    this.padMaster.connect(sfxGain);
  }

  /**
   * Updates the sustained orchestral harmonic chord so it swells in richness
   * and brightness as stability rises, and dims when stability falls.
   */
  updateHarmonicPad(ratios: RatioId[], stability01: number, isPlaying: boolean): void {
    const ctx = this.audio.context;
    if (!ctx || !this.padMaster || !this.padFilter) return;

    const now = ctx.currentTime;
    const clampedStab = Math.max(0, Math.min(1, stability01));
    this.lastStability = clampedStab;

    const uniqueRatios = Array.from(new Set(ratios)).sort();
    const key = uniqueRatios.join(',');

    if (key !== this.activeRatiosKey) {
      this.activeRatiosKey = key;
      // Remove voices no longer active
      for (const [ratioId, voice] of this.padVoices.entries()) {
        if (!uniqueRatios.includes(ratioId)) {
          voice.gain.gain.cancelScheduledValues(now);
          voice.gain.gain.setTargetAtTime(0.0001, now, 0.18);
          try {
            voice.osc1.stop(now + 0.65);
            voice.osc2.stop(now + 0.65);
          } catch {
            // already stopped
          }
          this.padVoices.delete(ratioId);
        }
      }
      // Add new voices
      for (const ratioId of uniqueRatios) {
        if (this.padVoices.has(ratioId)) continue;
        const def = TUNING_FORKS[ratioId];
        if (!def) continue;
        // Keep pad in warm orchestral register (octave below high 4:1)
        let freq = ROOT_FREQ * def.freqRatio;
        if (freq > 600) freq *= 0.5;

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.value = freq;
        osc2.frequency.value = freq * 1.003; // gentle orchestral chorus

        const vGain = ctx.createGain();
        vGain.gain.value = 0.0001;
        vGain.gain.setTargetAtTime(0.11 / Math.max(1, Math.sqrt(uniqueRatios.length)), now, 0.25);

        osc1.connect(vGain);
        osc2.connect(vGain);
        vGain.connect(this.padFilter);
        osc1.start(now);
        osc2.start(now);

        this.padVoices.set(ratioId, { osc1, osc2, gain: vGain, ratioId });
      }
    }

    const targetGain = isPlaying && uniqueRatios.length > 0 ? 0.04 + clampedStab * 0.24 : 0.0001;
    const targetCutoff = 380 + clampedStab * 2200;
    this.padMaster.gain.setTargetAtTime(targetGain, now, 0.18);
    this.padFilter.frequency.setTargetAtTime(targetCutoff, now, 0.2);
  }

  /** Soft brass escapement tick on pendulum center crossing */
  playPendulumTick(accent: boolean): void {
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 880 : 660, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 440 : 330, now + 0.035);

    gain.gain.setValueAtTime(accent ? 0.08 : 0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /** Warm music-box celesta chime when hitting a beat or locking a resonance */
  playHarmonyChime(ratioId: RatioId, quality: 'perfect' | 'good' | 'conjunction'): void {
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest) return;

    const def = TUNING_FORKS[ratioId] ?? TUNING_FORKS['1:1'];
    let baseFreq = ROOT_FREQ * def.freqRatio;
    if (baseFreq > 900) baseFreq *= 0.5;

    const now = ctx.currentTime;
    const volume = quality === 'perfect' ? 0.22 : quality === 'good' ? 0.15 : 0.07;
    const decay = quality === 'perfect' ? 1.15 : quality === 'good' ? 0.8 : 0.55;

    // Fundamental + bell overtone
    const freqs = quality === 'perfect' ? [baseFreq, baseFreq * 2, baseFreq * 1.5] : [baseFreq, baseFreq * 2];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);

      const amp = idx === 0 ? volume : volume * (idx === 1 ? 0.35 : 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + decay + 0.04);
    });
  }

  /** Play a full harmonic chord preview (for tuning fork selection & unlocks) */
  playChordPreview(ratioId: RatioId): void {
    this.unlock();
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest) return;

    const def = TUNING_FORKS[ratioId];
    if (!def) return;
    const notes = [ROOT_FREQ, ROOT_FREQ * def.freqRatio];
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const start = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq > 900 ? freq * 0.5 : freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.0);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 1.05);
    });
  }

  /** Discordant red-static burst & tritone clash when a beat is missed or moon destabilizes */
  playDiscordantClash(severity: 'miss' | 'eject'): void {
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;
    const dur = severity === 'eject' ? 0.65 : 0.24;

    // 1. Filtered static noise burst
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = severity === 'eject' ? 900 : 1400;
    filter.Q.value = 1.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(severity === 'eject' ? 0.24 : 0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(dest);
    noise.start(now);

    // 2. Detuned tritone sawtooth clash
    const clashFreqs = severity === 'eject' ? [185, 261.63, 277.18] : [233.08, 329.63];
    clashFreqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      if (severity === 'eject') {
        osc.frequency.exponentialRampToValueAtTime(f * 0.45, now + dur);
      }
      gain.gain.setValueAtTime(severity === 'eject' ? 0.1 : 0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    });
  }

  /** Celebration arpeggio on stage clear / tuning fork unlock */
  playVictoryFanfare(): void {
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest) return;

    const arpeggio = [261.63, 329.63, 392.0, 523.25, 659.25];
    const now = ctx.currentTime;
    arpeggio.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  }

  getLastStability(): number {
    return this.lastStability;
  }
}
