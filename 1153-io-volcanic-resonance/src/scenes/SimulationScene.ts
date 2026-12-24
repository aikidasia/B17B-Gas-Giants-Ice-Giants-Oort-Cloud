import Phaser from 'phaser';
import { SimulationEngine } from '../systems/simulation';
import { SimulationState } from '../types';

interface PlasmaParticle {
  angle: number;
  radialOffset: number;
  speed: number;
  size: number;
  hue: 'cyan' | 'violet' | 'sulfur';
}

export class SimulationScene extends Phaser.Scene {
  private sim!: SimulationEngine;
  private onInteractSurface?: () => void;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private orbitalGfx!: Phaser.GameObjects.Graphics;
  private surfaceGfx!: Phaser.GameObjects.Graphics;
  private jupiterSprite!: Phaser.GameObjects.Image;
  private ioOrbitSprite!: Phaser.GameObjects.Image;
  private europaSprite!: Phaser.GameObjects.Image;
  private ganymedeSprite!: Phaser.GameObjects.Image;
  private probeSprite!: Phaser.GameObjects.Image;
  private ioCloseSprite!: Phaser.GameObjects.Image;

  private labelJupiter!: Phaser.GameObjects.Text;
  private labelIo!: Phaser.GameObjects.Text;
  private labelEuropa!: Phaser.GameObjects.Text;
  private labelGanymede!: Phaser.GameObjects.Text;
  private labelCrustHeader!: Phaser.GameObjects.Text;
  private labelCrustSub!: Phaser.GameObjects.Text;
  private volcanoLabels: Phaser.GameObjects.Text[] = [];

  private plasmaParticles: PlasmaParticle[] = [];
  private hitZoneSurface!: Phaser.GameObjects.Zone;
  private damageFlashAlpha = 0;

  constructor() {
    super({ key: 'SimulationScene' });
  }

  public bindEngine(sim: SimulationEngine, onInteractSurface?: () => void): void {
    this.sim = sim;
    this.onInteractSurface = onInteractSurface;
  }

  public preload(): void {
    this.load.image('space_bg', 'assets/backgrounds/space_bg.png');
    this.load.image('jupiter', 'assets/sprites/jupiter.png');
    this.load.image('io', 'assets/sprites/io.png');
    this.load.image('europa', 'assets/sprites/europa.png');
    this.load.image('ganymede', 'assets/sprites/ganymede.png');
    this.load.image('probe', 'assets/sprites/probe.png');
  }

  public create(): void {
    this.bgImage = this.add.image(0, 0, 'space_bg').setOrigin(0.5);
    this.orbitalGfx = this.add.graphics();
    this.surfaceGfx = this.add.graphics();

    this.jupiterSprite = this.add.image(0, 0, 'jupiter').setDepth(4);
    this.ioOrbitSprite = this.add.image(0, 0, 'io').setDepth(6);
    this.europaSprite = this.add.image(0, 0, 'europa').setDepth(6);
    this.ganymedeSprite = this.add.image(0, 0, 'ganymede').setDepth(6);
    this.probeSprite = this.add.image(0, 0, 'probe').setDepth(7);

    this.ioCloseSprite = this.add.image(0, 0, 'io').setDepth(5).setVisible(false);

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#fae588',
      stroke: '#0d0b14',
      strokeThickness: 4,
    };

    this.labelJupiter = this.add.text(0, 0, 'JUPITER', { ...labelStyle, color: '#ffcaa0' }).setOrigin(0.5).setDepth(9);
    this.labelIo = this.add.text(0, 0, 'IO (4:1)', { ...labelStyle, color: '#f4d03f' }).setOrigin(0.5).setDepth(9);
    this.labelEuropa = this.add.text(0, 0, 'EUROPA (2:1)', { ...labelStyle, color: '#a5e8ff' }).setOrigin(0.5).setDepth(9);
    this.labelGanymede = this.add.text(0, 0, 'GANYMEDE (1:1)', { ...labelStyle, color: '#d7cfc2' }).setOrigin(0.5).setDepth(9);

