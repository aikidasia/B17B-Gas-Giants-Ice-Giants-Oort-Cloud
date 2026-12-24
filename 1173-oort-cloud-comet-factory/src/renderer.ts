import { ActiveComet } from './types';
import { OrbitalSimulation } from './simulation';

interface BgStar {
  nx: number;
  ny: number;
  size: number;
  phase: number;
  tint: string;
}

export class ObservatoryRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private bgImage: HTMLImageElement | null = null;
  private bgReady = false;
  private bgStars: BgStar[] = [];

  // Smoothly interpolated zoom: 0 = Outer Oort Shell (100k AU), 1 = Inner Sun & Jupiter (14 AU)
  viewZoom = 0;
  targetZoom = 0;

  // Optional aiming indicator when dragging a passing star
  aimStart: { x: number; y: number } | null = null;
  aimCurrent: { x: number; y: number } | null = null;

  private elapsed = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context unavailable');
    }
    this.ctx = context;

    this.initBgStars();
    this.loadBackdrop();
    this.resize();
  }

  private loadBackdrop(): void {
    const img = new Image();
    img.onload = () => {
      this.bgImage = img;
      this.bgReady = true;
    };
    img.src = 'assets/bg_deep_space.png';
  }

  private initBgStars(): void {
    const tints = ['#ffffff', '#cce8ff', '#ffe9c4', '#c5b8ff'];
    for (let i = 0; i < 160; i++) {
      this.bgStars.push({
        nx: Math.random(),
        ny: Math.random(),
        size: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        tint: tints[i % tints.length],
      });
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
  }

  setTargetZoom(z: number): void {
    this.targetZoom = Math.max(0, Math.min(1, z));
  }

  getCenter(): { cx: number; cy: number; maxR: number } {
    // Shift slightly left on wide screens when telemetry panel is open? Keep clean centered symmetry
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const maxR = Math.min(this.width, this.height) * 0.44;
    return { cx, cy, maxR };
  }

  /**
   * Maps astronomical distance in AU to screen radius in pixels,
   * smoothly blending between Outer Oort Cloud log-scale (zoom=0) and Inner System scale (zoom=1).
   */
  auToScreenRadius(rAU: number): number {
    const { maxR } = this.getCenter();
    const uOuter = Math.log(1 + rAU / 2.2) / Math.log(1 + 100000 / 2.2);
    // Inner view: 0..11.5 AU maps linearly to 0..1.0, beyond 11.5 AU compresses softly
    const uInner =
      rAU <= 11.5
        ? rAU / 11.5
        : 1.0 + Math.log(1 + (rAU - 11.5) / 14) * 0.42;

    const t = this.viewZoom * this.viewZoom * (3 - 2 * this.viewZoom);
    const u = uOuter * (1 - t) + uInner * t;
    return u * maxR;
  }

  auToScreen(xAU: number, yAU: number): { sx: number; sy: number } {
    const { cx, cy } = this.getCenter();
    const rAU = Math.hypot(xAU, yAU);
    if (rAU < 1e-6) return { sx: cx, sy: cy };
    const sr = this.auToScreenRadius(rAU);
    return {
      sx: cx + (xAU / rAU) * sr,
      sy: cy + (yAU / rAU) * sr,
    };
  }

  screenToAngleAndRadius(sx: number, sy: number): { angle: number; distPx: number; maxR: number } {
    const { cx, cy, maxR } = this.getCenter();
    const dx = sx - cx;
    const dy = sy - cy;
    return {
      angle: Math.atan2(dy, dx),
      distPx: Math.hypot(dx, dy),
      maxR,
    };
  }

  findCometAtScreen(sim: OrbitalSimulation, sx: number, sy: number): ActiveComet | null {
    let best: ActiveComet | null = null;
    let bestDist = 28;
    for (const c of sim.activeComets) {
      const pos = this.auToScreen(c.x, c.y);
      const d = Math.hypot(pos.sx - sx, pos.sy - sy);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  render(sim: OrbitalSimulation, dt: number): void {
    this.elapsed += dt;
    // Smooth camera zoom interpolation
    this.viewZoom += (this.targetZoom - this.viewZoom) * Math.min(1, dt * 6.5);

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep space backdrop
    this.drawBackdrop(ctx);

    // 2. Spherical Oort Cloud shell glow + concentric AU vector rings
    this.drawDistanceRings(ctx);

    // 3. Dormant Oort Cloud iceballs (fade smoothly when zoomed deeply into Inner System)
    if (this.viewZoom < 0.88) {
      this.drawDormantCloud(ctx, sim);
    }

    // 4. Galactic Tide visual waves
    this.drawGalacticWaves(ctx, sim);

    // 5. Passing Neighbor Stars & gravitational perturbation rings
    this.drawPassingStars(ctx, sim);

    // 6. Planetary orbits & planets (including prominent Jupiter + gravity halo)
    this.drawPlanets(ctx, sim);

    // 7. Active Solar Flare waves
    this.drawSolarFlares(ctx, sim);

    // 8. Active Comets (vector orbital path, curved golden dust tail, straight blue ion tail)
    this.drawActiveComets(ctx, sim);

    // 9. Blazing Sun at center
    this.drawSun(ctx, sim);

    // 10. Aiming reticle if dragging
    this.drawAimGuide(ctx);

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#040714';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgReady && this.bgImage) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      const scale = Math.max(this.width / this.bgImage.width, this.height / this.bgImage.height);
      const dw = this.bgImage.width * scale;
      const dh = this.bgImage.height * scale;
      ctx.drawImage(this.bgImage, (this.width - dw) * 0.5, (this.height - dh) * 0.5, dw, dh);
      ctx.restore();
    }

    // Subtle twinkling background starfield
    for (const s of this.bgStars) {
      const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(this.elapsed * 1.4 + s.phase));
      ctx.fillStyle = s.tint;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(s.nx * this.width, s.ny * this.height, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawDistanceRings(ctx: CanvasRenderingContext2D): void {
    const { cx, cy } = this.getCenter();

    // Ethereal spherical shell haze for the Oort Cloud (visible in Outer view)
    const outerAlpha = Math.max(0, 1 - this.viewZoom * 1.35);
    if (outerAlpha > 0.01) {
      const rInnerOort = this.auToScreenRadius(2000);
      const rOuterOort = this.auToScreenRadius(100000);
      const grad = ctx.createRadialGradient(cx, cy, rInnerOort * 0.7, cx, cy, rOuterOort * 1.04);
      grad.addColorStop(0, 'rgba(38, 118, 224, 0)');
      grad.addColorStop(0.35, `rgba(62, 160, 255, ${0.07 * outerAlpha})`);
      grad.addColorStop(0.75, `rgba(92, 210, 255, ${0.11 * outerAlpha})`);
      grad.addColorStop(1, 'rgba(40, 80, 180, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rOuterOort * 1.04, 0, Math.PI * 2);
      ctx.fill();
    }

    // Reference AU rings
    const rings: Array<{ au: number; label: string; color: string; dashed?: boolean; minZoom?: number; maxZoom?: number }> = [
      { au: 1.0, label: '1 AU • Earth', color: 'rgba(94, 203, 255, 0.22)', minZoom: 0.4 },
      { au: 3.5, label: '3.5 AU • Frost Line', color: 'rgba(92, 225, 255, 0.45)', dashed: true, minZoom: 0.2 },
      { au: 5.2, label: '5.2 AU • Jupiter', color: 'rgba(240, 184, 120, 0.3)', minZoom: 0.1 },
      { au: 30, label: '30 AU • Kuiper Belt', color: 'rgba(130, 175, 255, 0.22)', maxZoom: 0.65 },
      { au: 2000, label: '2,000 AU • Inner Oort', color: 'rgba(112, 198, 255, 0.24)', dashed: true, maxZoom: 0.6 },
      { au: 20000, label: '20,000 AU • Mid Shell', color: 'rgba(112, 198, 255, 0.2)', maxZoom: 0.55 },
      { au: 100000, label: '100,000 AU • Outer Oort Cloud', color: 'rgba(132, 224, 255, 0.36)', maxZoom: 0.5 },
    ];

    ctx.font = '11px "Space Mono", monospace';
    ctx.textAlign = 'center';

    for (const ring of rings) {
      if (ring.minZoom !== undefined && this.viewZoom < ring.minZoom) continue;
      if (ring.maxZoom !== undefined && this.viewZoom > ring.maxZoom) continue;
      const sr = this.auToScreenRadius(ring.au);
      if (sr < 14 || sr > Math.max(this.width, this.height) * 0.95) continue;

      ctx.save();
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.dashed ? 1.25 : 1;
      if (ring.dashed) ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, sr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Crisp label at bottom (6 o'clock) of ring so 12 o'clock stays clear for tutorial/flare banners
      ctx.fillStyle = ring.color.replace(/[\d.]+\)$/, '0.92)');
      ctx.fillText(ring.label, cx, cy + sr + 13);
      ctx.restore();
    }
  }

  private drawDormantCloud(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const { cx, cy } = this.getCenter();
    const fade = Math.max(0, 1 - this.viewZoom * 1.25);

    ctx.save();
    for (const n of sim.dormantNuclei) {
      if (n.nudged) continue;
      const sr = this.auToScreenRadius(n.rAU);
      const sx = cx + Math.cos(n.angle) * sr;
      const sy = cy + Math.sin(n.angle) * sr;
      if (sx < -10 || sx > this.width + 10 || sy < -10 || sy > this.height + 10) continue;

      const twinkle = 0.72 + 0.28 * Math.sin(this.elapsed * 2 + n.id);
      const alpha = n.brightness * twinkle * fade * (0.65 + 0.35 * (n.layerZ * 0.5 + 0.5));
      ctx.fillStyle = n.layerZ > 0 ? `rgba(176, 232, 255, ${alpha})` : `rgba(128, 182, 245, ${alpha * 0.75})`;
      ctx.beginPath();
      ctx.arc(sx, sy, n.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawGalacticWaves(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    if (sim.galacticWaves.length === 0) return;
    const { cx, cy } = this.getCenter();
    const outerR = this.auToScreenRadius(100000);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const w of sim.galacticWaves) {
      const alpha = Math.sin(w.progress * Math.PI) * 0.42;
      const r = outerR * (1.06 - w.progress * 0.45);
      ctx.strokeStyle = `rgba(182, 146, 255, ${alpha})`;
      ctx.lineWidth = 4;
      // Draw two opposite tidal arcs
      ctx.beginPath();
      ctx.arc(cx, cy, r, w.angle - 0.65, w.angle + 0.65);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r, w.angle + Math.PI - 0.65, w.angle + Math.PI + 0.65);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawPassingStars(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    if (sim.passingStars.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const star of sim.passingStars) {
      const pos = this.auToScreen(star.x, star.y);
      const lifeRatio = 1 - star.life / star.maxLife;
      const alpha = Math.min(1, star.life * 2.5) * Math.min(1, lifeRatio * 2.2);

      // Gravitational perturbation rings radiating from the passing star
      for (let k = 0; k < 2; k++) {
        const ringPhase = (star.pulsePhase * 0.35 + k * 0.5) % 1;
        const ringR = 16 + ringPhase * 76;
        ctx.strokeStyle = `rgba(255, 212, 121, ${(1 - ringPhase) * 0.5 * alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Subtle perturbation force vectors toward the Oort Cloud center
      const { cx, cy } = this.getCenter();
      const dx = cx - pos.sx;
      const dy = cy - pos.sy;
      const len = Math.max(1, Math.hypot(dx, dy));
      ctx.strokeStyle = `rgba(92, 225, 255, ${0.42 * alpha})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pos.sx, pos.sy);
      ctx.lineTo(pos.sx + (dx / len) * 58, pos.sy + (dy / len) * 58);
      ctx.stroke();
      ctx.setLineDash([]);

      // Star glow
      const grad = ctx.createRadialGradient(pos.sx, pos.sy, 1, pos.sx, pos.sy, 24);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(0.35, `rgba(255, 216, 138, ${0.85 * alpha})`);
      grad.addColorStop(1, 'rgba(255, 160, 80, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy, 24, 0, Math.PI * 2);
      ctx.fill();

      // Label
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.fillStyle = `rgba(255, 232, 175, ${alpha})`;
      ctx.textAlign = 'center';
      ctx.fillText(`★ ${star.name}`, pos.sx, pos.sy - 20);
      ctx.globalCompositeOperation = 'lighter';
    }
    ctx.restore();
  }

  private drawPlanets(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const { cx, cy } = this.getCenter();
    const innerScaleBoost = 0.55 + this.viewZoom * 0.75;

    for (const p of sim.planets) {
      const sr = this.auToScreenRadius(p.orbitAU);
      if (sr < 6) continue;

      const px = cx + Math.cos(p.angle) * sr;
      const py = cy + Math.sin(p.angle) * sr;
      const radius = Math.max(2, p.radiusPx * innerScaleBoost);

      // Jupiter gets a prominent gravitational influence halo!
      if (p.isJupiter) {
        const hillR = Math.max(16, this.auToScreenRadius(p.orbitAU + 1.6) - sr);
        const hGrad = ctx.createRadialGradient(px, py, radius, px, py, hillR);
        hGrad.addColorStop(0, 'rgba(240, 184, 120, 0.24)');
        hGrad.addColorStop(0.6, 'rgba(182, 146, 255, 0.08)');
        hGrad.addColorStop(1, 'rgba(182, 146, 255, 0)');
        ctx.fillStyle = hGrad;
        ctx.beginPath();
        ctx.arc(px, py, hillR, 0, Math.PI * 2);
        ctx.fill();

        // Subtle dashed Hill-sphere ring when zoomed in
        if (this.viewZoom > 0.35) {
          ctx.save();
          ctx.strokeStyle = 'rgba(240, 184, 120, 0.28)';
          ctx.setLineDash([4, 5]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(px, py, hillR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Planet glow
      const glow = ctx.createRadialGradient(px, py, 0, px, py, radius * 2.4);
      glow.addColorStop(0, p.glowColor);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, radius * 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Planet body
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();

      // Saturn ring
      if (p.name === 'Saturn' && this.viewZoom > 0.35) {
        ctx.strokeStyle = 'rgba(235, 220, 175, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(px, py, radius * 2.0, radius * 0.65, -0.35, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Label Jupiter always; label Earth & Saturn when zoomed in
      if (p.isJupiter || (this.viewZoom > 0.45 && (p.name === 'Earth' || p.name === 'Saturn'))) {
        ctx.font = '11px "Chakra Petch", sans-serif';
        ctx.fillStyle = p.isJupiter ? '#ffd9a0' : 'rgba(200, 228, 255, 0.85)';
        ctx.textAlign = 'center';
        ctx.fillText(p.name, px, py - radius - 6);
      }
    }
  }

  private drawSolarFlares(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    if (sim.solarFlares.length === 0) return;
    const { cx, cy } = this.getCenter();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const flare of sim.solarFlares) {
      const sr = this.auToScreenRadius(flare.radiusAU);
      const alpha = flare.intensity * (flare.shielded ? 0.35 : 0.72);
      const color = flare.shielded
        ? `rgba(94, 242, 182, ${alpha})`
        : `rgba(255, 126, 71, ${alpha})`;

      ctx.strokeStyle = color;
      ctx.lineWidth = flare.shielded ? 2.5 : 4.5;
      ctx.beginPath();
      ctx.arc(cx, cy, sr, 0, Math.PI * 2);
      ctx.stroke();

      // Inner coronal shockwave shimmer
      ctx.strokeStyle = flare.shielded
        ? `rgba(92, 225, 255, ${alpha * 0.5})`
        : `rgba(255, 212, 121, ${alpha * 0.6})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(2, sr - 6), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawActiveComets(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const { cx, cy } = this.getCenter();

    for (const c of sim.activeComets) {
      const isSelected = c.id === sim.selectedCometId;
      const head = this.auToScreen(c.x, c.y);

      // 1. Glowing vector orbital path trail
      if (c.trail.length > 1) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < c.trail.length; i++) {
          const pt = this.auToScreen(c.trail[i].x, c.trail[i].y);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.lineTo(head.sx, head.sy);
        ctx.strokeStyle = isSelected
          ? 'rgba(92, 225, 255, 0.75)'
          : 'rgba(120, 200, 255, 0.35)';
        ctx.lineWidth = isSelected ? 2.0 : 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // 2. Twin Tails (when sublimating inside Frost Line!)
      if (c.tailIntensity > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const tailScale = (28 + this.viewZoom * 68) * c.tailIntensity;

        // A. Curved Golden-White Dust Tail trailing along orbit
        if (c.dustTrail.length > 2) {
          for (let i = 1; i < c.dustTrail.length; i++) {
            const p0 = this.auToScreen(c.dustTrail[i - 1].x, c.dustTrail[i - 1].y);
            const p1 = this.auToScreen(c.dustTrail[i].x, c.dustTrail[i].y);
            const frac = i / c.dustTrail.length;
            ctx.strokeStyle = `rgba(255, 222, 152, ${frac * 0.42 * c.tailIntensity})`;
            ctx.lineWidth = 1.5 + (1 - frac) * 7.5 * c.tailIntensity;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p0.sx, p0.sy);
            ctx.lineTo(p1.sx, p1.sy);
            ctx.stroke();
          }
        }

        // B. Straight Electric-Blue Ion Tail pointing directly AWAY from the Sun!
        const dxSun = head.sx - cx;
        const dySun = head.sy - cy;
        const sunDistPx = Math.max(1, Math.hypot(dxSun, dySun));
        const ux = dxSun / sunDistPx;
        const uy = dySun / sunDistPx;
        const ionLen = tailScale * 1.45;
        const endX = head.sx + ux * ionLen;
        const endY = head.sy + uy * ionLen;

        const ionGrad = ctx.createLinearGradient(head.sx, head.sy, endX, endY);
        ionGrad.addColorStop(0, `rgba(120, 232, 255, ${0.9 * c.tailIntensity})`);
        ionGrad.addColorStop(0.55, `rgba(62, 168, 255, ${0.48 * c.tailIntensity})`);
        ionGrad.addColorStop(1, 'rgba(40, 120, 255, 0)');

        ctx.strokeStyle = ionGrad;
        ctx.lineWidth = 2.6 + c.tailIntensity * 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(head.sx, head.sy);

        if (c.ionBuffet > 0.05) {
          // Solar flare buffeting ripple along the ion tail!
          const perpX = -uy;
          const perpY = ux;
          const segs = 6;
          for (let k = 1; k <= segs; k++) {
            const t = k / segs;
            const wave = Math.sin(this.elapsed * 22 + k * 1.9) * 8 * c.ionBuffet * t;
            ctx.lineTo(head.sx + ux * ionLen * t + perpX * wave, head.sy + uy * ionLen * t + perpY * wave);
          }
        } else {
          ctx.lineTo(endX, endY);
        }
        ctx.stroke();

        // Coma halo
        const comaR = 6 + c.tailIntensity * (8 + this.viewZoom * 8);
        const comaGrad = ctx.createRadialGradient(head.sx, head.sy, 1, head.sx, head.sy, comaR);
        comaGrad.addColorStop(0, '#ffffff');
        comaGrad.addColorStop(0.35, `rgba(145, 240, 255, ${0.85 * c.tailIntensity})`);
        comaGrad.addColorStop(1, 'rgba(80, 190, 255, 0)');
        ctx.fillStyle = comaGrad;
        ctx.beginPath();
        ctx.arc(head.sx, head.sy, comaR, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // 3. Comet nucleus core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(head.sx, head.sy, isSelected ? 3.8 : 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Selection reticle + label
      if (isSelected) {
        ctx.strokeStyle = 'rgba(92, 225, 255, 0.85)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(head.sx, head.sy, 11, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = 'bold 11px "Space Mono", monospace';
        ctx.fillStyle = '#d9f4ff';
        ctx.textAlign = 'left';
        ctx.fillText(c.id, head.sx + 14, head.sy + 4);
      }
    }
  }

  private drawSun(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const { cx, cy } = this.getCenter();
    const flarePulse = sim.hasUnshieldedFlare() ? 1.25 + 0.15 * Math.sin(this.elapsed * 12) : 1.0;
    const baseR = (6.5 + this.viewZoom * 6.5) * flarePulse;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const corona = ctx.createRadialGradient(cx, cy, baseR * 0.4, cx, cy, baseR * 4.5);
    corona.addColorStop(0, 'rgba(255, 252, 232, 1)');
    corona.addColorStop(0.25, 'rgba(255, 214, 110, 0.85)');
    corona.addColorStop(0.6, sim.hasUnshieldedFlare() ? 'rgba(255, 118, 52, 0.42)' : 'rgba(255, 168, 64, 0.25)');
    corona.addColorStop(1, 'rgba(255, 120, 30, 0)');

    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffef0';
    ctx.beginPath();
    ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawAimGuide(ctx: CanvasRenderingContext2D): void {
    if (!this.aimStart || !this.aimCurrent) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 212, 121, 0.78)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(this.aimStart.x, this.aimStart.y);
    ctx.lineTo(this.aimCurrent.x, this.aimCurrent.y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ffd479';
    ctx.beginPath();
    ctx.arc(this.aimStart.x, this.aimStart.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
