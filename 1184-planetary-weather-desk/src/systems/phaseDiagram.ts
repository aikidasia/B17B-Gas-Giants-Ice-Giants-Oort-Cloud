import { MoleculeSpec, PhaseZone, WorldSpec } from '../types';

export interface DiagramRenderState {
  molecule: MoleculeSpec | null;
  world: WorldSpec;
  tempPct: number;
  pressPct: number;
  isMoleculeCorrect: boolean;
  isLockedIn: boolean;
  spikeActive: boolean;
  timeSec: number;
}

/**
 * Computes which phase zone (SOLID, LIQUID, GAS, SUPERCRITICAL) a normalized
 * (tempPct, pressPct) point [0..100] occupies on the molecule's phase diagram.
 */
export function getPhaseZone(
  mol: MoleculeSpec,
  tempPct: number,
  pressPct: number
): PhaseZone {
  const x = Math.max(0, Math.min(1, tempPct / 100));
  const y = Math.max(0, Math.min(1, pressPct / 100));

  const tx = mol.tripleX;
  const ty = mol.tripleY;
  const cx = mol.criticalX;
  const cy = mol.criticalY;

  // Supercritical region: above both critical T and critical P
  if (x >= cx && y >= cy) {
    return 'SUPERCRITICAL';
  }

  // Below triple-point pressure: sublimation curve separates SOLID (left) and GAS (right)
  if (y < ty) {
    // Sublimation curve runs from (0, 0.04) to (tx, ty)
    const tNorm = ty > 0.04 ? (y - 0.04) / (ty - 0.04) : 1;
    const subX = Math.max(0, tx * Math.pow(Math.max(0, tNorm), 0.72));
    return x <= subX ? 'SOLID' : 'GAS';
  }

  // Above triple-point pressure: melting line separates SOLID (left) from LIQUID/GAS
  const meltX = tx + mol.meltTilt * ((y - ty) / Math.max(0.01, 1 - ty));
  if (x <= meltX) {
    return 'SOLID';
  }

  // Right of melting line, below critical point: vaporization curve separates LIQUID (above) and GAS (below)
  if (x < cx) {
    const u = (x - tx) / Math.max(0.01, cx - tx);
    const vapY = ty + (cy - ty) * Math.pow(Math.max(0, u), 1.35);
    return y >= vapY ? 'LIQUID' : 'GAS';
  }

  // Right of critical T and below critical P => GAS
  return 'GAS';
}

