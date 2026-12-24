import { COMPONENT_MAP } from '../data/components';
import { PlacedModule } from '../types';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Edge {
  a: Vec3;
  b: Vec3;
  color: string;
}

/**
 * Renders a rotating 3D-projected holographic wireframe of the player's
 * assembled modular spacecraft with drag-to-orbit camera control.
 */
export class HoloWireframeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private yaw = 0.6;
  private pitch = 0.52;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private timeSec = 0;
  private modules: PlacedModule[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.yaw += dx * 0.012;
      this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch + dy * 0.01));
    });

    const stopDrag = () => {
      this.dragging = false;
    };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);
  }

  public setModules(modules: PlacedModule[]): void {
    this.modules = modules;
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
    if (!this.dragging) {
      this.yaw += dt * 0.45;
    }
  }

  private addBox(edges: Edge[], cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, color: string): void {
    const hx = sx / 2;
    const hy = sy / 2;
    const hz = sz / 2;
    const pts: Vec3[] = [
      { x: cx - hx, y: cy - hy, z: cz - hz },
      { x: cx + hx, y: cy - hy, z: cz - hz },
      { x: cx + hx, y: cy + hy, z: cz - hz },
      { x: cx - hx, y: cy + hy, z: cz - hz },
      { x: cx - hx, y: cy - hy, z: cz + hz },
      { x: cx + hx, y: cy - hy, z: cz + hz },
      { x: cx + hx, y: cy + hy, z: cz + hz },
      { x: cx - hx, y: cy + hy, z: cz + hz },
    ];
    const pairs = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    for (const [i, j] of pairs) {
      edges.push({ a: pts[i], b: pts[j], color });
    }
  }

  private buildEdges(): Edge[] {
    const edges: Edge[] = [];

    // Base chassis wireframe frame
    this.addBox(edges, 0, 0, 0, 4.8, 0.14, 4.8, 'rgba(56, 189, 248, 0.25)');

    for (const mod of this.modules) {
      const gx = (mod.col - 2) * 0.95;
      const gz = (mod.row - 2) * 0.95;
      const def = COMPONENT_MAP[mod.componentId];
      const color = def?.accentColor ?? '#38bdf8';

      switch (mod.componentId) {
        case 'core':
          this.addBox(edges, gx, 0.38, gz, 0.85, 0.72, 0.85, color);
          this.addBox(edges, gx, 0.38, gz, 0.42, 0.9, 0.42, '#00f0ff');
          break;
        case 'solar_array':
          this.addBox(edges, gx, 0.28, gz, 0.88, 0.08, 0.62, color);
          edges.push({
            a: { x: gx - 0.44, y: 0.28, z: gz },
            b: { x: gx + 0.44, y: 0.28, z: gz },
            color,
          });
          edges.push({
            a: { x: gx, y: 0.05, z: gz },
            b: { x: gx, y: 0.28, z: gz },
            color,
          });
          break;
        case 'high_gain_dish':
        case 'med_antenna': {
          const rad = mod.componentId === 'high_gain_dish' ? 0.56 : 0.34;
          const h = mod.componentId === 'high_gain_dish' ? 0.85 : 0.68;
          const segs = 8;
          const rimY = h;
          const base = { x: gx, y: 0.12, z: gz };
          const feed = { x: gx, y: h + 0.35, z: gz };
          for (let i = 0; i < segs; i++) {
            const a1 = (i / segs) * Math.PI * 2;
            const a2 = ((i + 1) / segs) * Math.PI * 2;
            const p1 = { x: gx + Math.cos(a1) * rad, y: rimY, z: gz + Math.sin(a1) * rad };
            const p2 = { x: gx + Math.cos(a2) * rad, y: rimY, z: gz + Math.sin(a2) * rad };
            edges.push({ a: p1, b: p2, color });
            edges.push({ a: base, b: p1, color });
            if (i % 2 === 0) edges.push({ a: p1, b: feed, color });
          }
          break;
        }
        case 'sunshield':
          // Wide protective canopy hovering above bay
          this.addBox(edges, gx, 0.55, gz, 0.9, 0.08, 0.9, color);
          this.addBox(edges, gx, 0.38, gz, 0.72, 0.06, 0.72, color);
          break;
        case 'rad_vault':
          this.addBox(edges, gx, 0.42, gz, 0.78, 0.78, 0.78, color);
          this.addBox(edges, gx, 0.42, gz, 0.52, 0.52, 0.52, '#ffffff');
          break;
        case 'nuclear_drone':
          this.addBox(edges, gx, 0.42, gz, 0.56, 0.34, 0.56, color);
          edges.push(
            { a: { x: gx - 0.48, y: 0.62, z: gz - 0.48 }, b: { x: gx + 0.48, y: 0.62, z: gz + 0.48 }, color },
            { a: { x: gx + 0.48, y: 0.62, z: gz - 0.48 }, b: { x: gx - 0.48, y: 0.62, z: gz + 0.48 }, color },
          );
          break;
        case 'magnetometer':
          this.addBox(edges, gx, 0.22, gz, 0.48, 0.32, 0.48, color);
          edges.push({ a: { x: gx, y: 0.35, z: gz }, b: { x: gx, y: 1.25, z: gz }, color });
          this.addBox(edges, gx, 1.28, gz, 0.22, 0.22, 0.22, '#ffffff');
          break;
        default:
          this.addBox(edges, gx, 0.32, gz, 0.68, 0.52, 0.68, color);
          break;
      }

      // Conduit line to core
      if (!(mod.row === 2 && mod.col === 2)) {
        edges.push({
          a: { x: 0, y: 0.1, z: 0 },
          b: { x: gx, y: 0.1, z: gz },
          color: 'rgba(0, 240, 255, 0.38)',
        });
      }
    }

    return edges;
  }

  private project(p: Vec3, w: number, h: number): { x: number; y: number; depth: number } {
    const cosY = Math.cos(this.yaw);
    const sinY = Math.sin(this.yaw);
    const cosP = Math.cos(this.pitch);
    const sinP = Math.sin(this.pitch);

    // Rotate around Y
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.x * sinY + p.z * cosY;
    // Rotate around X (pitch)
    const y2 = p.y * cosP - z1 * sinP;
    const z2 = p.y * sinP + z1 * cosP;

    const camDist = 7.4;
    const scale = Math.min(w, h) * 0.92;
    const inv = scale / Math.max(1.5, camDist + z2);
    return {
      x: w / 2 + x1 * inv,
      y: h * 0.56 - y2 * inv,
      depth: z2,
    };
  }

  public render(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) return;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    // Holographic dark backdrop
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.65);
    grad.addColorStop(0, '#0f2b48');
    grad.addColorStop(1, '#071324');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle hologram horizontal scanlines
    ctx.fillStyle = 'rgba(0, 240, 255, 0.035)';
    const offset = Math.floor((this.timeSec * 24) % 8);
    for (let y = offset; y < h; y += 8) {
      ctx.fillRect(0, y, w, 1);
    }

    // Glowing holographic base projection ring
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.72, Math.min(w, h) * 0.34, Math.min(w, h) * 0.11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const edges = this.buildEdges();
    ctx.save();
    ctx.lineCap = 'round';
    for (const e of edges) {
      const p1 = this.project(e.a, w, h);
      const p2 = this.project(e.b, w, h);
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();

    // HUD corner telemetry text
    ctx.save();
    ctx.font = '600 10px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(0, 240, 255, 0.8)';
    ctx.textAlign = 'left';
    ctx.fillText(`HOLO-CAD 3D // ${this.modules.length} MODULES`, 10, 18);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.fillText('DRAG TO ORBIT', w - 10, h - 10);
    ctx.restore();
  }
}
