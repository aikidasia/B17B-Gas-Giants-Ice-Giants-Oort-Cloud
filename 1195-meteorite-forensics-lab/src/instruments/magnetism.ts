import { SpecimenData, SpecimenProgress } from '../types';

export interface MagnetismState {
  magnetNormX: number; // 0.35 (touching specimen) to 0.82 (resting right)
  magnetNormY: number;
  dragging: boolean;
  autoTesting: boolean;
  autoTimer: number;
  needleMT: number;
  peakMT: number;
  holdTimer: number;
  clinked: boolean;
}

export function createMagnetismState(): MagnetismState {
  return {
    magnetNormX: 0.78,
    magnetNormY: 0.56,
    dragging: false,
    autoTesting: false,
    autoTimer: 0,
    needleMT: 0,
    peakMT: 0,
    holdTimer: 0,
    clinked: false,
  };
}

export function triggerAutoMagnetTest(state: MagnetismState): void {
  state.autoTesting = true;
  state.autoTimer = 0;
  state.clinked = false;
}

export function handleMagnetPointerDown(
  state: MagnetismState,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const mx = state.magnetNormX * w;
  const my = state.magnetNormY * h;
  if (Math.hypot(x - mx, y - my) <= 64) {
    state.dragging = true;
    state.autoTesting = false;
  }
}

export function handleMagnetPointerMove(
  state: MagnetismState,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  if (!state.dragging) return;
  state.magnetNormX = Math.max(0.36, Math.min(0.86, x / w));
  state.magnetNormY = Math.max(0.34, Math.min(0.78, y / h));
}

export function handleMagnetPointerUp(state: MagnetismState): void {
  state.dragging = false;
}

export function updateMagnetism(
  state: MagnetismState,
  dt: number,
  specimen: SpecimenData,
  progress: SpecimenProgress,
  onClink: () => void,
  onComplete: () => void
): void {
  if (state.autoTesting) {
    state.autoTimer += dt;
    // Smooth approach to rock, hold, then relax
    if (state.autoTimer < 0.75) {
      const t = state.autoTimer / 0.75;
      state.magnetNormX = 0.78 - 0.39 * (t * t * (3 - 2 * t));
      state.magnetNormY = 0.56;
    } else if (state.autoTimer < 1.5) {
      state.magnetNormX = 0.39;
    } else {
      state.autoTesting = false;
    }
  } else if (!state.dragging) {
    // Gentle spring return slightly right when released
    state.magnetNormX += (0.76 - state.magnetNormX) * Math.min(1, dt * 2.5);
    state.magnetNormY += (0.56 - state.magnetNormY) * Math.min(1, dt * 2.5);
  }

  // Compute proximity [0..1] to specimen centered at (0.28, 0.56)
  const dist = Math.hypot(state.magnetNormX - 0.28, (state.magnetNormY - 0.56) * 0.8);
  const proximity = Math.max(0, Math.min(1, 1 - (dist - 0.12) / 0.36));

  const targetMT = specimen.magnetismMT * proximity * proximity;
  state.needleMT += (targetMT - state.needleMT) * Math.min(1, dt * 10);

  if (proximity > 0.78) {
    if (!state.clinked) {
      state.clinked = true;
      onClink();
    }
    state.peakMT = Math.max(state.peakMT, specimen.magnetismMT);
    state.holdTimer += dt;
    if (state.holdTimer >= 0.45 && !progress.magnetismDone) {
      onComplete();
    }
  } else {
    state.clinked = false;
  }
}

