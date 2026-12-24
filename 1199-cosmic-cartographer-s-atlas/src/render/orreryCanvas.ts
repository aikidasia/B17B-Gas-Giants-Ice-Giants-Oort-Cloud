import { WORLDS, WORLDS_BY_ID } from '../data/solarSystem';
import type { WorldData } from '../types';
import { getPlanetSprite } from './planetArtist';

export type OrreryZoom = 'full' | 'inner' | 'outer';

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface SolarWindParticle {
  angle: number;
  dist: number;
  speed: number;
  alpha: number;
}

interface UnlockBurst {
  worldId: string;
  age: number;
  maxAge: number;
  color: string;
}

interface RenderedWorldHit {
  worldId: string;
  x: number;
  y: number;
  hitRadius: number;
  solved: boolean;
}

export class OrreryCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private backdropImg: HTMLImageElement;
  private backdropLoaded = false;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  private simTime = 0;
  private paused = false;
  private speedMult = 1;
  private zoomMode: OrreryZoom = 'full';
  private interactive = false;

  private solvedIds = new Set<string>();
  private hoveredWorldId: string | null = null;
  private focusedWorldId: string | null = null;

  private stars: Star[] = [];
  private windParticles: SolarWindParticle[] = [];
  private bursts: UnlockBurst[] = [];
  private hitTargets: RenderedWorldHit[] = [];

  private onWorldClick: (worldId: string) => void;

  constructor(canvas: HTMLCanvasElement, onWorldClick: (worldId: string) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;
    this.onWorldClick = onWorldClick;

    this.backdropImg = new Image();
    this.backdropImg.onload = () => {
      this.backdropLoaded = true;
    };
    this.backdropImg.src = 'assets/backgrounds/atlas_starfield.png';

    this.initAmbientParticles();
    this.bindEvents();
    this.resize();
  }

  private initAmbientParticles(): void {
    // Deterministic pseudo-random stars so visual frames are clean & crisp
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 95; i++) {
      this.stars.push({
        x: rand(),
        y: rand(),
        r: 0.6 + rand() * 1.4,
        phase: rand() * Math.PI * 2,
        speed: 0.7 + rand() * 1.4,
      });
    }
    for (let i = 0; i < 42; i++) {
      this.windParticles.push({
        angle: rand() * Math.PI * 2,
        dist: 0.04 + rand() * 0.44,
        speed: 0.055 + rand() * 0.045,
        alpha: 0.25 + rand() * 0.4,
      });
    }
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointermove', (ev) => {
      if (!this.interactive) {
        this.hoveredWorldId = null;
        this.canvas.style.cursor = 'default';
        return;
      }
      const hit = this.pickWorld(ev.clientX, ev.clientY);
      this.hoveredWorldId = hit?.worldId ?? null;
      this.canvas.style.cursor = hit && hit.solved ? 'pointer' : 'default';
    });

    this.canvas.addEventListener('pointerdown', (ev) => {
      if (!this.interactive) return;
      const hit = this.pickWorld(ev.clientX, ev.clientY);
      if (hit && hit.solved) {
        this.focusedWorldId = hit.worldId;
        this.onWorldClick(hit.worldId);
      }
    });
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  setSolvedIds(ids: Iterable<string>): void {
    this.solvedIds = new Set(ids);
  }

  setInteractive(enabled: boolean): void {
    this.interactive = enabled;
    if (!enabled) {
      this.hoveredWorldId = null;
      this.canvas.style.cursor = 'default';
    }
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  isPaused(): boolean {
    return this.paused;
  }

  setSpeedMultiplier(mult: number): void {
    this.speedMult = mult;
  }

  setZoomMode(zoom: OrreryZoom): void {
    this.zoomMode = zoom;
  }

  setFocusedWorld(worldId: string | null): void {
    this.focusedWorldId = worldId;
  }

  triggerWorldUnlockBurst(worldId: string): void {
    const world = WORLDS_BY_ID[worldId];
    this.bursts.push({
      worldId,
      age: 0,
      maxAge: 1.25,
      color: world?.accentColor ?? '#e8c86e',
    });
  }

  step(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.1);
    if (!this.paused) {
      this.simTime += clamped * this.speedMult;
    }
    for (const p of this.windParticles) {
      p.dist += clamped * p.speed * (this.paused ? 0.2 : 1);
      if (p.dist > 0.48) {
        p.dist = 0.04;
      }
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      this.bursts[i].age += clamped;
      if (this.bursts[i].age >= this.bursts[i].maxAge) {
        this.bursts.splice(i, 1);
      }
    }
  }

  private pickWorld(clientX: number, clientY: number): RenderedWorldHit | null {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best: RenderedWorldHit | null = null;
    let bestDist = Infinity;
    for (const h of this.hitTargets) {
      const dx = x - h.x;
      const dy = y - h.y;
      const d = Math.hypot(dx, dy);
      if (d <= h.hitRadius && d < bestDist) {
        best = h;
        bestDist = d;
      }
    }
    return best;
  }

  render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep cosmic background + generated starfield atlas poster
    ctx.fillStyle = '#080c18';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.backdropLoaded) {
      const imgRatio = this.backdropImg.width / this.backdropImg.height;
      const viewRatio = this.width / this.height;
      let dw = this.width;
      let dh = this.height;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        dh = this.width / imgRatio;
        dy = (this.height - dh) / 2;
      } else {
        dw = this.height * imgRatio;
        dx = (this.width - dw) / 2;
      }
      ctx.globalAlpha = 0.56;
      ctx.drawImage(this.backdropImg, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Subtle radial vignette for crisp UI & Orrery contrast
    const vig = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      Math.min(this.width, this.height) * 0.18,
      this.width / 2,
      this.height / 2,
      Math.max(this.width, this.height) * 0.72
    );
    vig.addColorStop(0, 'rgba(11, 16, 32, 0.15)');
    vig.addColorStop(1, 'rgba(5, 8, 18, 0.72)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);

    // Twinkling stars
    for (const s of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.simTime * s.speed + s.phase));
      ctx.fillStyle = `rgba(245, 238, 220, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center & scale of the Orrery (framed cleanly above the bottom dock when interactive)
    const cx = this.width * 0.5;
    const cy = this.interactive ? this.height * 0.47 : this.height * 0.5;
    const minDim = Math.min(this.width, this.height);
    const zoomScale = this.zoomMode === 'inner' ? 1.85 : this.zoomMode === 'outer' ? 1.08 : 1.0;
    const maxRadius = minDim * (this.interactive ? 0.365 : 0.44) * zoomScale;

    // 2. Solar Wind particle streams radiating from Sun to Frost Line
    this.drawSolarWind(ctx, cx, cy, maxRadius);

    // 3. Orbital rings (9 tracks: 8 planets + Kuiper Belt)
    const ringRadii = this.computeRingRadii(maxRadius);
    this.drawOrbitTracks(ctx, cx, cy, ringRadii, maxRadius);

    // 4. Frost Line & Jovian Shepherding indicators
    this.drawFrostLine(ctx, cx, cy, (ringRadii[4] + ringRadii[5]) * 0.5);

    // 5. Glowing Sun at center
    this.drawSun(ctx, cx, cy, Math.max(14, maxRadius * 0.058));

    // 6. Compute positions & render planets + moons
    this.hitTargets = [];
    const planetPositions = new Map<string, { x: number; y: number; r: number }>();

    const planets = WORLDS.filter((w) => w.kind === 'planet' || w.id === 'charon');
    for (const world of planets) {
      const orbitR = ringRadii[world.orbitRing] ?? maxRadius * 0.9;
      const angle = world.initialAngle + this.simTime * world.orbitSpeed;
      const x = cx + Math.cos(angle) * orbitR;
      const y = cy + Math.sin(angle) * orbitR * 0.88; // Slight museum-poster elliptical tilt
      const solved = this.solvedIds.has(world.id);
      const drawR = Math.max(7, world.visualRadius * (minDim / 740) * (this.zoomMode === 'inner' ? 1.15 : 1.0));
      planetPositions.set(world.id, { x, y, r: drawR });

      // Jovian shepherding subtle gravitational resonance arcs around Jupiter
      if (world.id === 'jupiter' && solved) {
        this.drawJovianShepherding(ctx, x, y, drawR);
      }

      this.drawOrreryWorld(ctx, world, x, y, drawR, solved);
    }

    // 7. Render moons orbiting their parent planets
    const moons = WORLDS.filter((w) => w.kind === 'moon' && w.parentId && w.parentId !== 'kuiper');
    for (const moon of moons) {
      const parent = planetPositions.get(moon.parentId!);
      if (!parent) continue;
      const moonOrbitR = parent.r + 10 + moon.orbitRing * (minDim < 500 ? 6.5 : 9.5);
      const angle = moon.initialAngle + this.simTime * moon.orbitSpeed;
      const x = parent.x + Math.cos(angle) * moonOrbitR;
      const y = parent.y + Math.sin(angle) * moonOrbitR * 0.86;
      const solved = this.solvedIds.has(moon.id);
      const drawR = Math.max(4.5, moon.visualRadius * (minDim / 760));

      // Delicate moon orbit ring when interactive or solved
      if (this.interactive || solved) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(parent.x, parent.y, moonOrbitR, moonOrbitR * 0.86, 0, 0, Math.PI * 2);
        ctx.strokeStyle = moon.orbitSpeed < 0
          ? 'rgba(192, 132, 252, 0.25)' // Retrograde Triton highlight
          : 'rgba(212, 175, 55, 0.16)';
        ctx.setLineDash(moon.orbitSpeed < 0 ? [3, 3] : []);
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.restore();
      }

      this.drawOrreryWorld(ctx, moon, x, y, drawR, solved);
    }

    // 8. Golden unlock celebration bursts anchored on each orbiting world
    for (const b of this.bursts) {
      const target = this.hitTargets.find((h) => h.worldId === b.worldId);
      if (!target) continue;
      const p = b.age / b.maxAge;
      const r = 10 + p * 54;
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.lineWidth = 2.2 * (1 - p) + 0.5;
      ctx.beginPath();
      ctx.arc(target.x, target.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private computeRingRadii(maxR: number): Record<number, number> {
    return {
      1: maxR * 0.15, // Mercury
      2: maxR * 0.23, // Venus
      3: maxR * 0.32, // Earth
      4: maxR * 0.41, // Mars
      // Frost Line at ~0.48
      5: maxR * 0.58, // Jupiter
      6: maxR * 0.72, // Saturn
      7: maxR * 0.83, // Uranus
      8: maxR * 0.92, // Neptune
      9: maxR * 0.99, // Kuiper Belt (Charon)
    };
  }

  private drawSolarWind(ctx: CanvasRenderingContext2D, cx: number, cy: number, maxR: number): void {
    ctx.save();
    for (const p of this.windParticles) {
      const r1 = p.dist * maxR;
      const r2 = (p.dist + 0.025) * maxR;
      const fade = Math.max(0, 1 - p.dist / 0.48);
      ctx.strokeStyle = `rgba(245, 182, 92, ${(p.alpha * fade * 0.65).toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(p.angle) * r1, cy + Math.sin(p.angle) * r1 * 0.88);
      ctx.lineTo(cx + Math.cos(p.angle) * r2, cy + Math.sin(p.angle) * r2 * 0.88);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawOrbitTracks(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radii: Record<number, number>,
    _maxR: number
  ): void {
    ctx.save();
    for (let i = 1; i <= 9; i++) {
      const r = radii[i];
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.88, 0, 0, Math.PI * 2);
      if (i === 9) {
        ctx.strokeStyle = 'rgba(155, 130, 230, 0.22)';
        ctx.setLineDash([4, 6]);
      } else {
        ctx.strokeStyle = i <= 4 ? 'rgba(212, 175, 55, 0.20)' : 'rgba(212, 175, 55, 0.16)';
        ctx.setLineDash([]);
      }
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawFrostLine(ctx: CanvasRenderingContext2D, cx: number, cy: number, frostR: number): void {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, frostR, frostR * 0.88, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(94, 201, 230, 0.42)';
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (this.interactive && frostR > 90) {
      ctx.setLineDash([]);
      ctx.font = '600 11px "Space Mono", monospace';
      ctx.fillStyle = 'rgba(130, 222, 245, 0.88)';
      ctx.textAlign = 'center';
      ctx.fillText('✦ FROST LINE (ICE CONDENSATION ZONE) ✦', cx, cy - frostR * 0.88 - 8);
    }
    ctx.restore();
  }

  private drawJovianShepherding(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 2.2);
    ctx.beginPath();
    ctx.arc(x, y, r * 2.4 + pulse * 5, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(217, 160, 91, ${(0.14 + pulse * 0.12).toFixed(2)})`;
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  private drawSun(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
    // Warm corona glow
    const glow = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 3.1);
    glow.addColorStop(0, 'rgba(255, 224, 130, 0.92)');
    glow.addColorStop(0.32, 'rgba(245, 160, 62, 0.45)');
    glow.addColorStop(0.7, 'rgba(212, 110, 42, 0.12)');
    glow.addColorStop(1, 'rgba(212, 110, 42, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 3.1, 0, Math.PI * 2);
    ctx.fill();

    // Solar disc
    const disc = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
    disc.addColorStop(0, '#fff7d6');
    disc.addColorStop(0.65, '#f5b841');
    disc.addColorStop(1, '#d97224');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawOrreryWorld(
    ctx: CanvasRenderingContext2D,
    world: WorldData,
    x: number,
    y: number,
    r: number,
    solved: boolean
  ): void {
    const isHovered = this.hoveredWorldId === world.id;
    const isFocused = this.focusedWorldId === world.id;

    // Register clickable hit target (minimum 22px tap radius on interactive Orrery)
    this.hitTargets.push({
      worldId: world.id,
      x,
      y,
      hitRadius: Math.max(22, r * 1.65),
      solved,
    });

    if (solved) {
      const spriteSize = Math.max(48, Math.round(r * 3.6));
      const sprite = getPlanetSprite(world.id, spriteSize);
      const drawW = r * 3.0;
      ctx.drawImage(sprite, x - drawW / 2, y - drawW / 2, drawW, drawW);

      if (this.interactive && (isHovered || isFocused)) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = '#f5eedc';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      }

      if (this.interactive) {
        const showLabel = world.kind === 'planet' || world.id === 'charon' || isHovered || isFocused || this.zoomMode !== 'full';
        if (showLabel) {
          ctx.save();
          ctx.font = world.kind === 'planet' ? '700 11px "Spectral", Georgia, serif' : '600 10px "Space Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(8, 12, 24, 0.78)';
          const label = world.name.replace(' (Moon)', '');
          const tw = ctx.measureText(label).width;
          ctx.fillRect(x - tw / 2 - 4, y + r + 5, tw + 8, 14);
          ctx.fillStyle = isHovered || isFocused ? '#fff5d6' : '#e8dcc0';
          ctx.fillText(label, x, y + r + 15);
          ctx.restore();
        }
      }
    } else {
      // Unsolved dashed brass cartographer marker
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, Math.max(4.5, r * 0.72), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.42)';
      ctx.setLineDash([2.5, 2.5]);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }
}