export class PhaseDiagramRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private isDragging = false;
  private onInteract: (pressPct: number, tempPct: number) => void;

  // Plot padding inside canvas CSS pixels
  private readonly padL = 36;
  private readonly padR = 14;
  private readonly padT = 14;
  private readonly padB = 26;

  constructor(
    canvas: HTMLCanvasElement,
    onInteract: (pressPct: number, tempPct: number) => void
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for phase diagram');
    this.ctx = ctx;
    this.onInteract = onInteract;

    this.bindPointer();
    this.resize();
  }

  private bindPointer(): void {
    const updateFromEvent = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const plotW = Math.max(10, rect.width - this.padL - this.padR);
      const plotH = Math.max(10, rect.height - this.padT - this.padB);
      const localX = e.clientX - rect.left - this.padL;
      const localY = e.clientY - rect.top - this.padT;
      const tempPct = Math.max(0, Math.min(100, (localX / plotW) * 100));
      const pressPct = Math.max(0, Math.min(100, (1 - localY / plotH) * 100));
      this.onInteract(
        Math.round(pressPct * 2) / 2,
        Math.round(tempPct * 2) / 2
      );
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.canvas.setPointerCapture?.(e.pointerId);
      updateFromEvent(e);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      updateFromEvent(e);
    });

    const endDrag = () => {
      this.isDragging = false;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(200, Math.floor(rect.width));
    const h = Math.max(100, Math.floor(rect.height));
    if (
      this.canvas.width !== Math.floor(w * dpr) ||
      this.canvas.height !== Math.floor(h * dpr)
    ) {
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public render(state: DiagramRenderState): void {
    this.resize();
    const ctx = this.ctx;
    const rect = this.canvas.getBoundingClientRect();
    const W = Math.max(200, rect.width);
    const H = Math.max(100, rect.height);
    const pL = this.padL;
    const pR = this.padR;
    const pT = this.padT;
    const pB = this.padB;
    const plotW = W - pL - pR;
    const plotH = H - pT - pB;

    const toX = (normX: number) => pL + normX * plotW;
    const toY = (normY: number) => pT + (1 - normY) * plotH;

    // Background fill
    ctx.fillStyle = '#061022';
    ctx.fillRect(0, 0, W, H);

    // If no molecule selected yet, prompt cleanly
    if (!state.molecule) {
      this.drawGridAndAxes(ctx, pL, pT, plotW, plotH, W, H, null);
      ctx.fillStyle = 'rgba(14, 30, 62, 0.85)';
      ctx.fillRect(pL + 16, pT + plotH * 0.34, plotW - 32, plotH * 0.32);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pL + 16, pT + plotH * 0.34, plotW - 32, plotH * 0.32);

      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 13px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        'STEP 1: PICK A RAIN MOLECULE ABOVE',
        pL + plotW / 2,
        pT + plotH * 0.5
      );
      return;
    }

    const mol = state.molecule;
    const tx = mol.tripleX;
    const ty = mol.tripleY;
    const cx = mol.criticalX;
    const cy = mol.criticalY;
    const meltTopX = Math.max(0.05, Math.min(0.95, tx + mol.meltTilt));

    // Clip to plot area for phase regions
    ctx.save();
    ctx.beginPath();
    ctx.rect(pL, pT, plotW, plotH);
    ctx.clip();

    // 1. GAS base fill (warm amber-coral)
    ctx.fillStyle = 'rgba(249, 115, 22, 0.20)';
    ctx.fillRect(pL, pT, plotW, plotH);

    // 2. SOLID region (cool icy sapphire)
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(1));
    ctx.lineTo(toX(meltTopX), toY(1));
    ctx.lineTo(toX(tx), toY(ty));
    // Sublimation curve down to (0, 0.04)
    for (let i = 10; i >= 0; i--) {
      const f = i / 10;
      const sy = 0.04 + f * (ty - 0.04);
      const sx = tx * Math.pow(f, 0.72);
      ctx.lineTo(toX(sx), toY(sy));
    }
    ctx.lineTo(toX(0), toY(0));
    ctx.closePath();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.fill();

    // 3. LIQUID region (vibrant emerald-teal)
    ctx.beginPath();
    ctx.moveTo(toX(meltTopX), toY(1));
    ctx.lineTo(toX(cx), toY(1));
    ctx.lineTo(toX(cx), toY(cy));
    for (let i = 12; i >= 0; i--) {
      const u = i / 12;
      const vx = tx + u * (cx - tx);
      const vy = ty + (cy - ty) * Math.pow(u, 1.35);
      ctx.lineTo(toX(vx), toY(vy));
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(45, 212, 191, 0.28)';
    ctx.fill();

    // 4. SUPERCRITICAL region (electric violet)
    ctx.fillStyle = 'rgba(192, 132, 252, 0.25)';
    ctx.fillRect(toX(cx), toY(1), toX(1) - toX(cx), toY(cy) - toY(1));

    // Subtle dashed dividers for supercritical
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.65)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(toX(cx), toY(cy));
    ctx.lineTo(toX(cx), toY(1));
    ctx.moveTo(toX(cx), toY(cy));
    ctx.lineTo(toX(1), toY(cy));
    ctx.stroke();
    ctx.setLineDash([]);

    // Crisp phase boundary curves
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    // Sublimation curve
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const f = i / 12;
      const sy = 0.04 + f * (ty - 0.04);
      const sx = tx * Math.pow(f, 0.72);
      if (i === 0) ctx.moveTo(toX(sx), toY(sy));
      else ctx.lineTo(toX(sx), toY(sy));
    }
    ctx.stroke();

    // Melting curve
    ctx.beginPath();
    ctx.moveTo(toX(tx), toY(ty));
    ctx.lineTo(toX(meltTopX), toY(1));
    ctx.stroke();

    // Vaporization curve
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const vx = tx + u * (cx - tx);
      const vy = ty + (cy - ty) * Math.pow(u, 1.35);
      if (i === 0) ctx.moveTo(toX(vx), toY(vy));
      else ctx.lineTo(toX(vx), toY(vy));
    }
    ctx.stroke();

    // Zone Labels
    ctx.font = '700 10.5px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = 'rgba(125, 211, 252, 0.92)';
    ctx.fillText('SOLID', toX(Math.max(0.1, tx * 0.48)), toY(0.66));

    ctx.fillStyle = 'rgba(94, 234, 212, 0.95)';
    ctx.fillText('LIQUID', toX((tx + cx) * 0.5), toY(Math.min(0.88, (ty + 1) * 0.58)));

    ctx.fillStyle = 'rgba(253, 186, 116, 0.95)';
    ctx.fillText('GAS', toX(Math.min(0.86, tx + (1 - tx) * 0.56)), toY(Math.max(0.16, ty * 0.75)));

    ctx.fillStyle = 'rgba(216, 180, 254, 0.9)';
    ctx.font = '700 9px "Chakra Petch", sans-serif';
    ctx.fillText('SUPER', toX((cx + 1) * 0.5), toY((cy + 1) * 0.5));

    // Triple Point & Critical Point dots
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(toX(tx), toY(ty), 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(toX(cx), toY(cy), 4, 0, Math.PI * 2);
    ctx.fill();

    // Target Condensation Zone (when correct molecule is selected)
    if (state.isMoleculeCorrect) {
      const targetX = toX(state.world.targetTempPct / 100);
      const targetY = toY(state.world.targetPressPct / 100);
      const rx = (state.world.tolerancePct / 100) * plotW;
      const ry = (state.world.tolerancePct / 100) * plotH;
      const pulse = 1 + 0.08 * Math.sin(state.timeSec * 5.2);

      // Soft target glow
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(targetX, targetY, rx * pulse, ry * pulse, 0, 0, Math.PI * 2);
      ctx.fillStyle = state.isLockedIn
        ? 'rgba(52, 211, 153, 0.34)'
        : 'rgba(251, 191, 36, 0.24)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = state.isLockedIn ? '#34d399' : '#fbbf24';
      ctx.setLineDash([5, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target caption
      ctx.fillStyle = state.isLockedIn ? '#6ee7b7' : '#fde047';
      ctx.font = '700 9.5px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        state.isLockedIn ? 'LOCKED!' : 'TARGET ZONE',
        targetX,
        Math.max(pT + 10, targetY - ry - 7)
      );
      ctx.restore();
    } else {
      // Mismatch overlay banner at top of chart
      ctx.fillStyle = 'rgba(127, 29, 29, 0.82)';
      ctx.fillRect(pL + 6, pT + 6, plotW - 12, 22);
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.8)';
      ctx.lineWidth = 1;
      ctx.strokeRect(pL + 6, pT + 6, plotW - 12, 22);
      ctx.fillStyle = '#fecdd3';
      ctx.font = '700 10.5px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${mol.name.toUpperCase()} DOES NOT RAIN ON ${state.world.name} — TRY ANOTHER MOLECULE!`,
        pL + plotW / 2,
        pT + 17
      );
    }

    // Player Live Weather Probe Crosshair
    const probeX = toX(state.tempPct / 100);
    const probeY = toY(state.pressPct / 100);

    // Crosshair guide lines
    ctx.strokeStyle = state.spikeActive
      ? 'rgba(239, 68, 68, 0.7)'
      : state.isLockedIn
        ? 'rgba(52, 211, 153, 0.65)'
        : 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(probeX, pT);
    ctx.lineTo(probeX, pT + plotH);
    ctx.moveTo(pL, probeY);
    ctx.lineTo(pL + plotW, probeY);
    ctx.stroke();

    // Probe dot
    ctx.beginPath();
    ctx.arc(probeX, probeY, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = state.spikeActive
      ? '#ef4444'
      : state.isLockedIn
        ? '#34d399'
        : '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#071124';
    ctx.stroke();

    ctx.restore();

    // Axes & Ticks
    this.drawGridAndAxes(ctx, pL, pT, plotW, plotH, W, H, mol);
  }

  private drawGridAndAxes(
    ctx: CanvasRenderingContext2D,
    pL: number,
    pT: number,
    plotW: number,
    plotH: number,
    W: number,
    H: number,
    mol: MoleculeSpec | null
  ): void {
    // Border
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(pL, pT, plotW, plotH);

    // Axis labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('TEMPERATURE (K) →', pL + plotW / 2, H - 3);

    ctx.save();
    ctx.translate(12, pT + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('PRESSURE (bar) →', 0, 0);
    ctx.restore();

    if (mol) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 9.5px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${mol.minTempK}K`, pL + 2, H - 3);
      ctx.textAlign = 'right';
      ctx.fillText(`${mol.maxTempK}K`, W - this.padR, H - 3);
    }
  }
}
