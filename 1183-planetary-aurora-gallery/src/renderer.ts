import { AuroraSimulation } from './simulation';
import { GAS_PALETTES } from './data/worlds';
import { WorldConfig } from './types';

export class AuroraRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgReady = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/bg_cosmos.png';
  }

  resize(): void {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
  }

  /** Computes responsive planet center & radius so it never collides with HUD or control deck */
  private getStageMetrics(isTitle: boolean): { cx: number; cy: number; r: number; isPortrait: boolean } {
    const w = this.width;
    const h = this.height;
    const isPortrait = w <= 680 && h > w;

    if (isTitle) {
      const r = Math.min(w, h) * 0.24;
      return { cx: w * 0.5, cy: h * 0.5, r: Math.max(70, Math.min(185, r)), isPortrait };
    }

    if (isPortrait) {
      // Planet sits cleanly in upper-middle stage above the bottom control deck
      const r = Math.min(w * 0.23, h * 0.125);
      return { cx: w * 0.5, cy: h * 0.35, r: Math.max(54, Math.min(105, r)), isPortrait };
    }

    // Desktop & Landscape: shift planet slightly left of center to balance right-hand control console
    const deckWidth = w <= 900 ? 305 : 356;
    const usableW = Math.max(320, w - deckWidth);
    const cx = usableW * 0.52;
    const cy = h * 0.52;
    const r = Math.min(usableW * 0.21, h * 0.24);
    return { cx, cy, r: Math.max(58, Math.min(148, r)), isPortrait };
  }

  render(sim: AuroraSimulation): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackdrop(ctx, sim);

    const { cx, cy, r, isPortrait } = this.getStageMetrics(sim.screen === 'title');
    const world = sim.world;
    const isTitle = sim.screen === 'title';
    const effectiveField = isTitle ? world.targetField : sim.selectedField;
    const tiltRad = ((isTitle ? world.targetTiltDeg : sim.tiltDeg) * Math.PI) / 180;
    const isUvMode = sim.spectrumView === 'uv';

    // Determine active aurora color pair from player's selected gas (gives immediate chemistry feedback!)
    const gasPal = GAS_PALETTES[isTitle ? world.targetGas : sim.selectedGas];
    const primaryColor = isUvMode ? world.auroraColors.uvPrimary : gasPal.primary;
    const secondaryColor = isUvMode ? world.auroraColors.uvSecondary : gasPal.secondary;

    const resonance = isTitle ? 1.0 : sim.getResonance();
    const matchBonus = isTitle
      ? 1.15
      : (sim.isGasMatched() ? 0.35 : 0.15) + (sim.isFieldMatched() ? 0.25 : 0.1) + resonance * 0.4;
    const auroraIntensity = Math.min(1.4, matchBonus + sim.gustEnergy * 0.55 + (sim.bloomTimer > 0 ? 0.45 : 0));

    // 1. Incoming solar wind direction cue (subtle sunward glow on far left)
    this.drawSolarWindGlow(ctx, cx, cy, r, sim);

    // 2. Magnetopause bow-shock deflector with live spring-damper ripple
    this.drawMagnetopauseDeflector(ctx, cx, cy, r, sim, effectiveField);

    // 3. Magnetic field lines (behind planet)
    this.drawMagneticFieldLines(ctx, cx, cy, r, tiltRad, sim, primaryColor, effectiveField);

    // 4. Saturn / Uranus back rings
    if (world.hasRings) {
      this.drawPlanetaryRings(ctx, cx, cy, r, world, false);
    }

    // 5. Jupiter's Io volcanic plasma torus (back half)
    if (world.hasIoTorus) {
      this.drawIoPlasmaTorus(ctx, cx, cy, r, sim.time, false);
    }

    // 6. Solar wind particles
    this.drawSolarParticles(ctx, cx, cy, r, sim, primaryColor);

    // 7. The Planet itself
    this.drawPlanetBody(ctx, cx, cy, r, world, sim.time, isUvMode);

    // 8. Live Synthesized Aurora Curtains & Ovals
    this.drawAuroraCurtains(ctx, cx, cy, r, tiltRad, sim, primaryColor, secondaryColor, auroraIntensity, effectiveField);

    // 9. Saturn / Uranus front rings
    if (world.hasRings) {
      this.drawPlanetaryRings(ctx, cx, cy, r, world, true);
    }

    // 10. Jupiter's Io volcanic plasma torus (front half + orbiting moon Io)
    if (world.hasIoTorus) {
      this.drawIoPlasmaTorus(ctx, cx, cy, r, sim.time, true);
    }

    // 11. Spectrum Bloom Celebration waves & photons
    if (sim.bloomTimer > 0 || sim.bloomPhotons.length > 0) {
      this.drawSpectrumBloom(ctx, cx, cy, r, sim, primaryColor, secondaryColor);
    }

    // 12. Optics Wave Oscilloscope inset (during gameplay)
    if (sim.screen === 'playing') {
      this.drawOscilloscope(ctx, sim, primaryColor, secondaryColor, isPortrait);
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, sim: AuroraSimulation): void {
    const w = this.width;
    const h = this.height;

    if (this.bgReady) {
      // Cover-fit the generated cosmic backdrop
      const imgRatio = this.bgImage.width / this.bgImage.height;
      const viewRatio = w / h;
      let drawW = w;
      let drawH = h;
      let ox = 0;
      let oy = 0;
      if (viewRatio > imgRatio) {
        drawH = w / imgRatio;
        oy = (h - drawH) * 0.5;
      } else {
        drawW = h * imgRatio;
        ox = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
    } else {
      const grad = ctx.createRadialGradient(w * 0.45, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      grad.addColorStop(0, '#0d1538');
      grad.addColorStop(1, '#050816');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // UV Spectrometer tint overlay when UV lens is active
    if (sim.spectrumView === 'uv') {
      ctx.fillStyle = 'rgba(46, 16, 101, 0.28)';
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle twinkling foreground star pinpoints
    ctx.save();
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197.3) % 1) * w;
      const sy = ((i * 311.7) % 1) * h;
      const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(sim.time * (1.2 + (i % 5) * 0.4) + i));
      ctx.fillStyle = `rgba(210, 232, 255, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 6 === 0 ? 1.7 : 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSolarWindGlow(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    sim: AuroraSimulation
  ): void {
    const leftX = Math.max(0, cx - r * 3.4);
    const gustBoost = 0.12 + sim.gustEnergy * 0.26;
    const grad = ctx.createRadialGradient(leftX, cy, 10, leftX, cy, r * 2.8);
    grad.addColorStop(0, `rgba(251, 191, 36, ${gustBoost.toFixed(2)})`);
    grad.addColorStop(0.45, `rgba(56, 189, 248, ${(gustBoost * 0.45).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawMagnetopauseDeflector(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    sim: AuroraSimulation,
    effectiveField: string
  ): void {
    const isCrustal = effectiveField === 'crustal_patches';
    const bowR = isCrustal ? r * 1.24 : r * 2.02;
    const ripple = sim.shieldRippleAmp;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const layers = isCrustal ? 1 : 2;
    for (let layer = 0; layer < layers; layer++) {
      ctx.beginPath();
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = Math.PI * 0.55 + t * Math.PI * 0.9; // Left-side bow shock arc
        const wave =
          Math.sin(t * Math.PI * 8 - sim.time * 12) * ripple * r * 0.12 +
          Math.sin(t * Math.PI * 3 + sim.time * 3) * r * 0.02;
        const rad = bowR + layer * r * 0.14 + wave;
        const px = cx + Math.cos(angle) * rad * (isCrustal ? 1.0 : 1.08);
        const py = cy + Math.sin(angle) * rad * (isCrustal ? 1.0 : 1.18);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      const alpha = (isCrustal ? 0.22 : 0.34) + ripple * 0.52 - layer * 0.12;
      ctx.strokeStyle =
        ripple > 0.15
          ? `rgba(78, 242, 224, ${Math.min(0.95, alpha).toFixed(2)})`
          : `rgba(96, 165, 250, ${Math.max(0.12, alpha).toFixed(2)})`;
      ctx.lineWidth = (layer === 0 ? 2.5 : 1.4) + ripple * 2.4;
      if (isCrustal) {
        ctx.setLineDash([6, 8]);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawMagneticFieldLines(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    tiltRad: number,
    sim: AuroraSimulation,
    accentColor: string,
    effectiveField: string
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const pulse = 0.72 + 0.28 * Math.sin(sim.time * 3.2);
    const baseAlpha = (0.28 + sim.getResonance() * 0.28 + sim.gustEnergy * 0.25) * pulse;

    if (effectiveField === 'crustal_patches') {
      // Mars-style localized crustal magnetic umbrella arches sprouting from the surface
      const patchAngles = [0.65, 1.35, 2.05, 2.75, 3.55, 4.35];
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.8;
      for (let i = 0; i < patchAngles.length; i++) {
        const a = patchAngles[i] + tiltRad * 0.65;
        const span = 0.26 + (i % 2) * 0.1;
        const archH = r * (1.28 + (i % 3) * 0.14 + sim.shieldRippleAmp * 0.12);
        const x1 = cx + Math.cos(a - span) * r * 0.96;
        const y1 = cy + Math.sin(a - span) * r * 0.96;
        const x2 = cx + Math.cos(a + span) * r * 0.96;
        const y2 = cy + Math.sin(a + span) * r * 0.96;
        const mx = cx + Math.cos(a) * archH;
        const my = cy + Math.sin(a) * archH;

        ctx.globalAlpha = baseAlpha * 1.15;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(mx, my, x2, y2);
        ctx.stroke();

        // Inner nested umbrella
        const mx2 = cx + Math.cos(a) * (r * 1.16);
        const my2 = cy + Math.sin(a) * (r * 1.16);
        ctx.globalAlpha = baseAlpha * 0.7;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(mx2, my2, x2, y2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Dipole or Tilted Offset Field
    const isOffset = effectiveField === 'tilted_offset';
    const offsetX = isOffset ? r * 0.28 : 0;
    const offsetY = isOffset ? -r * 0.22 : 0;

    ctx.translate(cx + offsetX, cy + offsetY);
    ctx.rotate(tiltRad);

    const shells = isOffset ? [1.55, 2.15, 2.85] : [1.48, 2.05, 2.68];
    for (let s = 0; s < shells.length; s++) {
      const L = shells[s] * r;
      const rippleBoost = sim.shieldRippleAmp * r * 0.1 * Math.sin(sim.time * 10 + s);
      ctx.globalAlpha = Math.max(0.14, baseAlpha - s * 0.08);
      ctx.strokeStyle = s === 0 ? accentColor : '#60a5fa';
      ctx.lineWidth = s === 0 ? 2.1 : 1.4;

      // Left and right dipole lobes using dipole polar curve r(theta) = L * sin^2(theta)
      for (const side of [-1, 1]) {
        const asym = isOffset && side === 1 ? 1.18 : 1.0;
        ctx.beginPath();
        const steps = 44;
        for (let i = 0; i <= steps; i++) {
          const theta = (i / steps) * Math.PI; // 0 (north pole) to PI (south pole)
          const sinT = Math.sin(theta);
          const rad = (L * asym + rippleBoost) * sinT * sinT;
          const px = side * rad * Math.sin(theta);
          const py = -rad * Math.cos(theta);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    // Faint magnetic axis dashed line
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.48);
    ctx.lineTo(0, r * 1.48);
    ctx.stroke();

    ctx.restore();
  }

  private drawSolarParticles(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    sim: AuroraSimulation,
    accentColor: string
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const p of sim.particles) {
      const px = cx + p.x * r;
      const py = cy + p.y * r;
      const tailLen = p.isGust ? 18 : 9;

      ctx.strokeStyle = p.isGust
        ? `rgba(125, 249, 255, ${p.alpha.toFixed(2)})`
        : p.funneled
          ? accentColor
          : `rgba(253, 224, 71, ${(p.alpha * 0.72).toFixed(2)})`;
      ctx.lineWidth = p.size;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - p.vx * tailLen, py - p.vy * tailLen);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawPlanetBody(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    world: WorldConfig,
    time: number,
    isUvMode: boolean
  ): void {
    ctx.save();

    // Outer atmospheric rim halo
    const halo = ctx.createRadialGradient(cx, cy, r * 0.88, cx, cy, r * 1.22);
    halo.addColorStop(0, world.planetColors.atmosphere);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.22, 0, Math.PI * 2);
    ctx.fill();

    // Clip to planet disc
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Base spherical gradient (sunlit from the left)
    const grad = ctx.createRadialGradient(cx - r * 0.42, cy - r * 0.25, r * 0.1, cx, cy, r * 1.15);
    if (isUvMode) {
      grad.addColorStop(0, '#312e81');
      grad.addColorStop(0.55, '#1e1b4b');
      grad.addColorStop(1, '#09071a');
    } else {
      grad.addColorStop(0, world.planetColors.coreLight);
      grad.addColorStop(0.55, world.planetColors.coreMid);
      grad.addColorStop(1, world.planetColors.coreDark);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // World-specific surface/cloud details
    const drift = (time * 6) % (r * 2);
    if (!isUvMode) {
      if (world.id === 'earth') {
        ctx.fillStyle = 'rgba(34, 197, 94, 0.55)';
        ctx.beginPath();
        ctx.ellipse(cx - r * 0.28 + drift * 0.08, cy - r * 0.18, r * 0.34, r * 0.2, 0.3, 0, Math.PI * 2);
        ctx.ellipse(cx + r * 0.22 - drift * 0.04, cy + r * 0.24, r * 0.28, r * 0.16, -0.25, 0, Math.PI * 2);
        ctx.fill();
        // Soft cloud wisps
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.ellipse(cx - r * 0.1, cy - r * 0.42, r * 0.45, r * 0.08, -0.1, 0, Math.PI * 2);
        ctx.ellipse(cx + r * 0.15, cy + r * 0.06, r * 0.38, r * 0.07, 0.15, 0, Math.PI * 2);
        ctx.fill();
      } else if (world.id === 'jupiter') {
        const bands = [-0.62, -0.34, -0.06, 0.24, 0.54];
        for (let i = 0; i < bands.length; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(180, 83, 9, 0.42)' : 'rgba(254, 243, 199, 0.32)';
          ctx.fillRect(cx - r, cy + bands[i] * r, r * 2, r * 0.16);
        }
        // Great Red Storm oval
        ctx.fillStyle = 'rgba(220, 68, 55, 0.65)';
        ctx.beginPath();
        ctx.ellipse(cx - r * 0.18, cy + r * 0.28, r * 0.22, r * 0.12, -0.06, 0, Math.PI * 2);
        ctx.fill();
      } else if (world.id === 'saturn') {
        const bands = [-0.5, -0.2, 0.12, 0.45];
        for (let i = 0; i < bands.length; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.24)' : 'rgba(161, 98, 7, 0.24)';
          ctx.fillRect(cx - r, cy + bands[i] * r, r * 2, r * 0.14);
        }
      } else if (world.id === 'mars') {
        // Dark volcanic plains
        ctx.fillStyle = 'rgba(92, 32, 18, 0.45)';
        ctx.beginPath();
        ctx.ellipse(cx - r * 0.15, cy + r * 0.12, r * 0.44, r * 0.22, 0.2, 0, Math.PI * 2);
        ctx.fill();
        // Polar ice cap
        ctx.fillStyle = 'rgba(241, 245, 249, 0.68)';
        ctx.beginPath();
        ctx.ellipse(cx, cy - r * 0.92, r * 0.34, r * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crisp nightside shadow terminator on right half so auroras pop!
    const shade = ctx.createLinearGradient(cx - r * 0.2, cy, cx + r, cy);
    shade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(0.55, 'rgba(4, 7, 22, 0.35)');
    shade.addColorStop(1, 'rgba(3, 5, 18, 0.78)');
    ctx.fillStyle = shade;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.restore();

    // Crisp vector limb highlight
    ctx.save();
    ctx.strokeStyle = isUvMode ? 'rgba(192, 132, 252, 0.5)' : 'rgba(186, 230, 253, 0.38)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawPlanetaryRings(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    world: WorldConfig,
    frontHalf: boolean
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(world.ringTiltRad ?? -0.24);

    const startAngle = frontHalf ? 0 : Math.PI;
    const endAngle = frontHalf ? Math.PI : Math.PI * 2;
    const isUranus = world.id === 'uranus';

    const rings = isUranus
      ? [
          { rx: r * 1.48, ry: r * 0.32, w: 2.2, color: 'rgba(165, 243, 252, 0.32)' },
          { rx: r * 1.66, ry: r * 0.36, w: 1.5, color: 'rgba(125, 211, 252, 0.24)' },
        ]
      : [
          { rx: r * 1.45, ry: r * 0.36, w: r * 0.14, color: 'rgba(253, 230, 138, 0.34)' },
          { rx: r * 1.72, ry: r * 0.43, w: r * 0.18, color: 'rgba(217, 179, 114, 0.44)' },
          { rx: r * 1.98, ry: r * 0.49, w: r * 0.08, color: 'rgba(254, 243, 199, 0.26)' },
        ];

    for (const ring of rings) {
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.w;
      ctx.beginPath();
      ctx.ellipse(0, 0, ring.rx, ring.ry, 0, startAngle, endAngle);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawIoPlasmaTorus(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    time: number,
    frontHalf: boolean
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(cx, cy);
    ctx.rotate(0.12);

    const rx = r * 1.72;
    const ry = r * 0.42;
    const startAngle = frontHalf ? 0 : Math.PI;
    const endAngle = frontHalf ? Math.PI : Math.PI * 2;

    // Glowing sulfur-violet plasma torus donut
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)';
    ctx.lineWidth = r * 0.16;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(192, 132, 252, 0.36)';
    ctx.lineWidth = r * 0.06;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
    ctx.stroke();

    // Orbiting volcanic moon Io + glowing flux tube to Jupiter's north pole
    const ioAngle = time * 0.85;
    const isIoFront = Math.sin(ioAngle) >= 0;
    if (isIoFront === frontHalf) {
      const ix = Math.cos(ioAngle) * rx;
      const iy = Math.sin(ioAngle) * ry;

      // Magnetic flux tube feeding Io's plasma into Jupiter's pole
      ctx.strokeStyle = 'rgba(56, 242, 255, 0.52)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(ix, iy);
      ctx.quadraticCurveTo(ix * 0.65, -r * 1.1, 0, -r * 0.96);
      ctx.stroke();

      // Moon Io disc
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(ix, iy, Math.max(4.5, r * 0.065), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawAuroraCurtains(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    tiltRad: number,
    sim: AuroraSimulation,
    primaryColor: string,
    secondaryColor: string,
    intensity: number,
    effectiveField: string
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (effectiveField === 'crustal_patches') {
      // Patchy localized Martian crustal auroras over the magnetized rock umbrellas
      const patchAngles = [0.65, 1.35, 2.05, 2.75, 3.55, 4.35];
      for (let i = 0; i < patchAngles.length; i++) {
        const a = patchAngles[i] + tiltRad * 0.65;
        const px = cx + Math.cos(a) * r * 1.03;
        const py = cy + Math.sin(a) * r * 1.03;
        const flicker = 0.65 + 0.35 * Math.sin(sim.time * 5.2 + i * 1.7);
        const glowR = r * (0.2 + 0.14 * intensity) * flicker;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, glowR);
        grad.addColorStop(0, primaryColor);
        grad.addColorStop(0.5, secondaryColor);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = Math.min(0.95, 0.5 * intensity * flicker);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // Polar aurora curtains & ovals (Dipole or Tilted Offset)
    const isOffset = effectiveField === 'tilted_offset';
    const offsetX = isOffset ? r * 0.22 : 0;
    const offsetY = isOffset ? -r * 0.16 : 0;

    ctx.translate(cx + offsetX, cy + offsetY);
    ctx.rotate(tiltRad);

    for (const pole of [-1, 1]) {
      const poleY = pole * r * 0.94;
      const ovalRx = r * (isOffset ? 0.36 : 0.45);
      const ovalRy = r * 0.11;
      const curtainH = r * (0.34 + 0.24 * intensity);

      // 1. Soft radial polar glow aura
      const auraGrad = ctx.createRadialGradient(0, poleY + pole * curtainH * 0.32, r * 0.05, 0, poleY + pole * curtainH * 0.32, ovalRx * 1.65);
      auraGrad.addColorStop(0, primaryColor);
      auraGrad.addColorStop(0.48, secondaryColor);
      auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = Math.min(0.65, 0.28 * intensity);
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(0, poleY + pole * curtainH * 0.26, ovalRx * 1.55, curtainH * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Continuous silky flowing aurora curtain sheet (2 layered waves)
      for (let layer = 0; layer < 2; layer++) {
        const segs = 36;
        const hScale = layer === 0 ? 1.0 : 0.72;
        const sheetGrad = ctx.createLinearGradient(0, poleY, 0, poleY + pole * curtainH * hScale * 1.15);
        sheetGrad.addColorStop(0, primaryColor);
        sheetGrad.addColorStop(0.45, layer === 0 ? primaryColor : secondaryColor);
        sheetGrad.addColorStop(0.82, secondaryColor);
        sheetGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const a = Math.PI + u * Math.PI; // Front arc of the polar oval
          const bx = Math.cos(a) * ovalRx * (layer === 0 ? 1.0 : 0.86);
          const by = poleY + Math.sin(a) * ovalRy * pole;
          if (i === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        for (let i = segs; i >= 0; i--) {
          const u = i / segs;
          const a = Math.PI + u * Math.PI;
          const wave =
            Math.sin(u * Math.PI * 5 + sim.time * (3.2 + layer) + pole) * r * 0.075 +
            Math.sin(u * Math.PI * 9 - sim.time * 4.5 + layer * 2) * r * 0.035;
          const tx = Math.cos(a) * ovalRx * (layer === 0 ? 1.2 : 1.04) + wave * 0.25;
          const ty = poleY + Math.sin(a) * ovalRy * pole + pole * (curtainH * hScale + wave);
          ctx.lineTo(tx, ty);
        }
        ctx.closePath();

        ctx.globalAlpha = Math.min(0.62, (layer === 0 ? 0.36 : 0.28) * intensity);
        ctx.fillStyle = sheetGrad;
        ctx.fill();
      }

      // 3. Delicate fine shimmering vertical light filaments
      const rayCount = 24;
      for (let i = 0; i < rayCount; i++) {
        const u = i / (rayCount - 1);
        const a = Math.PI + u * Math.PI;
        const rx = Math.cos(a) * ovalRx;
        const ry = poleY + Math.sin(a) * ovalRy * pole;
        const shimmer = 0.45 + 0.55 * Math.sin(sim.time * 5.0 + i * 1.15 + pole);
        const h = curtainH * (0.65 + 0.45 * shimmer);
        const tipX = rx * 1.18 + Math.sin(sim.time * 3.5 + i) * r * 0.03;
        const tipY = ry + pole * h;

        const rGrad = ctx.createLinearGradient(rx, ry, tipX, tipY);
        rGrad.addColorStop(0, '#ffffff');
        rGrad.addColorStop(0.25, primaryColor);
        rGrad.addColorStop(0.7, secondaryColor);
        rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.strokeStyle = rGrad;
        ctx.globalAlpha = Math.min(0.68, 0.32 * intensity * shimmer);
        ctx.lineWidth = Math.max(1.4, r * 0.018);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
      }

      // 4. Luminous polar aurora oval crown
      ctx.globalAlpha = Math.min(0.95, 0.58 * intensity);
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = Math.max(2.2, r * 0.032);
      ctx.beginPath();
      ctx.ellipse(0, poleY, ovalRx, ovalRy, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawSpectrumBloom(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    sim: AuroraSimulation,
    primaryColor: string,
    secondaryColor: string
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (sim.bloomTimer > 0) {
      const progress = 1 - sim.bloomTimer / 3.4;
      for (let i = 0; i < 3; i++) {
        const p = Math.max(0, progress - i * 0.14);
        if (p <= 0 || p >= 1) continue;
        const ringR = r * (1.05 + p * 2.4);
        ctx.globalAlpha = (1 - p) * 0.72;
        ctx.strokeStyle = i % 2 === 0 ? primaryColor : secondaryColor;
        ctx.lineWidth = (1 - p) * 7 + 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (const ph of sim.bloomPhotons) {
      const t = ph.life / ph.maxLife;
      const px = cx + Math.cos(ph.angle) * ph.radius * r;
      const py = cy + Math.sin(ph.angle) * ph.radius * r;
      ctx.globalAlpha = Math.sin(t * Math.PI) * 0.92;
      ctx.fillStyle = ph.color;
      ctx.beginPath();
      ctx.arc(px, py, ph.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawOscilloscope(
    ctx: CanvasRenderingContext2D,
    sim: AuroraSimulation,
    primaryColor: string,
    secondaryColor: string,
    isPortrait: boolean
  ): void {
    // Compact Optics Wave Oscilloscope docked cleanly in bottom-left on desktop/landscape, or hidden on very tight short heights
    if (this.height < 420 && !isPortrait) return;

    const boxW = isPortrait ? Math.min(268, this.width - 28) : 256;
    const boxH = isPortrait ? 58 : 84;
    const x = isPortrait ? (this.width - boxW) * 0.5 : 18;
    const y = isPortrait ? this.height * 0.56 - boxH : this.height - boxH - 18;

    const safeY = isPortrait ? Math.min(y, this.height * 0.57 - boxH) : y;

    ctx.save();
    // Translucent dark plate
    ctx.fillStyle = 'rgba(7, 13, 32, 0.8)';
    ctx.strokeStyle = sim.isTiltMatched() ? 'rgba(74, 222, 128, 0.72)' : 'rgba(114, 214, 255, 0.34)';
    ctx.lineWidth = 1.4;
    this.roundRect(ctx, x, safeY, boxW, boxH, 12);
    ctx.fill();
    ctx.stroke();

    // Header text
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#9fb7d6';
    ctx.fillText(isPortrait ? 'WAVE OSCILLOSCOPE' : 'OPTICS WAVE OSCILLOSCOPE', x + 10, safeY + 16);

    const locked = sim.isTiltMatched();
    ctx.fillStyle = locked ? '#4ade80' : '#fbbf24';
    ctx.textAlign = 'right';
    ctx.fillText(locked ? 'LOCKED' : `TARGET ${sim.world.targetTiltDeg}°`, x + boxW - 10, safeY + 16);
    ctx.textAlign = 'left';

    // Midline
    const midY = safeY + boxH * 0.62;
    const amp = boxH * 0.24;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 10, midY);
    ctx.lineTo(x + boxW - 10, midY);
    ctx.stroke();

    const targetFreq = 0.045 + (sim.world.targetTiltDeg / 70) * 0.045;
    const playerFreq = 0.045 + (sim.tiltDeg / 70) * 0.045;

    // Target reference wave (dashed)
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let px = 0; px <= boxW - 20; px += 3) {
      const wy = midY + Math.sin(px * targetFreq - sim.time * 4.2) * amp;
      if (px === 0) ctx.moveTo(x + 10 + px, wy);
      else ctx.lineTo(x + 10 + px, wy);
    }
    ctx.stroke();
    ctx.restore();

    // Live player wave (glowing)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = locked ? primaryColor : secondaryColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let px = 0; px <= boxW - 20; px += 3) {
      const phaseOffset = (sim.tiltDeg - sim.world.targetTiltDeg) * 0.07;
      const wy = midY + Math.sin(px * playerFreq - sim.time * 4.2 + phaseOffset) * amp;
      if (px === 0) ctx.moveTo(x + 10 + px, wy);
      else ctx.lineTo(x + 10 + px, wy);
    }
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
