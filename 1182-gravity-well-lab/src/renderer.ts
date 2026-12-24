import {
  FunnelMetrics,
  Point2D,
  ProbeState,
  TrajectoryPreview,
  WorldData,
} from './types';
import { getLaunchOrigin, sampleFunnelY } from './physics';
import { formatGravity, formatSpeed } from './worlds';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Star {
  xNorm: number;
  yNorm: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
}

export interface RenderContextState {
  width: number;
  height: number;
  isCompact: boolean;
  time: number;
  world: WorldData;
  metrics: FunnelMetrics;
  compareWorld: WorldData | null;
  compareMetrics: FunnelMetrics | null;
  preview: TrajectoryPreview;
  probe: ProbeState;
  particles: Particle[];
  isDraggingAim: boolean;
  dragPointer: Point2D | null;
  escapeFlash: number;
}

export class GravityWellRenderer {
  private stars: Star[] = [];

  constructor() {
    // Deterministic starfield
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        xNorm: rand(),
        yNorm: rand(),
        size: 0.7 + rand() * 1.6,
        alpha: 0.25 + rand() * 0.65,
        twinkleSpeed: 0.8 + rand() * 2.2,
        phase: rand() * Math.PI * 2,
      });
    }
  }

  public render(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
    const { width, height, time, world, metrics } = state;

    // 1. Deep space backdrop
    this.drawBackdrop(ctx, width, height, time, world);

    // 2. Subtle engineering coordinate grid
    this.drawSpaceGrid(ctx, width, height, metrics);

    // 3. Optional ghost comparison funnel (drawn behind primary for clarity)
    if (state.compareWorld && state.compareMetrics) {
      this.drawComparisonFunnel(ctx, state.compareWorld, state.compareMetrics, state.isCompact);
    }

    // 4. Primary 2D side-on gravitational funnel wireframe
    this.drawFunnelWireframe(ctx, world, metrics, time, state.isCompact);

    // 5. Planet / Moon / Comet core at funnel center
    this.drawWorldCore(ctx, world, metrics, time);

    // 6. Live trajectory preview arc (shifts glowing green when v >= v_esc)
    if (state.probe.phase === 'ready' || state.probe.phase === 'captured') {
      this.drawTrajectoryPreview(ctx, state.preview, metrics, time, state.isCompact);
    }

    // 7. Drag-to-aim reticle if user is dragging
    if (state.isDraggingAim && state.dragPointer && state.probe.phase === 'ready') {
      this.drawDragAimGuide(ctx, metrics, state.dragPointer, state.preview);
    }

    // 8. Probe trail & animated probe sprite
    this.drawProbe(ctx, state.probe, state.preview, time);

    // 9. Thruster & escape particles
    this.drawParticles(ctx, state.particles);

    // 10. Escape celebration pulse ring
    if (state.escapeFlash > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(45, 255, 154, ${state.escapeFlash * 0.14})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number,
    world: WorldData,
  ): void {
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.25,
      20,
      width * 0.5,
      height * 0.55,
      Math.max(width, height) * 0.85,
    );
    grad.addColorStop(0, '#0b1730');
    grad.addColorStop(0.55, '#050b1a');
    grad.addColorStop(1, '#02040a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle colored nebula halo tinted by the active world
    const halo = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      10,
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.55,
    );
    halo.addColorStop(0, `${world.color}16`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    // Twinkling stars
    for (const s of this.stars) {
      const twinkle = 0.6 + 0.4 * Math.sin(time * s.twinkleSpeed + s.phase);
      ctx.fillStyle = `rgba(215, 235, 255, ${(s.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.xNorm * width, s.yNorm * height, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawSpaceGrid(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    metrics: FunnelMetrics,
  ): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(72, 130, 210, 0.07)';
    ctx.lineWidth = 1;
    const step = 48;

    // Vertical grid lines anchored from center
    for (let x = metrics.cx % step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    // Horizontal grid lines anchored from rimY
    for (let y = metrics.rimY % step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawComparisonFunnel(
    ctx: CanvasRenderingContext2D,
    world: WorldData,
    metrics: FunnelMetrics,
    isCompact: boolean,
  ): void {
    ctx.save();
    const compareColor = '#e879f9';

    // Outer dashed profile curve
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.72)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    const samples = 90;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const dx = -metrics.halfSpanX + t * metrics.halfSpanX * 2;
      const x = metrics.cx + dx;
      const y = sampleFunnelY(dx, metrics);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // A few faint horizontal contour rings for comparison depth
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    const ringFracs = [0.22, 0.5, 0.78];
    for (const frac of ringFracs) {
      const dx = metrics.halfSpanX * frac;
      const y = sampleFunnelY(dx, metrics);
      const ry = Math.max(4, dx * 0.08);
      ctx.beginPath();
      ctx.ellipse(metrics.cx, y, dx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Center comparison depth marker badge
    ctx.setLineDash([]);
    ctx.fillStyle = compareColor;
    ctx.beginPath();
    ctx.arc(metrics.cx, metrics.centerY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Label tag offset to the left of the funnel throat
    const tagX = Math.max(16, metrics.cx - Math.min(metrics.halfSpanX * 0.75, isCompact ? 135 : 220));
    const tagY = Math.min(metrics.centerY, metrics.rimY + metrics.depthPx - 4);
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tagX + 6, tagY);
    ctx.lineTo(metrics.cx - 8, metrics.centerY);
    ctx.stroke();

    ctx.font = `600 ${isCompact ? 11 : 12}px "Space Mono", monospace`;
    const label = `COMPARE: ${world.name.toUpperCase()} (${formatSpeed(world.escapeVelocityKmS)} · ${formatGravity(world.surfaceGravityG)})`;
    const textW = ctx.measureText(label).width;
    const bx = Math.max(10, tagX - textW * 0.5);
    const by = tagY - 12;

    ctx.fillStyle = 'rgba(30, 12, 42, 0.88)';
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.65)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, bx - 8, by - 11, textW + 16, 22, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f5d0fe';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx, by);

    ctx.restore();
  }

  private drawFunnelWireframe(
    ctx: CanvasRenderingContext2D,
    world: WorldData,
    metrics: FunnelMetrics,
    time: number,
    isCompact: boolean,
  ): void {
    ctx.save();

    // 1. Escape Horizon glowing reference line at rimY
    const horizonGrad = ctx.createLinearGradient(
      metrics.cx - metrics.halfSpanX,
      metrics.rimY,
      metrics.cx + metrics.halfSpanX,
      metrics.rimY,
    );
    horizonGrad.addColorStop(0, 'rgba(45, 255, 154, 0.04)');
    horizonGrad.addColorStop(0.5, 'rgba(45, 255, 154, 0.36)');
    horizonGrad.addColorStop(1, 'rgba(45, 255, 154, 0.04)');
    ctx.strokeStyle = horizonGrad;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(metrics.cx - metrics.halfSpanX * 1.08, metrics.rimY);
    ctx.lineTo(metrics.cx + metrics.halfSpanX * 1.08, metrics.rimY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Escape horizon label on left
    ctx.font = `600 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
    ctx.fillStyle = 'rgba(110, 245, 184, 0.85)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      '▲ ESCAPE HORIZON (0 GRAVITY BOUNDARY)',
      Math.max(14, metrics.cx - metrics.halfSpanX),
      metrics.rimY - 6,
    );

    // 2. Soft translucent funnel volume fill
    const fillGrad = ctx.createLinearGradient(0, metrics.rimY, 0, metrics.centerY);
    fillGrad.addColorStop(0, `${world.color}06`);
    fillGrad.addColorStop(0.65, `${world.color}16`);
    fillGrad.addColorStop(1, `${world.color}32`);
    ctx.fillStyle = fillGrad;
    ctx.beginPath();
    const profileSteps = 96;
    ctx.moveTo(metrics.cx - metrics.halfSpanX, metrics.rimY);
    for (let i = 0; i <= profileSteps; i++) {
      const dx = -metrics.halfSpanX + (i / profileSteps) * metrics.halfSpanX * 2;
      ctx.lineTo(metrics.cx + dx, sampleFunnelY(dx, metrics));
    }
    ctx.lineTo(metrics.cx + metrics.halfSpanX, metrics.rimY);
    ctx.closePath();
    ctx.fill();

    // 3. Horizontal 3D-projected contour rings down the funnel
    const ringCount = isCompact ? 8 : 11;
    for (let i = 1; i <= ringCount; i++) {
      const u = i / ringCount;
      // Non-linear spacing so rings bunch near the throat like contour lines
      const radiusX = metrics.halfSpanX * Math.pow(u, 1.35);
      const y = sampleFunnelY(radiusX, metrics);
      const radiusY = Math.max(3, radiusX * 0.085);
      const alpha = 0.14 + (1 - u) * 0.34;

      ctx.strokeStyle = this.hexToRgba(world.color, alpha);
      ctx.lineWidth = i === ringCount ? 1.4 : 1;
      ctx.beginPath();
      ctx.ellipse(metrics.cx, y, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Radial meridian wireframe lines sweeping into the throat
    const meridians = isCompact ? 10 : 14;
    for (let m = 0; m < meridians; m++) {
      const theta = (m / meridians) * Math.PI * 2 + time * 0.035;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      // Front meridians brighter, back meridians dimmer for 3D depth
      const depthAlpha = sinT >= 0 ? 0.32 : 0.12;
      ctx.strokeStyle = this.hexToRgba(world.color, depthAlpha);
      ctx.lineWidth = sinT >= 0 ? 1.1 : 0.8;

      ctx.beginPath();
      const segs = 22;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const r = metrics.halfSpanX * Math.pow(u, 1.35);
        const x = metrics.cx + cosT * r;
        const baseY = sampleFunnelY(r, metrics);
        const y = baseY + sinT * Math.max(3, r * 0.085);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 5. Crisp glowing side-on silhouette edges of the funnel
    ctx.save();
    ctx.strokeStyle = world.color;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = world.color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let i = 0; i <= profileSteps; i++) {
      const dx = -metrics.halfSpanX + (i / profileSteps) * metrics.halfSpanX * 2;
      const x = metrics.cx + dx;
      const y = sampleFunnelY(dx, metrics);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // 6. Vertical well-depth gauge bracket on the left
    const gaugeX = Math.max(16, metrics.cx - metrics.halfSpanX + 10);
    ctx.strokeStyle = this.hexToRgba(world.color, 0.45);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gaugeX, metrics.rimY);
    ctx.lineTo(gaugeX, metrics.centerY);
    ctx.moveTo(gaugeX - 5, metrics.rimY);
    ctx.lineTo(gaugeX + 5, metrics.rimY);
    ctx.moveTo(gaugeX - 5, metrics.centerY);
    ctx.lineTo(gaugeX + 5, metrics.centerY);
    ctx.stroke();

    ctx.fillStyle = this.hexToRgba(world.color, 0.9);
    ctx.font = `600 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const midY = (metrics.rimY + metrics.centerY) * 0.5;
    ctx.fillText(
      `v_esc ${formatSpeed(world.escapeVelocityKmS)}`,
      gaugeX + 8,
      Math.max(metrics.rimY + 14, midY),
    );

    ctx.restore();
  }

  private drawWorldCore(
    ctx: CanvasRenderingContext2D,
    world: WorldData,
    metrics: FunnelMetrics,
    time: number,
  ): void {
    const { cx, centerY, coreRadius } = metrics;
    ctx.save();

    // Pulsing gravity aura
    const pulse = 1 + 0.08 * Math.sin(time * 2.6);
    const aura = ctx.createRadialGradient(
      cx,
      centerY,
      coreRadius * 0.4,
      cx,
      centerY,
      coreRadius * 2.6 * pulse,
    );
    aura.addColorStop(0, this.hexToRgba(world.color, 0.5));
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, centerY, coreRadius * 2.6 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Saturn's iconic rings (back half)
    if (world.id === 'saturn') {
      ctx.strokeStyle = 'rgba(245, 208, 128, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, centerY, coreRadius * 2.05, coreRadius * 0.5, -0.18, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // Core sphere
    const sphereGrad = ctx.createRadialGradient(
      cx - coreRadius * 0.35,
      centerY - coreRadius * 0.35,
      coreRadius * 0.15,
      cx,
      centerY,
      coreRadius,
    );
    sphereGrad.addColorStop(0, '#ffffff');
    sphereGrad.addColorStop(0.28, world.coreColor);
    sphereGrad.addColorStop(1, '#0f172a');

    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    if (world.id === 'comet67p' || world.id === 'phobos') {
      // Slightly lumpy potato-like body for comet/asteroid moon
      ctx.ellipse(cx, centerY, coreRadius * 1.12, coreRadius * 0.85, 0.25, 0, Math.PI * 2);
    } else {
      ctx.arc(cx, centerY, coreRadius, 0, Math.PI * 2);
    }
    ctx.fill();

    // Subtle rim highlight
    ctx.strokeStyle = this.hexToRgba(world.color, 0.85);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Saturn's front ring
    if (world.id === 'saturn') {
      ctx.strokeStyle = 'rgba(245, 208, 128, 0.88)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, centerY, coreRadius * 2.05, coreRadius * 0.5, -0.18, 0, Math.PI);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawTrajectoryPreview(
    ctx: CanvasRenderingContext2D,
    preview: TrajectoryPreview,
    metrics: FunnelMetrics,
    time: number,
    isCompact: boolean,
  ): void {
    const pts = preview.ascentPoints;
    if (pts.length < 2) return;

    ctx.save();

    if (preview.willEscape) {
      // GLOWING EMERALD GREEN ESCAPE ARC!
      const glowColor = '#2dff9a';

      // Outer wide neon bloom
      ctx.strokeStyle = 'rgba(45, 255, 154, 0.28)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      // Core bright green trajectory line
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 3;
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      // Animated energy pulses traveling along the escape arc
      ctx.shadowBlur = 8;
      for (let k = 0; k < 4; k++) {
        const t = ((time * 0.65 + k * 0.25) % 1) * (pts.length - 1);
        const idx = Math.floor(t);
        const frac = t - idx;
        const p0 = pts[idx];
        const p1 = pts[Math.min(pts.length - 1, idx + 1)];
        const px = p0.x + (p1.x - p0.x) * frac;
        const py = p0.y + (p1.y - p0.y) * frac;

        ctx.fillStyle = '#d9ffec';
        ctx.beginPath();
        ctx.arc(px, py, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Escape horizon crossing reticle & badge
      if (preview.escapeCrossPoint) {
        const cp = preview.escapeCrossPoint;
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, 7 + Math.sin(time * 5) * 1.5, 0, Math.PI * 2);
        ctx.stroke();

        const badgeText = `ESCAPE LOCK · ${preview.efficiencyLabel}`;
        ctx.font = `700 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
        const tw = ctx.measureText(badgeText).width;
        const bx = Math.min(metrics.cx + metrics.halfSpanX - tw - 16, cp.x + 14);
        const by = Math.max(24, cp.y - 16);

        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(4, 34, 22, 0.9)';
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = 1.2;
        this.roundRect(ctx, bx - 8, by - 11, tw + 16, 22, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#7dffbf';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, bx, by);
      }
    } else {
      // SUB-ESCAPE AMBER / ORANGE ARC + SLIDE-BACK RETURN PATH
      const ascentColor = '#ff9f43';
      const slideColor = '#ff5e57';

      // Ascent curve
      ctx.strokeStyle = ascentColor;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = ascentColor;
      ctx.shadowBlur = 8;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 28;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      // Slide-back curve along funnel wall back to center
      if (preview.slideBackPoints.length > 1) {
        ctx.strokeStyle = 'rgba(255, 94, 87, 0.72)';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 0;
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = -time * 18;
        ctx.beginPath();
        preview.slideBackPoints.forEach((p, idx) =>
          idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y),
        );
        ctx.stroke();
      }

      // Apex turnaround marker
      ctx.setLineDash([]);
      const ap = preview.apexPoint;
      ctx.fillStyle = slideColor;
      ctx.beginPath();
      ctx.arc(ap.x, ap.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      const pct = Math.round(preview.ratio * 100);
      const label = `FALLS BACK (${pct}% v_esc)`;
      ctx.font = `600 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
      const tw = ctx.measureText(label).width;
      const bx = Math.min(metrics.cx + metrics.halfSpanX - tw - 12, ap.x + 10);
      const by = Math.max(metrics.rimY + 14, ap.y - 12);

      ctx.fillStyle = 'rgba(38, 16, 12, 0.88)';
      ctx.strokeStyle = 'rgba(255, 159, 67, 0.75)';
      ctx.lineWidth = 1;
      this.roundRect(ctx, bx - 7, by - 10, tw + 14, 20, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffd099';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx, by);
    }

    ctx.restore();
  }

  private drawDragAimGuide(
    ctx: CanvasRenderingContext2D,
    metrics: FunnelMetrics,
    pointer: Point2D,
    preview: TrajectoryPreview,
  ): void {
    const origin = getLaunchOrigin(metrics);
    ctx.save();
    const color = preview.willEscape ? '#2dff9a' : '#38bdf8';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(pointer.x, pointer.y);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawProbe(
    ctx: CanvasRenderingContext2D,
    probe: ProbeState,
    preview: TrajectoryPreview,
    time: number,
  ): void {
    ctx.save();

    // Glowing flight trail
    if (probe.trail.length > 1) {
      const trailColor =
        probe.phase === 'sliding_back' || probe.phase === 'captured'
          ? 'rgba(255, 118, 92,'
          : probe.willEscape
          ? 'rgba(45, 255, 154,'
          : 'rgba(255, 175, 64,';

      for (let i = 1; i < probe.trail.length; i++) {
        const alpha = (i / probe.trail.length) * 0.85;
        ctx.strokeStyle = `${trailColor} ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5 + (i / probe.trail.length) * 3.2;
        ctx.beginPath();
        ctx.moveTo(probe.trail[i - 1].x, probe.trail[i - 1].y);
        ctx.lineTo(probe.trail[i].x, probe.trail[i].y);
        ctx.stroke();
      }
    }

    // Probe body
    ctx.translate(probe.x, probe.y);
    const drawAngle =
      probe.phase === 'ready'
        ? -(probe.launchAngleDeg * Math.PI) / 180
        : probe.angleRad;
    ctx.rotate(drawAngle);

    // Thruster flame during ascent
    if (probe.phase === 'ascending') {
      const flicker = 8 + Math.sin(time * 65) * 4;
      const flameGrad = ctx.createLinearGradient(-6, 0, -14 - flicker, 0);
      flameGrad.addColorStop(0, '#ffffff');
      flameGrad.addColorStop(0.35, probe.willEscape ? '#2dff9a' : '#ff9f43');
      flameGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(-5, -3.5);
      ctx.lineTo(-14 - flicker, 0);
      ctx.lineTo(-5, 3.5);
      ctx.closePath();
      ctx.fill();
    }

    // Solar panel wings
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-3, -10, 4, 20);

    // Sleek triangular nose cone
    const bodyColor =
      probe.phase === 'ready' && preview.willEscape
        ? '#2dff9a'
        : probe.phase === 'sliding_back'
        ? '#ff7675'
        : '#f8fafc';
    ctx.fillStyle = bodyColor;
    ctx.shadowColor = bodyColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-6, -5.5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-6, 5.5);
    ctx.closePath();
    ctx.fill();

    // Cockpit sensor dot
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(2, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    ctx.save();
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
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

  private hexToRgba(hex: string, alpha: number): string {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
  }
}
