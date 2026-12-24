import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  createInitialPockets,
  getSectorForFlyby,
  MAPPED_BIN_COUNT,
  MAX_FLYBYS,
  UPGRADE_DEFS,
} from '../data/missionData';
import {
  APOAPSIS_WORLD,
  EUROPA_RADIUS_WORLD,
  evaluateRadiationField,
  periapsisKmToWorld,
  predictOrbitRisk,
  RAD_ZONE_OUTER_WORLD,
  samplePetalPoint,
  shortestAngleDeg,
  worldRadiusToAltitudeKm,
  worldToPeriapsisKm,
} from '../systems/orbitalMath';
import { AudioSystem } from '../systems/audioSystem';
import { createDefaultSave, saveMissionCheckpoint } from '../systems/saveSystem';
import {
  ActivePlume,
  FlightPhase,
  FlybyRecord,
  GameScreen,
  OrbitPlan,
  SaveData,
  TelemetrySnapshot,
  ThinIcePocket,
  UpgradeLevels,
} from '../types';

interface RadarPulse {
  x: number;
  y: number;
  aimAngle: number;
  coneHalfRad: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  evaluated: boolean;
}

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

export interface OrbitalEvents {
  telemetry: [TelemetrySnapshot];
  eduPopup: [string];
  flybySummary: [FlybyRecord, boolean, string | null]; // record, failed, newlyUnlockedPocketId
  missionComplete: [SaveData];
  saveChanged: [SaveData];
}

export class OrbitalScene extends Phaser.Scene {
  public readonly bus = new EventEmitter<OrbitalEvents>();

  private audio!: AudioSystem;
  private saveData: SaveData = createDefaultSave();
  private pockets: ThinIcePocket[] = createInitialPockets();
  private plumes: ActivePlume[] = [];

  // Screen & Flight State
  private screen: GameScreen = 'title';
  private phase: FlightPhase = 'plan';
  private paused = false;
  private timeWarp = 1;
  private elapsed = 0;

  // Plan & Orbital Flight State
  private plan: OrbitPlan = { approachAngleDeg: 35, periapsisKm: 360 };
  private flybyU = 0; // 0..1 progress along flower-petal orbit
  private flybyDurationSec = 11.5;
  private probeX = 0;
  private probeY = 0;
  private probeVx = 0;
  private probeVy = 0;
  private perturbOffsetX = 0;
  private perturbOffsetY = 0;
  private perturbVelX = 0;
  private perturbVelY = 0;
  private lastPushX = 0;
  private lastPushY = 0;
  private radiation = 0; // 0..100
  private peakRadiation = 0;
  private inRadiationZone = false;
  private lastIceKm: number | null = null;
  private radarCooldown = 0;
  private radarMaxCooldown = 0.85;
  private fluxLobeAngle = 0;

  // Per-flyby stats
  private flybyScienceEarned = 0;
  private flybyPocketsFound = 0;
  private flybyPlumesSampled = 0;
  private flybyNewPocketId: string | null = null;
  private liveTrail: Array<{ x: number; y: number; inRad: boolean }> = [];
  private pulses: RadarPulse[] = [];
  private callouts: FloatingCallout[] = [];

  // Display Objects
  private bgSprite!: Phaser.GameObjects.Image;
  private europaSprite!: Phaser.GameObjects.Image;
  private probeSprite!: Phaser.GameObjects.Image;
  private radGridGfx!: Phaser.GameObjects.Graphics;
  private petalsGfx!: Phaser.GameObjects.Graphics;
  private planGfx!: Phaser.GameObjects.Graphics;
  private surfaceOverlayGfx!: Phaser.GameObjects.Graphics;
  private plumeGfx!: Phaser.GameObjects.Graphics;
  private pulseGfx!: Phaser.GameObjects.Graphics;
  private aimHandleGfx!: Phaser.GameObjects.Graphics;

  // Dragging Aim Handle
  private draggingAim = false;
  private hudEmitAccum = 0;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  public configure(audio: AudioSystem, initialSave: SaveData): void {
    this.audio = audio;
    this.hydrateSave(initialSave);
  }

  public hydrateSave(data: SaveData): void {
    this.saveData = structuredClone(data);
    this.pockets = createInitialPockets();
    for (const p of this.pockets) {
      p.discovered = this.saveData.discoveredPocketIds.includes(p.id);
      p.plumeSampled = this.saveData.sampledPlumeIds.includes(p.id);
    }
    this.refreshPlumesForFlyby();
  }

  public getSaveSnapshot(): SaveData {
    return structuredClone(this.saveData);
  }

  public getPockets(): ThinIcePocket[] {
    return this.pockets;
  }

  public getUpgrades(): UpgradeLevels {
    return { ...this.saveData.upgrades };
  }

  public getScienceData(): number {
    return this.saveData.scienceData;
  }

  public preload(): void {
    this.load.image('space_backdrop', 'assets/backgrounds/space_backdrop.png');
    this.load.image('europa_planet', 'assets/sprites/europa_planet.png');
    this.load.image('clipper_probe', 'assets/sprites/clipper_probe.png');
  }

