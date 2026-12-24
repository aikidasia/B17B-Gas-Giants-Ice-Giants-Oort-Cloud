import Phaser from 'phaser';
import type { ObservatoryAudio } from '../audio';
import type {
  ConceptId,
  DarkSpotEntity,
  GamePhase,
  ResidualPoint,
  SimulationState,
  WindBand,
} from '../types';

export interface SceneHooks {
  audio: ObservatoryAudio;
  onStateChanged: (state: SimulationState, signalLabel?: string) => void;
  onTriggerConcept: (concept: ConceptId) => void;
  onToast: (message: string) => void;
  onDiscoveryComplete: (state: SimulationState) => void;
  onExpeditionVictory: (state: SimulationState) => void;
}

interface BackgroundStar {
  lonOffsetDeg: number; // -26..+26 from trueLongitude
  latOffset: number; // -1.35..+1.35
  size: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  color: number;
}

interface WindStreak {
  bandIdx: number;
  x: number; // -1..1
  yOffset: number; // within band
  length: number;
  speed: number;
  alpha: number;
}

function shortestAngleDiff(a: number, b: number): number {
  let d = ((a - b + 540) % 360) - 180;
  if (d < -180) d += 360;
  return d;
}

function wrapDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export class ObservatoryScene extends Phaser.Scene {
  private hooks!: SceneHooks;
  public simState!: SimulationState;

  // Layout geometry (recomputed on resize)
  private viewW = 1280;
  private viewH = 720;
  private centerX = 640;
  private centerY = 340;
  private plotRadius = 210;

  // Background & sprites
  private bgImage!: Phaser.GameObjects.Image;
  private gfxBack!: Phaser.GameObjects.Graphics;
  private gfxFront!: Phaser.GameObjects.Graphics;
  private sunSprite!: Phaser.GameObjects.Image;
  private uranusSprite!: Phaser.GameObjects.Image;
  private neptuneSprite!: Phaser.GameObjects.Image;
  private probeSprite!: Phaser.GameObjects.Image;
  private darkSpotSprites: Phaser.GameObjects.Image[] = [];

  // Canvas labels (degree markers & floating year labels)
  private degreeLabels: Phaser.GameObjects.Text[] = [];
  private uranusLabel!: Phaser.GameObjects.Text;
  private hiddenLabel!: Phaser.GameObjects.Text;

  // Phase 1 data
  private residuals: ResidualPoint[] = [];
  private uranusOrbitAngleDeg = 0;
  private draggingAstrolabe = false;
  private lastClickLonTick = -999;

  // Phase 2 data
  private skyStars: BackgroundStar[] = [];
  private trueLatOffset = 0.08;
  private draggingSky = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private signalLabel = 'Scanning…';
  private shutterFlashAlpha = 0;

  // Phase 3 data
  private windBands: WindBand[] = [];
  private darkSpots: DarkSpotEntity[] = [];
  private windStreaks: WindStreak[] = [];
  private draggingProbe = false;
  private scanPulseRadius = 0;
  private scanPulseAlpha = 0;

  // Keyboard
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keySpace?: Phaser.Input.Keyboard.Key;

  private elapsedSec = 0;
  private paused = false;

  constructor() {
    super('ObservatoryScene');
  }

  public bindHooks(hooks: SceneHooks): void {
    this.hooks = hooks;
  }

  preload(): void {
    this.load.image('starfield_bg', 'assets/backgrounds/starfield_bg.png');
    this.load.image('sun', 'assets/sprites/sun.png');
    this.load.image('uranus', 'assets/sprites/uranus.png');
    this.load.image('neptune', 'assets/sprites/neptune.png');
    this.load.image('probe', 'assets/sprites/probe.png');
    this.load.image('dark_spot', 'assets/sprites/dark_spot.png');
  }

  create(): void {
    this.paused = false;
    this.elapsedSec = 0;
    this.draggingAstrolabe = false;
    this.draggingSky = false;
    this.draggingProbe = false;
    this.lastClickLonTick = -999;
    this.darkSpotSprites = [];
    this.degreeLabels = [];

    this.bgImage = this.add.image(0, 0, 'starfield_bg').setDepth(0);
    this.gfxBack = this.add.graphics().setDepth(2);

    this.sunSprite = this.add.image(0, 0, 'sun').setDepth(4);
    this.uranusSprite = this.add.image(0, 0, 'uranus').setDepth(6);
    this.neptuneSprite = this.add.image(0, 0, 'neptune').setDepth(5);
    this.probeSprite = this.add.image(0, 0, 'probe').setDepth(10);

    for (let i = 0; i < 2; i++) {
      const sp = this.add.image(0, 0, 'dark_spot').setDepth(7).setVisible(false);
      this.darkSpotSprites.push(sp);
    }

    this.gfxFront = this.add.graphics().setDepth(12);

    // Engraved brass degree labels (0, 90, 180, 270)
    const cardinals = ['0°', '90°', '180°', '270°'];
    for (const lbl of cardinals) {
      const t = this.add
        .text(0, 0, lbl, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          color: '#F3D97E',
          stroke: '#0A1628',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(13);
      this.degreeLabels.push(t);
    }

    this.uranusLabel = this.add
      .text(0, 0, 'URANUS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#9CF3FF',
        stroke: '#0A1628',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(13);

    this.hiddenLabel = this.add
      .text(0, 0, 'PREDICTED PLANET ?', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#F3D97E',
        stroke: '#0A1628',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(13);

    // Keyboard bindings
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    // Pointer interactions
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);

    // Responsive resize
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.input.off('pointerdown', this.handlePointerDown, this);
      this.input.off('pointermove', this.handlePointerMove, this);
      this.input.off('pointerup', this.handlePointerUp, this);
    });

    this.initNewSimulation(false, 0);
    this.layout(this.scale.width, this.scale.height);
  }

  public initNewSimulation(startPlaying: boolean, bestScore = 0): void {
    // Pick a fresh hidden Neptune longitude (keep historically evocative range or varied)
    const possibleLons = [318, 326, 44, 132, 224, 296];
    const trueLon = possibleLons[Math.floor(Math.random() * possibleLons.length)];
    const trueMass = 17; // Real Neptune is ~17.15 Earth masses
    const initialGuessLon = wrapDeg(trueLon + 135);

    this.trueLatOffset = (Math.random() - 0.5) * 0.36;
    this.uranusOrbitAngleDeg = wrapDeg(trueLon - 40);

    // Build 5 inspectable orbital residual points centered around the hidden planet's pull zone
    const offsets = [-64, -30, 0, 32, 66];
    const years = [1802, 1814, 1824, 1835, 1846];
    this.residuals = offsets.map((off, idx) => {
      const angleDeg = wrapDeg(trueLon + off);
      // Residual is strongest near conjunction (off ~ 0)
      const distFactor = Math.cos((off * Math.PI) / 140);
      const residualArcsec = Math.round((32 + 95 * Math.max(0.2, distFactor)) * 10) / 10;
      return {
        id: idx,
        year: years[idx],
        angleDeg,
        residualArcsec,
        pullDirectionDeg: trueLon,
        inspected: false,
        label: `${years[idx]} (+${Math.round(residualArcsec)}")`,
      };
    });

    // Generate Phase 2 starfield
    this.skyStars = [];
    const starColors = [0xffffff, 0xfff2cc, 0xd8ecff, 0xffe4b5, 0xb8d8ff];
    for (let i = 0; i < 145; i++) {
      const lonOff = (Math.random() - 0.5) * 52;
      const latOff = (Math.random() - 0.5) * 2.4;
      // Keep a small clear halo around Neptune so it reads unmistakably
      if (Math.hypot(lonOff, (latOff - this.trueLatOffset) * 14) < 2.2) continue;
      this.skyStars.push({
        lonOffsetDeg: lonOff,
        latOffset: latOff,
        size: 0.9 + Math.random() * 2.1,
        baseAlpha: 0.38 + Math.random() * 0.55,
        twinkleSpeed: 2.2 + Math.random() * 5.2,
        twinklePhase: Math.random() * Math.PI * 2,
        color: starColors[i % starColors.length],
      });
    }

    // Generate Phase 3 wind bands & Great Dark Spots
    this.windBands = [
      {
        id: 0,
        name: 'Northern Polar Jet',
        latMin: -0.92,
        latMax: -0.32,
        speedKmh: 1240,
        direction: 1,
        measured: false,
        fact: 'High-latitude jets whip frozen methane clouds eastward at 1,240 km/h!',
      },
      {
        id: 1,
        name: 'Equatorial Supersonic Jet',
        latMin: -0.32,
        latMax: 0.32,
        speedKmh: 2100,
        direction: -1,
        measured: false,
        fact: '2,100 km/h! Fastest sustained planetary winds in our Solar System!',
      },
      {
        id: 2,
        name: 'Southern Storm Belt',
        latMin: 0.32,
        latMax: 0.92,
        speedKmh: 1680,
        direction: -1,
        measured: false,
        fact: 'Internal planetary heat fuels 1,680 km/h winds and giant dark vortices!',
      },
    ];

    this.darkSpots = [
      {
        id: 0,
        normX: -0.28,
        normY: 0.42,
        driftSpeed: -0.055,
        scanned: false,
        lifePhase: 0.2,
        name: 'Great Dark Spot Alpha',
      },
      {
        id: 1,
        normX: 0.32,
        normY: -0.45,
        driftSpeed: 0.045,
        scanned: false,
        lifePhase: 2.1,
        name: 'Northern Dark Vortex',
      },
    ];

    this.windStreaks = [];
    for (let i = 0; i < 42; i++) {
      const bandIdx = i % 3;
      const b = this.windBands[bandIdx];
      this.windStreaks.push({
        bandIdx,
        x: (Math.random() - 0.5) * 1.8,
        yOffset: b.latMin + 0.08 + Math.random() * (b.latMax - b.latMin - 0.16),
        length: 0.14 + Math.random() * 0.22,
        speed: (0.28 + (b.speedKmh / 2100) * 0.65) * b.direction,
        alpha: 0.28 + Math.random() * 0.45,
      });
    }

    const prevBest = this.simState?.bestScore ?? bestScore;
    const prevTutorial = this.simState?.tutorialCompleted ?? false;
    const prevConcepts = this.simState?.seenConcepts ?? [];

    this.simState = {
      screen: startPlaying ? 'playing' : 'title',
      phase: 1,
      score: 0,
      bestScore: Math.max(prevBest, bestScore),
      lives: 3,
      trueLongitudeDeg: trueLon,
      trueMassEarth: trueMass,
      predictedLongitudeDeg: initialGuessLon,
      predictedMassEarth: 12,
      fitPercent: 0,
      inspectedCount: 0,
      totalWiggles: this.residuals.length,
      telescopeLonDeg: wrapDeg(initialGuessLon + 6),
      telescopeLatOffset: -0.22,
      neptuneFound: false,
      angularErrorDeg: 0,
      probeX: 0,
      probeY: 0,
      bandsMeasured: 0,
      spotsScanned: 0,
      currentBandName: 'Equatorial Supersonic Jet',
      currentWindKmh: 2100,
      tutorialCompleted: prevTutorial,
      seenConcepts: [...prevConcepts],
      player: {
        longitude: initialGuessLon,
        mass: 12,
        probeX: 0,
        probeY: 0,
      },
    };

    this.recomputeFit();
    this.syncVisibility();
    this.emitState();
  }

  public setBestScore(best: number): void {
    if (this.simState) {
      this.simState.bestScore = Math.max(this.simState.bestScore, best);
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public startExpedition(): void {
    this.simState.screen = 'playing';
    this.syncVisibility();
    this.emitState();
  }

  public setPhase(phase: GamePhase): void {
    this.simState.phase = phase;
    if (phase === 2) {
      // Aim telescope near predicted coordinates (and within ±10° of true Neptune so it's always searchable)
      const predDiff = shortestAngleDiff(this.simState.predictedLongitudeDeg, this.simState.trueLongitudeDeg);
      const clampedOffset = Phaser.Math.Clamp(predDiff, -9, 9);
      const searchNudge = Math.abs(clampedOffset) < 2.5 ? -5.5 : clampedOffset;
      this.simState.telescopeLonDeg = wrapDeg(this.simState.trueLongitudeDeg + searchNudge);
      this.simState.telescopeLatOffset = -0.2;
      this.simState.neptuneFound = false;
      this.updateTelescopeSignal();
      this.triggerConceptOnce('triangulation');
    } else if (phase === 3) {
      this.simState.probeX = 0;
      this.simState.probeY = 0;
      this.updateProbeTelemetry();
      this.triggerConceptOnce('supersonic_winds');
    }
    this.syncVisibility();
    this.layout(this.viewW, this.viewH);
    this.emitState();
  }

  public setPredictedLongitude(deg: number): void {
    const wrapped = wrapDeg(deg);
    this.simState.predictedLongitudeDeg = wrapped;
    this.simState.player.longitude = wrapped;
    const tick = Math.floor(wrapped / 4);
    if (tick !== this.lastClickLonTick) {
      this.lastClickLonTick = tick;
      this.hooks?.audio.playBrassClick(0.95 + (wrapped / 360) * 0.25);
    }
    this.recomputeFit();
    this.emitState();
  }

  public setPredictedMass(mass: number): void {
    const clamped = Math.max(5, Math.min(30, Math.round(mass)));
    if (clamped !== this.simState.predictedMassEarth) {
      this.simState.predictedMassEarth = clamped;
      this.simState.player.mass = clamped;
      this.hooks?.audio.playBrassClick(0.85 + ((clamped - 5) / 25) * 0.4);
      this.recomputeFit();
      this.emitState();
    }
  }

  public lockPrediction(): void {
    if (this.simState.phase !== 1) return;
    if (this.simState.inspectedCount < 3) {
      this.hooks?.audio.playSoftWarn();
      this.hooks?.onToast('Inspect at least 3 glowing cyan orbital wiggles first!');
      return;
    }
    if (this.simState.fitPercent < 85) {
      this.hooks?.audio.playSoftWarn();
      this.hooks?.onToast('Rotate the Brass Astrolabe & adjust Mass until Gravity Fit exceeds 85%!');
      return;
    }

    const angErr = Math.abs(shortestAngleDiff(this.simState.predictedLongitudeDeg, this.simState.trueLongitudeDeg));
    this.simState.angularErrorDeg = angErr;
    const phase1Bonus = Math.round(300 + this.simState.fitPercent * 3);
    this.simState.score += phase1Bonus;
    this.hooks?.audio.playDiscoveryFanfare();
    this.hooks?.onToast(`Coordinates locked (${Math.round(this.simState.predictedLongitudeDeg)}°)! Aiming Observatory Telescope…`);
    this.setPhase(2);
  }

  public panTelescope(dlon: number, dlat: number): void {
    if (this.simState.phase !== 2) return;
    this.simState.telescopeLonDeg = wrapDeg(this.simState.telescopeLonDeg + dlon);
    this.simState.telescopeLatOffset = Phaser.Math.Clamp(this.simState.telescopeLatOffset + dlat, -0.95, 0.95);
    this.hooks?.audio.playBrassClick(1.1);
    this.updateTelescopeSignal();
    this.emitState();
  }

  public captureTelescopeTarget(): void {
    if (this.simState.phase !== 2 || this.simState.neptuneFound) return;
    this.hooks?.audio.playTelescopeShutter();
    this.shutterFlashAlpha = 0.75;

    const dist = this.getTelescopeTargetDistance();
    if (dist <= 3.6) {
      this.simState.neptuneFound = true;
      this.simState.score += 500;
      this.simState.bestScore = Math.max(this.simState.bestScore, this.simState.score);
      this.hooks?.audio.playDiscoveryFanfare();
      this.emitState();
      this.hooks?.onDiscoveryComplete(this.simState);
    } else if (dist <= 9.0) {
      this.hooks?.onToast('Close! Center the steady cobalt-blue disc inside the brass reticle.');
    } else {
      this.hooks?.onToast('Only twinkling stars here. Pan toward your predicted longitude!');
    }
  }

  public performProbeScan(): void {
    if (this.simState.phase !== 3) return;
    this.scanPulseRadius = 18;
    this.scanPulseAlpha = 1.0;

    let loggedSomething = false;

    // Check Great Dark Spots first
    for (const spot of this.darkSpots) {
      const d = Math.hypot(this.simState.probeX - spot.normX, this.simState.probeY - spot.normY);
      if (d < 0.28) {
        if (!spot.scanned) {
          spot.scanned = true;
          this.simState.spotsScanned++;
          this.simState.score += 250;
          loggedSomething = true;
          this.hooks?.audio.playWindWhoosh(1.25);
          this.hooks?.onToast(`Scanned ${spot.name}! Earth-sized transient storm logged.`);
          this.triggerConceptOnce('great_dark_spot');
        } else {
          this.hooks?.onToast(`${spot.name} already logged—move to another vortex or wind band!`);
          loggedSomething = true;
        }
        break;
      }
    }

    // Check current wind band
    const band = this.getWindBandAt(this.simState.probeY);
    if (band && !band.measured) {
      band.measured = true;
      this.simState.bandsMeasured++;
      this.simState.score += 200;
      loggedSomething = true;
      this.hooks?.audio.playWindWhoosh(band.speedKmh / 1600);
      this.hooks?.onToast(`${band.name}: ${band.speedKmh.toLocaleString()} km/h logged! ${band.fact}`);
    } else if (!loggedSomething && band) {
      this.hooks?.audio.playWindWhoosh(0.8);
      this.hooks?.onToast(`${band.name} already measured—steer probe to another latitude band or Dark Spot!`);
    }

    this.simState.bestScore = Math.max(this.simState.bestScore, this.simState.score);
    this.emitState();

    // Check expedition completion
    if (this.simState.bandsMeasured >= 3 && this.simState.spotsScanned >= 2) {
      this.simState.screen = 'gameover';
      this.simState.score += 300;
      this.simState.bestScore = Math.max(this.simState.bestScore, this.simState.score);
      this.hooks?.audio.playDiscoveryFanfare();
      this.emitState();
      this.hooks?.onExpeditionVictory(this.simState);
    }
  }

  public simStep(seconds: number): void {
    const dt = Math.max(0, Math.min(seconds, 5));
    const steps = Math.max(1, Math.ceil(dt / 0.05));
    const stepDt = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.advanceSimulation(stepDt);
    }
    this.renderFrame();
  }

  private recomputeFit(): void {
    const angErr = Math.abs(shortestAngleDiff(this.simState.predictedLongitudeDeg, this.simState.trueLongitudeDeg));
    const massErr = Math.abs(this.simState.predictedMassEarth - this.simState.trueMassEarth);

    // Smooth, intuitive educational fit score: 75% longitude alignment + 25% mass estimate
    const angScore = Math.max(0, 1 - angErr / 48);
    const massScore = Math.max(0, 1 - massErr / 16);
    this.simState.fitPercent = Math.round((angScore * 0.78 + massScore * 0.22) * 100);
  }

  private getTelescopeTargetDistance(): number {
    const dLon = shortestAngleDiff(this.simState.telescopeLonDeg, this.simState.trueLongitudeDeg);
    const dLat = (this.simState.telescopeLatOffset - this.trueLatOffset) * 14;
    return Math.hypot(dLon, dLat);
  }

  private updateTelescopeSignal(): void {
    const dist = this.getTelescopeTargetDistance();
    if (dist <= 3.6) {
      this.signalLabel = 'Cobalt Target Locked!';
    } else if (dist <= 9.0) {
      this.signalLabel = 'Steady Blue Disc Nearby';
    } else {
      this.signalLabel = 'Twinkling Starfield';
    }
  }

  private getWindBandAt(normY: number): WindBand | undefined {
    return this.windBands.find((b) => normY >= b.latMin && normY <= b.latMax) ?? this.windBands[1];
  }

  private updateProbeTelemetry(): void {
    const band = this.getWindBandAt(this.simState.probeY);
    if (band) {
      this.simState.currentBandName = band.name;
      this.simState.currentWindKmh = band.speedKmh;
    }
    this.simState.player.probeX = Math.round(this.simState.probeX * 100) / 100;
    this.simState.player.probeY = Math.round(this.simState.probeY * 100) / 100;
  }

  private triggerConceptOnce(concept: ConceptId): void {
    if (!this.simState.seenConcepts.includes(concept)) {
      this.simState.seenConcepts.push(concept);
      this.hooks?.onTriggerConcept(concept);
    }
  }

  private emitState(): void {
    this.hooks?.onStateChanged(this.simState, this.signalLabel);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(320, height);

    // Cover background cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(this.viewW / 2, this.viewH / 2);
      const scaleX = this.viewW / this.bgImage.width;
      const scaleY = this.viewH / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Reserve safe top & bottom bands for HUD so the astrometry plotter / telescope / Neptune never clip!
    const isPortraitPhone = this.viewW < 640 && this.viewH > this.viewW;
    const topSafe = isPortraitPhone ? 156 : this.viewH < 500 ? 64 : 96;
    const bottomSafe = isPortraitPhone ? 286 : this.viewH < 500 ? 94 : 154;
    const availH = Math.max(150, this.viewH - topSafe - bottomSafe);
    const availW = Math.max(220, this.viewW - 44);

    this.centerX = this.viewW / 2;
    this.centerY = topSafe + availH / 2;
    this.plotRadius = Math.max(85, Math.min(availW, availH) * 0.44);

    // Scale sprites proportionally to plotRadius
    this.sunSprite.setPosition(this.centerX, this.centerY);
    this.sunSprite.setDisplaySize(this.plotRadius * 0.24, this.plotRadius * 0.24);

    this.uranusSprite.setDisplaySize(this.plotRadius * 0.145, this.plotRadius * 0.145);

    if (this.simState?.phase === 3) {
      const neptuneDiam = this.plotRadius * 1.92;
      this.neptuneSprite.setPosition(this.centerX, this.centerY);
      this.neptuneSprite.setDisplaySize(neptuneDiam, neptuneDiam);
      this.probeSprite.setDisplaySize(this.plotRadius * 0.26, this.plotRadius * 0.26);
      for (const sp of this.darkSpotSprites) {
        sp.setDisplaySize(this.plotRadius * 0.44, this.plotRadius * 0.29);
      }
    } else if (this.simState?.phase === 2) {
      const discSize = Math.max(16, this.plotRadius * 0.11);
      this.neptuneSprite.setDisplaySize(discSize, discSize);
    } else {
      this.neptuneSprite.setDisplaySize(this.plotRadius * 0.14, this.plotRadius * 0.14);
    }

    // Position cardinal degree labels outside astrolabe ring
    const lblR = this.plotRadius * 1.11;
    const angles = [0, 90, 180, 270];
    this.degreeLabels.forEach((lbl, idx) => {
      const rad = Phaser.Math.DegToRad(angles[idx] - 90);
      lbl.setPosition(this.centerX + Math.cos(rad) * lblR, this.centerY + Math.sin(rad) * lblR);
    });
  }

  private syncVisibility(): void {
    const p = this.simState.phase;
    const isPhase1 = p === 1;
    const isPhase2 = p === 2;
    const isPhase3 = p === 3;

    this.sunSprite.setVisible(isPhase1);
    this.uranusSprite.setVisible(isPhase1);
    this.uranusLabel.setVisible(isPhase1);
    this.hiddenLabel.setVisible(isPhase1);
    this.degreeLabels.forEach((l) => l.setVisible(isPhase1));

    this.neptuneSprite.setVisible(isPhase2 || isPhase3);
    this.probeSprite.setVisible(isPhase3);
    this.darkSpotSprites.forEach((sp) => sp.setVisible(isPhase3));
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.paused || this.simState.screen !== 'playing') return;

    const px = pointer.x;
    const py = pointer.y;

    if (this.simState.phase === 1) {
      // 1. Check if clicking an orbital residual marker
      const uranusR = this.plotRadius * 0.62;
      for (const res of this.residuals) {
        const pos = this.getResidualScreenPos(res, uranusR);
        if (Phaser.Math.Distance.Between(px, py, pos.x, pos.y) <= Math.max(26, this.plotRadius * 0.13)) {
          if (!res.inspected) {
            res.inspected = true;
            this.simState.inspectedCount++;
            this.simState.score += 75;
            this.hooks?.audio.playChalkTap();
            this.hooks?.onToast(`Logged ${res.year} observation: Uranus pulled +${res.residualArcsec}" off-path!`);
            if (this.simState.inspectedCount === 1) {
              this.triggerConceptOnce('orbital_residuals');
            } else if (this.simState.inspectedCount === 3) {
              this.triggerConceptOnce('gravitational_perturbation');
            }
            this.emitState();
          } else {
            this.hooks?.audio.playChalkTap();
            this.hooks?.onToast(`${res.year}: Gravitational pull detected toward ~${Math.round(res.pullDirectionDeg)}° sector.`);
          }
          return;
        }
      }

      // 2. Otherwise start dragging the brass astrolabe ring
      const distFromCenter = Phaser.Math.Distance.Between(px, py, this.centerX, this.centerY);
      if (distFromCenter > this.plotRadius * 0.25 && distFromCenter < this.plotRadius * 1.35) {
        this.draggingAstrolabe = true;
        this.updateAstrolabeFromPointer(px, py);
      }
    } else if (this.simState.phase === 2) {
      // Check if directly clicking on Neptune inside the eyepiece
      const neptunePos = this.getTelescopeObjectPos(0, this.trueLatOffset);
      const distToCenter = Phaser.Math.Distance.Between(px, py, this.centerX, this.centerY);
      if (
        distToCenter <= this.plotRadius * 0.98 &&
        Phaser.Math.Distance.Between(px, py, neptunePos.x, neptunePos.y) <= 28
      ) {
        // Center smoothly onto Neptune and capture!
        this.simState.telescopeLonDeg = this.simState.trueLongitudeDeg;
        this.simState.telescopeLatOffset = this.trueLatOffset;
        this.updateTelescopeSignal();
        this.captureTelescopeTarget();
        return;
      }

      this.draggingSky = true;
      this.lastPointerX = px;
      this.lastPointerY = py;
    } else if (this.simState.phase === 3) {
      this.draggingProbe = true;
      this.moveProbeToPointer(px, py);
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.paused || this.simState.screen !== 'playing' || !pointer.isDown) return;

    if (this.simState.phase === 1 && this.draggingAstrolabe) {
      this.updateAstrolabeFromPointer(pointer.x, pointer.y);
    } else if (this.simState.phase === 2 && this.draggingSky) {
      const dx = pointer.x - this.lastPointerX;
      const dy = pointer.y - this.lastPointerY;
      this.lastPointerX = pointer.x;
      this.lastPointerY = pointer.y;

      const degPerPx = 22 / Math.max(100, this.plotRadius * 2);
      const latPerPx = 1.6 / Math.max(100, this.plotRadius * 2);
      this.simState.telescopeLonDeg = wrapDeg(this.simState.telescopeLonDeg - dx * degPerPx);
      this.simState.telescopeLatOffset = Phaser.Math.Clamp(
        this.simState.telescopeLatOffset - dy * latPerPx,
        -0.95,
        0.95,
      );
      this.updateTelescopeSignal();
      this.emitState();
    } else if (this.simState.phase === 3 && this.draggingProbe) {
      this.moveProbeToPointer(pointer.x, pointer.y);
    }
  }

  private handlePointerUp(): void {
    this.draggingAstrolabe = false;
    this.draggingSky = false;
    this.draggingProbe = false;
  }

  private updateAstrolabeFromPointer(px: number, py: number): void {
    const rad = Math.atan2(py - this.centerY, px - this.centerX);
    const deg = wrapDeg(Phaser.Math.RadToDeg(rad) + 90);
    this.setPredictedLongitude(deg);
  }

  private moveProbeToPointer(px: number, py: number): void {
    const r = this.plotRadius * 0.92;
    let nx = (px - this.centerX) / r;
    let ny = (py - this.centerY) / r;
    const mag = Math.hypot(nx, ny);
    if (mag > 0.88) {
      nx = (nx / mag) * 0.88;
      ny = (ny / mag) * 0.88;
    }
    this.simState.probeX = nx;
    this.simState.probeY = ny;
    this.updateProbeTelemetry();
    this.emitState();
  }

  private getResidualScreenPos(res: ResidualPoint, uranusR: number): { x: number; y: number } {
    const rad = Phaser.Math.DegToRad(res.angleDeg - 90);
    // Exaggerate outward wiggle so K-12 students clearly see Uranus deviating from the gold circle
    const wiggleOffset = (res.residualArcsec / 127) * (this.plotRadius * 0.085);
    const r = uranusR + wiggleOffset;
    return {
      x: this.centerX + Math.cos(rad) * r,
      y: this.centerY + Math.sin(rad) * r,
    };
  }

  private getTelescopeObjectPos(lonOffsetFromTrue: number, latOffset: number): { x: number; y: number } {
    const objLon = wrapDeg(this.simState.trueLongitudeDeg + lonOffsetFromTrue);
    const dLon = shortestAngleDiff(objLon, this.simState.telescopeLonDeg);
    const dLat = latOffset - this.simState.telescopeLatOffset;

    const pxPerDeg = (this.plotRadius * 2) / 22;
    const pxPerLat = (this.plotRadius * 2) / 1.6;
    return {
      x: this.centerX + dLon * pxPerDeg,
      y: this.centerY + dLat * pxPerLat,
    };
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    if (!this.paused) {
      this.handleKeyboard(dt);
      this.advanceSimulation(dt);
    }
    this.renderFrame();
  }

  private handleKeyboard(dt: number): void {
    if (this.simState.screen !== 'playing') return;

    const left = this.cursors?.left.isDown || this.keyA?.isDown;
    const right = this.cursors?.right.isDown || this.keyD?.isDown;
    const up = this.cursors?.up.isDown || this.keyW?.isDown;
    const down = this.cursors?.down.isDown || this.keyS?.isDown;

    if (this.simState.phase === 1) {
      if (left) this.setPredictedLongitude(this.simState.predictedLongitudeDeg - 65 * dt);
      if (right) this.setPredictedLongitude(this.simState.predictedLongitudeDeg + 65 * dt);
      if (up && Math.floor(this.elapsedSec * 8) !== Math.floor((this.elapsedSec + dt) * 8)) {
        this.setPredictedMass(this.simState.predictedMassEarth + 1);
      }
      if (down && Math.floor(this.elapsedSec * 8) !== Math.floor((this.elapsedSec + dt) * 8)) {
        this.setPredictedMass(this.simState.predictedMassEarth - 1);
      }
    } else if (this.simState.phase === 2) {
      let moved = false;
      if (left) {
        this.simState.telescopeLonDeg = wrapDeg(this.simState.telescopeLonDeg - 14 * dt);
        moved = true;
      }
      if (right) {
        this.simState.telescopeLonDeg = wrapDeg(this.simState.telescopeLonDeg + 14 * dt);
        moved = true;
      }
      if (up) {
        this.simState.telescopeLatOffset = Phaser.Math.Clamp(this.simState.telescopeLatOffset - 0.85 * dt, -0.95, 0.95);
        moved = true;
      }
      if (down) {
        this.simState.telescopeLatOffset = Phaser.Math.Clamp(this.simState.telescopeLatOffset + 0.85 * dt, -0.95, 0.95);
        moved = true;
      }
      if (moved) {
        this.updateTelescopeSignal();
        this.emitState();
      }
      if (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) {
        this.captureTelescopeTarget();
      }
    } else if (this.simState.phase === 3) {
      let moved = false;
      const spd = 0.95 * dt;
      if (left) {
        this.simState.probeX -= spd;
        moved = true;
      }
      if (right) {
        this.simState.probeX += spd;
        moved = true;
      }
      if (up) {
        this.simState.probeY -= spd;
        moved = true;
      }
      if (down) {
        this.simState.probeY += spd;
        moved = true;
      }
      if (moved) {
        const mag = Math.hypot(this.simState.probeX, this.simState.probeY);
        if (mag > 0.88) {
          this.simState.probeX = (this.simState.probeX / mag) * 0.88;
          this.simState.probeY = (this.simState.probeY / mag) * 0.88;
        }
        this.updateProbeTelemetry();
        this.emitState();
      }
      if (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) {
        this.performProbeScan();
      }
    }
  }

  private advanceSimulation(dt: number): void {
    this.elapsedSec += dt;

    // Gentle orbital motion of Uranus & Sun corona spin
    this.uranusOrbitAngleDeg = wrapDeg(this.uranusOrbitAngleDeg + 7.5 * dt);
    this.sunSprite.rotation += 0.14 * dt;

    if (this.shutterFlashAlpha > 0) {
      this.shutterFlashAlpha = Math.max(0, this.shutterFlashAlpha - dt * 2.4);
    }

    if (this.scanPulseAlpha > 0) {
      this.scanPulseRadius += 190 * dt;
      this.scanPulseAlpha = Math.max(0, this.scanPulseAlpha - dt * 1.6);
    }

    if (this.simState.phase === 3) {
      // Animate supersonic methane wind streaks
      for (const s of this.windStreaks) {
        s.x += s.speed * dt;
        if (s.x > 1.05) s.x = -1.05;
        if (s.x < -1.05) s.x = 1.05;
      }
      // Drift transient Great Dark Spots across Neptune's face
      for (const spot of this.darkSpots) {
        spot.normX += spot.driftSpeed * dt;
        if (spot.normX < -0.58) spot.normX = 0.58;
        if (spot.normX > 0.58) spot.normX = -0.58;
        spot.lifePhase += dt * 1.1;
      }
    }
  }

  private renderFrame(): void {
    this.gfxBack.clear();
    this.gfxFront.clear();

    if (this.simState.phase === 1) {
      this.renderPhase1();
    } else if (this.simState.phase === 2) {
      this.renderPhase2();
    } else {
      this.renderPhase3();
    }
  }

  private renderPhase1(): void {
    const cx = this.centerX;
    const cy = this.centerY;
    const R = this.plotRadius;
    const uranusR = R * 0.62;
    const neptuneOrbitR = R * 0.94;

    // 1. Deep-cobalt radar backdrop disc
    this.gfxBack.fillStyle(0x0a1628, 0.72);
    this.gfxBack.fillCircle(cx, cy, R * 1.06);

    // 2. Brass astrometry radial spokes (every 30 deg) & concentric rings
    this.gfxBack.lineStyle(1, 0xd4af37, 0.22);
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = Phaser.Math.DegToRad(deg - 90);
      this.gfxBack.lineBetween(cx + Math.cos(rad) * R * 0.16, cy + Math.sin(rad) * R * 0.16, cx + Math.cos(rad) * R * 1.03, cy + Math.sin(rad) * R * 1.03);
    }
    this.gfxBack.strokeCircle(cx, cy, R * 0.34);
    this.gfxBack.strokeCircle(cx, cy, R * 0.80);

    // 3. Outer Brass Astrolabe Ring with 72 engraved degree ticks
    this.gfxBack.lineStyle(4, 0xb8860b, 0.9);
    this.gfxBack.strokeCircle(cx, cy, R * 1.03);
    this.gfxBack.lineStyle(1.5, 0xf3d97e, 0.95);
    this.gfxBack.strokeCircle(cx, cy, R * 0.99);

    for (let deg = 0; deg < 360; deg += 5) {
      const rad = Phaser.Math.DegToRad(deg - 90);
      const major = deg % 30 === 0;
      const inner = major ? R * 0.95 : R * 0.99;
      const outer = R * 1.04;
      this.gfxBack.lineStyle(major ? 2 : 1, major ? 0xf3d97e : 0xd4af37, major ? 0.9 : 0.45);
      this.gfxBack.lineBetween(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner, cx + Math.cos(rad) * outer, cy + Math.sin(rad) * outer);
    }

    // 4. Uranus Predicted Classical Orbit (dashed gold)
    this.gfxBack.lineStyle(2, 0xd4af37, 0.72);
    for (let deg = 0; deg < 360; deg += 8) {
      const a1 = Phaser.Math.DegToRad(deg - 90);
      const a2 = Phaser.Math.DegToRad(deg + 4 - 90);
      this.gfxBack.lineBetween(cx + Math.cos(a1) * uranusR, cy + Math.sin(a1) * uranusR, cx + Math.cos(a2) * uranusR, cy + Math.sin(a2) * uranusR);
    }

    // 5. Uranus Actual Observed Path (glowing cyan with subtle perturbation bulge near trueLongitude)
    this.gfxBack.lineStyle(2.5, 0x4ee2ec, 0.82);
    this.gfxBack.beginPath();
    for (let deg = 0; deg <= 360; deg += 4) {
      const diff = Math.abs(shortestAngleDiff(deg, this.simState.trueLongitudeDeg));
      const bulge = Math.max(0, Math.cos((Math.min(diff, 90) * Math.PI) / 180)) * (R * 0.085);
      const r = uranusR + bulge;
      const rad = Phaser.Math.DegToRad(deg - 90);
      const x = cx + Math.cos(rad) * r;
      const y = cy + Math.sin(rad) * r;
      if (deg === 0) this.gfxBack.moveTo(x, y);
      else this.gfxBack.lineTo(x, y);
    }
    this.gfxBack.strokePath();

    // 6. Position orbiting Uranus sprite
    const uDiff = Math.abs(shortestAngleDiff(this.uranusOrbitAngleDeg, this.simState.trueLongitudeDeg));
    const uBulge = Math.max(0, Math.cos((Math.min(uDiff, 90) * Math.PI) / 180)) * (R * 0.085);
    const uRad = Phaser.Math.DegToRad(this.uranusOrbitAngleDeg - 90);
    const ux = cx + Math.cos(uRad) * (uranusR + uBulge);
    const uy = cy + Math.sin(uRad) * (uranusR + uBulge);
    this.uranusSprite.setPosition(ux, uy);
    this.uranusLabel.setPosition(ux, uy - this.plotRadius * 0.11);

    // 7. Player's Brass Astrolabe Sighting Line & Predicted Hidden Planet Marker
    const predRad = Phaser.Math.DegToRad(this.simState.predictedLongitudeDeg - 90);
    const predX = cx + Math.cos(predRad) * neptuneOrbitR;
    const predY = cy + Math.sin(predRad) * neptuneOrbitR;

    // Brass sighting arm from Sun to outer ring
    this.gfxFront.lineStyle(2, 0xf3d97e, 0.55);
    this.gfxFront.lineBetween(cx, cy, predX, predY);

    // Predicted planet ghost halo (scaled gently by estimated mass)
    const massRadius = 11 + ((this.simState.predictedMassEarth - 5) / 25) * 14;
    this.gfxFront.fillStyle(0x1b4fd8, 0.45);
    this.gfxFront.fillCircle(predX, predY, massRadius);
    this.gfxFront.lineStyle(2.5, 0xf3d97e, 1);
    this.gfxFront.strokeCircle(predX, predY, massRadius);
    this.gfxFront.lineStyle(1.5, 0x4ee2ec, 0.9);
    this.gfxFront.strokeCircle(predX, predY, massRadius + 4 + Math.sin(this.elapsedSec * 4) * 2);

    this.hiddenLabel.setPosition(predX, predY - massRadius - 14);
    this.hiddenLabel.setText(`PREDICTED (${Math.round(this.simState.predictedLongitudeDeg)}°)`);

    // 8. Clickable Orbital Residual Wiggle Markers + Gravity Tug Vectors
    for (const res of this.residuals) {
      const pos = this.getResidualScreenPos(res, uranusR);
      const pulse = 1 + Math.sin(this.elapsedSec * 4.5 + res.id) * 0.2;

      if (res.inspected) {
        // Observed gravity tug arrow (cyan, pointing toward true Neptune sector)
        const trueRad = Phaser.Math.DegToRad(this.simState.trueLongitudeDeg - 90);
        const trueTargetX = cx + Math.cos(trueRad) * neptuneOrbitR;
        const trueTargetY = cy + Math.sin(trueRad) * neptuneOrbitR;
        const obsAngle = Math.atan2(trueTargetY - pos.y, trueTargetX - pos.x);
        const arrowLen = R * 0.24;
        const tipX = pos.x + Math.cos(obsAngle) * arrowLen;
        const tipY = pos.y + Math.sin(obsAngle) * arrowLen;

        this.gfxFront.lineStyle(3, 0x4ee2ec, 0.95);
        this.gfxFront.lineBetween(pos.x, pos.y, tipX, tipY);
        this.drawArrowHead(this.gfxFront, tipX, tipY, obsAngle, 8, 0x4ee2ec);

        // Player's predicted gravity tug arrow (gold, pointing toward player's predicted planet)
        const predAngle = Math.atan2(predY - pos.y, predX - pos.x);
        const predLen = arrowLen * (0.55 + (this.simState.predictedMassEarth / 30) * 0.72);
        const pTipX = pos.x + Math.cos(predAngle) * predLen;
        const pTipY = pos.y + Math.sin(predAngle) * predLen;

        this.gfxFront.lineStyle(2, 0xf3d97e, 0.85);
        this.gfxFront.lineBetween(pos.x, pos.y, pTipX, pTipY);
        this.drawArrowHead(this.gfxFront, pTipX, pTipY, predAngle, 6, 0xf3d97e);

        // Inspected solid cyan node
        this.gfxFront.fillStyle(0x4ee2ec, 1);
        this.gfxFront.fillCircle(pos.x, pos.y, 7);
        this.gfxFront.lineStyle(2, 0xffffff, 1);
        this.gfxFront.strokeCircle(pos.x, pos.y, 7);
      } else {
        // Uninspected pulsing cyan marker inviting click
        this.gfxFront.lineStyle(2, 0x4ee2ec, 0.65);
        this.gfxFront.strokeCircle(pos.x, pos.y, 12 * pulse);
        this.gfxFront.fillStyle(0x4ee2ec, 0.9);
        this.gfxFront.fillCircle(pos.x, pos.y, 6);
      }
    }
  }

  private renderPhase2(): void {
    const cx = this.centerX;
    const cy = this.centerY;
    const R = this.plotRadius * 1.02;

    // 1. Subtle dark vignette over full viewport behind eyepiece (zero radial stroke artifacts)
    this.gfxBack.fillStyle(0x050b16, 0.72);
    this.gfxBack.fillRect(0, 0, this.viewW, this.viewH);

    // 2. Deep night-sky circular eyepiece interior
    this.gfxBack.fillStyle(0x040a17, 0.98);
    this.gfxBack.fillCircle(cx, cy, R);

    // 3. Twinkling background stars seamlessly tiled within eyepiece circle
    const pxPerDeg = (this.plotRadius * 2) / 22;
    const pxPerLat = (this.plotRadius * 2) / 1.6;
    for (const st of this.skyStars) {
      let dLon = shortestAngleDiff(wrapDeg(this.simState.trueLongitudeDeg + st.lonOffsetDeg), this.simState.telescopeLonDeg);
      // Wrap stars modulo 36° so the eyepiece always has rich stars no matter how far you pan
      dLon = ((((dLon + 18) % 36) + 36) % 36) - 18;
      const dLat = st.latOffset - this.simState.telescopeLatOffset;
      const sx = cx + dLon * pxPerDeg;
      const sy = cy + dLat * pxPerLat;
      if (Phaser.Math.Distance.Between(sx, sy, cx, cy) > R - 7) continue;
      const twinkle = 0.52 + 0.48 * Math.sin(this.elapsedSec * st.twinkleSpeed + st.twinklePhase);
      this.gfxBack.fillStyle(st.color, st.baseAlpha * twinkle);
      this.gfxBack.fillCircle(sx, sy, st.size);
    }

    // 4. Position steady cobalt-blue Neptune disc (visible only when inside eyepiece)
    const nepPos = this.getTelescopeObjectPos(0, this.trueLatOffset);
    const inView = Phaser.Math.Distance.Between(nepPos.x, nepPos.y, cx, cy) <= R - 10;
    this.neptuneSprite.setVisible(inView);
    if (inView) {
      this.neptuneSprite.setPosition(nepPos.x, nepPos.y);
      // Calm, steady royal-blue planetary halo (no twinkling!)
      this.gfxBack.fillStyle(0x2d7bf4, 0.34);
      this.gfxBack.fillCircle(nepPos.x, nepPos.y, this.neptuneSprite.displayWidth * 0.76);
    }

    // 5. Ornate Brass Telescope Eyepiece Rim
    this.gfxFront.lineStyle(12, 0x050b16, 0.95);
    this.gfxFront.strokeCircle(cx, cy, R + 8);
    this.gfxFront.lineStyle(7, 0x8a6508, 1);
    this.gfxFront.strokeCircle(cx, cy, R + 2);
    this.gfxFront.lineStyle(3, 0xf3d97e, 1);
    this.gfxFront.strokeCircle(cx, cy, R - 2);

    // 6. Precision Brass Crosshair & Target Ring
    const targetDist = this.getTelescopeTargetDistance();
    const locked = targetDist <= 3.6;
    const reticleColor = locked ? 0x4ee2ec : 0xd4af37;

    this.gfxFront.lineStyle(1.5, reticleColor, 0.55);
    this.gfxFront.lineBetween(cx - R + 10, cy, cx - 26, cy);
    this.gfxFront.lineBetween(cx + 26, cy, cx + R - 10, cy);
    this.gfxFront.lineBetween(cx, cy - R + 10, cx, cy - 26);
    this.gfxFront.lineBetween(cx, cy + 26, cx, cy + R - 10);

    this.gfxFront.lineStyle(locked ? 2.5 : 1.5, reticleColor, locked ? 0.95 : 0.7);
    this.gfxFront.strokeCircle(cx, cy, 26);
    this.gfxFront.strokeCircle(cx, cy, R * 0.52);

    // Subtle shutter flash on capture
    if (this.shutterFlashAlpha > 0) {
      this.gfxFront.fillStyle(0xf5e6c4, this.shutterFlashAlpha);
      this.gfxFront.fillCircle(cx, cy, R);
    }
  }

  private renderPhase3(): void {
    const cx = this.centerX;
    const cy = this.centerY;
    const R = this.plotRadius * 0.96;

    // 1. Subtle cobalt atmospheric glow behind Neptune
    this.gfxBack.fillStyle(0x1b4fd8, 0.22);
    this.gfxBack.fillCircle(cx, cy, R * 1.12);

    // 2. Supersonic methane wind streamlines across Neptune's face
    for (const st of this.windStreaks) {
      const band = this.windBands[st.bandIdx];
      const y = cy + st.yOffset * R;
      const halfChord = Math.sqrt(Math.max(0, 1 - st.yOffset * st.yOffset)) * R * 0.94;
      const x1 = cx + st.x * halfChord;
      const x2 = x1 + st.length * R * band.direction;
      const clampedX1 = Phaser.Math.Clamp(x1, cx - halfChord, cx + halfChord);
      const clampedX2 = Phaser.Math.Clamp(x2, cx - halfChord, cx + halfChord);
      if (Math.abs(clampedX2 - clampedX1) < 4) continue;

      const color = band.measured ? 0x5eead4 : 0xa5f3fc;
      this.gfxFront.lineStyle(band.id === 1 ? 2.6 : 1.8, color, st.alpha);
      this.gfxFront.lineBetween(clampedX1, y, clampedX2, y);
    }

    // 3. Brass atmospheric latitude divider arcs
    this.gfxFront.lineStyle(1.5, 0xd4af37, 0.55);
    for (const latY of [-0.32, 0.32]) {
      const y = cy + latY * R;
      const halfChord = Math.sqrt(1 - latY * latY) * R;
      this.gfxFront.lineBetween(cx - halfChord, y, cx + halfChord, y);
    }

    // Outer brass atmospheric radar ring
    this.gfxFront.lineStyle(3, 0xd4af37, 0.85);
    this.gfxFront.strokeCircle(cx, cy, R * 1.03);

    // 4. Position drifting Great Dark Spot sprites
    this.darkSpots.forEach((spot, idx) => {
      const sp = this.darkSpotSprites[idx];
      if (!sp) return;
      const sx = cx + spot.normX * R;
      const sy = cy + spot.normY * R;
      sp.setPosition(sx, sy);
      sp.setAlpha(0.75 + 0.2 * Math.sin(spot.lifePhase));

      // Highlight ring around each Dark Spot
      this.gfxFront.lineStyle(2, spot.scanned ? 0x5eead4 : 0xf3d97e, spot.scanned ? 0.9 : 0.75);
      this.gfxFront.strokeEllipse(sx, sy, sp.displayWidth * 0.95, sp.displayHeight * 0.95);
    });

    // 5. Position steerable brass atmospheric probe
    const px = cx + this.simState.probeX * R;
    const py = cy + this.simState.probeY * R;
    this.probeSprite.setPosition(px, py);
    this.probeSprite.rotation = Math.sin(this.elapsedSec * 3) * 0.08;

    // Scan pulse wave
    if (this.scanPulseAlpha > 0) {
      this.gfxFront.lineStyle(3, 0x4ee2ec, this.scanPulseAlpha);
      this.gfxFront.strokeCircle(px, py, this.scanPulseRadius);
    }
  }

  private drawArrowHead(
    gfx: Phaser.GameObjects.Graphics,
    tipX: number,
    tipY: number,
    angle: number,
    size: number,
    color: number,
  ): void {
    const a1 = angle + Math.PI * 0.78;
    const a2 = angle - Math.PI * 0.78;
    gfx.fillStyle(color, 1);
    gfx.fillTriangle(
      tipX,
      tipY,
      tipX + Math.cos(a1) * size,
      tipY + Math.sin(a1) * size,
      tipX + Math.cos(a2) * size,
      tipY + Math.sin(a2) * size,
    );
  }
}
