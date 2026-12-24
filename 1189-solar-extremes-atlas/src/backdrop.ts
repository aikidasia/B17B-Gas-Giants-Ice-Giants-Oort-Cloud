interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
  tint: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
}

export class CosmosBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgLoaded = false;
  private stars: Star[] = [];
  private particles: Particle[] = [];
  private width = 1280;
  private height = 720;
  private time = 0;
  private rafId = 0;
  private lastTs = 0;
  private paused = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D context for cosmos-canvas');
    }
    this.ctx = ctx;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImg.src = 'assets/backgrounds/cosmos_bg.png';

    this.resize();
    this.seedStars();
    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    this.resize();
    this.seedStars();
  };

  private resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private seedStars(): void {
    const count = Math.min(95, Math.max(40, Math.floor((this.width * this.height) / 14000)));
    const tints = ['#E2E8F0', '#BAE6FD', '#FDE68A', '#C4B5FD'];
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 0.6 + Math.random() * 1.4,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.4,
        tint: tints[i % tints.length],
      });
    }
  }

  public burst(x?: number, y?: number, color = '#38BDF8', count = 28): void {
    const cx = x ?? this.width * 0.5;
    const cy = y ?? this.height * 0.44;
    const palette = [color, '#38BDF8', '#10B981', '#F59E0B'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 70 + Math.random() * 210;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        r: 2 + Math.random() * 3.2,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.55,
        color: palette[i % palette.length],
      });
    }
  }

  public start(): void {
    if (this.rafId) return;
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      if (!this.paused) {
        this.step(dt);
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public step(dt: number): void {
    this.time += dt;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy = p.vy * 0.96 + 80 * dt;
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Base deep space fill
    ctx.fillStyle = '#0B1020';
    ctx.fillRect(0, 0, this.width, this.height);

    // Cover-fit generated cosmic astrolabe backdrop
    if (this.bgLoaded) {
      const scale = Math.max(this.width / this.bgImg.width, this.height / this.bgImg.height);
      const dw = this.bgImg.width * scale;
      const dh = this.bgImg.height * scale;
      const dx = (this.width - dw) * 0.5;
      const dy = (this.height - dh) * 0.5;
      ctx.globalAlpha = 0.78;
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Subtle rotating observatory coordinate ring
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const ringR = Math.min(this.width, this.height) * 0.44;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.03);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
    ctx.lineWidth = 1;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Twinkling stars
    for (const s of this.stars) {
      const tw = 0.55 + 0.45 * Math.sin(this.time * s.speed + s.phase);
      ctx.globalAlpha = s.alpha * tw;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Celebration particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
  }
}
