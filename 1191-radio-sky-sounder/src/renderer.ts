import type { AtmosphericLayer, LayerMeasurement, MissionStage } from './types';

export interface RenderContextData {
  time: number;
  stage: MissionStage;
  layer: AtmosphericLayer;
  layerIndex: number;
  probeProgress: number; // 0..1 across stage
  filterValue: number; // 0..100
  specValue: number; // 0..100
  noiseLevel: number; // 0..1 (0 = clean)
  specMatch: number; // 0..1 (1 = exact)
  lockProgress: number; // 0..1
  signalLockReady: boolean;
  measurements: LayerMeasurement[];
  flashTimer: number; // >0 briefly after locking a layer
  topInset: number;
  bottomInset: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinkle: number;
}

interface RingParticle {
  t: number; // 0..1 along ring band
  offset: number; // perpendicular offset
  size: number;
  speed: number;
  alpha: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class SounderRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stars: Star[] = [];
  private ringParticles: RingParticle[] = [];
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private lastProbePos = { x: 0, y: 0 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.initParticles();
    this.resize();
  }

  private initParticles(): void {
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.4,
        alpha: 0.25 + Math.random() * 0.65,
        twinkle: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 64; i++) {
      this.ringParticles.push({
        t: Math.random(),
        offset: (Math.random() - 0.5) * 2,
        size: 1.4 + Math.random() * 3.6,
        speed: 0.08 + Math.random() * 0.14,
        alpha: 0.35 + Math.random() * 0.55,
      });
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
  }

  getProbePosition(): { x: number; y: number } {
    return this.lastProbePos;
  }

  render(data: RenderContextData): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep space backdrop
    const bgGrad = ctx.createRadialGradient(
      this.width * 0.32,
      this.height * 0.48,
      20,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.9
    );
    bgGrad.addColorStop(0, '#0a162b');
    bgGrad.addColorStop(0.55, '#060d1c');
    bgGrad.addColorStop(1, '#030710');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle starfield
    for (const s of this.stars) {
      const tw = 0.65 + 0.35 * Math.sin(data.time * 1.4 + s.twinkle);
      ctx.fillStyle = `rgba(210, 236, 255, ${(s.alpha * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Compute panel rects inside safe insets
    const pad = this.width < 600 ? 10 : 14;
    const safeTop = Math.max(88, data.topInset);
    const safeBottom = Math.max(116, data.bottomInset);
    const availH = Math.max(200, this.height - safeTop - safeBottom);
    const availW = Math.max(240, this.width - pad * 2);

    const isPortrait = this.height > this.width || this.width < 760;

    let limbRect: Rect;
    let scopeRect: Rect;
    let profileRect: Rect;

    if (!isPortrait) {
      const leftW = Math.floor(availW * 0.56);
      const rightW = availW - leftW - pad;
      const scopeH = Math.floor(availH * 0.53);
      const profileH = availH - scopeH - pad;

      limbRect = { x: pad, y: safeTop, w: leftW, h: availH };
      scopeRect = { x: pad + leftW + pad, y: safeTop, w: rightW, h: scopeH };
      profileRect = { x: pad + leftW + pad, y: safeTop + scopeH + pad, w: rightW, h: profileH };
    } else {
      const limbH = Math.floor(availH * 0.42);
      const scopeH = Math.floor(availH * 0.31);
      const profileH = availH - limbH - scopeH - pad * 2;

      limbRect = { x: pad, y: safeTop, w: availW, h: limbH };
      scopeRect = { x: pad, y: safeTop + limbH + pad, w: availW, h: scopeH };
      profileRect = { x: pad, y: safeTop + limbH + pad + scopeH + pad, w: availW, h: profileH };
    }

    this.drawLimbPanel(ctx, limbRect, data);
    this.drawOscilloscopePanel(ctx, scopeRect, data);
    this.drawProfilePanel(ctx, profileRect, data);

    // Subtle green lock confirmation flash
    if (data.flashTimer > 0) {
      ctx.fillStyle = `rgba(52, 245, 163, ${(data.flashTimer * 0.22).toFixed(3)})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }

