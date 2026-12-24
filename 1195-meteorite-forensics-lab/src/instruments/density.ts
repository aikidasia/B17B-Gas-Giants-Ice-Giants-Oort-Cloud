import { SpecimenData, SpecimenProgress } from '../types';

export type DensityPhase = 'idle' | 'weighed' | 'submerged';

export interface DensityState {
  phase: DensityPhase;
  animProgress: number; // 0..1 transition for current phase
  waterLevelMl: number; // animates 100 -> 100 + volumeCm3
  bubbles: { x: number; y: number; r: number; speed: number }[];
}

export function createDensityState(alreadyDone: boolean, specimen: SpecimenData): DensityState {
  return {
    phase: alreadyDone ? 'submerged' : 'idle',
    animProgress: alreadyDone ? 1 : 0,
    waterLevelMl: alreadyDone ? 100 + specimen.volumeCm3 : 100,
    bubbles: [],
  };
}

export function triggerWeigh(state: DensityState): boolean {
  if (state.phase === 'idle') {
    state.phase = 'weighed';
    state.animProgress = 0;
    return true;
  }
  return false;
}

export function triggerSubmerge(state: DensityState): boolean {
  if (state.phase === 'weighed') {
    state.phase = 'submerged';
    state.animProgress = 0;
    state.bubbles = Array.from({ length: 10 }, () => ({
      x: (Math.random() - 0.5) * 44,
      y: 0,
      r: 2 + Math.random() * 3.5,
      speed: 28 + Math.random() * 35,
    }));
    return true;
  }
  return false;
}

export function updateDensity(
  state: DensityState,
  dt: number,
  specimen: SpecimenData,
  progress: SpecimenProgress,
  onComplete: () => void
): void {
  if (state.phase !== 'idle' && state.animProgress < 1) {
    state.animProgress = Math.min(1, state.animProgress + dt * 1.9);
  }
  const targetWater = state.phase === 'submerged' ? 100 + specimen.volumeCm3 : 100;
  state.waterLevelMl += (targetWater - state.waterLevelMl) * Math.min(1, dt * 5);

  for (const b of state.bubbles) {
    b.y -= b.speed * dt;
  }
  state.bubbles = state.bubbles.filter((b) => b.y > -120);

  if (state.phase === 'submerged' && state.animProgress >= 0.85 && !progress.densityDone) {
    onComplete();
  }
}

export function handleDensityClick(
  state: DensityState,
  x: number,
  w: number,
  onWeigh: () => void,
  onSubmerge: () => void
): void {
  if (x < w * 0.5) {
    if (state.phase === 'idle') onWeigh();
  } else {
    if (state.phase === 'weighed') onSubmerge();
  }
}

