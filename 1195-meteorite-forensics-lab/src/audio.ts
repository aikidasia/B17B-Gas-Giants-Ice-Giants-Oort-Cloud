import { createAudio } from '@pillowfort/web-kit/audio';

export type SfxKey = 'click' | 'focus' | 'tag' | 'magnet' | 'splash' | 'scan' | 'stamp' | 'error';

const audioManager = createAudio({
  bgmVolume: 0.34,
  sfxVolume: 0.72,
  muteStorageKey: 'meteorite_forensics_mute',
  defaultSfxMinGapMs: 45,
});

let loaded = false;
let bgmStarted = false;

export async function initAudio(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    await audioManager.load({
      bgm: 'assets/audio/lab_bgm.mp3',
      click: 'assets/audio/click.wav',
      focus: 'assets/audio/focus.wav',
      tag: 'assets/audio/tag.wav',
      magnet: 'assets/audio/magnet.wav',
      splash: 'assets/audio/splash.wav',
      scan: 'assets/audio/scan.wav',
      stamp: 'assets/audio/stamp.wav',
      error: 'assets/audio/error.wav',
    });
  } catch {
    // Audio loading can fail harmlessly in headless environments without codec support
  }
}

export function unlockAndStartBgm(): void {
  audioManager.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audioManager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
  }
}

export function playSfx(key: SfxKey, rate = 1.0): void {
  try {
    audioManager.playSfx(key, { rate, jitter: 0.04 });
  } catch {
    // Ignore if audio context is not unlocked yet
  }
}

export function toggleMute(): boolean {
  return audioManager.toggleMute();
}

export function isMuted(): boolean {
  return audioManager.isMuted();
}