  private drawPanelFrame(ctx: CanvasRenderingContext2D, r: Rect, title: string, accent: string): void {
    ctx.save();
    ctx.fillStyle = 'rgba(7, 15, 29, 0.78)';
    ctx.strokeStyle = 'rgba(56, 217, 245, 0.3)';
    ctx.lineWidth = 1.2;
    this.roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.stroke();

    // Header pill
    ctx.fillStyle = 'rgba(12, 26, 48, 0.9)';
    ctx.fillRect(r.x + 12, r.y + 8, Math.min(r.w - 24, 230), 20);
    ctx.fillStyle = accent;
    ctx.fillRect(r.x + 12, r.y + 8, 3, 20);

    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#d7eeff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, r.x + 21, r.y + 18.5);
    ctx.restore();
  }

  private drawLimbPanel(ctx: CanvasRenderingContext2D, r: Rect, data: RenderContextData): void {
    this.drawPanelFrame(
      ctx,
      r,
      `OCCULTATION VIEW · ${data.stage.planet.name.toUpperCase()} LIMB`,
      data.stage.planet.limbColor
    );

    ctx.save();
    this.roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
    ctx.clip();

    // Subtle scientific coordinate grid
    ctx.strokeStyle = 'rgba(56, 217, 245, 0.06)';
    ctx.lineWidth = 1;
    const gridStep = 40;
    for (let x = r.x + gridStep; x < r.x + r.w; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, r.y);
      ctx.lineTo(x, r.y + r.h);
      ctx.stroke();
    }
    for (let y = r.y + gridStep; y < r.y + r.h; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(r.x, y);
      ctx.lineTo(r.x + r.w, y);
      ctx.stroke();
    }

    const planet = data.stage.planet;
    // Planet center sits below the bottom-center-left of the panel so its curved limb arcs across the bottom
    const planetRadius = Math.max(r.w, r.h) * 0.82;
    const cx = r.x + r.w * 0.44;
    const cy = r.y + r.h + planetRadius * 0.72;
    const atmosThickness = Math.min(r.h * 0.34, 115);