export function renderMagnetism(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  specimen: SpecimenData,
  progress: SpecimenProgress,
  state: MagnetismState,
  specImg: HTMLImageElement | undefined
): void {
  // Subtle stage grid
  ctx.fillStyle = 'rgba(15, 21, 27, 0.45)';
  ctx.fillRect(0, 0, w, h);

  const rockX = w * 0.28;
  const rockY = h * 0.56;
  const magX = state.magnetNormX * w;
  const magY = state.magnetNormY * h;

  const dist = Math.hypot(state.magnetNormX - 0.28, (state.magnetNormY - 0.56) * 0.8);
  const proximity = Math.max(0, Math.min(1, 1 - (dist - 0.12) / 0.36));
  const pullJitter =
    specimen.magnetismMT > 50 && proximity > 0.65
      ? Math.sin(time * 42) * 2.2 * proximity
      : 0;

  // Draw Brass Specimen Cradle
  ctx.save();
  ctx.fillStyle = 'rgba(20, 26, 33, 0.85)';
  ctx.strokeStyle = 'rgba(200, 155, 84, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(rockX, rockY + 58, 72, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Specimen sprite (slight magnetic tug when iron-rich)
  const tugX = (specimen.magnetismMT / 100) * proximity * 10 + pullJitter;
  if (specImg && specImg.complete && specImg.naturalWidth > 0) {
    const size = Math.min(155, Math.min(w, h) * 0.38);
    ctx.drawImage(specImg, rockX - size * 0.5 + tugX, rockY - size * 0.5, size, size);
  }
  ctx.restore();

  // Magnetic field flux arcs when magnet is near
  if (proximity > 0.15) {
    const lineCount = specimen.magnetismMT > 60 ? 5 : specimen.magnetismMT > 15 ? 3 : 1;
    ctx.save();
    for (let i = 0; i < lineCount; i++) {
      const spread = (i - (lineCount - 1) * 0.5) * 24;
      const alpha = proximity * (0.25 + (specimen.magnetismMT / 100) * 0.65);
      ctx.strokeStyle = `rgba(62, 196, 184, ${alpha.toFixed(2)})`;
      ctx.lineWidth = specimen.magnetismMT > 60 ? 2.5 : 1.5;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -time * 40;
      ctx.beginPath();
      ctx.moveTo(magX - 36, magY);
      ctx.quadraticCurveTo((rockX + magX) * 0.5, rockY + spread * 1.4, rockX + 34, rockY + spread * 0.4);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Draw Draggable Neodymium Probe Magnet
  ctx.save();
  ctx.translate(magX, magY);
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(-38, -14, 78, 34);
  // South (blue/steel right)
  ctx.fillStyle = '#3b6ea5';
  ctx.fillRect(0, -16, 38, 32);
  // North (crimson left)
  ctx.fillStyle = '#c94a44';
  ctx.fillRect(-38, -16, 38, 32);
  // Brass collar
  ctx.fillStyle = '#c89b54';
  ctx.fillRect(-4, -18, 8, 36);
  ctx.strokeStyle = '#f2ede3';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-38, -16, 76, 32);

  ctx.fillStyle = '#fff';
  ctx.font = '700 13px SpaceMono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('N', -20, 5);
  ctx.fillText('S', 20, 5);

  if (!state.dragging && !progress.magnetismDone) {
    ctx.fillStyle = '#f0b34b';
    ctx.font = '700 11px SpaceMono, monospace';
    ctx.fillText('◄ DRAG TO ROCK', 0, -26);
  }
  ctx.restore();

  // Top-Center Analog Brass Gaussmeter Dial
  const dialX = w * 0.56;
  const dialY = Math.max(76, h * 0.24);
  const dialR = Math.min(72, Math.max(52, h * 0.18));

  ctx.save();
  ctx.beginPath();
  ctx.arc(dialX, dialY, dialR + 8, Math.PI, 0);
  ctx.lineTo(dialX + dialR + 8, dialY + 26);
  ctx.lineTo(dialX - dialR - 8, dialY + 26);
  ctx.closePath();
  ctx.fillStyle = '#1c232b';
  ctx.fill();
  ctx.strokeStyle = '#c89b54';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Color scale arcs
  const drawArc = (startFrac: number, endFrac: number, color: string) => {
    ctx.beginPath();
    ctx.arc(dialX, dialY, dialR - 8, Math.PI + startFrac * Math.PI, Math.PI + endFrac * Math.PI);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.stroke();
  };
  drawArc(0, 0.15, '#64748b');
  drawArc(0.15, 0.45, '#f0b34b');
  drawArc(0.45, 1.0, '#d95d54');

  // Needle
  const frac = Math.max(0, Math.min(1, state.needleMT / 100));
  const angle = Math.PI + frac * Math.PI;
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(dialX, dialY);
  ctx.lineTo(dialX + Math.cos(angle) * (dialR - 14), dialY + Math.sin(angle) * (dialR - 14));
  ctx.stroke();

  ctx.fillStyle = '#c89b54';
  ctx.beginPath();
  ctx.arc(dialX, dialY, 6, 0, Math.PI * 2);
  ctx.fill();

  // Digital Readout inside meter base
  ctx.fillStyle = '#3ec4b8';
  ctx.font = '700 13px SpaceMono, monospace';
  ctx.textAlign = 'center';
  const shownMT = progress.magnetismDone ? specimen.magnetismMT : state.needleMT;
  ctx.fillText(`${shownMT.toFixed(1)} mT`, dialX, dialY + 19);

  if (progress.magnetismDone) {
    ctx.fillStyle = '#4ec47d';
    ctx.font = '700 12px SpaceMono, monospace';
    ctx.fillText(`LOGGED: ${specimen.magnetismCategory.toUpperCase()}`, dialX, dialY + 42);
  }
  ctx.restore();
}
