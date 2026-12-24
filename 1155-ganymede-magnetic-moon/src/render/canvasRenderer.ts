import { GANYMEDE_RADIUS, LAYER_RADII } from '../sim/simulation';
import type { FlareParticle, GameState, LayerId, Star } from '../types';

export interface ViewportTransform {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  scale: number; // world units -> CSS pixels
}

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stars: Star[] = [];
  private flareParticles: FlareParticle[] = [];
  private probeImg: HTMLImageElement;
  private probeReady = false;
  public view: ViewportTransform = {
    width: 1280,
    height: 720,
    centerX: 640,
    centerY: 360,
    scale: 1,
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    // Deterministic seeded-feel starfield
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
        y: (Math.sin(i * 78.233) * 43758.5453) % 1,
        size: 0.7 + (i % 5) * 0.35,
        twinklePhase: i * 1.37,
        twinkleSpeed: 1.2 + (i % 4) * 0.55,
        brightness: 0.35 + (i % 7) * 0.09,
      });
    }
    // Normalize negative sin fractions to [0, 1]
    for (const s of this.stars) {
      s.x = Math.abs(s.x);
      s.y = Math.abs(s.y);
    }

    // Pool of solar flare particles
    for (let i = 0; i < 65; i++) {
      this.flareParticles.push({
        x: Math.random(),
        y: Math.random(),
        vx: 0.35 + Math.random() * 0.5,
        vy: (Math.random() - 0.5) * 0.06,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.4 + Math.random() * 0.6,
        hue: 25 + Math.random() * 40,
      });
    }

    this.probeImg = new Image();
    this.probeImg.onload = () => {
      this.probeReady = true;
    };
    this.probeImg.src = 'assets/sprites/juice_probe.png';
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(320, Math.floor(rect.width || window.innerWidth));
    const cssH = Math.max(320, Math.floor(rect.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fit world radius (~335 units) comfortably inside the safe center area
    const isPortrait = cssH > cssW * 1.05;
    const isCompact = cssW < 760 || cssH < 520;
    const availW = cssW * (isPortrait ? 0.94 : 0.88);
    const availH = cssH * (isPortrait ? 0.6 : isCompact ? 0.72 : 0.78);
    const minDim = Math.min(availW, availH);
    const scale = Math.max(0.42, Math.min(1.25, minDim / 650));

    // Shift center slightly right of Jupiter's limb and slightly above bottom controls
    const centerX = cssW * (isPortrait ? 0.52 : 0.53);
    const centerY = cssH * (isPortrait ? 0.45 : isCompact ? 0.48 : 0.49);

    this.view = { width: cssW, height: cssH, centerX, centerY, scale };
  }

  public screenToWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - this.view.centerX) / this.view.scale,
      y: (sy - this.view.centerY) / this.view.scale,
    };
  }

  public render(state: GameState, dt: number): void {
    const { ctx } = this;
    const { width, height, centerX, centerY, scale } = this.view;

    // 1. Deep space background gradient
    const bgGrad = ctx.createRadialGradient(
      centerX * 0.4,
      centerY * 0.7,
      40,
      centerX,
      centerY,
      Math.max(width, height) * 0.95,
    );
    bgGrad.addColorStop(0, '#0a1428');
    bgGrad.addColorStop(0.5, '#060c1a');
    bgGrad.addColorStop(1, '#02050c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Subtle starfield
    this.drawStars(state.time);

    // 3. Distant Jupiter banded limb & sweeping magnetospheric field lines
    this.drawJupiterAndField(state);

    // 4. World-space render around Ganymede
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(scale, scale);

    // Nested Ganymede Magnetosphere & pulsing edge glow
    this.drawGanymedeMagnetosphere(state);

    // Orbit reference rings
    this.drawOrbitGuides(state);

    // Ganymede body: Grooved Ice Terrain (left) + Multi-Layer Cross-Section (right)
    this.drawGanymedeBody(state);

    // Mini-Auroras at North & South poles
    this.drawMiniAuroras(state);

    // Science Waypoints & telemetry scan beam (gameplay only)
    if (state.screen !== 'title') {
      this.drawWaypoints(state);
    }

    // Probe orbital trail & JUICE probe
    this.drawProbe(state);

    ctx.restore();

    // 5. Solar Flare Surge particle wave & pulsing screen edge glow
    this.drawSolarFlareOverlay(state, dt);
  }

  private drawStars(time: number): void {
    const { ctx } = this;
    const { width, height } = this.view;
    for (const s of this.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * s.twinkleSpeed + s.twinklePhase);
      const alpha = s.brightness * twinkle;
      ctx.fillStyle = `rgba(210, 232, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawJupiterAndField(state: GameState): void {
    const { ctx } = this;
    const { width, height, centerX, centerY } = this.view;
    const jupR = Math.max(height * 0.72, 340);
    const jupX = -jupR * 0.84;
    const jupY = height * 0.5;

    // Sweeping Jupiter magnetic field lines across deep space
    ctx.save();
    const flareBoost = state.flare.intensity;
    const lineCount = 7;
    for (let i = 0; i < lineCount; i++) {
      const t = (i / (lineCount - 1)) * 2 - 1; // -1..1
      const spreadY = height * 0.48 * t;
      const pulse = 0.1 + 0.05 * Math.sin(state.time * 1.8 + i * 0.9) + flareBoost * 0.22;
      ctx.strokeStyle =
        flareBoost > 0.2
          ? `rgba(255, 130, 210, ${pulse.toFixed(3)})`
          : `rgba(148, 118, 255, ${pulse.toFixed(3)})`;
      ctx.lineWidth = 1.2 + flareBoost * 1.1;
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = -state.time * (22 + flareBoost * 90);
      ctx.beginPath();
      ctx.moveTo(jupX + jupR * 0.88, jupY + spreadY * 0.45);
      ctx.bezierCurveTo(
        width * 0.26,
        jupY + spreadY * 1.15,
        centerX + width * 0.22,
        centerY + spreadY * 0.95,
        width + 30,
        centerY + spreadY * 0.75,
      );
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // Jupiter atmospheric outer halo
    const haloGrad = ctx.createRadialGradient(jupX, jupY, jupR * 0.92, jupX, jupY, jupR * 1.22);
    haloGrad.addColorStop(
      0,
      flareBoost > 0.25 ? 'rgba(255, 145, 95, 0.34)' : 'rgba(235, 168, 108, 0.22)',
    );
    haloGrad.addColorStop(1, 'rgba(235, 168, 108, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(jupX, jupY, jupR * 1.22, 0, Math.PI * 2);
    ctx.fill();

    // Jupiter clipped banded limb
    ctx.save();
    ctx.beginPath();
    ctx.arc(jupX, jupY, jupR, 0, Math.PI * 2);
    ctx.clip();

    const baseGrad = ctx.createLinearGradient(jupX, jupY - jupR, jupX + jupR, jupY + jupR);
    baseGrad.addColorStop(0, '#6a4635');
    baseGrad.addColorStop(0.3, '#c89b72');
    baseGrad.addColorStop(0.55, '#a86949');
    baseGrad.addColorStop(0.8, '#d9b58e');
    baseGrad.addColorStop(1, '#4c3227');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(jupX - jupR, jupY - jupR, jupR * 2, jupR * 2);

    // Atmospheric bands
    const bands = [
      { y: -0.52, h: 0.11, col: 'rgba(130, 74, 48, 0.55)' },
      { y: -0.3, h: 0.14, col: 'rgba(232, 198, 160, 0.45)' },
      { y: -0.06, h: 0.12, col: 'rgba(164, 86, 52, 0.58)' },
      { y: 0.16, h: 0.15, col: 'rgba(220, 182, 142, 0.4)' },
      { y: 0.39, h: 0.12, col: 'rgba(116, 68, 46, 0.52)' },
    ];
    for (const b of bands) {
      ctx.fillStyle = b.col;
      ctx.fillRect(jupX, jupY + b.y * jupR, jupR * 1.05, b.h * jupR);
    }

    // Subtle rim lighting along Jupiter's sunlit edge
    const rimGrad = ctx.createRadialGradient(jupX - jupR * 0.08, jupY, jupR * 0.85, jupX, jupY, jupR);
    rimGrad.addColorStop(0, 'rgba(0,0,0,0)');
    rimGrad.addColorStop(0.92, 'rgba(255, 224, 180, 0.18)');
    rimGrad.addColorStop(1, 'rgba(255, 210, 160, 0.55)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(jupX - jupR, jupY - jupR, jupR * 2, jupR * 2);
    ctx.restore();

    // Subtle label for Jupiter
    if (width > 640) {
      ctx.save();
      ctx.font = '600 11px "Space Mono", monospace';
      ctx.fillStyle = 'rgba(240, 198, 152, 0.62)';
      ctx.fillText('JUPITER', 12, height * 0.5 + 4);
      ctx.restore();
    }
  }

  private drawGanymedeMagnetosphere(state: GameState): void {
    const { ctx } = this;
    const fieldFrac = state.interior.magneticField / 100;
    const bubbleR = 165 + fieldFrac * 115;
    const pulse = 0.88 + 0.12 * Math.sin(state.time * 2.8);
    const coreBoost = state.shieldMode === 'core' ? 1.2 : 1.0;

    // Outer nested magnetopause bubble glow
    const magGrad = ctx.createRadialGradient(0, 0, GANYMEDE_RADIUS * 1.02, 0, 0, bubbleR);
    magGrad.addColorStop(0, `rgba(40, 225, 255, ${(0.05 * fieldFrac).toFixed(3)})`);
    magGrad.addColorStop(0.75, `rgba(38, 210, 255, ${(0.08 * fieldFrac * coreBoost).toFixed(3)})`);
    magGrad.addColorStop(
      0.95,
      `rgba(72, 245, 225, ${(0.24 * fieldFrac * pulse * coreBoost).toFixed(3)})`,
    );
    magGrad.addColorStop(1, 'rgba(72, 245, 225, 0)');
    ctx.fillStyle = magGrad;
    ctx.beginPath();
    ctx.arc(0, 0, bubbleR, 0, Math.PI * 2);
    ctx.fill();

    // Pulsing magnetopause boundary ring (compressed slightly on Jupiter-facing left side)
    ctx.save();
    const compress = 1 - state.flare.intensity * 0.14;
    ctx.strokeStyle =
      state.shieldMode === 'core'
        ? `rgba(80, 255, 215, ${(0.45 + 0.3 * pulse).toFixed(3)})`
        : `rgba(74, 226, 255, ${(0.25 + 0.25 * fieldFrac * pulse).toFixed(3)})`;
    ctx.lineWidth = state.shieldMode === 'core' ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.ellipse(8 * state.flare.intensity, 0, bubbleR * compress, bubbleR, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Bow-shock highlight arc on the Jupiter-facing (left) side
    ctx.strokeStyle =
      state.flare.phase === 'active'
        ? `rgba(255, 190, 95, ${(0.5 + 0.35 * pulse).toFixed(3)})`
        : `rgba(115, 245, 255, ${(0.28 + 0.28 * fieldFrac).toFixed(3)})`;
    ctx.lineWidth = state.flare.phase === 'active' ? 3.5 : 2.2;
    ctx.beginPath();
    ctx.arc(8 * state.flare.intensity, 0, bubbleR * compress + 3, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();

    // Intrinsic Dipole Magnetic Field Lines (3 nested loops on each side)
    const loops = [0.56, 0.78, 0.96];
    for (const side of [-1, 1]) {
      loops.forEach((factor, idx) => {
        const reach = (GANYMEDE_RADIUS + (bubbleR - GANYMEDE_RADIUS) * factor) * side;
        const alpha = (0.16 + 0.22 * fieldFrac) * (1 - idx * 0.16) * pulse;
        ctx.strokeStyle = `rgba(68, 240, 232, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -GANYMEDE_RADIUS * 0.9);
        ctx.bezierCurveTo(
          reach * 1.18,
          -GANYMEDE_RADIUS * 1.25,
          reach * 1.18,
          GANYMEDE_RADIUS * 1.25,
          0,
          GANYMEDE_RADIUS * 0.9,
        );
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  private drawOrbitGuides(state: GameState): void {
    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 195, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 8]);
    for (const r of [165, 225, 285]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // Label magnetopause subtly below the bubble (clear of top HUD banner)
    if (state.interior.magneticField > 35 && state.screen !== 'title') {
      const bubbleR = 165 + (state.interior.magneticField / 100) * 115;
      ctx.save();
      ctx.font = '600 10px "Space Mono", monospace';
      ctx.fillStyle = 'rgba(102, 236, 255, 0.62)';
      ctx.textAlign = 'center';
      ctx.fillText('MAGNETOPAUSE', 0, bubbleR + 14);
      ctx.restore();
    }
  }

  private drawGanymedeBody(state: GameState): void {
    const { ctx } = this;
    const R = GANYMEDE_RADIUS;
    const inter = state.interior;

    ctx.save();

    // Outer subtle icy atmosphere rim
    const atm = ctx.createRadialGradient(0, 0, R * 0.94, 0, 0, R * 1.12);
    atm.addColorStop(0, 'rgba(140, 220, 255, 0.28)');
    atm.addColorStop(1, 'rgba(140, 220, 255, 0)');
    ctx.fillStyle = atm;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.12, 0, Math.PI * 2);
    ctx.fill();

    // === LEFT HEMISPHERE: Grooved Ice Terrain Surface ===
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, Math.PI * 0.5, Math.PI * 1.5);
    ctx.closePath();
    ctx.clip();

    const surfGrad = ctx.createRadialGradient(-R * 0.35, -R * 0.25, 10, 0, 0, R * 1.1);
    surfGrad.addColorStop(0, '#d8ecfa');
    surfGrad.addColorStop(0.55, '#9ab5cc');
    surfGrad.addColorStop(1, '#586d82');
    ctx.fillStyle = surfGrad;
    ctx.fillRect(-R, -R, R, R * 2);

    // Dark cratered regio patches (like Galileo Regio)
    ctx.fillStyle = 'rgba(72, 86, 104, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-52, -40, 36, 26, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-48, 48, 32, 22, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Sleek Grooved Ice Terrain (Sulci) vector ridges
    ctx.strokeStyle = 'rgba(230, 246, 255, 0.42)';
    ctx.lineWidth = 1.5;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-R, i * 18 - 10);
      ctx.quadraticCurveTo(-R * 0.45, i * 16 + 8, 2, i * 19 - 4);
      ctx.stroke();
    }

    // Crisp bright ray craters
    const craters = [
      { x: -64, y: -12, r: 9 },
      { x: -34, y: -62, r: 6 },
      { x: -72, y: 34, r: 7 },
      { x: -28, y: 24, r: 5 },
    ];
    for (const c of craters) {
      ctx.strokeStyle = 'rgba(235, 248, 255, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(92, 112, 134, 0.35)';
      ctx.fill();
    }

    // Crust thermal fracture warning glow when overheating
    if (inter.status === 'hot') {
      const heatAlpha = Math.min(0.6, (inter.coreTemp - 70) / 30);
      ctx.strokeStyle = `rgba(255, 110, 48, ${heatAlpha.toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-88, -14);
      ctx.lineTo(-42, 4);
      ctx.lineTo(-14, -8);
      ctx.stroke();
    }
    ctx.restore();

    // === RIGHT HEMISPHERE: Interactive 5-Layer Cross-Section ===
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.clip();

    // Draw from outermost to innermost
    const layerStyles: Record<LayerId, string> = {
      crust: '#cbe7fa',
      ocean: '#1b9ce5',
      ice_hp: '#4159a8',
      mantle: '#7e5f4f',
      core:
        inter.status === 'cold'
          ? '#6a7c9c'
          : inter.status === 'hot'
            ? '#ff5a26'
            : '#ff9e2c',
    };

    for (let i = LAYER_RADII.length - 1; i >= 0; i--) {
      const layer = LAYER_RADII[i];
      ctx.beginPath();
      ctx.arc(0, 0, layer.outer, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = layerStyles[layer.id];
      ctx.fill();

      // Subtle crystalline strata lines inside High-Pressure Ice (III / V / VI)
      if (layer.id === 'ice_hp') {
        ctx.strokeStyle = 'rgba(170, 198, 255, 0.35)';
        ctx.lineWidth = 1;
        for (const rSub of [73, 81]) {
          ctx.beginPath();
          ctx.arc(0, 0, rSub, -Math.PI * 0.5, Math.PI * 0.5);
          ctx.stroke();
        }
      }

      // Subtle ocean wave shimmer
      if (layer.id === 'ocean') {
        ctx.strokeStyle = 'rgba(130, 236, 255, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 94.5 + Math.sin(state.time * 3) * 1.2, -Math.PI * 0.48, Math.PI * 0.48);
        ctx.stroke();
      }

      // Layer boundary ring
      ctx.strokeStyle =
        state.selectedLayer === layer.id
          ? '#ffffff'
          : 'rgba(12, 24, 44, 0.48)';
      ctx.lineWidth = state.selectedLayer === layer.id ? 2.5 : 1;
      ctx.beginPath();
      ctx.arc(0, 0, layer.outer, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
    }

    // Rotating Molten-Iron Core convection arcs
    const coreR = 34;
    const coreGlow = ctx.createRadialGradient(4, 0, 4, 0, 0, coreR);
    if (inter.status === 'cold') {
      coreGlow.addColorStop(0, '#9db2d1');
      coreGlow.addColorStop(1, '#4c5c78');
    } else if (inter.status === 'hot') {
      coreGlow.addColorStop(0, '#fff2b0');
      coreGlow.addColorStop(0.55, '#ff6d24');
      coreGlow.addColorStop(1, '#b82510');
    } else {
      coreGlow.addColorStop(0, '#fff0a8');
      coreGlow.addColorStop(0.55, '#ff9a2e');
      coreGlow.addColorStop(1, '#c85016');
    }
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();

    // Animated dynamo convection swirls inside the core
    const spinAngle = state.time * (0.6 + inter.coreSpin * 2.8);
    ctx.strokeStyle = 'rgba(255, 246, 200, 0.65)';
    ctx.lineWidth = 1.8;
    for (let k = 0; k < 3; k++) {
      const a = spinAngle + (k * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(0, 0, 14 + k * 6, a, a + 0.9);
      ctx.stroke();
    }

    ctx.restore();

    // Crisp vertical cutaway divider line
    ctx.strokeStyle = 'rgba(190, 236, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -R);
    ctx.lineTo(0, R);
    ctx.stroke();

    // Outer sphere contour
    ctx.strokeStyle = 'rgba(170, 232, 255, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.stroke();

    // Highlight selected layer ring across the right cutaway
    if (state.selectedLayer) {
      const sel = LAYER_RADII.find((l) => l.id === state.selectedLayer);
      if (sel) {
        const midR = (sel.inner + sel.outer) / 2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = Math.max(2, sel.outer - sel.inner - 2);
        ctx.globalAlpha = 0.22 + 0.14 * Math.sin(state.time * 5);
        ctx.beginPath();
        ctx.arc(0, 0, midR, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    ctx.restore();
  }

  private drawMiniAuroras(state: GameState): void {
    const intensity = state.interior.auroraIntensity;
    if (intensity < 0.08) return;

    const { ctx } = this;
    const R = GANYMEDE_RADIUS;

    for (const pole of [-1, 1]) {
      const baseY = pole * (R + 4);
      ctx.save();

      // Soft luminous polar aurora glow halo
      const halo = ctx.createRadialGradient(0, baseY, 4, 0, baseY, 54);
      halo.addColorStop(0, `rgba(64, 255, 198, ${(intensity * 0.42).toFixed(3)})`);
      halo.addColorStop(0.55, `rgba(92, 210, 255, ${(intensity * 0.18).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(120, 140, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.ellipse(0, baseY, 56, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        const wave = Math.sin(state.time * 3.4 + i * 1.4 + pole) * 4;
        const arcW = 38 + i * 12;
        const arcH = 12 + i * 5;
        const alpha = Math.min(1, intensity * (0.85 - i * 0.18));

        const grad = ctx.createLinearGradient(-arcW, baseY, arcW, baseY);
        grad.addColorStop(0, 'rgba(56, 255, 198, 0)');
        grad.addColorStop(0.25, `rgba(52, 255, 185, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(126, 236, 255, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.75, `rgba(186, 134, 255, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(186, 134, 255, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 3.8 - i * 0.7;
        ctx.beginPath();
        ctx.ellipse(
          wave * 0.4,
          baseY + pole * (i * 4.5),
          arcW,
          arcH,
          0,
          pole < 0 ? Math.PI * 0.08 : Math.PI * 1.08,
          pole < 0 ? Math.PI * 0.92 : Math.PI * 1.92,
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawWaypoints(state: GameState): void {
    const { ctx } = this;
    for (const wp of state.waypoints) {
      const pulse = 0.85 + 0.15 * Math.sin(state.time * 4.2 + wp.x);
      const isScanning = state.probe.scanningWaypointId === wp.id;

      ctx.save();
      ctx.translate(wp.x, wp.y);

      // Soft zone fill
      const fillGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, wp.radius);
      fillGrad.addColorStop(0, isScanning ? 'rgba(90, 255, 225, 0.32)' : 'rgba(60, 220, 255, 0.14)');
      fillGrad.addColorStop(1, 'rgba(60, 220, 255, 0)');
      ctx.fillStyle = fillGrad;
      ctx.beginPath();
      ctx.arc(0, 0, wp.radius, 0, Math.PI * 2);
      ctx.fill();

      // Rotating dashed vector target ring
      ctx.save();
      ctx.rotate(state.time * (wp.isBonus ? 1.4 : 0.6));
      ctx.strokeStyle = wp.color;
      ctx.globalAlpha = isScanning ? 0.95 : 0.65 * pulse;
      ctx.lineWidth = isScanning ? 2.4 : 1.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, wp.radius * (isScanning ? 1.05 : 1), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Radial scan progress arc
      if (wp.progress > 0.01) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, wp.radius + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * wp.progress);
        ctx.stroke();
      }

      // Center diamond reticle
      ctx.fillStyle = wp.color;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 5);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();

      // Concise readable zone label with dark backing pill
      ctx.font = '700 10px "Space Mono", monospace';
      const txt = wp.progress > 0.02 ? `${wp.shortLabel} ${Math.round(wp.progress * 100)}%` : wp.shortLabel;
      const tw = ctx.measureText(txt).width + 12;
      ctx.fillStyle = 'rgba(5, 14, 30, 0.82)';
      ctx.strokeStyle = wp.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-tw / 2, wp.radius + 8, tw, 18, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#eaf6ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, wp.radius + 17);

      ctx.restore();
    }

    // Telemetry scan beam from probe to Ganymede when scanning
    if (state.scanBeamTarget) {
      const p = state.probe;
      ctx.save();
      const grad = ctx.createLinearGradient(p.x, p.y, 0, 0);
      grad.addColorStop(0, 'rgba(82, 255, 224, 0.72)');
      grad.addColorStop(1, 'rgba(82, 255, 224, 0.08)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -state.time * 45;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(state.scanBeamTarget.x * 0.45, state.scanBeamTarget.y * 0.45);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  private drawProbe(state: GameState): void {
    const { ctx } = this;
    const p = state.probe;

    // Smooth fading orbital trail
    if (p.trail.length > 2) {
      ctx.save();
      for (let i = 1; i < p.trail.length; i++) {
        const alpha = (i / p.trail.length) * 0.48;
        ctx.strokeStyle = `rgba(98, 226, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2 + (i / p.trail.length) * 1.4;
        ctx.beginPath();
        ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
        ctx.lineTo(p.trail[i].x, p.trail[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(p.x, p.y);

    // Stabilize Orbit assist ring
    if (p.stabilizing) {
      ctx.strokeStyle = 'rgba(95, 255, 200, 0.75)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 28 + Math.sin(state.time * 12) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Active Probe Shield bubble
    if (state.shieldMode === 'probe') {
      const shGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 31);
      shGrad.addColorStop(0, 'rgba(72, 232, 255, 0.04)');
      shGrad.addColorStop(0.8, 'rgba(72, 232, 255, 0.25)');
      shGrad.addColorStop(1, 'rgba(130, 250, 255, 0.7)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 248, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    ctx.rotate(p.angle);

    // Ion thruster plume when thrusting
    if (p.thrusting) {
      const flameLen = 16 + Math.sin(state.time * 42) * 5;
      const grad = ctx.createLinearGradient(-12, 0, -12 - flameLen, 0);
      grad.addColorStop(0, 'rgba(160, 250, 255, 0.95)');
      grad.addColorStop(0.5, 'rgba(56, 195, 255, 0.65)');
      grad.addColorStop(1, 'rgba(56, 195, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-11, -5);
      ctx.lineTo(-12 - flameLen, 0);
      ctx.lineTo(-11, 5);
      ctx.closePath();
      ctx.fill();
    }

    // Draw generated JUICE-inspired orbiter sprite (fallback vector if loading)
    if (this.probeReady) {
      const sz = 46;
      ctx.drawImage(this.probeImg, -sz / 2, -sz / 2, sz, sz);
    } else {
      ctx.fillStyle = '#e8b94f';
      ctx.fillRect(-8, -6, 16, 12);
      ctx.fillStyle = '#3876c4';
      ctx.fillRect(-4, -22, 8, 16);
      ctx.fillRect(-4, 6, 8, 16);
      ctx.strokeStyle = '#d8eefc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawSolarFlareOverlay(state: GameState, dt: number): void {
    const { ctx } = this;
    const { width, height } = this.view;
    const flare = state.flare;

    // Animated charged particles sweeping from Jupiter's side during warning/active flare
    if (flare.intensity > 0.05) {
      ctx.save();
      const speedMult = flare.phase === 'active' ? 1.8 : 0.7;
      for (const fp of this.flareParticles) {
        if (!state.paused) {
          fp.x = (fp.x + fp.vx * speedMult * dt) % 1.05;
          fp.y = (fp.y + fp.vy * dt + 1) % 1;
        }
        const px = fp.x * width;
        const py = fp.y * height;
        const streak = 14 + flare.intensity * 26;
        ctx.strokeStyle = `hsla(${fp.hue}, 96%, 68%, ${(fp.alpha * flare.intensity * 0.72).toFixed(3)})`;
        ctx.lineWidth = fp.size * 0.7;
        ctx.beginPath();
        ctx.moveTo(px - streak, py);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Pulsing edge glow for Solar Flare Surge or hull damage
    if (flare.phase !== 'calm' || state.damageFlash > 0.05) {
      const pulse = 0.45 + 0.55 * Math.sin(state.time * 7.5);
      const edgeAlpha =
        state.damageFlash > 0.05
          ? state.damageFlash * 0.45
          : (flare.phase === 'active' ? 0.34 : 0.24) * pulse;
      const edgeColor =
        state.damageFlash > 0.05
          ? `rgba(255, 72, 72, ${edgeAlpha.toFixed(3)})`
          : `rgba(255, 164, 58, ${edgeAlpha.toFixed(3)})`;

      const borderW = 36;
      ctx.save();
      // Left edge
      const lg = ctx.createLinearGradient(0, 0, borderW, 0);
      lg.addColorStop(0, edgeColor);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, borderW, height);
      // Right edge
      const rg = ctx.createLinearGradient(width, 0, width - borderW, 0);
      rg.addColorStop(0, edgeColor);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(width - borderW, 0, borderW, height);
      // Top edge
      const tg = ctx.createLinearGradient(0, 0, 0, borderW);
      tg.addColorStop(0, edgeColor);
      tg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tg;
      ctx.fillRect(0, 0, width, borderW);
      // Bottom edge
      const bg = ctx.createLinearGradient(0, height, 0, height - borderW);
      bg.addColorStop(0, edgeColor);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, height - borderW, width, borderW);
      ctx.restore();
    }
  }
}
