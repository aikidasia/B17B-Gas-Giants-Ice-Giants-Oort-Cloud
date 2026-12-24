import { FluidTankSim } from '../sim/fluidSim';
import type { ViewMode, WaveAnalysis } from '../types';

export interface LayoutInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export class TankRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImage.src = 'assets/bg_observatory.png';
    this.resize();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public render(
    sim: FluidTankSim,
    analysis: WaveAnalysis,
    viewMode: ViewMode,
    insets: LayoutInsets,
    isTitleScreen: boolean
  ): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Background observatory plate
    this.drawBackground(ctx, w, h);

    // 2. Compute safe playable stage rect between top HUD & bottom console
    const padX = Math.max(12, insets.left);
    const padR = Math.max(12, insets.right);
    const topY = isTitleScreen ? 16 : Math.max(16, insets.top + 8);
    const botY = isTitleScreen ? h - 16 : Math.min(h - 16, h - insets.bottom - 8);
    const stageW = Math.max(200, w - padX - padR);
    const stageH = Math.max(140, botY - topY);

    if (isTitleScreen || viewMode === 'top') {
      const cx = padX + stageW * 0.5;
      const cy = topY + stageH * 0.48;
      const radius = Math.max(54, Math.min(stageW * 0.42, (stageH - 28) * 0.43));
      this.drawTopDownTank(ctx, sim, analysis, cx, cy, radius, !isTitleScreen);
      return;
    }

    if (viewMode === 'side') {
      const panelW = Math.min(stageW * 0.94, 860);
      const panelH = Math.min(stageH * 0.92, 460);
      const px = padX + (stageW - panelW) * 0.5;
      const py = topY + (stageH - panelH) * 0.5;
      this.drawSideOscilloscope(ctx, sim, analysis, px, py, panelW, panelH);
      return;
    }

    // Split view: adapt automatically to portrait vs. landscape
    const isPortrait = stageH > stageW * 1.05;
    if (isPortrait) {
      const tankAreaH = stageH * 0.57;
      const cx = padX + stageW * 0.5;
      const cy = topY + tankAreaH * 0.47;
      const radius = Math.max(48, Math.min(stageW * 0.40, (tankAreaH - 22) * 0.42));
      this.drawTopDownTank(ctx, sim, analysis, cx, cy, radius, true);

      const oscY = topY + tankAreaH + 6;
      const oscH = Math.max(92, stageH - tankAreaH - 6);
      this.drawSideOscilloscope(ctx, sim, analysis, padX, oscY, stageW, oscH);
    } else {
      const gap = Math.min(20, stageW * 0.025);
      const leftW = stageW * 0.52;
      const rightW = stageW - leftW - gap;

      const cx = padX + leftW * 0.5;
      const cy = topY + stageH * 0.475;
      const radius = Math.max(56, Math.min(leftW * 0.43, (stageH - 28) * 0.43));
      this.drawTopDownTank(ctx, sim, analysis, cx, cy, radius, true);

      const oscH = Math.min(stageH * 0.90, Math.max(170, radius * 1.92));
      const oscY = topY + (stageH - oscH) * 0.5;
      this.drawSideOscilloscope(ctx, sim, analysis, padX + leftW + gap, oscY, rightW, oscH);
    }
  }

  private drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    grad.addColorStop(0, '#0a2d33');
    grad.addColorStop(0.55, '#061c21');
    grad.addColorStop(1, '#030e11');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (this.bgLoaded && this.bgImage.naturalWidth > 0) {
      const imgRatio = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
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
      ctx.save();
      ctx.globalAlpha = 0.46;
      ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
      ctx.restore();
    }
  }

  private drawTopDownTank(
    ctx: CanvasRenderingContext2D,
    sim: FluidTankSim,
    analysis: WaveAnalysis,
    cx: number,
    cy: number,
    radius: number,
    showCaption = true
  ): void {
    ctx.save();

    // Subtle outer laboratory glow
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.18);
    halo.addColorStop(0, analysis.isLocked ? 'rgba(242, 193, 78, 0.28)' : 'rgba(29, 138, 147, 0.22)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // Outer metallic acrylic tank bezel with rotating degree ticks
    const bezelR = radius * 1.07;
    ctx.beginPath();
    ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
    ctx.fillStyle = '#072227';
    ctx.fill();
    ctx.lineWidth = Math.max(2, radius * 0.022);
    ctx.strokeStyle = analysis.isLocked ? '#f2c14e' : 'rgba(212, 155, 53, 0.58)';
    ctx.stroke();

    // Rotating turntable degree ticks
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sim.tankAngle);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const major = i % 3 === 0;
      const r0 = radius * 1.015;
      const r1 = radius * (major ? 1.062 : 1.042);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.strokeStyle = major ? 'rgba(242, 193, 78, 0.72)' : 'rgba(77, 224, 216, 0.32)';
      ctx.lineWidth = major ? 1.6 : 1;
      ctx.stroke();
    }
    ctx.restore();

    // Clip to fluid interior
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    // Deep fluid base gradient (teal outer atmosphere -> warm golden-ochre inner polar core)
    const fluidGrad = ctx.createRadialGradient(cx, cy, radius * 0.04, cx, cy, radius);
    const goldBoost = 0.25 + sim.smoothCoherence * 0.45;
    fluidGrad.addColorStop(0, '#f2c14e');
    fluidGrad.addColorStop(0.14, '#c78b2a');
    fluidGrad.addColorStop(0.36, '#387e7d');
    fluidGrad.addColorStop(0.56, `rgba(212, 155, 53, ${0.42 + goldBoost * 0.35})`);
    fluidGrad.addColorStop(0.74, '#0e4d52');
    fluidGrad.addColorStop(1, '#052228');
    ctx.fillStyle = fluidGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // Draw nested polygonal Rossby atmospheric fluid bands (back-to-front)
    const bandConfigs = [
      { rNorm: 0.86, fill: 'rgba(11, 56, 62, 0.55)', stroke: 'rgba(29, 138, 147, 0.25)', lw: 1.5 },
      { rNorm: 0.72, fill: 'rgba(18, 88, 94, 0.52)', stroke: 'rgba(77, 224, 216, 0.32)', lw: 1.8 },
      { rNorm: 0.60, fill: 'rgba(212, 155, 53, 0.32)', stroke: 'rgba(242, 193, 78, 0.78)', lw: 2.8 },
      { rNorm: 0.53, fill: 'rgba(242, 193, 78, 0.24)', stroke: 'rgba(255, 226, 153, 0.92)', lw: 3.2 },
      { rNorm: 0.43, fill: 'rgba(21, 96, 102, 0.56)', stroke: 'rgba(77, 224, 216, 0.38)', lw: 1.8 },
      { rNorm: 0.28, fill: 'rgba(166, 114, 34, 0.45)', stroke: 'rgba(242, 193, 78, 0.45)', lw: 1.4 }
    ];

    const steps = 128;
    for (const band of bandConfigs) {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const r = radius * band.rNorm * sim.polygonRadiusFactor(theta, band.rNorm);
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = band.fill;
      ctx.fill();
      ctx.strokeStyle = band.stroke;
      ctx.lineWidth = band.lw * (0.65 + sim.smoothCoherence * 0.55);
      ctx.stroke();
    }

    // Counter-rotating corner eddies (outer vortices nestled along the polygon faces)
    const eddyCount = Math.max(3, Math.round(sim.smoothSides));
    if (sim.smoothCoherence > 0.32) {
      const eddyAlpha = Math.min(0.65, (sim.smoothCoherence - 0.3) * 0.9);
      for (let k = 0; k < eddyCount; k++) {
        const theta = sim.wavePhase + ((k + 0.5) / eddyCount) * Math.PI * 2;
        const rCenter = radius * 0.71;
        const ex = cx + Math.cos(theta) * rCenter;
        const ey = cy + Math.sin(theta) * rCenter;
        const er = radius * (0.095 - eddyCount * 0.005);

        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(-sim.time * 2.2 + k);
        ctx.strokeStyle = `rgba(77, 224, 216, ${eddyAlpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(6, er), 0.3, Math.PI * 1.65);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(3, er * 0.52), 1.2, Math.PI * 2.3);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Advected fluid tracer particles (velocity-stretched golden & teal streaks)
    for (let i = 0; i < sim.particles.length; i++) {
      const p = sim.particles[i];
      const rFactor = sim.polygonRadiusFactor(p.angle, p.radiusNorm);
      const r = radius * p.radiusNorm * rFactor;
      const x = cx + Math.cos(p.angle) * r;
      const y = cy + Math.sin(p.angle) * r;

      const trailAngle = p.angle - (0.045 + (sim.params.shear / 100) * 0.055) * (p.band === 2 ? 1.45 : 0.85);
      const rPrev = radius * p.radiusNorm * sim.polygonRadiusFactor(trailAngle, p.radiusNorm);
      const px = cx + Math.cos(trailAngle) * rPrev;
      const py = cy + Math.sin(trailAngle) * rPrev;

      // Color blend between deep teal (#1D8A93 / #4DE0D8) and golden-ochre (#D49B35 / #F2C14E)
      const isGold = p.hueMix > 0.52;
      const alpha = p.alpha * (p.band === 2 ? 0.92 : 0.68);
      ctx.strokeStyle = isGold
        ? `rgba(242, 193, 78, ${alpha})`
        : `rgba(77, 224, 216, ${alpha * 0.82})`;
      ctx.lineWidth = p.size * (radius / 210);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // Central North-Pole Hurricane Eye
    const eyeR = radius * 0.14;
    const eyeGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, eyeR);
    eyeGrad.addColorStop(0, '#3a1f08');
    eyeGrad.addColorStop(0.45, '#d49b35');
    eyeGrad.addColorStop(0.78, '#f2c14e');
    eyeGrad.addColorStop(1, 'rgba(242, 193, 78, 0)');
    ctx.fillStyle = eyeGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, eyeR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp golden polygon vertex overlay when locking / locked
    if (analysis.lockProgress > 0.15 || analysis.isLocked) {
      const overlayAlpha = analysis.isLocked ? 0.85 : analysis.lockProgress * 0.72;
      const m = Math.max(3, Math.round(sim.smoothSides));
      ctx.save();
      ctx.strokeStyle = `rgba(255, 233, 166, ${overlayAlpha})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      for (let k = 0; k <= m; k++) {
        const theta = sim.wavePhase + (k / m) * Math.PI * 2;
        const r = radius * 0.56 * sim.polygonRadiusFactor(theta, 0.56);
        const vx = cx + Math.cos(theta) * r;
        const vy = cy + Math.sin(theta) * r;
        if (k === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw vertex nodes
      for (let k = 0; k < m; k++) {
        const theta = sim.wavePhase + (k / m) * Math.PI * 2;
        const r = radius * 0.56 * sim.polygonRadiusFactor(theta, 0.56);
        ctx.fillStyle = `rgba(255, 240, 188, ${overlayAlpha})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(theta) * r, cy + Math.sin(theta) * r, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Expanding Lock-In Ripple Wave
    if (sim.ripple.active) {
      const p = sim.ripple.progress;
      const rWave = radius * (0.12 + p * 0.96);
      const fade = (1 - p) * (1 - p);
      ctx.save();
      ctx.strokeStyle = `rgba(242, 193, 78, ${fade * 0.95})`;
      ctx.lineWidth = 5 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.arc(cx, cy, rWave, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(77, 224, 216, ${fade * 0.85})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(4, rWave * 0.84), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle polar gridlines & glass rim sheen
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore(); // end interior clip

    // Lock-in progress arc around the bezel
    if (analysis.lockProgress > 0.01) {
      ctx.beginPath();
      ctx.arc(
        cx,
        cy,
        bezelR + 4,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * analysis.lockProgress
      );
      ctx.strokeStyle = analysis.isLocked ? '#5be3a8' : '#f2c14e';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Crisp label beneath top-down bezel if space permits
    if (showCaption) {
      const shortCap = radius < 110;
      ctx.font = `700 ${shortCap ? 10 : 11}px "Space Mono", monospace`;
      ctx.fillStyle = 'rgba(155, 196, 199, 0.85)';
      ctx.textAlign = 'center';
      ctx.fillText(
        shortCap
          ? `TOP-DOWN · ${analysis.detectedSides >= 3 ? `m = ${analysis.detectedSides}` : 'TUNING'}`
          : `TOP-DOWN ROTATING TANK · ${analysis.detectedSides >= 3 ? `m = ${analysis.detectedSides}` : 'TRANSITIONAL'}`,
        cx,
        cy + bezelR + 15
      );
    }

    ctx.restore();
  }

  private drawSideOscilloscope(
    ctx: CanvasRenderingContext2D,
    sim: FluidTankSim,
    analysis: WaveAnalysis,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    ctx.save();

    // Panel container
    const r = 12;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = 'rgba(5, 22, 26, 0.86)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = analysis.isLocked ? 'rgba(242, 193, 78, 0.78)' : 'rgba(77, 224, 216, 0.34)';
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 1, y + 1, w - 2, h - 2, r - 1);
    ctx.clip();

    // Subtle oscilloscope grid
    const gridStep = 24;
    ctx.strokeStyle = 'rgba(77, 224, 216, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = x + gridStep; gx < x + w; gx += gridStep) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y + gridStep; gy < y + h; gy += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }

    const compact = h < 165 || w < 300;
    const narrow = w < 300;
    const headerH = compact ? 22 : 28;

    // Header text + dimensionless telemetry (Ro, Re)
    ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
    ctx.fillStyle = '#4de0d8';
    ctx.textAlign = 'left';
    ctx.fillText(narrow ? 'SIDE-ON WAVE' : 'SIDE-ON TANK & ROSSBY OSCILLOSCOPE', x + 10, y + (compact ? 15 : 19));

    ctx.fillStyle = '#f2c14e';
    ctx.textAlign = 'right';
    ctx.fillText(
      narrow ? `Ro ${analysis.rossbyNumber.toFixed(2)}` : `Ro ${analysis.rossbyNumber.toFixed(2)}  Re ${analysis.reynoldsNumber}`,
      x + w - 10,
      y + (compact ? 15 : 19)
    );

    // Split panel vertically: top 52% = Side-On Rotating Tank Cross-Section, bottom 48% = Wave Oscilloscope
    const innerTop = y + headerH + 4;
    const innerH = h - headerH - 12;
    const crossH = innerH * 0.50;
    const waveTop = innerTop + crossH + 8;
    const waveH = innerH - crossH - 8;

    // --- A. Side-On Cylindrical Tank Cross-Section ---
    const tankW = Math.min(w - 36, crossH * 3.1);
    const tankX = x + (w - tankW) * 0.5;
    const tankY = innerTop + 4;
    const tankH = Math.max(36, crossH - 12);

    // Parabolic free surface due to centrifugal force (steeper when spinRate is higher)
    const spinNorm = sim.params.spinRate / 100;
    const dip = tankH * (0.08 + spinNorm * 0.34);
    const surfEdgeY = tankY + tankH * 0.24;

    ctx.beginPath();
    ctx.moveTo(tankX, surfEdgeY);
    ctx.quadraticCurveTo(tankX + tankW * 0.5, surfEdgeY + dip * 2, tankX + tankW, surfEdgeY);
    ctx.lineTo(tankX + tankW, tankY + tankH);
    ctx.lineTo(tankX, tankY + tankH);
    ctx.closePath();

    const waterGrad = ctx.createLinearGradient(tankX, tankY, tankX + tankW, tankY);
    waterGrad.addColorStop(0, 'rgba(14, 77, 82, 0.72)');
    waterGrad.addColorStop(0.24, 'rgba(212, 155, 53, 0.45)');
    waterGrad.addColorStop(0.5, 'rgba(242, 193, 78, 0.62)');
    waterGrad.addColorStop(0.76, 'rgba(212, 155, 53, 0.45)');
    waterGrad.addColorStop(1, 'rgba(14, 77, 82, 0.72)');
    ctx.fillStyle = waterGrad;
    ctx.fill();

    // Vertical Taylor-Proudman shear curtains inside the tank
    const colCount = 6;
    for (let i = 1; i < colCount; i++) {
      const frac = i / colCount;
      const cxCol = tankX + tankW * frac;
      const wobble = Math.sin(sim.time * 3 + i * 1.4) * (2 + sim.smoothTurbulence * 5);
      const u = (frac - 0.5) * 2; // -1..1
      const surfY = surfEdgeY + dip * (1 - u * u);
      ctx.beginPath();
      ctx.moveTo(cxCol + wobble, surfY + 2);
      ctx.lineTo(cxCol - wobble * 0.4, tankY + tankH - 2);
      ctx.strokeStyle = (i === 2 || i === 4)
        ? 'rgba(242, 193, 78, 0.65)'
        : 'rgba(77, 224, 216, 0.32)';
      ctx.lineWidth = (i === 2 || i === 4) ? 2 : 1.2;
      ctx.stroke();
    }

    // Parabolic surface highlight
    ctx.beginPath();
    ctx.moveTo(tankX, surfEdgeY);
    ctx.quadraticCurveTo(tankX + tankW * 0.5, surfEdgeY + dip * 2, tankX + tankW, surfEdgeY);
    ctx.strokeStyle = '#4de0d8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Acrylic tank walls & rotating base plate
    ctx.strokeStyle = 'rgba(242, 193, 78, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tankX, tankY);
    ctx.lineTo(tankX, tankY + tankH);
    ctx.lineTo(tankX + tankW, tankY + tankH);
    ctx.lineTo(tankX + tankW, tankY);
    ctx.stroke();

    // Inner shear ring indicator bar at bottom of tank
    const innerRingW = tankW * 0.52;
    ctx.fillStyle = 'rgba(242, 193, 78, 0.85)';
    ctx.fillRect(tankX + (tankW - innerRingW) * 0.5, tankY + tankH + 2, innerRingW, 4);

    // --- B. Rossby Wave Oscilloscope Trace ---
    const oscX = x + 14;
    const oscW = w - 28;
    const oscMidY = waveTop + waveH * 0.52;
    const oscAmpPx = Math.max(10, waveH * 0.38) * (0.28 + sim.smoothCoherence * 0.72);

    // Center baseline
    ctx.strokeStyle = 'rgba(155, 196, 199, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(oscX, oscMidY);
    ctx.lineTo(oscX + oscW, oscMidY);
    ctx.stroke();

    // Target ghost wave (subtle dashed reference in campaign mode)
    if (analysis.targetSides) {
      ctx.save();
      ctx.strokeStyle = 'rgba(77, 224, 216, 0.32)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const u = i / 96;
        const theta = u * Math.PI * 2;
        const val = Math.cos(analysis.targetSides * (theta - sim.wavePhase));
        const px = oscX + u * oscW;
        const py = oscMidY - val * Math.max(10, waveH * 0.34);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Live fluid wave trace
    ctx.save();
    ctx.strokeStyle = analysis.isLocked ? '#5be3a8' : '#f2c14e';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = analysis.isLocked ? 'rgba(91, 227, 168, 0.7)' : 'rgba(242, 193, 78, 0.65)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    const samples = 110;
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const theta = u * Math.PI * 2;
      const factor = (sim.polygonRadiusFactor(theta, 0.56) - 1) / Math.max(0.04, sim.smoothAmp);
      const px = oscX + u * oscW;
      const py = oscMidY - factor * oscAmpPx;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Bottom caption inside oscilloscope
    if (!compact) {
      ctx.font = '400 10px "Space Mono", monospace';
      ctx.fillStyle = 'rgba(155, 196, 199, 0.78)';
      ctx.textAlign = 'left';
      ctx.fillText('0°', oscX, waveTop + waveH - 2);
      ctx.textAlign = 'center';
      ctx.fillText(`WAVE TRACE (360° AZIMUTH) · COHERENCE ${Math.round(analysis.coherence * 100)}%`, oscX + oscW * 0.5, waveTop + waveH - 2);
      ctx.textAlign = 'right';
      ctx.fillText('360°', oscX + oscW, waveTop + waveH - 2);
    }

    ctx.restore(); // end panel clip
    ctx.restore();
  }
}
