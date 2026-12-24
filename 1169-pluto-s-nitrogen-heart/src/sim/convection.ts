import { ConvectionCell, ConvectionState, MountainBlock } from '../types';

export interface ConvectionCallbacks {
  onUnlockLog: (logId: string) => void;
  onMountainFirstDrag: () => void;
  onGlacialFreeze: (reason: string) => void;
}

export interface ViewportRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function makeHexPolygon(cx: number, cy: number, r: number, sides: number, seed: number): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + seed * 0.45;
    const jitter = 0.88 + 0.2 * Math.sin(seed * 3.1 + i * 2.3);
    pts.push({
      x: cx + Math.cos(a) * r * jitter,
      y: cy + Math.sin(a) * r * jitter,
    });
  }
  return pts;
}

export function createInitialConvectionState(): ConvectionState {
  const cellSpecs: Array<[number, number, number, number]> = [
    [-0.28, -0.30, 0.27, 6],
    [0.14, -0.34, 0.25, 6],
    [-0.44, 0.04, 0.26, 6],
    [-0.04, -0.02, 0.28, 7],
    [0.34, -0.02, 0.24, 6],
    [-0.18, 0.34, 0.26, 6],
    [0.16, 0.32, 0.24, 6],
  ];

  const cells: ConvectionCell[] = cellSpecs.map(([cx, cy, radius, sides], idx) => ({
    id: idx,
    cx,
    cy,
    radius,
    vertices: makeHexPolygon(cx, cy, radius, sides, idx + 1.2),
    stability: 18 + (idx % 3) * 6,
    stabilized: false,
    phase: idx * 0.9,
    tempK: 37.2,
  }));

  const mountains: MountainBlock[] = [
    { id: 0, name: 'Al-Idrisi Montes', x: -0.52, y: -0.20, vx: 0, vy: 0, scale: 0.92, rot: -0.25, dragging: false },
    { id: 1, name: 'Norgay Montes', x: -0.46, y: 0.32, vx: 0, vy: 0, scale: 1.0, rot: 0.18, dragging: false },
    { id: 2, name: 'Hillary Montes', x: -0.56, y: 0.06, vx: 0, vy: 0, scale: 0.82, rot: 0.45, dragging: false },
    { id: 3, name: 'Tenzing Montes', x: -0.26, y: 0.56, vx: 0, vy: 0, scale: 0.88, rot: -0.38, dragging: false },
  ];

  return {
    heatFlux: 56,
    iceDepth: 58,
    sublimation: 46,
    health: 72,
    freezeProgress: 0,
    rayleighNumber: 1450,
    stabilizedCount: 0,
    selectedCellId: 3,
    mountainInspected: false,
    cells,
    mountains,
  };
}

// Heart-shaped Sputnik Planitia basin boundary in normalized coords [-1, 1]
function traceHeartPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy + scale * 0.82);
  ctx.bezierCurveTo(
    cx - scale * 0.98, cy + scale * 0.38,
    cx - scale * 1.02, cy - scale * 0.52,
    cx - scale * 0.42, cy - scale * 0.72
  );
  ctx.bezierCurveTo(
    cx - scale * 0.12, cy - scale * 0.82,
    cx + scale * 0.02, cy - scale * 0.56,
    cx + scale * 0.06, cy - scale * 0.46
  );
  ctx.bezierCurveTo(
    cx + scale * 0.20, cy - scale * 0.78,
    cx + scale * 0.84, cy - scale * 0.70,
    cx + scale * 0.78, cy - scale * 0.10
  );
  ctx.bezierCurveTo(
    cx + scale * 0.74, cy + scale * 0.36,
    cx + scale * 0.34, cy + scale * 0.66,
    cx, cy + scale * 0.82
  );
  ctx.closePath();
}

