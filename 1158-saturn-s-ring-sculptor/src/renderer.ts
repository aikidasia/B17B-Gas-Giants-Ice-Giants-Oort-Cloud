import {
  DUST_ANGULAR,
  DUST_RADIAL,
  type RingSimulation,
} from './simulation';
import {
  MOON_CATALOG,
  RING_BANDS,
  RING_GAPS,
  SATURN_RADIUS,
  type MoonId,
  type ShepherdMoon,
} from './types';

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  tint: string;
}

export interface ViewportTransform {
  width: number;
  height: number;
  cx: number;
  cy: number;
  scale: number;
}

export class RingRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stars: Star[] = [];
  public view: ViewportTransform = { width: 1280, height: 720, cx: 640, cy: 360, scale: 320 };
  public hoveredGapId: string | null = null;
  public draggingMoonId: MoonId | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
    this.generateStars();
    this.resize();
  }

  private generateStars(): void {
    const tints = ['#fff9eb', '#dbe9ff', '#ffe9b8', '#c8d7ff'];
    let seed = 987654321;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    this.stars = [];
    for (let i = 0; i < 160; i++) {
      this.stars.push({
        x: rand(),
        y: rand(),
        r: 0.6 + rand() * 1.5,
        alpha: 0.22 + rand() * 0.68,
        phase: rand() * Math.PI * 2,
        tint: tints[Math.floor(rand() * tints.length)],
      });
    }
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Reserve clean breathing room for top/bottom HUD without squashing the ring disc
    const isPortrait = height > width;
    const usableH = height - (isPortrait ? 210 : 145);
    const usableW = width - (isPortrait ? 24 : 60);
    const scale = Math.max(115, Math.min(usableW, usableH) * 0.51);

    this.view = {
      width,
      height,
      cx: width * 0.5,
      cy: isPortrait ? height * 0.50 : height * 0.51,
      scale,
    };
  }

  public screenToPolar(clientX: number, clientY: number): { r: number; theta: number } {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left - this.view.cx;
    const y = clientY - rect.top - this.view.cy;
    const r = Math.hypot(x, y) / this.view.scale;
    let theta = Math.atan2(y, x);
    if (theta < 0) theta += Math.PI * 2;
    return { r, theta };
  }

  public polarToScreen(r: number, theta: number): { x: number; y: number } {
    return {
      x: this.view.cx + Math.cos(theta) * r * this.view.scale,
      y: this.view.cy + Math.sin(theta) * r * this.view.scale,
    };
  }

  public render(sim: RingSimulation): void {
    const ctx = this.ctx;
    const { width, height, cx, cy, scale } = this.view;

    // 1. Deep indigo space background with luminous center glow
    const bgGrad = ctx.createRadialGradient(cx, cy, scale * 0.08, cx, cy, Math.max(width, height) * 0.78);
    bgGrad.addColorStop(0, '#131b42');
    bgGrad.addColorStop(0.45, '#0b102c');
    bgGrad.addColorStop(1, '#050816');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Twinkling starfield
    this.drawStars(ctx, sim.simTime, width, height);

    // 3. Subtle outer orbital coordinate ticks (astronomy vector feel)
    this.drawOrbitalCompass(ctx, cx, cy, scale);

    // 4. Main luminous ring bands with live dust shading
    this.drawRingBands(ctx, sim, cx, cy, scale);

    // 5. Electrostatic B-Ring Spokes
    this.drawSpokes(ctx, sim, cx, cy, scale);

    // 6. Highlighted Encke / Keeler / F-Ring guidance arcs during onboarding or dragging
    this.drawGapGuides(ctx, sim, cx, cy, scale);

    // 7. Shimmering water-ice boulders (1,800 particles)
    this.drawIceBoulders(ctx, sim, cx, cy, scale);

    // 8. A-Ring Propellers (S-shaped wake lobes)
    this.drawPropellers(ctx, sim, cx, cy, scale);

    // 9. Vertical Ice-Wave Wakes & Golden Tension Ridges around Shepherd Moons
    this.drawIceWaveWakes(ctx, sim, cx, cy, scale);

    // 10. Expanding Golden Resonance Ring Ripples
    this.drawResonanceRipples(ctx, sim, cx, cy, scale);

    // 11. Saturn planet shadow across the upper-right rings
    this.drawSaturnShadow(ctx, cx, cy, scale);

    // 12. Placed Shepherd Moons with tension gauge rings & nameplates
    this.drawShepherdMoons(ctx, sim, cx, cy, scale);

    // 13. Saturn planet globe at center
    this.drawSaturnGlobe(ctx, cx, cy, scale, sim.simTime);

    // 14. Crisp astronomical zone labels (Encke Gap, Keeler Gap, Cassini Div)
    if (sim.screen === 'playing') {
      this.drawZoneLabels(ctx, sim, cx, cy, scale);
    }
  }

  private drawStars(ctx: CanvasRenderingContext2D, t: number, w: number, h: number): void {
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const twinkle = 0.65 + 0.35 * Math.sin(t * 1.4 + s.phase);
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawOrbitalCompass(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(142, 197, 255, 0.11)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, scale * 0.965, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Degree ticks around outer compass
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r0 = scale * 0.955;
      const r1 = scale * (i % 6 === 0 ? 0.985 : 0.972);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRingBands(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    ctx.save();
    for (const band of RING_BANDS) {
      const midR = (band.innerR + band.outerR) * 0.5;
      const thickness = (band.outerR - band.innerR) * scale;

      // Base luminous ivory-gold ring annulus
      ctx.beginPath();
      ctx.arc(cx, cy, midR * scale, 0, Math.PI * 2);
      ctx.lineWidth = thickness;
      ctx.strokeStyle = band.ivoryTint;
      ctx.globalAlpha = band.baseAlpha * 0.32;
      ctx.stroke();

      // Fine concentric ringlets inside B and A rings
      const subRings = band.id === 'B' ? 6 : band.id.startsWith('A') ? 3 : 1;
      for (let s = 0; s < subRings; s++) {
        const rr = band.innerR + ((s + 0.5) / subRings) * (band.outerR - band.innerR);
        ctx.beginPath();
        ctx.arc(cx, cy, rr * scale, 0, Math.PI * 2);
        ctx.lineWidth = Math.max(1, thickness / (subRings * 2.4));
        ctx.strokeStyle = s % 2 === 0 ? '#fff7e0' : '#ebd8a7';
        ctx.globalAlpha = band.baseAlpha * 0.22;
        ctx.stroke();
      }
    }

    // Overlay dynamic micrometeorite dust darkening sectors
    const ringMin = 0.28;
    const ringMax = 0.93;
    const dr = (ringMax - ringMin) / DUST_RADIAL;
    const da = (Math.PI * 2) / DUST_ANGULAR;

    for (let ir = 0; ir < DUST_RADIAL; ir++) {
      const rMid = ringMin + (ir + 0.5) * dr;
      // Skip Cassini Division & gaps so gaps remain crisp dark indigo space
      if ((rMid > 0.562 && rMid < 0.603) || (rMid > 0.726 && rMid < 0.766) || (rMid > 0.824 && rMid < 0.848)) {
        continue;
      }
      for (let ia = 0; ia < DUST_ANGULAR; ia++) {
        const dust = sim.dustGrid[ir * DUST_ANGULAR + ia];
        if (dust < 0.08) continue;
        ctx.beginPath();
        ctx.arc(cx, cy, rMid * scale, ia * da, (ia + 1) * da + 0.015);
        ctx.lineWidth = dr * scale + 1.2;
        ctx.strokeStyle = '#1b1633';
        ctx.globalAlpha = Math.min(0.62, (dust - 0.06) * 0.72);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private drawSpokes(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    ctx.save();
    for (const s of sim.spokes) {
      if (s.alpha <= 0.02) continue;
      ctx.beginPath();
      ctx.arc(cx, cy, 0.465 * scale, s.theta - s.width * 0.5, s.theta + s.width * 0.5);
      ctx.lineWidth = 0.145 * scale;
      ctx.strokeStyle = '#252046';
      ctx.globalAlpha = s.alpha * 0.28;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawGapGuides(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    ctx.save();
    for (const gap of RING_GAPS) {
      const isMissionTarget =
        sim.screen === 'playing' &&
        ((sim.missionStep === 1 && gap.id === 'encke') ||
          (sim.missionStep === 2 && gap.id === 'keeler'));
      const isHovered = this.hoveredGapId === gap.id;
      const isDragging = this.draggingMoonId !== null;

      if (!isMissionTarget && !isHovered && !isDragging) {
        // Subtle razor-thin gap edge shimmer
        ctx.strokeStyle = 'rgba(242, 193, 90, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, gap.innerR * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, gap.outerR * scale, 0, Math.PI * 2);
        ctx.stroke();
        continue;
      }

      const pulse = 0.55 + 0.45 * Math.sin(sim.simTime * 4.0);
      ctx.beginPath();
      ctx.arc(cx, cy, gap.centerR * scale, 0, Math.PI * 2);
      ctx.lineWidth = (gap.outerR - gap.innerR) * scale;
      ctx.strokeStyle = isMissionTarget
        ? `rgba(255, 225, 143, ${0.14 + pulse * 0.16})`
        : 'rgba(142, 197, 255, 0.14)';
      ctx.stroke();

      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, gap.centerR * scale, 0, Math.PI * 2);
      ctx.lineWidth = isMissionTarget ? 2 : 1.2;
      ctx.strokeStyle = isMissionTarget
        ? `rgba(255, 225, 143, ${0.55 + pulse * 0.4})`
        : 'rgba(142, 197, 255, 0.48)';
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  private drawIceBoulders(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    const t = sim.simTime;
    const placedMoons = Object.values(sim.moons).filter((m) => m.placed);

    for (let i = 0; i < sim.boulders.length; i++) {
      const b = sim.boulders[i];
      let rDraw = b.r;
      let goldBoost = 0;

      // Subtle gravitational wave deflection for boulders near placed shepherd moons
      for (let m = 0; m < placedMoons.length; m++) {
        const moon = placedMoons[m];
        const dr = b.r - moon.r;
        if (Math.abs(dr) < 0.048) {
          let dTheta = b.theta - moon.theta;
          while (dTheta > Math.PI) dTheta -= Math.PI * 2;
          while (dTheta < -Math.PI) dTheta += Math.PI * 2;
          // Inner ice trails ahead (dTheta > 0), outer ice trails behind (dTheta < 0)
          const wakeSign = dr < 0 ? 1 : -1;
          const along = dTheta * wakeSign;
          if (along > -0.15 && along < 1.35) {
            const env = Math.exp(-Math.max(0, along) * 2.1) * (1 - Math.abs(dr) / 0.048);
            rDraw += Math.sin(along * 18 - t * 2) * 0.009 * env * (1 + moon.tension * 0.8);
            goldBoost = Math.max(goldBoost, env * (0.4 + moon.tension * 0.6));
          }
        }
      }

      // Resonance ripple lift
      for (let k = 0; k < sim.ripples.length; k++) {
        const rip = sim.ripples[k];
        if (Math.abs(b.r - rip.outerWaveR) < 0.018 || Math.abs(b.r - rip.innerWaveR) < 0.018) {
          goldBoost = Math.max(goldBoost, 0.9);
        }
      }

      const dust = sim.getDustAt(b.r, b.theta);
      const shimmer = 0.72 + 0.28 * Math.sin(t * 2.8 + b.shimmerPhase);
      const x = cx + Math.cos(b.theta) * rDraw * scale;
      const y = cy + Math.sin(b.theta) * rDraw * scale;

      if (goldBoost > 0.25) {
        ctx.fillStyle = `rgba(255, 228, 148, ${Math.min(1, 0.55 + goldBoost * 0.45)})`;
      } else {
        // Interpolate pure sparkling ivory-white toward dusty lavender-slate
        const purity = Math.max(0.18, 1 - dust * 0.82);
        const cr = Math.round(135 + 120 * purity);
        const cg = Math.round(125 + 122 * purity);
        const cb = Math.round(165 + 68 * purity);
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${b.baseBrightness * shimmer * (0.45 + 0.55 * purity)})`;
      }

      const sz = b.size * (1 + goldBoost * 0.55);
      ctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
    }
  }

  private drawPropellers(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    ctx.save();
    for (const p of sim.propellers) {
      const x = cx + Math.cos(p.theta) * p.r * scale;
      const y = cy + Math.sin(p.theta) * p.r * scale;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.theta + Math.PI * 0.5);
      ctx.strokeStyle = 'rgba(255, 244, 212, 0.62)';
      ctx.lineWidth = 1.6;
      const len = p.size * scale;
      // Twin S-shaped propeller lobes
      ctx.beginPath();
      ctx.moveTo(-len, -2.5);
      ctx.quadraticCurveTo(-len * 0.3, -4, 0, 0);
      ctx.quadraticCurveTo(len * 0.3, 4, len, 2.5);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawIceWaveWakes(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    ctx.save();
    for (const def of MOON_CATALOG) {
      const moon = sim.moons[def.id];
      if (!moon.placed) continue;

      const innerEdgeR = moon.r - 0.022;
      const outerEdgeR = moon.r + 0.022;

      // Draw scalloped vertical ice-wave wake along inner edge (leading) and outer edge (trailing)
      this.drawSingleWaveEdge(ctx, moon, innerEdgeR, 1, def.wakeStrength, sim.simTime, cx, cy, scale);
      this.drawSingleWaveEdge(ctx, moon, outerEdgeR, -1, def.wakeStrength, sim.simTime, cx, cy, scale);

      // Towering glowing vertical golden ridge when tension builds near an edge!
      if (moon.tension > 0.08) {
        const ridgeR = moon.nearestEdgeR * scale;
        const pulse = 0.6 + 0.4 * Math.sin(moon.ridgePulsePhase);
        const ridgeArc = 0.14 + moon.tension * 0.24;
        const ridgeLift = (6 + moon.tension * 18) * (0.85 + pulse * 0.25);

        ctx.save();
        ctx.shadowColor = '#ffd76b';
        ctx.shadowBlur = 14 + moon.tension * 20;
        ctx.strokeStyle = `rgba(255, 224, 128, ${0.35 + moon.tension * 0.65})`;
        ctx.lineWidth = 2.5 + moon.tension * 3.5;

        ctx.beginPath();
        const steps = 26;
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * 2 - 1; // -1..1
          const angle = moon.theta + u * ridgeArc;
          const bell = Math.cos(u * Math.PI * 0.5);
          const peak = bell * bell * ridgeLift * (0.7 + 0.3 * Math.sin(u * 10 + sim.simTime * 8));
          const rad = ridgeR + (moon.nearestEdgeR > moon.r ? peak : -peak);
          const px = cx + Math.cos(angle) * rad;
          const py = cy + Math.sin(angle) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  private drawSingleWaveEdge(
    ctx: CanvasRenderingContext2D,
    moon: ShepherdMoon,
    edgeR: number,
    direction: 1 | -1,
    strength: number,
    time: number,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    const arcSpan = 1.25;
    const segments = 56;
    const baseAmp = (0.008 + moon.edgeProximity * 0.011 + moon.tension * 0.008) * strength;

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= segments; i++) {
      const f = i / segments;
      const angle = moon.theta + direction * f * arcSpan;
      const envelope = Math.sin(Math.min(1, f * 5) * Math.PI * 0.5) * Math.exp(-f * 2.2);
      const wave = Math.sin(f * 26 - time * 3.5) * baseAmp * envelope;
      const rr = (edgeR + wave) * scale;
      const x = cx + Math.cos(angle) * rr;
      const y = cy + Math.sin(angle) * rr;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    const glowAlpha = 0.55 + moon.tension * 0.42;
    ctx.strokeStyle = moon.tension > 0.35
      ? `rgba(255, 224, 138, ${glowAlpha})`
      : `rgba(255, 249, 230, ${glowAlpha})`;
    ctx.lineWidth = 2.2 + moon.tension * 1.6;
    ctx.shadowColor = moon.tension > 0.35 ? '#f2c15a' : '#ffe8a8';
    ctx.shadowBlur = 10 + moon.tension * 12;
    ctx.stroke();

    // Subtle vertical ice-wave crest shimmer ticks for 3D height readability
    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(255, 238, 176, ${0.28 + moon.tension * 0.4})`;
    ctx.lineWidth = 1.2;
    for (let i = 4; i < segments; i += 5) {
      const f = i / segments;
      const angle = moon.theta + direction * f * arcSpan;
      const envelope = Math.sin(Math.min(1, f * 5) * Math.PI * 0.5) * Math.exp(-f * 2.2);
      const wave = Math.sin(f * 26 - time * 3.5) * baseAmp * envelope;
      if (Math.abs(wave) < 0.002) continue;
      const r0 = edgeR * scale;
      const r1 = (edgeR + wave * 1.45) * scale;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
      ctx.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawResonanceRipples(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    ctx.save();
    for (const rip of sim.ripples) {
      const progress = rip.age / rip.maxAge;
      const alpha = Math.max(0, (1 - progress) * (1 - progress * 0.3));

      const drawRing = (rNorm: number, widthPx: number) => {
        if (rNorm < SATURN_RADIUS + 0.03 || rNorm > 0.98) return;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, rNorm * scale, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 228, 138, ${alpha * 0.9})`;
        ctx.lineWidth = widthPx;
        ctx.shadowColor = '#ffd66b';
        ctx.shadowBlur = 18;
        ctx.stroke();

        // Inner crisp ivory harmonic echo
        ctx.beginPath();
        ctx.arc(cx, cy, (rNorm - 0.012) * scale, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 250, 235, ${alpha * 0.48})`;
        ctx.lineWidth = Math.max(1, widthPx * 0.45);
        ctx.stroke();
        ctx.restore();
      };

      drawRing(rip.outerWaveR, 3.6 * (1 - progress * 0.5));
      drawRing(rip.innerWaveR, 2.8 * (1 - progress * 0.5));
    }
    ctx.restore();
  }

  private drawSaturnShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number): void {
    // Subtle planetary shadow cast onto the upper-right rings
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI * 0.22);
    const shadowGrad = ctx.createLinearGradient(0, 0, scale * 0.95, 0);
    shadowGrad.addColorStop(0, 'rgba(4, 6, 18, 0.72)');
    shadowGrad.addColorStop(0.75, 'rgba(4, 6, 18, 0.48)');
    shadowGrad.addColorStop(1, 'rgba(4, 6, 18, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.rect(0, -SATURN_RADIUS * scale * 0.96, scale * 0.94, SATURN_RADIUS * scale * 1.92);
    ctx.fill();
    ctx.restore();
  }

  private drawShepherdMoons(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    ctx.save();
    for (const def of MOON_CATALOG) {
      const moon = sim.moons[def.id];
      if (!moon.placed) continue;

      const x = cx + Math.cos(moon.theta) * moon.r * scale;
      const y = cy + Math.sin(moon.theta) * moon.r * scale;
      const isSelected = sim.selectedMoon === def.id;
      const baseRadius = def.id === 'prometheus' ? 7.5 : def.id === 'pan' ? 6.5 : 5.5;

      // Tension arc ring around the moon
      if (moon.tension > 0.03) {
        ctx.beginPath();
        ctx.arc(x, y, baseRadius + 9, -Math.PI * 0.5, -Math.PI * 0.5 + moon.tension * Math.PI * 2);
        ctx.strokeStyle = moon.tension >= 0.72 ? '#ffe48a' : '#f2c15a';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ffd66b';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Selection halo
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(x, y, baseRadius + 5.5, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 245, 212, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Moon body
      ctx.save();
      ctx.shadowColor = moon.tension > 0.4 ? '#ffe082' : def.glowColor;
      ctx.shadowBlur = 12 + moon.tension * 14;
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(x, y, baseRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Clean diegetic label
      ctx.font = '700 12px ChakraPetch, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(8, 12, 32, 0.78)';
      const label = def.name;
      const tw = ctx.measureText(label).width + 10;
      ctx.fillRect(x - tw * 0.5, y - baseRadius - 24, tw, 17);
      ctx.fillStyle = moon.tension >= 0.72 ? '#ffe48a' : '#f8f2e2';
      ctx.fillText(label, x, y - baseRadius - 11);
    }
    ctx.restore();
  }

  private drawSaturnGlobe(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    time: number,
  ): void {
    const r = SATURN_RADIUS * scale;
    ctx.save();

    // Soft golden atmospheric aura
    const aura = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.24);
    aura.addColorStop(0, 'rgba(242, 193, 90, 0.28)');
    aura.addColorStop(1, 'rgba(242, 193, 90, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.24, 0, Math.PI * 2);
    ctx.fill();

    // Clip to planet disc
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Ivory-gold atmospheric base gradient
    const base = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.28, r * 0.1, cx, cy, r * 1.15);
    base.addColorStop(0, '#fff7e0');
    base.addColorStop(0.42, '#e8cb8b');
    base.addColorStop(0.78, '#b58d4f');
    base.addColorStop(1, '#3b2e3d');
    ctx.fillStyle = base;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Subtle concentric polar atmospheric bands (top-down view of Saturn's pole!)
    const bandRadii = [0.84, 0.68, 0.52, 0.35];
    bandRadii.forEach((br, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r * br, 0, Math.PI * 2);
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(255, 248, 224, 0.22)' : 'rgba(122, 92, 54, 0.22)';
      ctx.lineWidth = r * 0.085;
      ctx.stroke();
    });

    // Iconic North Polar Hexagon!
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.04);
    ctx.beginPath();
    const hexR = r * 0.24;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const hx = Math.cos(a) * hexR;
      const hy = Math.sin(a) * hexR;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(142, 197, 255, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = 'rgba(54, 78, 128, 0.32)';
    ctx.fill();
    ctx.restore();

    // Soft crescent night-side shadow matching the ring shadow angle
    const nightGrad = ctx.createLinearGradient(cx - r * 0.6, cy + r * 0.6, cx + r * 0.9, cy - r * 0.8);
    nightGrad.addColorStop(0, 'rgba(6, 9, 24, 0)');
    nightGrad.addColorStop(0.55, 'rgba(6, 9, 24, 0.14)');
    nightGrad.addColorStop(1, 'rgba(6, 9, 24, 0.72)');
    ctx.fillStyle = nightGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.restore();

    // Crisp rim outline
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 236, 178, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  private drawZoneLabels(
    ctx: CanvasRenderingContext2D,
    sim: RingSimulation,
    cx: number,
    cy: number,
    scale: number,
  ): void {
    ctx.save();
    ctx.font = '700 11px SpaceMono, monospace';
    ctx.textAlign = 'center';

    const labels = [
      { text: 'CASSINI DIV.', r: 0.582, angle: -Math.PI * 0.68, highlight: false },
      { text: 'ENCKE GAP', r: 0.746, angle: Math.PI * 0.22, highlight: sim.missionStep === 1 },
      { text: 'KEELER GAP', r: 0.836, angle: Math.PI * 0.78, highlight: sim.missionStep === 2 },
      { text: 'F RING', r: 0.912, angle: -Math.PI * 0.25, highlight: false },
    ];

    for (const lbl of labels) {
      const x = cx + Math.cos(lbl.angle) * lbl.r * scale;
      const y = cy + Math.sin(lbl.angle) * lbl.r * scale;
      const tw = ctx.measureText(lbl.text).width + 10;

      ctx.fillStyle = lbl.highlight ? 'rgba(54, 42, 16, 0.88)' : 'rgba(9, 14, 34, 0.72)';
      ctx.fillRect(x - tw * 0.5, y - 9, tw, 16);
      if (lbl.highlight) {
        ctx.strokeStyle = 'rgba(255, 225, 143, 0.8)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - tw * 0.5, y - 9, tw, 16);
      }

      ctx.fillStyle = lbl.highlight ? '#ffe48a' : 'rgba(224, 218, 205, 0.82)';
      ctx.fillText(lbl.text, x, y + 3);
    }
    ctx.restore();
  }
}