export function renderDensity(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  specimen: SpecimenData,
  progress: SpecimenProgress,
  state: DensityState,
  specImg: HTMLImageElement | undefined
): void {
  ctx.fillStyle = 'rgba(15, 21, 27, 0.45)';
  ctx.fillRect(0, 0, w, h);

  const scaleX = w * 0.28;
  const scaleBaseY = h * 0.72;
  const cylX = w * 0.72;
  const cylBottomY = h * 0.76;
  const cylH = Math.min(200, h * 0.5);
  const cylW = 86;

  // 1. Left: Brass & Slate Digital Precision Scale
  ctx.save();
  // Base body
  ctx.fillStyle = '#222b35';
  ctx.strokeStyle = '#c89b54';
  ctx.lineWidth = 2;
  ctx.fillRect(scaleX - 78, scaleBaseY - 12, 156, 46);
  ctx.strokeRect(scaleX - 78, scaleBaseY - 12, 156, 46);

  // Digital LCD
  ctx.fillStyle = '#0e1918';
  ctx.fillRect(scaleX - 58, scaleBaseY - 2, 116, 26);
  ctx.strokeStyle = '#3ec4b8';
  ctx.lineWidth = 1;
  ctx.strokeRect(scaleX - 58, scaleBaseY - 2, 116, 26);

  const shownMass =
    state.phase === 'idle'
      ? 0
      : state.phase === 'weighed'
      ? specimen.massGrams * Math.min(1, state.animProgress * 1.3)
      : specimen.massGrams;

  ctx.fillStyle = '#3ec4b8';
  ctx.font = '700 15px SpaceMono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${shownMass.toFixed(1)} g`, scaleX, scaleBaseY + 16);

  // Weighing pan
  const panDrop = state.phase === 'weighed' ? 5 * Math.sin(Math.min(1, state.animProgress) * Math.PI * 0.5) : 0;
  ctx.fillStyle = '#9aa6b2';
  ctx.fillRect(scaleX - 62, scaleBaseY - 24 + panDrop, 124, 8);
  ctx.fillStyle = '#c89b54';
  ctx.fillRect(scaleX - 10, scaleBaseY - 16 + panDrop, 20, 8);

  // Label
  ctx.fillStyle = '#e5c382';
  ctx.font = '700 12px SpaceMono, monospace';
  ctx.fillText('1. MASS SCALE', scaleX, scaleBaseY + 54);
  ctx.restore();

  // 2. Right: Graduated Water Displacement Cylinder
  ctx.save();
  // Water fill
  const waterFrac = Math.min(0.88, (state.waterLevelMl / 160));
  const waterH = cylH * waterFrac;
  const waterTopY = cylBottomY - waterH;

  const waterGrad = ctx.createLinearGradient(cylX, waterTopY, cylX, cylBottomY);
  waterGrad.addColorStop(0, 'rgba(62, 196, 184, 0.58)');
  waterGrad.addColorStop(1, 'rgba(26, 108, 122, 0.72)');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(cylX - cylW * 0.5 + 3, waterTopY, cylW - 6, waterH);

  // Meniscus shimmer
  ctx.strokeStyle = '#9ef5ec';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cylX - cylW * 0.5 + 4, waterTopY + Math.sin(time * 3) * 1.2);
  ctx.lineTo(cylX + cylW * 0.5 - 4, waterTopY - Math.sin(time * 3) * 1.2);
  ctx.stroke();

  // Bubbles
  ctx.fillStyle = 'rgba(215, 252, 248, 0.75)';
  for (const b of state.bubbles) {
    ctx.beginPath();
    ctx.arc(cylX + b.x, cylBottomY - 22 + b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Specimen sprite position depending on phase
  if (specImg && specImg.complete && specImg.naturalWidth > 0) {
    const size = Math.min(84, Math.min(w, h) * 0.24);
    let sx = scaleX;
    let sy = scaleBaseY - 90;
    if (state.phase === 'idle') {
      sx = scaleX;
      sy = scaleBaseY - 105 + Math.sin(time * 2.5) * 3;
    } else if (state.phase === 'weighed') {
      const t = Math.min(1, state.animProgress);
      sx = scaleX;
      sy = scaleBaseY - 105 + t * (45);
    } else if (state.phase === 'submerged') {
      const t = Math.min(1, state.animProgress);
      sx = cylX;
      sy = cylBottomY - cylH - 18 + t * (cylH - 16);
    }
    ctx.drawImage(specImg, sx - size * 0.5, sy - size * 0.5, size, size);
  }

  // Cylinder glass walls & graduation ticks
  ctx.strokeStyle = 'rgba(220, 238, 248, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cylX - cylW * 0.5, cylBottomY - cylH);
  ctx.lineTo(cylX - cylW * 0.5, cylBottomY);
  ctx.lineTo(cylX + cylW * 0.5, cylBottomY);
  ctx.lineTo(cylX + cylW * 0.5, cylBottomY - cylH);
  ctx.stroke();

  // Base foot
  ctx.fillStyle = '#334150';
  ctx.fillRect(cylX - cylW * 0.65, cylBottomY, cylW * 1.3, 8);

  // Tick marks
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 10px SpaceMono, monospace';
  ctx.textAlign = 'left';
  for (const ml of [50, 100, 130, 150]) {
    const ty = cylBottomY - cylH * (ml / 160);
    ctx.beginPath();
    ctx.moveTo(cylX + cylW * 0.5 - 12, ty);
    ctx.lineTo(cylX + cylW * 0.5, ty);
    ctx.stroke();
    ctx.fillText(`${ml}mL`, cylX + cylW * 0.5 + 6, ty + 3);
  }

  ctx.fillStyle = '#e5c382';
  ctx.font = '700 12px SpaceMono, monospace';
  ctx.textAlign = 'center';
  const displaced = Math.max(0, state.waterLevelMl - 100);
  ctx.fillText(`2. VOLUME (+${displaced.toFixed(1)} cm³)`, cylX, cylBottomY + 26);
  ctx.restore();

  // 3. Top Density Formula & Reference Comparison Strip
  ctx.save();
  const boxW = Math.min(w - 24, 440);
  const boxX = (w - boxW) * 0.5;
  ctx.fillStyle = 'rgba(18, 24, 30, 0.88)';
  ctx.strokeStyle = progress.densityDone ? '#4ec47d' : 'rgba(200, 155, 84, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(boxX, 12, boxW, 56);
  ctx.strokeRect(boxX, 12, boxW, 56);

  ctx.textAlign = 'center';
  ctx.font = '700 13px SpaceMono, monospace';
  if (progress.densityDone || state.phase === 'submerged') {
    ctx.fillStyle = '#4ec47d';
    ctx.fillText(
      `DENSITY = ${specimen.massGrams.toFixed(1)} g ÷ ${specimen.volumeCm3.toFixed(1)} cm³ = ${specimen.densityGcm3.toFixed(2)} g/cm³`,
      w * 0.5,
      33
    );
  } else if (state.phase === 'weighed') {
    ctx.fillStyle = '#f0b34b';
    ctx.fillText(`MASS: ${specimen.massGrams.toFixed(1)} g • NOW SUBMERGE IN WATER`, w * 0.5, 33);
  } else {
    ctx.fillStyle = '#aab6c2';
    ctx.fillText('DENSITY = MASS ÷ VOLUME • WEIGH ROCK FIRST', w * 0.5, 33);
  }

  // Mini reference scale bar (2.0 to 8.5 g/cm3)
  const barX = boxX + 20;
  const barW = boxW - 40;
  const barY = 48;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(barX, barY, barW, 6);
  const refs = [
    { label: 'Moon 2.7', v: 2.75 },
    { label: 'Mars 3.3', v: 3.3 },
    { label: 'Iron 7.8', v: 7.8 },
  ];
  ctx.font = '400 10px SpaceMono, monospace';
  for (const r of refs) {
    const rx = barX + ((r.v - 2.0) / 6.5) * barW;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(rx - 1, barY - 2, 2, 10);
    ctx.fillText(r.label, rx, barY + 17);
  }
  if (progress.densityDone || state.phase === 'submerged') {
    const mx = barX + ((specimen.densityGcm3 - 2.0) / 6.5) * barW;
    ctx.fillStyle = '#4ec47d';
    ctx.beginPath();
    ctx.arc(mx, barY + 3, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
