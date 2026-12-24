import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { DEFAULT_SAVE } from './data';
import { CryoLabScene } from './scenes/CryoLabScene';
import { CryoSimulation } from './simulation';
import { GameHandle, SaveData, WorldId } from './types';
import { LabUI } from './ui/LabUI';

const SAVE_KEY = 'cryovolcano_lab_v1';

async function boot(): Promise<void> {
  // Wait for bundled OFL fonts before rendering Phaser canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch {
      // Proceed even if font loading times out
    }
  }

  const audio = createAudio({
    bgmVolume: 0.36,
    sfxVolume: 0.72,
    muteStorageKey: 'cryovolcano_lab_mute',
    defaultSfxMinGapMs: 70,
  });

  // Preload BGM + all 10 synthesized SFX in background
  audio.load({
    bgm: 'assets/audio/bgm_cryolab.mp3',
    ui: 'assets/audio/sfx_ui.wav',
    bubble: 'assets/audio/sfx_bubble.wav',
    pump: 'assets/audio/sfx_pump.wav',
    crack: 'assets/audio/sfx_crack.wav',
    patch: 'assets/audio/sfx_patch.wav',
    shield: 'assets/audio/sfx_shield.wav',
    coldflash: 'assets/audio/sfx_coldflash.wav',
    frostlock: 'assets/audio/sfx_frostlock.wav',
    eruption: 'assets/audio/sfx_eruption.wav',
    unlock: 'assets/audio/sfx_unlock.wav',
  });

  const sim = new CryoSimulation();

  // Hydrate persistent progress from Pillowfort storage
  try {
    const loaded = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
    sim.hydrateSave(loaded);
  } catch {
    sim.hydrateSave(DEFAULT_SAVE);
  }

  // Event-driven milestone save + periodic/tab-close auto-save
  sim.on('saveRequested', () => {
    saveState(SAVE_KEY, sim.save).catch(() => {});
  });
  registerAutoSave(() => ({ [SAVE_KEY]: sim.save }), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });

  const ui = new LabUI(sim, audio);

  const labScene = new CryoLabScene();
  labScene.bindSimulation(sim, () => {
    ui.enableStartButton();
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#070b1a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [labScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startLab() {
      sim.startLab();
      ui.render();
    },
    selectWorld(id: WorldId) {
      sim.selectWorld(id);
    },
    setMix(water: number, ammonia: number, salt: number) {
      sim.setMixDirect(water, ammonia, salt);
    },
    setPump(level: number) {
      sim.setPumpLevel(level);
    },
    activateShield() {
      sim.toggleThermalShield();
    },
    triggerEruption() {
      sim.triggerEruption();
    },
    patchAllFractures() {
      sim.patchAllFractures();
    },
  };

  window.game = handle;
}

boot();
