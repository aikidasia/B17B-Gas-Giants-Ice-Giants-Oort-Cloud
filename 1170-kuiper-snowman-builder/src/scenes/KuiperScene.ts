import Phaser from 'phaser';
import { MISSIONS, SAFE_IMPACT_SPEED_MS } from '../data';
import {
  FIXED_DT,
  launchVelocityVector,
  predictTrajectory,
  speedMsFromVel,
  stepLobePhysics,
  type BodyState,
} from '../physics';
import type {
  MissionConfig,
  OutcomeKind,
  SaveData,
  ScreenState,
  SimPhase,
  TrajectoryPrediction,
  Vec2,
} from '../types';

export interface SceneCallbacks {
  onSceneReady: () => void;
  onOutcome: (kind: OutcomeKind, impactSpeedMs: number) => void;
  onTelemetryTick: (
    phase: SimPhase,
    liveSpeedMs: number,
    inDust: boolean,
    prediction: TrajectoryPrediction
  ) => void;
  onDragAngle: (angleDeg: number) => void;
  onFirstPointerGesture: () => void;
}

interface DebrisPiece {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  life: number;
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  alpha: number;
}

interface StarParticle {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinklePhase: number;
}

// Virtual physics arena size
const VIRTUAL_W = 760;
const VIRTUAL_H = 420;

// Exact visual center origins from asset_add_asset `parts` metadata
const LARGE_ORIGIN_Y = 334 / 512;
const SMALL_ORIGIN_Y = 363.5 / 512;
const LARGE_BODY_RATIO = 363 / 512; // avg body diameter / 512
const SMALL_BODY_RATIO = 287.5 / 512;

export class KuiperScene extends Phaser.Scene {
  private callbacks!: SceneCallbacks;
  private screenState: ScreenState = 'title';
  private mission: MissionConfig = MISSIONS[0];
  private saveRef!: SaveData;

  private phase: SimPhase = 'aiming';
  private velocityMs = 3.8;
  private angleDeg = 0;
  private prediction: TrajectoryPrediction = {
    points: [],
    outcome: 'hit',
    impactSpeedMs: 3.8,
    minDist: 0,
    hitPoint: null,
  };

  private body: BodyState = { x: -255, y: 0, vx: 0, vy: 0 };
  private flightElapsed = 0;
  private sweptAngle = 0;
  private prevTheta = 0;
  private inDustNow = false;
  private simAccum = 0;
  private animTime = 0;
  private paused = false;

  // Responsive world->screen transform
  private viewScale = 1;
  private centerX = 640;
  private centerY = 360;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private gfxBack!: Phaser.GameObjects.Graphics;
  private gfxFront!: Phaser.GameObjects.Graphics;
  private largeLobe!: Phaser.GameObjects.Image;
  private smallLobe!: Phaser.GameObjects.Image;
  private probeSprite!: Phaser.GameObjects.Image;
  private titleGroup!: Phaser.GameObjects.Container;
  private specLabel!: Phaser.GameObjects.Text;

  private trailPoints: Vec2[] = [];
  private debris: DebrisPiece[] = [];
  private windStreaks: WindStreak[] = [];
  private stars: StarParticle[] = [];
  private mergeOffset: Vec2 = { x: 0, y: 0 };
  private mergeGlowAlpha = 0;
  private isDraggingAim = false;

  private boundResize!: () => void;

  constructor() {
    super({ key: 'KuiperScene' });
  }

  configure(callbacks: SceneCallbacks, saveRef: SaveData): void {
    this.callbacks = callbacks;
    this.saveRef = saveRef;
  }

  preload(): void {
    this.load.image('bg_starfield', 'assets/backgrounds/kuiper_starfield.png');
    this.load.image('lobe_large', 'assets/sprites/lobe_large.png');
    this.load.image('lobe_small', 'assets/sprites/lobe_small.png');
    this.load.image('debris_chunk', 'assets/sprites/debris_chunk.png');
    this.load.image('probe_ai', 'assets/sprites/probe_ai.png');
  }

