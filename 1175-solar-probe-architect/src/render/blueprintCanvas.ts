import { COMPONENT_MAP } from '../data/components';
import { getEffectivePowerW } from '../sim/telemetry';
import { ComponentId, MissionBrief, PlacedModule } from '../types';
import { drawComponentSchematic } from './componentIcons';

export interface BlueprintCallbacks {
  onCellClick: (row: number, col: number) => void;
  onCellRightClick: (row: number, col: number) => void;
  onCellHover: (row: number | null, col: number | null) => void;
}

export class BlueprintCanvas {
  public readonly gridSize = 5;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: BlueprintCallbacks;
  private bgImage: HTMLImageElement;
  private bgReady = false;

  private hoverCell: { row: number; col: number } | null = null;
  private cursorCell: { row: number; col: number } | null = null;
  private cellRects: { x: number; y: number; size: number } = { x: 0, y: 0, size: 64 };
  private timeSec = 0;
  private ripples: { row: number; col: number; t: number; color: string }[] = [];

  private currentModules: PlacedModule[] = [];
  private currentMission: MissionBrief | null = null;
  private selectedComponent: ComponentId | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: BlueprintCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.callbacks = callbacks;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/bg_blueprint.png';

    this.bindEvents();
  }

  public setState(
    modules: PlacedModule[],
    mission: MissionBrief,
    selectedComponent: ComponentId | null,
    cursorCell: { row: number; col: number } | null = null,
  ): void {
    this.currentModules = modules;
    this.currentMission = mission;
    this.selectedComponent = selectedComponent;
    this.cursorCell = cursorCell;
  }

  public triggerRipple(row: number, col: number, color: string): void {
    this.ripples.push({ row, col, t: 0, color });
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(rect.width * dpr);
    this.canvas.height = Math.floor(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private getCellFromPoint(clientX: number, clientY: number): { row: number; col: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const col = Math.floor((x - this.cellRects.x) / this.cellRects.size);
    const row = Math.floor((y - this.cellRects.y) / this.cellRects.size);
    if (row >= 0 && row < this.gridSize && col >= 0 && col < this.gridSize) {
      return { row, col };
    }
    return null;
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointermove', (e) => {
      const cell = this.getCellFromPoint(e.clientX, e.clientY);
      const changed =
        cell?.row !== this.hoverCell?.row || cell?.col !== this.hoverCell?.col;
      this.hoverCell = cell;
      if (changed) {
        this.callbacks.onCellHover(cell ? cell.row : null, cell ? cell.col : null);
      }
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoverCell = null;
      this.callbacks.onCellHover(null, null);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return;
      const cell = this.getCellFromPoint(e.clientX, e.clientY);
      if (cell) {
        this.callbacks.onCellClick(cell.row, cell.col);
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const cell = this.getCellFromPoint(e.clientX, e.clientY);
      if (cell) {
        this.callbacks.onCellRightClick(cell.row, cell.col);
      }
    });

    // HTML5 drag-and-drop support from component palette
    this.canvas.addEventListener('dragover', (e) => {
      e.preventDefault();
      const cell = this.getCellFromPoint(e.clientX, e.clientY);
      this.hoverCell = cell;
    });

    this.canvas.addEventListener('dragleave', () => {
      this.hoverCell = null;
    });

    this.canvas.addEventListener('drop', (e) => {
      e.preventDefault();
      const cell = this.getCellFromPoint(e.clientX, e.clientY);
      if (cell) {
        this.callbacks.onCellClick(cell.row, cell.col);
      }
    });
  }

  public update(dt: number): void {
    this.timeSec += dt;
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].t += dt * 2.4;
      if (this.ripples[i].t >= 1) {
        this.ripples.splice(i, 1);
      }
    }
  }

  public render(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) return;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    // 1. Blueprint navy background + generated orbital drafting art
    ctx.fillStyle = '#0a192f';
    ctx.fillRect(0, 0, w, h);

    if (this.bgReady) {
      const imgRatio = this.bgImage.width / this.bgImage.height;
      const canvasRatio = w / h;
      let drawW = w;
      let drawH = h;
      let ox = 0;
      let oy = 0;
      if (canvasRatio > imgRatio) {
        drawH = w / imgRatio;
        oy = (h - drawH) / 2;
      } else {
        drawW = h * imgRatio;
        ox = (w - drawW) / 2;
      }
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
      ctx.restore();
    }

    // 2. Crisp drafting minor/major grid lines
    const minorStep = 28;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < w; x += minorStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += minorStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // 3. Compute spacecraft chassis 5x5 bay grid layout
    const padX = Math.max(24, w * 0.08);
    const padY = Math.max(28, h * 0.09);
    const maxBoardSize = Math.min(w - padX * 2, h - padY * 2, 460);
    const cellSize = Math.floor(maxBoardSize / this.gridSize);
    const boardSize = cellSize * this.gridSize;
    const startX = Math.floor((w - boardSize) / 2);
    const startY = Math.floor((h - boardSize) / 2);
    this.cellRects = { x: startX, y: startY, size: cellSize };

    // Outer technical frame & orbital compass ring
    const centerX = startX + boardSize / 2;
    const centerY = startY + boardSize / 2;
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.14)';
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, boardSize * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotating subtle radar sweep arc
    const sweepAngle = (this.timeSec * 0.45) % (Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, boardSize * 0.62, sweepAngle, sweepAngle + 0.55);
    ctx.stroke();
    ctx.restore();

    // Chassis backing plate
    ctx.save();
    ctx.fillStyle = 'rgba(13, 33, 55, 0.86)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(startX - 10, startY - 10, boardSize + 20, boardSize + 20, 10);
    ctx.fill();
    ctx.stroke();

    // Corner engineering brackets
    const bLen = 16;
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2.4;
    const corners = [
      [startX - 14, startY - 14, 1, 1],
      [startX + boardSize + 14, startY - 14, -1, 1],
      [startX - 14, startY + boardSize + 14, 1, -1],
      [startX + boardSize + 14, startY + boardSize + 14, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * bLen, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * bLen);
      ctx.stroke();
    }

    // Blueprint header tag above chassis
    ctx.font = '600 11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
    if (boardSize >= 340) {
      ctx.textAlign = 'left';
      ctx.fillText('SPACECRAFT BUS // 5x5 MATRIX', startX - 6, startY - 18);
      ctx.textAlign = 'right';
      ctx.fillText(
        this.currentMission ? `TARGET: ${this.currentMission.targetBody.toUpperCase()}` : 'READY',
        startX + boardSize + 6,
        startY - 18,
      );
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(
        this.currentMission ? `5x5 BUS • ${this.currentMission.targetBody.toUpperCase()}` : '5x5 BUS',
        centerX,
        startY - 16,
      );
    }
    ctx.restore();

    // 4. Draw live glowing power/data conduits from core (2,2) to every placed module
    const coreCx = startX + 2.5 * cellSize;
    const coreCy = startY + 2.5 * cellSize;
    ctx.save();
    for (const mod of this.currentModules) {
      if (mod.row === 2 && mod.col === 2) continue;
      const mx = startX + (mod.col + 0.5) * cellSize;
      const my = startY + (mod.row + 0.5) * cellSize;
      const def = COMPONENT_MAP[mod.componentId];
      ctx.strokeStyle = def ? `${def.accentColor}66` : 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(coreCx, coreCy);
      ctx.lineTo(mx, coreCy);
      ctx.lineTo(mx, my);
      ctx.stroke();

      // Animated energy pulse dot along conduit
      const phase = (this.timeSec * 0.75 + mod.row * 0.19 + mod.col * 0.13) % 1;
      const px = phase < 0.5 ? coreCx + (mx - coreCx) * (phase * 2) : mx;
      const py = phase < 0.5 ? coreCy : coreCy + (my - coreCy) * ((phase - 0.5) * 2);
      ctx.fillStyle = def?.accentColor ?? '#00f0ff';
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5. Draw 5x5 Snap-On Instrument Bays
    const modByKey = new Map<string, PlacedModule>();
    for (const m of this.currentModules) {
      modByKey.set(`${m.row},${m.col}`, m);
    }

    for (let r = 0; r < this.gridSize; r++) {
      for (let c = 0; c < this.gridSize; c++) {
        const x = startX + c * cellSize;
        const y = startY + r * cellSize;
        const pad = 4;
        const bx = x + pad;
        const by = y + pad;
        const bs = cellSize - pad * 2;
        const mod = modByKey.get(`${r},${c}`);
        const isHover =
          (this.hoverCell?.row === r && this.hoverCell?.col === c) ||
          (this.cursorCell?.row === r && this.cursorCell?.col === c);
        const isCore = r === 2 && c === 2;

        ctx.save();
        // Bay fill & border
        if (mod) {
          const def = COMPONENT_MAP[mod.componentId];
          ctx.fillStyle = isCore ? 'rgba(14, 116, 144, 0.35)' : 'rgba(15, 39, 66, 0.92)';
          ctx.strokeStyle = isHover ? '#ffffff' : def.accentColor;
          ctx.lineWidth = isHover ? 2.2 : 1.6;
        } else {
          ctx.fillStyle = isHover
            ? 'rgba(0, 240, 255, 0.14)'
            : 'rgba(10, 25, 47, 0.62)';
          ctx.strokeStyle = isHover
            ? '#00f0ff'
            : 'rgba(56, 189, 248, 0.28)';
          ctx.lineWidth = isHover ? 1.8 : 1;
        }

        ctx.beginPath();
        ctx.roundRect(bx, by, bs, bs, 6);
        ctx.fill();
        ctx.stroke();

        // Empty bay crosshair + coordinate label
        if (!mod) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + cellSize / 2 - 5, y + cellSize / 2);
          ctx.lineTo(x + cellSize / 2 + 5, y + cellSize / 2);
          ctx.moveTo(x + cellSize / 2, y + cellSize / 2 - 5);
          ctx.lineTo(x + cellSize / 2, y + cellSize / 2 + 5);
          ctx.stroke();

          ctx.font = '500 9px "Space Mono", monospace';
          ctx.fillStyle = 'rgba(148, 163, 184, 0.38)';
          ctx.textAlign = 'left';
          ctx.fillText(`B${r + 1}${c + 1}`, bx + 4, by + 11);

          // Ghost preview of selected component on hover
          if (isHover && this.selectedComponent) {
            ctx.save();
            ctx.globalAlpha = 0.55;
            drawComponentSchematic(
              ctx,
              this.selectedComponent,
              x + cellSize / 2,
              y + cellSize / 2 - 3,
              bs * 0.34,
              this.timeSec,
            );
            ctx.restore();
          }
        } else {
          const def = COMPONENT_MAP[mod.componentId];
          drawComponentSchematic(
            ctx,
            mod.componentId,
            x + cellSize / 2,
            y + cellSize / 2 - (cellSize >= 66 ? 6 : 3),
            bs * 0.34,
            this.timeSec,
          );

          // Short label + power readout inside bay
          ctx.font = `700 ${cellSize >= 68 ? 10 : 9}px "Chakra Petch", sans-serif`;
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'center';
          ctx.fillText(def.shortName, x + cellSize / 2, by + bs - 4);

          if (this.currentMission && cellSize >= 64) {
            const p = getEffectivePowerW(mod.componentId, this.currentMission);
            ctx.font = '600 9px "Space Mono", monospace';
            ctx.fillStyle = p >= 0 ? '#34d399' : '#94a3b8';
            ctx.textAlign = 'right';
            ctx.fillText(`${p >= 0 ? '+' : ''}${p}W`, bx + bs - 3, by + 11);
          }
        }
        ctx.restore();
      }
    }

    // 6. Placement ripples
    for (const rip of this.ripples) {
      const cx = startX + (rip.col + 0.5) * cellSize;
      const cy = startY + (rip.row + 0.5) * cellSize;
      const radius = cellSize * (0.3 + rip.t * 0.65);
      ctx.save();
      ctx.strokeStyle = rip.color;
      ctx.globalAlpha = Math.max(0, 1 - rip.t);
      ctx.lineWidth = 2.5 * (1 - rip.t * 0.5);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Subtle interaction hint footer below grid
    ctx.save();
    ctx.font = '500 11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
    ctx.textAlign = 'center';
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const hint = isCoarse
      ? 'TAP BAY TO SNAP COMPONENT • TAP OCCUPIED BAY TO REMOVE'
      : 'CLICK OR DRAG COMPONENT INTO BAY • RIGHT-CLICK OR CLICK SAME BAY TO REMOVE';
    ctx.fillText(hint, centerX, startY + boardSize + 24);
    ctx.restore();
  }
}
