import { GOLDEN_MAX, GOLDEN_MIN, RingSimulation } from './simulation';
import { IceMoonlet, PlanetConfig, SpaceDebris } from './types';

interface Star {
  x: number; // 0..1
  y: number; // 0..1
  r: number;
  phase: number;
  speed: number;
  tint: string;
}

export class CosmicRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stars: Star[] = [];

  width = 1280;
  height = 720;
  cx = 640;
  cy = 360;
  worldRadius = 300;
  dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;
    this.initStars();
    this.resize();
  }

  private initStars(): void {
    const tints = ['#ffffff', '#ccecff', '#ffe8be', '#b8c8ff'];
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.8,
        tint: tints[i % tints.length]
      });
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Responsive framing: keep planet centered comfortably between top & bottom HUD bars
    const isPortrait = this.height > this.width;
    this.cx = this.width * 0.5;
    this.cy = isPortrait ? this.height * 0.47 : this.height * 0.47;
    const availW = this.width * 0.92;
    const availH = this.height * (isPortrait ? 0.62 : 0.76);
    this.worldRadius = Math.max(120, Math.min(availW, availH) * 0.47);
  }

  screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return {
      x: (sx - this.cx) / this.worldRadius,
      y: (sy - this.cy) / this.worldRadius
    };
  }

  worldToScreen(wx: number, wy: number): { x: number; y: number } {
    return {
      x: this.cx + wx * this.worldRadius,
      y: this.cy + wy * this.worldRadius
    };
  }

  render(sim: RingSimulation): void {
    const ctx = this.ctx;
    const p = sim.planet;
    const t = sim.elapsedTime;

    // Showcase Saturn majestically above the lower title card on the title screen
    const prevCy = this.cy;
    if (sim.screen === 'title') {
      this.cy = this.height * (this.height > this.width ? 0.28 : 0.29);
    }

    this.drawCosmicBackdrop(ctx, p, t, sim.surgeIntensity);
    this.drawRocheLimitGuide(ctx, sim);

    const tiltRad = (p.axialTiltDeg * Math.PI) / 180;
    const massNorm = Math.max(0.08, Math.min(1, sim.ringMass / 100));
    const zone = sim.getBalanceZone();

    // 1. Back half of glowing planetary rings
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(tiltRad);
    this.drawRingHalf(ctx, p, massNorm, zone, t, true);
    ctx.restore();

    // 2. Luminous planet disc with atmospheric rim & polar aurora
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(tiltRad);
    this.drawPlanetDisc(ctx, p, t, sim.surgeIntensity);
    ctx.restore();

    // 3. Front half of glowing planetary rings
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(tiltRad);
    this.drawRingHalf(ctx, p, massNorm, zone, t, false);
    ctx.restore();

    // 4. Magnetic field arcs & shimmering ice-rain particles curving into the poles!
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(tiltRad);
    this.drawMagneticArcsAndRain(ctx, sim, p, t);
    ctx.restore();

    // 5. Shockwaves (Shepherd Pulse, captures, deflections)
    this.drawShockwaves(ctx, sim);

    // 6. Capture tether beams for captured moonlets
    this.drawCaptureBeams(ctx, sim);

    // 7. Incoming Ice Moonlets & Comets
    for (const m of sim.moonlets) {
      this.drawMoonlet(ctx, m, t);
    }

    // 8. Space Debris Hazards + collision warning lines
    this.drawDebrisWarnings(ctx, sim);
    for (const deb of sim.debris) {
      this.drawDebris(ctx, deb, t);
    }

    // 9. Sparkle particles
    this.drawSparks(ctx, sim);

    // 10. Floating feedback labels
    this.drawFloatingLabels(ctx, sim);

    // 11. Keyboard/gamepad reticle if active
    if (sim.reticle.active && sim.screen === 'playing') {
      this.drawReticle(ctx, sim.reticle.x, sim.reticle.y, t);
    }
  }

  private drawCosmicBackdrop(
    ctx: CanvasRenderingContext2D,
    p: PlanetConfig,
    t: number,
    surge: number
  ): void {
    // Deep cosmic indigo/navy radial gradient
    const bg = ctx.createRadialGradient(
      this.cx,
      this.cy,
      this.worldRadius * 0.1,
      this.cx,
      this.cy,
      Math.max(this.width, this.height) * 0.85
    );
    bg.addColorStop(0, '#101b42');
    bg.addColorStop(0.45, '#090f29');
    bg.addColorStop(1, '#040714');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle poetic nebula glow behind the planet
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const neb = ctx.createRadialGradient(
      this.cx,
      this.cy,
      this.worldRadius * 0.08,
      this.cx,
      this.cy,
      this.worldRadius * 1.15
    );
    neb.addColorStop(0, p.atmosphereGlow);
    neb.addColorStop(0.55, surge > 0.1 ? 'rgba(130, 120, 255, 0.14)' : 'rgba(60, 120, 210, 0.07)');
    neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();

    // Twinkling stars
    for (const s of this.stars) {
      const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawRocheLimitGuide(ctx: CanvasRenderingContext2D, sim: RingSimulation): void {
    const r = this.worldRadius * 0.54;
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.strokeStyle =
      sim.getBalanceZone() === 'golden'
        ? 'rgba(132, 245, 255, 0.16)'
        : sim.getBalanceZone() === 'eroding'
          ? 'rgba(155, 160, 255, 0.14)'
          : 'rgba(255, 175, 110, 0.2)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 9]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Subtle diegetic "ROCHE ZONE" label on the lower arc
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(160, 220, 255, 0.34)';
    ctx.textAlign = 'center';
    ctx.fillText('ROCHE CAPTURE ZONE', 0, r + 14);
    ctx.restore();
  }

  private drawPlanetDisc(
    ctx: CanvasRenderingContext2D,
    p: PlanetConfig,
    t: number,
    surge: number
  ): void {
    const r = this.worldRadius * 0.19;

    // Outer atmospheric halo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(0, 0, r * 0.85, 0, 0, r * 1.55);
    halo.addColorStop(0, p.atmosphereGlow);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Planet body sphere gradient
    const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.32, r * 0.12, 0, 0, r);
    grad.addColorStop(0, p.bodyColors[0]);
    grad.addColorStop(0.55, p.bodyColors[1]);
    grad.addColorStop(1, p.bodyColors[2]);

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Soft rotating equatorial cloud bands
    ctx.fillStyle = p.bandColor;
    const bandOffsets = [-0.52, -0.22, 0.08, 0.36, 0.6];
    for (let i = 0; i < bandOffsets.length; i++) {
      const y = bandOffsets[i] * r + Math.sin(t * 0.4 + i) * 1.5;
      const h = r * (0.11 + (i % 2) * 0.04);
      ctx.fillRect(-r * 1.1, y, r * 2.2, h);
    }

    // Crisp illuminated limb crescent
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r - 1, -Math.PI * 0.85, -Math.PI * 0.1);
    ctx.stroke();

    // Polar Aurora ovals (glowing brighter when magnetic ring rain surges!)
    const auroraAlpha = 0.45 + 0.3 * Math.sin(t * 3.1) + surge * 0.25;
    ctx.globalCompositeOperation = 'lighter';
    for (const sign of [-1, 1]) {
      ctx.strokeStyle = p.auroraColor;
      ctx.globalAlpha = Math.min(1, auroraAlpha);
      ctx.lineWidth = 2.4 + surge * 1.8;
      ctx.beginPath();
      ctx.ellipse(0, sign * r * 0.84, r * 0.32, r * 0.1, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRingHalf(
    ctx: CanvasRenderingContext2D,
    p: PlanetConfig,
    massNorm: number,
    zone: 'eroding' | 'golden' | 'overloaded',
    t: number,
    isBack: boolean
  ): void {
    const rxInner = this.worldRadius * 0.26;
    const rxOuter = this.worldRadius * (0.34 + 0.16 * massNorm);
    const ecc = p.ringEccentricity;
    const startAngle = isBack ? Math.PI : 0;
    const endAngle = isBack ? Math.PI * 2 : Math.PI;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const bands = 6;
    const baseAlpha = zone === 'eroding' ? 0.22 + massNorm * 0.45 : 0.42 + massNorm * 0.48;
    const shimmer = 0.92 + 0.08 * Math.sin(t * 2.6);

    for (let i = 0; i < bands; i++) {
      const f = i / (bands - 1);
      // Cassini-style subtle division gap
      if (i === 3) continue;

      const rx = rxInner + (rxOuter - rxInner) * f;
      const ry = rx * ecc;
      const bandWidth = (rxOuter - rxInner) * 0.22;

      ctx.strokeStyle =
        zone === 'overloaded'
          ? i % 2 === 0
            ? '#ffb56b'
            : '#ff7da8'
          : i < 3
            ? p.ringInnerColor
            : p.ringOuterColor;

      ctx.lineWidth = Math.max(2, bandWidth);
      ctx.globalAlpha = Math.min(0.85, baseAlpha * shimmer * (0.55 + 0.45 * (1 - Math.abs(f - 0.45))));

      if (p.hasClumpyArcs && i >= 4) {
        // Neptune's Adams ring clumpy segments
        const arcShift = t * 0.25;
        ctx.setLineDash([rx * 0.35, rx * 0.28, rx * 0.2, rx * 0.45]);
        ctx.lineDashOffset = -arcShift * 40;
      } else {
        ctx.setLineDash([]);
      }

      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawMagneticArcsAndRain(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    p: PlanetConfig,
    t: number
  ): void {
    const rPlanet = this.worldRadius * 0.19;
    const ringAnchorRadii = [-0.41, -0.34, -0.28, 0.28, 0.34, 0.41];
    const surgeBoost = sim.surgeIntensity;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Draw dipole magnetic field arcs curving from the ring plane into the north & south poles
    for (let i = 0; i < ringAnchorRadii.length; i++) {
      const startX = ringAnchorRadii[i] * this.worldRadius;
      const side = Math.sign(startX);
      const archX = startX * 1.18;

      for (const poleSign of [-1, 1]) {
        const endX = side * rPlanet * 0.18;
        const endY = poleSign * rPlanet * 0.85;
        const ctrlY = poleSign * Math.abs(startX) * 0.86;

        ctx.strokeStyle = p.magneticArcColor;
        ctx.lineWidth = 1.1 + surgeBoost * 1.1;
        ctx.globalAlpha = 0.14 + surgeBoost * 0.2 + 0.05 * Math.sin(t * 2 + i);
        ctx.beginPath();
        ctx.moveTo(startX, 0);
        ctx.quadraticCurveTo(archX * 0.72, ctrlY, endX, endY);
        ctx.stroke();
      }
    }

    // Draw shimmering ice-rain particles flowing along those exact quadratic bezier curves!
    for (const rp of sim.rainParticles) {
      const startX = ringAnchorRadii[rp.arcIndex % ringAnchorRadii.length] * this.worldRadius;
      const side = Math.sign(startX);
      const poleSign = rp.northPole ? -1 : 1;
      const endX = side * rPlanet * 0.18;
      const endY = poleSign * rPlanet * 0.85;
      const ctrlX = startX * 1.18 * 0.72;
      const ctrlY = poleSign * Math.abs(startX) * 0.86;

      const u = rp.t;
      const inv = 1 - u;
      const px = inv * inv * startX + 2 * inv * u * ctrlX + u * u * endX;
      const py = inv * inv * 0 + 2 * inv * u * ctrlY + u * u * endY;

      // Tail point slightly behind u
      const uTail = Math.max(0, u - 0.07);
      const invT = 1 - uTail;
      const tx = invT * invT * startX + 2 * invT * uTail * ctrlX + uTail * uTail * endX;
      const ty = invT * invT * 0 + 2 * invT * uTail * ctrlY + uTail * uTail * endY;

      const fade = Math.sin(u * Math.PI);
      ctx.globalAlpha = rp.alpha * fade * (0.75 + surgeBoost * 0.25);
      ctx.strokeStyle = p.ringInnerColor;
      ctx.lineWidth = rp.size * 0.85;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, rp.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawCaptureBeams(ctx: CanvasRenderingContext2D, sim: RingSimulation): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const m of sim.moonlets) {
      if (!m.captured) continue;
      const pos = this.worldToScreen(m.x, m.y);
      const grad = ctx.createLinearGradient(this.cx, this.cy, pos.x, pos.y);
      grad.addColorStop(0, 'rgba(130, 245, 255, 0.05)');
      grad.addColorStop(0.5, 'rgba(130, 245, 255, 0.35)');
      grad.addColorStop(1, m.isComet ? 'rgba(255, 226, 143, 0.8)' : 'rgba(142, 245, 255, 0.8)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMoonlet(ctx: CanvasRenderingContext2D, m: IceMoonlet, t: number): void {
    const pos = this.worldToScreen(m.x, m.y);
    const r = m.radius * this.worldRadius;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Luminous comet / ice trail
    if (m.trail.length > 2) {
      for (let i = 1; i < m.trail.length; i++) {
        const prev = this.worldToScreen(m.trail[i - 1].x, m.trail[i - 1].y);
        const curr = this.worldToScreen(m.trail[i].x, m.trail[i].y);
        const f = i / m.trail.length;
        ctx.strokeStyle = m.isComet ? '#ffe28f' : '#7ef4ff';
        ctx.globalAlpha = f * 0.45;
        ctx.lineWidth = r * f * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }
    }

    // Outer pulsing capture halo
    const pulse = 1 + 0.16 * Math.sin(m.pulsePhase);
    const glow = ctx.createRadialGradient(pos.x, pos.y, r * 0.2, pos.x, pos.y, r * 2.4 * pulse);
    glow.addColorStop(0, m.isComet ? 'rgba(255, 232, 160, 0.9)' : 'rgba(140, 248, 255, 0.85)');
    glow.addColorStop(0.5, m.isComet ? 'rgba(255, 195, 95, 0.28)' : 'rgba(90, 220, 255, 0.25)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r * 2.4 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Faceted ice crystal core
    ctx.translate(pos.x, pos.y);
    ctx.rotate(t * 0.9 + m.id);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = m.isComet ? '#ffe28f' : '#8ef5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const sides = 6;
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const rad = i % 2 === 0 ? r * 0.95 : r * 0.65;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tutorial target indicator ring
    if (m.tutorialTarget && !m.captured) {
      ctx.rotate(-(t * 0.9 + m.id));
      const tPulse = 1 + 0.22 * Math.sin(t * 6);
      ctx.strokeStyle = '#ffe590';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.1 * tPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const verb = window.matchMedia?.('(pointer: coarse)').matches ? 'TAP' : 'CLICK';
      ctx.font = 'bold 12px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#ffe590';
      ctx.textAlign = 'center';
      ctx.fillText(`${verb} TO CAPTURE`, 0, -r * 2.6);
    }

    ctx.restore();
  }

  private drawDebrisWarnings(ctx: CanvasRenderingContext2D, sim: RingSimulation): void {
    ctx.save();
    for (const deb of sim.debris) {
      if (deb.deflected) continue;
      for (const m of sim.moonlets) {
        const d = Math.hypot(m.x - deb.x, m.y - deb.y);
        if (d < 0.42) {
          const p1 = this.worldToScreen(deb.x, deb.y);
          const p2 = this.worldToScreen(m.x, m.y);
          ctx.strokeStyle = 'rgba(255, 130, 100, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawDebris(ctx: CanvasRenderingContext2D, deb: SpaceDebris, t: number): void {
    const pos = this.worldToScreen(deb.x, deb.y);
    const r = deb.radius * this.worldRadius;

    ctx.save();
    ctx.globalAlpha = deb.alpha;
    ctx.translate(pos.x, pos.y);

    // Subtle danger halo
    if (!deb.deflected) {
      const pulse = 1 + 0.14 * Math.sin(t * 6 + deb.id);
      ctx.strokeStyle = 'rgba(255, 128, 92, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.48 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(deb.angle);
    ctx.fillStyle = '#47363e';
    ctx.strokeStyle = '#ff9973';
    ctx.lineWidth = 2;
    ctx.beginPath();
    deb.vertices.forEach((v, idx) => {
      const px = Math.cos(v.a) * r * v.r;
      const py = Math.sin(v.a) * r * v.r;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (deb.tutorialTarget && !deb.deflected) {
      ctx.rotate(-deb.angle);
      const tPulse = 1 + 0.22 * Math.sin(t * 6);
      ctx.strokeStyle = '#ff9973';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.1 * tPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const verb = window.matchMedia?.('(pointer: coarse)').matches ? 'TAP' : 'CLICK';
      ctx.font = 'bold 12px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#ffb08e';
      ctx.textAlign = 'center';
      ctx.fillText(`${verb} TO DEFLECT`, 0, -r * 2.6);
    }

    ctx.restore();
  }

  private drawShockwaves(ctx: CanvasRenderingContext2D, sim: RingSimulation): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const sw of sim.shockwaves) {
      const pos = this.worldToScreen(sw.x, sw.y);
      const p = sw.life / sw.maxLife;
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.lineWidth * (1 - p * 0.5);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, sw.radius * this.worldRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawSparks(ctx: CanvasRenderingContext2D, sim: RingSimulation): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of sim.sparks) {
      const pos = this.worldToScreen(s.x, s.y);
      const p = s.life / s.maxLife;
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, s.size * (1 - p * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawFloatingLabels(ctx: CanvasRenderingContext2D, sim: RingSimulation): void {
    ctx.save();
    ctx.font = 'bold 14px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    for (const lb of sim.labels) {
      const pos = this.worldToScreen(lb.x, lb.y);
      const p = lb.life / lb.maxLife;
      ctx.globalAlpha = Math.max(0, 1 - Math.pow(p, 1.8));
      ctx.fillStyle = 'rgba(5, 10, 26, 0.72)';
      ctx.fillText(lb.text, pos.x + 1, pos.y + 1);
      ctx.fillStyle = lb.color;
      ctx.fillText(lb.text, pos.x, pos.y);
    }
    ctx.restore();
  }

  private drawReticle(ctx: CanvasRenderingContext2D, wx: number, wy: number, t: number): void {
    const pos = this.worldToScreen(wx, wy);
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(t * 1.2);
    ctx.strokeStyle = '#9bf6ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
      ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
      ctx.stroke();
    }
    ctx.restore();
  }
}
