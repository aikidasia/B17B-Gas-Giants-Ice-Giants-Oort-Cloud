import { SpecimenData, SpecimenProgress } from '../types';

export interface MicroscopeState {
  panX: number; // [-1, 1] normalized offset
  panY: number;
  zoom: number; // 1.0 or 1.45
  polarizedXPL: boolean;
  dragging: boolean;
  dragStartX: number;
  dragStartY: number;
  dragMoved: boolean;
  lastPanX: number;
  lastPanY: number;
  pointerX: number;
  pointerY: number;
  pointerInLens: boolean;
  ripples: { nx: number; ny: number; age: number }[];
  lastTaggedNote: string;
}

export function createMicroscopeState(): MicroscopeState {
  return {
    panX: 0,
    panY: 0,
    zoom: 1.0,
    polarizedXPL: true,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    lastPanX: 0,
    lastPanY: 0,
    pointerX: 0,
    pointerY: 0,
    pointerInLens: false,
    ripples: [],
    lastTaggedNote: '',
  };
}

function getLensGeometry(w: number, h: number) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const radius = Math.max(42, Math.min(w, h) * 0.43);
  return { cx, cy, radius };
}

function normalizedToCanvas(
  nx: number,
  ny: number,
  w: number,
  h: number,
  state: MicroscopeState
) {
  const { cx, cy, radius } = getLensGeometry(w, h);
  const imgSize = radius * 2.35 * state.zoom;
  const maxPan = Math.max(0, (imgSize - radius * 2) * 0.5);
  const ox = cx - imgSize * 0.5 - state.panX * maxPan;
  const oy = cy - imgSize * 0.5 - state.panY * maxPan;
  return {
    x: ox + nx * imgSize,
    y: oy + ny * imgSize,
    imgSize,
  };
}

export function updateMicroscope(state: MicroscopeState, dt: number): void {
  for (let i = state.ripples.length - 1; i >= 0; i--) {
    state.ripples[i].age += dt;
    if (state.ripples[i].age > 0.9) {
      state.ripples.splice(i, 1);
    }
  }
}

export function handleMicroscopePointerDown(
  state: MicroscopeState,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const { cx, cy, radius } = getLensGeometry(w, h);
  const dist = Math.hypot(x - cx, y - cy);
  if (dist > radius) return;
  state.dragging = true;
  state.dragMoved = false;
  state.dragStartX = x;
  state.dragStartY = y;
  state.lastPanX = state.panX;
  state.lastPanY = state.panY;
  state.pointerX = x;
  state.pointerY = y;
  state.pointerInLens = true;
}

export function handleMicroscopePointerMove(
  state: MicroscopeState,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const { cx, cy, radius } = getLensGeometry(w, h);
  state.pointerX = x;
  state.pointerY = y;
  state.pointerInLens = Math.hypot(x - cx, y - cy) <= radius;

  if (!state.dragging) return;
  const dx = x - state.dragStartX;
  const dy = y - state.dragStartY;
  if (Math.hypot(dx, dy) > 6) {
    state.dragMoved = true;
  }
  const imgSize = radius * 2.35 * state.zoom;
  const maxPan = Math.max(1, (imgSize - radius * 2) * 0.5);
  state.panX = Math.max(-1, Math.min(1, state.lastPanX - dx / maxPan));
  state.panY = Math.max(-1, Math.min(1, state.lastPanY - dy / maxPan));
}

