import { FlightSimulation, PreviewPoint } from './physics';
import { PlanetConfig, SimPhase, TelemetryFrame } from './types';

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinklePhase: number;
}

interface PlasmaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface RenderContextState {
  planet: PlanetConfig;
  phase: SimPhase;
  entryAngleDeg: number;
  shieldMm: number;
  sim: FlightSimulation | null;
  previewPoints: PreviewPoint[];
  replayFrame: TelemetryFrame | null;
  replayTrail: TelemetryFrame[];
  peakHeatFrame: TelemetryFrame | null;
  peakGFrame: TelemetryFrame | null;
  titleDemoTime: number;
  isTitle: boolean;
}

export class ReentryRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private stars: Star[] = [];
  private particles: PlasmaParticle[] = [];
  private animTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.initStars();
    this.resize();
  }

  private initStars(): void {
    this.stars = [];
    // Deterministic seeded starfield
    let seed = 4217;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: rand(),
        y: rand(),
        r: 0.6 + rand() * 1.5,
        alpha: 0.25 + rand() * 0.7,
        twinklePhase: rand() * Math.PI * 2,
      });
    }
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(240, Math.round(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  clearParticles(): void {
    this.particles = [];
  }

  spawnBreakupBurst(x: number, y: number): void {
    for (let i = 0; i < 42; i++) {
      const ang = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.3;
      const spd = 40 + Math.random() * 180;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.7,
        size: 2 + Math.random() * 4,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#ff7a29' : '#ff385c',
      });
    }
  }

  render(state: RenderContextState, dtReal: number): void {
    this.animTime += dtReal;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Background deep space fill
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#040711');
    bgGrad.addColorStop(0.55, '#071022');
    bgGrad.addColorStop(1, '#0b1830');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle screen shake from active G-load
    const activeFrame = this.getActiveFrame(state);
    let shakeX = 0;
    let shakeY = 0;
    if (
      activeFrame &&
      (state.phase === 'flight' || state.phase === 'replay') &&
      !activeFrame.chuteDeployed
    ) {
      const gNorm = Math.min(1, activeFrame.gLoad / Math.max(10, state.planet.maxG * 0.7));
      const amp = gNorm * gNorm * 4.5;
      shakeX = (Math.sin(this.animTime * 68) + Math.cos(this.animTime * 47)) * amp * 0.5;
      shakeY = (Math.cos(this.animTime * 59) + Math.sin(this.animTime * 83)) * amp * 0.5;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    this.drawStars(ctx, w, h, activeFrame ? activeFrame.thetaRad : 0);
    this.drawVectorGrid(ctx, w, h);

    // Geometry for curved planetary limb
    const geom = this.computeLimbGeometry(w, h, state.planet);

    this.drawPlanetaryLimb(ctx, geom, state.planet);

    if (state.isTitle) {
      this.drawTitleDemoProbe(ctx, geom, state.planet, state.titleDemoTime);
    } else if (state.phase === 'prep') {
      this.drawPrepCorridor(ctx, geom, state);
      const startPos = this.projectPoint(geom, state.planet.entryAltKm, 0, state.planet);
      const gammaRad = (state.entryAngleDeg * Math.PI) / 180;
      const heading = this.getScreenHeading(geom, 0, gammaRad);
      this.drawProbe(
        ctx,
        startPos.x,
        startPos.y,
        heading,
        state.shieldMm / state.planet.shieldMaxMm,
        1.0,
        0,
        0,
        false,
        false,
      );
    } else if (activeFrame) {
      const trail =
        state.phase === 'replay'
          ? state.replayTrail
          : state.sim
            ? state.sim.frames
            : [];
      this.drawFlightTrail(ctx, geom, state.planet, trail);

      const pos = this.projectPoint(geom, activeFrame.altKm, activeFrame.thetaRad, state.planet);
      const heading = this.getScreenHeading(
        geom,
        activeFrame.thetaRad,
        (activeFrame.gammaDeg * Math.PI) / 180,
      );

      // Update & spawn plasma wake particles
      if (
        (state.phase === 'flight' || state.phase === 'replay') &&
        activeFrame.plasmaIntensity > 0.08 &&
        !activeFrame.chuteDeployed
      ) {
        this.spawnPlasmaParticles(
          pos.x,
          pos.y,
          heading,
          activeFrame.plasmaIntensity,
          activeFrame.radiativeRatio,
          dtReal,
        );
      }
      this.updateAndDrawParticles(ctx, dtReal);

      const destroyed =
        state.phase === 'report' &&
        (state.sim?.outcome === 'burn_up' || state.sim?.outcome === 'structural_g');

      if (!destroyed) {
        this.drawProbe(
          ctx,
          pos.x,
          pos.y,
          heading,
          Math.max(0.12, activeFrame.shieldMm / state.planet.shieldMaxMm),
          activeFrame.shieldPct / 100,
          activeFrame.plasmaIntensity,
          activeFrame.radiativeRatio,
          activeFrame.chuteDeployed,
          activeFrame.surfaceTempK > 1600,
        );
      }

      // Replay annotations for Peak Heating and Peak G
      if (state.phase === 'replay') {
        this.drawReplayAnnotations(ctx, geom, state, activeFrame);
      }

      // Live mini-trajectory arc inset (top-right on desktop/landscape, hidden if very cramped)
      if (w >= 540 && h >= 360) {
        this.drawMiniTrajectory(ctx, w, h, state.planet, trail, activeFrame);
      }
    }

    ctx.restore();
  }

  private getActiveFrame(state: RenderContextState): TelemetryFrame | null {
    if (state.phase === 'replay') return state.replayFrame;
    if (!state.sim || state.sim.frames.length === 0) return null;
    return state.sim.frames[state.sim.frames.length - 1];
  }

  private computeLimbGeometry(w: number, h: number, planet: PlanetConfig) {
    const isPortrait = h > w * 1.05;
    // Place curved planetary limb cleanly below center so upper viewport shows space & entry arc
    const surfaceRadius = Math.max(w, h) * (isPortrait ? 1.15 : 1.45);
    const atmThicknessPx = Math.min(h * (isPortrait ? 0.36 : 0.48), 320);
    const centerX = w * 0.52;
    const surfaceTopY = isPortrait ? h * 0.72 : h * 0.80;
    const centerY = surfaceTopY + surfaceRadius;
    const startAngle = -Math.PI * 0.5 - (isPortrait ? 0.25 : 0.28);
    const arcSpan = isPortrait ? 0.50 : 0.56;
    // Scale angular travel theta so each planet's entry spans gracefully across the screen
    const expectedThetaSpan =
      planet.id === 'jupiter' ? 0.032 : planet.id === 'titan' ? 0.22 : 0.14;

    return {
      centerX,
      centerY,
      surfaceRadius,
      atmThicknessPx,
      startAngle,
      arcSpan,
      expectedThetaSpan,
    };
  }

  private projectPoint(
    geom: ReturnType<ReentryRenderer['computeLimbGeometry']>,
    altKm: number,
    thetaRad: number,
    planet: PlanetConfig,
  ): { x: number; y: number; limbAngle: number } {
    const normAlt = Math.max(-0.08, Math.min(1.45, altKm / planet.entryAltKm));
    const rPx = geom.surfaceRadius + normAlt * geom.atmThicknessPx;
    const normTheta = Math.min(1.35, thetaRad / geom.expectedThetaSpan);
    const limbAngle = geom.startAngle + normTheta * geom.arcSpan;
    return {
      x: geom.centerX + Math.cos(limbAngle) * rPx,
      y: geom.centerY + Math.sin(limbAngle) * rPx,
      limbAngle,
    };
  }

  private getScreenHeading(
    geom: ReturnType<ReentryRenderer['computeLimbGeometry']>,
    thetaRad: number,
    gammaRad: number,
  ): number {
    const normTheta = Math.min(1.35, thetaRad / geom.expectedThetaSpan);
    const limbAngle = geom.startAngle + normTheta * geom.arcSpan;
    // Tangent along the limb clockwise is limbAngle + PI/2; negative gamma dives inward toward planet center
    const tangent = limbAngle + Math.PI * 0.5;
    // Visual exaggeration of dive angle slightly so entry angle differences are immediately legible
    return tangent - gammaRad * 1.45;
  }

  private drawStars(ctx: CanvasRenderingContext2D, w: number, h: number, thetaRad: number): void {
    const drift = (thetaRad * 320) % w;
    for (const s of this.stars) {
      let sx = (s.x * w - drift) % w;
      if (sx < 0) sx += w;
      const sy = s.y * h * 0.85;
      const twinkle = 0.7 + 0.3 * Math.sin(this.animTime * 2.1 + s.twinklePhase);
      ctx.fillStyle = `rgba(210, 232, 255, ${(s.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawVectorGrid(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 200, 255, 0.045)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawPlanetaryLimb(
    ctx: CanvasRenderingContext2D,
    geom: ReturnType<ReentryRenderer['computeLimbGeometry']>,
    planet: PlanetConfig,
  ): void {
    const { centerX, centerY, surfaceRadius, atmThicknessPx } = geom;

    // Outer atmospheric halo glow
    const outerRadius = surfaceRadius + atmThicknessPx * 1.08;
    const halo = ctx.createRadialGradient(
      centerX,
      centerY,
      surfaceRadius * 0.98,
      centerX,
      centerY,
      outerRadius,
    );
    halo.addColorStop(0, planet.horizonGlow);
    halo.addColorStop(0.55, planet.bands[1]?.color ?? 'rgba(56,190,255,0.16)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
    ctx.fill();

    // Distinct layered atmospheric bands
    for (const band of planet.bands) {
      const rInner = surfaceRadius + (band.minAltKm / planet.entryAltKm) * atmThicknessPx;
      const rOuter = surfaceRadius + (band.maxAltKm / planet.entryAltKm) * atmThicknessPx;

      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, rOuter, -Math.PI, 0);
      ctx.arc(centerX, centerY, rInner, 0, -Math.PI, true);
      ctx.closePath();
      ctx.fillStyle = band.color;
      ctx.fill();

      // Subtle vector arc line at top of each band
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.setLineDash([5, 7]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(centerX, centerY, rOuter, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.restore();

      // Crisp band label on the right side of the limb
      if (this.width >= 520) {
        const midR = (rInner + rOuter) * 0.5;
        const labelAngle = geom.startAngle + geom.arcSpan * 0.88;
        const lx = centerX + Math.cos(labelAngle) * midR;
        const ly = centerY + Math.sin(labelAngle) * midR;
        if (lx < this.width - 70 && ly > 72 && ly < this.height - 24) {
          ctx.save();
          ctx.font = '10px "SpaceMono", monospace';
          ctx.fillStyle = band.labelColor;
          ctx.textAlign = 'right';
          ctx.fillText(`${band.name} · ${band.maxAltKm} km`, lx + 42, ly + 3);
          ctx.restore();
        }
      }
    }

    // Planet body fill
    const bodyGrad = ctx.createRadialGradient(
      centerX,
      centerY - surfaceRadius * 0.15,
      surfaceRadius * 0.65,
      centerX,
      centerY,
      surfaceRadius,
    );
    bodyGrad.addColorStop(0, '#090d16');
    bodyGrad.addColorStop(0.85, planet.surfaceColor);
    bodyGrad.addColorStop(1, planet.surfaceEdgeColor);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, surfaceRadius, 0, Math.PI * 2);
    ctx.fill();

    // Glowing vector horizon rim
    ctx.save();
    ctx.strokeStyle = planet.surfaceEdgeColor;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = planet.surfaceEdgeColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(centerX, centerY, surfaceRadius, -Math.PI * 0.9, -Math.PI * 0.1);
    ctx.stroke();
    ctx.restore();
  }

  private drawPrepCorridor(
    ctx: CanvasRenderingContext2D,
    geom: ReturnType<ReentryRenderer['computeLimbGeometry']>,
    state: RenderContextState,
  ): void {
    const start = this.projectPoint(geom, state.planet.entryAltKm, 0, state.planet);
    const baseTangent = geom.startAngle + Math.PI * 0.5;
    const minAng = baseTangent - ((state.planet.corridorHintMinDeg * Math.PI) / 180) * 1.45;
    const maxAng = baseTangent - ((state.planet.corridorHintMaxDeg * Math.PI) / 180) * 1.45;
    const fanLen = Math.min(this.width * 0.34, 240);

    // Draw safe corridor wedge fan
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.arc(start.x, start.y, fanLen, maxAng, minAng);
    ctx.closePath();
    const fanGrad = ctx.createLinearGradient(
      start.x,
      start.y,
      start.x + Math.cos((minAng + maxAng) * 0.5) * fanLen,
      start.y + Math.sin((minAng + maxAng) * 0.5) * fanLen,
    );
    fanGrad.addColorStop(0, 'rgba(46, 240, 168, 0.24)');
    fanGrad.addColorStop(1, 'rgba(46, 240, 168, 0.02)');
    ctx.fillStyle = fanGrad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(46, 240, 168, 0.55)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(start.x + Math.cos(maxAng) * fanLen, start.y + Math.sin(maxAng) * fanLen);
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(start.x + Math.cos(minAng) * fanLen, start.y + Math.sin(minAng) * fanLen);
    ctx.stroke();

    // Corridor label
    const midA = (minAng + maxAng) * 0.5;
    ctx.font = 'bold 11px "SpaceMono", monospace';
    ctx.fillStyle = '#4ff7b8';
    ctx.textAlign = 'left';
    ctx.fillText(
      'TARGET CORRIDOR',
      start.x + Math.cos(midA) * (fanLen * 0.56),
      start.y + Math.sin(midA) * (fanLen * 0.56) - 6,
    );
    ctx.restore();

    // Predicted trajectory arc (first portion dashed so it guides without giving away exact burn-up)
    if (state.previewPoints.length > 2) {
      ctx.save();
      const inHint =
        state.entryAngleDeg >= state.planet.corridorHintMinDeg &&
        state.entryAngleDeg <= state.planet.corridorHintMaxDeg;
      ctx.strokeStyle = inHint ? 'rgba(56, 232, 255, 0.85)' : 'rgba(255, 168, 72, 0.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      const limit = Math.min(state.previewPoints.length, 75);
      for (let i = 0; i < limit; i++) {
        const pt = this.projectPoint(
          geom,
          state.previewPoints[i].altKm,
          state.previewPoints[i].thetaRad,
          state.planet,
        );
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawFlightTrail(
    ctx: CanvasRenderingContext2D,
    geom: ReturnType<ReentryRenderer['computeLimbGeometry']>,
    planet: PlanetConfig,
    trail: TelemetryFrame[],
  ): void {
    if (trail.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < trail.length; i++) {
      const a = this.projectPoint(geom, trail[i - 1].altKm, trail[i - 1].thetaRad, planet);
      const b = this.projectPoint(geom, trail[i].altKm, trail[i].thetaRad, planet);
      const heat = trail[i].plasmaIntensity;
      const rad = trail[i].radiativeRatio;
      ctx.strokeStyle = this.getPlasmaColor(heat, rad, 0.82);
      ctx.lineWidth = 2 + Math.min(4.5, heat * 3.2);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private getPlasmaColor(intensity: number, radiativeRatio: number, alpha = 1): string {
    if (intensity < 0.08) return `rgba(56, 232, 255, ${alpha})`;
    if (radiativeRatio > 0.35 && intensity > 0.65) {
      return `rgba(175, 130, 255, ${alpha})`;
    }
    if (intensity > 0.85) return `rgba(255, 245, 224, ${alpha})`;
    if (intensity > 0.4) return `rgba(255, 146, 48, ${alpha})`;
    return `rgba(255, 198, 92, ${alpha})`;
  }

  private spawnPlasmaParticles(
    x: number,
    y: number,
    heading: number,
    intensity: number,
    radiativeRatio: number,
    dt: number,
  ): void {
    const count = Math.min(8, Math.ceil(intensity * 5 * (dt * 60)));
    const backX = -Math.cos(heading);
    const backY = -Math.sin(heading);
    const perpX = -backY;
    const perpY = backX;

    for (let i = 0; i < count; i++) {
      if (this.particles.length > 180) break;
      const spread = (Math.random() - 0.5) * 18;
      const spd = 85 + Math.random() * 140 * Math.max(0.5, intensity);
      const color =
        radiativeRatio > 0.4 && Math.random() < 0.45
          ? '#96e8ff'
          : Math.random() < 0.35
            ? '#ffffff'
            : Math.random() < 0.6
              ? '#ff9338'
              : '#ff4e2b';

      this.particles.push({
        x: x + perpX * spread + backX * 4,
        y: y + perpY * spread + backY * 4,
        vx: backX * spd + perpX * (Math.random() - 0.5) * 35,
        vy: backY * spd + perpY * (Math.random() - 0.5) * 35,
        life: 0,
        maxLife: 0.22 + Math.random() * 0.34,
        size: 1.4 + Math.random() * 2.4,
        color,
      });
    }
  }

  private updateAndDrawParticles(ctx: CanvasRenderingContext2D, dt: number): void {
    ctx.save();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const t = 1 - p.life / p.maxLife;
      ctx.globalAlpha = t * 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * t, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawProbe(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    heading: number,
    shieldVisualThickness: number, // 0..1 relative to max
    shieldHealthNorm: number, // 0..1 remaining %
    plasmaIntensity: number,
    radiativeRatio: number,
    chuteDeployed: boolean,
    glowingNose: boolean,
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(heading);

    // Parachute canopy if deployed
    if (chuteDeployed) {
      ctx.save();
      ctx.strokeStyle = 'rgba(215, 238, 255, 0.78)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-48, -16);
      ctx.moveTo(-14, 0);
      ctx.lineTo(-48, 0);
      ctx.moveTo(-14, 0);
      ctx.lineTo(-48, 16);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 118, 56, 0.92)';
      ctx.strokeStyle = '#fff3e6';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-48, 0, 18, Math.PI * 0.5, -Math.PI * 0.5, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Dramatic detached Plasma Bow-Shock ahead of heat shield (+x is nose direction)
    if (plasmaIntensity > 0.05 && !chuteDeployed) {
      const shockScale = 1 + Math.min(1.4, plasmaIntensity * 0.85);
      const pulse = 1 + Math.sin(this.animTime * 42) * 0.04;
      const rx = 18 * shockScale * pulse;
      const ry = 22 * shockScale * pulse;

      // Outer radiative ionized violet/cyan aura on extreme entries
      if (radiativeRatio > 0.25 && plasmaIntensity > 0.35) {
        const radAura = ctx.createRadialGradient(14, 0, 4, 10, 0, ry * 1.95);
        radAura.addColorStop(0, `rgba(180, 245, 255, ${Math.min(0.85, plasmaIntensity * 0.65)})`);
        radAura.addColorStop(0.42, `rgba(148, 98, 255, ${Math.min(0.62, plasmaIntensity * 0.45)})`);
        radAura.addColorStop(1, 'rgba(60, 20, 140, 0)');
        ctx.fillStyle = radAura;
        ctx.beginPath();
        ctx.ellipse(8, 0, rx * 1.7, ry * 1.85, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Main convective plasma glow envelope
      const glow = ctx.createRadialGradient(14, 0, 2, 10, 0, ry * 1.45);
      glow.addColorStop(0, `rgba(255, 255, 245, ${Math.min(0.95, plasmaIntensity * 0.9)})`);
      glow.addColorStop(0.35, `rgba(255, 160, 48, ${Math.min(0.85, plasmaIntensity * 0.72)})`);
      glow.addColorStop(0.72, `rgba(255, 72, 24, ${Math.min(0.45, plasmaIntensity * 0.35)})`);
      glow.addColorStop(1, 'rgba(255, 40, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(10, 0, rx * 1.2, ry * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp detached hyperbolic vector bow-shock wave line
      ctx.save();
      ctx.strokeStyle =
        radiativeRatio > 0.4 && plasmaIntensity > 0.6
          ? '#a8f6ff'
          : plasmaIntensity > 0.75
            ? '#fff7e6'
            : '#ffad42';
      ctx.lineWidth = 2.2 + Math.min(2.2, plasmaIntensity * 1.5);
      ctx.shadowColor = radiativeRatio > 0.4 ? '#80e8ff' : '#ff8a2a';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(-26 * shockScale * 0.7, -ry * 1.25);
      ctx.quadraticCurveTo(22 + rx * 0.45, 0, -26 * shockScale * 0.7, ry * 1.25);
      ctx.stroke();
      ctx.restore();
    }

    // Spacecraft backshell (aerospace silver-slate cone)
    ctx.fillStyle = '#c8d6e8';
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-14, -7);
    ctx.lineTo(6, -12);
    ctx.lineTo(6, 12);
    ctx.lineTo(-14, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Internal instrumentation detail band
    ctx.fillStyle = '#1b2c44';
    ctx.fillRect(-9, -5.5, 9, 11);
    ctx.fillStyle = '#38e8ff';
    ctx.fillRect(-6, -2, 3, 4);

    // Ablative Carbon-Phenolic Heat Shield cap (thickness visibly scales!)
    const capThickness = 3.5 + shieldVisualThickness * 6.5;
    ctx.beginPath();
    ctx.moveTo(5, -13);
    ctx.quadraticCurveTo(10 + capThickness, 0, 5, 13);
    ctx.lineTo(5 - Math.min(3, capThickness * 0.3), 12);
    ctx.quadraticCurveTo(8, 0, 5 - Math.min(3, capThickness * 0.3), -12);
    ctx.closePath();

    if (glowingNose) {
      ctx.fillStyle = shieldHealthNorm < 0.25 ? '#ff4646' : '#ffab44';
    } else {
      ctx.fillStyle = '#6c4f3d';
    }
    ctx.fill();
    ctx.strokeStyle = glowingNose ? '#fff1d0' : '#d6a47c';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.restore();
  }

  private drawTitleDemoProbe(
    ctx: CanvasRenderingContext2D,
    geom: ReturnType<ReentryRenderer['computeLimbGeometry']>,
    planet: PlanetConfig,
    t: number,
  ): void {
    const loop = (t % 9) / 9;
    const altKm = planet.entryAltKm * (1.05 - loop * 0.85);
    const theta = geom.expectedThetaSpan * (0.04 + loop * 0.82);
    const pos = this.projectPoint(geom, altKm, theta, planet);
    const heading = this.getScreenHeading(geom, theta, -0.16);
    const heat = Math.sin(loop * Math.PI) * 1.15;
    this.spawnPlasmaParticles(pos.x, pos.y, heading, heat, 0.35, 1 / 60);
    this.updateAndDrawParticles(ctx, 1 / 60);
    this.drawProbe(ctx, pos.x, pos.y, heading, 0.72, 0.8, heat, 0.35, false, heat > 0.3);
  }

  private drawReplayAnnotations(
    ctx: CanvasRenderingContext2D,
    geom: ReturnType<ReentryRenderer['computeLimbGeometry']>,
    state: RenderContextState,
    current: TelemetryFrame,
  ): void {
    const drawPin = (frame: TelemetryFrame | null, label: string, color: string, offsetY: number) => {
      if (!frame || current.t < frame.t - 0.5) return;
      const pt = this.projectPoint(geom, frame.altKm, frame.thetaRad, state.planet);
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 18, pt.y + offsetY);
      ctx.stroke();

      ctx.font = 'bold 11px "SpaceMono", monospace';
      const w = ctx.measureText(label).width + 14;
      const bx = Math.min(this.width - w - 12, pt.x + 18);
      const by = Math.max(76, pt.y + offsetY - 12);
      ctx.fillStyle = 'rgba(7, 14, 28, 0.88)';
      ctx.fillRect(bx, by, w, 22);
      ctx.strokeRect(bx, by, w, 22);
      ctx.fillStyle = color;
      ctx.fillText(label, bx + 7, by + 15);
      ctx.restore();
    };

    drawPin(
      state.peakHeatFrame,
      `PEAK HEAT ${Math.round(state.peakHeatFrame?.surfaceTempK ?? 0).toLocaleString()} K`,
      '#ff9838',
      -34,
    );
    drawPin(
      state.peakGFrame,
      `PEAK G ${(state.peakGFrame?.gLoad ?? 0).toFixed(1)} g`,
      '#38e8ff',
      28,
    );
  }

  private drawMiniTrajectory(
    ctx: CanvasRenderingContext2D,
    w: number,
    _h: number,
    planet: PlanetConfig,
    trail: TelemetryFrame[],
    current: TelemetryFrame,
  ): void {
    const boxW = 174;
    const boxH = 84;
    const x0 = w - boxW - 16;
    const y0 = 68;

    ctx.save();
    ctx.fillStyle = 'rgba(6, 13, 26, 0.82)';
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.fillRect(x0, y0, boxW, boxH);
    ctx.strokeRect(x0, y0, boxW, boxH);

    ctx.font = 'bold 9px "SpaceMono", monospace';
    ctx.fillStyle = '#8ad8ff';
    ctx.fillText('TRAJECTORY ARC', x0 + 8, y0 + 13);

    // Horizon line
    const baseY = y0 + boxH - 12;
    const topY = y0 + 22;
    ctx.strokeStyle = planet.surfaceEdgeColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x0 + 8, baseY);
    ctx.quadraticCurveTo(x0 + boxW * 0.5, baseY - 6, x0 + boxW - 8, baseY);
    ctx.stroke();

    // Entry altitude dashed line
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0 + 8, topY);
    ctx.lineTo(x0 + boxW - 8, topY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Plot trail
    const maxTheta = Math.max(
      0.03,
      trail.reduce((m, f) => Math.max(m, f.thetaRad), 0.03),
    );
    if (trail.length > 1) {
      ctx.strokeStyle = '#38e8ff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < trail.length; i++) {
        const px = x0 + 10 + (trail[i].thetaRad / maxTheta) * (boxW - 22);
        const normAlt = Math.max(0, Math.min(1.15, trail[i].altKm / planet.entryAltKm));
        const py = baseY - normAlt * (baseY - topY);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Current probe dot
    const curX = x0 + 10 + (current.thetaRad / maxTheta) * (boxW - 22);
    const curY =
      baseY - Math.max(0, Math.min(1.15, current.altKm / planet.entryAltKm)) * (baseY - topY);
    ctx.fillStyle = '#ff9838';
    ctx.beginPath();
    ctx.arc(curX, curY, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