  public create(): void {
    // Reset per-run flags cleanly on scene create/restart
    this.paused = false;
    this.draggingAim = false;
    this.pulses = [];
    this.callouts = [];
    this.liveTrail = [];

    // 1. Deep space backdrop
    this.bgSprite = this.add.image(0, 0, 'space_backdrop').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Graphics layers in strict depth order
    this.radGridGfx = this.add.graphics().setDepth(2);
    this.petalsGfx = this.add.graphics().setDepth(3);
    this.planGfx = this.add.graphics().setDepth(4);

    // 3. Europa planet sprite at world origin (0, 0)
    this.europaSprite = this.add
      .image(0, 0, 'europa_planet')
      .setOrigin(0.5, 0.5)
      .setDepth(5);
    const europaScale = (EUROPA_RADIUS_WORLD * 2) / 504; // 504px opaque body inside 512px PNG
    this.europaSprite.setScale(europaScale);

    // 4. Surface radar coverage & thin-ice beacons + plumes
    this.surfaceOverlayGfx = this.add.graphics().setDepth(6);
    this.plumeGfx = this.add.graphics().setDepth(7);
    this.pulseGfx = this.add.graphics().setDepth(8);
    this.aimHandleGfx = this.add.graphics().setDepth(9);

    // 5. Clipper Probe sprite
    this.probeSprite = this.add
      .image(0, 0, 'clipper_probe')
      .setOrigin(0.5, 0.5)
      .setDepth(10);
    this.probeSprite.setScale(0.26); // 256x128 -> ~66x33 world units, crisp with mipmaps

    // Set initial probe position at start of planned petal
    this.resetProbeToPlanStart();
    this.refreshPlumesForFlyby();

    // Camera & responsive layout
    this.layoutWorld(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutWorld(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    // Pointer interaction on canvas: drag aim handle in plan phase, tap/click to fire radar in flight
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      this.audio?.unlockAndStartBgm();

      if (this.phase === 'plan') {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const dist = Math.hypot(worldPt.x, worldPt.y);
        if (dist > EUROPA_RADIUS_WORLD * 0.7 && dist < APOAPSIS_WORLD * 1.15) {
          this.draggingAim = true;
          this.updatePlanFromWorldPoint(worldPt.x, worldPt.y);
        }
      } else if (this.phase === 'flying') {
        this.fireRadar();
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingAim || this.phase !== 'plan' || this.paused) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.updatePlanFromWorldPoint(worldPt.x, worldPt.y);
    });

    this.input.on('pointerup', () => {
      this.draggingAim = false;
    });

    this.emitTelemetry();
  }

  private layoutWorld(w: number, h: number): void {
    const cam = this.cameras?.main;
    if (!cam) return;

    // Fit full flower-petal orbit (~740 world units diameter) with safe room for top & bottom HUD
    const isPortrait = h > w;
    const usableW = Math.max(240, w - 24);
    const usableH = Math.max(220, h - (isPortrait ? 220 : 155));
    const zoom = Math.min(usableW / 760, usableH / 720);

    cam.setZoom(Math.max(0.32, Math.min(1.35, zoom)));
    // Slightly shift camera vertical center down so Europa sits centered between top HUD and bottom deck
    const yOffset = isPortrait ? 18 : 14;
    cam.centerOn(0, yOffset);

    if (this.bgSprite) {
      const worldViewW = w / cam.zoom;
      const worldViewH = h / cam.zoom;
      const bgScale = Math.max(worldViewW / 2048, worldViewH / 1024) * 1.06;
      this.bgSprite.setPosition(0, yOffset).setScale(bgScale);
    }
  }

  // --- Public Control API ---

  public startMission(continueRun: boolean): void {
    this.audio?.unlockAndStartBgm();
    if (!continueRun) {
      const prevHigh = this.saveData.highScore;
      this.hydrateSave(createDefaultSave());
      this.saveData.highScore = prevHigh;
    }
    this.screen = 'playing';
    this.phase = 'plan';
    this.paused = false;
    this.radiation = 0;
    this.lastIceKm = null;
    this.suggestNextUnmappedAngle();
    this.resetProbeToPlanStart();
    this.emitTelemetry();

    // Trigger welcome interactive tutorial if not yet seen
    this.triggerEduPopupOnce('welcome');
  }

  public setPlan(angleDeg: number, periapsisKm: number): void {
    const normAngle = ((Math.round(angleDeg) % 360) + 360) % 360;
    const clampedPeri = Math.max(140, Math.min(760, Math.round(periapsisKm / 10) * 10));
    this.plan = { approachAngleDeg: normAngle, periapsisKm: clampedPeri };
    if (this.phase === 'plan') {
      this.resetProbeToPlanStart();
    }
    this.emitTelemetry();
  }

