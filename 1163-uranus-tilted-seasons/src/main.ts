import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { OrbitalScene } from './scenes/OrbitalScene';
import { UranusSimulation } from './sim/UranusPhysics';
import { HudController } from './ui/HudController';
import { GameHandle, GameStateSnapshot, ProbeType, ViewMode } from './types';

async function bootstrap(): Promise<void> {
  // Wait for local OFL fonts so canvas text uses ChakraPetch cleanly
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const audio = createAudio({
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    muteStorageKey: 'uranus_tilted_seasons_muted'
  });

  // Preload audio assets asynchronously
  void audio.load({
    bgm: 'assets/audio/bgm_space.mp3',
    click: 'assets/audio/sfx_click.wav',
    time: 'assets/audio/sfx_time.wav',
    sensor: 'assets/audio/sfx_sensor.wav',
    trace: 'assets/audio/sfx_trace.wav',
    launch: 'assets/audio/sfx_launch.wav',
    discovery: 'assets/audio/sfx_discovery.wav',
    scan: 'assets/audio/sfx_scan.wav'
  });

  let hud: HudController | null = null;

  const sim = new UranusSimulation({
    onConceptTrigger: (id) => {
      hud?.showConceptPopup(id);
    },
    onToast: (msg) => {
      hud?.showToast(msg);
    },
    onUnlock: () => {
      audio.playSfx('discovery');
      hud?.refresh();
    },
    onScoreChange: () => {
      hud?.refresh();
    }
  });

  const scene = new OrbitalScene();

  const buildSnapshot = (): GameStateSnapshot => {
    const tel = sim.getTelemetry();
    const prog = sim.progress;
    const probesLaunchedCount =
      (prog.probesLaunched.methane ? 1 : 0) +
      (prog.probesLaunched.solar ? 1 : 0) +
      (prog.probesLaunched.mantle ? 1 : 0);

    return {
      screen: hud ? hud.screen : 'title',
      score: prog.score,
      lives: 3,
      player: {
        activeTool: sim.activeTool,
        viewMode: scene.viewMode,
        ringScanner: sim.ringScanner,
        orbitalYear: Number(tel.orbitalYear.toFixed(2)),
        magMappedPct: prog.magMappedPct,
        probesLaunchedCount,
        seasonsLoggedCount: prog.seasonsLogged.length
      },
      paused: sim.paused,
      speedMultiplier: sim.speedMultiplier,
      seasonId: tel.seasonId,
      tutorialStep: hud ? hud.tutorialStepIndex : -1
    };
  };

  const syncWindowState = (): void => {
    if (window.game) {
      window.game.state = buildSnapshot();
    }
  };

  hud = new HudController(sim, scene, audio, syncWindowState);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#07111e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [scene]
  });

  // Start scene with callbacks once Phaser boots
  game.scene.start('OrbitalScene', {
    sim,
    audio,
    onSceneReady: () => {
      hud?.refresh();
    },
    onStateChanged: () => {
      hud?.refresh();
    }
  });

  // Periodic lightweight HUD sync while orbital year advances
  window.setInterval(() => {
    if (hud && hud.screen === 'playing') {
      hud.refresh();
    }
  }, 140);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  const handle: GameHandle = {
    state: buildSnapshot(),
    sim: (seconds: number) => {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
      hud?.refresh();
    },
    pause: () => {
      sim.paused = true;
      hud?.refresh();
    },
    resume: () => {
      sim.paused = false;
      hud?.refresh();
    },
    startMission: () => {
      hud?.startMission();
    },
    jumpToYear: (year: number) => {
      sim.setOrbitalYear(year);
      hud?.refresh();
    },
    setViewMode: (mode: ViewMode) => {
      scene.setViewMode(mode);
      hud?.refresh();
    },
    toggleRings: () => {
      sim.setRingScanner(!sim.ringScanner);
      hud?.refresh();
    },
    deploySensorAt: (offsetX: number, offsetY: number) => {
      scene.deploySensorOffset(offsetX, offsetY);
      hud?.refresh();
    },
    launchProbe: (type: ProbeType) => {
      const ok = scene.launchProbeFromCenter(type);
      hud?.refresh();
      return ok;
    }
  };

  window.game = handle;
}

void bootstrap();
