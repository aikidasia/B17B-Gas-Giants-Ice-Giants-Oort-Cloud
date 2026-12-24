import { WORLD_PRESETS } from '../data/worlds';
import { OrbitalSnapshot, ProjectedFeature, SimState } from '../types';

export interface PanelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DiscGeometry {
  cx: number;
  cy: number;
  radius: number;
}

export interface LayoutMetrics {
  width: number;
  height: number;
  isPortrait: boolean;
  isCompact: boolean;
  orbitalPanel: PanelRect;
  discPanel: PanelRect;
  disc: DiscGeometry;
}

export interface LoadedAssets {
  background: HTMLImageElement | null;
  sprites: Record<string, HTMLImageElement | null>;
}

interface TwinkleStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

export class ObservatoryRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private layout: LayoutMetrics;
  private stars: TwinkleStar[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.layout = this.computeLayout(window.innerWidth, window.innerHeight, 64, 108);

    // Deterministic procedural foreground twinkle stars
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: rand(),
        y: rand(),
        r: 0.7 + rand() * 1.4,
        phase: rand() * Math.PI * 2,
        speed: 0.8 + rand() * 1.8,
      });
    }
  }

  public resize(topInset: number, bottomInset: number): LayoutMetrics {
    const width = Math.max(320, window.innerWidth);
    const height = Math.max(320, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.layout = this.computeLayout(width, height, topInset, bottomInset);
    return this.layout;
  }

  public getLayout(): LayoutMetrics {
    return this.layout;
  }

  private computeLayout(
    width: number,
    height: number,
    topInset: number,
    bottomInset: number,
  ): LayoutMetrics {
    const isPortrait = height > width * 1.05;
    const isCompact = width < 760 || height < 480;
    const padX = isCompact ? 12 : 20;
    const gap = isCompact ? 10 : 16;

    const usableTop = topInset;
    const usableBottom = Math.max(usableTop + 180, height - bottomInset);
    const usableH = usableBottom - usableTop;
    const usableW = width - padX * 2;

    let orbitalPanel: PanelRect;
    let discPanel: PanelRect;

    if (isPortrait) {
      const topH = Math.round(usableH * 0.38);
      const botH = Math.max(120, usableH - topH - gap);
      orbitalPanel = { x: padX, y: usableTop, w: usableW, h: topH };
      discPanel = { x: padX, y: usableTop + topH + gap, w: usableW, h: botH };
    } else {
      const leftW = Math.round(usableW * 0.44);
      const rightW = Math.max(180, usableW - leftW - gap);
      orbitalPanel = { x: padX, y: usableTop, w: leftW, h: usableH };
      discPanel = { x: padX + leftW + gap, y: usableTop, w: rightW, h: usableH };
    }

    const headerOffset = isCompact ? 24 : 30;
    const availW = discPanel.w - (isCompact ? 34 : 56);
    const availH = discPanel.h - headerOffset - (isCompact ? 26 : 44);
    const radius = Math.max(46, Math.min(availW, availH) * 0.46);
    const cx = discPanel.x + discPanel.w * 0.5;
    const cy = discPanel.y + headerOffset + (discPanel.h - headerOffset) * 0.5;

    return {
      width,
      height,
      isPortrait,
      isCompact,
      orbitalPanel,
      discPanel,
      disc: { cx, cy, radius },
    };
  }

  public render(
    state: SimState,
    snapshot: OrbitalSnapshot,
    projectedFeatures: ProjectedFeature[],
    assets: LoadedAssets,
  ): void {
    const ctx = this.ctx;
    const { width, height } = this.layout;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep space backdrop
    this.drawBackdrop(ctx, width, height, state.elapsedTime, assets.background);

    // 2. Dual Panels
    this.drawOrbitalPanel(ctx, state, snapshot, assets);
    this.drawDiscPanel(ctx, state, snapshot, projectedFeatures, assets);

    ctx.restore();
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    bg: HTMLImageElement | null,
  ): void {
    ctx.fillStyle = '#060a14';
    ctx.fillRect(0, 0, w, h);

    if (bg && bg.complete && bg.naturalWidth > 0) {
      const imgRatio = bg.naturalWidth / bg.naturalHeight;
      const viewRatio = w / h;
      let drawW = w;
      let drawH = h;
      let drawX = 0;
      let drawY = 0;
      if (viewRatio > imgRatio) {
        drawH = w / imgRatio;
        drawY = (h - drawH) * 0.5;
      } else {
        drawW = h * imgRatio;
        drawX = (w - drawW) * 0.5;
      }
      ctx.globalAlpha = 0.88;
      ctx.drawImage(bg, drawX, drawY, drawW, drawH);
      ctx.globalAlpha = 1;
    }

    // Subtle procedural star twinkle
    for (const s of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(210, 235, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawPanelFrame(
    ctx: CanvasRenderingContext2D,
    rect: PanelRect,
    title: string,
    rightBadge: string,
    accentColor: string,
  ): void {
    const r = 14;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, r);
    ctx.fillStyle = 'rgba(10, 17, 34, 0.72)';
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = 'rgba(100, 165, 230, 0.24)';
    ctx.stroke();

    // Subtle header bar line
    const headerH = this.layout.isCompact ? 24 : 30;
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, rect.y + headerH);
    ctx.lineTo(rect.x + rect.w - 12, rect.y + headerH);
    ctx.strokeStyle = 'rgba(100, 165, 230, 0.14)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Panel title
    ctx.font = `700 ${this.layout.isCompact ? 11 : 12}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = accentColor;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(title, rect.x + 14, rect.y + headerH * 0.5);

    // Right badge telemetry
    if (rightBadge) {
      ctx.font = `400 ${this.layout.isCompact ? 10 : 11}px "Space Mono", monospace`;
      ctx.fillStyle = 'rgba(205, 224, 245, 0.82)';
      ctx.textAlign = 'right';
      ctx.fillText(rightBadge, rect.x + rect.w - 14, rect.y + headerH * 0.5);
    }
    ctx.restore();
  }

  private drawOrbitalPanel(
    ctx: CanvasRenderingContext2D,
    state: SimState,
    snapshot: OrbitalSnapshot,
    assets: LoadedAssets,
  ): void {
    const rect = this.layout.orbitalPanel;
    const preset = WORLD_PRESETS[state.worldId];
    const speedPct = Math.round(snapshot.speedNorm * 100);
    this.drawPanelFrame(
      ctx,
      rect,
      'ORBITAL VIEW (TOP-DOWN)',
      `SPEED ${speedPct}%  •  e=${state.eccentricity.toFixed(3)}`,
      preset.accentColor,
    );

    const headerH = this.layout.isCompact ? 24 : 30;
    const innerX = rect.x + 12;
    const innerY = rect.y + headerH + 6;
    const innerW = rect.w - 24;
    const innerH = rect.h - headerH - 12;

    const e = state.eccentricity;
    // Semi-major axis a in pixels (leave room for focus shift and labels)
    const maxA = Math.min(innerW * 0.42, innerH * 0.43);
    const a = Math.max(36, maxA);
    const b = a * Math.sqrt(Math.max(0.1, 1 - e * e));
    const c = a * e; // focal offset

    // Center the ellipse nicely inside inner rect
    const centerX = innerX + innerW * 0.54;
    const centerY = innerY + innerH * 0.49;

    // Host sits at right focus (+c) so periapsis is to the right, apoapsis to the left
    const hostX = centerX + c;
    const hostY = centerY;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x + 2, rect.y + headerH, rect.w - 4, rect.h - headerH - 2, 12);
    ctx.clip();

    // 1. Dashed circular reference orbit (e = 0) centered on host
    if (e > 0.008) {
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(hostX, hostY, a, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. True elliptical orbit path
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, a, b, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Moon position in orbital plane (true anomaly nu, counter-clockwise on screen -> -sin)
    const rPx = a * snapshot.radiusNorm;
    const nu = snapshot.trueAnomalyRad;
    const moonX = hostX + rPx * Math.cos(nu);
    const moonY = hostY - rPx * Math.sin(nu);

    // 3. Kepler's 2nd Law equal-area sweep wedge (trailing behind current position)
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.beginPath();
    ctx.moveTo(hostX, hostY);
    const sweepSteps = 12;
    const dtMean = 0.28; // equal time slice in mean anomaly
    for (let i = 0; i <= sweepSteps; i++) {
      const mSample = snapshot.meanAnomalyRad - (dtMean * (sweepSteps - i)) / sweepSteps;
      // Approximate E quickly
      const mNorm = ((mSample % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      let eSample = mNorm + e * Math.sin(mNorm);
      for (let k = 0; k < 4; k++) {
        eSample -= (eSample - e * Math.sin(eSample) - mNorm) / (1 - e * Math.cos(eSample));
      }
      const rSample = a * (1 - e * Math.cos(eSample));
      const nuSample = Math.atan2(
        (Math.sqrt(1 - e * e) * Math.sin(eSample)) / (1 - e * Math.cos(eSample)),
        (Math.cos(eSample) - e) / (1 - e * Math.cos(eSample)),
      );
      ctx.lineTo(hostX + rSample * Math.cos(nuSample), hostY - rSample * Math.sin(nuSample));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. Periapsis / Apoapsis markers when eccentric
    if (e > 0.02) {
      const periX = centerX + a;
      const apoX = centerX - a;
      ctx.font = `600 ${this.layout.isCompact ? 9 : 10}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';

      // Periapsis dot
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(periX, centerY, 3, 0, Math.PI * 2);
      ctx.fill();
      if (!this.layout.isCompact) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
        ctx.fillText('FASTEST', periX, centerY + 14);
      }

      // Apoapsis dot
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(apoX, centerY, 3, 0, Math.PI * 2);
      ctx.fill();
      if (!this.layout.isCompact) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
        ctx.fillText('SLOWEST', apoX, centerY + 14);
      }
    }

    // 5. Line of sight from Moon to Host
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(moonX, moonY);
    ctx.lineTo(hostX, hostY);
    ctx.stroke();
    ctx.restore();

    // 6. Host sprite (Earth / Red Dwarf / Gas Giant)
    const hostRadius = Math.max(15, Math.min(28, a * 0.22));
    const hostGlow = ctx.createRadialGradient(
      hostX,
      hostY,
      hostRadius * 0.6,
      hostX,
      hostY,
      hostRadius * 1.9,
    );
    hostGlow.addColorStop(0, `${preset.accentColor}44`);
    hostGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hostGlow;
    ctx.beginPath();
    ctx.arc(hostX, hostY, hostRadius * 1.9, 0, Math.PI * 2);
    ctx.fill();

    const hostImg = assets.sprites[preset.hostSprite];
    if (hostImg && hostImg.complete && hostImg.naturalWidth > 0) {
      ctx.drawImage(
        hostImg,
        hostX - hostRadius,
        hostY - hostRadius,
        hostRadius * 2,
        hostRadius * 2,
      );
    } else {
      ctx.fillStyle = preset.accentColor;
      ctx.beginPath();
      ctx.arc(hostX, hostY, hostRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Host label
    ctx.font = `600 ${this.layout.isCompact ? 9 : 11}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = 'rgba(226, 238, 255, 0.85)';
    ctx.textAlign = 'center';
    ctx.fillText(preset.hostName, hostX, hostY + hostRadius + 12);

    // 7. Orbiting Moon / Exoplanet + Steady Spin Face Arrow
    const moonR = Math.max(9, Math.min(15, a * 0.12));
    const discImg = assets.sprites[preset.discSprite];
    if (discImg && discImg.complete && discImg.naturalWidth > 0) {
      ctx.drawImage(discImg, moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
    } else {
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Steady spin arrow: points inward toward host at periapsis (angle PI), rotating at CONSTANT rate M!
    // In canvas coordinates (Y down), angle toward host at periapsis is PI, and CCW rotation subtracts M
    const spinAngle = Math.PI - snapshot.meanAnomalyRad;
    const arrowLen = moonR + 18;
    const ax = moonX + Math.cos(spinAngle) * arrowLen;
    const ay = moonY + Math.sin(spinAngle) * arrowLen;

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(moonX, moonY);
    ctx.lineTo(ax, ay);
    ctx.stroke();

    // Arrowhead
    const headLen = 6;
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(
      ax - headLen * Math.cos(spinAngle - 0.45),
      ay - headLen * Math.sin(spinAngle - 0.45),
    );
    ctx.lineTo(
      ax - headLen * Math.cos(spinAngle + 0.45),
      ay - headLen * Math.sin(spinAngle + 0.45),
    );
    ctx.closePath();
    ctx.fill();

    // 8. Mini Side-On Axial Tilt Inset (bottom-left of orbital panel)
    if (rect.h > 140 && rect.w > 220) {
      this.drawAxialTiltInset(ctx, rect, state, snapshot, preset.rimGlowLatColor);
    }

    // Legend pill top-left inside orbital panel
    if (!this.layout.isCompact) {
      ctx.font = '500 10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('▲ Steady Spin Face', rect.x + 14, rect.y + headerH + 14);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.85)';
      ctx.fillText('--- Line of Sight', rect.x + 14, rect.y + headerH + 28);
    }

    ctx.restore();
  }

  private drawAxialTiltInset(
    ctx: CanvasRenderingContext2D,
    rect: PanelRect,
    state: SimState,
    snapshot: OrbitalSnapshot,
    latColor: string,
  ): void {
    const boxW = this.layout.isCompact ? 86 : 112;
    const boxH = this.layout.isCompact ? 58 : 72;
    const bx = rect.x + 10;
    const by = rect.y + rect.h - boxH - 10;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8);
    ctx.fillStyle = 'rgba(6, 12, 26, 0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = `600 ${this.layout.isCompact ? 8 : 9}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = latColor;
    ctx.textAlign = 'left';
    ctx.fillText(`SIDE VIEW • ${state.axialTiltDeg.toFixed(1)}°`, bx + 7, by + 11);

    // Draw small sphere with tilted rotational axis leaning toward/away from observer on left
    const sx = bx + boxW * 0.52;
    const sy = by + boxH * 0.6;
    const sr = this.layout.isCompact ? 11 : 14;

    // Horizontal sightline from host on left
    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
    ctx.beginPath();
    ctx.moveTo(bx + 8, sy);
    ctx.lineTo(sx - sr - 2, sy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small moon circle
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tilted spin axis rod (leans left/right visually as latitude libration nods)
    const visualTiltRad = (snapshot.librationLatDeg * Math.PI) / 180 * 1.8;
    const rodLen = sr + 8;
    const nx = Math.sin(visualTiltRad) * rodLen;
    const ny = -Math.cos(visualTiltRad) * rodLen;

    ctx.strokeStyle = latColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sx - nx, sy - ny);
    ctx.lineTo(sx + nx, sy + ny);
    ctx.stroke();

    // N / S tiny markers
    ctx.font = '700 8px "Space Mono", monospace';
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.fillText('N', sx + nx * 1.25, sy + ny * 1.25 + 3);
    ctx.restore();
  }

  private drawDiscPanel(
    ctx: CanvasRenderingContext2D,
    state: SimState,
    snapshot: OrbitalSnapshot,
    projectedFeatures: ProjectedFeature[],
    assets: LoadedAssets,
  ): void {
    const rect = this.layout.discPanel;
    const { cx, cy, radius } = this.layout.disc;
    const preset = WORLD_PRESETS[state.worldId];

    const lonSign = snapshot.librationLonDeg >= 0 ? '+' : '';
    const latSign = snapshot.librationLatDeg >= 0 ? '+' : '';
    const telemetry = `LON ${lonSign}${snapshot.librationLonDeg.toFixed(1)}°  •  LAT ${latSign}${snapshot.librationLatDeg.toFixed(1)}°`;

    const discTitle = this.layout.isCompact
      ? "OBSERVER'S VIEW"
      : `OBSERVER'S VIEW — ${preset.name.toUpperCase()}`;

    this.drawPanelFrame(
      ctx,
      rect,
      discTitle,
      telemetry,
      preset.accentColor,
    );

    ctx.save();

    // 1. Subtle outer atmospheric / observatory halo
    const outerGlow = ctx.createRadialGradient(cx, cy, radius * 0.92, cx, cy, radius * 1.24);
    outerGlow.addColorStop(0, `${preset.accentColor}28`);
    outerGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
    ctx.fill();

    // 2. Glowing Libration Rim Arcs (East, West, North, South)
    this.drawLibrationRimArcs(ctx, cx, cy, radius, snapshot, preset.rimGlowLonColor, preset.rimGlowLatColor);

    // 3. Clipped spherical disc with libration-shifted raster texture + curved selenographic grid
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    // Base fill
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // Shift the disc texture smoothly to visualize rocking in longitude & latitude!
    // Scale slightly larger (1.18x) so shifting reveals clean surface all the way to the limb
    const shiftX = -Math.sin((snapshot.librationLonDeg * Math.PI) / 180) * radius * 0.62;
    const shiftY = Math.sin((snapshot.librationLatDeg * Math.PI) / 180) * radius * 0.62;
    const texScale = 1.16 + (state.opticsTier - 1) * 0.015;
    const drawR = radius * texScale;

    const discImg = assets.sprites[preset.discSprite];
    if (discImg && discImg.complete && discImg.naturalWidth > 0) {
      ctx.drawImage(discImg, cx - drawR + shiftX, cy - drawR + shiftY, drawR * 2, drawR * 2);
    }

    // Curved latitude/longitude grid lines projected orthographically so 3D spherical wobble is unmistakable
    this.drawSphericalGrid(ctx, cx, cy, radius, snapshot.librationLonDeg, snapshot.librationLatDeg);

    // Spherical limb shading (gentle 3D depth)
    const shadeGrad = ctx.createRadialGradient(
      cx - radius * 0.14,
      cy - radius * 0.14,
      radius * 0.45,
      cx,
      cy,
      radius * 1.03,
    );
    shadeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
    shadeGrad.addColorStop(0.76, 'rgba(10, 18, 36, 0.12)');
    shadeGrad.addColorStop(1, 'rgba(3, 8, 20, 0.62)');
    ctx.fillStyle = shadeGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle inner rim highlight where libration is actively exposing new terrain
    this.drawInnerLibrationHighlight(ctx, cx, cy, radius, snapshot, preset.rimGlowLonColor, preset.rimGlowLatColor);

    ctx.restore(); // end circular disc clip

    // Crisp disc outline
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Cardinal limb labels (N / S / E / W)
    this.drawCardinalLabels(ctx, cx, cy, radius, snapshot);

    // 5. Projected Hidden Rim Craters & Features
    for (const pf of projectedFeatures) {
      pf.screenX = cx + pf.nx * radius;
      pf.screenY = cy + pf.ny * radius;
      this.drawFeatureMarker(ctx, pf, state, cx, cy, radius);
    }

    // 6. Discovery celebration pulse
    if (state.discoveryPulse && state.discoveryPulse.timer > 0) {
      const p = 1 - state.discoveryPulse.timer / 1.1;
      const px = cx + state.discoveryPulse.nx * radius;
      const py = cy + state.discoveryPulse.ny * radius;
      ctx.save();
      ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - p).toFixed(2)})`;
      ctx.lineWidth = 3 * (1 - p * 0.6);
      ctx.beginPath();
      ctx.arc(px, py, 10 + p * 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Telescope Tracking Reticle ("Keep Instruments Centered")
    if (state.screen === 'playing') {
      this.drawTrackingReticle(ctx, state, cx, cy, radius, assets.sprites[preset.discSprite], snapshot);
    }

    ctx.restore();
  }

  private drawLibrationRimArcs(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    snapshot: OrbitalSnapshot,
    lonColor: string,
    latColor: string,
  ): void {
    const drawArc = (
      centerAngle: number,
      intensity: number,
      color: string,
      spanRad: number,
    ) => {
      if (intensity <= 0.04) return;
      const clamped = Math.min(1, intensity);
      const arcR = radius + 6 + clamped * 4;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';

      // Soft outer glow stroke
      ctx.globalAlpha = 0.28 * clamped;
      ctx.lineWidth = 10 + clamped * 8;
      ctx.beginPath();
      ctx.arc(cx, cy, arcR, centerAngle - spanRad * 0.5, centerAngle + spanRad * 0.5);
      ctx.stroke();

      // Crisp luminous core arc
      ctx.globalAlpha = 0.5 + 0.5 * clamped;
      ctx.lineWidth = 2.6 + clamped * 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, arcR, centerAngle - spanRad * 0.5, centerAngle + spanRad * 0.5);
      ctx.stroke();
      ctx.restore();
    };

    // East (+lon -> right = 0 rad), West (-lon -> left = PI rad)
    const eastIntensity = Math.max(0, snapshot.librationLonDeg / 10);
    const westIntensity = Math.max(0, -snapshot.librationLonDeg / 10);
    // North (+lat -> top = -PI/2), South (-lat -> bottom = +PI/2)
    const northIntensity = Math.max(0, snapshot.librationLatDeg / 10);
    const southIntensity = Math.max(0, -snapshot.librationLatDeg / 10);

    drawArc(0, eastIntensity, lonColor, 1.05);
    drawArc(Math.PI, westIntensity, lonColor, 1.05);
    drawArc(-Math.PI * 0.5, northIntensity, latColor, 1.05);
    drawArc(Math.PI * 0.5, southIntensity, latColor, 1.05);
  }

  private drawInnerLibrationHighlight(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    snapshot: OrbitalSnapshot,
    lonColor: string,
    latColor: string,
  ): void {
    const drawCrescent = (angle: number, strength: number, color: string) => {
      if (strength < 0.06) return;
      const clamped = Math.min(1, strength);
      ctx.save();
      ctx.globalAlpha = clamped * 0.26;
      ctx.strokeStyle = color;
      ctx.lineWidth = 6 + clamped * 12;
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 2, angle - 0.65, angle + 0.65);
      ctx.stroke();
      ctx.restore();
    };

    drawCrescent(0, Math.max(0, snapshot.librationLonDeg / 12), lonColor);
    drawCrescent(Math.PI, Math.max(0, -snapshot.librationLonDeg / 12), lonColor);
    drawCrescent(-Math.PI * 0.5, Math.max(0, snapshot.librationLatDeg / 12), latColor);
    drawCrescent(Math.PI * 0.5, Math.max(0, -snapshot.librationLatDeg / 12), latColor);
  }

  private drawSphericalGrid(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    lon0Deg: number,
    lat0Deg: number,
  ): void {
    const lon0 = (lon0Deg * Math.PI) / 180;
    const lat0 = (lat0Deg * Math.PI) / 180;
    const cosLat0 = Math.cos(lat0);
    const sinLat0 = Math.sin(lat0);

    ctx.save();
    ctx.strokeStyle = 'rgba(148, 210, 255, 0.14)';
    ctx.lineWidth = 0.85;

    // Meridians every 30 deg
    for (let lonDeg = -90; lonDeg <= 90; lonDeg += 30) {
      const lon = (lonDeg * Math.PI) / 180;
      const dLon = lon - lon0;
      ctx.beginPath();
      let started = false;
      for (let latDeg = -88; latDeg <= 88; latDeg += 8) {
        const lat = (latDeg * Math.PI) / 180;
        const nz = sinLat0 * Math.sin(lat) + cosLat0 * Math.cos(lat) * Math.cos(dLon);
        if (nz < 0) {
          started = false;
          continue;
        }
        const nx = Math.cos(lat) * Math.sin(dLon);
        const ny = -(cosLat0 * Math.sin(lat) - sinLat0 * Math.cos(lat) * Math.cos(dLon));
        const px = cx + nx * radius;
        const py = cy + ny * radius;
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }

    // Parallels every 30 deg
    for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
      const lat = (latDeg * Math.PI) / 180;
      ctx.beginPath();
      let started = false;
      for (let lonDeg = -105; lonDeg <= 105; lonDeg += 8) {
        const lon = (lonDeg * Math.PI) / 180;
        const dLon = lon - lon0;
        const nz = sinLat0 * Math.sin(lat) + cosLat0 * Math.cos(lat) * Math.cos(dLon);
        if (nz < 0) {
          started = false;
          continue;
        }
        const nx = Math.cos(lat) * Math.sin(dLon);
        const ny = -(cosLat0 * Math.sin(lat) - sinLat0 * Math.cos(lat) * Math.cos(dLon));
        const px = cx + nx * radius;
        const py = cy + ny * radius;
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawCardinalLabels(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    snapshot: OrbitalSnapshot,
  ): void {
    const offset = radius + (this.layout.isCompact ? 16 : 22);
    ctx.save();
    ctx.font = `700 ${this.layout.isCompact ? 10 : 12}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const labels = [
      { text: 'N', x: cx, y: cy - offset, active: snapshot.librationLatDeg > 1.5, color: '#c4b5fd' },
      { text: 'S', x: cx, y: cy + offset, active: snapshot.librationLatDeg < -1.5, color: '#c4b5fd' },
      { text: 'E', x: cx + offset, y: cy, active: snapshot.librationLonDeg > 1.5, color: '#7dd3fc' },
      { text: 'W', x: cx - offset, y: cy, active: snapshot.librationLonDeg < -1.5, color: '#7dd3fc' },
    ];

    for (const l of labels) {
      ctx.fillStyle = l.active ? l.color : 'rgba(148, 163, 184, 0.6)';
      ctx.fillText(l.text, l.x, l.y);
    }
    ctx.restore();
  }

  private drawFeatureMarker(
    ctx: CanvasRenderingContext2D,
    pf: ProjectedFeature,
    state: SimState,
    cx: number,
    cy: number,
    radius: number,
  ): void {
    // If behind the limb, show only a tiny subtle rim whisper if it's almost peeking over
    if (pf.nz <= 0.065) {
      if (pf.nz > -0.14 && !pf.needsOpticsUpgrade && !state.discoveredIds.has(pf.feature.id)) {
        const edgeAngle = Math.atan2(pf.ny, pf.nx);
        const ex = cx + Math.cos(edgeAngle) * (radius + 2);
        const ey = cy + Math.sin(edgeAngle) * (radius + 2);
        ctx.save();
        ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.beginPath();
        ctx.arc(ex, ey, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      return;
    }

    const discovered = state.discoveredIds.has(pf.feature.id);
    const isScanning = state.scanningFeatureId === pf.feature.id;
    const pulse = 0.5 + 0.5 * Math.sin(state.elapsedTime * 4.2 + pf.feature.lonDeg);

    ctx.save();

    if (pf.needsOpticsUpgrade) {
      // Faint locked micro-feature indicator
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(pf.screenX, pf.screenY, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '600 9px "Chakra Petch", sans-serif';
      ctx.fillStyle = 'rgba(216, 180, 254, 0.85)';
      ctx.textAlign = pf.nx > 0 ? 'right' : 'left';
      const lx = pf.screenX + (pf.nx > 0 ? -12 : 12);
      ctx.fillText(`Optics T${pf.feature.minOpticsTier}`, lx, pf.screenY + 3);
      ctx.restore();
      return;
    }

    const baseR = Math.max(8, pf.feature.radiusNorm * radius * 0.9);
    const color = discovered ? '#34d399' : isScanning ? '#38bdf8' : '#fbbf24';

    // Outer pulsing halo for undiscovered revealed craters
    if (!discovered) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.25 + 0.45 * pulse;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pf.screenX, pf.screenY, baseR + 4 + pulse * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Main marker ring
    ctx.strokeStyle = color;
    ctx.lineWidth = isScanning ? 2.4 : 1.8;
    ctx.fillStyle = discovered ? 'rgba(52, 211, 153, 0.22)' : 'rgba(251, 191, 36, 0.18)';
    ctx.beginPath();
    ctx.arc(pf.screenX, pf.screenY, baseR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Center dot or checkmark
    ctx.fillStyle = color;
    if (discovered) {
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓', pf.screenX, pf.screenY + 0.5);
    } else {
      ctx.beginPath();
      ctx.arc(pf.screenX, pf.screenY, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Label pill positioned inward toward disc center so it never clips off the edge
    const inwardX = pf.nx > 0.15 ? -1 : pf.nx < -0.15 ? 1 : 0;
    const inwardY = pf.ny > 0.55 ? -1 : pf.ny < -0.55 ? 1 : 0;
    const labelX = pf.screenX + inwardX * (baseR + 8);
    const labelY = pf.screenY + inwardY * (baseR + 12) + (inwardY === 0 ? -baseR - 8 : 0);

    ctx.font = `600 ${this.layout.isCompact ? 10 : 11}px "Chakra Petch", sans-serif`;
    const labelText = discovered ? pf.feature.name : `${pf.feature.name} ★`;
    const textW = ctx.measureText(labelText).width;
    const align = inwardX < 0 ? 'right' : inwardX > 0 ? 'left' : 'center';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';

    const pillX =
      align === 'right' ? labelX - textW - 6 : align === 'left' ? labelX - 6 : labelX - textW * 0.5 - 6;
    ctx.fillStyle = 'rgba(6, 12, 26, 0.82)';
    ctx.beginPath();
    ctx.roundRect(pillX, labelY - 9, textW + 12, 18, 5);
    ctx.fill();
    ctx.strokeStyle = discovered ? 'rgba(52, 211, 153, 0.45)' : 'rgba(251, 191, 36, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = discovered ? '#a7f3d0' : '#fef08a';
    ctx.fillText(labelText, labelX, labelY);

    ctx.restore();
  }

  private drawTrackingReticle(
    ctx: CanvasRenderingContext2D,
    state: SimState,
    cx: number,
    cy: number,
    radius: number,
    discImg: HTMLImageElement | null,
    snapshot: OrbitalSnapshot,
  ): void {
    const rx = cx + state.reticleX * radius;
    const ry = cy + state.reticleY * radius;
    const reticleR = this.layout.isCompact ? 20 : 25;

    ctx.save();

    // High-Magnification Optical Loupe (Tier 2 and Tier 3)
    if (state.opticsTier >= 2 && discImg && discImg.complete && discImg.naturalWidth > 0) {
      const distNorm = Math.hypot(state.reticleX, state.reticleY);
      if (distNorm < 1.02) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(rx, ry, reticleR - 2, 0, Math.PI * 2);
        ctx.clip();

        const zoom = state.opticsTier === 3 ? 2.1 : 1.55;
        const shiftX = -Math.sin((snapshot.librationLonDeg * Math.PI) / 180) * radius * 0.62;
        const shiftY = Math.sin((snapshot.librationLatDeg * Math.PI) / 180) * radius * 0.62;
        const drawR = radius * 1.16;

        ctx.translate(rx, ry);
        ctx.scale(zoom, zoom);
        ctx.translate(-rx, -ry);
        ctx.drawImage(discImg, cx - drawR + shiftX, cy - drawR + shiftY, drawR * 2, drawR * 2);
        ctx.restore();

        // Crisp cyan lens rim
        ctx.strokeStyle = state.opticsTier === 3 ? 'rgba(192, 132, 252, 0.75)' : 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rx, ry, reticleR - 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Outer targeting ring
    const isLocked = state.scanningFeatureId !== null;
    ctx.strokeStyle = isLocked ? '#38bdf8' : 'rgba(226, 238, 255, 0.78)';
    ctx.lineWidth = isLocked ? 2 : 1.4;
    ctx.beginPath();
    ctx.arc(rx, ry, reticleR, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshair ticks
    const tickIn = reticleR - 6;
    const tickOut = reticleR + 7;
    ctx.beginPath();
    ctx.moveTo(rx - tickOut, ry);
    ctx.lineTo(rx - tickIn, ry);
    ctx.moveTo(rx + tickIn, ry);
    ctx.lineTo(rx + tickOut, ry);
    ctx.moveTo(rx, ry - tickOut);
    ctx.lineTo(rx, ry - tickIn);
    ctx.moveTo(rx, ry + tickIn);
    ctx.lineTo(rx, ry + tickOut);
    ctx.stroke();

    // Center pinpoint dot
    ctx.fillStyle = isLocked ? '#38bdf8' : '#f8fafc';
    ctx.beginPath();
    ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Circular Spectrometer Scan Progress Ring
    if (state.scanProgress > 0.01) {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(
        rx,
        ry,
        reticleR + 5,
        -Math.PI * 0.5,
        -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, state.scanProgress),
      );
      ctx.stroke();

      // Scanning percentage badge
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = '#6ee7b7';
      ctx.textAlign = 'center';
      ctx.fillText(`SCAN ${Math.round(state.scanProgress * 100)}%`, rx, ry + reticleR + 18);
    } else if (!this.layout.isCompact) {
      // Subtle reticle prompt when idle
      ctx.font = '600 9px "Chakra Petch", sans-serif';
      ctx.fillStyle = 'rgba(186, 230, 253, 0.7)';
      ctx.textAlign = 'center';
      ctx.fillText(
        state.opticsTier >= 2 ? `OPTICS ${state.opticsTier === 3 ? '4×' : '2×'}` : 'TRACKER',
        rx,
        ry + reticleR + 16,
      );
    }

    ctx.restore();
  }
}