    // Outer atmospheric glow halo
    const haloGrad = ctx.createRadialGradient(cx, cy, planetRadius * 0.96, cx, cy, planetRadius + atmosThickness * 1.45);
    haloGrad.addColorStop(0, planet.limbColor);
    haloGrad.addColorStop(0.28, planet.hazeInner);
    haloGrad.addColorStop(0.7, planet.hazeOuter);
    haloGrad.addColorStop(1, 'rgba(5, 10, 20, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, planetRadius + atmosThickness * 1.45, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(cx, cy);
    ctx.closePath();
    ctx.fill();

    // Concentric atmospheric layer guide arcs
    const layerCount = data.stage.layers.length;
    data.stage.layers.forEach((lyr, idx) => {
      const frac = Math.min(1, Math.max(0.08, lyr.altitudeKm / planet.maxAltitudeKm));
      const arcR = planetRadius + frac * atmosThickness;
      const isCurrent = idx === data.layerIndex;
      ctx.strokeStyle = isCurrent
        ? lyr.phenomenon === 'thermal_spike'
          ? 'rgba(255, 107, 107, 0.72)'
          : lyr.phenomenon === 'ring_scatter'
            ? 'rgba(191, 234, 255, 0.78)'
            : 'rgba(56, 217, 245, 0.65)'
        : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = isCurrent ? 2 : 1;
      ctx.setLineDash(isCurrent ? [6, 4] : [3, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, arcR, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Solid planetary disk with smooth limb-to-core atmospheric shading
    const diskGrad = ctx.createLinearGradient(cx, cy - planetRadius, cx, cy - planetRadius + r.h * 0.55);
    diskGrad.addColorStop(0, planet.coreColor);
    diskGrad.addColorStop(0.5, '#0d1422');
    diskGrad.addColorStop(1, '#060a14');
    ctx.fillStyle = diskGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, planetRadius, 0, Math.PI * 2);
    ctx.fill();

    // Crisp luminous planetary horizon rim
    ctx.strokeStyle = planet.limbColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, planetRadius, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Icy ring band & drifting particles (for Saturn ring layers or Pluto haze)
    if (planet.hasRings || data.layer.scatterIntensity > 0.35) {
      const ringAlpha = planet.hasRings ? 0.32 + data.layer.scatterIntensity * 0.45 : data.layer.scatterIntensity * 0.35;
      const ringY = cy - planetRadius - atmosThickness * 0.78;
      ctx.save();
      ctx.strokeStyle = `rgba(186, 234, 255, ${(ringAlpha * 0.6).toFixed(3)})`;
      ctx.lineWidth = planet.hasRings ? 18 : 10;
      ctx.beginPath();
      ctx.moveTo(r.x + r.w * 0.15, ringY + 18);
      ctx.quadraticCurveTo(cx, ringY - 12, r.x + r.w * 0.88, ringY + 24);
      ctx.stroke();

      for (const p of this.ringParticles) {
        const pt = (p.t + data.time * p.speed * (0.4 + data.layer.scatterIntensity)) % 1;
        const px = r.x + r.w * (0.14 + pt * 0.74);
        const py = ringY + 18 - Math.sin(pt * Math.PI) * 22 + p.offset * (planet.hasRings ? 12 : 7);
        const twinkle = 0.55 + 0.45 * Math.sin(data.time * 5 + p.t * 20);
        ctx.fillStyle = `rgba(215, 245, 255, ${(p.alpha * ringAlpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size * (0.7 + data.layer.scatterIntensity * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Spacecraft Aether-9 position (left side, descending as probeProgress increases)
    const layerFrac = Math.min(1, Math.max(0.08, data.layer.altitudeKm / planet.maxAltitudeKm));
    const limbTopY = cy - planetRadius;
    const probeX = r.x + Math.max(46, r.w * 0.13);
    const targetBeamY = limbTopY - layerFrac * atmosThickness;
    const probeY = Math.max(r.y + 52, Math.min(r.y + r.h - 40, targetBeamY - 10 + Math.sin(data.time * 1.6) * 2.5));
    this.lastProbePos = { x: probeX, y: probeY };

    // Earth Deep Space Dish position on right edge
    const earthX = r.x + r.w - Math.max(38, r.w * 0.09);
    const bendOffsetPx = data.layer.bendStrength * Math.min(72, r.h * 0.24) - data.layer.thermalIntensity * 14;
    const earthY = Math.max(r.y + 54, Math.min(r.y + r.h - 32, targetBeamY + bendOffsetPx));

    // Straight unbent reference line (dashed) to show refraction angle visually!
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(probeX + 14, probeY);
    ctx.lineTo(earthX - 14, probeY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Refracted Radio Beam (multi-pass glowing vector ray)
    const ctrlX = cx;
    const ctrlY = targetBeamY;
    const beamColor = data.signalLockReady
      ? '#34f5a3'
      : data.layer.phenomenon === 'thermal_spike'
        ? '#ff8577'
        : '#38d9f5';

    // Draw beam glow + flutter if scatter spikes active
    const scatterJitter = data.layer.scatterIntensity * (3 + 4 * Math.sin(data.time * 24));
    ctx.save();
    ctx.strokeStyle = beamColor;
    ctx.shadowColor = beamColor;
    ctx.shadowBlur = data.signalLockReady ? 18 : 11;
    ctx.lineWidth = data.signalLockReady ? 3.5 : 2.6;
    ctx.beginPath();
    ctx.moveTo(probeX + 14, probeY);
    ctx.quadraticCurveTo(ctrlX, ctrlY + scatterJitter * 0.4, earthX - 14, earthY + scatterJitter * 0.5);
    ctx.stroke();

    // Animated carrier wave pulses travelling along the bent radio beam
    ctx.shadowBlur = 0;
    const pulseCount = 8;
    for (let i = 0; i < pulseCount; i++) {
      const t = (i / pulseCount + data.time * 0.45) % 1;
      const bx = (1 - t) * (1 - t) * (probeX + 14) + 2 * (1 - t) * t * ctrlX + t * t * (earthX - 14);
      const by = (1 - t) * (1 - t) * probeY + 2 * (1 - t) * t * ctrlY + t * t * earthY;
      const scatterPop =
        data.layer.scatterIntensity > 0.35 && t > 0.35 && t < 0.65
          ? Math.sin(data.time * 32 + i * 3) * 6 * data.layer.scatterIntensity
          : 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bx, by + scatterPop, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Tangent refraction point marker
    ctx.save();
    ctx.strokeStyle = beamColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ctrlX, ctrlY, 6 + Math.sin(data.time * 5) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`ALT ${data.layer.altitudeKm} km`, ctrlX, ctrlY - 14);
    ctx.restore();

    // Draw Aether-9 Probe (sleek vector spacecraft)
    this.drawSpacecraft(ctx, probeX, probeY, data.time);

    // Draw Earth Receiver Dish on right edge
    this.drawEarthDish(ctx, earthX, earthY, beamColor);

    // Bottom-left telemetry callout inside limb panel
    ctx.save();
    ctx.fillStyle = 'rgba(5, 12, 24, 0.78)';
    this.roundRect(ctx, r.x + 12, r.y + r.h - 46, Math.min(r.w - 24, 245), 34, 8);
    ctx.fill();
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#92b0cc';
    ctx.textAlign = 'left';
    ctx.fillText(`LAYER ${data.layerIndex + 1}/${layerCount}: ${data.layer.name.toUpperCase()}`, r.x + 20, r.y + r.h - 31);
    ctx.fillStyle = beamColor;
    const subTag =
      data.layer.phenomenon === 'ring_scatter'
        ? `ICY SCATTER · EST. ${data.layer.ringParticleCm ?? 20} cm PARTICLES`
        : data.layer.phenomenon === 'thermal_spike'
          ? `WARM GAS SURGE · THERMAL SPIKE`
          : `PRESSURE ${data.layer.pressureLabel} · REFRACTION`;
    ctx.fillText(subTag, r.x + 20, r.y + r.h - 17);
    ctx.restore();

    ctx.restore();
  }

  private drawSpacecraft(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    ctx.save();
    ctx.translate(x, y);

    // Solar / RTG wings
    ctx.fillStyle = '#1c4f82';
    ctx.strokeStyle = '#6ad8ff';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-10, -18, 8, 12);
    ctx.strokeRect(-10, -18, 8, 12);
    ctx.fillRect(-10, 6, 8, 12);
    ctx.strokeRect(-10, 6, 8, 12);

    // Main bus
    ctx.fillStyle = '#dce8f5';
    ctx.fillRect(-10, -6, 13, 12);

    // High-gain parabolic dish pointing right toward planet limb & Earth
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(9, 0, 9, Math.PI * 0.62, Math.PI * 1.38);
    ctx.stroke();

    // Glowing transmitter feed horn
    const pulse = 0.6 + 0.4 * Math.sin(time * 9);
    ctx.fillStyle = `rgba(56, 217, 245, ${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(11, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#92b0cc';
    ctx.textAlign = 'center';
    ctx.fillText('AETHER-9', 0, -24);
    ctx.restore();
  }

  private drawEarthDish(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
    ctx.save();
    ctx.translate(x, y);

    // Dish arc facing left
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-6, 0, 12, -Math.PI * 0.38, Math.PI * 0.38);
    ctx.stroke();

    // Base stand
    ctx.strokeStyle = '#8aa8c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(14, 12);
    ctx.moveTo(6, 0);
    ctx.lineTo(14, -10);
    ctx.stroke();

    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#d6e9ff';
    ctx.textAlign = 'center';
    ctx.fillText('EARTH RX', 0, -18);
    ctx.restore();
  }

  private drawOscilloscopePanel(ctx: CanvasRenderingContext2D, r: Rect, data: RenderContextData): void {
    const isThermal = data.layer.phenomenon === 'thermal_spike';
    const isScatter = data.layer.phenomenon === 'ring_scatter';
    const accent = data.signalLockReady ? '#34f5a3' : isThermal ? '#ff6b6b' : '#38d9f5';
    this.drawPanelFrame(ctx, r, 'OPTICS WAVE OSCILLOSCOPE · LIVE SIGNAL', accent);

    ctx.save();
    const plotX = r.x + 14;
    const plotY = r.y + 34;
    const plotW = r.w - 28;
    const plotH = r.h - 52;
    const midY = plotY + plotH * 0.52;

    // Graticule grid
    ctx.strokeStyle = 'rgba(56, 217, 245, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const gx = plotX + (plotW * i) / 8;
      ctx.beginPath();
      ctx.moveTo(gx, plotY);
      ctx.lineTo(gx, plotY + plotH);
      ctx.stroke();
    }
    for (let j = 0; j <= 4; j++) {
      const gy = plotY + (plotH * j) / 4;
      ctx.beginPath();
      ctx.moveTo(plotX, gy);
      ctx.lineTo(plotX + plotW, gy);
      ctx.stroke();
    }

    // Center baseline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.moveTo(plotX, midY);
    ctx.lineTo(plotX + plotW, midY);
    ctx.stroke();

    const samples = 130;
    const amp = plotH * 0.31;

    // Target signal parameters driven by current layer
    const targetFreq = 1.6 + (data.layer.targetSpec / 100) * 3.8;
    const playerFreq = 1.6 + (data.specValue / 100) * 3.8;
    const targetShift = ((data.layer.targetSpec - 50) / 50) * (plotH * 0.16);
    const playerShift = ((data.specValue - 50) / 50) * (plotH * 0.16);

    // 1. Draw Live Refracted Radio Signal (Cyan or Coral for Thermal Spike)
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const px = plotX + u * plotW;

      // Thermal spike creates a sharp upward frequency/amplitude surge near center
      const thermalBump =
        data.layer.thermalIntensity > 0.2
          ? Math.exp(-Math.pow((u - 0.55) / 0.16, 2)) * data.layer.thermalIntensity * (plotH * 0.28)
          : 0;

      // Scatter spikes create rapid jagged amplitude flutter across the wave
      const scatterFlutter =
        data.layer.scatterIntensity > 0.2
          ? Math.sin(u * 68 + data.time * 18) *
            Math.cos(u * 29 - data.time * 11) *
            data.layer.scatterIntensity *
            (plotH * 0.22)
          : 0;

      // Cosmic noise jitter (reduced to near zero when Baseline Filter is matched!)
      const cosmicNoise =
        (Math.sin(u * 113 + data.time * 27) * 0.55 + Math.cos(u * 197 - data.time * 34) * 0.45) *
        data.noiseLevel *
        (plotH * 0.34);

      const wave = Math.sin(u * Math.PI * 2 * targetFreq - data.time * 3.6) * amp * (1 - data.layer.scatterIntensity * 0.22);
      const py = midY - targetShift - thermalBump + wave + scatterFlutter + cosmicNoise;
      const clampedY = Math.max(plotY + 4, Math.min(plotY + plotH - 4, py));
      if (i === 0) ctx.moveTo(px, clampedY);
      else ctx.lineTo(px, clampedY);
    }
    ctx.strokeStyle = isThermal ? '#ff7c70' : '#38d9f5';
    ctx.shadowColor = isThermal ? '#ff6b6b' : '#38d9f5';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // 2. Draw Player's Spectral Spectrometer Model Curve (Emerald)
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const px = plotX + u * plotW;
      const playerThermal =
        data.layer.thermalIntensity > 0.2
          ? Math.exp(-Math.pow((u - 0.55) / 0.16, 2)) *
            Math.max(0, (data.specValue - 55) / 45) *
            (plotH * 0.28)
          : 0;
      const wave = Math.sin(u * Math.PI * 2 * playerFreq - data.time * 3.6) * amp * 0.92;
      const py = midY - playerShift - playerThermal + wave;
      const clampedY = Math.max(plotY + 4, Math.min(plotY + plotH - 4, py));
      if (i === 0) ctx.moveTo(px, clampedY);
      else ctx.lineTo(px, clampedY);
    }
    ctx.strokeStyle = data.signalLockReady ? '#34f5a3' : 'rgba(52, 245, 163, 0.85)';
    ctx.shadowColor = '#34f5a3';
    ctx.shadowBlur = data.signalLockReady ? 14 : 6;
    ctx.lineWidth = data.signalLockReady ? 3 : 2;
    ctx.setLineDash(data.signalLockReady ? [] : [7, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Legend + Lock Progress bar at bottom of oscilloscope
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = isThermal ? '#ff7c70' : '#38d9f5';
    ctx.fillText(
      isThermal ? '● THERMAL SPIKE WAVE' : isScatter ? '● RING SCATTER WAVE' : '● LIVE RADIO SIGNAL',
      plotX,
      r.y + r.h - 10
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#34f5a3';
    ctx.fillText(
      data.signalLockReady
        ? `★ LOCKED (${Math.round(data.lockProgress * 100)}%)`
        : '--- SPECTROMETER MODEL',
      plotX + plotW,
      r.y + r.h - 10
    );

    ctx.restore();
  }

  private drawProfilePanel(ctx: CanvasRenderingContext2D, r: Rect, data: RenderContextData): void {
    this.drawPanelFrame(ctx, r, 'INVERTED PROFILE · ALTITUDE VS. TEMP', '#34f5a3');

    ctx.save();
    const padL = 48;
    const padR = 16;
    const padT = 34;
    const padB = 26;
    const gx = r.x + padL;
    const gy = r.y + padT;
    const gw = Math.max(80, r.w - padL - padR);
    const gh = Math.max(40, r.h - padT - padB);

    const planet = data.stage.planet;
    const minT = planet.minTempK;
    const maxT = planet.maxTempK;
    const maxAlt = planet.maxAltitudeKm;

    // Axes
    ctx.strokeStyle = 'rgba(146, 176, 204, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, gy + gh);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.stroke();

    // Axis ticks & labels
    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#92b0cc';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 2; i++) {
      const altVal = Math.round((maxAlt * (2 - i)) / 2);
      const y = gy + (gh * i) / 2;
      ctx.fillText(`${altVal}km`, gx - 6, y);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i <= 2; i++) {
      const tVal = Math.round(minT + ((maxT - minT) * i) / 2);
      const x = gx + (gw * i) / 2;
      ctx.fillText(`${tVal} K`, x, gy + gh + 6);
    }

    // Current active altitude horizontal scan line
    const curAltY = gy + gh * (1 - Math.min(1, data.layer.altitudeKm / maxAlt));
    ctx.strokeStyle = 'rgba(56, 217, 245, 0.45)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx, curAltY);
    ctx.lineTo(gx + gw, curAltY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Plot live tuning cursor dot along current altitude line
    const liveTempK = minT + (data.specValue / 100) * (maxT - minT);
    const liveX = gx + ((liveTempK - minT) / (maxT - minT)) * gw;
    ctx.fillStyle = data.signalLockReady ? '#34f5a3' : 'rgba(56, 217, 245, 0.75)';
    ctx.beginPath();
    ctx.arc(liveX, curAltY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Plot locked measurements for current planet
    const planetPoints = data.measurements
      .filter((m) => m.planetId === planet.id)
      .sort((a, b) => b.altitudeKm - a.altitudeKm);

    if (planetPoints.length > 0) {
      ctx.strokeStyle = '#34f5a3';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      planetPoints.forEach((pt, idx) => {
        const px = gx + Math.max(0, Math.min(1, (pt.measuredTempK - minT) / (maxT - minT))) * gw;
        const py = gy + gh * (1 - Math.max(0, Math.min(1, pt.altitudeKm / maxAlt)));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      planetPoints.forEach((pt) => {
        const px = gx + Math.max(0, Math.min(1, (pt.measuredTempK - minT) / (maxT - minT))) * gw;
        const py = gy + gh * (1 - Math.max(0, Math.min(1, pt.altitudeKm / maxAlt)));
        const dotColor = pt.phenomenon === 'thermal_spike' ? '#ff6b6b' : pt.phenomenon === 'ring_scatter' ? '#bfeaff' : '#34f5a3';
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#06101e';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#eaf6ff';
        ctx.textAlign = px > gx + gw * 0.72 ? 'right' : 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${Math.round(pt.measuredTempK)}K`, px + (px > gx + gw * 0.72 ? -8 : 8), py - 7);
      });
    } else {
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.fillStyle = 'rgba(146, 176, 204, 0.7)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Lock a signal layer to plot temperature!', gx + gw * 0.5, gy + gh * 0.5);
    }

    ctx.restore();
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number): void {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }
}

/** Renders the dual-planet inverted atmospheric profile summary chart onto the Certificate modal canvas */
export function renderCertificateChart(canvas: HTMLCanvasElement, measurements: LayerMeasurement[]): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#050c18';
  ctx.fillRect(0, 0, w, h);

  const panels: Array<{ id: 'saturn' | 'pluto'; title: string; color: string; maxAlt: number; minT: number; maxT: number; x0: number; pw: number }> = [
    { id: 'saturn', title: 'SATURN PROFILE (K vs km)', color: '#f5b942', maxAlt: 600, minT: 70, maxT: 190, x0: 12, pw: w / 2 - 20 },
    { id: 'pluto', title: 'PLUTO PROFILE (K vs km)', color: '#38d9f5', maxAlt: 220, minT: 35, maxT: 115, x0: w / 2 + 8, pw: w / 2 - 20 },
  ];

  for (const p of panels) {
    const gx = p.x0 + 38;
    const gy = 24;
    const gw = p.pw - 46;
    const gh = h - 46;

    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = p.color;
    ctx.textAlign = 'left';
    ctx.fillText(p.title, p.x0 + 4, 14);

    ctx.strokeStyle = 'rgba(146, 176, 204, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, gy + gh);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.stroke();

    ctx.font = '700 9px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#92b0cc';
    ctx.textAlign = 'right';
    ctx.fillText(`${p.maxAlt}km`, gx - 4, gy + 6);
    ctx.fillText('0km', gx - 4, gy + gh);
    ctx.textAlign = 'left';
    ctx.fillText(`${p.minT}K`, gx, gy + gh + 12);
    ctx.textAlign = 'right';
    ctx.fillText(`${p.maxT}K`, gx + gw, gy + gh + 12);

    const pts = measurements
      .filter((m) => m.planetId === p.id)
      .sort((a, b) => b.altitudeKm - a.altitudeKm);

    if (pts.length > 0) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach((pt, i) => {
        const px = gx + Math.max(0, Math.min(1, (pt.measuredTempK - p.minT) / (p.maxT - p.minT))) * gw;
        const py = gy + gh * (1 - Math.max(0, Math.min(1, pt.altitudeKm / p.maxAlt)));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      pts.forEach((pt) => {
        const px = gx + Math.max(0, Math.min(1, (pt.measuredTempK - p.minT) / (p.maxT - p.minT))) * gw;
        const py = gy + gh * (1 - Math.max(0, Math.min(1, pt.altitudeKm / p.maxAlt)));
        ctx.fillStyle = pt.phenomenon === 'thermal_spike' ? '#ff6b6b' : '#34f5a3';
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = 'rgba(146, 176, 204, 0.55)';
      ctx.textAlign = 'center';
      ctx.fillText('Not yet sounded', gx + gw / 2, gy + gh / 2);
    }
  }
}
