import Phaser from 'phaser';
import type { GrandTourSimulation } from './simulation';
import type { MissionId, ViewportRect } from './types';

export class CommandDeckScene extends Phaser.Scene {
  private sim!: GrandTourSimulation;
  private getViewportRects!: () => Record<MissionId, ViewportRect>;

  private bgSpace!: Phaser.GameObjects.Image;
  private titanBg!: Phaser.GameObjects.Image;
  private uranusBg!: Phaser.GameObjects.Image;

  private europaMoon!: Phaser.GameObjects.Image;
  private clipperSprite!: Phaser.GameObjects.Image;
  private rotorSprite!: Phaser.GameObjects.Image;
  private uranusSprite!: Phaser.GameObjects.Image;
  private voyagerSprite!: Phaser.GameObjects.Image;

  private gfx!: Phaser.GameObjects.Graphics;
  private stars: { x: number; y: number; r: number; a: number; phase: number }[] = [];

  constructor() {
    super({ key: 'CommandDeckScene' });
  }

  public bindDependencies(
    sim: GrandTourSimulation,
    getRects: () => Record<MissionId, ViewportRect>
  ): void {
    this.sim = sim;
    this.getViewportRects = getRects;
  }

  public preload(): void {
    this.load.image('deep_space', 'assets/backgrounds/deep_space.png');
    this.load.image('titan_surface', 'assets/backgrounds/titan_surface.png');
    this.load.image('uranus_clouds', 'assets/backgrounds/uranus_clouds.png');
    this.load.image('europa_moon', 'assets/sprites/europa_moon.png');
    this.load.image('clipper_probe', 'assets/sprites/clipper_probe.png');
    this.load.image('titan_rotorcraft', 'assets/sprites/titan_rotorcraft.png');
    this.load.image('uranus_probe', 'assets/sprites/uranus_probe.png');
    this.load.image('voyager_probe', 'assets/sprites/voyager_probe.png');
  }

