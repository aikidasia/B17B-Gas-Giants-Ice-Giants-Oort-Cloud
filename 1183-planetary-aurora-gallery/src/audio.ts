import { createAudio } from '@pillowfort/web-kit/audio';

const audioManager = createAudio({
  bgmVolume: 0.36,
  sfxVolume: 0.72,
  muteStorageKey: 'planetary_aurora_gallery_mute',
  defaultSfxMinGapMs: 45,
});

let loaded = false;
let bgmStarted = false;
let humOsc: OscillatorNode | null = null;
let humGain: GainNode | null = null;
let humStopTimer: number | null = null;

export async function initAudioOnGesture(): Promise<void> {
  audioManager.unlock();
  if (!loaded) {
    loaded = true;
    await audioManager.load({
      bgm: 'assets/audio/cosmic_aurora_bgm.mp3',
      click: 'assets/audio/sfx_click.wav',
      lock: 'assets/audio/sfx_lock.wav',
      ripple: 'assets/audio/sfx_ripple.wav',
      bloom: 'assets/audio/sfx_bloom.wav',
      mismatch: 'assets/audio/sfx_mismatch.wav',
    });
  }
  if (!bgmStarted) {
    bgmStarted = true;
    audioManager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 1200 });
  }
}

export function playClick(): void {
  audioManager.playSfx('click', { volume: 0.55, jitter: 0.05 });
}

export function playLock(): void {
  audioManager.playSfx('lock', { volume: 0.72, minGapMs: 140 });
}

export function playRipple(): void {
  audioManager.playSfx('ripple', { volume: 0.78, minGapMs: 220 });
}

export function playBloom(): void {
  audioManager.playSfx('bloom', { volume: 0.85, minGapMs: 300 });
}

export function playMismatch(): void {
  audioManager.playSfx('mismatch', { volume: 0.48, minGapMs: 180 });
}

/**
 * Tactile harmonic resonance hum that smoothly responds to slider movement
 * and climbs into a pure harmonic as resonance approaches 100%.
 */
export function pulseResonanceHum(resonance01: number): void {
  const ctx = audioManager.context;
  const dest = audioManager.sfxGain;
  if (!ctx || !dest || audioManager.isMuted()) return;

  const now = ctx.currentTime;
  if (!humOsc || !humGain) {
    humOsc = ctx.createOscillator();
    humGain = ctx.createGain();
    humOsc.type = 'triangle';
    humGain.gain.setValueAtTime(0.0001, now);
    humOsc.connect(humGain);
    humGain.connect(dest);
    humOsc.start(now);
  }

  const targetFreq = 190 + resonance01 * 330; // ~190Hz -> 520Hz
  humOsc.frequency.setTargetAtTime(targetFreq, now, 0.03);
  humGain.gain.setTargetAtTime(0.055 + resonance01 * 0.05, now, 0.03);

  if (humStopTimer !== null) {
    window.clearTimeout(humStopTimer);
  }
  humStopTimer = window.setTimeout(() => {
    if (humGain && audioManager.context) {
      humGain.gain.setTargetAtTime(0.0001, audioManager.context.currentTime, 0.08);
    }
  }, 180);
}

export function toggleMute(): boolean {
  return audioManager.toggleMute();
}

export function isMuted(): boolean {
  return audioManager.isMuted();
}