export function stepConvection(
  state: ConvectionState,
  dt: number,
  time: number,
  cb: ConvectionCallbacks,
  isPlaying: boolean
): void {
  // Ideal parameter windows for active nitrogen-ice convection
  const heatScore = 1 - Math.min(1, Math.abs(state.heatFlux - 64) / 36);
  const depthScore = 1 - Math.min(1, Math.abs(state.iceDepth - 62) / 38);
  const subScore = 1 - Math.min(1, Math.abs(state.sublimation - 46) / 36);

  // Critical low-heat or extreme-imbalance penalty
  const lowHeatPenalty = state.heatFlux < 20 ? (20 - state.heatFlux) * 2.4 : 0;
  const shallowIcePenalty = state.iceDepth < 16 ? (16 - state.iceDepth) * 2.0 : 0;
  const subPenalty = state.sublimation > 86 ? (state.sublimation - 86) * 2.2 : 0;

  const rawHealth = Math.max(
    0,
    Math.min(100, (heatScore * 0.44 + depthScore * 0.32 + subScore * 0.24) * 108 - lowHeatPenalty - shallowIcePenalty - subPenalty)
  );
  state.health += (rawHealth - state.health) * Math.min(1, dt * 3.5);

  // Rayleigh number estimate (critical Ra ~ 1100 for solid N2 convection)
  const targetRa = Math.round(
    Math.max(120, (state.heatFlux * 22 + state.iceDepth * 16) * (1 - Math.abs(state.sublimation - 48) / 140))
  );
  state.rayleighNumber += (targetRa - state.rayleighNumber) * Math.min(1, dt * 4);

  if (!isPlaying) {
    // Gentle idle animation on title screen
    for (const c of state.cells) {
      c.phase += dt * 0.85;
    }
    return;
  }

  // Freeze accumulation if heat is too low or health critically poor
  const freezing = state.heatFlux < 18 || state.health < 26;
  if (freezing) {
    const rate = state.heatFlux < 12 ? 15.5 : 10.5;
    state.freezeProgress = Math.min(100, state.freezeProgress + rate * dt);
    if (state.freezeProgress >= 100) {
      const reason =
        state.heatFlux < 18
          ? 'Internal Heat Flux dropped too low! Without radioactive warmth from Pluto’s rocky core, solid nitrogen stopped rising and froze solid.'
          : state.iceDepth < 20
          ? 'The nitrogen ice layer became too thin and rigid to sustain convective plumes, locking Sputnik Planitia into a stagnant freeze.'
          : 'Extreme sublimation imbalance cooled the surface too rapidly, shutting down nitrogen glacier overturn.';
      cb.onGlacialFreeze(reason);
      return;
    }
  } else {
    state.freezeProgress = Math.max(0, state.freezeProgress - 14 * dt);
  }

  // Update each convection cell
  let stabilizedCount = 0;
  const flowSpeed = (0.35 + (state.health / 100) * 1.45) * (1 - state.freezeProgress / 115);

  for (const cell of state.cells) {
    cell.phase += dt * flowSpeed;
    cell.tempK = 35.5 + (state.heatFlux / 100) * 4.8 - (state.freezeProgress / 100) * 3.2;

    if (state.health >= 66 && state.freezeProgress < 15) {
      // Stabilize active cell slightly faster if selected, otherwise gradually across all cells
      const gain = cell.id === state.selectedCellId ? 15.5 : 9.2;
      cell.stability = Math.min(100, cell.stability + gain * dt);
      if (cell.stability >= 100 && !cell.stabilized) {
        cell.stabilized = true;
      }
    } else if (state.health < 35) {
      cell.stability = Math.max(0, cell.stability - 8.5 * dt);
      if (cell.stability < 40) {
        cell.stabilized = false;
      }
    }
    if (cell.stabilized) stabilizedCount++;
  }

  const prevCount = state.stabilizedCount;
  state.stabilizedCount = stabilizedCount;

  if (stabilizedCount >= 1 && prevCount < 1) {
    cb.onUnlockLog('log_heart_convection');
  }
  if (stabilizedCount >= 3 && prevCount < 3) {
    cb.onUnlockLog('log_no_craters');
  }
  if (stabilizedCount >= state.cells.length && prevCount < state.cells.length) {
    cb.onUnlockLog('log_sublimation_breath');
  }

  // Gently raft floating water-ice mountains along cell margins when not dragged
  for (const m of state.mountains) {
    if (m.dragging) continue;
    const drift = 0.008 * flowSpeed;
    m.x += Math.cos(time * 0.45 + m.id * 1.7) * drift * dt;
    m.y += Math.sin(time * 0.38 + m.id * 2.1) * drift * dt;
    // Keep mountains near the western/southern icy margin of the heart
    const dist = Math.hypot(m.x, m.y);
    if (dist > 0.74) {
      m.x *= 0.74 / dist;
      m.y *= 0.74 / dist;
    }
  }
}

