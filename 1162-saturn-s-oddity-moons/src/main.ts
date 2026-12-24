import Phaser from 'phaser';
import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { MuseumAudio } from './audio';
import { GalleryScene } from './scenes/GalleryScene';
import { BinId, MoonId, SaveData } from './types';
import { OverlayManager } from './ui/OverlayManager';

const SAVE_KEY = 'saturn_oddity_moons_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  totalSorted: 0,
  discoveredMoons: ['iapetus'],
};

async function hydrateSave(): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_SAVE, discoveredMoons: [...DEFAULT_SAVE.discoveredMoons] };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
      totalSorted: Number.isFinite(raw.totalSorted) ? Math.max(0, Number(raw.totalSorted)) : 0,
      discoveredMoons: Array.isArray(raw.discoveredMoons)
        ? (raw.discoveredMoons.filter((m): m is MoonId =>
            m === 'iapetus' || m === 'mimas' || m === 'hyperion'
          ) as MoonId[])
        : ['iapetus'],
    };
  } catch {
    return { ...DEFAULT_SAVE, discoveredMoons: [...DEFAULT_SAVE.discoveredMoons] };
  }
}

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts before creating canvas text
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
    ]);
  }

  const saved = await hydrateSave();
  const audio = new MuseumAudio();
  void audio.init();

  const uiRoot = document.getElementById('ui-root');
  if (!uiRoot) throw new Error('Missing #ui-root container');

  let galleryScene: GalleryScene | null = null;
  let overlay!: OverlayManager;

  overlay = new OverlayManager(uiRoot, {
    onStartShift: () => {
      galleryScene?.startShift();
    },
    onToggleMute: () => {
      audio.toggleMute();
      galleryScene?.emitHud();
    },
    onOpenGuide: () => {
      audio.playClick();
      galleryScene?.setModalPaused(true);
      overlay.showFieldGuide();
    },
    onCloseGuide: () => {
      audio.playClick();
      galleryScene?.setModalPaused(false);
    },
    onDismissDiscovery: () => {
      audio.playClick();
      galleryScene?.setModalPaused(false);
    },
    onContinueEndless: () => {
      galleryScene?.continueEndless();
    },
    onRestartShift: () => {
      galleryScene?.startShift();
    },
  });

  galleryScene = new GalleryScene({
    audio,
    initialHighScore: saved.highScore,
    initialBestStreak: saved.bestStreak,
    onHudUpdate: (snap) => overlay.updateHud(snap),
    onSceneReady: () => overlay.setSceneReady(true),
    onShowMoonDiscovery: (moonId) => overlay.showMoonDiscovery(moonId),
    onShowToolUnlock: (tool) => overlay.showToolUnlock(tool),
    onShowRewindHint: (moonId, customHint) => overlay.showRewindHint(moonId, customHint),
    onShiftComplete: (snap) => overlay.showShiftComplete(snap),
    onCheckpointSave: (score, bestStreak, sortedDelta, discoveredMoons) => {
      saved.highScore = Math.max(saved.highScore, score);
      saved.bestStreak = Math.max(saved.bestStreak, bestStreak);
      saved.totalSorted += sortedDelta;
      saved.discoveredMoons = Array.from(new Set([...saved.discoveredMoons, ...discoveredMoons]));
      void saveState(SAVE_KEY, saved);
    },
  });

  registerAutoSave(
    () => ({ [SAVE_KEY]: saved }),
    { intervalMs: 12000, key: SAVE_KEY }
  );

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0e132b',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [galleryScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
        galleryScene?.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        galleryScene?.setPaused(false);
      });
    }
  });

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      return (
        galleryScene?.getDebugState() ?? {
          screen: 'title',
          score: 0,
          lives: 3,
          streak: 0,
          multiplier: 1,
          sortedCount: 0,
          tutorialStep: 1,
          activeSpecimens: 0,
          unlockedTools: [],
          player: { x: 0, y: 0, rank: 'Junior Stargazer' },
        }
      );
    },
    sim(seconds: number) {
      if (!galleryScene) return;
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0.0001) {
        const dt = Math.min(step, remaining);
        galleryScene.stepSimulation(dt);
        remaining -= dt;
      }
    },
    pause() {
      galleryScene?.setPaused(true);
    },
    resume() {
      galleryScene?.setPaused(false);
    },
    startShift() {
      galleryScene?.startShift();
    },
    sortFrontTo(binId: BinId) {
      return galleryScene?.sortFrontTo(binId) ?? false;
    },
    dismissModal() {
      overlay.closeModal();
      galleryScene?.setModalPaused(false);
    },
  };
}

void boot();
