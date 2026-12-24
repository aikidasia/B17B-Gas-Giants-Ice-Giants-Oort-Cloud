import { WORLDS, WORLD_BY_ID } from './data/worlds';
import { LabMode, ScreenState, WorldData, WorldId, WorldProgress } from './types';

export interface ScaleFlashEffect {
  active: boolean;
  elapsed: number;
  duration: number;
  label: string;
}

export interface SonarPulse {
  x: number;
  y: number;
  age: number;
  maxAge: number;
}

export interface RenderContextState {
  screen: ScreenState;
  activeWorld: WorldId;
  activeMode: LabMode;
  unlockedWorlds: WorldId[];
  worldProgress: Record<WorldId, WorldProgress>;
  probeDepthKm: number;
  scaleFlash: ScaleFlashEffect;
  sonarPulses: SonarPulse[];
  time: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

export interface DepthColumnRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface VolumeHitTarget {
  x: number;
  y: number;
  r: number;
}

export class OceanRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private stars: Star[] = [];
  private backdropImg: HTMLImageElement | null = null;
  private worldImgs: Partial<Record<WorldId, HTMLImageElement>> = {};
  private animatedWaterX = 0;
  public depthColumnRect: DepthColumnRect = { x: 120, y: 120, w: 220, h: 400 };
  public volumeTapTarget: VolumeHitTarget = { x: 400, y: 360, r: 120 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.initStars();
    this.loadAssets();
    this.resize();
  }