export function getConvectionGeometry(vp: ViewportRect): { cx: number; cy: number; planetR: number; heartScale: number } {
  const cx = vp.x + vp.w * 0.5;
  const cy = vp.y + vp.h * 0.46;
  const planetR = Math.min(vp.w, vp.h) * 0.40;
  const heartScale = planetR * 0.72;
  return { cx, cy, planetR, heartScale };
}

export function renderConvectionScene(
  ctx: CanvasRenderingContext2D,
  vp: ViewportRect,
  state: ConvectionState,
  time: number,
  images: { pluto?: HTMLImageElement; mountain?: HTMLImageElement },
  isTitle: boolean
): void {
  const { cx, cy, planetR, heartScale } = getConvectionGeometry(vp);

  // 1. Pale-blue atmospheric rim halo (#7CC6FE / #A8DCFF)
  const rimGrad = ctx.createRadialGradient(cx, cy, planetR * 0.88, cx, cy, planetR * 1.24);
  rimGrad.addColorStop(0, 'rgba(124, 198, 254, 0.48)');
  rimGrad.addColorStop(0.45, 'rgba(168, 220, 255, 0.20)');
  rimGrad.addColorStop(1, 'rgba(7, 11, 20, 0)');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, planetR * 1.24, 0, Math.PI * 2);
  ctx.fill();

  // 2. Pluto's rust-tholin planetary body
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, planetR, 0, Math.PI * 2);
  ctx.clip();

  if (images.pluto && images.pluto.complete && images.pluto.naturalWidth > 0) {
    // Draw raster Pluto globe slightly enlarged so its rim aligns tightly
    const drawSize = planetR * 2.18;
    ctx.drawImage(images.pluto, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
    // Warm rust-tholin tint glaze around outer terrain for strong figure-ground contrast with the active heart
    const glaze = ctx.createRadialGradient(cx, cy, planetR * 0.45, cx, cy, planetR);
    glaze.addColorStop(0, 'rgba(140, 59, 43, 0.14)');
    glaze.addColorStop(1, 'rgba(54, 19, 14, 0.52)');
    ctx.fillStyle = glaze;
    ctx.fillRect(cx - planetR, cy - planetR, planetR * 2, planetR * 2);
  } else {
    const baseGrad = ctx.createRadialGradient(cx - planetR * 0.25, cy - planetR * 0.25, planetR * 0.1, cx, cy, planetR);
    baseGrad.addColorStop(0, '#B85332');
    baseGrad.addColorStop(0.65, '#8C3B2B');
    baseGrad.addColorStop(1, '#3D1914');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(cx - planetR, cy - planetR, planetR * 2, planetR * 2);
  }

  // 3. Sputnik Planitia Ivory Heart Basin (#F4EFE6 / #FAF6EE)
  ctx.save();
  traceHeartPath(ctx, cx + planetR * 0.04, cy + planetR * 0.03, heartScale);
  const heartGrad = ctx.createRadialGradient(cx, cy, heartScale * 0.08, cx, cy, heartScale * 0.95);
  heartGrad.addColorStop(0, '#FAF6EE');
  heartGrad.addColorStop(0.7, '#F4EFE6');
  heartGrad.addColorStop(1, '#DFD4C3');
  ctx.fillStyle = heartGrad;
  ctx.fill();

  // Subtle rust-tholin rim around the basin
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(140, 59, 43, 0.55)';
  ctx.stroke();

  // Clip inside heart for convection cells & thermal streamlines
  ctx.clip();

  const hx = cx + planetR * 0.04;
  const hy = cy + planetR * 0.03;

  // 4. Polygonal Nitrogen-Ice Convection Cells
  for (const cell of state.cells) {
    const cellX = hx + cell.cx * heartScale;
    const cellY = hy + cell.cy * heartScale;
    const cellR = cell.radius * heartScale;

    ctx.beginPath();
    cell.vertices.forEach((v, i) => {
      const vx = hx + v.x * heartScale;
      const vy = hy + v.y * heartScale;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    });
    ctx.closePath();

    // Warm upwelling dome center vs sunken cool margin
    const pulse = 0.5 + 0.5 * Math.sin(cell.phase * 1.4);
    const cellGrad = ctx.createRadialGradient(cellX, cellY, cellR * 0.06, cellX, cellY, cellR * 1.05);
    if (cell.stabilized) {
      cellGrad.addColorStop(0, `rgba(255, 249, 232, ${0.95})`);
      cellGrad.addColorStop(0.55, `rgba(244, 234, 212, ${0.85})`);
      cellGrad.addColorStop(1, 'rgba(184, 152, 126, 0.58)');
    } else {
      cellGrad.addColorStop(0, `rgba(250, 246, 238, ${0.86 + pulse * 0.1})`);
      cellGrad.addColorStop(0.6, 'rgba(232, 224, 212, 0.72)');
      cellGrad.addColorStop(1, 'rgba(154, 139, 128, 0.55)');
    }
    ctx.fillStyle = cellGrad;
    ctx.fill();

    // Sunken polygon trough outline
    ctx.lineWidth = cell.id === state.selectedCellId && !isTitle ? 2.6 : 1.5;
    ctx.strokeStyle =
      cell.stabilized
        ? 'rgba(111, 200, 156, 0.85)'
        : cell.id === state.selectedCellId && !isTitle
        ? 'rgba(184, 83, 50, 0.88)'
        : 'rgba(140, 59, 43, 0.34)';
    ctx.stroke();

    // Upwelling thermal flow rings expanding from cell center to margin
    const ringCount = 2;
    for (let rIdx = 0; rIdx < ringCount; rIdx++) {
      const prog = ((cell.phase * 0.35 + rIdx / ringCount) % 1 + 1) % 1;
      const rr = prog * cellR * 0.78;
      const alpha = (1 - prog) * (0.22 + (state.health / 100) * 0.35) * (1 - state.freezeProgress / 110);
      if (alpha > 0.02) {
        ctx.beginPath();
        ctx.arc(cellX, cellY, rr, 0, Math.PI * 2);
        ctx.strokeStyle = cell.stabilized
          ? `rgba(74, 186, 140, ${alpha.toFixed(3)})`
          : `rgba(184, 83, 50, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // Center upwelling dot & stabilization ring
    if (!isTitle) {
      ctx.beginPath();
      ctx.arc(cellX, cellY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = cell.stabilized ? '#2FA877' : '#B85332';
      ctx.fill();

      if (cell.stability > 5 && !cell.stabilized) {
        ctx.beginPath();
        ctx.arc(cellX, cellY, 10, -Math.PI / 2, -Math.PI / 2 + (cell.stability / 100) * Math.PI * 2);
        ctx.strokeStyle = '#B85332';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }
  }

  // 5. Floating 3-km Water-Ice Mountain Blocks (draggable!)
  for (const m of state.mountains) {
    const mx = hx + m.x * heartScale;
    const my = hy + m.y * heartScale;
    const mSize = Math.max(36, heartScale * 0.26 * m.scale);

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(m.rot + Math.sin(time * 0.7 + m.id) * 0.03);

    // Subtle soft shadow on nitrogen ice
    ctx.fillStyle = 'rgba(20, 34, 58, 0.25)';
    ctx.beginPath();
    ctx.ellipse(3, 5, mSize * 0.42, mSize * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    if (images.mountain && images.mountain.complete && images.mountain.naturalWidth > 0) {
      ctx.drawImage(images.mountain, -mSize / 2, -mSize / 2, mSize, mSize);
    } else {
      ctx.fillStyle = '#D9ECFF';
      ctx.beginPath();
      ctx.moveTo(0, -mSize * 0.4);
      ctx.lineTo(mSize * 0.4, mSize * 0.3);
      ctx.lineTo(-mSize * 0.4, mSize * 0.3);
      ctx.closePath();
      ctx.fill();
    }

    if (m.dragging) {
      ctx.strokeStyle = '#7CC6FE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, mSize * 0.54, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Glacial Freeze crystalline frost overlay if freezeProgress > 0
  if (state.freezeProgress > 1) {
    const f = state.freezeProgress / 100;
    const frostGrad = ctx.createRadialGradient(hx, hy, heartScale * (0.9 - f * 0.8), hx, hy, heartScale * 1.15);
    frostGrad.addColorStop(0, `rgba(124, 198, 254, ${(f * 0.25).toFixed(3)})`);
    frostGrad.addColorStop(1, `rgba(168, 226, 255, ${(f * 0.85).toFixed(3)})`);
    ctx.fillStyle = frostGrad;
    ctx.fillRect(hx - heartScale * 1.2, hy - heartScale * 1.2, heartScale * 2.4, heartScale * 2.4);
  }

  ctx.restore(); // end heart clip

  // Subtle limb darkening & pale-blue inner atmospheric rim
  const limbGrad = ctx.createRadialGradient(cx, cy, planetR * 0.78, cx, cy, planetR);
  limbGrad.addColorStop(0, 'rgba(7, 11, 20, 0)');
  limbGrad.addColorStop(0.82, 'rgba(7, 11, 20, 0.28)');
  limbGrad.addColorStop(1, 'rgba(124, 198, 254, 0.65)');
  ctx.fillStyle = limbGrad;
  ctx.fillRect(cx - planetR, cy - planetR, planetR * 2, planetR * 2);

  ctx.restore(); // end planet clip

  // Crisp outer pale-blue rim stroke
  ctx.beginPath();
  ctx.arc(cx, cy, planetR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(168, 220, 255, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // In-world crisp label for Sputnik Planitia (only during gameplay, not title)
  if (!isTitle) {
    ctx.save();
    ctx.font = '700 12px "Space Mono", monospace';
    ctx.textAlign = 'center';
    const labelText = state.freezeProgress > 25 ? '⚠ GLACIAL FREEZE WARNING' : 'SPUTNIK PLANITIA • N₂ GLACIER BASIN';
    const tw = ctx.measureText(labelText).width;
    const ly = cy + planetR + 22;
    ctx.fillStyle = 'rgba(7, 11, 20, 0.78)';
    ctx.strokeStyle = state.freezeProgress > 25 ? '#8FE4FF' : 'rgba(124, 198, 254, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2 - 12, ly - 13, tw + 24, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = state.freezeProgress > 25 ? '#8FE4FF' : '#FAF6EE';
    ctx.fillText(labelText, cx, ly + 2);
    ctx.restore();
  }
}

export function handleConvectionPointerDown(
  px: number,
  py: number,
  vp: ViewportRect,
  state: ConvectionState,
  cb: ConvectionCallbacks
): boolean {
  const { cx, cy, planetR, heartScale } = getConvectionGeometry(vp);
  const hx = cx + planetR * 0.04;
  const hy = cy + planetR * 0.03;

  // Check water-ice mountains first (draggable)
  for (let i = state.mountains.length - 1; i >= 0; i--) {
    const m = state.mountains[i];
    const mx = hx + m.x * heartScale;
    const my = hy + m.y * heartScale;
    const hitR = Math.max(26, heartScale * 0.16);
    if (Math.hypot(px - mx, py - my) <= hitR) {
      m.dragging = true;
      if (!state.mountainInspected) {
        state.mountainInspected = true;
        cb.onUnlockLog('log_ice_mountains');
        cb.onMountainFirstDrag();
      }
      return true;
    }
  }

  // Otherwise select nearest convection cell inside heart
  let bestCell = -1;
  let bestDist = Infinity;
  for (const cell of state.cells) {
    const cellX = hx + cell.cx * heartScale;
    const cellY = hy + cell.cy * heartScale;
    const d = Math.hypot(px - cellX, py - cellY);
    if (d < cell.radius * heartScale * 0.95 && d < bestDist) {
      bestDist = d;
      bestCell = cell.id;
    }
  }
  if (bestCell >= 0) {
    state.selectedCellId = bestCell;
    return true;
  }
  return false;
}

export function handleConvectionPointerMove(
  px: number,
  py: number,
  vp: ViewportRect,
  state: ConvectionState
): void {
  const dragging = state.mountains.find((m) => m.dragging);
  if (!dragging) return;
  const { cx, cy, planetR, heartScale } = getConvectionGeometry(vp);
  const hx = cx + planetR * 0.04;
  const hy = cy + planetR * 0.03;

  let nx = (px - hx) / heartScale;
  let ny = (py - hy) / heartScale;
  const dist = Math.hypot(nx, ny);
  if (dist > 0.72) {
    nx *= 0.72 / dist;
    ny *= 0.72 / dist;
  }
  dragging.x = nx;
  dragging.y = ny;
}

export function handleConvectionPointerUp(state: ConvectionState): void {
  for (const m of state.mountains) {
    m.dragging = false;
  }
}
