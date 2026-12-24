import Phaser from 'phaser';
import type { JovianSimulation } from '../simulation';

interface BandConfig {
  name: string;
  direction: 1 | -1; // +1 = Eastward Zone, -1 = Westward Belt
  speedMul: number;
  tint: number;
  vOffset: number;
  vectorColor: number;
}

const BANDS: BandConfig[] = [
  { name: 'N. Temperate Belt', direction: -1, speedMul: 0.78, tint: 0xe3baa0, vOffset: 0.0, vectorColor: 0xffa873 },
  { name: 'N. Tropical Zone', direction: 1, speedMul: 0.95, tint: 0xfff5e4, vOffset: 0.16, vectorColor: 0xffe49e },
  { name: 'N. Equatorial Belt', direction: -1, speedMul: 1.15, tint: 0xd99b78, vOffset: 0.34, vectorColor: 0xff8c5a },
  { name: 'Equatorial Zone', direction: 1, speedMul: 1.32, tint: 0xfff8ec, vOffset: 0.5, vectorColor: 0xfff0b8 },
  { name: 'S. Equatorial Belt', direction: -1, speedMul: 1.12, tint: 0xd88f6c, vOffset: 0.67, vectorColor: 0xff7e50 },
  { name: 'S. Tropical Zone', direction: 1, speedMul: 0.85, tint: 0xf7e7cf, vOffset: 0.84, vectorColor: 0xffe196 }
];

interface Ripple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  color: number;
}

export class JovianScene extends Phaser.Scene {
  private sim!: JovianSimulation;

  // Equatorial View container & objects
  private eqContainer!: Phaser.GameObjects.Container;
  private bandSprites: Phaser.GameObjects.TileSprite[] = [];
  private bandLabels: Phaser.GameObjects.Text[] = [];
  private wisps: Array<{ sprite: Phaser.GameObjects.Image; bandIdx: number; baseSpeed: number }> = [];
  private grsMainWrap!: Phaser.GameObjects.Container;
  private grsTwinWrap!: Phaser.GameObjects.Container;
  private grsMain!: Phaser.GameObjects.Image;
  private grsTwin!: Phaser.GameObjects.Image;
  private eqGraphics!: Phaser.GameObjects.Graphics;

  // Polar View container & objects
  private polarContainer!: Phaser.GameObjects.Container;
  private polarBackdrop!: Phaser.GameObjects.Image;
  private polarCenter!: Phaser.GameObjects.Image;
  private polarOuter: Phaser.GameObjects.Image[] = [];
  private polarGraphics!: Phaser.GameObjects.Graphics;
  private polarLabel!: Phaser.GameObjects.Text;

  // Interactive ripples & animation clocks
  private ripples: Ripple[] = [];
  private flowTime = 0;
  private polarAngle = 0;
  private grsAngle = 0;
  private lastW = 1280;
  private lastH = 720;

  constructor() {
    super({ key: 'JovianScene' });
  }