    this.labelCrustHeader = this.add
      .text(0, 0, 'IO TIDAL FLEXING & SULFUR PLUMES', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f4d03f',
        stroke: '#0d0b14',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(9)
      .setVisible(false);

    this.labelCrustSub = this.add
      .text(0, 0, 'Solid Rock Crust Flexing Over Magma Ocean', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#b8e8ff',
        stroke: '#0d0b14',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(9)
      .setVisible(false);

    this.volcanoLabels = [];
    for (let i = 0; i < 5; i++) {
      const vt = this.add
        .text(0, 0, '', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#ffdf85',
          stroke: '#0d0b14',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(10)
        .setVisible(false);
      this.volcanoLabels.push(vt);
    }

    // Plasma torus ion particles
    this.plasmaParticles = [];
    for (let i = 0; i < 68; i++) {
      const r = Math.random();
      this.plasmaParticles.push({
        angle: Math.random() * Math.PI * 2,
        radialOffset: (Math.random() - 0.5) * 26,
        speed: 0.35 + Math.random() * 0.55,
        size: 1.5 + Math.random() * 2.5,
        hue: r < 0.55 ? 'cyan' : r < 0.85 ? 'violet' : 'sulfur',
      });
    }

    // Interactive click/tap zone on Io close-up to stabilize fissures or evacuate plumes directly!
    this.hitZoneSurface = this.add.zone(0, 0, 260, 260).setInteractive({ useHandCursor: true }).setDepth(12);
    this.hitZoneSurface.on('pointerdown', () => {
      if (!this.sim) return;
      const h = this.sim.state.activeHazard;
      if (h?.type === 'crustal_fissure') {
        this.sim.ventCrustalFissure();
        this.onInteractSurface?.();
      } else if (h?.type === 'plume_surge') {
        this.sim.triggerPlumeEvacuation();
        this.onInteractSurface?.();
      }
    });

    if (this.sim) {
      this.sim.on('hazardFailed', this.handleDamageFlash, this);
    }

    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', this.handleShutdown, this);
  }

  private handleDamageFlash(): void {
    this.damageFlashAlpha = 0.55;
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private handleShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
    if (this.sim) {
      this.sim.off('hazardFailed', this.handleDamageFlash, this);
    }
  }

  private layout(w: number, h: number): void {
    if (!this.bgImage) return;
    this.bgImage.setPosition(w / 2, h / 2);
    const scaleX = w / this.bgImage.width;
    const scaleY = h / this.bgImage.height;
    this.bgImage.setScale(Math.max(scaleX, scaleY));
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.sim.step(dt);

    if (this.damageFlashAlpha > 0) {
      this.damageFlashAlpha = Math.max(0, this.damageFlashAlpha - dt * 1.4);
    }

    for (const p of this.plasmaParticles) {
      p.angle = (p.angle + p.speed * dt * (0.4 + this.sim.state.timeScale * 0.6)) % (Math.PI * 2);
    }

    this.renderWorld(this.sim.state);
  }

  private renderWorld(state: SimulationState): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.orbitalGfx.clear();
    this.surfaceGfx.clear();

    // Reserve safe vertical margins for top HUD and bottom control deck
    const topPad = w < 600 ? 102 : 76;
    const bottomPad = w < 600 ? 118 : 106;
    const availH = Math.max(180, h - topPad - bottomPad);
    const centerY = topPad + availH * 0.5;

    const showOrbital = state.viewMode === 'orbital' || state.viewMode === 'split';
    const showSurface = state.viewMode === 'surface' || state.viewMode === 'split';

    // Toggle sprite visibility
    this.jupiterSprite.setVisible(showOrbital);
    this.ioOrbitSprite.setVisible(showOrbital);
    this.europaSprite.setVisible(showOrbital);
    this.ganymedeSprite.setVisible(showOrbital);
    this.probeSprite.setVisible(showOrbital);
    this.labelJupiter.setVisible(showOrbital);
    this.labelIo.setVisible(showOrbital);
    this.labelEuropa.setVisible(showOrbital);
    this.labelGanymede.setVisible(showOrbital);

    this.ioCloseSprite.setVisible(showSurface);
    this.labelCrustHeader.setVisible(showSurface);
    this.labelCrustSub.setVisible(showSurface);
    this.hitZoneSurface.setVisible(showSurface);
    for (const vt of this.volcanoLabels) vt.setVisible(showSurface);

    if (showOrbital) {
      const cx = state.viewMode === 'split' && w >= 720 ? w * 0.28 : w * 0.5;
      const cy = state.viewMode === 'split' && w < 720 ? topPad + availH * 0.28 : centerY;
      const boxW = state.viewMode === 'split' && w >= 720 ? w * 0.52 : w * 0.94;
      const boxH = state.viewMode === 'split' && w < 720 ? availH * 0.52 : availH * 0.96;
      this.drawOrbitalSystem(state, cx, cy, Math.min(boxW, boxH));
    }

    if (showSurface) {
      const cx = state.viewMode === 'split' && w >= 720 ? w * 0.74 : w * 0.5;
      const cy = state.viewMode === 'split' && w < 720 ? topPad + availH * 0.73 : centerY;
      const boxW = state.viewMode === 'split' && w >= 720 ? w * 0.46 : w * 0.92;
      const boxH = state.viewMode === 'split' && w < 720 ? availH * 0.48 : availH * 0.94;
      this.drawSurfaceAndCrust(state, cx, cy, Math.min(boxW, boxH));
    }

    // Subtle divider in split mode
    if (state.viewMode === 'split') {
      this.surfaceGfx.lineStyle(1.5, 0xf4d03f, 0.28);
      if (w >= 720) {
        this.surfaceGfx.lineBetween(w * 0.52, topPad + 10, w * 0.52, h - bottomPad - 10);
      } else {
        this.surfaceGfx.lineBetween(20, topPad + availH * 0.52, w - 20, topPad + availH * 0.52);
      }
    }

    // Screen-edge red damage flash if a hazard hit the probe
    if (this.damageFlashAlpha > 0) {
      this.surfaceGfx.fillStyle(0xff3b4e, this.damageFlashAlpha * 0.45);
      this.surfaceGfx.fillRect(0, 0, w, h);
    }
  }

  private drawOrbitalSystem(state: SimulationState, cx: number, cy: number, maxDim: number): void {
    const g = this.orbitalGfx;
    const maxR = Math.max(95, maxDim * 0.46);

    const ioA = maxR * 0.44;
    // Visually exaggerate eccentricity so tuning 0..0.012 clearly stretches Io's orbit!
    const visEcc = Math.min(0.42, state.eccentricity * 30);
    const ioB = ioA * Math.sqrt(1 - visEcc * visEcc);
    const ioFocusOffset = ioA * visEcc;

    const europaR = maxR * 0.71;
    const ganymedeR = maxR * 0.96;

    // 1. Io Plasma Torus (glowing ionized sulfur-oxygen donut ring!)
    const torusAlpha = 0.08 + state.plasmaTorusIntensity * 0.24;
    g.lineStyle(Math.max(10, maxR * 0.12), 0x4ce0ff, torusAlpha * 0.55);
    g.strokeEllipse(cx - ioFocusOffset, cy, ioA * 2, ioB * 2);
    g.lineStyle(Math.max(5, maxR * 0.055), 0xa86bff, torusAlpha * 0.7);
    g.strokeEllipse(cx - ioFocusOffset, cy, ioA * 2, ioB * 2);

    // Ionized plasma particles swirling around Io's orbital torus
    for (const p of this.plasmaParticles) {
      const px = cx - ioFocusOffset + Math.cos(p.angle) * (ioA + p.radialOffset * 0.5);
      const py = cy + Math.sin(p.angle) * (ioB + p.radialOffset * 0.5);
      const color = p.hue === 'cyan' ? 0x4ce0ff : p.hue === 'violet' ? 0xc084fc : 0xf4d03f;
      g.fillStyle(color, 0.22 + state.plasmaTorusIntensity * 0.58);
      g.fillCircle(px, py, p.size);
    }

    // 2. Orbit tracks
    g.lineStyle(1.5, 0xf4d03f, state.inOptimalZone ? 0.65 : 0.35);
    g.strokeEllipse(cx - ioFocusOffset, cy, ioA * 2, ioB * 2);

    g.lineStyle(1.2, 0x8be2ff, 0.28);
    g.strokeCircle(cx, cy, europaR);

    g.lineStyle(1.2, 0xcbc2b4, 0.24);
    g.strokeCircle(cx, cy, ganymedeR);

    // 3. Positions of Io, Europa, Ganymede
    const ioX = cx - ioFocusOffset + Math.cos(state.ioAngle) * ioA;
    const ioY = cy + Math.sin(state.ioAngle) * ioB;
    const europaX = cx + Math.cos(state.europaAngle) * europaR;
    const europaY = cy + Math.sin(state.europaAngle) * europaR;
    const ganyX = cx + Math.cos(state.ganymedeAngle) * ganymedeR;
    const ganyY = cy + Math.sin(state.ganymedeAngle) * ganymedeR;

    // 4. Conjunction Resonance Tug Beams (1:2:4 Laplace pulls!)
    if (state.conjunctionStrength > 0.12) {
      const beamAlpha = Math.min(0.85, state.conjunctionStrength * 0.9);
      g.lineStyle(2.5, 0xf4d03f, beamAlpha);
      g.lineBetween(ioX, ioY, europaX, europaY);
      g.lineStyle(2, 0xff944d, beamAlpha * 0.75);
      g.lineBetween(europaX, europaY, ganyX, ganyY);
    }

    // 5. Electric Io Flux Tube connecting Io to Jupiter's glowing aurora!
    const ctrlX = (cx + ioX) * 0.5 - (ioY - cy) * 0.28;
    const ctrlY = (cy + ioY) * 0.5 + (ioX - cx) * 0.28;
    const curve = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(ioX, ioY),
      new Phaser.Math.Vector2(ctrlX, ctrlY),
      new Phaser.Math.Vector2(cx, cy)
    );
    const pts = curve.getPoints(16);
    g.lineStyle(2.5, 0x4ce0ff, 0.28 + state.auroraIntensity * 0.55);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
    g.strokePath();

    // 6. Jupiter + Polar Auroras
    const jupSize = Math.max(54, maxR * 0.42);
    this.jupiterSprite.setPosition(cx, cy).setDisplaySize(jupSize, jupSize);
    this.jupiterSprite.rotation += 0.0025;

    // Glowing Jovian Polar Aurora Oval (brightens with Plasma Torus!)
    const auroraR = jupSize * 0.34;
    const pulse = 0.85 + 0.15 * Math.sin(state.simTimeDays * 14);
    g.lineStyle(4, 0x4ce0ff, (0.25 + state.auroraIntensity * 0.65) * pulse);
    g.strokeEllipse(cx, cy, auroraR * 1.45, auroraR * 1.15);
    g.lineStyle(2, 0xd896ff, (0.2 + state.auroraIntensity * 0.55) * pulse);
    g.strokeEllipse(cx, cy, auroraR * 1.18, auroraR * 0.92);

    // Radiation Surge warning ring around Jupiter
    if (state.activeHazard?.type === 'radiation_surge') {
      const surgePulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.012);
      g.lineStyle(3, 0xff4757, 0.35 + surgePulse * 0.45);
      g.strokeCircle(cx, cy, ioA * (0.85 + surgePulse * 0.2));
    }

