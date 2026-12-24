import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.34,
  sfxVolume: 0.65,
  muteStorageKey: 'interstellar_intercept_muted',
  defaultSfxMinGapMs: 55,
});

let loaded = false;
let bgmStarted = false;

export async function initAudio(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    await audio.load({
      bgm: 'assets/audio/bgm_deep_space.mp3',
      click: 'assets/audio/sfx_click.wav',
      lock: 'assets/audio/sfx_lock.wav',
      scan: 'assets/audio/sfx_scan.wav',
      boost: 'assets/audio/sfx_boost.wav',
      hit: 'assets/audio/sfx_hit.wav',
      complete: 'assets/audio/sfx_complete.wav',
      error: 'assets/audio/sfx_error.wav',
    });
  } catch {
    // Non-fatal in headless environments
  }
}

export function unlockAndStartBgm(): void {
  try {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  } catch {
    // Ignore autoplay restrictions before gesture
  }
}

export function playSfx(
  key: 'click' | 'lock' | 'scan' | 'boost' | 'hit' | 'complete' | 'error',
  volume = 0.7
): void {
  try {
    audio.playSfx(key, { volume, jitter: 0.04 });
  } catch {
    // Ignore audio errors
  }
}

export function toggleMute(): boolean {
  return audio.toggleMute();
}

export function isMuted(): boolean {
  return audio.isMuted();
}
