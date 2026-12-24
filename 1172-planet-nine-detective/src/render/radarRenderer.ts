import { RadarEngine } from '../core/engine';
import { IDEAL_P9_ANGLE_DEG, IDEAL_P9_DIST_AU, MAX_RADAR_AU, NEPTUNE_AU } from '../core/constants';
import { degToRad, getOrbitEllipseParams, getOrbitPointAu } from '../core/physics';

export class RadarRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private engine: RadarEngine;

  private bgImage: HTMLImageElement;
  private planetImage: HTMLImageElement;
  private bgReady = false;
  private planetReady = false;

  public width = 800;
  public height = 600;
  public cx = 400;
  public cy = 300;
  public radiusPx = 260;

  constructor(canvas: HTMLCanvasElement, engine: RadarEngine) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;
    this.engine = engine;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/bg_deep_space.png';

    this.planetImage = new Image();
    this.planetImage.onload = () => {
      this.planetReady = true;
    };
    this.planetImage.src = 'assets/planet_nine.png';
  }

  public resize(containerWidth: number, containerHeight: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(100, Math.floor(containerWidth));
    this.height = Math.max(100, Math.floor(containerHeight));
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDesktop = this.width >= 860;
    const isShortLandscape = this.height < 500 && this.width >= 520;
    const topInset = isShortLandscape ? 48 : 60;
    const rightInset = isDesktop ? 304 : isShortLandscape ? 260 : 0;
    const bottomInset = !isDesktop && !isShortLandscape ? Math.min(250, this.height * 0.34) : 16;

    const availW = Math.max(160, this.width - rightInset - 24);
    const availH = Math.max(160, this.height - topInset - bottomInset);
    this.cx = (this.width - rightInset) * 0.5;
    this.cy = topInset + availH * 0.5;
    this.radiusPx = Math.max(96, Math.min(availW, availH) * 0.44);
  }

  public auToScreen(xAu: number, yAu: number): { x: number; y: number } {
    const scale = this.radiusPx / MAX_RADAR_AU;
    return {
      x: this.cx + xAu * scale,
      y: this.cy + yAu * scale,
    };
  }

  public screenToAu(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const scale = MAX_RADAR_AU / this.radiusPx;
    return {
      x: (sx - this.cx) * scale,
      y: (sy - this.cy) * scale,
    };
  }

  public render(): void {
    const ctx = this.ctx;
    const { width, height, cx, cy, radiusPx } = this;

    // 1. Deep-indigo space backdrop
    ctx.fillStyle = '#0b0e1e';
    ctx.fillRect(0, 0, width, height);

    if (this.bgReady) {
      ctx.save();
      ctx.globalAlpha = 0.65;
      const imgAspect = this.bgImage.width / this.bgImage.height;
      const canvasAspect = width / height;
      let dw = width;
      let dh = height;
      let dx = 0;
      let dy = 0;
      if (canvasAspect > imgAspect) {
        dh = width / imgAspect;
        dy = (height - dh) * 0.5;
      } else {
        dw = height * imgAspect;
        dx = (width - dw) * 0.5;
      }
      ctx.drawImage(this.bgImage, dx, dy, dw, dh);
      ctx.restore();
    }

    // Subtle radial observatory glow behind radar disc
    const bgGrad = ctx.createRadialGradient(cx, cy, radiusPx * 0.05, cx, cy, radiusPx * 1.15);
    bgGrad.addColorStop(0, 'rgba(26, 40, 88, 0.36)');
    bgGrad.addColorStop(0.7, 'rgba(13, 19, 44, 0.22)');
    bgGrad.addColorStop(1, 'rgba(7, 10, 24, 0.72)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Vera Rubin Observatory Sector Grid (drawn behind orbits when active)
    if (this.engine.rubin.active || this.engine.activeTool === 'rubin') {
      this.drawRubinSectors(ctx);
    }

    // 3. Sky-Bias Audit Overlay (cones + Milky Way glare)
    if (this.engine.skyBias.overlayVisible || this.engine.activeTool === 'bias') {
      this.drawSkyBiasOverlay(ctx);
    }

    // 4. Crisp Polar & Cartesian Coordinate Radar Grid
    this.drawCoordinateGrid(ctx);

    // 5. Rotating Radar Sweep Beam
    this.drawRadarSweep(ctx);

    // 6. Mapped ETNO Elliptical Orbits
    this.drawEtnoOrbits(ctx);

    // 7. Gravity Well & Shepherding Guide
    if (this.engine.gravityWell.enabled || this.engine.activeTool === 'gravity') {
      this.drawGravityWell(ctx);
    }

    // 8. Discovered Planet Nine (in Rubin sweep)
    if (this.engine.rubin.planetNineFound) {
      this.drawDiscoveredPlanetNine(ctx);
    }

    // 9. Inner Solar System (Sun + Neptune orbit)
    this.drawSunAndNeptune(ctx);

    // 10. Active Radar Blips (ETNOs, Asteroids, Sensor Static)
    this.drawRadarBlips(ctx);

    // 11. Guided Tutorial Visual Pointer Beacon
    if (this.engine.screen === 'playing' && this.engine.mode === 'guided' && !this.engine.activeModalConceptId) {
      this.drawGuidedBeacon(ctx);
    }

    // 12. Floating Feedback Tags
    this.drawFloatingTags(ctx);
  }

  private drawCoordinateGrid(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radiusPx } = this;
    const scale = radiusPx / MAX_RADAR_AU;

    ctx.save();
    // Outer radar bezel ring
    ctx.beginPath();
    ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 242, 255, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Concentric AU rings: 150, 300, 450, 600 AU
    const rings = [150, 300, 450, 600];
    ctx.font = '600 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    for (const au of rings) {
      const r = au * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = au === 450 ? 'rgba(56, 242, 255, 0.24)' : 'rgba(120, 155, 235, 0.16)';
      ctx.lineWidth = au === 450 ? 1.2 : 1;
      ctx.setLineDash(au === 450 ? [6, 5] : []);
      ctx.stroke();
      ctx.setLineDash([]);

      // AU distance label along top-right diagonal
      const lx = cx + r * Math.cos(-Math.PI * 0.25) + 5;
      const ly = cy + r * Math.sin(-Math.PI * 0.25) - 5;
      ctx.fillStyle = 'rgba(165, 210, 255, 0.72)';
      ctx.fillText(`${au} AU`, lx, ly);
    }

    // Radial coordinate spokes every 45 degrees
    for (let deg = 0; deg < 360; deg += 45) {
      const rad = degToRad(deg);
      const x2 = cx + Math.cos(rad) * radiusPx;
      const y2 = cy + Math.sin(rad) * radiusPx;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = deg % 90 === 0 ? 'rgba(56, 242, 255, 0.18)' : 'rgba(120, 155, 235, 0.10)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Degree compass labels around perimeter
      const lx = cx + Math.cos(rad) * (radiusPx + 16);
      const ly = cy + Math.sin(rad) * (radiusPx + 16);
      ctx.fillStyle = deg % 90 === 0 ? 'rgba(125, 243, 255, 0.85)' : 'rgba(148, 175, 224, 0.55)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${deg}°`, lx, ly);
    }
    ctx.restore();
  }

  private drawRadarSweep(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radiusPx } = this;
    const sweep = this.engine.sweepAngleRad;

    ctx.save();
    // Trailing sweep wedge (35 degrees)
    const steps = 12;
    const arcSpan = 0.55;
    for (let i = 0; i < steps; i++) {
      const a0 = sweep - (i / steps) * arcSpan;
      const a1 = sweep - ((i + 1) / steps) * arcSpan;
      const alpha = (1 - i / steps) * 0.11;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radiusPx, a1, a0);
      ctx.closePath();
      ctx.fillStyle = `rgba(56, 242, 255, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    // Leading bright sweep line
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweep) * radiusPx, cy + Math.sin(sweep) * radiusPx);
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  private drawSunAndNeptune(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radiusPx } = this;
    const scale = radiusPx / MAX_RADAR_AU;
    const nepR = Math.max(12, NEPTUNE_AU * scale);

    ctx.save();
    // Neptune orbit ring (30 AU)
    ctx.beginPath();
    ctx.arc(cx, cy, nepR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Neptune dot
    const nepAngle = this.engine.time * 0.4;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(nepAngle) * nepR, cy + Math.sin(nepAngle) * nepR, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#60a5fa';
    ctx.fill();

    // Sun glow
    const sunGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 14);
    sunGrad.addColorStop(0, '#fff7cc');
    sunGrad.addColorStop(0.4, '#fbbf24');
    sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#fef08a';
    ctx.fill();

    // Label
    ctx.font = '600 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = 'rgba(147, 197, 253, 0.85)';
    ctx.textAlign = 'center';
    ctx.fillText('NEPTUNE (30 AU)', cx, cy + nepR + 12);
    ctx.restore();
  }

  private drawEtnoOrbits(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radiusPx } = this;
    const scale = radiusPx / MAX_RADAR_AU;

    ctx.save();
    for (const etno of this.engine.etnos) {
      if (!etno.mapped) continue;

      const params = getOrbitEllipseParams(etno.semiMajorAu * 0.56, etno.eccentricity, etno.currentPerihelionRad);
      const ex = cx + params.cx * scale;
      const ey = cy + params.cy * scale;
      const rx = params.rx * scale;
      const ry = params.ry * scale;

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(params.rotation);

      // Animated draw-in stroke for instant star-chart orbit mapping
      ctx.beginPath();
      const endAngle = Math.PI * 2 * Math.min(1, etno.mapProgress);
      ctx.ellipse(0, 0, rx, ry, 0, 0, endAngle);
      ctx.strokeStyle = etno.color;
      ctx.globalAlpha = 0.78;
      ctx.lineWidth = etno.mapProgress < 1 ? 2.6 : 1.7;
      ctx.shadowColor = etno.color;
      ctx.shadowBlur = etno.mapProgress < 1 ? 12 : 6;
      ctx.stroke();
      ctx.restore();

      // Perihelion marker (closest point to Sun)
      const periDist = etno.semiMajorAu * 0.56 * (1 - etno.eccentricity);
      const px = cx + Math.cos(etno.currentPerihelionRad) * periDist * scale;
      const py = cy + Math.sin(etno.currentPerihelionRad) * periDist * scale;
      ctx.fillStyle = etno.color;
      ctx.beginPath();
      ctx.moveTo(px, py - 4);
      ctx.lineTo(px + 4, py);
      ctx.lineTo(px, py + 4);
      ctx.lineTo(px - 4, py);
      ctx.closePath();
      ctx.fill();

      // Moving ETNO icy object along its mapped ellipse
      const pt = getOrbitPointAu(
        etno.semiMajorAu * 0.56,
        etno.eccentricity,
        etno.currentPerihelionRad,
        etno.meanAnomalyRad,
      );
      const ox = cx + pt.x * scale;
      const oy = cy + pt.y * scale;
      ctx.beginPath();
      ctx.arc(ox, oy, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = etno.color;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Aphelion name label
      const aphelionDist = Math.min(MAX_RADAR_AU - 25, etno.semiMajorAu * 0.56 * (1 + etno.eccentricity));
      const ax = cx - Math.cos(etno.currentPerihelionRad) * aphelionDist * scale;
      const ay = cy - Math.sin(etno.currentPerihelionRad) * aphelionDist * scale;
      ctx.font = '600 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = etno.color;
      ctx.textAlign = 'center';
      ctx.fillText(etno.name, ax, ay - 7);
    }
    ctx.restore();
  }

  private drawGravityWell(ctx: CanvasRenderingContext2D): void {
    const gw = this.engine.gravityWell;
    const rad = degToRad(gw.angleDeg);
    const pos = this.auToScreen(Math.cos(rad) * gw.distanceAu, Math.sin(rad) * gw.distanceAu);
    const { cx, cy } = this;

    ctx.save();
    // Anti-aligned shepherding axis line (from Planet Nine through Sun to ETNO cluster)
    const oppRad = rad + Math.PI;
    const opp = this.auToScreen(Math.cos(oppRad) * 440, Math.sin(oppRad) * 440);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineTo(opp.x, opp.y);
    ctx.strokeStyle = gw.alignmentScore >= 85 ? 'rgba(123, 241, 168, 0.5)' : 'rgba(167, 139, 250, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Concentric gravity-well ripples scaled by planet mass (5..10 M⊕)
    const wellRadius = 26 + (gw.massEarths - 5) * 7;
    for (let i = 1; i <= 3; i++) {
      const pulse = ((this.engine.time * 0.8 + i * 0.33) % 1) * wellRadius * 1.4;
      const alpha = (1 - pulse / (wellRadius * 1.4)) * 0.5;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 12 + pulse, 0, Math.PI * 2);
      ctx.strokeStyle =
        gw.alignmentScore >= 85
          ? `rgba(123, 241, 168, ${alpha.toFixed(3)})`
          : `rgba(167, 139, 250, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Planet Nine simulated body (raster illustration or vector fallback)
    const spriteSize = 34 + (gw.massEarths - 5) * 2.5;
    if (this.planetReady) {
      ctx.drawImage(this.planetImage, pos.x - spriteSize * 0.5, pos.y - spriteSize * 0.5, spriteSize, spriteSize);
    } else {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, spriteSize * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
    }

    // Crisp draggable ring + telemetry label
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, spriteSize * 0.58, 0, Math.PI * 2);
    ctx.strokeStyle = gw.alignmentScore >= 85 ? '#7bf1a8' : '#c084fc';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`SIM P9 · ${gw.massEarths.toFixed(1)} M⊕`, pos.x, pos.y - spriteSize * 0.72);
    ctx.font = '600 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = gw.alignmentScore >= 85 ? '#7bf1a8' : '#cbd5e1';
    ctx.fillText(`${gw.distanceAu} AU · ${gw.angleDeg}°`, pos.x, pos.y + spriteSize * 0.82);

    // Subtle distance vector from Sun
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  private drawSkyBiasOverlay(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radiusPx } = this;
    const scale = radiusPx / MAX_RADAR_AU;

    ctx.save();
    // Milky Way Galactic Plane Glare Blind Spot (diagonal violet band)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(degToRad(-65));
    const mwGrad = ctx.createLinearGradient(0, -52, 0, 52);
    mwGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
    mwGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.22)');
    mwGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = mwGrad;
    ctx.fillRect(-radiusPx, -52, radiusPx * 2, 104);

    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = 'rgba(216, 180, 254, 0.88)';
    ctx.textAlign = 'center';
    ctx.fillText('MILKY WAY GLARE (BLIND SPOT)', radiusPx * 0.45, 4);
    ctx.restore();

    // Historical Telescope Survey Cones
    for (const cone of this.engine.skyBias.cones) {
      const a0 = degToRad(cone.centerDeg - cone.halfWidthDeg);
      const a1 = degToRad(cone.centerDeg + cone.halfWidthDeg);
      const r = cone.maxAu * scale;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();

      ctx.fillStyle = cone.audited ? 'rgba(251, 191, 36, 0.22)' : 'rgba(251, 191, 36, 0.11)';
      ctx.fill();
      ctx.strokeStyle = cone.audited ? 'rgba(251, 191, 36, 0.9)' : 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = cone.audited ? 2 : 1.2;
      ctx.stroke();

      // Label inside cone
      const midRad = degToRad(cone.centerDeg);
      const lx = cx + Math.cos(midRad) * (r * 0.66);
      const ly = cy + Math.sin(midRad) * (r * 0.66);
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = cone.audited ? '#fef08a' : '#fbbf24';
      ctx.fillText(cone.audited ? `✓ ${cone.name}` : cone.name, lx, ly);
    }

    // Simulated uniform sky points when Bias Audit has been run
    if (this.engine.skyBias.simulationRun) {
      for (const pt of this.engine.skyBias.simulatedPoints) {
        const s = this.auToScreen(pt.xAu, pt.yAu);
        ctx.beginPath();
        ctx.arc(s.x, s.y, pt.insideCone ? 3.5 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = pt.insideCone ? '#fbbf24' : 'rgba(148, 163, 184, 0.35)';
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawRubinSectors(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radiusPx } = this;
    const scale = radiusPx / MAX_RADAR_AU;
    const hovered = this.engine.hoveredAu;
    const hoverDist = hovered ? Math.hypot(hovered.x, hovered.y) : -1;
    const hoverAng = hovered ? ((Math.atan2(hovered.y, hovered.x) * 180) / Math.PI + 360) % 360 : -1;

    ctx.save();
    for (const s of this.engine.rubin.sectors) {
      const rIn = s.innerAu * scale;
      const rOut = s.outerAu * scale;
      const a0 = degToRad(s.startDeg);
      const a1 = degToRad(s.endDeg);
      const isHovered =
        hoverDist >= s.innerAu && hoverDist < s.outerAu && hoverAng >= s.startDeg && hoverAng < s.endDeg;

      ctx.beginPath();
      ctx.arc(cx, cy, rOut, a0, a1);
      ctx.arc(cx, cy, rIn, a1, a0, true);
      ctx.closePath();

      if (s.scanned) {
        if (s.hasPlanetNine) {
          ctx.fillStyle = 'rgba(123, 241, 168, 0.32)';
          ctx.strokeStyle = '#7bf1a8';
        } else if (s.signalStrength >= 0.65) {
          ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
          ctx.strokeStyle = '#fbbf24';
        } else if (s.signalStrength >= 0.35) {
          ctx.fillStyle = 'rgba(56, 242, 255, 0.18)';
          ctx.strokeStyle = '#38f2ff';
        } else {
          ctx.fillStyle = 'rgba(71, 85, 105, 0.20)';
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        }
        ctx.lineWidth = 1.6;
      } else {
        // Subtle glow for unscanned sectors, brighter on hover
        ctx.fillStyle = isHovered ? 'rgba(56, 242, 255, 0.22)' : 'rgba(30, 48, 96, 0.16)';
        ctx.strokeStyle = isHovered ? 'rgba(103, 232, 249, 0.95)' : 'rgba(56, 242, 255, 0.28)';
        ctx.lineWidth = isHovered ? 2.2 : 1;
      }

      ctx.fill();
      ctx.stroke();

      // Sector ID label
      const midRad = degToRad((s.startDeg + s.endDeg) * 0.5);
      const midR = (rIn + rOut) * 0.5;
      const lx = cx + Math.cos(midRad) * midR;
      const ly = cy + Math.sin(midRad) * midR;
      ctx.font = '600 9.5px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = s.scanned
        ? s.hasPlanetNine
          ? '#bbf7d0'
          : '#e2e8f0'
        : isHovered
          ? '#ffffff'
          : 'rgba(148, 197, 255, 0.55)';
      ctx.fillText(s.scanned ? (s.hasPlanetNine ? 'P9!' : `${Math.round(s.signalStrength * 100)}%`) : s.id, lx, ly);
    }
    ctx.restore();
  }

  private drawDiscoveredPlanetNine(ctx: CanvasRenderingContext2D): void {
    const p9 = this.engine.rubin.planetNineAu;
    const pos = this.auToScreen(p9.x, p9.y);

    ctx.save();
    // Celebration pulse rings
    for (let i = 0; i < 2; i++) {
      const r = 24 + ((this.engine.time * 28 + i * 24) % 48);
      const alpha = (1 - (r - 24) / 48) * 0.8;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(123, 241, 168, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    const sz = 52;
    if (this.planetReady) {
      ctx.drawImage(this.planetImage, pos.x - sz * 0.5, pos.y - sz * 0.5, sz, sz);
    } else {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#38f2ff';
      ctx.fill();
    }

    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7bf1a8';
    ctx.fillText('PLANET NINE CONFIRMED!', pos.x, pos.y - 32);
    ctx.restore();
  }

  private drawRadarBlips(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const b of this.engine.blips) {
      if (b.resolved) continue;
      const pos = this.auToScreen(b.xAu, b.yAu);
      const fade = Math.min(1, b.age * 2.5, (b.maxAge - b.age) * 1.2);

      ctx.save();
      ctx.globalAlpha = Math.max(0.15, fade);

      if (b.kind === 'etno') {
        // Real ETNO anomaly: steady cyan-white core + expanding sonar ring
        const ringR = 8 + ((b.pulsePhase * 3.5) % 16);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 242, 255, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#38f2ff';
        ctx.shadowColor = '#38f2ff';
        ctx.shadowBlur = 12;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      } else if (b.kind === 'asteroid') {
        // Background asteroid: warm amber streak
        const tailX = pos.x - b.vxAu * 0.35;
        const tailY = pos.y - b.vyAu * 0.35;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(pos.x, pos.y);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
      } else {
        // Sensor static: jittering magenta-violet cross/glitch
        const jx = Math.sin(this.engine.time * 38 + b.pulsePhase) * 2.2;
        const jy = Math.cos(this.engine.time * 43 + b.pulsePhase) * 2.2;
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(pos.x - 6 + jx, pos.y - 6 + jy);
        ctx.lineTo(pos.x + 6 + jx, pos.y + 6 + jy);
        ctx.moveTo(pos.x + 6 + jx, pos.y - 6 + jy);
        ctx.lineTo(pos.x - 6 + jx, pos.y + 6 + jy);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  private drawGuidedBeacon(ctx: CanvasRenderingContext2D): void {
    let targetPos: { x: number; y: number } | null = null;
    let label = '';

    if (this.engine.mission === 1) {
      const etnoBlip = this.engine.blips.find((b) => !b.resolved && b.kind === 'etno');
      const noiseBlip = this.engine.blips.find((b) => !b.resolved && b.kind !== 'etno');
      const mapped = this.engine.etnos.filter((e) => e.mapped).length;
      if (mapped < 4 && etnoBlip) {
        targetPos = this.auToScreen(etnoBlip.xAu, etnoBlip.yAu);
        label = 'MAP ETNO';
      } else if (this.engine.filteredNoiseCount < 2 && noiseBlip) {
        targetPos = this.auToScreen(noiseBlip.xAu, noiseBlip.yAu);
        label = 'FILTER NOISE';
      }
    } else if (this.engine.mission === 2 && this.engine.gravityWell.alignmentScore < 85) {
      const rad = degToRad(IDEAL_P9_ANGLE_DEG);
      targetPos = this.auToScreen(Math.cos(rad) * IDEAL_P9_DIST_AU, Math.sin(rad) * IDEAL_P9_DIST_AU);
      label = 'DRAG P9 HERE (~215°)';
    } else if (this.engine.mission === 3) {
      const nextCone = this.engine.skyBias.cones.find((c) => !c.audited);
      if (nextCone) {
        const rad = degToRad(nextCone.centerDeg);
        targetPos = this.auToScreen(Math.cos(rad) * (nextCone.maxAu * 0.55), Math.sin(rad) * (nextCone.maxAu * 0.55));
        label = 'INSPECT CONE';
      }
    }

    if (!targetPos) return;
    const pulse = 14 + Math.sin(this.engine.time * 5.5) * 4;
    ctx.save();
    ctx.beginPath();
    ctx.arc(targetPos.x, targetPos.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(123, 241, 168, 0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 10.5px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const textW = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(11, 14, 30, 0.88)';
    ctx.fillRect(targetPos.x - textW * 0.5, targetPos.y - pulse - 22, textW, 18);
    ctx.strokeStyle = 'rgba(123, 241, 168, 0.75)';
    ctx.lineWidth = 1;
    ctx.strokeRect(targetPos.x - textW * 0.5, targetPos.y - pulse - 22, textW, 18);
    ctx.fillStyle = '#7bf1a8';
    ctx.fillText(label, targetPos.x, targetPos.y - pulse - 10);
    ctx.restore();
  }

  private drawFloatingTags(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    for (const tag of this.engine.floatingTags) {
      const pos = this.auToScreen(tag.xAu, tag.yAu);
      const alpha = Math.max(0, 1 - tag.age / tag.maxAge);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(11, 14, 30, 0.85)';
      const w = ctx.measureText(tag.text).width + 14;
      ctx.fillRect(pos.x - w * 0.5, pos.y - 11, w, 20);
      ctx.fillStyle = tag.color;
      ctx.fillText(tag.text, pos.x, pos.y + 3);
    }
    ctx.restore();
  }
}