  public create(): void {
    this.bgSpace = this.add.image(0, 0, 'deep_space').setOrigin(0.5, 0.5).setDepth(0);

    // Console 2 & 3 planetary backdrops fitted cleanly to their DOM viewport slots
    this.titanBg = this.add.image(0, 0, 'titan_surface').setOrigin(0.5, 0.5).setDepth(2).setAlpha(0.75);
    this.uranusBg = this.add.image(0, 0, 'uranus_clouds').setOrigin(0.5, 0.5).setDepth(2).setAlpha(0.84);

    // Telemetry graphics layer
    this.gfx = this.add.graphics().setDepth(5);

    // Sprites
    this.europaMoon = this.add.image(0, 0, 'europa_moon').setDepth(6);
    this.clipperSprite = this.add.image(0, 0, 'clipper_probe').setDepth(8);
    this.rotorSprite = this.add.image(0, 0, 'titan_rotorcraft').setDepth(8);
    this.uranusSprite = this.add.image(0, 0, 'uranus_probe').setDepth(8);
    this.voyagerSprite = this.add.image(0, 0, 'voyager_probe').setDepth(8);

    // Subtle twinkling stars
    this.stars = [];
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.4,
        a: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2
      });
    }

    const handleResize = () => this.layoutBackdrop();
    this.scale.on('resize', handleResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', handleResize);
    });

    this.layoutBackdrop();
  }

  private layoutBackdrop(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (!this.bgSpace) return;
    const scale = Math.max(w / this.bgSpace.width, h / this.bgSpace.height);
    this.bgSpace.setPosition(w / 2, h / 2).setScale(scale);
  }

  public update(_time: number, delta: number): void {
    if (!this.sim || !this.getViewportRects) return;

    const dt = Math.min(delta / 1000, 0.05);
    this.sim.step(dt);

    const w = this.scale.width;
    const h = this.scale.height;
    const t = _time / 1000;

    this.gfx.clear();

    // Twinkling deep-space stars
    for (const st of this.stars) {
      const alpha = st.a * (0.65 + 0.35 * Math.sin(t * 1.8 + st.phase));
      this.gfx.fillStyle(0xe0f2fe, alpha);
      this.gfx.fillCircle(st.x * w, st.y * h, st.r);
    }

    const rects = this.getViewportRects();
    this.renderEuropa(rects.europa, t);
    this.renderTitan(rects.titan, t);
    this.renderUranus(rects.uranus, t);
    this.renderVoyager(rects.voyager, t);
  }

  private renderEuropa(rect: ViewportRect, t: number): void {
    const visible = rect.visible && rect.w > 24 && rect.h > 24;
    this.europaMoon.setVisible(visible);
    this.clipperSprite.setVisible(visible);
    if (!visible) return;

    const eu = this.sim.state.europa;
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.52;
    const minDim = Math.min(rect.w, rect.h);

    // Subtle dark radar backdrop inside viewport
    this.gfx.fillStyle(0x061024, 0.55);
    this.gfx.fillRect(rect.x, rect.y, rect.w, rect.h);

    // Subtle radar grid rings
    const moonR = minDim * 0.17;
    const innerR = minDim * 0.31;
    const outerR = minDim * 0.43;

    this.gfx.lineStyle(1, 0x38bdf8, 0.22);
    this.gfx.strokeCircle(cx, cy, innerR);
    this.gfx.strokeCircle(cx, cy, outerR);

    // Crosshairs
    this.gfx.lineStyle(1, 0x38bdf8, 0.12);
    this.gfx.lineBetween(cx - outerR - 8, cy, cx + outerR + 8, cy);
    this.gfx.lineBetween(cx, cy - outerR - 8, cx, cy + outerR + 8);

    // Radiation Belt Danger Arc (inner orbit zone)
    const radSpan = eu.radSpikeActive ? 0.85 : 0.58;
    const radColor = eu.radSpikeActive ? 0xf43f5e : 0xe11d48;
    const radAlpha = eu.radSpikeActive ? 0.55 + 0.25 * Math.sin(t * 10) : 0.34;
    this.gfx.lineStyle(Math.max(8, minDim * 0.06), radColor, radAlpha);
    this.gfx.beginPath();
    this.gfx.arc(cx, cy, innerR, eu.radBeltAngle - radSpan, eu.radBeltAngle + radSpan, false);
    this.gfx.strokePath();

    // Glowing Cyan Ice Plume erupting from Europa
    const plumeX = cx + Math.cos(eu.plumeAngle) * innerR;
    const plumeY = cy + Math.sin(eu.plumeAngle) * innerR;
    const plumePulse = 0.65 + 0.35 * Math.sin(t * 5);
    this.gfx.fillStyle(0x38bdf8, 0.26 * plumePulse);
    this.gfx.fillCircle(plumeX, plumeY, minDim * 0.085);
    this.gfx.lineStyle(2, 0x7dd3fc, 0.85);
    this.gfx.strokeCircle(plumeX, plumeY, minDim * 0.055 * (0.9 + 0.2 * plumePulse));

    // Golden Gravity-Assist Window Arc
    if (eu.gravWindowActive) {
      const goldAlpha = 0.55 + 0.35 * Math.sin(t * 7);
      this.gfx.lineStyle(Math.max(6, minDim * 0.045), 0xfbbf24, goldAlpha);
      this.gfx.beginPath();
      this.gfx.arc(
        cx,
        cy,
        eu.innerOrbit ? innerR : outerR,
        eu.gravWindowAngle - 0.65,
        eu.gravWindowAngle + 0.65,
        false
      );
      this.gfx.strokePath();
    }

    // Europa Moon Sprite
    const moonScale = (moonR * 2.15) / 383;
    this.europaMoon.setPosition(cx, cy).setScale(moonScale).setRotation(t * 0.06);

    // Clipper Orbiter Sprite
    const probeR = eu.innerOrbit ? innerR : outerR;
    const px = cx + Math.cos(eu.orbitAngle) * probeR;
    const py = cy + Math.sin(eu.orbitAngle) * probeR;
    const probeScale = Math.max(0.18, (minDim * 0.21) / 256);
    this.clipperSprite
      .setPosition(px, py)
      .setScale(probeScale)
      .setRotation(eu.orbitAngle + Math.PI / 2);

    // Radar Pulse Ring VFX
    if (eu.radarPulseTimer > 0) {
      const p = 1 - eu.radarPulseTimer / 0.7;
      this.gfx.lineStyle(2.5, 0x38bdf8, (1 - p) * 0.9);
      this.gfx.strokeCircle(px, py, 10 + p * minDim * 0.25);
    }

    // Radiation hit ring
    if (eu.inRadiation) {
      this.gfx.lineStyle(2, 0xf43f5e, 0.85);
      this.gfx.strokeCircle(px, py, minDim * 0.1);
    }
  }

  private fitCoverImage(img: Phaser.GameObjects.Image, rect: ViewportRect): void {
    const texW = img.width;
    const texH = img.height;
    const targetRatio = rect.w / Math.max(1, rect.h);
    const texRatio = texW / Math.max(1, texH);
    let cropX = 0;
    let cropY = 0;
    let cropW = texW;
    let cropH = texH;
    if (targetRatio > texRatio) {
      cropH = texW / targetRatio;
      cropY = (texH - cropH) * 0.5;
    } else {
      cropW = texH * targetRatio;
      cropX = (texW - cropW) * 0.5;
    }
    img
      .setCrop(cropX, cropY, cropW, cropH)
      .setPosition(rect.x + rect.w / 2, rect.y + rect.h / 2)
      .setScale(rect.w / cropW, rect.h / cropH);
  }

  private renderTitan(rect: ViewportRect, t: number): void {
    const visible = rect.visible && rect.w > 24 && rect.h > 24;
    this.titanBg.setVisible(visible);
    this.rotorSprite.setVisible(visible);
    if (!visible) return;

    const ti = this.sim.state.titan;
    this.fitCoverImage(this.titanBg, rect);

    // Dark tactical tint overlay
    this.gfx.fillStyle(0x0b1222, 0.34);
    this.gfx.fillRect(rect.x, rect.y, rect.w, rect.h);

    // Animated Wind Gust Streaks
    const gustCount = ti.squallActive ? 14 : 6;
    const wx = Math.cos(ti.windAngle);
    const wy = Math.sin(ti.windAngle);
    this.gfx.lineStyle(ti.squallActive ? 2.2 : 1.3, 0xfbbf24, 0.22 + ti.windStrength * 0.38);
    for (let i = 0; i < gustCount; i++) {
      const seed = (i * 0.37 + t * (0.25 + ti.windStrength * 0.5)) % 1;
      const sx = rect.x + ((i * 79 + seed * rect.w) % rect.w);
      const sy = rect.y + ((i * 53 + seed * rect.h * 0.4) % rect.h);
      const len = 18 + ti.windStrength * 26;
      this.gfx.lineBetween(sx, sy, sx + wx * len, sy + wy * len);
    }

    // Sampling Sites
    const minDim = Math.min(rect.w, rect.h);
    const rx = rect.x + ti.x * rect.w;
    const ry = rect.y + ti.y * rect.h;

    for (const site of ti.sites) {
      const sx = rect.x + site.nx * rect.w;
      const sy = rect.y + site.ny * rect.h;
      const isTarget = site.id === ti.targetSite;
      const done = site.sampled >= 100;

      // Target flight vector line
      if (isTarget && ti.flying) {
        this.gfx.lineStyle(1.5, 0x38bdf8, 0.65);
        this.gfx.lineBetween(rx, ry, sx, sy);
      }

      const siteR = Math.max(11, minDim * 0.072);
      this.gfx.fillStyle(done ? 0x10b981 : isTarget ? 0x38bdf8 : 0xf59e0b, 0.24);
      this.gfx.fillCircle(sx, sy, siteR);

      this.gfx.lineStyle(2, done ? 0x34d399 : isTarget ? 0x7dd3fc : 0xfbbf24, 0.9);
      this.gfx.strokeCircle(sx, sy, siteR);

      // Sample progress arc
      if (site.sampled > 0) {
        this.gfx.lineStyle(3, 0x34d399, 1);
        this.gfx.beginPath();
        this.gfx.arc(sx, sy, siteR + 4, -Math.PI / 2, -Math.PI / 2 + (site.sampled / 100) * Math.PI * 2, false);
        this.gfx.strokePath();
      }
    }

    // Rotorcraft Sprite
    const target = ti.sites[ti.targetSite];
    const angle = ti.flying
      ? Math.atan2((target.ny - ti.y) * rect.h, (target.nx - ti.x) * rect.w)
      : 0;
    const rotorScale = Math.max(0.19, (minDim * 0.23) / 256);
    this.rotorSprite.setPosition(rx, ry).setScale(rotorScale).setRotation(angle);

    // Active flight / sampling ring
    if (ti.flying) {
      this.gfx.lineStyle(1.5, 0x7dd3fc, 0.55 + 0.35 * Math.sin(t * 18));
      this.gfx.strokeCircle(rx, ry, minDim * 0.11);
    } else {
      this.gfx.lineStyle(1.5, 0x34d399, 0.65);
      this.gfx.strokeCircle(rx, ry, minDim * 0.085);
    }
  }

  private renderUranus(rect: ViewportRect, t: number): void {
    const visible = rect.visible && rect.w > 24 && rect.h > 24;
    this.uranusBg.setVisible(visible);
    this.uranusSprite.setVisible(visible);
    if (!visible) return;

    const ur = this.sim.state.uranus;
    this.fitCoverImage(this.uranusBg, rect);

    // Subtle dark overlay for HUD legibility
    this.gfx.fillStyle(0x041226, 0.3);
    this.gfx.fillRect(rect.x, rect.y, rect.w, rect.h);

    // Entry Corridor Band (Green Optimal Zone)
    const centerY = rect.y + rect.h * (0.5 + ur.targetCorridorCenter * 0.28);
    const bandHalfH = rect.h * 0.17;

    // Danger zones top/bottom tint
    this.gfx.fillStyle(0xf43f5e, 0.14);
    this.gfx.fillRect(rect.x, rect.y, rect.w, Math.max(0, centerY - bandHalfH - rect.y));
    this.gfx.fillRect(
      rect.x,
      centerY + bandHalfH,
      rect.w,
      Math.max(0, rect.y + rect.h - (centerY + bandHalfH))
    );

    // Optimal Green Corridor
    this.gfx.fillStyle(0x10b981, 0.18);
    this.gfx.fillRect(rect.x, centerY - bandHalfH, rect.w, bandHalfH * 2);
    this.gfx.lineStyle(1.5, 0x34d399, 0.72);
    this.gfx.lineBetween(rect.x, centerY - bandHalfH, rect.x + rect.w, centerY - bandHalfH);
    this.gfx.lineBetween(rect.x, centerY + bandHalfH, rect.x + rect.w, centerY + bandHalfH);

    // Probe position along sideways tilted descent
    const px = rect.x + rect.w * (0.22 + (1 - ur.altitude / 100) * 0.58);
    const py = rect.y + rect.h * (0.5 + ur.entryAngle * 0.34);
    const minDim = Math.min(rect.w, rect.h);

    // Parachute canopy when deployed
    if (ur.chuteDeployed) {
      const cx = px - minDim * 0.18;
      const cy = py - minDim * 0.04;
      this.gfx.lineStyle(1.5, 0xe0f2fe, 0.85);
      this.gfx.lineBetween(px - 8, py, cx, cy - 14);
      this.gfx.lineBetween(px - 8, py, cx, cy + 14);
      this.gfx.fillStyle(0x38bdf8, 0.6);
      this.gfx.fillCircle(cx, cy, minDim * 0.08);
    }

    // Heat-shield plasma glow on leading nose
    const heatAlpha = 0.22 + ur.heatLevel * 0.62;
    const heatColor = ur.heatLevel > 0.6 ? 0xf43f5e : 0xf59e0b;
    this.gfx.fillStyle(heatColor, heatAlpha);
    this.gfx.fillCircle(px + minDim * 0.08, py, minDim * (0.055 + ur.heatLevel * 0.045));

    const probeScale = Math.max(0.18, (minDim * 0.25) / 256);
    this.uranusSprite
      .setPosition(px, py)
      .setScale(probeScale)
      .setRotation(ur.entryAngle * 0.45);

    // Science Packet Transmission Pulse
    if (ur.packetPulseTimer > 0) {
      const p = 1 - ur.packetPulseTimer / 0.85;
      this.gfx.lineStyle(2, 0x7dd3fc, (1 - p) * 0.95);
      this.gfx.strokeCircle(px, py, 12 + p * minDim * 0.32);
    }
  }

  private renderVoyager(rect: ViewportRect, t: number): void {
    const visible = rect.visible && rect.w > 24 && rect.h > 24;
    this.voyagerSprite.setVisible(visible);
    if (!visible) return;

    const vo = this.sim.state.voyager;

    // Deep Interstellar Space panel tint
    this.gfx.fillStyle(0x05091a, 0.68);
    this.gfx.fillRect(rect.x, rect.y, rect.w, rect.h);

    // Glowing Violet Heliopause Boundary Arc
    const hpX = rect.x + rect.w * 0.24;
    this.gfx.lineStyle(3, 0xa78bfa, 0.55);
    this.gfx.beginPath();
    this.gfx.arc(hpX - rect.w * 0.35, rect.y + rect.h * 0.5, rect.w * 0.46, -0.75, 0.75, false);
    this.gfx.strokePath();

    // Voyager Sprite drifting beyond Heliopause
    const minDim = Math.min(rect.w, rect.h);
    const vx = rect.x + rect.w * 0.72;
    const vy = rect.y + rect.h * 0.34 + Math.sin(t * 1.4) * 4;
    const vScale = Math.max(0.2, (minDim * 0.3) / 256);
    this.voyagerSprite.setPosition(vx, vy).setScale(vScale).setRotation(-0.2 + Math.sin(t * 0.7) * 0.05);

    // Lock Signal Pulse
    if (vo.lockPulseTimer > 0) {
      const p = 1 - vo.lockPulseTimer / 0.8;
      this.gfx.lineStyle(2.5, 0x34d399, (1 - p) * 0.95);
      this.gfx.strokeCircle(vx, vy, 14 + p * minDim * 0.32);
    }

    // Live DSN Carrier-Wave Oscilloscope in lower half
    const scopeX = rect.x + 14;
    const scopeW = rect.w - 28;
    const scopeY = rect.y + rect.h * 0.74;
    const scopeAmp = Math.max(12, rect.h * 0.14);

    // Scope baseline
    this.gfx.lineStyle(1, 0x38bdf8, 0.22);
    this.gfx.lineBetween(scopeX, scopeY, scopeX + scopeW, scopeY);

    // Target Gold Interstellar Whisper Wave
    this.gfx.lineStyle(2, 0xfbbf24, 0.88);
    this.gfx.beginPath();
    const targetCycles = 1.5 + vo.targetFreq * 5.5;
    const steps = 44;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = scopeX + u * scopeW;
      const sy = scopeY + Math.sin(u * Math.PI * 2 * targetCycles - t * 3.5) * scopeAmp * 0.82;
      if (i === 0) this.gfx.moveTo(sx, sy);
      else this.gfx.lineTo(sx, sy);
    }
    this.gfx.strokePath();

    // Player Cyan DSN Tuning Wave (turns emerald when aligned!)
    const alignedColor = vo.aligned ? 0x34d399 : 0x38bdf8;
    this.gfx.lineStyle(2.4, alignedColor, 0.95);
    this.gfx.beginPath();
    const dishCycles = 1.5 + vo.dishFreq * 5.5;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = scopeX + u * scopeW;
      const sy = scopeY + Math.sin(u * Math.PI * 2 * dishCycles - t * 3.5) * scopeAmp * 0.82;
      if (i === 0) this.gfx.moveTo(sx, sy);
      else this.gfx.lineTo(sx, sy);
    }
    this.gfx.strokePath();

    // Target & Dish Frequency Markers along bottom edge
    const markerY = rect.y + rect.h - 10;
    this.gfx.fillStyle(0xfbbf24, 0.9);
    this.gfx.fillCircle(scopeX + vo.targetFreq * scopeW, markerY, 4.5);
    this.gfx.fillStyle(alignedColor, 1);
    this.gfx.fillCircle(scopeX + vo.dishFreq * scopeW, markerY, 5.5);
  }
}
