import type { StarTrackerSim } from './simulation';
import type { Star } from './types';

export interface SpriteBank {
  moon_icy: HTMLImageElement | null;
  moon_amber: HTMLImageElement | null;
  comet_glare: HTMLImageElement | null;
}

export class StarTrackerRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sprites: SpriteBank = {
    moon_icy: null,
    moon_amber: null,
    comet_glare: null,
  };
  private width = 800;
  private height = 600;
  private dpr = 1;
  private fovDegY = 25; // vertical FOV in degrees
  private animTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D Canvas context unavailable');
    this.ctx = ctx;
    this.resize();
  }

  async loadSprites(): Promise<void> {
    const loadOne = (url: string): Promise<HTMLImageElement | null> =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = url;
      });

    const [icy, amber, comet] = await Promise.all([
      loadOne('assets/sprites/moon_icy.png'),
      loadOne('assets/sprites/moon_amber.png'),
      loadOne('assets/sprites/comet_glare.png'),
    ]);
    this.sprites.moon_icy = icy;
    this.sprites.moon_amber = amber;
    this.sprites.comet_glare = comet;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(240, Math.floor(rect.width));
    this.height = Math.max(180, Math.floor(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    // Keep star spacing comfortable on both portrait and landscape viewports
    this.fovDegY = this.height > this.width ? 30 : 24;
  }

  private degToScreen(
    sim: StarTrackerSim,
    yaw: number,
    pitch: number
  ): { x: number; y: number } {
    const pxPerDeg = this.height / this.fovDegY;
    const x = this.width * 0.5 + (yaw - sim.yaw) * pxPerDeg;
    const y = this.height * 0.5 - (pitch - sim.pitch) * pxPerDeg;
    return { x, y };
  }

  private getPxPerDeg(): number {
    return this.height / this.fovDegY;
  }

  /** Hit-tests pointer coordinates (CSS px relative to canvas) against visible stars */
  findStarAt(sim: StarTrackerSim, cssX: number, cssY: number): Star | null {
    let best: Star | null = null;
    let bestDist = 28; // generous touch-friendly radius
    for (const star of sim.stars) {
      const p = this.degToScreen(sim, star.yaw, star.pitch);
      if (p.x < -20 || p.x > this.width + 20 || p.y < -20 || p.y > this.height + 20) continue;
      const d = Math.hypot(p.x - cssX, p.y - cssY);
      // Prefer brighter catalog stars slightly when overlapping
      const bias = star.constellationId ? 0.78 : 1.0;
      if (d * bias < bestDist) {
        bestDist = d * bias;
        best = star;
      }
    }
    return best;
  }

  render(sim: StarTrackerSim, dt: number): void {
    this.animTime += dt;
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const w = this.width;
    const h = this.height;
    const pxPerDeg = this.getPxPerDeg();

    // 1. Deep-space optical sensor background
    const bgGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.08,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.75
    );
    bgGrad.addColorStop(0, '#091529');
    bgGrad.addColorStop(0.58, '#050b18');
    bgGrad.addColorStop(1, '#02050c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Celestial RA / DEC Coordinate Grid (5° lines)
    this.drawCoordinateGrid(sim, pxPerDeg);

    // 3. Stars (background + catalog)
    this.drawStars(sim, pxPerDeg);

    // 4. Matched or Selected 3-Star Triangle Geometry
    this.drawTriangles(sim);

    // 5. Target Moons & Off-screen Directional Pointers
    this.drawTargets(sim, pxPerDeg);

    // 6. Dynamic Optical Glare Comet & Washout Cone
    if (sim.glare.active) {
      this.drawOpticalGlare(sim, pxPerDeg);
    }

    // 7. Central Star Tracker Optical Reticle
    this.drawCenterReticle(sim);

    // 8. Corner Reaction Wheel Gyroscope Visualizer (live spinning wheels!)
    if (sim.screen === 'playing') {
      this.drawGyroMiniWidget(sim);
    }

    // 9. Subtle optical vignette + corner brackets
    this.drawSensorFrame(sim);

    ctx.restore();
  }

  private drawCoordinateGrid(sim: StarTrackerSim, pxPerDeg: number): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const halfFovX = w / (2 * pxPerDeg) + 5;
    const halfFovY = h / (2 * pxPerDeg) + 5;

    const minYaw = Math.floor((sim.yaw - halfFovX) / 5) * 5;
    const maxYaw = Math.ceil((sim.yaw + halfFovX) / 5) * 5;
    const minPitch = Math.floor((sim.pitch - halfFovY) / 5) * 5;
    const maxPitch = Math.ceil((sim.pitch + halfFovY) / 5) * 5;

    ctx.lineWidth = 1;
    ctx.font = '10px "Space Mono", monospace';

    for (let y = minYaw; y <= maxYaw; y += 5) {
      const sx = w * 0.5 + (y - sim.yaw) * pxPerDeg;
      ctx.strokeStyle = y % 15 === 0 ? 'rgba(34, 211, 238, 0.13)' : 'rgba(34, 211, 238, 0.055)';
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, h);
      ctx.stroke();

      if (y % 10 === 0 && sx > 36 && sx < w - 36) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.42)';
        ctx.textAlign = 'center';
        ctx.fillText(`${y >= 0 ? '+' : ''}${y}°`, sx, h - 10);
      }
    }

    for (let p = minPitch; p <= maxPitch; p += 5) {
      const sy = h * 0.5 - (p - sim.pitch) * pxPerDeg;
      ctx.strokeStyle = p % 15 === 0 ? 'rgba(34, 211, 238, 0.13)' : 'rgba(34, 211, 238, 0.055)';
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(w, sy);
      ctx.stroke();

      if (p % 10 === 0 && sy > 28 && sy < h - 28) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.42)';
        ctx.textAlign = 'left';
        ctx.fillText(`${p >= 0 ? '+' : ''}${p}°`, 10, sy - 4);
      }
    }
  }

  private drawStars(sim: StarTrackerSim, _pxPerDeg: number): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const selectedSet = new Set(sim.selectedStarIds);
    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.2);

    // Highlight hint constellation during tutorial step 0 (or if user clicked a catalog card)
    const hintConst = sim.constellations.find((c) => c.id === sim.activeCatalogHintId);
    const hintStarSet = new Set(hintConst ? hintConst.starIds : []);

    for (const star of sim.stars) {
      const pos = this.degToScreen(sim, star.yaw, star.pitch);
      if (pos.x < -24 || pos.x > w + 24 || pos.y < -24 || pos.y > h + 24) continue;

      const inGlare = sim.isPointInGlare(star.yaw, star.pitch);
      const isCatalog = Boolean(star.constellationId);
      const isSelected = selectedSet.has(star.id);
      const isTutorialTarget =
        sim.screen === 'playing' &&
        sim.mission.isTutorial &&
        sim.tutorialStep === 0 &&
        hintStarSet.has(star.id);

      const radius = isCatalog
        ? Math.max(2.6, 4.4 - star.mag * 0.6)
        : Math.max(0.9, 2.5 - star.mag * 0.34);

      const twinkle = 0.88 + 0.12 * Math.sin(this.animTime * 3.1 + star.yaw * 1.7);
      const alpha = inGlare ? 0.25 : twinkle;

      // Soft optical halo for brighter stars
      if (isCatalog || star.mag < 3.0) {
        const haloR = radius * (isCatalog ? 4.4 : 2.8);
        const halo = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, haloR);
        halo.addColorStop(0, `rgba(190, 236, 255, ${0.42 * alpha})`);
        halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, haloR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Star core
      ctx.globalAlpha = alpha;
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Subtle diamond reticle around catalog stars so players know they are bright nav stars
      if (isCatalog && !inGlare && sim.screen === 'playing') {
        ctx.strokeStyle = isSelected
          ? '#10b981'
          : isTutorialTarget
          ? `rgba(34, 211, 238, ${0.55 + 0.45 * pulse})`
          : 'rgba(56, 189, 248, 0.34)';
        ctx.lineWidth = isSelected ? 2 : isTutorialTarget ? 1.8 : 1;

        const r = isTutorialTarget ? 13 + pulse * 4 : isSelected ? 13 : 10;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.stroke();

        // Star name label for catalog stars
        if (star.name) {
          ctx.font = '10px "Space Mono", monospace';
          ctx.fillStyle = isSelected
            ? '#6ee7b7'
            : isTutorialTarget
            ? '#67e8f9'
            : 'rgba(186, 230, 253, 0.65)';
          ctx.textAlign = 'left';
          ctx.fillText(star.name, pos.x + 14, pos.y - 6);
        }
      }

      // Selection bracket
      if (isSelected) {
        this.drawCornerBrackets(pos.x, pos.y, 16, '#10b981', 2);
      }
    }
  }

  private drawTriangles(sim: StarTrackerSim): void {
    const ctx = this.ctx;

    // 1. Mismatch flash triangle (amber)
    if (sim.mismatchFlashTimer > 0 && sim.mismatchStarIds.length === 3) {
      const pts = sim.mismatchStarIds
        .map((id) => sim.starById.get(id))
        .filter((s): s is Star => Boolean(s))
        .map((s) => this.degToScreen(sim, s.yaw, s.pitch));
      if (pts.length === 3) {
        ctx.save();
        ctx.strokeStyle = `rgba(245, 158, 11, ${Math.min(1, sim.mismatchFlashTimer * 1.4)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Currently locked constellation faint emerald confirmation
    if (sim.lockedConstellationId && sim.attitudeStatus === 'LOCKED') {
      const locked = sim.constellations.find((c) => c.id === sim.lockedConstellationId);
      if (locked) {
        const stars = locked.starIds
          .map((id) => sim.starById.get(id))
          .filter((s): s is Star => Boolean(s));
        if (stars.length === 3) {
          const pts = stars.map((s) => this.degToScreen(sim, s.yaw, s.pitch));
          ctx.save();
          const boost = sim.matchFlashTimer > 0 ? 0.55 : 0.24;
          ctx.strokeStyle = `rgba(16, 185, 129, ${boost + 0.25})`;
          ctx.fillStyle = `rgba(16, 185, 129, ${boost * 0.16})`;
          ctx.lineWidth = sim.matchFlashTimer > 0 ? 2.4 : 1.4;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[1].x, pts[1].y);
          ctx.lineTo(pts[2].x, pts[2].y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Constellation label at centroid (offset clear of center reticle)
          const cx = (pts[0].x + pts[1].x + pts[2].x) / 3;
          let cy = (pts[0].y + pts[1].y + pts[2].y) / 3;
          if (Math.hypot(cx - this.width * 0.5, cy - this.height * 0.5) < 42) {
            cy -= 36;
          }
          if (cx > 20 && cx < this.width - 20 && cy > 20 && cy < this.height - 20) {
            ctx.font = 'bold 11px "Space Mono", monospace';
            ctx.fillStyle = '#34d399';
            ctx.textAlign = 'center';
            ctx.fillText(`LOCKED: ${locked.name.toUpperCase()}`, cx, cy);
          }
          ctx.restore();
        }
      }
    }

    // 3. Active user selection lines + live angular separation readouts
    if (sim.selectedStarIds.length >= 2) {
      const stars = sim.selectedStarIds
        .map((id) => sim.starById.get(id))
        .filter((s): s is Star => Boolean(s));
      const pts = stars.map((s) => this.degToScreen(sim, s.yaw, s.pitch));

      ctx.save();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      if (pts.length === 3) ctx.closePath();
      ctx.stroke();

      // Side-length angular separation labels
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillStyle = '#a5f3fc';
      ctx.textAlign = 'center';
      const pairs = pts.length === 3 ? [[0, 1], [1, 2], [2, 0]] : [[0, 1]];
      for (const [a, b] of pairs) {
        const ang = Math.hypot(stars[a].yaw - stars[b].yaw, stars[a].pitch - stars[b].pitch);
        const mx = (pts[a].x + pts[b].x) * 0.5;
        const my = (pts[a].y + pts[b].y) * 0.5;
        ctx.fillText(`${ang.toFixed(1)}°`, mx, my - 5);
      }
      ctx.restore();
    }
  }

  private drawTargets(sim: StarTrackerSim, pxPerDeg: number): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    for (const target of sim.targets) {
      const pos = this.degToScreen(sim, target.yaw, target.pitch);
      const radiusPx = Math.max(20, target.angularRadius * pxPerDeg);
      const onScreen =
        pos.x >= -radiusPx &&
        pos.x <= w + radiusPx &&
        pos.y >= -radiusPx &&
        pos.y <= h + radiusPx;

      if (onScreen) {
        // Subtle atmospheric/limb glow
        const glow = ctx.createRadialGradient(
          pos.x,
          pos.y,
          radiusPx * 0.5,
          pos.x,
          pos.y,
          radiusPx * 1.55
        );
        const glowCol =
          target.spriteKey === 'moon_amber'
            ? 'rgba(245, 158, 11, 0.24)'
            : 'rgba(56, 189, 248, 0.24)';
        glow.addColorStop(0, glowCol);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radiusPx * 1.55, 0, Math.PI * 2);
        ctx.fill();

        const sprite = this.sprites[target.spriteKey];
        if (sprite) {
          ctx.drawImage(
            sprite,
            pos.x - radiusPx,
            pos.y - radiusPx,
            radiusPx * 2,
            radiusPx * 2
          );
        } else {
          ctx.fillStyle = target.spriteKey === 'moon_amber' ? '#d97706' : '#93c5fd';
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, radiusPx * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tracking brackets around target moon
        const bracketColor = target.captured
          ? '#10b981'
          : target.captureProgress > 0
          ? '#34d399'
          : '#f59e0b';
        this.drawCornerBrackets(pos.x, pos.y, radiusPx + 12, bracketColor, 2);

        // Science capture progress arc
        if (target.captureProgress > 0 && !target.captured) {
          ctx.save();
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(
            pos.x,
            pos.y,
            radiusPx + 18,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * target.captureProgress
          );
          ctx.stroke();
          ctx.restore();
        }

        // Target label plate
        ctx.font = 'bold 11px "Chakra Petch", sans-serif';
        ctx.fillStyle = bracketColor;
        ctx.textAlign = 'center';
        const statusTag = target.captured
          ? 'CAPTURED ✓'
          : target.captureProgress > 0
          ? `CAPTURING ${Math.round(target.captureProgress * 100)}%`
          : 'TARGET MOON';
        ctx.fillText(target.name.toUpperCase(), pos.x, pos.y + radiusPx + 26);
        ctx.font = '10px "Space Mono", monospace';
        ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
        ctx.fillText(statusTag, pos.x, pos.y + radiusPx + 39);
      } else if (!target.captured && sim.screen === 'playing') {
        // Off-screen directional indicator arrow pinned inside safe edge margin
        const dx = pos.x - w * 0.5;
        const dy = pos.y - h * 0.5;
        const angle = Math.atan2(dy, dx);
        const padX = Math.min(w * 0.42, w * 0.5 - 46);
        const padY = Math.min(h * 0.4, h * 0.5 - 42);
        const scale = Math.min(
          Math.abs(padX / (dx || 0.001)),
          Math.abs(padY / (dy || 0.001))
        );
        const ex = w * 0.5 + dx * scale;
        const ey = h * 0.5 + dy * scale;
        const distDeg = Math.hypot(target.yaw - sim.yaw, target.pitch - sim.pitch);

        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(angle);
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-7, -7);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-7, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.font = 'bold 10px "Space Mono", monospace';
        ctx.fillStyle = '#fcd34d';
        ctx.textAlign = 'center';
        ctx.fillText(`${target.name} ${distDeg.toFixed(0)}°`, ex, ey - 13);
      }
    }
  }

  private drawOpticalGlare(sim: StarTrackerSim, pxPerDeg: number): void {
    const ctx = this.ctx;
    const pos = this.degToScreen(sim, sim.glare.yaw, sim.glare.pitch);
    const radiusPx = sim.glare.radiusDeg * pxPerDeg;

    ctx.save();
    // Additive optical washout bloom
    const bloom = ctx.createRadialGradient(pos.x, pos.y, 4, pos.x, pos.y, radiusPx);
    bloom.addColorStop(0, 'rgba(224, 247, 255, 0.92)');
    bloom.addColorStop(0.28, 'rgba(103, 232, 249, 0.56)');
    bloom.addColorStop(0.68, 'rgba(56, 189, 248, 0.22)');
    bloom.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radiusPx, 0, Math.PI * 2);
    ctx.fill();

    // Comet sprite oriented along velocity vector (comet_glare.png head is on right, tail on left)
    const comet = this.sprites.comet_glare;
    if (comet) {
      const angle = Math.atan2(-sim.glare.vy, sim.glare.vx);
      const cw = radiusPx * 1.45;
      const ch = cw * (comet.height / comet.width);
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(angle);
      ctx.drawImage(comet, -cw * 0.72, -ch * 0.5, cw, ch);
      ctx.restore();
    }

    // Dashed amber sensor-washout boundary
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.68)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radiusPx * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (pos.x > -40 && pos.x < this.width + 40 && pos.y > -40 && pos.y < this.height + 40) {
      ctx.font = 'bold 10px "Space Mono", monospace';
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ OPTICAL GLARE ZONE', pos.x, pos.y - radiusPx * 0.88 - 8);
    }
    ctx.restore();
  }

  private drawCenterReticle(sim: StarTrackerSim): void {
    const ctx = this.ctx;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const isLocked = sim.attitudeStatus === 'LOCKED';
    const inGlare = sim.isReticleInGlare();
    const color = inGlare
      ? '#f59e0b'
      : isLocked
      ? '#10b981'
      : '#22d3ee';

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;

    // Outer optical reticle ring
    const outerR = Math.min(this.width, this.height) * 0.13;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.stroke();

    // Inner precision bore-sight ring
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshair arms with gap
    const armInner = 18;
    const armOuter = outerR + 18;
    ctx.beginPath();
    ctx.moveTo(cx - armOuter, cy);
    ctx.lineTo(cx - armInner, cy);
    ctx.moveTo(cx + armInner, cy);
    ctx.lineTo(cx + armOuter, cy);
    ctx.moveTo(cx, cy - armOuter);
    ctx.lineTo(cx, cy - armInner);
    ctx.moveTo(cx, cy + armInner);
    ctx.lineTo(cx, cy + armOuter);
    ctx.stroke();

    // Center bore-sight dot
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Subtle status pill beneath reticle
    if (sim.screen === 'playing') {
      ctx.font = 'bold 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      const label = inGlare
        ? 'GLARE WASHOUT'
        : isLocked
        ? `LOCKED ±${sim.arcsecondError.toFixed(1)}″`
        : 'UNCALIBRATED';
      ctx.fillText(label, cx, cy + outerR + 30);
    }
    ctx.restore();
  }

  private drawGyroMiniWidget(sim: StarTrackerSim): void {
    const ctx = this.ctx;
    const r = 21;
    const pad = 16;
    const x1 = pad + r + 8;
    const x2 = x1 + r * 2 + 16;
    const y = this.height - pad - r - 18;

    // Translucent dark plate
    ctx.save();
    ctx.fillStyle = 'rgba(4, 10, 22, 0.72)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pad, y - r - 14, r * 4 + 34, r * 2 + 30, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 9px "Space Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('REACTION WHEELS', pad + (r * 4 + 34) * 0.5, y - r - 3);

    this.drawSingleFlywheel(x1, y, r, sim.wheelAngleX, sim.wheelX, 'YAW');
    this.drawSingleFlywheel(x2, y, r, sim.wheelAngleY, sim.wheelY, 'PITCH');

    if (sim.thrusterFxTimer > 0) {
      ctx.font = 'bold 9px "Space Mono", monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'left';
      ctx.fillText('RCS DESAT BURN', pad + r * 4 + 42, y + 3);
    }

    ctx.restore();
  }

  private drawSingleFlywheel(
    cx: number,
    cy: number,
    r: number,
    angle: number,
    momentumPct: number,
    label: string
  ): void {
    const ctx = this.ctx;
    const absM = Math.abs(momentumPct);
    const col = absM >= 90 ? '#ef4444' : absM >= 65 ? '#f59e0b' : '#22d3ee';

    ctx.save();
    ctx.translate(cx, cy);
    // Rim
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating spokes
    ctx.rotate(angle);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
      ctx.stroke();
    }
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.font = '9px "Space Mono", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + r + 11);
  }

  private drawSensorFrame(sim: StarTrackerSim): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.save();
    ctx.strokeStyle = sim.desatActive
      ? 'rgba(56, 189, 248, 0.65)'
      : 'rgba(34, 211, 238, 0.25)';
    ctx.lineWidth = 2;
    const len = 18;
    const m = 8;
    // 4 optical sensor frame corners
    ctx.beginPath();
    ctx.moveTo(m, m + len);
    ctx.lineTo(m, m);
    ctx.lineTo(m + len, m);

    ctx.moveTo(w - m - len, m);
    ctx.lineTo(w - m, m);
    ctx.lineTo(w - m, m + len);

    ctx.moveTo(m, h - m - len);
    ctx.lineTo(m, h - m);
    ctx.lineTo(m + len, h - m);

    ctx.moveTo(w - m - len, h - m);
    ctx.lineTo(w - m, h - m);
    ctx.lineTo(w - m, h - m - len);
    ctx.stroke();
    ctx.restore();
  }

  private drawCornerBrackets(
    cx: number,
    cy: number,
    halfSize: number,
    color: string,
    lineWidth: number
  ): void {
    const ctx = this.ctx;
    const b = Math.max(5, halfSize * 0.35);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    // TL
    ctx.moveTo(cx - halfSize, cy - halfSize + b);
    ctx.lineTo(cx - halfSize, cy - halfSize);
    ctx.lineTo(cx - halfSize + b, cy - halfSize);
    // TR
    ctx.moveTo(cx + halfSize - b, cy - halfSize);
    ctx.lineTo(cx + halfSize, cy - halfSize);
    ctx.lineTo(cx + halfSize, cy - halfSize + b);
    // BL
    ctx.moveTo(cx - halfSize, cy + halfSize - b);
    ctx.lineTo(cx - halfSize, cy + halfSize);
    ctx.lineTo(cx - halfSize + b, cy + halfSize);
    // BR
    ctx.moveTo(cx + halfSize - b, cy + halfSize);
    ctx.lineTo(cx + halfSize, cy + halfSize);
    ctx.lineTo(cx + halfSize, cy + halfSize - b);
    ctx.stroke();
    ctx.restore();
  }
}
