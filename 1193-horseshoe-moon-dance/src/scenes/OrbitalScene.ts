import Phaser from 'phaser';
import { OrbitalSimulation } from '../orbitalSim';
import type { MoonId } from '../types';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class OrbitalScene extends Phaser.Scene {
  private sim!: OrbitalSimulation;
  private onUserInteraction?: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private saturnSprite!: Phaser.GameObjects.Image;
  private janusSprite!: Phaser.GameObjects.Image;
  private epimetheusSprite!: Phaser.GameObjects.Image;
  private asteroidSprite!: Phaser.GameObjects.Image;

  private janusLabel!: Phaser.GameObjects.Text;
  private epimetheusLabel!: Phaser.GameObjects.Text;
  private asteroidLabel!: Phaser.GameObjects.Text;

  private centerX = 640;
  private centerY = 360;
  private orbitRadiusPx = 220;

  private draggingMoon: MoonId | null = null;
  private dragCurrentX = 0;
  private dragCurrentY = 0;

  private particles: SparkParticle[] = [];
  private pulseClock = 0;
  private gamepadCooldown = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private swapListener?: () => void;
  private impactListener?: (targetMoon: MoonId) => void;
  private nudgeListener?: (moonId: MoonId, _cost: number, isStabilize: boolean) => void;

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  public bindSimulation(sim: OrbitalSimulation, onUserInteraction?: () => void): void {
    this.sim = sim;
    this.onUserInteraction = onUserInteraction;
  }

  public preload(): void {
    this.load.image('space_bg', 'assets/backgrounds/space_bg.png');
    this.load.image('saturn', 'assets/sprites/saturn.png');
    this.load.image('janus', 'assets/sprites/janus.png');
    this.load.image('epimetheus', 'assets/sprites/epimetheus.png');
    this.load.image('asteroid', 'assets/sprites/asteroid.png');
  }

  public create(): void {
    this.particles = [];
    this.draggingMoon = null;
    this.pulseClock = 0;

    this.bgImage = this.add.image(0, 0, 'space_bg').setOrigin(0.5);
    this.trackGfx = this.add.graphics();

    this.saturnSprite = this.add.image(0, 0, 'saturn').setOrigin(0.5);
    this.janusSprite = this.add.image(0, 0, 'janus').setOrigin(0.5);
    this.epimetheusSprite = this.add.image(0, 0, 'epimetheus').setOrigin(0.5);
    this.asteroidSprite = this.add.image(0, 0, 'asteroid').setOrigin(0.5).setVisible(false);

    this.fxGfx = this.add.graphics();

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#edf6ff',
      stroke: '#040a18',
      strokeThickness: 4,
    };

    this.janusLabel = this.add.text(0, 0, 'JANUS', { ...labelStyle, color: '#79f2ff' }).setOrigin(0.5, 0);
    this.epimetheusLabel = this.add.text(0, 0, 'EPIMETHEUS', { ...labelStyle, color: '#ffd984' }).setOrigin(0.5, 0);
    this.asteroidLabel = this.add
      .text(0, 0, '', { ...labelStyle, color: '#ff8a7a', fontSize: '13px' })
      .setOrigin(0.5, 1)
      .setVisible(false);

    this.updateLayout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Direct pointer tap & drag-to-nudge on canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.onUserInteraction?.();
      if (!this.sim || this.sim.screen !== 'playing' || this.sim.pausedForModal) return;

      const hitMoon = this.findMoonAt(pointer.x, pointer.y);
      if (hitMoon) {
        this.sim.selectMoon(hitMoon);
        this.draggingMoon = hitMoon;
        this.dragCurrentX = pointer.x;
        this.dragCurrentY = pointer.y;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.draggingMoon && pointer.isDown) {
        this.dragCurrentX = pointer.x;
        this.dragCurrentY = pointer.y;
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingMoon) return;
      const moonId = this.draggingMoon;
      this.draggingMoon = null;

      const moonPos = this.moonToScreen(moonId);
      const dx = pointer.x - moonPos.x;
      const dy = pointer.y - moonPos.y;
      const dist = Math.hypot(dx, dy);

      // Apply vector nudge if player dragged at least 18px
      if (dist >= 18) {
        const normDx = dx / this.orbitRadiusPx;
        const normDy = dy / this.orbitRadiusPx;
        this.sim.applyVectorNudge(moonId, normDx, normDy);
      }
    });

    // Simulation VFX event hooks
    if (this.sim) {
      this.swapListener = () => {
        const jPos = this.moonToScreen('janus');
        const ePos = this.moonToScreen('epimetheus');
        const midX = (jPos.x + ePos.x) * 0.5;
        const midY = (jPos.y + ePos.y) * 0.5;
        this.spawnBurst(midX, midY, 0x5ef2b6, 22);
        this.spawnBurst(jPos.x, jPos.y, 0x5ce8ff, 12);
        this.spawnBurst(ePos.x, ePos.y, 0xffca63, 12);
      };
      this.impactListener = (targetMoon: MoonId) => {
        const pos = this.moonToScreen(targetMoon);
        this.spawnBurst(pos.x, pos.y, 0xff6b57, 24);
        this.cameras.main.shake(180, 0.005);
      };
      this.nudgeListener = (moonId: MoonId, _cost: number, isStabilize: boolean) => {
        const pos = this.moonToScreen(moonId);
        this.spawnBurst(pos.x, pos.y, isStabilize ? 0x5ef2b6 : 0x5ce8ff, 16);
      };

      this.sim.on('swap', this.swapListener);
      this.sim.on('asteroidImpact', this.impactListener);
      this.sim.on('nudge', this.nudgeListener);
    }

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.sim) {
        if (this.swapListener) this.sim.off('swap', this.swapListener);
        if (this.impactListener) this.sim.off('asteroidImpact', this.impactListener);
        if (this.nudgeListener) this.sim.off('nudge', this.nudgeListener);
      }
    });
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(delta / 1000, 0.08);
    this.pulseClock += dt;

    this.sim.step(dt);
    this.pollGamepad(dt);
    this.updateParticles(dt);
    this.renderOrbitalWorld();
  }

  public updateLayout(width: number, height: number): void {
    this.centerX = width * 0.5;
    // Slight upward offset on narrow portrait phones to leave room for bottom dock
    const isPortrait = height > width * 1.1;
    this.centerY = isPortrait ? height * 0.45 : height * 0.5;

    // Fit full horseshoe outer radius (~1.38 * R0) inside safe viewport area
    const topReserve = height < 460 ? 52 : 82;
    const bottomReserve = isPortrait ? 185 : height < 460 ? 64 : 112;
    const usableH = Math.max(180, height - topReserve - bottomReserve);
    const usableW = Math.max(220, width - 48);
    const minDim = Math.min(usableW, usableH);
    this.orbitRadiusPx = Math.max(85, Math.min(275, minDim * 0.365));

    // Cover background seamlessly
    if (this.bgImage) {
      this.bgImage.setPosition(width * 0.5, height * 0.5);
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Scale Saturn and moons proportionally to orbitRadiusPx
    if (this.saturnSprite) {
      this.saturnSprite.setPosition(this.centerX, this.centerY);
      const saturnTargetPx = this.orbitRadiusPx * 0.88;
      this.saturnSprite.setScale(saturnTargetPx / 512);
    }

    const moonBasePx = Math.max(24, Math.min(44, this.orbitRadiusPx * 0.175));
    if (this.janusSprite) {
      this.janusSprite.setScale((moonBasePx * 1.06) / 256);
    }
    if (this.epimetheusSprite) {
      this.epimetheusSprite.setScale((moonBasePx * 0.9) / 256);
    }
    if (this.asteroidSprite) {
      this.asteroidSprite.setScale((moonBasePx * 0.88) / 256);
    }
  }

  private moonToScreen(moonId: MoonId): { x: number; y: number } {
    const m = this.sim.getMoon(moonId);
    const rPx = (1.0 + m.dr) * this.orbitRadiusPx;
    return {
      x: this.centerX + Math.cos(m.theta) * rPx,
      y: this.centerY + Math.sin(m.theta) * rPx,
    };
  }

  private findMoonAt(px: number, py: number): MoonId | null {
    const hitRadius = Math.max(36, this.orbitRadiusPx * 0.19);
    const jPos = this.moonToScreen('janus');
    const ePos = this.moonToScreen('epimetheus');
    const dJ = Math.hypot(px - jPos.x, py - jPos.y);
    const dE = Math.hypot(px - ePos.x, py - ePos.y);
    if (dJ <= hitRadius && dJ <= dE) return 'janus';
    if (dE <= hitRadius) return 'epimetheus';
    return null;
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    if (this.sim.screen !== 'playing' || this.sim.pausedForModal) return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    // A button (0): Stabilize selected moon; B button (1): switch moon; D-pad up/down: outward/inward
    if (pad.buttons[0]?.pressed) {
      this.sim.applyStabilizeNudge(this.sim.selectedMoon);
      this.gamepadCooldown = 0.35;
    } else if (pad.buttons[1]?.pressed) {
      this.sim.selectMoon(this.sim.selectedMoon === 'janus' ? 'epimetheus' : 'janus');
      this.gamepadCooldown = 0.3;
    } else if (pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.6) {
      this.sim.applyDirectionalNudge(this.sim.selectedMoon, 0.07);
      this.gamepadCooldown = 0.3;
    } else if (pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.6) {
      this.sim.applyDirectionalNudge(this.sim.selectedMoon, -0.07);
      this.gamepadCooldown = 0.3;
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const spd = 35 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        color,
        size: 2.2 + Math.random() * 2.5,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  private renderOrbitalWorld(): void {
    const g = this.trackGfx;
    const fx = this.fxGfx;
    g.clear();
    fx.clear();

    const cx = this.centerX;
    const cy = this.centerY;
    const R0 = this.orbitRadiusPx;
    const { fJ, fE } = this.sim.getMassFractions();
    const sep = OrbitalSimulation.NOMINAL_SEP;

    // 1. Safe co-orbital corridor & mean reference orbit
    const safeInner = (1 - OrbitalSimulation.MAX_SAFE_OFFSET) * R0;
    const safeOuter = (1 + OrbitalSimulation.MAX_SAFE_OFFSET) * R0;
    g.lineStyle(1, 0x3b6399, 0.22);
    g.strokeCircle(cx, cy, safeInner);
    g.strokeCircle(cx, cy, safeOuter);

    // Subtle degree ticks around reference orbit
    g.lineStyle(1.2, 0x73b6ff, 0.22);
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      const rA = R0 - 4;
      const rB = R0 + 4;
      g.beginPath();
      g.moveTo(cx + Math.cos(ang) * rA, cy + Math.sin(ang) * rA);
      g.lineTo(cx + Math.cos(ang) * rB, cy + Math.sin(ang) * rB);
      g.strokePath();
    }

    // Dashed shared reference orbit circle (R0)
    this.drawDashedCircle(g, cx, cy, R0, 0x79b8ff, 0.34, 48);

    // 2. Glowing Horseshoe Guide Tracks (dynamically scaled by mass ratio!)
    const jInnerR = (1 - fJ * sep) * R0;
    const jOuterR = (1 + fJ * sep) * R0;
    const eInnerR = (1 - fE * sep) * R0;
    const eOuterR = (1 + fE * sep) * R0;

    // Draw translucent horseshoe ribbon guide for Epimetheus (gold) and Janus (cyan)
    this.drawHorseshoeGuide(g, cx, cy, eInnerR, eOuterR, 0xffca63, 0.22, 0.38);
    this.drawHorseshoeGuide(g, cx, cy, jInnerR, jOuterR, 0x5ce8ff, 0.26, 0.38);

    // 3. Live Luminous Moon Trails
    this.drawMoonTrail(g, this.sim.epimetheus.trail, 0xffca63);
    this.drawMoonTrail(g, this.sim.janus.trail, 0x5ce8ff);

    // 4. Update Saturn gentle rotation
    this.saturnSprite.rotation += 0.0012;

    // 5. Position Moons & draw selection / off-track rings
    const jPos = this.moonToScreen('janus');
    const ePos = this.moonToScreen('epimetheus');
    this.janusSprite.setPosition(jPos.x, jPos.y);
    this.janusSprite.rotation = this.sim.janus.theta + 0.5;
    this.epimetheusSprite.setPosition(ePos.x, ePos.y);
    this.epimetheusSprite.rotation = this.sim.epimetheus.theta + 1.2;

    this.drawMoonDecorations(fx, 'janus', jPos.x, jPos.y, 0x5ce8ff);
    this.drawMoonDecorations(fx, 'epimetheus', ePos.x, ePos.y, 0xffca63);

    // Update floating labels
    const labelOffset = Math.max(20, R0 * 0.125);
    this.janusLabel.setPosition(jPos.x, jPos.y + labelOffset);
    this.epimetheusLabel.setPosition(ePos.x, ePos.y + labelOffset);

    // 6. Gravitational Exchange Beam when moons are near conjunction or swapping!
    const distPx = Math.hypot(ePos.x - jPos.x, ePos.y - jPos.y);
    const swapRangePx = R0 * 0.72;
    if (distPx < swapRangePx || this.sim.swapFlashTimer > 0) {
      const proximity = Math.max(0, 1 - distPx / swapRangePx);
      const beamAlpha = Math.min(0.9, Math.max(proximity * 0.75, this.sim.swapFlashTimer * 0.45));
      fx.lineStyle(6, 0x5ef2b6, beamAlpha * 0.3);
      fx.beginPath();
      fx.moveTo(jPos.x, jPos.y);
      fx.lineTo(ePos.x, ePos.y);
      fx.strokePath();

      fx.lineStyle(2, 0xb8fff0, beamAlpha);
      fx.beginPath();
      fx.moveTo(jPos.x, jPos.y);
      fx.lineTo(ePos.x, ePos.y);
      fx.strokePath();
    }

    // 7. Rogue Asteroid & Dashed Warning Trajectory
    const ast = this.sim.asteroid;
    if (ast.active) {
      const sx = cx + ast.startX * R0;
      const sy = cy + ast.startY * R0;
      const ex = cx + ast.endX * R0;
      const ey = cy + ast.endY * R0;
      const ix = cx + ast.impactX * R0;
      const iy = cy + ast.impactY * R0;

      // Dashed trajectory warning line
      this.drawDashedLine(fx, sx, sy, ex, ey, 0xff6b57, 0.72, 10, 8);

      // Pulsing danger reticle at closest approach point
      const pulse = 1 + 0.18 * Math.sin(this.pulseClock * 9);
      fx.lineStyle(2, 0xff6b57, 0.85);
      fx.strokeCircle(ix, iy, 16 * pulse);
      fx.lineStyle(1.5, 0xffb3a7, 0.6);
      fx.strokeCircle(ix, iy, 25 * pulse);

      if (ast.phase === 'warning') {
        this.asteroidSprite.setVisible(false);
        this.asteroidLabel
          .setVisible(true)
          .setPosition(ix, iy - 22)
          .setText(`ROGUE ASTEROID ${Math.max(0.1, ast.timeToImpact).toFixed(1)}s`);
      } else {
        const ax = cx + ast.x * R0;
        const ay = cy + ast.y * R0;
        this.asteroidSprite.setVisible(true).setPosition(ax, ay);
        this.asteroidSprite.rotation += 0.08;
        this.asteroidLabel.setVisible(true).setPosition(ax, ay - 22).setText('ROGUE ASTEROID');
      }
    } else {
      this.asteroidSprite.setVisible(false);
      this.asteroidLabel.setVisible(false);
    }

    // 8. Drag-to-Nudge Vector Arrow Preview
    if (this.draggingMoon) {
      const origin = this.moonToScreen(this.draggingMoon);
      const dx = this.dragCurrentX - origin.x;
      const dy = this.dragCurrentY - origin.y;
      const len = Math.hypot(dx, dy);
      if (len >= 12) {
        const clampedLen = Math.min(len, 110);
        const ux = dx / len;
        const uy = dy / len;
        const tipX = origin.x + ux * clampedLen;
        const tipY = origin.y + uy * clampedLen;

        fx.lineStyle(4, 0x5ef2b6, 0.9);
        fx.beginPath();
        fx.moveTo(origin.x, origin.y);
        fx.lineTo(tipX, tipY);
        fx.strokePath();

        // Arrowhead
        const headLen = 12;
        const a1 = Math.atan2(uy, ux) + 2.55;
        const a2 = Math.atan2(uy, ux) - 2.55;
        fx.fillStyle(0x5ef2b6, 0.95);
        fx.fillTriangle(
          tipX,
          tipY,
          tipX + Math.cos(a1) * headLen,
          tipY + Math.sin(a1) * headLen,
          tipX + Math.cos(a2) * headLen,
          tipY + Math.sin(a2) * headLen
        );
      }
    }

    // 9. Sparkle particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      fx.fillStyle(p.color, alpha);
      fx.fillCircle(p.x, p.y, p.size * alpha);
    }
  }

  private drawMoonDecorations(
    fx: Phaser.GameObjects.Graphics,
    moonId: MoonId,
    x: number,
    y: number,
    color: number
  ): void {
    const m = this.sim.getMoon(moonId);
    const isSelected = this.sim.selectedMoon === moonId && this.sim.screen === 'playing';
    const baseR = Math.max(18, this.orbitRadiusPx * 0.115);

    // Selected target ring
    if (isSelected) {
      const pulse = 1 + 0.08 * Math.sin(this.pulseClock * 5);
      fx.lineStyle(2, color, 0.85);
      fx.strokeCircle(x, y, baseR * 1.25 * pulse);
    }

    // Thruster nudge flash ring
    if (m.nudgeFlash > 0) {
      const expand = 1 + (0.65 - m.nudgeFlash) * 1.5;
      fx.lineStyle(3, 0x5ef2b6, Math.min(1, m.nudgeFlash * 1.6));
      fx.strokeCircle(x, y, baseR * expand);
    }

    // Off-track perturbation alert halo + ideal-lane target guide
    if (m.offTrackError > 0.055 && this.sim.screen === 'playing') {
      const severity = Math.min(1, (m.offTrackError - 0.055) / 0.16);
      const alertColor = severity > 0.5 ? 0xff6b57 : 0xffca63;
      const pulse = 1 + 0.16 * Math.sin(this.pulseClock * 10);
      fx.lineStyle(2.5, alertColor, 0.9);
      fx.strokeCircle(x, y, baseR * 1.45 * pulse);

      // Draw short guide line from moon to its ideal radial lane
      const idealR = (1.0 + m.idealDr) * this.orbitRadiusPx;
      const ix = this.centerX + Math.cos(m.theta) * idealR;
      const iy = this.centerY + Math.sin(m.theta) * idealR;
      fx.lineStyle(2, 0x5ef2b6, 0.85);
      fx.beginPath();
      fx.moveTo(x, y);
      fx.lineTo(ix, iy);
      fx.strokePath();
      fx.fillStyle(0x5ef2b6, 0.9);
      fx.fillCircle(ix, iy, 4.5);
    }
  }

  private drawHorseshoeGuide(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    innerR: number,
    outerR: number,
    color: number,
    alpha: number,
    gapAngle: number
  ): void {
    const midR = (innerR + outerR) * 0.5;
    const capR = Math.max(2, (outerR - innerR) * 0.5);
    const cap1X = cx + Math.cos(gapAngle) * midR;
    const cap1Y = cy + Math.sin(gapAngle) * midR;
    const cap2X = cx + Math.cos(-gapAngle) * midR;
    const cap2Y = cy + Math.sin(-gapAngle) * midR;

    const strokePass = (width: number, passAlpha: number) => {
      g.lineStyle(width, color, passAlpha);
      g.beginPath();
      g.arc(cx, cy, innerR, gapAngle, Math.PI * 2 - gapAngle, false);
      g.strokePath();

      g.beginPath();
      g.arc(cx, cy, outerR, gapAngle, Math.PI * 2 - gapAngle, false);
      g.strokePath();

      // Smooth U-turn horseshoe caps at the turnaround ends
      g.beginPath();
      g.arc(cap1X, cap1Y, capR, gapAngle - Math.PI, gapAngle, false);
      g.strokePath();

      g.beginPath();
      g.arc(cap2X, cap2Y, capR, -gapAngle, -gapAngle + Math.PI, false);
      g.strokePath();
    };

    // Soft outer glow + crisp core track
    strokePass(7, alpha * 0.25);
    strokePass(2.5, alpha);
  }

  private drawMoonTrail(
    g: Phaser.GameObjects.Graphics,
    trail: Array<{ r: number; theta: number }>,
    color: number
  ): void {
    if (trail.length < 2) return;
    const cx = this.centerX;
    const cy = this.centerY;
    const R0 = this.orbitRadiusPx;

    for (let i = 1; i < trail.length; i++) {
      const p0 = trail[i - 1];
      const p1 = trail[i];
      const t = i / trail.length;
      const x0 = cx + Math.cos(p0.theta) * p0.r * R0;
      const y0 = cy + Math.sin(p0.theta) * p0.r * R0;
      const x1 = cx + Math.cos(p1.theta) * p1.r * R0;
      const y1 = cy + Math.sin(p1.theta) * p1.r * R0;

      g.lineStyle(1.5 + t * 3.5, color, t * 0.8);
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.strokePath();
    }
  }

  private drawDashedCircle(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    color: number,
    alpha: number,
    segments: number
  ): void {
    g.lineStyle(1.2, color, alpha);
    const step = (Math.PI * 2) / segments;
    for (let i = 0; i < segments; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.55;
      g.beginPath();
      g.arc(cx, cy, r, a0, a1, false);
      g.strokePath();
    }
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: number,
    alpha: number,
    dashLen: number,
    gapLen: number
  ): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const total = Math.hypot(dx, dy);
    if (total < 1) return;
    const ux = dx / total;
    const uy = dy / total;

    g.lineStyle(2.2, color, alpha);
    let dist = 0;
    while (dist < total) {
      const segEnd = Math.min(total, dist + dashLen);
      g.beginPath();
      g.moveTo(x0 + ux * dist, y0 + uy * dist);
      g.lineTo(x0 + ux * segEnd, y0 + uy * segEnd);
      g.strokePath();
      dist += dashLen + gapLen;
    }
  }
}