  public bindSimulation(sim: JovianSimulation): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('eq_bands', 'assets/backgrounds/eq_bands_base.png');
    this.load.image('polar_bg', 'assets/backgrounds/polar_backdrop.png');
    this.load.image('grs', 'assets/sprites/great_red_spot.png');
    this.load.image('polar_cyclone', 'assets/sprites/polar_cyclone.png');
    this.load.image('cloud_wisp', 'assets/sprites/cloud_wisp.png');
  }

  public create(): void {
    this.bandSprites = [];
    this.bandLabels = [];
    this.wisps = [];
    this.polarOuter = [];
    this.ripples = [];

    // 1. Equatorial Bands Container
    this.eqContainer = this.add.container(0, 0);

    for (let i = 0; i < BANDS.length; i++) {
      const cfg = BANDS[i];
      const ts = this.add.tileSprite(0, 0, 1280, 140, 'eq_bands');
      ts.setOrigin(0, 0);
      ts.setTint(cfg.tint);
      ts.tilePositionY = Math.round(cfg.vOffset * 1024);
      this.eqContainer.add(ts);
      this.bandSprites.push(ts);
    }

    // Ammonia cloud wisps floating over bands
    for (let i = 0; i < 12; i++) {
      const wisp = this.add.image(
        (i * 173) % 1280,
        ((i % BANDS.length) + 0.5) * 120,
        'cloud_wisp'
      );
      wisp.setAngle(90);
      wisp.setAlpha(0.32);
      wisp.setBlendMode(Phaser.BlendModes.SCREEN);
      this.eqContainer.add(wisp);
      this.wisps.push({
        sprite: wisp,
        bandIdx: i % BANDS.length,
        baseSpeed: 28 + (i % 4) * 14
      });
    }

    // Great Red Spot + Twin wrapped in oval containers so the storm stays horizontally oval while spinning
    this.grsTwin = this.add.image(0, 0, 'grs');
    this.grsTwinWrap = this.add.container(640, 360, [this.grsTwin]);
    this.grsTwinWrap.setVisible(false);
    this.eqContainer.add(this.grsTwinWrap);

    this.grsMain = this.add.image(0, 0, 'grs');
    this.grsMainWrap = this.add.container(640, 360, [this.grsMain]);
    this.eqContainer.add(this.grsMainWrap);

    // Glowing wind vectors & effect rings layer
    this.eqGraphics = this.add.graphics();
    this.eqContainer.add(this.eqGraphics);

    // Subtle band direction labels (only on middle bands 1..4 so they never touch top/bottom HUD)
    for (let i = 0; i < BANDS.length; i++) {
      const cfg = BANDS[i];
      const arrow = cfg.direction > 0 ? '→' : '←';
      const txt = this.add.text(16, 0, `${arrow} ${cfg.name}`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: cfg.direction > 0 ? '#fff3d1' : '#ffd2b3',
        stroke: '#1b0f0a',
        strokeThickness: 3
      });
      txt.setAlpha(0.78);
      this.eqContainer.add(txt);
      this.bandLabels.push(txt);
    }

    // 2. Polar Octagon Container
    this.polarContainer = this.add.container(0, 0);

    this.polarBackdrop = this.add.image(640, 360, 'polar_bg');
    this.polarContainer.add(this.polarBackdrop);

    this.polarGraphics = this.add.graphics();
    this.polarContainer.add(this.polarGraphics);

    this.polarCenter = this.add.image(640, 360, 'polar_cyclone');
    this.polarContainer.add(this.polarCenter);

    for (let i = 0; i < 8; i++) {
      const cyc = this.add.image(640, 360, 'polar_cyclone');
      this.polarContainer.add(cyc);
      this.polarOuter.push(cyc);
    }

    this.polarLabel = this.add.text(640, 120, 'NORTH POLE • 8 CIRCUMPOLAR CYCLONES', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '12px',
      color: '#c9f7ff',
      stroke: '#0a1624',
      strokeThickness: 3
    });
    this.polarLabel.setOrigin(0.5, 0.5);
    this.polarContainer.add(this.polarLabel);

    // Interactive pointer ripples on canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const isPolar = this.sim?.view === 'polar';
      this.ripples.push({
        x: pointer.x,
        y: pointer.y,
        age: 0,
        maxAge: 0.75,
        color: isPolar ? 0x7ef2ff : 0xffd584
      });
    });

    // Layout & resize handling
    this.layout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });
  }

  private layout(w: number, h: number): void {
    this.lastW = Math.max(320, w);
    this.lastH = Math.max(240, h);

    // Equatorial bands fill full viewport height
    const bandH = this.lastH / BANDS.length;
    for (let i = 0; i < this.bandSprites.length; i++) {
      const ts = this.bandSprites[i];
      ts.setPosition(0, i * bandH);
      ts.setSize(this.lastW, Math.ceil(bandH) + 2);
      const scaleY = Math.max(0.45, bandH / 180);
      ts.setTileScale(scaleY, scaleY);

      const lbl = this.bandLabels[i];
      if (lbl) {
        lbl.setPosition(16, i * bandH + 10);
        // Only show middle bands 1..4 so labels never collide with top mission panel or bottom control deck
        lbl.setVisible(i >= 1 && i <= 4 && this.lastW >= 620 && this.lastH >= 440);
      }
    }

    // Polar backdrop covers viewport smoothly
    const coverDim = Math.hypot(this.lastW, this.lastH) * 1.05;
    const polarScale = coverDim / 1024;
    this.polarBackdrop.setPosition(this.lastW * 0.5, this.lastH * 0.5);
    this.polarBackdrop.setScale(polarScale);
    this.polarLabel.setOrigin(0, 0.5);
    this.polarLabel.setPosition(18, this.lastH * 0.46);
    this.polarLabel.setVisible(this.lastW >= 700 && this.lastH >= 460);
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.sim.step(dt);
    this.renderFrame(dt);
  }

  public renderFrame(dt: number): void {
    const snap = this.sim.getSnapshot();
    const isPolar = snap.view === 'polar';
    this.eqContainer.setVisible(!isPolar);
    this.polarContainer.setVisible(isPolar);

    this.flowTime += dt;

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age >= this.ripples[i].maxAge) {
        this.ripples.splice(i, 1);
      }
    }

    if (!isPolar) {
      this.renderEquatorial(dt, snap);
    } else {
      this.renderPolar(dt, snap);
    }
  }

  private renderEquatorial(dt: number, snap: ReturnType<JovianSimulation['getSnapshot']>): void {
    const w = this.lastW;
    const h = this.lastH;
    const bandH = h / BANDS.length;

    // Coriolis controls jet-stream speed and sharpness
    const coriolisFactor = 0.22 + (snap.params.coriolis / 100) * 1.85;
    const altNorm = snap.params.cloudAltitude / 100;

    // Scroll alternating bands
    for (let i = 0; i < this.bandSprites.length; i++) {
      const cfg = BANDS[i];
      const ts = this.bandSprites[i];
      const speed = cfg.direction * cfg.speedMul * coriolisFactor * 52;
      ts.tilePositionX -= speed * dt;

      const blurAlpha = snap.params.coriolis < 32 ? 0.86 : 1.0;
      ts.setAlpha(blurAlpha);
    }

    // Update ammonia cloud wisps
    for (let i = 0; i < this.wisps.length; i++) {
      const wObj = this.wisps[i];
      const cfg = BANDS[wObj.bandIdx];
      const speed = cfg.direction * wObj.baseSpeed * coriolisFactor;
      wObj.sprite.x += speed * dt;
      if (wObj.sprite.x > w + 180) wObj.sprite.x = -180;
      if (wObj.sprite.x < -180) wObj.sprite.x = w + 180;
      wObj.sprite.y = (wObj.bandIdx + 0.5) * bandH + Math.sin(this.flowTime * 1.4 + i) * 6;
      const wScale = (0.35 + altNorm * 0.45) * Math.min(1, w / 900);
      wObj.sprite.setScale(wScale, wScale * 1.5);
      wObj.sprite.setAlpha(0.16 + altNorm * 0.32);
    }

    // Position and animate Great Red Spot cleanly in center-south band
    const grsBaseX = w * 0.5;
    const grsBaseY = h * 0.52;
    const minDim = Math.min(w, h);
    const baseSpriteScale = Math.max(0.28, Math.min(0.6, (minDim * 0.4) / 512));
    const finalScale = baseSpriteScale * snap.grsScale;

    this.grsAngle -= dt * snap.grsSpinRate * 0.95; // Counterclockwise anticyclone

    const splitDist = snap.twinOffset * Math.min(w * 0.16, 135);
    const orbitAngle = this.flowTime * 1.1;

    if (snap.twinOffset > 0.02) {
      this.grsTwinWrap.setVisible(true);
      const dx = Math.cos(orbitAngle) * splitDist;
      const dy = Math.sin(orbitAngle) * splitDist * 0.25;
      this.grsMainWrap.setPosition(grsBaseX - dx, grsBaseY - dy);
      this.grsTwinWrap.setPosition(grsBaseX + dx, grsBaseY + dy);
      this.grsMainWrap.setScale(finalScale * 1.18, finalScale * 0.78);
      this.grsTwinWrap.setScale(finalScale * 1.0, finalScale * 0.68);
      this.grsMain.setRotation(this.grsAngle);
      this.grsTwin.setRotation(this.grsAngle * 1.18 + 1.2);
    } else {
      this.grsTwinWrap.setVisible(false);
      this.grsMainWrap.setPosition(grsBaseX, grsBaseY);
      this.grsMainWrap.setScale(finalScale * 1.24, finalScale * 0.8);
      this.grsMain.setRotation(this.grsAngle);
    }

    // Tint for dormant vs active vs surge
    if (snap.stormState === 'dormant') {
      this.grsMain.setTint(0x9aaec2);
      this.grsMain.setAlpha(0.72);
    } else if (snap.surgeFlash > 0.1) {
      this.grsMain.setTint(0xffcf9e);
      this.grsMain.setAlpha(1);
      this.grsTwin.setTint(0xffcf9e);
    } else {
      this.grsMain.clearTint();
      this.grsMain.setAlpha(1);
      this.grsTwin.clearTint();
    }

    // Draw soft band seam atmospheric mist + glowing wind vectors
    const g = this.eqGraphics;
    g.clear();

    // Soften horizontal band boundaries with layered translucent atmospheric haze
    for (let b = 1; b < BANDS.length; b++) {
      const seamY = b * bandH;
      g.fillStyle(0xf5dfc0, 0.12);
      g.fillRect(0, seamY - 10, w, 20);
      g.fillStyle(0xd99e75, 0.14);
      g.fillRect(0, seamY - 4, w, 8);
    }

    const shearWobble =
      snap.params.coriolis > 72
        ? ((snap.params.coriolis - 72) / 28) * 14
        : snap.params.coriolis < 36
          ? ((36 - snap.params.coriolis) / 36) * 10
          : 2;

    const cols = w < 600 ? 5 : 8;
    const cellW = w / cols;

    for (let b = 0; b < BANDS.length; b++) {
      const cfg = BANDS[b];
      const yMid = (b + 0.5) * bandH;
      const flowSpeed = cfg.direction * cfg.speedMul * coriolisFactor * 78;
      const arrowLen = Math.min(cellW * 0.52, 26 + coriolisFactor * 22);
      const alpha = 0.34 + Math.min(0.45, coriolisFactor * 0.25);

      g.lineStyle(2.2, cfg.vectorColor, alpha);

      for (let c = 0; c <= cols; c++) {
        let xStart = ((c * cellW + this.flowTime * flowSpeed) % (w + cellW) + (w + cellW)) % (w + cellW) - cellW * 0.5;
        const yWave = Math.sin(this.flowTime * 2.4 + c * 1.3 + b) * shearWobble;
        const y = yMid + yWave;
        const xEnd = xStart + cfg.direction * arrowLen;

        // Glow stroke
        g.beginPath();
        g.moveTo(xStart, y);
        g.lineTo(xEnd, y);
        // Arrowhead
        const head = 6;
        g.moveTo(xEnd, y);
        g.lineTo(xEnd - cfg.direction * head, y - head * 0.6);
        g.moveTo(xEnd, y);
        g.lineTo(xEnd - cfg.direction * head, y + head * 0.6);
        g.strokePath();
      }
    }

    // Pressure Rebound compression wave ring
    if (snap.pressureReboundFlash > 0.01) {
      const t = 1 - snap.pressureReboundFlash;
      const rad = (1 - t * 0.72) * Math.min(w, h) * 0.42;
      g.lineStyle(5, 0x7ef2ff, snap.pressureReboundFlash * 0.85);
      g.strokeEllipse(grsBaseX, grsBaseY, rad * 2.3, rad * 1.55);
      g.lineStyle(2, 0xffffff, snap.pressureReboundFlash * 0.6);
      g.strokeEllipse(grsBaseX, grsBaseY, rad * 1.9, rad * 1.25);
    }

    // Thermal Re-ignition expanding golden convective pulse
    if (snap.reignitionFlash > 0.01) {
      const t = 1 - snap.reignitionFlash;
      const rad = (0.15 + t * 0.55) * Math.min(w, h) * 0.55;
      g.lineStyle(6, 0xffb347, snap.reignitionFlash * 0.9);
      g.strokeCircle(grsBaseX, grsBaseY, rad);
      g.lineStyle(3, 0xfff0b3, snap.reignitionFlash * 0.75);
      g.strokeCircle(grsBaseX, grsBaseY, rad * 0.65);
    }

    // Thermal Surge warning ripple
    if (snap.surgeFlash > 0.01) {
      const t = 1 - snap.surgeFlash;
      const rad = (0.2 + t * 0.65) * Math.min(w, h) * 0.55;
      g.lineStyle(4, 0xff5e42, snap.surgeFlash * 0.85);
      g.strokeEllipse(grsBaseX, grsBaseY, rad * 2.4, rad * 1.2);
    }

    // Interactive touch ripples
    for (const r of this.ripples) {
      const p = r.age / r.maxAge;
      g.lineStyle(2, r.color, (1 - p) * 0.7);
      g.strokeCircle(r.x, r.y, 12 + p * 68);
    }
  }

  private renderPolar(dt: number, snap: ReturnType<JovianSimulation['getSnapshot']>): void {
    const w = this.lastW;
    const h = this.lastH;
    const cx = w * 0.5;
    const cy = h * 0.54;
    const minDim = Math.min(w, h);

    // Gentle backdrop rotation
    const spinSpeed = 0.14 + (snap.params.coriolis / 100) * 0.36;
    this.polarAngle += dt * spinSpeed;
    this.polarBackdrop.setRotation(this.polarAngle * 0.35);

    // Central polar cyclone
    const cycloneScale = Math.max(0.13, Math.min(0.25, (minDim * 0.17) / 512));
    this.polarCenter.setPosition(cx, cy);
    this.polarCenter.setScale(cycloneScale * 1.15);
    this.polarCenter.setRotation(this.polarAngle * 2.2);

    // 8 outer cyclones arranged in a geometric octagon
    const baseRadius = Math.min(w, h) * 0.205;
    const drift = snap.polarDrift;
    const pts: Array<{ x: number; y: number }> = [];

    for (let i = 0; i < 8; i++) {
      const baseTheta = (i / 8) * Math.PI * 2 + this.polarAngle * 0.55;
      const angleJitter = Math.sin(this.flowTime * 1.3 + i * 2.1) * drift * 0.32;
      const radJitter = (Math.cos(this.flowTime * 1.1 + i * 1.7) * 0.3 + 0.18) * drift * baseRadius;
      const r = baseRadius + radJitter;
      const theta = baseTheta + angleJitter;
      const x = cx + Math.cos(theta) * r;
      const y = cy + Math.sin(theta) * r;
      pts.push({ x, y });

      const cyc = this.polarOuter[i];
      cyc.setPosition(x, y);
      cyc.setScale(cycloneScale * 0.94);
      cyc.setRotation(this.polarAngle * 2.5 + i * 0.8);
    }

    // Draw glowing geometric octagon + swirling polar wind vectors
    const g = this.polarGraphics;
    g.clear();

    const octColor = drift < 0.25 ? 0x7ef2ff : drift < 0.55 ? 0xffcf70 : 0xff6e6e;
    const octAlpha = Math.max(0.22, 0.72 - drift * 0.35);

    // Connect the 8 outer cyclones in an octagon
    g.lineStyle(2.2, octColor, octAlpha);
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.closePath();
    g.strokePath();

    // Radial lockstep spokes from central cyclone
    g.lineStyle(1.2, octColor, octAlpha * 0.45);
    for (const p of pts) {
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(p.x, p.y);
      g.strokePath();
    }

    // Animated circular wind-vector arcs around the outer octagon ring
    const ringR = baseRadius * 1.36;
    const arcCount = 12;
    g.lineStyle(2.2, 0xb8f8ff, 0.5);
    for (let i = 0; i < arcCount; i++) {
      const a0 = (i / arcCount) * Math.PI * 2 + this.flowTime * (0.4 + spinSpeed);
      const a1 = a0 + 0.26;
      g.beginPath();
      g.arc(cx, cy, ringR, a0, a1, false);
      g.strokePath();
      // Small tangent arrowhead
      const ax = cx + Math.cos(a1) * ringR;
      const ay = cy + Math.sin(a1) * ringR;
      const tx = -Math.sin(a1);
      const ty = Math.cos(a1);
      const nx = Math.cos(a1);
      const ny = Math.sin(a1);
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(ax - tx * 6 + nx * 4, ay - ty * 6 + ny * 4);
      g.moveTo(ax, ay);
      g.lineTo(ax - tx * 6 - nx * 4, ay - ty * 6 - ny * 4);
      g.strokePath();
    }

    // Interactive touch ripples
    for (const r of this.ripples) {
      const p = r.age / r.maxAge;
      g.lineStyle(2, r.color, (1 - p) * 0.7);
      g.strokeCircle(r.x, r.y, 12 + p * 68);
    }
  }
}