    // 7. Moons (scaled proportionally & clearly readable)
    const ioSize = Math.max(24, maxR * 0.16);
    const eurSize = Math.max(20, maxR * 0.13);
    const ganySize = Math.max(26, maxR * 0.17);

    // Subtle tidal elongation on Io pointing toward Jupiter!
    const angleToJup = Math.atan2(cy - ioY, cx - ioX);
    const flexStretch = 1 + (state.tidalFlexMeters / 100) * 0.14;
    this.ioOrbitSprite
      .setPosition(ioX, ioY)
      .setDisplaySize(ioSize * flexStretch, ioSize / Math.sqrt(flexStretch))
      .setRotation(angleToJup);

    // Mini volcanic umbrella plumes shooting off Io in Orbital View
    const plumeScale = (state.maxPlumeKm / 300) * (ioSize * 0.72);
    for (let i = 0; i < 3; i++) {
      const pAng = angleToJup + i * 2.1 + 0.4;
      const sx = ioX + Math.cos(pAng) * (ioSize * 0.48);
      const sy = ioY + Math.sin(pAng) * (ioSize * 0.48);
      const tx = ioX + Math.cos(pAng) * (ioSize * 0.48 + plumeScale);
      const ty = ioY + Math.sin(pAng) * (ioSize * 0.48 + plumeScale);
      g.lineStyle(2, 0xff944d, 0.75);
      g.lineBetween(sx, sy, tx, ty);
      g.fillStyle(0xf4d03f, 0.5);
      g.fillCircle(tx, ty, Math.max(2.5, plumeScale * 0.25));
    }