export function handleMicroscopePointerUp(
  state: MicroscopeState,
  x: number,
  y: number,
  w: number,
  h: number,
  specimen: SpecimenData,
  progress: SpecimenProgress,
  onTagTarget: (targetId: string) => void
): void {
  const wasDragging = state.dragging;
  const moved = state.dragMoved;
  state.dragging = false;
  if (!wasDragging || moved) return;

  const { cx, cy, radius } = getLensGeometry(w, h);
  if (Math.hypot(x - cx, y - cy) > radius) return;

  for (const target of specimen.microscopeTargets) {
    const pos = normalizedToCanvas(target.nx, target.ny, w, h, state);
    const hitR = Math.max(28, target.radius * pos.imgSize * 0.8);
    if (Math.hypot(x - pos.x, y - pos.y) <= hitR) {
      if (!progress.taggedTargetIds.includes(target.id)) {
        state.ripples.push({ nx: target.nx, ny: target.ny, age: 0 });
        state.lastTaggedNote = `${target.label}: ${target.note}`;
        onTagTarget(target.id);
      } else {
        state.lastTaggedNote = `${target.label}: ${target.note}`;
      }
      return;
    }
  }
}

export function renderMicroscope(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  specimen: SpecimenData,
  progress: SpecimenProgress,
  state: MicroscopeState,
  thinImg: HTMLImageElement | undefined
): void {
  const { cx, cy, radius } = getLensGeometry(w, h);

  // Subtle ambient lab stage vignette
  const bgGrad = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, Math.max(w, h) * 0.72);
  bgGrad.addColorStop(0, 'rgba(30, 38, 46, 0.35)');
  bgGrad.addColorStop(1, 'rgba(10, 14, 18, 0.85)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Outer brass microscope bezel
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 12, 0, Math.PI * 2);
  const bezelGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  bezelGrad.addColorStop(0, '#e5c382');
  bezelGrad.addColorStop(0.45, '#8a662f');
  bezelGrad.addColorStop(0.75, '#4c381b');
  bezelGrad.addColorStop(1, '#c89b54');
  ctx.fillStyle = bezelGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
  ctx.fillStyle = '#11161c';
  ctx.fill();
  ctx.restore();

  // Clipped ocular interior
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const imgSize = radius * 2.35 * state.zoom;
  const maxPan = Math.max(0, (imgSize - radius * 2) * 0.5);
  const ox = cx - imgSize * 0.5 - state.panX * maxPan;
  const oy = cy - imgSize * 0.5 - state.panY * maxPan;

  if (thinImg && thinImg.complete && thinImg.naturalWidth > 0) {
    ctx.save();
    if (!state.polarizedXPL) {
      // Plain Polarized Light (PPL): muted earthy mineral tone
      ctx.filter = 'saturate(0.32) sepia(0.28) brightness(1.04) contrast(0.92)';
    } else {
      // Cross-Polarized Light (XPL): vivid crystal birefringence
      ctx.filter = 'saturate(1.18) contrast(1.08)';
    }
    ctx.drawImage(thinImg, ox, oy, imgSize, imgSize);
    ctx.restore();
  } else {
    ctx.fillStyle = '#1e262e';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  // Draw discovery targets
  for (const target of specimen.microscopeTargets) {
    const tx = ox + target.nx * imgSize;
    const ty = oy + target.ny * imgSize;
    const tagged = progress.taggedTargetIds.includes(target.id);
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.2 + target.nx * 10);

    ctx.save();
    if (tagged) {
      ctx.strokeStyle = '#4ec47d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tx, ty, 20, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(20, 42, 30, 0.88)';
      ctx.font = '700 11px SpaceMono, monospace';
      const tw = ctx.measureText(target.label).width;
      const lx = Math.max(cx - radius + 14, Math.min(cx + radius - tw - 22, tx - tw * 0.5 - 6));
      const ly = ty + 26;
      ctx.fillRect(lx, ly - 12, tw + 12, 18);
      ctx.strokeStyle = '#4ec47d';
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, ly - 12, tw + 12, 18);
      ctx.fillStyle = '#c8ffe0';
      ctx.fillText(target.label, lx + 6, ly + 1);
    } else {
      // High-contrast pulsing scientific scan ring (dark halo + luminous cyan-gold ring)
      const r = 22 + pulse * 5;
      ctx.strokeStyle = 'rgba(8, 12, 16, 0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(110, 245, 238, ${0.75 + pulse * 0.25})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#0c1319';
      ctx.beginPath();
      ctx.arc(tx, ty, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7ef9ff';
      ctx.beginPath();
      ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Discovery ripples
  for (const rip of state.ripples) {
    const rx = ox + rip.nx * imgSize;
    const ry = oy + rip.ny * imgSize;
    ctx.save();
    ctx.strokeStyle = `rgba(78, 196, 125, ${Math.max(0, 1 - rip.age / 0.9)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rx, ry, 18 + rip.age * 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Ocular crosshair & subtle optical vignette
  const lensVig = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius);
  lensVig.addColorStop(0, 'rgba(0,0,0,0)');
  lensVig.addColorStop(1, 'rgba(0,0,0,0.58)');
  ctx.fillStyle = lensVig;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx, cy + radius);
  ctx.stroke();

  // Pointer reticle inside lens
  if (state.pointerInLens && !state.dragging) {
    ctx.strokeStyle = 'rgba(62, 196, 184, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(state.pointerX, state.pointerY, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();

  // HUD Corner Readouts on Stage
  ctx.save();
  ctx.font = '700 12px SpaceMono, monospace';
  const modeLabel = state.polarizedXPL ? 'XPL (CROSS-POLARIZED)' : 'PPL (PLAIN LIGHT)';
  ctx.fillStyle = 'rgba(18, 24, 30, 0.84)';
  ctx.fillRect(12, 12, 196, 26);
  ctx.strokeStyle = 'rgba(200, 155, 84, 0.5)';
  ctx.strokeRect(12, 12, 196, 26);
  ctx.fillStyle = state.polarizedXPL ? '#3ec4b8' : '#e5c382';
  ctx.fillText(modeLabel, 20, 29);

  // Target counter top-right
  const found = progress.taggedTargetIds.length;
  const total = specimen.microscopeTargets.length;
  const countText = `INCLUSIONS: ${found}/${total}`;
  const cw = ctx.measureText(countText).width + 20;
  ctx.fillStyle = 'rgba(18, 24, 30, 0.84)';
  ctx.fillRect(w - cw - 12, 12, cw, 26);
  ctx.strokeStyle = found >= total ? '#4ec47d' : 'rgba(200, 155, 84, 0.5)';
  ctx.strokeRect(w - cw - 12, 12, cw, 26);
  ctx.fillStyle = found >= total ? '#4ec47d' : '#f0b34b';
  ctx.fillText(countText, w - cw - 2, 29);

  // Scale bar bottom-right
  ctx.fillStyle = 'rgba(18, 24, 30, 0.8)';
  ctx.fillRect(w - 110, h - 34, 98, 22);
  ctx.fillStyle = '#f2ede3';
  ctx.fillRect(w - 102, h - 19, 44, 2);
  ctx.font = '400 11px SpaceMono, monospace';
  ctx.fillText(state.zoom > 1.2 ? '250 μm' : '500 μm', w - 53, h - 16);

  // Last tagged micro-note banner bottom-left
  if (state.lastTaggedNote) {
    ctx.font = '400 12px Spectral, Georgia, serif';
    const maxW = Math.max(180, w - 135);
    let note = state.lastTaggedNote;
    if (ctx.measureText(note).width > maxW - 16) {
      while (note.length > 10 && ctx.measureText(note + '…').width > maxW - 16) {
        note = note.slice(0, -1);
      }
      note += '…';
    }
    const nw = Math.min(maxW, ctx.measureText(note).width + 18);
    ctx.fillStyle = 'rgba(18, 24, 30, 0.88)';
    ctx.fillRect(12, h - 38, nw, 26);
    ctx.strokeStyle = 'rgba(78, 196, 125, 0.6)';
    ctx.strokeRect(12, h - 38, nw, 26);
    ctx.fillStyle = '#d7f7e4';
    ctx.fillText(note, 20, h - 21);
  }
  ctx.restore();
}