  private initStars(): void {
    this.stars = [];
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: (i * 197.3) % 1,
        y: (i * 313.7) % 1,
        r: 0.7 + ((i * 29) % 10) * 0.14,
        phase: i * 0.85,
        speed: 0.6 + ((i * 17) % 10) * 0.12,
      });
    }
  }

  private loadAssets(): void {
    const bg = new Image();
    bg.src = 'assets/backgrounds/space_backdrop.png';
    bg.onload = () => {
      this.backdropImg = bg;
    };

    for (const world of WORLDS) {
      const img = new Image();
      img.src = world.spritePath;
      img.onload = () => {
        this.worldImgs[world.id] = img;
      };
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /** Compute the unobstructed canvas viewport area not covered by HUD & side panel */
  private getStageBounds(): { x: number; y: number; w: number; h: number; isPortrait: boolean } {
    const isPortrait = this.width <= 680;
    const isShortLandscape = this.height <= 460;
    const topPad = isShortLandscape ? 54 : isPortrait ? 64 : 74;
    const bottomPad = isShortLandscape ? 60 : isPortrait ? Math.min(this.height * 0.48, 370) : 78;
    const rightPad = isPortrait ? 14 : Math.min(355, this.width * 0.36);
    const leftPad = 16;

    const w = Math.max(200, this.width - leftPad - rightPad);
    const h = Math.max(180, this.height - topPad - bottomPad);
    return { x: leftPad, y: topPad, w, h, isPortrait };
  }

  render(state: RenderContextState, dt: number): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    this.drawBackdrop(state.time);

    if (state.screen === 'title') {
      this.drawTitleDiorama(state.time);
      return;
    }

    const world = WORLD_BY_ID[state.activeWorld];
    const progress = state.worldProgress[state.activeWorld];

    // Smooth interpolation for sapphire water sphere size
    const targetWater = progress ? progress.stackedWaterX : 0;
    this.animatedWaterX += (targetWater - this.animatedWaterX) * Math.min(1, dt * 8);
    if (Math.abs(targetWater - this.animatedWaterX) < 0.001) {
      this.animatedWaterX = targetWater;
    }

    const stage = this.getStageBounds();

    if (state.activeMode === 'volume') {
      this.drawVolumeComparison(stage, world, progress, state);
    } else if (state.activeMode === 'depth') {
      this.drawPressureDepthDiagram(stage, world, progress, state);
    } else {
      this.drawHabitabilityMatrix(stage, state);
    }
  }

  private drawBackdrop(time: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#060e1f';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.backdropImg && this.backdropImg.complete && this.backdropImg.naturalWidth > 0) {
      const img = this.backdropImg;
      const scale = Math.max(this.width / img.naturalWidth, this.height / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(img, (this.width - dw) / 2, (this.height - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Subtle animated starfield
    ctx.save();
    for (const s of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle scientific coordinate grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
    ctx.lineWidth = 1;
    const grid = 64;
    for (let gx = (this.width % grid) / 2; gx < this.width; gx += grid) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, this.height);
      ctx.stroke();
    }
    for (let gy = (this.height % grid) / 2; gy < this.height; gy += grid) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(this.width, gy);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawTitleDiorama(time: number): void {
    const ctx = this.ctx;
    const cx = this.width / 2;
    const cy = this.height / 2;
    const maxR = Math.min(this.width, this.height) * 0.44;

    ctx.save();
    // Concentric orbital telemetry rings
    [0.52, 0.74, 0.96].forEach((mult, i) => {
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.14 - i * 0.03})`;
      ctx.lineWidth = 1.2;
      ctx.setLineDash(i === 1 ? [6, 8] : []);
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * mult, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Orbiting planets around the title card
    WORLDS.forEach((w, idx) => {
      const orbitR = maxR * (0.58 + (idx % 3) * 0.19);
      const angle = time * (0.09 + idx * 0.015) + idx * ((Math.PI * 2) / WORLDS.length);
      const px = cx + Math.cos(angle) * orbitR;
      const py = cy + Math.sin(angle) * orbitR * 0.72;
      const img = this.worldImgs[w.id];
      const size = 44 + (idx === 3 ? 14 : 0);

      if (img) {
        ctx.drawImage(img, px - size / 2, py - size / 2, size, size);
      }
      // Small glowing sapphire droplet beside each orbiting world
      const dropR = Math.max(5, Math.min(18, Math.cbrt(w.waterVolumeEarthX) * 6.5));
      this.drawSapphireSphere(px + size * 0.48, py + size * 0.25, dropR, time + idx, false);
    });
    ctx.restore();
  }

  private drawSapphireSphere(
    x: number,
    y: number,
    radius: number,
    time: number,
    highlightPulse = false
  ): void {
    if (radius <= 0.5) return;
    const ctx = this.ctx;
    ctx.save();

    // Outer cyan glow halo
    const glow = ctx.createRadialGradient(x, y, radius * 0.55, x, y, radius * 1.48);
    glow.addColorStop(0, highlightPulse ? 'rgba(125, 211, 252, 0.52)' : 'rgba(56, 189, 248, 0.34)');
    glow.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.48, 0, Math.PI * 2);
    ctx.fill();

    // Main translucent sapphire body
    const bodyGrad = ctx.createRadialGradient(
      x - radius * 0.32,
      y - radius * 0.34,
      radius * 0.08,
      x,
      y,
      radius
    );
    bodyGrad.addColorStop(0, '#e0f2fe');
    bodyGrad.addColorStop(0.24, '#38bdf8');
    bodyGrad.addColorStop(0.68, '#1d4ed8');
    bodyGrad.addColorStop(1, '#0f2557');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle internal caustic wave arc
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.92, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
    ctx.lineWidth = Math.max(1, radius * 0.06);
    const waveY = y + Math.sin(time * 2.1) * radius * 0.14;
    ctx.beginPath();
    ctx.moveTo(x - radius, waveY);
    ctx.bezierCurveTo(
      x - radius * 0.3,
      waveY - radius * 0.25,
      x + radius * 0.3,
      waveY + radius * 0.25,
      x + radius,
      waveY
    );
    ctx.stroke();
    ctx.restore();

    // Crisp glass rim & specular dot
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.lineWidth = Math.max(1.2, Math.min(2.6, radius * 0.04));
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(
      x - radius * 0.34,
      y - radius * 0.34,
      radius * 0.18,
      radius * 0.11,
      -Math.PI / 4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  }

  private drawVolumeComparison(
    stage: { x: number; y: number; w: number; h: number; isPortrait: boolean },
    world: WorldData,
    progress: WorldProgress,
    state: RenderContextState
  ): void {
    const ctx = this.ctx;
    const cx = stage.x + stage.w * 0.5;
    const cy = stage.y + stage.h * 0.5;
    const compact = stage.w < 460 || stage.h < 280;

    // Left: Earth 1.0x reference; Right: Target World + Sapphire Water Comparison Sphere
    const earthX = stage.x + stage.w * 0.24;
    const targetX = stage.x + stage.w * 0.68;
    const centerY = cy + (compact ? 4 : 8);

    const earthGlobeR = Math.min(stage.w * 0.12, stage.h * 0.22, compact ? 42 : 66);
    const targetGlobeR = Math.min(stage.w * 0.14, stage.h * 0.26, compact ? 50 : 82);

    // Reference 1x Earth water sphere radius (volumetric scaling: r ~ V^(1/3))
    const earthWaterR = Math.max(14, Math.min(26, earthGlobeR * 0.42));
    const maxSphereR = Math.min(stage.w * 0.22, stage.h * 0.36, compact ? 68 : 108);

    const targetVolumeR = Math.max(
      7,
      Math.min(maxSphereR, earthWaterR * Math.cbrt(Math.max(0.02, world.waterVolumeEarthX)))
    );
    const currentVolumeR =
      this.animatedWaterX > 0.001
        ? Math.max(6, Math.min(maxSphereR, earthWaterR * Math.cbrt(this.animatedWaterX)))
        : 0;

    // Save canvas tap target so clicking the right sphere container also stacks water!
    const waterCenterX = targetX + (compact ? 18 : 26);
    const waterCenterY = centerY + targetGlobeR * 0.48;
    this.volumeTapTarget = {
      x: waterCenterX,
      y: waterCenterY,
      r: Math.max(targetVolumeR + 28, 68),
    };

    ctx.save();

    // Connecting comparison telemetry line between Earth's 1x sphere and Target sphere
    const earthSphereX = earthX;
    const earthSphereY = centerY + earthGlobeR * 0.15;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(earthSphereX + earthWaterR + 10, earthSphereY + earthGlobeR * 0.72);
    ctx.lineTo(waterCenterX - Math.max(targetVolumeR, 28) - 10, waterCenterY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Earth Reference Card / Halo on Left
    const earthImg = this.worldImgs.earth;
    if (earthImg) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(
        earthImg,
        earthX - earthGlobeR,
        centerY - earthGlobeR - earthWaterR * 0.9,
        earthGlobeR * 2,
        earthGlobeR * 2
      );
      ctx.restore();
    }

    // Earth 1x Sapphire Water Sphere right below/beside Earth
    this.drawSapphireSphere(earthSphereX, earthSphereY + earthGlobeR * 0.72, earthWaterR, state.time, false);

    // Earth Reference Labels
    ctx.textAlign = 'center';
    ctx.fillStyle = '#bae6fd';
    ctx.font = `700 ${compact ? 12 : 14}px "Chakra Petch", sans-serif`;
    ctx.fillText('EARTH BASELINE', earthX, centerY - earthGlobeR - earthWaterR * 0.9 - 10);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = `400 ${compact ? 11 : 12.5}px "Space Mono", monospace`;
    ctx.fillText('1.0× OCEAN', earthSphereX, earthSphereY + earthGlobeR * 0.72 + earthWaterR + 18);

    // Target World Globe (offset cleanly upper-left of the water sphere)
    const worldImg = this.worldImgs[world.id];
    const worldGlobeCx = targetX - targetGlobeR * 0.78;
    const worldGlobeCy = centerY - targetGlobeR * 0.74;
    if (worldImg) {
      ctx.save();
      // Soft atmospheric ring
      const rim = ctx.createRadialGradient(
        worldGlobeCx,
        worldGlobeCy,
        targetGlobeR * 0.72,
        worldGlobeCx,
        worldGlobeCy,
        targetGlobeR * 1.25
      );
      rim.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
      rim.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(worldGlobeCx, worldGlobeCy, targetGlobeR * 1.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(
        worldImg,
        worldGlobeCx - targetGlobeR * 0.85,
        worldGlobeCy - targetGlobeR * 0.85,
        targetGlobeR * 1.7,
        targetGlobeR * 1.7
      );
      ctx.restore();
    }

    // Target Volume Dotted Blueprint Ring (shows how big the sphere will grow)
    ctx.strokeStyle = progress.volumeLogged
      ? 'rgba(52, 211, 153, 0.75)'
      : 'rgba(125, 211, 252, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(waterCenterX, waterCenterY, targetVolumeR + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Active Growing Sapphire Water Sphere
    if (currentVolumeR > 0) {
      this.drawSapphireSphere(
        waterCenterX,
        waterCenterY,
        currentVolumeR,
        state.time * 1.15,
        progress.volumeLogged
      );
    } else {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.75)';
      ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
      ctx.fillText('TAP TO STACK', waterCenterX, waterCenterY + 4);
    }

    // Orbiting small stacked droplets representing individual stacked units
    const unitCount = Math.min(
      12,
      Math.round(progress.stackedWaterX / Math.max(0.01, world.sphereStepX))
    );
    for (let i = 0; i < unitCount; i++) {
      const a = state.time * 0.7 + (i / Math.max(1, unitCount)) * Math.PI * 2;
      const orbitR = targetVolumeR + 15;
      const ox = waterCenterX + Math.cos(a) * orbitR;
      const oy = waterCenterY + Math.sin(a) * orbitR;
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Scale Flash glowing concentric data rings
    if (state.scaleFlash.active) {
      const p = Math.min(1, state.scaleFlash.elapsed / state.scaleFlash.duration);
      const easeOut = 1 - Math.pow(1 - p, 3);
      const alpha = (1 - p) * 0.95;

      [0.8, 1.35, 1.95].forEach((mult, i) => {
        const ringR = targetVolumeR + easeOut * 145 * mult;
        ctx.strokeStyle =
          i === 1
            ? `rgba(251, 191, 36, ${(alpha * 0.9).toFixed(3)})`
            : `rgba(103, 232, 249, ${(alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = 3 - i * 0.6;
        ctx.beginPath();
        ctx.arc(waterCenterX, waterCenterY, ringR, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Scale Flash Banner Pill
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - p) * 2.2);
      const flashText = `SCALE FLASH • ${state.scaleFlash.label}`;
      ctx.font = `700 ${compact ? 11.5 : 13.5}px "Chakra Petch", sans-serif`;
      const textW = ctx.measureText(flashText).width;
      const pillW = Math.min(stage.w - 16, Math.max(220, textW + 34));
      const pillH = 34;
      const px = cx - pillW / 2;
      const py = stage.y + 4;
      ctx.fillStyle = 'rgba(7, 24, 54, 0.94)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, px, py, pillW, pillH, 17);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.fillText(flashText, cx, py + 22, pillW - 18);
      ctx.restore();
    }

    // World Title & Live Readout beneath Target Sphere
    const labelY = Math.min(stage.y + stage.h - 14, waterCenterY + targetVolumeR + 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${compact ? 14 : 18}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(world.name.toUpperCase(), waterCenterX, labelY - 12);

    ctx.fillStyle = progress.volumeLogged ? '#34d399' : '#7dd3fc';
    ctx.font = `400 ${compact ? 11.5 : 13}px "Space Mono", monospace`;
    const curStr =
      world.waterVolumeEarthX < 1
        ? `${progress.stackedWaterX.toFixed(2)}× / ${world.waterVolumeEarthX.toFixed(2)}× EARTH`
        : `${progress.stackedWaterX.toFixed(1)}× / ${world.waterVolumeEarthX.toFixed(1)}× EARTH`;
    ctx.fillText(curStr, waterCenterX, labelY + 6);

    ctx.restore();
  }

  private drawPressureDepthDiagram(
    stage: { x: number; y: number; w: number; h: number; isPortrait: boolean },
    world: WorldData,
    progress: WorldProgress,
    state: RenderContextState
  ): void {
    const ctx = this.ctx;
    const compact = stage.w < 440 || stage.h < 280;
    const colW = Math.min(stage.w * 0.44, compact ? 150 : 210);
    const colH = Math.min(stage.h - (compact ? 42 : 64), 460);
    const colX = stage.x + stage.w * 0.44 - colW / 2;
    const colY = stage.y + (stage.h - colH) / 2 + 6;

    this.depthColumnRect = { x: colX, y: colY, w: colW, h: colH };

    const totalKm = Math.max(1, world.maxDepthKm);
    const iceH = (world.iceShellKm / totalKm) * colH;
    const oceanH = (world.oceanDepthKm / totalKm) * colH;
    const hpIceH = (world.highPressureIceKm / totalKm) * colH;
    const rockH = Math.max(24, colH - iceH - oceanH - hpIceH);

    ctx.save();

    // Header label
    ctx.fillStyle = '#bae6fd';
    ctx.font = `700 ${compact ? 12 : 14}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(
      `${world.name.toUpperCase()} — PRESSURE-DEPTH CROSS-SECTION`,
      colX + colW / 2,
      colY - 12
    );

    // Clip to rounded cross-section column
    ctx.save();
    this.roundRect(ctx, colX, colY, colW, colH, 14);
    ctx.clip();

    let curY = colY;

    // 1. Ice Shell Layer (if any)
    if (iceH > 1) {
      const iceGrad = ctx.createLinearGradient(colX, curY, colX, curY + iceH);
      iceGrad.addColorStop(0, world.id === 'titan' ? '#d97706' : '#e0f2fe');
      iceGrad.addColorStop(0.25, '#bae6fd');
      iceGrad.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = iceGrad;
      ctx.fillRect(colX, curY, colW, iceH);

      // Subtle diagonal fracture lines
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(colX + colW * (0.15 + i * 0.22), curY);
        ctx.lineTo(colX + colW * (0.25 + i * 0.18), curY + iceH);
        ctx.stroke();
      }
      curY += iceH;
    }

    // 2. Liquid Subsurface / Surface Ocean Layer
    const oceanGrad = ctx.createLinearGradient(colX, curY, colX, curY + oceanH);
    oceanGrad.addColorStop(0, '#0284c7');
    oceanGrad.addColorStop(0.55, '#1d4ed8');
    oceanGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(colX, curY, colW, oceanH);

    // Animated ocean current waves
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.26)';
    ctx.lineWidth = 1.5;
    for (let row = 1; row <= 4; row++) {
      const wy = curY + (oceanH * row) / 5;
      ctx.beginPath();
      for (let wx = colX; wx <= colX + colW; wx += 12) {
        const dy = Math.sin((wx - colX) * 0.05 + state.time * 2 + row) * 3.5;
        if (wx === colX) ctx.moveTo(wx, wy + dy);
        else ctx.lineTo(wx, wy + dy);
      }
      ctx.stroke();
    }
    const oceanBottomY = curY + oceanH;
    curY += oceanH;

    // 3. High-Pressure Ice Layer (if present)
    if (hpIceH > 1) {
      const hpGrad = ctx.createLinearGradient(colX, curY, colX, curY + hpIceH);
      hpGrad.addColorStop(0, '#4338ca');
      hpGrad.addColorStop(1, '#312e81');
      ctx.fillStyle = hpGrad;
      ctx.fillRect(colX, curY, colW, hpIceH);

      // Crystalline hex/diamond hatch
      ctx.strokeStyle = 'rgba(165, 180, 252, 0.22)';
      ctx.lineWidth = 1;
      for (let y = curY + 12; y < curY + hpIceH; y += 22) {
        ctx.beginPath();
        ctx.moveTo(colX, y);
        ctx.lineTo(colX + colW, y);
        ctx.stroke();
      }
      curY += hpIceH;
    }

    // 4. Rocky Core / Seafloor Base
    const rockGrad = ctx.createLinearGradient(colX, curY, colX, colY + colH);
    rockGrad.addColorStop(0, '#57534e');
    rockGrad.addColorStop(1, '#292524');
    ctx.fillStyle = rockGrad;
    ctx.fillRect(colX, curY, colW, rockH + 20);

    // Hydrothermal vent glow if seafloorContact is true
    if (world.seafloorContact) {
      const ventX = colX + colW * 0.5;
      const ventY = oceanBottomY;
      const ventGlow = ctx.createRadialGradient(ventX, ventY, 4, ventX, ventY - 12, 48);
      ventGlow.addColorStop(0, 'rgba(251, 146, 60, 0.85)');
      ventGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.35)');
      ventGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = ventGlow;
      ctx.beginPath();
      ctx.arc(ventX, ventY - 6, 48, 0, Math.PI * 2);
      ctx.fill();

      // Rising warm mineral bubbles
      for (let b = 0; b < 5; b++) {
        const frac = (state.time * 0.45 + b * 0.2) % 1;
        const bx = ventX + Math.sin(state.time * 3 + b * 2) * 14;
        const by = ventY - frac * Math.min(68, oceanH * 0.65);
        ctx.fillStyle = `rgba(253, 186, 116, ${(1 - frac) * 0.8})`;
        ctx.beginPath();
        ctx.arc(bx, by, 2.5 + (1 - frac) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore(); // end clip

    // Column Frame Border
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
    ctx.lineWidth = 2;
    this.roundRect(ctx, colX, colY, colW, colH, 14);
    ctx.stroke();

    // Layer Side Labels (Right of column)
    ctx.textAlign = 'left';
    ctx.font = `700 ${compact ? 10.5 : 12}px "Chakra Petch", sans-serif`;
    const lblX = colX + colW + 12;

    if (iceH > 14) {
      ctx.fillStyle = '#bae6fd';
      ctx.fillText(`ICE SHELL (${world.iceShellKm} km)`, lblX, colY + iceH / 2 + 4);
    }
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(
      `LIQUID OCEAN (${world.oceanDepthKm} km)`,
      lblX,
      colY + iceH + oceanH / 2 + 4
    );
    if (hpIceH > 14) {
      ctx.fillStyle = '#a5b4fc';
      ctx.fillText(
        `HIGH-PRESSURE ICE`,
        lblX,
        colY + iceH + oceanH + hpIceH / 2 + 4
      );
    } else {
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(
        world.seafloorContact ? 'WARM ROCKY SEAFLOOR' : 'ROCKY CORE',
        lblX,
        colY + colH - 12
      );
    }

    // Depth Scale Ticks (Left of column)
    ctx.textAlign = 'right';
    ctx.font = `400 ${compact ? 10 : 11}px "Space Mono", monospace`;
    ctx.fillStyle = '#7da2c2';
    [0, 0.25, 0.5, 0.75, 1].forEach((f) => {
      const ty = colY + f * colH;
      const km = Math.round(f * totalKm);
      ctx.fillText(`${km} km`, colX - 10, ty + 4);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
      ctx.beginPath();
      ctx.moveTo(colX - 5, ty);
      ctx.lineTo(colX, ty);
      ctx.stroke();
    });

    // Draw Sonar Hotspots
    for (const hs of world.hotspots) {
      const hy = colY + (hs.depthKm / totalKm) * colH;
      const hx = colX + colW * 0.5;
      const found = progress.discoveredHotspots.includes(hs.id);
      const pulse = 1 + 0.25 * Math.sin(state.time * 4);

      ctx.strokeStyle = found ? '#34d399' : '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, hy, (found ? 9 : 11) * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = found ? '#34d399' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(hx, hy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Draggable Sonar Probe
    const clampedDepth = Math.max(0, Math.min(totalKm, state.probeDepthKm));
    const probeY = colY + (clampedDepth / totalKm) * colH;
    const probeX = colX + colW * 0.5;

    // Horizontal laser scan line
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(colX, probeY);
    ctx.lineTo(colX + colW, probeY);
    ctx.stroke();

    // Probe capsule
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    this.roundRect(ctx, probeX - 24, probeY - 11, 48, 22, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PROBE', probeX, probeY + 3.5);

    // Expanding Sonar Pulses
    for (const pulse of state.sonarPulses) {
      const p = pulse.age / pulse.maxAge;
      const r = 10 + p * 85;
      ctx.strokeStyle = `rgba(103, 232, 249, ${((1 - p) * 0.7).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawHabitabilityMatrix(
    stage: { x: number; y: number; w: number; h: number; isPortrait: boolean },
    state: RenderContextState
  ): void {
    const ctx = this.ctx;
    const compact = stage.w < 440 || stage.h < 280;
    const padL = compact ? 42 : 58;
    const padR = 24;
    const padT = compact ? 36 : 48;
    const padB = compact ? 38 : 50;

    const gx = stage.x + padL;
    const gy = stage.y + padT;
    const gw = Math.max(140, stage.w - padL - padR);
    const gh = Math.max(120, stage.h - padT - padB);

    ctx.save();

    // Title
    ctx.fillStyle = '#bae6fd';
    ctx.font = `700 ${compact ? 12 : 15}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('ASTROBIOLOGY MATRIX: WATER VOLUME vs. ENERGY & CHEMISTRY', gx + gw / 2, gy - 14);

    // Plot Box
    ctx.fillStyle = 'rgba(8, 20, 44, 0.72)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, gx, gy, gw, gh, 12);
    ctx.fill();
    ctx.stroke();

    // Quadrant highlight (Top-Right = Prime Life Zone)
    const primeGrad = ctx.createRadialGradient(
      gx + gw * 0.75,
      gy + gh * 0.18,
      10,
      gx + gw * 0.75,
      gy + gh * 0.18,
      gw * 0.55
    );
    primeGrad.addColorStop(0, 'rgba(52, 211, 153, 0.2)');
    primeGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = primeGrad;
    ctx.fillRect(gx, gy, gw, gh);

    ctx.fillStyle = 'rgba(110, 231, 183, 0.65)';
    ctx.font = `700 ${compact ? 10 : 11.5}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText('HIGH HABITABILITY ZONE', gx + gw - 12, gy + 18);

    // Grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(gx + (gw * i) / 4, gy);
      ctx.lineTo(gx + (gw * i) / 4, gy + gh);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(gx, gy + (gh * i) / 4);
      ctx.lineTo(gx + gw, gy + (gh * i) / 4);
      ctx.stroke();
    }

    // Axis Labels
    ctx.fillStyle = '#7dd3fc';
    ctx.font = `700 ${compact ? 10.5 : 12}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('LIQUID WATER VOLUME (LOG SCALE: 0.05× → 25× EARTH)', gx + gw / 2, gy + gh + 26);

    ctx.save();
    ctx.translate(gx - (compact ? 26 : 36), gy + gh / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('ENERGY + ROCK CHEMISTRY', 0, 0);
    ctx.restore();

    // Plot unlocked worlds
    const logMin = Math.log10(0.03);
    const logMax = Math.log10(35);

    for (const id of state.unlockedWorlds) {
      const w = WORLD_BY_ID[id];
      const normX = (Math.log10(Math.max(0.04, w.waterVolumeEarthX)) - logMin) / (logMax - logMin);
      const energyChem = (w.energyScore + w.chemistryScore) / 60; // 0..1
      const px = gx + 22 + normX * (gw - 44);
      const py = gy + gh - 22 - energyChem * (gh - 44);
      const isSelected = id === state.activeWorld;
      const nodeR = isSelected ? (compact ? 18 : 23) : (compact ? 14 : 18);

      // Glow ring
      ctx.strokeStyle = isSelected ? '#fbbf24' : '#38bdf8';
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(px, py, nodeR + 4, 0, Math.PI * 2);
      ctx.stroke();

      const img = this.worldImgs[id];
      if (img) {
        ctx.drawImage(img, px - nodeR, py - nodeR, nodeR * 2, nodeR * 2);
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${compact ? 10.5 : 12}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`${w.name} (${w.habitabilityScore})`, px, py + nodeR + 16);
    }

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
}