  public toggleTimeWarp(): void {
    this.timeWarp = this.timeWarp === 1 ? 2 : 1;
    this.audio?.play('click', { volume: 0.45 });
    this.emitTelemetry();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public launchFlyby(): void {
    if (this.screen !== 'playing' || this.phase !== 'plan') return;
    this.audio?.unlockAndStartBgm();
    this.audio?.play('launch', { volume: 0.7 });

    this.phase = 'flying';
    this.flybyU = 0;
    this.perturbOffsetX = 0;
    this.perturbOffsetY = 0;
    this.perturbVelX = 0;
    this.perturbVelY = 0;
    this.lastPushX = 0;
    this.lastPushY = 0;
    this.radiation = 0;
    this.peakRadiation = 0;
    this.inRadiationZone = false;
    this.lastIceKm = null;
    this.flybyScienceEarned = 0;
    this.flybyPocketsFound = 0;
    this.flybyPlumesSampled = 0;
    this.flybyNewPocketId = null;
    this.liveTrail = [];
    this.radarCooldown = 0;
    this.radarMaxCooldown = Math.max(0.4, 0.85 - this.saveData.upgrades.power * 0.14);

    for (const pl of this.plumes) {
      pl.sampledThisFlyby = false;
    }

    this.resetProbeToPlanStart();
    this.emitTelemetry();
  }

  public fireRadar(): boolean {
    if (this.screen !== 'playing' || this.phase !== 'flying' || this.paused) return false;
    if (this.radarCooldown > 0) return false;

    this.radarCooldown = this.radarMaxCooldown;
    this.audio?.play('radar', { volume: 0.7, jitter: 0.06 });

    const aimAngle = Math.atan2(-this.probeY, -this.probeX);
    const swathDeg = 26 + this.saveData.upgrades.swath * 8;
    const maxRadius = 245 + this.saveData.upgrades.swath * 28;

    this.pulses.push({
      x: this.probeX,
      y: this.probeY,
      aimAngle,
      coneHalfRad: ((swathDeg * 0.5) * Math.PI) / 180,
      radius: 18,
      maxRadius,
      alpha: 1,
      evaluated: false,
    });

    this.emitTelemetry();
    return true;
  }

  public purchaseUpgrade(key: 'swath' | 'power' | 'shielding'): boolean {
    const def = UPGRADE_DEFS.find((u) => u.key === key);
    if (!def) return false;
    const lvl = this.saveData.upgrades[key];
    if (lvl >= 3) return false;
    const cost = def.costs[lvl];
    if (this.saveData.scienceData < cost) return false;

    this.saveData.scienceData -= cost;
    this.saveData.upgrades[key] = lvl + 1;
    this.audio?.play('thinIce', { volume: 0.65 });
    void saveMissionCheckpoint(this.saveData);
    this.bus.emit('saveChanged', this.getSaveSnapshot());
    this.emitTelemetry();
    return true;
  }

  public advanceToNextFlyby(wasFailure: boolean): void {
    if (!wasFailure) {
      if (this.saveData.flybyNumber >= MAX_FLYBYS) {
        this.screen = 'gameover';
        this.phase = 'summary';
        this.bus.emit('missionComplete', this.getSaveSnapshot());
        this.emitTelemetry();
        return;
      }
      this.saveData.flybyNumber += 1;
      this.suggestNextUnmappedAngle();
    }

    this.phase = 'plan';
    this.radiation = 0;
    this.inRadiationZone = false;
    this.liveTrail = [];
    this.refreshPlumesForFlyby();
    this.resetProbeToPlanStart();
    this.emitTelemetry();

    // Contextual educational popups on milestones
    if (this.saveData.flybyNumber === 2) {
      this.triggerEduPopupOnce('lineae');
    } else if (this.saveData.scienceData >= 120) {
      this.triggerEduPopupOnce('upgrade');
    }
  }

  // --- Simulation Loop ---

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  /**
   * Deterministic simulation step used both by Phaser update() and window.game.sim(seconds).
   */
  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Slow gentle visual rotation of Europa's surface texture
    if (this.europaSprite) {
      this.europaSprite.rotation += dt * 0.018;
    }

    const sector = getSectorForFlyby(this.saveData.flybyNumber);
    if (!this.paused) {
      this.fluxLobeAngle += dt * sector.fluxLobeSpeed;
    }

    // Update active plumes phase
    for (const pl of this.plumes) {
      pl.phase += dt * 1.4;
    }

    if (this.screen === 'playing' && !this.paused) {
      if (this.phase === 'flying') {
        const simDt = dt * this.timeWarp;
        this.stepOrbitalFlight(simDt, sector.radSurgeStrength);
      }
      this.stepRadarPulses(dt * this.timeWarp);
      this.stepCallouts(dt);
    }

    // Render all dynamic vector/glow layers
    this.renderRadiationGrid(sector.radSurgeStrength);
    this.renderCompletedPetals();
    this.renderPlannedAndLiveTrajectories();
    this.renderSurfaceOverlay();
    this.renderPlumes();
    this.renderRadarPulses();

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitTelemetry();
    }
  }

  private stepOrbitalFlight(dt: number, radSurgeStrength: number): void {
    if (this.radarCooldown > 0) {
      this.radarCooldown = Math.max(0, this.radarCooldown - dt);
    }

    const prevX = this.probeX;
    const prevY = this.probeY;

    this.flybyU += dt / this.flybyDurationSec;
    const uClamped = Math.min(1, this.flybyU);
    const nominal = samplePetalPoint(this.plan, uClamped);

    // Evaluate Jupiter's radiation field at current probe position
    const field = evaluateRadiationField(
      nominal.x + this.perturbOffsetX,
      nominal.y + this.perturbOffsetY,
      radSurgeStrength,
      this.fluxLobeAngle,
      this.saveData.upgrades.shielding
    );

    this.inRadiationZone = field.inZone;
    this.lastPushX = field.pushX;
    this.lastPushY = field.pushY;

    if (field.inZone) {
      // Trigger radiation education popup the first time the player enters the red grid
      this.triggerEduPopupOnce('radiation');

      this.radiation = Math.min(100, this.radiation + field.radRatePerSec * dt);
      this.peakRadiation = Math.max(this.peakRadiation, this.radiation);

      // Radiation pressure actively pushes the probe off its planned cyan path!
      this.perturbVelX += field.pushX * dt;
      this.perturbVelY += field.pushY * dt;

      // Audio crackle warning
      if (field.intensity > 0.45) {
        this.audio?.play('radWarn', { volume: 0.42, minGapMs: 550 });
      }
      // Subtle red flash tint on probe when absorbing heavy radiation
      if (Math.sin(this.elapsed * 22) > 0.35) {
        this.probeSprite.setTint(0xff5a6a).setTintMode(Phaser.TintModes.FILL);
      } else {
        this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    } else {
      // Outside the red grid, probe slowly cools electronics & thrusters damp perturbation back toward nominal path
      this.radiation = Math.max(0, this.radiation - 6.5 * dt);
      this.perturbVelX *= Math.pow(0.28, dt);
      this.perturbVelY *= Math.pow(0.28, dt);
      this.perturbOffsetX *= Math.pow(0.45, dt);
      this.perturbOffsetY *= Math.pow(0.45, dt);
      this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }

    this.perturbOffsetX += this.perturbVelX * dt;
    this.perturbOffsetY += this.perturbVelY * dt;

    // Clamp max perturbation so probe stays visible and cannot clip inside Europa's solid ice
    const maxOffset = 78;
    const offMag = Math.hypot(this.perturbOffsetX, this.perturbOffsetY);
    if (offMag > maxOffset) {
      this.perturbOffsetX = (this.perturbOffsetX / offMag) * maxOffset;
      this.perturbOffsetY = (this.perturbOffsetY / offMag) * maxOffset;
    }

    this.probeX = nominal.x + this.perturbOffsetX;
    this.probeY = nominal.y + this.perturbOffsetY;

    // Prevent colliding into Europa's solid ice sphere
    const distFromCenter = Math.hypot(this.probeX, this.probeY);
    const minSafeR = EUROPA_RADIUS_WORLD + 16;
    if (distFromCenter < minSafeR && distFromCenter > 0.001) {
      this.probeX = (this.probeX / distFromCenter) * minSafeR;
      this.probeY = (this.probeY / distFromCenter) * minSafeR;
    }

    this.probeVx = (this.probeX - prevX) / Math.max(dt, 0.001);
    this.probeVy = (this.probeY - prevY) / Math.max(dt, 0.001);

    // Orient probe along velocity vector (sprite faces UP = -PI/2)
    if (Math.hypot(this.probeVx, this.probeVy) > 2) {
      const heading = Math.atan2(this.probeVy, this.probeVx);
      this.probeSprite.setRotation(heading + Math.PI / 2);
    }
    this.probeSprite.setPosition(this.probeX, this.probeY);

    // Record live trail point
    const lastPt = this.liveTrail[this.liveTrail.length - 1];
    if (!lastPt || Math.hypot(this.probeX - lastPt.x, this.probeY - lastPt.y) > 7) {
      this.liveTrail.push({ x: this.probeX, y: this.probeY, inRad: field.inZone });
    }

    // Check Water-Vapor Plume sweeping!
    this.checkPlumeSampling();

    // Check Radiation Overload Failure (100%)
    if (this.radiation >= 100) {
      this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      this.phase = 'failed';
      this.audio?.play('fail', { volume: 0.75 });
      const rec: FlybyRecord = {
        flybyNumber: this.saveData.flybyNumber,
        approachAngleDeg: this.plan.approachAngleDeg,
        periapsisKm: this.plan.periapsisKm,
        scienceEarned: 0,
        peakRadiation: 100,
        pocketsFound: 0,
        plumesSampled: 0,
      };
      this.emitTelemetry();
      this.bus.emit('flybySummary', rec, true, null);
      return;
    }

    // Check Flyby Completion (reached safe apoapsis u >= 1)
    if (this.flybyU >= 1) {
      this.completeFlyby();
    }
  }

  private checkPlumeSampling(): void {
    const r = Math.hypot(this.probeX, this.probeY);
    const probeAngleDeg = ((Math.atan2(this.probeY, this.probeX) * 180) / Math.PI + 360) % 360;

    for (const pl of this.plumes) {
      if (!pl.active || pl.sampledThisFlyby) continue;
      const dAng = Math.abs(shortestAngleDeg(probeAngleDeg, pl.angleDeg));
      if (dAng <= 13 && r <= EUROPA_RADIUS_WORLD + pl.heightWorld + 22) {
        pl.sampledThisFlyby = true;
        const pocket = this.pockets.find((p) => p.id === pl.pocketId);
        const firstTime = pocket ? !pocket.plumeSampled : false;
        if (pocket && firstTime) {
          pocket.plumeSampled = true;
          if (!this.saveData.sampledPlumeIds.includes(pocket.id)) {
            this.saveData.sampledPlumeIds.push(pocket.id);
          }
          if (!pocket.discovered) {
            pocket.discovered = true;
            if (!this.saveData.discoveredPocketIds.includes(pocket.id)) {
              this.saveData.discoveredPocketIds.push(pocket.id);
              this.flybyNewPocketId = pocket.id;
            }
          }
        }

        const bonus = firstTime ? 110 : 45;
        this.flybyScienceEarned += bonus;
        this.saveData.scienceData += bonus;
        this.saveData.score += bonus * 2;
        this.flybyPlumesSampled += 1;

        this.audio?.play('plume', { volume: 0.8 });
        this.spawnCallout(this.probeX, this.probeY - 18, `PLUME SAMPLED! +${bonus} DATA`, '#7ef9ff');
        this.triggerEduPopupOnce('plume');
      }
    }
  }

  private stepRadarPulses(dt: number): void {
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.radius += 340 * dt;
      p.alpha = Math.max(0, 1 - p.radius / p.maxRadius);

      // Evaluate radar hit when pulse front reaches Europa's surface
      const distToCenter = Math.hypot(p.x, p.y);
      const distToSurface = Math.max(10, distToCenter - EUROPA_RADIUS_WORLD);
      if (!p.evaluated && p.radius >= distToSurface) {
        p.evaluated = true;
        if (distToSurface <= p.maxRadius) {
          this.evaluateRadarScan(p, distToSurface);
        } else {
          this.spawnCallout(p.x, p.y - 16, 'OUT OF RADAR RANGE', '#9db7cf');
        }
      }

      if (p.radius >= p.maxRadius) {
        this.pulses.splice(i, 1);
      }
    }
  }

  private evaluateRadarScan(pulse: RadarPulse, distToSurface: number): void {
    const subAngleDeg = ((Math.atan2(pulse.y, pulse.x) * 180) / Math.PI + 360) % 360;
    const swathHalfDeg = 12 + this.saveData.upgrades.swath * 4;
    const powerMult = 1 + this.saveData.upgrades.power * 0.2;

    // 1. Mark longitude bins as radar-mapped
    let newlyMappedBins = 0;
    for (let b = 0; b < MAPPED_BIN_COUNT; b++) {
      const binDeg = (b / MAPPED_BIN_COUNT) * 360;
      if (Math.abs(shortestAngleDeg(subAngleDeg, binDeg)) <= swathHalfDeg) {
        if (this.saveData.mappedBins[b] === 0) {
          this.saveData.mappedBins[b] = 1;
          newlyMappedBins++;
        }
      }
    }

    // 2. Check if any Thin Ice Pocket (<10 km) lies inside this radar swath!
    let foundPocket: ThinIcePocket | null = null;
    for (const pk of this.pockets) {
      if (Math.abs(shortestAngleDeg(subAngleDeg, pk.angleDeg)) <= swathHalfDeg) {
        foundPocket = pk;
        break;
      }
    }

    // Surface point for floating callout
    const surfRad = (subAngleDeg * Math.PI) / 180;
    const sx = Math.cos(surfRad) * (EUROPA_RADIUS_WORLD + 8);
    const sy = Math.sin(surfRad) * (EUROPA_RADIUS_WORLD + 8);

    if (foundPocket) {
      this.lastIceKm = foundPocket.thicknessKm;
      if (!foundPocket.discovered) {
        foundPocket.discovered = true;
        this.saveData.discoveredPocketIds.push(foundPocket.id);
        this.flybyPocketsFound += 1;
        this.flybyNewPocketId = foundPocket.id;

        const reward = Math.round(95 * powerMult);
        this.flybyScienceEarned += reward;
        this.saveData.scienceData += reward;
        this.saveData.score += reward * 2;

        this.audio?.play('thinIce', { volume: 0.85 });
        this.spawnCallout(sx, sy, `THIN ICE ${foundPocket.thicknessKm} km! +${reward}`, '#38e0ff');
        this.triggerEduPopupOnce('thin_ice');
      } else {
        const rescan = Math.round(14 * powerMult);
        this.flybyScienceEarned += rescan;
        this.saveData.scienceData += rescan;
        this.saveData.score += rescan;
        this.spawnCallout(sx, sy, `${foundPocket.thicknessKm} km ICE (+${rescan})`, '#9af1ff');
      }
    } else {
      // Standard thick ice crust (14..24 km)
      const thickKm = +(15.5 + Math.abs(Math.sin(subAngleDeg * 0.08)) * 7.8).toFixed(1);
      this.lastIceKm = thickKm;
      const distBonus = distToSurface < 95 ? 1.25 : 1.0;
      const reward = Math.round((newlyMappedBins * 11 + 8) * powerMult * distBonus);
      this.flybyScienceEarned += reward;
      this.saveData.scienceData += reward;
      this.saveData.score += reward;
      const label = newlyMappedBins > 0 ? `MAPPED ${thickKm} km (+${reward})` : `ICE ${thickKm} km (+${reward})`;
      this.spawnCallout(sx, sy, label, '#f3efe6');
    }
  }

  private completeFlyby(): void {
    this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.phase = 'summary';
    this.audio?.play('complete', { volume: 0.75 });

    // Record permanent flower-petal orbit in the rosette!
    this.saveData.completedPetals.push({
      angleDeg: this.plan.approachAngleDeg,
      periapsisKm: this.plan.periapsisKm,
    });

    // Safe completion bonus
    const safeBonus = 25;
    this.flybyScienceEarned += safeBonus;
    this.saveData.scienceData += safeBonus;
    this.saveData.score += safeBonus;

    void saveMissionCheckpoint(this.saveData);
    this.bus.emit('saveChanged', this.getSaveSnapshot());

    const rec: FlybyRecord = {
      flybyNumber: this.saveData.flybyNumber,
      approachAngleDeg: this.plan.approachAngleDeg,
      periapsisKm: this.plan.periapsisKm,
      scienceEarned: this.flybyScienceEarned,
      peakRadiation: Math.round(this.peakRadiation),
      pocketsFound: this.flybyPocketsFound,
      plumesSampled: this.flybyPlumesSampled,
    };

    this.emitTelemetry();
    this.bus.emit('flybySummary', rec, false, this.flybyNewPocketId);
  }

  // --- Helpers ---

  private triggerEduPopupOnce(id: string): void {
    if (this.saveData.seenPopups.includes(id)) return;
    this.saveData.seenPopups.push(id);
    this.bus.emit('eduPopup', id);
  }

  private suggestNextUnmappedAngle(): void {
    // Find an unmapped pocket or unmapped longitude bin so each flyby feels fresh
    const undiscovered = this.pockets.find((p) => !p.discovered);
    if (undiscovered) {
      this.plan.approachAngleDeg = Math.round(undiscovered.angleDeg);
      return;
    }
    this.plan.approachAngleDeg = (this.plan.approachAngleDeg + 28) % 360;
  }

  private refreshPlumesForFlyby(): void {
    const sector = getSectorForFlyby(this.saveData.flybyNumber);
    const plumePockets = this.pockets.filter((p) => p.hasPlume);
    this.plumes = plumePockets.map((p, idx) => ({
      pocketId: p.id,
      angleDeg: p.angleDeg,
      heightWorld: 82 + (idx % 3) * 16,
      active: sector.plumesEnabled && ((idx + this.saveData.flybyNumber) % 2 === 0 || this.saveData.flybyNumber >= 13),
      phase: idx * 1.1,
      sampledThisFlyby: false,
    }));
  }

  private resetProbeToPlanStart(): void {
    const start = samplePetalPoint(this.plan, 0);
    const next = samplePetalPoint(this.plan, 0.02);
    this.probeX = start.x;
    this.probeY = start.y;
    this.probeVx = next.x - start.x;
    this.probeVy = next.y - start.y;
    if (this.probeSprite) {
      this.probeSprite.setPosition(this.probeX, this.probeY);
      this.probeSprite.setRotation(Math.atan2(this.probeVy, this.probeVx) + Math.PI / 2);
      this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }
  }

  private updatePlanFromWorldPoint(wx: number, wy: number): void {
    const angleDeg = ((Math.atan2(wy, wx) * 180) / Math.PI + 360) % 360;
    const r = Math.hypot(wx, wy);
    const periKm = worldToPeriapsisKm(r);
    this.setPlan(angleDeg, periKm);
  }

  private spawnCallout(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#030a15',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);
    this.callouts.push({ text: txt, vy: -28, life: 0, maxLife: 1.5 });
  }

  private stepCallouts(dt: number): void {
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life += dt;
      c.text.y += c.vy * dt;
      c.text.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
      if (c.life >= c.maxLife) {
        c.text.destroy();
        this.callouts.splice(i, 1);
      }
    }
  }

  // --- Vector / Shader-like Rendering Layers ---

  private renderRadiationGrid(radSurgeStrength: number): void {
    const g = this.radGridGfx;
    g.clear();

    const pulse = 0.78 + 0.22 * Math.sin(this.elapsed * 2.4);
    const baseAlpha = this.inRadiationZone ? 0.34 : 0.19;

    // 1. Concentric glowing red hazard rings (bulging slightly toward Jupiter on the left)
    const rings = [132, 168, 204, RAD_ZONE_OUTER_WORLD];
    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const baseR = rings[rIdx];
      const isOuter = rIdx === rings.length - 1;
      g.lineStyle(
        isOuter ? 2.2 : 1.1,
        0xff3b52,
        (isOuter ? baseAlpha * 1.7 : baseAlpha) * pulse
      );
      g.beginPath();
      const segs = 64;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const jup = (-Math.cos(a) + 1) * 0.5;
        const lobe = (Math.cos(a - this.fluxLobeAngle) + 1) * 0.5;
        const r = baseR + jup * 26 + lobe * 12;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.strokePath();
    }

    // 2. Radial red grid spokes inside the hazard zone
    const spokes = 24;
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      const jup = (-Math.cos(a) + 1) * 0.5;
      const lobe = (Math.cos(a - this.fluxLobeAngle) + 1) * 0.5;
      const outerR = RAD_ZONE_OUTER_WORLD + jup * 26 + lobe * 12;
      const spokeAlpha = (0.12 + jup * 0.16 + lobe * 0.08) * pulse * Math.min(1.3, radSurgeStrength);
      g.lineStyle(1, 0xff3b52, spokeAlpha);
      g.beginPath();
      g.moveTo(Math.cos(a) * (EUROPA_RADIUS_WORLD + 6), Math.sin(a) * (EUROPA_RADIUS_WORLD + 6));
      g.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
      g.strokePath();
    }

    // 3. Soft red radiation glow fill on Jupiter-facing left side
    g.fillStyle(0xff2944, (0.06 + (this.inRadiationZone ? 0.05 : 0)) * pulse);
    g.fillCircle(-24, 0, RAD_ZONE_OUTER_WORLD + 8);
  }

  private renderCompletedPetals(): void {
    const g = this.petalsGfx;
    g.clear();
    if (this.saveData.completedPetals.length === 0) return;

    g.lineStyle(1.3, 0x38e0ff, 0.22);
    for (const petal of this.saveData.completedPetals) {
      g.beginPath();
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const pt = samplePetalPoint(
          { approachAngleDeg: petal.angleDeg, periapsisKm: petal.periapsisKm },
          i / steps
        );
        if (i === 0) g.moveTo(pt.x, pt.y);
        else g.lineTo(pt.x, pt.y);
      }
      g.strokePath();
    }
  }

  private renderPlannedAndLiveTrajectories(): void {
    const g = this.planGfx;
    const h = this.aimHandleGfx;
    g.clear();
    h.clear();

    // Dotted glowing cyan predicted flower-petal trajectory
    const steps = 64;
    for (let i = 0; i < steps; i++) {
      if (i % 2 === 1) continue; // dashed/dotted look
      const p1 = samplePetalPoint(this.plan, i / steps);
      const p2 = samplePetalPoint(this.plan, (i + 0.72) / steps);
      const isClose = p1.r < RAD_ZONE_OUTER_WORLD;
      g.lineStyle(
        this.phase === 'plan' ? 2.6 : 1.8,
        isClose && this.phase === 'plan' ? 0x72f1ff : 0x38e0ff,
        this.phase === 'plan' ? 0.85 : 0.38
      );
      g.beginPath();
      g.moveTo(p1.x, p1.y);
      g.lineTo(p2.x, p2.y);
      g.strokePath();
    }

    // Interactive Periapsis Aim Handle during planning phase
    if (this.phase === 'plan' && this.screen === 'playing') {
      const peri = samplePetalPoint(this.plan, 0.5);
      const pulseR = 11 + Math.sin(this.elapsed * 5) * 2.5;
      h.lineStyle(2.5, 0x38e0ff, 0.95);
      h.strokeCircle(peri.x, peri.y, pulseR);
      h.fillStyle(0x38e0ff, 0.35);
      h.fillCircle(peri.x, peri.y, 7);
      // Radial tick line from Europa surface to periapsis
      const a = (this.plan.approachAngleDeg * Math.PI) / 180;
      h.lineStyle(1.4, 0x38e0ff, 0.55);
      h.beginPath();
      h.moveTo(Math.cos(a) * EUROPA_RADIUS_WORLD, Math.sin(a) * EUROPA_RADIUS_WORLD);
      h.lineTo(peri.x, peri.y);
      h.strokePath();
    }

    // Live perturbed trajectory trail during flight
    if (this.liveTrail.length > 1) {
      for (let i = 1; i < this.liveTrail.length; i++) {
        const a = this.liveTrail[i - 1];
        const b = this.liveTrail[i];
        g.lineStyle(3, b.inRad ? 0xff5a6a : 0x62f5ff, 0.9);
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.strokePath();
      }
    }

    // Active radiation perturbation push vector arrow on the probe!
    if (this.phase === 'flying' && this.inRadiationZone) {
      const mag = Math.hypot(this.lastPushX, this.lastPushY);
      if (mag > 4) {
        const len = Math.min(58, 18 + mag * 0.9);
        const nx = this.lastPushX / mag;
        const ny = this.lastPushY / mag;
        const ex = this.probeX + nx * len;
        const ey = this.probeY + ny * len;
        h.lineStyle(3, 0xff4559, 0.95);
        h.beginPath();
        h.moveTo(this.probeX, this.probeY);
        h.lineTo(ex, ey);
        h.strokePath();
        h.fillStyle(0xff4559, 1);
        h.fillCircle(ex, ey, 4);
      }
    }
  }

  private renderSurfaceOverlay(): void {
    const g = this.surfaceOverlayGfx;
    g.clear();

    // 1. Mapped longitude arcs hugging Europa's rim in glowing cyan
    const rimR = EUROPA_RADIUS_WORLD + 3;
    const stepRad = (Math.PI * 2) / MAPPED_BIN_COUNT;
    g.lineStyle(4, 0x38e0ff, 0.85);
    for (let b = 0; b < MAPPED_BIN_COUNT; b++) {
      if (!this.saveData.mappedBins[b]) continue;
      const a0 = b * stepRad - stepRad * 0.5;
      const a1 = a0 + stepRad;
      g.beginPath();
      g.arc(0, 0, rimR, a0, a1, false);
      g.strokePath();
    }

    // 2. Thin-Ice Pocket markers around Europa's surface
    for (const pk of this.pockets) {
      const rad = (pk.angleDeg * Math.PI) / 180;
      const px = Math.cos(rad) * (EUROPA_RADIUS_WORLD - 6);
      const py = Math.sin(rad) * (EUROPA_RADIUS_WORLD - 6);

      if (pk.discovered) {
        // Discovered: bright pulsing cyan diamond beacon
        const s = 5.5 + Math.sin(this.elapsed * 4 + pk.angleDeg) * 1.2;
        g.fillStyle(0x38e0ff, 0.95);
        g.beginPath();
        g.moveTo(px, py - s);
        g.lineTo(px + s, py);
        g.lineTo(px, py + s);
        g.lineTo(px - s, py);
        g.closePath();
        g.fillPath();
      } else {
        // Undiscovered hint: subtle warm amber anomaly glint on the fractured crust
        g.fillStyle(0xffca57, 0.45 + 0.25 * Math.sin(this.elapsed * 3 + pk.angleDeg));
        g.fillCircle(px, py, 3.2);
      }
    }
  }

  private renderPlumes(): void {
    const g = this.plumeGfx;
    g.clear();

    for (const pl of this.plumes) {
      if (!pl.active) continue;
      const rad = (pl.angleDeg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const tx = -sin;
      const ty = cos;

      const baseX = cos * EUROPA_RADIUS_WORLD;
      const baseY = sin * EUROPA_RADIUS_WORLD;
      const tipR = EUROPA_RADIUS_WORLD + pl.heightWorld;
      const tipX = cos * tipR;
      const tipY = sin * tipR;

      const spread = 20 + Math.sin(pl.phase * 2) * 4;
      const alpha = pl.sampledThisFlyby ? 0.18 : 0.34 + 0.14 * Math.sin(pl.phase * 3);

      // Faint translucent water-vapor geyser cone
      g.fillStyle(0x9bf6ff, alpha);
      g.beginPath();
      g.moveTo(baseX - tx * 3, baseY - ty * 3);
      g.lineTo(tipX - tx * spread, tipY - ty * spread);
      g.lineTo(tipX + tx * spread, tipY + ty * spread);
      g.lineTo(baseX + tx * 3, baseY + ty * 3);
      g.closePath();
      g.fillPath();

      // Rising vapor motes
      for (let m = 0; m < 4; m++) {
        const t = ((pl.phase * 0.45 + m * 0.25) % 1);
        const mr = EUROPA_RADIUS_WORLD + t * pl.heightWorld;
        const jitter = Math.sin(pl.phase * 4 + m * 2.1) * (t * 10);
        g.fillStyle(0xe8fdff, (1 - t) * 0.75);
        g.fillCircle(cos * mr + tx * jitter, sin * mr + ty * jitter, 2.2 * (1 - t * 0.5));
      }
    }
  }

  private renderRadarPulses(): void {
    const g = this.pulseGfx;
    g.clear();

    for (const p of this.pulses) {
      const a0 = p.aimAngle - p.coneHalfRad;
      const a1 = p.aimAngle + p.coneHalfRad;

      // Soft translucent scan fan
      g.fillStyle(0x38e0ff, p.alpha * 0.18);
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.arc(p.x, p.y, p.radius, a0, a1, false);
      g.closePath();
      g.fillPath();

      // Crisp leading radar wave arc
      g.lineStyle(3, 0x70f3ff, p.alpha * 0.95);
      g.beginPath();
      g.arc(p.x, p.y, p.radius, a0, a1, false);
      g.strokePath();
    }
  }

  // --- Telemetry Snapshot ---

  public getTelemetrySnapshot(): TelemetrySnapshot {
    const sector = getSectorForFlyby(this.saveData.flybyNumber);
    const mappedBinsCount = this.saveData.mappedBins.reduce((s, v) => s + v, 0);
    const mappedPercent = Math.round((mappedBinsCount / MAPPED_BIN_COUNT) * 100);
    const r = Math.hypot(this.probeX, this.probeY);

    return {
      screen: this.screen,
      phase: this.phase,
      flybyNumber: this.saveData.flybyNumber,
      maxFlybys: MAX_FLYBYS,
      sectorName: sector.name,
      score: this.saveData.score,
      scienceData: this.saveData.scienceData,
      mappedPercent,
      radiation: Math.round(this.radiation),
      inRadiationZone: this.inRadiationZone,
      perturbationMag: Math.hypot(this.lastPushX, this.lastPushY),
      altitudeKm: worldRadiusToAltitudeKm(r),
      lastIceKm: this.lastIceKm,
      radarCooldownRatio: this.radarMaxCooldown > 0 ? this.radarCooldown / this.radarMaxCooldown : 0,
      pocketsFoundCount: this.pockets.filter((p) => p.discovered).length,
      totalPockets: this.pockets.length,
      plumesSampledCount: this.pockets.filter((p) => p.plumeSampled).length,
      timeWarp: this.timeWarp,
      plan: { ...this.plan },
      predictedRisk: predictOrbitRisk(
        this.plan,
        sector.radSurgeStrength,
        this.fluxLobeAngle,
        this.saveData.upgrades.shielding
      ),
    };
  }

  public getPlayerDebug(): { x: number; y: number; vx: number; vy: number; altitudeKm: number } {
    return {
      x: Math.round(this.probeX * 10) / 10,
      y: Math.round(this.probeY * 10) / 10,
      vx: Math.round(this.probeVx * 10) / 10,
      vy: Math.round(this.probeVy * 10) / 10,
      altitudeKm: worldRadiusToAltitudeKm(Math.hypot(this.probeX, this.probeY)),
    };
  }

  private emitTelemetry(): void {
    this.bus.emit('telemetry', this.getTelemetrySnapshot());
  }
}
