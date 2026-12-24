import Phaser from 'phaser';
import { SimulationEngine } from './systems/simulation';
import { SoundController } from './systems/audio';
import { SimulationScene } from './scenes/SimulationScene';
import { HudController } from './ui/HudController';
import { HazardType, ViewMode } from './types';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Fallback if fonts API unavailable
  }

  const sim = new SimulationEngine();
  const sound = new SoundController();
  void sound.preload();

  // Wire simulation audio cues
  sim.on('hazardStarted', () => sound.playAlert());
  sim.on('hazardResolved', () => sound.playSuccess());
  sim.on('hazardFailed', () => sound.playDamage());
  sim.on('phaseAdvanced', () => sound.playSuccess());
  sim.on('eruptionPulse', () => sound.playEruption());
  sim.on('shieldBoosted', () => sound.playShield());
  sim.on('victory', () => sound.playSuccess());
  sim.on('gameover', () => sound.playDamage());

  // Unlock audio on any first pointer/keyboard interaction
  const unlockOnce = () => {
    sound.unlockAndStartBgm();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  const scene = new SimulationScene();
  scene.bindEngine(sim, () => sound.playSuccess());

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0d0b14',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  new HudController(sim, sound);

  // Keyboard shortcuts for desktop geophysicists
  window.addEventListener('keydown', (e) => {
    if (sim.state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      sound.unlockAndStartBgm();
      sound.playSuccess();
      sim.startMission(false);
      return;
    }
    if (sim.state.screen !== 'playing') return;

    if (e.key === '1') sim.setViewMode('orbital');
    else if (e.key === '2') sim.setViewMode('surface');
    else if (e.key === '3') sim.setViewMode('split');
    else if (e.key === ' ') {
      e.preventDefault();
      sim.togglePause();
    } else if (e.key.toLowerCase() === 's') {
      sim.toggleShieldBoost(true);
    } else if (e.key.toLowerCase() === 'e') {
      sim.ventCrustalFissure();
      sim.triggerPlumeEvacuation();
    } else if (e.key === 'Escape') {
      if (sim.state.glossaryOpen) sim.openGlossary(false);
      else if (sim.state.pendingConcept) sim.dismissConcept();
    }
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      const s = sim.state;
      return {
        screen: s.screen,
        score: s.score,
        lives: Math.ceil(s.probeIntegrity / 25),
        phase: s.phaseIndex + 1,
        researchProgress: Math.round(s.researchProgress),
        tidalFlexMeters: s.tidalFlexMeters,
        maxPlumeKm: s.maxPlumeKm,
        activeVolcanoes: s.activeVolcanoes,
        viewMode: s.viewMode,
        activeHazard: s.activeHazard ? s.activeHazard.type : null,
        player: {
          probeIntegrity: s.probeIntegrity,
          eccentricity: s.eccentricity,
          resonancePull: s.resonancePull,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.setTimeScale(0);
    },
    resume() {
      sim.setTimeScale(1);
    },
    startMission() {
      sim.startMission(true);
    },
    setView(mode: ViewMode) {
      sim.setViewMode(mode);
    },
    triggerHazard(type: HazardType) {
      sim.triggerHazard(type);
    },
  };
}

void boot();
