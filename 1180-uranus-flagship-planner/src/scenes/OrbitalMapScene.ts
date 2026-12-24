import Phaser from 'phaser';
import { LAUNCH_WINDOWS, MANEUVER_PUZZLES } from '../data/missionData';
import type { MissionEngine } from '../simulation/MissionEngine';
import type { MissionSnapshot } from '../types';

interface Vec2 {
  x: number;
  y: number;
}

export class OrbitalMapScene extends Phaser.Scene {
  private engine!: MissionEngine;
  private bgImage!: Phaser.GameObjects.Image;
  private gfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private sunSprite!: Phaser.GameObjects.Image;
  private earthSprite!: Phaser.GameObjects.Image;
  private jupiterSprite!: Phaser.GameObjects.Image;
  private uranusSprite!: Phaser.GameObjects.Image;
  private mirandaSprite!: Phaser.GameObjects.Image;
  private arielSprite!: Phaser.GameObjects.Image;
  private flagshipSprite!: Phaser.GameObjects.Image;
  private probeSprite!: Phaser.GameObjects.Image;

  private labels: Record<string, Phaser.GameObjects.Text> = {};
  private animClock = 0;
  private shipPos: Vec2 = { x: 0, y: 0 };
  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'OrbitalMapScene' });
  }

  public bindEngine(engine: MissionEngine): void {
    this.engine = engine;
  }

  public getShipPosition(): Vec2 {
    return { x: Math.round(this.shipPos.x), y: Math.round(this.shipPos.y) };
  }

  public preload(): void {
    this.load.image('space_bg', 'assets/backgrounds/space_bg.png');
    this.load.image('sun', 'assets/sprites/sun.png');
    this.load.image('earth', 'assets/sprites/earth.png');
    this.load.image('jupiter', 'assets/sprites/jupiter.png');
    this.load.image('uranus', 'assets/sprites/uranus.png');
    this.load.image('flagship', 'assets/sprites/flagship.png');
    this.load.image('probe', 'assets/sprites/probe.png');
    this.load.image('miranda', 'assets/sprites/miranda.png');
    this.load.image('ariel', 'assets/sprites/ariel.png');
  }

  public create(): void {
    this.bgImage = this.add.image(0, 0, 'space_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.gfx = this.add.graphics().setDepth(2);
    this.fxGfx = this.add.graphics().setDepth(5);

    this.sunSprite = this.add.image(0, 0, 'sun').setDepth(4);
    this.earthSprite = this.add.image(0, 0, 'earth').setDepth(4);
    this.jupiterSprite = this.add.image(0, 0, 'jupiter').setDepth(4);
    this.uranusSprite = this.add.image(0, 0, 'uranus').setDepth(4);
    this.mirandaSprite = this.add.image(0, 0, 'miranda').setDepth(4);
    this.arielSprite = this.add.image(0, 0, 'ariel').setDepth(4);
    this.flagshipSprite = this.add.image(0, 0, 'flagship').setDepth(6);
    this.probeSprite = this.add.image(0, 0, 'probe').setDepth(6);

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Space Mono", monospace',
      fontSize: '11px',
      color: '#bfe8ff',
      backgroundColor: 'rgba(5, 13, 27, 0.72)',
      padding: { x: 5, y: 2 },
    };

    for (const key of ['sun', 'earth', 'jupiter', 'uranus', 'miranda', 'ariel', 'flagship']) {
      const txt = this.add
        .text(0, 0, key.toUpperCase(), labelStyle)
        .setOrigin(0.5, 0)
        .setDepth(7);
      this.labels[key] = txt;
    }

    this.layoutBackground();
    this.onResizeBound = () => this.layoutBackground();
    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.events.emit('scene-ready');
  }

  private layoutBackground(): void {
    if (!this.bgImage) return;
    const w = this.scale.width;
    const h = this.scale.height;
    this.bgImage.setPosition(w * 0.5, h * 0.5);
    const scaleX = w / Math.max(1, this.bgImage.width);
    const scaleY = h / Math.max(1, this.bgImage.height);
    this.bgImage.setScale(Math.max(scaleX, scaleY));
  }

  private getMapCenterAndRadius(snap: MissionSnapshot): { cx: number; cy: number; maxR: number } {
    const w = this.scale.width;
    const h = this.scale.height;

    if (snap.screen === 'title') {
      return { cx: w * 0.5, cy: h * 0.52, maxR: Math.min(w, h) * 0.42 };
    }

    if (w <= 680) {
      // Portrait phone: open area between top telemetry and bottom command panel
      return {
        cx: w * 0.5,
        cy: h * 0.48,
        maxR: Math.min(w * 0.43, h * 0.22),
      };
    }

    // Desktop / Landscape: center between left telemetry (248px) and right command (312px)
    const leftInset = w <= 960 ? 225 : 262;
    const rightInset = w <= 960 ? 278 : 326;
    const topInset = h <= 500 ? 84 : 112;
    const usableW = Math.max(220, w - leftInset - rightInset);
    const usableH = Math.max(200, h - topInset - 22);
    return {
      cx: leftInset + usableW * 0.5,
      cy: topInset + usableH * 0.5,
      maxR: Math.min(usableW, usableH) * 0.45,
    };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.animClock += dt;
    if (!this.engine) return;

    this.engine.step(dt);
    const snap = this.engine.getSnapshot();

    this.gfx.clear();
    this.fxGfx.clear();

    const isUranusLocal =
      (snap.mode === 'campaign' &&
        (snap.phase === 'uranus_probe' ||
          snap.phase === 'uranus_moons' ||
          snap.phase === 'mission_complete')) ||
      (snap.mode === 'puzzle' &&
        MANEUVER_PUZZLES[snap.activePuzzleIndex]?.view === 'uranus');

    if (isUranusLocal) {
      this.renderUranusLocalView(snap);
    } else {
      this.renderSolarSystemView(snap);
    }
  }

  private renderSolarSystemView(snap: MissionSnapshot): void {
    const { cx, cy, maxR } = this.getMapCenterAndRadius(snap);
    const rEarth = maxR * 0.34;
    const rJupiter = maxR * 0.66;
    const rUranus = maxR * 0.96;

    // Show solar bodies, hide Uranus local moons/probe
    this.sunSprite.setVisible(true);
    this.earthSprite.setVisible(true);
    this.jupiterSprite.setVisible(true);
    this.uranusSprite.setVisible(true);
    this.mirandaSprite.setVisible(false);
    this.arielSprite.setVisible(false);
    this.probeSprite.setVisible(false);
    this.labels.sun.setVisible(true);
    this.labels.earth.setVisible(true);
    this.labels.jupiter.setVisible(true);
    this.labels.uranus.setVisible(true);
    this.labels.miranda.setVisible(false);
    this.labels.ariel.setVisible(false);

    // Draw crisp cyan orbit rings
    this.gfx.lineStyle(1.5, 0x00e5ff, 0.24);
    this.gfx.strokeCircle(cx, cy, rEarth);
    this.gfx.lineStyle(1.5, 0xf5b841, 0.26);
    this.gfx.strokeCircle(cx, cy, rJupiter);
    this.gfx.lineStyle(1.7, 0x38bdf8, 0.32);
    this.gfx.strokeCircle(cx, cy, rUranus);

    // Compute planetary positions
    const win =
      LAUNCH_WINDOWS.find((w) => w.id === snap.selectedWindowId) ?? LAUNCH_WINDOWS[0];
    const idleSpin = snap.screen === 'title' ? this.animClock * 0.12 : 0;
    const earthRad = Phaser.Math.DegToRad(win.earthAngleDeg) + idleSpin * 1.4;
    const jupRad = Phaser.Math.DegToRad(win.jupiterAngleDeg) + idleSpin * 0.6;
    const uraRad = Phaser.Math.DegToRad(win.uranusAngleDeg) + idleSpin * 0.25;

    const earthPos: Vec2 = {
      x: cx + Math.cos(earthRad) * rEarth,
      y: cy + Math.sin(earthRad) * rEarth,
    };
    const jupPos: Vec2 = {
      x: cx + Math.cos(jupRad) * rJupiter,
      y: cy + Math.sin(jupRad) * rJupiter,
    };
    const uraPos: Vec2 = {
      x: cx + Math.cos(uraRad) * rUranus,
      y: cy + Math.sin(uraRad) * rUranus,
    };

    const bodyScale = Math.max(0.11, Math.min(0.24, maxR / 980));
    this.sunSprite.setPosition(cx, cy).setScale(bodyScale * 1.15);
    this.earthSprite.setPosition(earthPos.x, earthPos.y).setScale(bodyScale * 0.72);
    this.jupiterSprite.setPosition(jupPos.x, jupPos.y).setScale(bodyScale * 1.05);
    this.uranusSprite.setPosition(uraPos.x, uraPos.y).setScale(bodyScale * 0.95);

    this.labels.sun.setPosition(cx, cy + bodyScale * 145);
    this.labels.earth.setPosition(earthPos.x, earthPos.y + bodyScale * 105);
    this.labels.jupiter.setPosition(jupPos.x, jupPos.y + bodyScale * 140);
    this.labels.uranus.setPosition(uraPos.x, uraPos.y + bodyScale * 135);

    // Handle Maneuver Lab Solar Puzzles (0 & 1)
    if (snap.mode === 'puzzle') {
      this.renderSolarPuzzleOverlay(snap, cx, cy, rEarth, rJupiter, rUranus, earthPos, jupPos, uraPos, bodyScale);
      return;
    }

    // Campaign Solar Trajectory Splines
    const ctrl1: Vec2 = {
      x: (earthPos.x + jupPos.x) * 0.5 + (cy - earthPos.y) * 0.36,
      y: (earthPos.y + jupPos.y) * 0.5 - (cx - earthPos.x) * 0.36,
    };
    const ctrl2: Vec2 = {
      x: (jupPos.x + uraPos.x) * 0.5 - (jupPos.y - cy) * 0.42,
      y: (jupPos.y + uraPos.y) * 0.5 + (jupPos.x - cx) * 0.42,
    };

    const leg1Pts = this.sampleQuadBezier(earthPos, ctrl1, jupPos, 48);
    const leg2Pts = this.sampleQuadBezier(jupPos, ctrl2, uraPos, 56);

    // Draw Leg 1 (Earth -> Jupiter)
    const leg1Color = snap.milestones.jupiter ? 0x34d399 : 0x00e5ff;
    this.drawGlowingPath(leg1Pts, leg1Color, 2.5, 0.85);

    // Draw Leg 2 (Jupiter -> Uranus)
    const leg2Color =
      snap.phase === 'cruise_uranus' || snap.phase === 'jupiter_slingshot'
        ? 0xf5b841
        : 0x00e5ff;
    this.drawGlowingPath(leg2Pts, leg2Color, 2.2, snap.milestones.launch ? 0.8 : 0.42);

    // Visual Flight Arrows during Guided Dry Run, Launch Planning, and Jupiter Slingshot!
    if (
      snap.phase === 'tutorial_welcome' ||
      snap.phase === 'tutorial_window' ||
      snap.phase === 'tutorial_rtg' ||
      snap.phase === 'launch_planning'
    ) {
      this.drawAnimatedFlightArrows(leg1Pts, 0xffd166, 4);
      this.drawAnimatedFlightArrows(leg2Pts, 0x00e5ff, 3);
      // Highlight Jupiter slingshot capture ring
      const pulse = 1 + Math.sin(this.animClock * 4) * 0.1;
      this.fxGfx.lineStyle(2, 0xffd166, 0.8);
      this.fxGfx.strokeCircle(jupPos.x, jupPos.y, bodyScale * 175 * pulse);
    } else if (snap.phase === 'jupiter_slingshot') {
      this.drawAnimatedFlightArrows(leg2Pts, 0xffd166, 5);
      // Slingshot corridor ring around Jupiter
      const corridorRadius =
        snap.slingshotCorridor === 'close'
          ? bodyScale * 150
          : snap.slingshotCorridor === 'balanced'
          ? bodyScale * 185
          : bodyScale * 225;
      this.fxGfx.lineStyle(2.5, 0xffd166, 0.9);
      this.fxGfx.strokeCircle(jupPos.x, jupPos.y, corridorRadius);
    }

    // Flagship position along trajectory
    let pos = earthPos;
    let angle = 0;
    if (snap.screen === 'title') {
      const t = (this.animClock * 0.08) % 1;
      const sample = this.evalQuadBezier(earthPos, ctrl1, jupPos, t);
      pos = sample.pos;
      angle = sample.angle;
    } else if (snap.phase === 'cruise_jupiter') {
      const sample = this.evalQuadBezier(earthPos, ctrl1, jupPos, snap.legProgress);
      pos = sample.pos;
      angle = sample.angle;
    } else if (snap.phase === 'jupiter_slingshot') {
      const sample = this.evalQuadBezier(earthPos, ctrl1, jupPos, 0.98);
      pos = sample.pos;
      angle = sample.angle;
    } else if (snap.phase === 'cruise_uranus') {
      const sample = this.evalQuadBezier(jupPos, ctrl2, uraPos, snap.legProgress);
      pos = sample.pos;
      angle = sample.angle;
    } else {
      const sample = this.evalQuadBezier(earthPos, ctrl1, jupPos, 0.04);
      pos = sample.pos;
      angle = sample.angle;
    }

    this.shipPos = pos;
    this.flagshipSprite
      .setVisible(true)
      .setPosition(pos.x, pos.y)
      .setRotation(angle)
      .setScale(bodyScale * 0.78);
    const nearEarth = Phaser.Math.Distance.Between(pos.x, pos.y, earthPos.x, earthPos.y) < 52;
    this.labels.flagship
      .setVisible(snap.screen !== 'title')
      .setText('FLAGSHIP')
      .setPosition(pos.x, nearEarth ? pos.y - bodyScale * 135 : pos.y + bodyScale * 100);

    // Thruster glow during active cruise
    if (snap.phase === 'cruise_jupiter' || snap.phase === 'cruise_uranus') {
      const tailX = pos.x - Math.cos(angle) * (bodyScale * 85);
      const tailY = pos.y - Math.sin(angle) * (bodyScale * 85);
      this.fxGfx.fillStyle(0x00e5ff, 0.45 + 0.3 * Math.sin(this.animClock * 16));
      this.fxGfx.fillCircle(tailX, tailY, 5.5);
    }
  }

  private renderSolarPuzzleOverlay(
    snap: MissionSnapshot,
    cx: number,
    cy: number,
    _rEarth: number,
    _rJupiter: number,
    _rUranus: number,
    earthPos: Vec2,
    jupPos: Vec2,
    uraPos: Vec2,
    bodyScale: number
  ): void {
    const puzzle = MANEUVER_PUZZLES[snap.activePuzzleIndex] ?? MANEUVER_PUZZLES[0];
    const start = puzzle.index === 0 ? earthPos : jupPos;
    const goal = puzzle.index === 0 ? jupPos : uraPos;

    // Ideal curve
    const idealCtrl: Vec2 = {
      x: (start.x + goal.x) * 0.5 + (cy - start.y) * 0.34,
      y: (start.y + goal.y) * 0.5 - (cx - start.x) * 0.34,
    };
    const idealPts = this.sampleQuadBezier(start, idealCtrl, goal, 44);
    this.drawAnimatedFlightArrows(idealPts, 0xf5b841, 4);

    // Target gate ring at goal
    this.fxGfx.lineStyle(2.5, 0x34d399, 0.9);
    this.fxGfx.strokeCircle(goal.x, goal.y, bodyScale * 175);

    // Player's live predicted curve based on sliders
    const errA = (snap.puzzleParamA - puzzle.targetA) / Math.max(1, puzzle.tolA);
    const errB = (snap.puzzleParamB - puzzle.targetB) / Math.max(1, puzzle.tolB);
    const endOffset: Vec2 = {
      x: goal.x + errA * 24,
      y: goal.y + errB * 22,
    };
    const playerCtrl: Vec2 = {
      x: idealCtrl.x + errA * 18,
      y: idealCtrl.y - errB * 18,
    };
    const playerPts = this.sampleQuadBezier(start, playerCtrl, endOffset, 44);
    const inTarget = Math.abs(errA) <= 1 && Math.abs(errB) <= 1;
    this.drawGlowingPath(playerPts, inTarget ? 0x34d399 : 0x00e5ff, 3, 0.95);

    const t = snap.puzzleResult === 'testing' ? snap.puzzleTestProgress : snap.puzzleResult === 'success' ? 1 : 0.04;
    const sample = this.evalQuadBezier(start, playerCtrl, endOffset, t);
    this.shipPos = sample.pos;
    this.flagshipSprite
      .setVisible(true)
      .setPosition(sample.pos.x, sample.pos.y)
      .setRotation(sample.angle)
      .setScale(bodyScale * 0.85);
    this.labels.flagship
      .setVisible(true)
      .setText('TEST CRAFT')
      .setPosition(sample.pos.x, sample.pos.y + bodyScale * 100);
  }

  private renderUranusLocalView(snap: MissionSnapshot): void {
    const { cx, cy, maxR } = this.getMapCenterAndRadius(snap);
    const rOrbiter = maxR * 0.48;
    const rMiranda = maxR * 0.72;
    const rAriel = maxR * 0.94;
    const bodyScale = Math.max(0.14, Math.min(0.28, maxR / 820));

    // Hide inner solar system planets, show Uranus local system
    this.sunSprite.setVisible(false);
    this.earthSprite.setVisible(false);
    this.jupiterSprite.setVisible(false);
    this.labels.sun.setVisible(false);
    this.labels.earth.setVisible(false);
    this.labels.jupiter.setVisible(false);

    this.uranusSprite.setVisible(true).setPosition(cx, cy).setScale(bodyScale * 1.9);
    this.labels.uranus.setVisible(true).setText('URANUS').setPosition(cx, cy + bodyScale * 235);

    // Draw cyan orbital rings for Flagship, Miranda, and Ariel
    this.gfx.lineStyle(1.8, 0x00e5ff, 0.45);
    this.gfx.strokeCircle(cx, cy, rOrbiter);
    this.gfx.lineStyle(1.4, 0x7dd3fc, 0.32);
    this.gfx.strokeCircle(cx, cy, rMiranda);
    this.gfx.lineStyle(1.4, 0xf5b841, 0.32);
    this.gfx.strokeCircle(cx, cy, rAriel);

    const mirPos: Vec2 = {
      x: cx + Math.cos(snap.mirandaAngle) * rMiranda,
      y: cy + Math.sin(snap.mirandaAngle) * rMiranda,
    };
    const ariPos: Vec2 = {
      x: cx + Math.cos(snap.arielAngle) * rAriel,
      y: cy + Math.sin(snap.arielAngle) * rAriel,
    };

    this.mirandaSprite.setVisible(true).setPosition(mirPos.x, mirPos.y).setScale(bodyScale * 0.75);
    this.arielSprite.setVisible(true).setPosition(ariPos.x, ariPos.y).setScale(bodyScale * 0.85);
    this.labels.miranda
      .setVisible(true)
      .setText(snap.mirandaDone ? 'MIRANDA ✓' : 'MIRANDA')
      .setPosition(mirPos.x, mirPos.y + bodyScale * 105);
    this.labels.ariel
      .setVisible(true)
      .setText(snap.arielDone ? 'ARIEL ✓' : 'ARIEL')
      .setPosition(ariPos.x, ariPos.y + bodyScale * 115);

    // Relay Cone Zone (upper-right wedge over Uranus entry point)
    if (snap.phase === 'uranus_probe' || snap.mode === 'puzzle') {
      const coneColor = snap.relayAligned || snap.mode === 'puzzle' ? 0x34d399 : 0x00e5ff;
      this.fxGfx.fillStyle(coneColor, 0.14);
      this.fxGfx.slice(cx, cy, rOrbiter * 1.12, -1.15, 0.05, false);
      this.fxGfx.fillPath();
      this.fxGfx.lineStyle(2, coneColor, 0.75);
      this.fxGfx.beginPath();
      this.fxGfx.arc(cx, cy, rOrbiter * 1.12, -1.15, 0.05, false);
      this.fxGfx.strokePath();
    }

    // Flagship position (either orbiting Uranus or swinging out to Miranda/Ariel)
    let orbAngle = snap.orbiterAngle;
    let orbRadius = rOrbiter;

    if (snap.mode === 'puzzle') {
      const puzzle = MANEUVER_PUZZLES[snap.activePuzzleIndex];
      const leadRad = -0.55 - (snap.puzzleParamA - puzzle.targetA) * 0.025;
      orbAngle = leadRad + snap.puzzleTestProgress * (snap.puzzleParamB / 100) * 1.2;
    } else if (snap.activeMoonFlyby !== 'none') {
      const targetPos = snap.activeMoonFlyby === 'miranda' ? mirPos : ariPos;
      const targetAngle = Math.atan2(targetPos.y - cy, targetPos.x - cx);
      const targetDist = snap.activeMoonFlyby === 'miranda' ? rMiranda : rAriel;
      const swing = Math.sin(snap.moonFlybyProgress * Math.PI);
      orbAngle = targetAngle - (1 - snap.moonFlybyProgress) * 0.6;
      orbRadius = Phaser.Math.Linear(rOrbiter, targetDist - 12, swing);
      // Draw scan pulse around target moon
      this.fxGfx.lineStyle(2, 0xffd166, 0.85 * swing);
      this.fxGfx.strokeCircle(targetPos.x, targetPos.y, bodyScale * (110 + 70 * swing));
    }

    const shipX = cx + Math.cos(orbAngle) * orbRadius;
    const shipY = cy + Math.sin(orbAngle) * orbRadius;
    const tangent = orbAngle + Math.PI * 0.5;

    this.shipPos = { x: shipX, y: shipY };
    this.flagshipSprite
      .setVisible(true)
      .setPosition(shipX, shipY)
      .setRotation(tangent)
      .setScale(bodyScale * 0.82);
    this.labels.flagship
      .setVisible(true)
      .setText('FLAGSHIP')
      .setPosition(shipX, shipY + bodyScale * 105);

    // Atmospheric Entry Probe Descent Animation
    const showProbe =
      (snap.mode === 'campaign' && snap.phase === 'uranus_probe' && snap.probeDeployed && !snap.probeFinished) ||
      (snap.mode === 'puzzle' && snap.puzzleResult === 'testing');

    if (showProbe) {
      const prog = snap.mode === 'puzzle' ? snap.puzzleTestProgress : snap.probeProgress;
      const entryAngle = -0.55;
      const startDist = rOrbiter * 0.92;
      const endDist = bodyScale * 95;
      const pDist = Phaser.Math.Linear(startDist, endDist, prog);
      const px = cx + Math.cos(entryAngle) * pDist;
      const py = cy + Math.sin(entryAngle) * pDist;

      this.probeSprite
        .setVisible(true)
        .setPosition(px, py)
        .setRotation(entryAngle + Math.PI)
        .setScale(bodyScale * 0.55);

      // Radio relay beam between Probe and Flagship
      const beamColor = snap.relayAligned ? 0x34d399 : 0xf5b841;
      this.fxGfx.lineStyle(2, beamColor, 0.78);
      this.fxGfx.lineBetween(px, py, shipX, shipY);
      const ringR = 14 + ((this.animClock * 42) % 32);
      this.fxGfx.lineStyle(1.6, beamColor, Math.max(0, 1 - ringR / 46));
      this.fxGfx.strokeCircle(px, py, ringR);
    } else {
      this.probeSprite.setVisible(false);
    }
  }

  private sampleQuadBezier(p0: Vec2, p1: Vec2, p2: Vec2, steps: number): Vec2[] {
    const pts: Vec2[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      pts.push({
        x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
        y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
      });
    }
    return pts;
  }

  private evalQuadBezier(p0: Vec2, p1: Vec2, p2: Vec2, t: number): { pos: Vec2; angle: number } {
    const u = 1 - t;
    const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
    const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
    const dx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
    const dy = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
    return { pos: { x, y }, angle: Math.atan2(dy, dx) };
  }

  private drawGlowingPath(pts: Vec2[], color: number, width: number, alpha: number): void {
    if (pts.length < 2) return;
    // Outer soft glow
    this.gfx.lineStyle(width + 4, color, alpha * 0.22);
    this.gfx.beginPath();
    this.gfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) this.gfx.lineTo(pts[i].x, pts[i].y);
    this.gfx.strokePath();

    // Crisp inner orbital line
    this.gfx.lineStyle(width, color, alpha);
    this.gfx.beginPath();
    this.gfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) this.gfx.lineTo(pts[i].x, pts[i].y);
    this.gfx.strokePath();
  }

  private drawAnimatedFlightArrows(pts: Vec2[], color: number, count: number): void {
    if (pts.length < 4) return;
    const flow = (this.animClock * 0.28) % 1;
    for (let i = 0; i < count; i++) {
      const frac = (i / count + flow) % 1;
      const idx = Math.min(pts.length - 2, Math.floor(frac * (pts.length - 1)));
      const a = pts[idx];
      const b = pts[idx + 1];
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const sz = 8;

      this.fxGfx.lineStyle(2.4, color, 0.92);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(
        a.x - Math.cos(ang - 0.55) * sz,
        a.y - Math.sin(ang - 0.55) * sz
      );
      this.fxGfx.lineTo(a.x, a.y);
      this.fxGfx.lineTo(
        a.x - Math.cos(ang + 0.55) * sz,
        a.y - Math.sin(ang + 0.55) * sz
      );
      this.fxGfx.strokePath();
    }
  }
}
