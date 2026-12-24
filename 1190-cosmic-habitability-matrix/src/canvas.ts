import { WORLD_ORDER, WORLDS } from './data';
import type { ScreenMode, WorldId } from './types';

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface LaunchArc {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  progress: number;
  color: string;
}

export class SpaceCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private mode: ScreenMode = 'title';

  private bgImg: HTMLImageElement | null = null;
  private planetImgs: Partial<Record<WorldId, HTMLImageElement>> = {};
  private stars: Star[] = [];
  private particles: BurstParticle[] = [];
  private arcs: LaunchArc[] = [];
  private onResizeBound: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    this.initStars();
    this.loadImages();
    this.onResizeBound = () => this.resize();
    this.resize();
    window.addEventListener('resize', this.onResizeBound);
  }

  private initStars(): void {
    this.stars = [];
    for (let i = 0; i < 95; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.65,
        speed: 0.8 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private loadImages(): void {
    const bg = new Image();
    bg.src = 'assets/backgrounds/space_backdrop.png';
    bg.onload = () => {
      this.bgImg = bg;
    };

    for (const id of WORLD_ORDER) {
      const img = new Image();
      img.src = WORLDS[id].spritePath;
      img.onload = () => {
        this.planetImgs[id] = img;
      };
    }
  }

  public setMode(mode: ScreenMode): void {
    this.mode = mode;
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public triggerLaunchFx(worldIndex: number, color: string): void {
    const startX = this.width * 0.5;
    const startY = this.height * 0.92;
    const targetX = this.width * (0.14 + worldIndex * 0.14);
    const targetY = this.height * 0.42;
    this.arcs.push({
      x0: startX,
      y0: startY,
      x1: targetX,
      y1: targetY,
      progress: 0,
      color,
    });
  }

  public triggerBurst(color: string, count = 28): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.45;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 70 + Math.random() * 190;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.55,
        color,
        size: 2.5 + Math.random() * 3.5,
      });
    }
  }

  public step(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.1);
    this.time += clamped;

    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].progress += clamped * 1.15;
      if (this.arcs[i].progress >= 1.25) {
        this.arcs.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clamped;
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vx *= 0.97;
      p.vy *= 0.97;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.fillStyle = '#060b18';
    ctx.fillRect(0, 0, w, h);

    // Draw full-bleed cover space backdrop
    if (this.bgImg && this.bgImg.naturalWidth > 0) {
      const scale = Math.max(w / this.bgImg.naturalWidth, h / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * scale;
      const dh = this.bgImg.naturalHeight * scale;
      const dx = (w - dw) * 0.5;
      const dy = (h - dh) * 0.5;
      ctx.globalAlpha = 0.86;
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Twinkling starfield
    for (const s of this.stars) {
      const twinkle = 0.45 + 0.55 * Math.sin(this.time * s.speed + s.phase);
      ctx.fillStyle = `rgba(215, 238, 255, ${(s.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle orbital grid rings in background
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    const cx = w * 0.5;
    const cy = this.mode === 'title' ? h * 0.52 : h * 1.05;
    const maxR = Math.max(w, h) * 0.72;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (maxR * i) / 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Title screen animated 5-world showcase orbiting gently behind the title
    if (this.mode === 'title') {
      const radiusX = Math.min(w * 0.39, 430);
      const radiusY = Math.min(h * 0.33, 210);
      const planetSize = Math.max(54, Math.min(96, Math.min(w, h) * 0.13));

      WORLD_ORDER.forEach((id, idx) => {
        const img = this.planetImgs[id];
        if (!img) return;
        const angle = (idx / WORLD_ORDER.length) * Math.PI * 2 + this.time * 0.14;
        const px = cx + Math.cos(angle) * radiusX;
        const py = h * 0.5 + Math.sin(angle) * radiusY;
        const depthScale = 0.84 + 0.22 * Math.sin(angle);
        const sz = planetSize * depthScale;

        ctx.save();
        ctx.globalAlpha = 0.72 + 0.28 * ((Math.sin(angle) + 1) * 0.5);
        ctx.drawImage(img, px - sz * 0.5, py - sz * 0.5, sz, sz);
        ctx.restore();
      });
    }

    // Animated probe launch trajectory arcs
    for (const arc of this.arcs) {
      const t = Math.min(1, arc.progress);
      const mx = (arc.x0 + arc.x1) * 0.5;
      const my = Math.min(arc.y0, arc.y1) - 110;

      ctx.save();
      ctx.strokeStyle = arc.color;
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, arc.progress - 0.85) * 2.5) * 0.75;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(arc.x0, arc.y0);
      ctx.quadraticCurveTo(mx, my, arc.x1, arc.y1);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving telemetry dot along quadratic Bezier
      const omt = 1 - t;
      const px = omt * omt * arc.x0 + 2 * omt * t * mx + t * t * arc.x1;
      const py = omt * omt * arc.y0 + 2 * omt * t * my + t * t * arc.y1;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Breakthrough celebration particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  public dispose(): void {
    window.removeEventListener('resize', this.onResizeBound);
  }
}
