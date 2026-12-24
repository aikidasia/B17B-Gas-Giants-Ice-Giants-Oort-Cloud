import { COMPONENT_MAP } from '../data/components';
import { DryRunCheck, MissionBrief, PlacedModule } from '../types';

export class DryRunCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private timeSec = 0;
  private mission: MissionBrief | null = null;
  private modules: PlacedModule[] = [];
  private checks: DryRunCheck[] = [];
  private activeStage = 0;
  private finished = false;
  private passed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
  }

  public start(mission: MissionBrief, modules: PlacedModule[], checks: DryRunCheck[], passed: boolean): void {
    this.mission = mission;
    this.modules = modules;
    this.checks = checks;
    this.passed = passed;
    this.activeStage = 0;
    this.finished = false;
    this.timeSec = 0;
  }

  public setStage(stage: number, finished: boolean): void {
    this.activeStage = stage;
    this.finished = finished;
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(rect.width * dpr);
    this.canvas.height = Math.floor(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public update(dt: number): void {
    this.timeSec += dt;
  }

  public render(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0 || !this.mission) return;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    // Deep space background
    ctx.fillStyle = '#061120';
    ctx.fillRect(0, 0, w, h);

    // Parallax starfield
    ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 97.3 + this.timeSec * (8 + (i % 4) * 4)) % (w + 10)) - 5;
      const sy = ((i * 53.7) % h);
      const sz = (i % 3 === 0) ? 2 : 1.2;
      ctx.fillRect(w - sx, sy, sz, sz);
    }

    const pv = this.mission.planetVisual;
    const planetX = w * 0.74;
    const planetY = h * 0.52;
    const planetR = Math.min(w, h) * 0.34;

    // Planet atmospheric glow
    const atmoGrad = ctx.createRadialGradient(planetX, planetY, planetR * 0.85, planetX, planetY, planetR * 1.45);
    atmoGrad.addColorStop(0, pv.atmosphere);
    atmoGrad.addColorStop(1, 'rgba(6, 17, 32, 0)');
    ctx.fillStyle = atmoGrad;
    ctx.beginPath();
    ctx.arc(planetX, planetY, planetR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Saturn back rings
    if (pv.hasRings) {
      ctx.save();
      ctx.strokeStyle = pv.ringColor ?? 'rgba(253, 230, 138, 0.5)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(planetX, planetY, planetR * 1.75, planetR * 0.42, -0.22, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Planet body
    const bodyGrad = ctx.createRadialGradient(
      planetX - planetR * 0.32,
      planetY - planetR * 0.32,
      planetR * 0.12,
      planetX,
      planetY,
      planetR,
    );
    bodyGrad.addColorStop(0, pv.primary);
    bodyGrad.addColorStop(1, pv.secondary);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(planetX, planetY, planetR, 0, Math.PI * 2);
    ctx.fill();

    // Planet bands / craters
    ctx.save();
    ctx.beginPath();
    ctx.arc(planetX, planetY, planetR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    for (let i = -2; i <= 2; i++) {
      ctx.fillRect(planetX - planetR, planetY + i * planetR * 0.34 - 4, planetR * 2, 7);
    }
    ctx.restore();

    // Saturn front rings
    if (pv.hasRings) {
      ctx.save();
      ctx.strokeStyle = pv.ringColor ?? 'rgba(253, 230, 138, 0.55)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(planetX, planetY, planetR * 1.75, planetR * 0.42, -0.22, 0, Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    // Hazard visual FX around planet
    if (pv.hazardFx === 'radiation') {
      ctx.save();
      ctx.strokeStyle = `rgba(244, 63, 94, ${0.35 + 0.2 * Math.sin(this.timeSec * 6)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.ellipse(planetX, planetY, planetR * 1.48, planetR * 1.12, 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (pv.hazardFx === 'heat') {
      // Blistering solar rays from left
      ctx.save();
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.25 + 0.15 * Math.sin(this.timeSec * 5)})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const y = (i + 0.5) * (h / 6);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w * 0.45, y + Math.sin(this.timeSec * 4 + i) * 8);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Probe position: flies in from left and hovers in orbital scan position
    const approach = Math.min(1, this.timeSec / 1.1);
    const ease = 1 - Math.pow(1 - approach, 3);
    const probeX = w * (0.1 + 0.22 * ease);
    const probeY = h * 0.5 + Math.sin(this.timeSec * 2.4) * 7;

    // Check if current stage or final result failed
    const currentCheck = this.checks[Math.min(this.activeStage, Math.max(0, this.checks.length - 1))];
    const hasFailedSoFar = this.checks
      .slice(0, this.finished ? this.checks.length : this.activeStage + 1)
      .some((c) => !c.passed);

    // Draw radar / spectrometer scan cone from probe to planet
    if (approach > 0.7 && !hasFailedSoFar) {
      ctx.save();
      const beamAlpha = 0.16 + 0.1 * Math.sin(this.timeSec * 7);
      ctx.fillStyle = `rgba(0, 240, 255, ${beamAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(probeX + 24, probeY);
      ctx.lineTo(planetX - planetR * 0.65, planetY - planetR * 0.5);
      ctx.lineTo(planetX - planetR * 0.65, planetY + planetR * 0.5);
      ctx.closePath();
      ctx.fill();

      // Expanding radar pulse ring
      const pulse = (this.timeSec * 1.1) % 1;
      ctx.strokeStyle = `rgba(0, 240, 255, ${(1 - pulse) * 0.65})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(probeX + 24, probeY, 16 + pulse * (planetX - probeX - planetR * 0.6), -0.35, 0.35);
      ctx.stroke();
      ctx.restore();
    }

    // Draw the player's miniature assembled probe grid!
    ctx.save();
    ctx.translate(probeX, probeY);
    if (hasFailedSoFar && this.finished) {
      ctx.rotate(Math.sin(this.timeSec * 8) * 0.18);
    }
    const tile = 11;
    for (const mod of this.modules) {
      const def = COMPONENT_MAP[mod.componentId];
      const mx = (mod.col - 2) * tile;
      const my = (mod.row - 2) * tile;
      ctx.fillStyle = def?.accentColor ?? '#38bdf8';
      ctx.strokeStyle = '#0a192f';
      ctx.lineWidth = 1;
      ctx.fillRect(mx - tile / 2, my - tile / 2, tile - 1, tile - 1);
      ctx.strokeRect(mx - tile / 2, my - tile / 2, tile - 1, tile - 1);
    }

    // Failure sparks or shield aura
    if (hasFailedSoFar) {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 34 + Math.sin(this.timeSec * 12) * 3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.finished && this.passed) {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 36 + Math.sin(this.timeSec * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Live simulation telemetry banner inside canvas
    ctx.save();
    ctx.font = '600 11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(0, 240, 255, 0.9)';
    ctx.textAlign = 'left';
    ctx.fillText(`SIM TARGET: ${this.mission.targetBody.toUpperCase()} (${this.mission.distanceAU})`, 12, 20);
    if (currentCheck) {
      ctx.fillStyle = this.finished
        ? this.passed
          ? '#34d399'
          : '#fb7185'
        : '#fbbf24';
      ctx.fillText(
        this.finished
          ? this.passed
            ? 'STATUS: MISSION SUCCESS'
            : 'STATUS: DRY-RUN FAILED — REDESIGN NEEDED'
          : `TESTING: ${currentCheck.label.toUpperCase()}...`,
        12,
        h - 12,
      );
    }
    ctx.restore();
  }
}