    this.europaSprite.setPosition(europaX, europaY).setDisplaySize(eurSize, eurSize);
    this.ganymedeSprite.setPosition(ganyX, ganyY).setDisplaySize(ganySize, ganySize);

    // 8. Geophysicist Research Probe orbiting near Io
    const probeDist = ioSize * 0.95 + 14;
    const probeX = ioX + Math.cos(state.probeAngle) * probeDist;
    const probeY = ioY + Math.sin(state.probeAngle) * probeDist;
    const probeSize = Math.max(22, maxR * 0.13);
    this.probeSprite
      .setPosition(probeX, probeY)
      .setDisplaySize(probeSize, probeSize)
      .setRotation(state.probeAngle + Math.PI * 0.5);

    // Shield bubble around Probe
    const shieldAlpha = state.shieldBoosted ? 0.8 : 0.25;
    g.lineStyle(state.shieldBoosted ? 3 : 1.5, 0x4ce0ff, shieldAlpha);
    g.strokeCircle(probeX, probeY, probeSize * 0.72);
    if (state.shieldBoosted) {
      g.fillStyle(0x4ce0ff, 0.18);
      g.fillCircle(probeX, probeY, probeSize * 0.72);
    }

    // 9. Crisp planet labels
    this.labelJupiter.setPosition(cx, cy + jupSize * 0.56 + 9);
    this.labelIo.setPosition(ioX, ioY + ioSize * 0.55 + 11);
    this.labelEuropa.setPosition(europaX, europaY + eurSize * 0.55 + 10);
    this.labelGanymede.setPosition(ganyX, ganyY + ganySize * 0.55 + 10);
  }

  private drawSurfaceAndCrust(state: SimulationState, cx: number, cy: number, maxDim: number): void {
    const g = this.surfaceGfx;
    const ioDiameter = Math.max(115, Math.min(226, maxDim * 0.48));
    const ioRadius = ioDiameter * 0.5;
    const ioCenterY = cy - maxDim * 0.08;

    this.labelCrustHeader.setPosition(cx, ioCenterY - ioRadius - 34);

    // Exaggerated tidal bulge flexing horizontally in sync with Io's orbit!
    const bulgePhase = Math.cos(state.ioAngle);
    const bulgeFactor = 1 + (state.tidalFlexMeters / 100) * 0.085 * bulgePhase;
    this.ioCloseSprite
      .setPosition(cx, ioCenterY)
      .setDisplaySize(ioDiameter * bulgeFactor, ioDiameter / bulgeFactor);

    this.hitZoneSurface.setPosition(cx, ioCenterY).setSize(ioDiameter * 1.25, ioDiameter * 1.25);

    // Draw Jupiter's Tidal Pull Vector arrows on left & right of Io
    const arrowLen = 18 + (state.tidalFlexMeters / 100) * 26;
    g.lineStyle(2.5, 0xf4d03f, 0.65);
    g.lineBetween(cx - ioRadius - 12, ioCenterY, cx - ioRadius - 12 - arrowLen, ioCenterY);
    g.lineBetween(cx + ioRadius + 12, ioCenterY, cx + ioRadius + 12 + arrowLen, ioCenterY);

    // Active Sulfur Volcanoes & Umbrella-Shaped Plumes (shooting up to 300+ km!)
    for (let i = 0; i < state.volcanoes.length; i++) {
      const v = state.volcanoes[i];
      const vx = cx + Math.cos(v.angleRad) * (ioRadius * v.radiusFrac);
      const vy = ioCenterY + Math.sin(v.angleRad) * (ioRadius * v.radiusFrac);

      // Glowing lava caldera
      const calderaColor = v.surging ? 0xff3b4e : 0xff6b2b;
      g.fillStyle(calderaColor, 0.92);
      g.fillCircle(vx, vy, v.surging ? 7.5 : 5);
      g.fillStyle(0xf4d03f, 0.95);
      g.fillCircle(vx, vy, v.surging ? 3.5 : 2.2);

      // Umbrella-shaped volcanic plume rising radially outward!
      const plumeLen = Math.max(16, (v.plumeHeightKm / 300) * (ioRadius * 0.68));
      const nx = Math.cos(v.angleRad);
      const ny = Math.sin(v.angleRad);
      const tipX = vx + nx * plumeLen;
      const tipY = vy + ny * plumeLen;

      // Rising sulfur gas column
      g.lineStyle(v.surging ? 5 : 3, v.surging ? 0xff4757 : 0xff944d, 0.85);
      g.lineBetween(vx, vy, tipX, tipY);

      // Umbrella canopy arc (iconic Io umbrella plume!)
      const canopyR = plumeLen * 0.45;
      const arcStart = v.angleRad - Math.PI * 0.55;
      const arcEnd = v.angleRad + Math.PI * 0.55;
      g.lineStyle(v.surging ? 4.5 : 3, v.surging ? 0xffb347 : 0xfae588, 0.78);
      g.beginPath();
      g.arc(tipX - nx * canopyR * 0.35, tipY - ny * canopyR * 0.35, canopyR, arcStart, arcEnd, false);
      g.strokePath();

      // Volcano label
      const lbl = this.volcanoLabels[i];
      if (lbl) {
        lbl.setText(`${v.name} (${v.plumeHeightKm}km)`);
        lbl.setColor(v.surging ? '#ff6b6b' : '#fae588');
        lbl.setPosition(tipX + nx * 16, tipY + ny * 14);
      }
    }

    // Crustal Fissure glowing crack across Io if active
    if (state.activeHazard?.type === 'crustal_fissure') {
      const pulse = 0.55 + 0.45 * Math.sin(Date.now() * 0.015);
      const ang = state.activeHazard.fissureAngleRad ?? 0.3;
      const x1 = cx - Math.cos(ang) * ioRadius * 0.65;
      const y1 = ioCenterY - Math.sin(ang) * ioRadius * 0.65;
      const x2 = cx + Math.cos(ang) * ioRadius * 0.65;
      const y2 = ioCenterY + Math.sin(ang) * ioRadius * 0.65;
      g.lineStyle(7, 0xff3b4e, 0.5 + pulse * 0.5);
      g.lineBetween(x1, y1, x2, y2);
      g.lineStyle(2.5, 0xfff3a1, 0.95);
      g.lineBetween(x1, y1, x2, y2);
    }

    // --- Live Crustal Cross-Section Monitor (Solid Rock Crust Flexing ±100m over Magma Ocean) ---
    const graphW = Math.min(340, maxDim * 0.88);
    const graphH = 62;
    const gx = cx - graphW * 0.5;
    const gy = ioCenterY + ioRadius + 26;

    // Obsidian container
    g.fillStyle(0x130f1e, 0.88);
    g.fillRoundedRect(gx, gy, graphW, graphH, 10);
    g.lineStyle(1.5, 0xf4d03f, 0.4);
    g.strokeRoundedRect(gx, gy, graphW, graphH, 10);

    // Churning magma ocean below
    const magmaY = gy + graphH * 0.58;
    g.fillStyle(0xff5a1f, 0.55 + (state.magmaPressure / 100) * 0.35);
    g.fillRoundedRect(gx + 3, magmaY, graphW - 6, graphH - (magmaY - gy) - 3, 6);

    // Flexing solid silicate rock crust wave
    const ampPx = Math.min(18, (state.tidalFlexMeters / 100) * 16);
    const phase = state.simTimeDays * 10;
    g.lineStyle(5, 0x3b3348, 0.95);
    g.beginPath();
    for (let px = 0; px <= graphW - 12; px += 6) {
      const t = px / (graphW - 12);
      const yOff = Math.sin(t * Math.PI * 2 + phase) * ampPx;
      const drawX = gx + 6 + px;
      const drawY = magmaY - 4 + yOff;
      if (px === 0) g.moveTo(drawX, drawY);
      else g.lineTo(drawX, drawY);
    }
    g.strokePath();

    // Sulfur crust highlight line
    g.lineStyle(2, 0xf4d03f, 0.95);
    g.beginPath();
    for (let px = 0; px <= graphW - 12; px += 6) {
      const t = px / (graphW - 12);
      const yOff = Math.sin(t * Math.PI * 2 + phase) * ampPx;
      const drawX = gx + 6 + px;
      const drawY = magmaY - 7 + yOff;
      if (px === 0) g.moveTo(drawX, drawY);
      else g.lineTo(drawX, drawY);
    }
    g.strokePath();

    this.labelCrustSub
      .setText(`CRUST FLEX: ±${state.tidalFlexMeters.toFixed(0)}m  •  MAGMA: ${state.magmaPressure}%`)
      .setPosition(cx, gy + 12);
  }
}