  create(): void {
    // Reset per-run state cleanly
    this.debris = [];
    this.trailPoints = [];
    this.isDraggingAim = false;
    this.simAccum = 0;
    this.animTime = 0;

    this.bgImage = this.add.image(0, 0, 'bg_starfield').setOrigin(0.5, 0.5).setDepth(0);
    this.gfxBack = this.add.graphics().setDepth(2);

    // Decorative drifting stars
    this.stars = [];
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: (Math.random() - 0.5) * 1100,
        y: (Math.random() - 0.5) * 650,
        r: 0.7 + Math.random() * 1.4,
        alpha: 0.25 + Math.random() * 0.55,
        twinklePhase: Math.random() * Math.PI * 2,
      });
    }

    // Wind streaks pool
    this.windStreaks = [];
    for (let i = 0; i < 36; i++) {
      this.windStreaks.push({
        x: (Math.random() - 0.5) * VIRTUAL_W * 1.3,
        y: (Math.random() - 0.5) * VIRTUAL_H * 1.3,
        len: 26 + Math.random() * 38,
        alpha: 0.14 + Math.random() * 0.24,
      });
    }

    // Gameplay lobes
    this.largeLobe = this.add.image(0, 0, 'lobe_large').setOrigin(0.5, LARGE_ORIGIN_Y).setDepth(5);
    this.smallLobe = this.add.image(0, 0, 'lobe_small').setOrigin(0.5, SMALL_ORIGIN_Y).setDepth(6);

    // Observing Pebble-1 Probe in upper-left corner of space
    this.probeSprite = this.add
      .image(0, 0, 'probe_ai')
      .setOrigin(0.5, 0.5)
      .setDepth(4)
      .setAlpha(0.88);

    this.gfxFront = this.add.graphics().setDepth(8);

    // Spectrometer in-world readout text (shown when Composition Scanner owned)
    this.specLabel = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#A7F3D0',
        backgroundColor: 'rgba(8, 18, 26, 0.82)',
        padding: { x: 8, y: 5 },
      })
      .setOrigin(0.5, 0)
      .setDepth(9)
      .setVisible(false);

    // Animated Title Screen Snowman Contact Binary
    this.titleGroup = this.add.container(0, 0).setDepth(5);
    const titleBig = this.add
      .image(-36, 12, 'lobe_large')
      .setOrigin(0.5, LARGE_ORIGIN_Y)
      .setDisplaySize(230, 230);
    const titleSmall = this.add
      .image(72, -32, 'lobe_small')
      .setOrigin(0.5, SMALL_ORIGIN_Y)
      .setDisplaySize(165, 165);
    this.titleGroup.add([titleBig, titleSmall]);

    // Pointer drag-to-aim on canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.callbacks?.onFirstPointerGesture();
      if (this.screenState !== 'playing' || this.phase !== 'aiming') return;
      this.isDraggingAim = true;
      this.updateAimFromPointer(pointer);
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingAim || this.screenState !== 'playing' || this.phase !== 'aiming') return;
      this.updateAimFromPointer(pointer);
    });
    this.input.on('pointerup', () => {
      this.isDraggingAim = false;
    });

    this.boundResize = () => this.layoutViewport();
    this.scale.on('resize', this.boundResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.boundResize);
    });

    this.layoutViewport();
    this.setScreenState(this.screenState);
    this.callbacks?.onSceneReady();
  }

  private layoutViewport(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover background cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Reserve safe top/bottom margins for HUD so lobes never sit behind controls
    const isPortrait = h > w * 1.05;
    const topSafe = isPortrait ? 132 : h < 450 ? 54 : 84;
    const bottomSafe = isPortrait ? 168 : h < 450 ? 96 : 126;
    const availW = Math.max(220, w - 32);
    const availH = Math.max(160, h - topSafe - bottomSafe);

    this.viewScale = Math.min(availW / VIRTUAL_W, availH / VIRTUAL_H);
    this.centerX = w * 0.5;
    this.centerY = topSafe + availH * 0.5;

    // Position title snowman nicely
    this.titleGroup.setPosition(w * 0.5, h * 0.46);
    const titleScale = Math.min(w, h) / 680;
    this.titleGroup.setScale(Phaser.Math.Clamp(titleScale, 0.65, 1.25));

    this.syncSpriteTransforms();
  }

  private worldToScreen(wx: number, wy: number): Vec2 {
    return {
      x: this.centerX + wx * this.viewScale,
      y: this.centerY + wy * this.viewScale,
    };
  }

  private screenToWorld(sx: number, sy: number): Vec2 {
    return {
      x: (sx - this.centerX) / this.viewScale,
      y: (sy - this.centerY) / this.viewScale,
    };
  }

  private updateAimFromPointer(pointer: Phaser.Input.Pointer): void {
    const worldPt = this.screenToWorld(pointer.x, pointer.y);
    const dx = worldPt.x - this.mission.smallStart.x;
    const dy = worldPt.y - this.mission.smallStart.y;
    if (Math.hypot(dx, dy) < 18) return;
    // Positive angleDeg points upward (negative Y)
    let deg = Math.atan2(-dy, Math.max(20, dx)) * (180 / Math.PI);
    deg = Phaser.Math.Clamp(Math.round(deg), -45, 45);
    this.callbacks?.onDragAngle(deg);
  }

  setScreenState(screen: ScreenState): void {
    this.screenState = screen;
    const isTitle = screen === 'title';
    this.titleGroup?.setVisible(isTitle);
    this.largeLobe?.setVisible(!isTitle);
    this.smallLobe?.setVisible(!isTitle);
    this.probeSprite?.setVisible(!isTitle);
    if (isTitle) {
      this.specLabel?.setVisible(false);
    }
  }

  loadMission(mission: MissionConfig, velocityMs: number, angleDeg: number): void {
    this.mission = mission;
    this.velocityMs = velocityMs;
    this.angleDeg = angleDeg;
    this.resetMissionRun();
  }

  resetMissionRun(): void {
    this.phase = 'aiming';
    this.flightElapsed = 0;
    this.sweptAngle = 0;
    this.inDustNow = false;
    this.mergeGlowAlpha = 0;
    this.trailPoints = [];
    this.clearDebris();

    this.body = {
      x: this.mission.smallStart.x,
      y: this.mission.smallStart.y,
      vx: 0,
      vy: 0,
    };

    if (this.largeLobe && this.smallLobe) {
      this.largeLobe.setVisible(this.screenState !== 'title').setAlpha(1).setRotation(0);
      this.smallLobe.setVisible(this.screenState !== 'title').setAlpha(1).setRotation(0);
    }

    this.recomputePrediction();
    this.syncSpriteTransforms();
  }

  setLaunchParams(velocityMs: number, angleDeg: number): void {
    this.velocityMs = Phaser.Math.Clamp(velocityMs, 0.2, 5.0);
    this.angleDeg = Phaser.Math.Clamp(angleDeg, -45, 45);
    if (this.phase === 'aiming') {
      this.recomputePrediction();
    }
  }

  recomputePrediction(): void {
    this.prediction = predictTrajectory(this.mission, this.velocityMs, this.angleDeg, 460);
    this.callbacks?.onTelemetryTick(this.phase, this.velocityMs, false, this.prediction);
  }

  launch(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'aiming') return false;
    const vel = launchVelocityVector(this.velocityMs, this.angleDeg);
    this.body = {
      x: this.mission.smallStart.x,
      y: this.mission.smallStart.y,
      vx: vel.x,
      vy: vel.y,
    };
    this.phase = 'flying';
    this.flightElapsed = 0;
    this.sweptAngle = 0;
    this.prevTheta = Math.atan2(
      this.body.y - this.mission.targetPos.y,
      this.body.x - this.mission.targetPos.x
    );
    this.trailPoints = [{ x: this.body.x, y: this.body.y }];
    return true;
  }

  setPaused(p: boolean): void {
    this.paused = p;
  }

  getSnapshot(): {
    phase: SimPhase;
    predictedImpactMs: number;
    predictedOutcome: string;
    player: { x: number; y: number; vx: number; vy: number };
  } {
    return {
      phase: this.phase,
      predictedImpactMs: Number(this.prediction.impactSpeedMs.toFixed(2)),
      predictedOutcome: this.prediction.outcome,
      player: {
        x: Math.round(this.body.x * 10) / 10,
        y: Math.round(this.body.y * 10) / 10,
        vx: Math.round(this.body.vx * 10) / 10,
        vy: Math.round(this.body.vy * 10) / 10,
      },
    };
  }

  // Deterministic stepping entry point (also used by window.game.sim)
  advanceSimulation(seconds: number): void {
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const step = Math.min(remaining, FIXED_DT);
      this.fixedStep(step);
      remaining -= step;
    }
    this.syncSpriteTransforms();
    this.drawWorldOverlays();
  }

  override update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.animTime += dt;

    if (this.screenState === 'title') {
      this.titleGroup.rotation = Math.sin(this.animTime * 0.45) * 0.14;
      this.titleGroup.y = this.scale.height * 0.46 + Math.sin(this.animTime * 0.9) * 8;
      this.drawTitleBackdropEffects();
      return;
    }

    this.simAccum += dt;
    while (this.simAccum >= FIXED_DT) {
      this.fixedStep(FIXED_DT);
      this.simAccum -= FIXED_DT;
    }

    this.syncSpriteTransforms();
    this.drawWorldOverlays();
  }

  private fixedStep(dt: number): void {
    // Update wind streaks
    if (this.mission.solarWind.x !== 0 || this.mission.solarWind.y !== 0) {
      const wx = this.mission.solarWind.x * 190;
      const wy = this.mission.solarWind.y * 190;
      for (const s of this.windStreaks) {
        s.x += wx * dt;
        s.y += wy * dt;
        if (s.x > VIRTUAL_W * 0.7) s.x -= VIRTUAL_W * 1.4;
        if (s.x < -VIRTUAL_W * 0.7) s.x += VIRTUAL_W * 1.4;
        if (s.y > VIRTUAL_H * 0.7) s.y -= VIRTUAL_H * 1.4;
        if (s.y < -VIRTUAL_H * 0.7) s.y += VIRTUAL_H * 1.4;
      }
    }

    // Update shatter debris
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.sprite.x += d.vx * this.viewScale * dt;
      d.sprite.y += d.vy * this.viewScale * dt;
      d.sprite.rotation += d.rotSpeed * dt;
      d.life -= dt;
      d.sprite.setAlpha(Phaser.Math.Clamp(d.life / 2.2, 0, 1));
    }

    if (this.phase === 'merged') {
      // Gentle celebratory tumble of the fused snowman
      this.mergeGlowAlpha = Math.max(0, this.mergeGlowAlpha - dt * 0.35);
      return;
    }

    if (this.phase !== 'flying') return;

    this.flightElapsed += dt;
    const stepRes = stepLobePhysics(this.body, this.mission, dt);
    this.inDustNow = stepRes.inDust;

    // Trail sampling
    const last = this.trailPoints[this.trailPoints.length - 1];
    if (!last || Math.hypot(this.body.x - last.x, this.body.y - last.y) > 7) {
      this.trailPoints.push({ x: this.body.x, y: this.body.y });
      if (this.trailPoints.length > 160) this.trailPoints.shift();
    }

    // Track orbital sweep around target
    const theta = Math.atan2(
      this.body.y - this.mission.targetPos.y,
      this.body.x - this.mission.targetPos.x
    );
    let dTheta = theta - this.prevTheta;
    if (dTheta > Math.PI) dTheta -= Math.PI * 2;
    if (dTheta < -Math.PI) dTheta += Math.PI * 2;
    this.sweptAngle += Math.abs(dTheta);
    this.prevTheta = theta;

    this.callbacks?.onTelemetryTick(this.phase, stepRes.speedMs, this.inDustNow, this.prediction);

    const contactDist = this.mission.smallRadius + this.mission.targetRadius - 4;
    if (stepRes.distToTarget <= contactDist) {
      if (stepRes.speedMs < SAFE_IMPACT_SPEED_MS) {
        // INTACT SNOWMAN MERGE!
        this.phase = 'merged';
        this.mergeGlowAlpha = 1.0;
        const nx = (this.body.x - this.mission.targetPos.x) / Math.max(1, stepRes.distToTarget);
        const ny = (this.body.y - this.mission.targetPos.y) / Math.max(1, stepRes.distToTarget);
        this.mergeOffset = {
          x: nx * (this.mission.targetRadius + this.mission.smallRadius - 7),
          y: ny * (this.mission.targetRadius + this.mission.smallRadius - 7),
        };
        this.body.x = this.mission.targetPos.x + this.mergeOffset.x;
        this.body.y = this.mission.targetPos.y + this.mergeOffset.y;
        this.body.vx = 0;
        this.body.vy = 0;
        this.callbacks?.onOutcome('merged', stepRes.speedMs);
      } else {
        // SHATTER!
        this.phase = 'shattered';
        this.spawnShatterDebris(this.body.x, this.body.y, stepRes.speedMs);
        this.smallLobe.setVisible(false);
        this.largeLobe.setAlpha(0.35);
        this.callbacks?.onOutcome('shattered', stepRes.speedMs);
      }
      return;
    }

    // Check orbital dance or out-of-bounds miss
    const outOfBounds = Math.abs(this.body.x) > 490 || Math.abs(this.body.y) > 310;
    const stalled = this.flightElapsed > 3.0 && speedMsFromVel(this.body.vx, this.body.vy) < 0.08;
    const orbitalLoop = this.sweptAngle > Math.PI * 1.45 || this.flightElapsed > 10.5;

    if (outOfBounds || stalled || orbitalLoop) {
      const kind: OutcomeKind = this.sweptAngle > 1.35 || orbitalLoop ? 'orbiting' : 'missed';
      this.phase = kind;
      this.callbacks?.onOutcome(kind, stepRes.speedMs);
    }
  }

  private spawnShatterDebris(wx: number, wy: number, impactSpeedMs: number): void {
    this.clearDebris();
    const screenPt = this.worldToScreen(wx, wy);
    const count = 14;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = (55 + Math.random() * 110) * Math.min(1.6, impactSpeedMs / 3.0);
      const shard = this.add
        .image(screenPt.x, screenPt.y, 'debris_chunk')
        .setOrigin(0.5, 0.5)
        .setDepth(7)
        .setScale((0.12 + Math.random() * 0.16) * this.viewScale)
        .setRotation(Math.random() * Math.PI * 2);

      this.debris.push({
        sprite: shard,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        rotSpeed: (Math.random() - 0.5) * 6.5,
        life: 2.4 + Math.random() * 0.8,
      });
    }
  }

  private clearDebris(): void {
    for (const d of this.debris) {
      d.sprite.destroy();
    }
    this.debris = [];
  }

  private syncSpriteTransforms(): void {
    if (!this.largeLobe || !this.smallLobe || !this.probeSprite) return;

    const targetScreen = this.worldToScreen(this.mission.targetPos.x, this.mission.targetPos.y);
    const largeDisplay = ((this.mission.targetRadius * 2) / LARGE_BODY_RATIO) * this.viewScale;
    this.largeLobe.setPosition(targetScreen.x, targetScreen.y).setDisplaySize(largeDisplay, largeDisplay);

    const smallScreen = this.worldToScreen(this.body.x, this.body.y);
    const smallDisplay = ((this.mission.smallRadius * 2) / SMALL_BODY_RATIO) * this.viewScale;
    this.smallLobe.setPosition(smallScreen.x, smallScreen.y).setDisplaySize(smallDisplay, smallDisplay);

    if (this.phase === 'flying') {
      this.smallLobe.rotation += 0.008;
    }

    // Floating Pebble-1 Probe observing from top-left sector
    const probeScreen = this.worldToScreen(-315, -150 + Math.sin(this.animTime * 1.4) * 6);
    const probeSize = 72 * this.viewScale;
    this.probeSprite.setPosition(probeScreen.x, probeScreen.y).setDisplaySize(probeSize, probeSize);

    // Spectrometer composition label near target lobe
    const showComp =
      this.screenState === 'playing' && Boolean(this.saveRef?.upgrades?.composition);
    this.specLabel.setVisible(showComp);
    if (showComp) {
      const c = this.mission.composition;
      this.specLabel.setText(
        `H₂O ${c.waterIcePct}%  CH₃OH ${c.methanolIcePct}%  Tholins ${c.tholinsPct}%`
      );
      this.specLabel.setPosition(
        targetScreen.x,
        targetScreen.y + (this.mission.targetRadius + 24) * this.viewScale
      );
    }
  }

  private drawTitleBackdropEffects(): void {
    this.gfxBack.clear();
    this.gfxFront.clear();
    const cx = this.scale.width * 0.5;
    const cy = this.scale.height * 0.46;

    for (const s of this.stars) {
      const tw = 0.65 + 0.35 * Math.sin(this.animTime * 1.8 + s.twinklePhase);
      this.gfxBack.fillStyle(0xfff1f1, s.alpha * tw);
      this.gfxBack.fillCircle(cx + s.x, cy + s.y, s.r);
    }

    // Subtle pulsing emerald ring around title snowman
    const pulse = 1 + Math.sin(this.animTime * 2.0) * 0.03;
    const r = 135 * Math.min(this.scale.width, this.scale.height) / 680 * pulse;
    this.gfxBack.lineStyle(2, 0x4ade80, 0.22);
    this.gfxBack.strokeCircle(cx + 12, cy - 6, r);
  }

  private drawWorldOverlays(): void {
    this.gfxBack.clear();
    this.gfxFront.clear();

    // 1. Subtle twinkling stars
    for (const s of this.stars) {
      const pt = this.worldToScreen(s.x * 0.7, s.y * 0.7);
      const tw = 0.65 + 0.35 * Math.sin(this.animTime * 1.7 + s.twinklePhase);
      this.gfxBack.fillStyle(0xf8eded, s.alpha * tw);
      this.gfxBack.fillCircle(pt.x, pt.y, s.r);
    }

    // 2. Stage 3 Protoplanetary Dust Clouds (behind lobes)
    for (const cloud of this.mission.dustClouds) {
      const cPt = this.worldToScreen(cloud.x, cloud.y);
      const r = cloud.radius * this.viewScale;
      // Layered soft crimson-plum nebular haze
      this.gfxBack.fillStyle(0x6b2030, 0.14);
      this.gfxBack.fillCircle(cPt.x, cPt.y, r);
      this.gfxBack.fillStyle(0x8b1e24, 0.16);
      this.gfxBack.fillCircle(cPt.x - r * 0.12, cPt.y + r * 0.06, r * 0.74);
      this.gfxBack.fillStyle(0xb22222, 0.12);
      this.gfxBack.fillCircle(cPt.x + r * 0.1, cPt.y - r * 0.08, r * 0.48);
      this.gfxBack.lineStyle(1.5, 0xd97a7a, 0.28);
      this.gfxBack.strokeCircle(cPt.x, cPt.y, r);
    }

    // 3. Stage 2 Solar Wind Streaks
    const hasWind = this.mission.solarWind.x !== 0 || this.mission.solarWind.y !== 0;
    if (hasWind) {
      const wMag = Math.hypot(this.mission.solarWind.x, this.mission.solarWind.y);
      const ux = this.mission.solarWind.x / wMag;
      const uy = this.mission.solarWind.y / wMag;
      for (const s of this.windStreaks) {
        const p1 = this.worldToScreen(s.x, s.y);
        const p2 = this.worldToScreen(s.x + ux * s.len, s.y + uy * s.len);
        this.gfxBack.lineStyle(1.5, 0x5eead4, s.alpha);
        this.gfxBack.lineBetween(p1.x, p1.y, p2.x, p2.y);
      }

      // Spectrometer Tier 3: bold wind vector arrows
      if (this.saveRef?.upgrades?.vectors) {
        for (const wx of [-160, 0, 140]) {
          const a1 = this.worldToScreen(wx, -140);
          const a2 = this.worldToScreen(wx + ux * 36, -140 + uy * 36);
          this.gfxFront.lineStyle(2, 0x5eead4, 0.7);
          this.gfxFront.lineBetween(a1.x, a1.y, a2.x, a2.y);
          this.gfxFront.fillStyle(0x5eead4, 0.8);
          this.gfxFront.fillCircle(a2.x, a2.y, 3.5);
        }
      }
    }

    const targetScreen = this.worldToScreen(this.mission.targetPos.x, this.mission.targetPos.y);

    // 4. Spectrometer Tier 3: Gravitational contour rings
    if (this.saveRef?.upgrades?.vectors) {
      for (const mult of [1.8, 2.5, 3.2]) {
        this.gfxBack.lineStyle(1, 0x5eead4, 0.16);
        this.gfxBack.strokeCircle(
          targetScreen.x,
          targetScreen.y,
          this.mission.targetRadius * mult * this.viewScale
        );
      }
    }

    // 5. Soft Green / Red / Amber Real-Time Contact Ring around Target Lobe
    const liveSpeed = speedMsFromVel(this.body.vx, this.body.vy);
    let ringColor = 0x4ade80; // soft green
    if (this.phase === 'aiming') {
      if (this.prediction.outcome !== 'hit') {
        ringColor = 0xfbbf24; // amber (orbit/miss)
      } else if (this.prediction.impactSpeedMs >= SAFE_IMPACT_SPEED_MS) {
        ringColor = 0xf87171; // soft red (shatter)
      }
    } else if (this.phase === 'flying') {
      ringColor = liveSpeed < SAFE_IMPACT_SPEED_MS ? 0x4ade80 : 0xf87171;
    } else if (this.phase === 'shattered') {
      ringColor = 0xf87171;
    } else if (this.phase === 'orbiting' || this.phase === 'missed') {
      ringColor = 0xfbbf24;
    }

    const pulse = 1 + Math.sin(this.animTime * 3.4) * 0.045;
    const baseRingR = (this.mission.targetRadius + 13) * this.viewScale * pulse;
    this.gfxBack.lineStyle(7, ringColor, 0.14);
    this.gfxBack.strokeCircle(targetScreen.x, targetScreen.y, baseRingR + 3);
    this.gfxBack.lineStyle(2.5, ringColor, 0.72);
    this.gfxBack.strokeCircle(targetScreen.x, targetScreen.y, baseRingR);

    // 6. Predicted Trajectory Curve while Aiming
    if (this.phase === 'aiming' && this.prediction.points.length > 1) {
      const fullPath = Boolean(this.saveRef?.upgrades?.trajectory);
      const maxPts = fullPath
        ? this.prediction.points.length
        : Math.max(10, Math.floor(this.prediction.points.length * 0.55));

      for (let i = 1; i < maxPts; i++) {
        const pt = this.worldToScreen(this.prediction.points[i].x, this.prediction.points[i].y);
        const fade = 1 - i / Math.max(1, maxPts);
        const dotAlpha = fullPath ? 0.35 + 0.55 * fade : 0.15 + 0.72 * fade;
        this.gfxFront.fillStyle(ringColor, dotAlpha);
        this.gfxFront.fillCircle(pt.x, pt.y, i % 3 === 0 ? 3.2 : 2.1);
      }

      // Launch direction arrow at small lobe
      const smallPt = this.worldToScreen(this.body.x, this.body.y);
      const rad = (this.angleDeg * Math.PI) / 180;
      const arrowLen = (26 + this.velocityMs * 10) * this.viewScale;
      const tipX = smallPt.x + Math.cos(rad) * arrowLen;
      const tipY = smallPt.y - Math.sin(rad) * arrowLen;
      this.gfxFront.lineStyle(2.5, ringColor, 0.85);
      this.gfxFront.lineBetween(smallPt.x, smallPt.y, tipX, tipY);
      this.gfxFront.fillStyle(ringColor, 0.92);
      this.gfxFront.fillCircle(tipX, tipY, 4.2);

      // Contact point marker when Spectrometer Tier 1 is active
      if (fullPath && this.prediction.hitPoint) {
        const hp = this.worldToScreen(this.prediction.hitPoint.x, this.prediction.hitPoint.y);
        this.gfxFront.lineStyle(2, ringColor, 0.9);
        this.gfxFront.strokeCircle(hp.x, hp.y, 9);
      }
    }

    // 7. Live Flight / Orbital Trail
    if (this.trailPoints.length > 1 && this.phase !== 'aiming') {
      for (let i = 1; i < this.trailPoints.length; i++) {
        const p1 = this.worldToScreen(this.trailPoints[i - 1].x, this.trailPoints[i - 1].y);
        const p2 = this.worldToScreen(this.trailPoints[i].x, this.trailPoints[i].y);
        const a = (i / this.trailPoints.length) * 0.65;
        this.gfxBack.lineStyle(2.2, ringColor, a);
        this.gfxBack.lineBetween(p1.x, p1.y, p2.x, p2.y);
      }
    }

    // 8. Soft Crystalline Neck Glow on Intact Snowman Merge
    if (this.phase === 'merged' && this.mergeGlowAlpha > 0.01) {
      const neckX = (this.body.x + this.mission.targetPos.x) * 0.5;
      const neckY = (this.body.y + this.mission.targetPos.y) * 0.5;
      const neckPt = this.worldToScreen(neckX, neckY);
      this.gfxFront.fillStyle(0x4ade80, this.mergeGlowAlpha * 0.35);
      this.gfxFront.fillCircle(neckPt.x, neckPt.y, 38 * this.viewScale);
      this.gfxFront.lineStyle(2.5, 0xa7f3d0, this.mergeGlowAlpha * 0.8);
      this.gfxFront.strokeCircle(neckPt.x, neckPt.y, (28 + (1 - this.mergeGlowAlpha) * 45) * this.viewScale);
    }
  }
}
