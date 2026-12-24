import { BarycenterState } from '../types';
import { ViewportRect } from './convection';

export const PLUTO_RADIUS_KM = 1188;
export const REAL_CHARON_DIST_KM = 19591;
export const REAL_MASS_RATIO_PCT = 12.2;

export function createInitialBarycenterState(): BarycenterState {
  // Start slightly off-target so the student actively discovers the binary barycenter!
  const distanceKm = 13500;
  const massRatioPct = 6.0;
  const barycenterKm = computeBarycenterKm(distanceKm, massRatioPct);
  return {
    distanceKm,
    massRatioPct,
    barycenterKm,
    outsidePluto: barycenterKm > PLUTO_RADIUS_KM,
    orbitAngle: 0.4,
    surveyLocked: false,
    draggingCharon: false,
  };
}

export function computeBarycenterKm(distanceKm: number, massRatioPct: number): number {
  const q = massRatioPct / 100;
  return distanceKm * (q / (1 + q));
}

export function isRealSurveyCalibrated(state: BarycenterState): boolean {
  return (
    Math.abs(state.distanceKm - REAL_CHARON_DIST_KM) <= 2800 &&
    Math.abs(state.massRatioPct - REAL_MASS_RATIO_PCT) <= 2.6
  );
}

export function stepBarycenter(
  state: BarycenterState,
  dt: number,
  onUnlockLog: (logId: string) => void
): void {
  state.barycenterKm = computeBarycenterKm(state.distanceKm, state.massRatioPct);
  state.outsidePluto = state.barycenterKm > PLUTO_RADIUS_KM;

  if (state.outsidePluto) {
    onUnlockLog('log_barycenter_outside');
  }

  if (!state.draggingCharon) {
    // Faster visual orbit when closer (Kepler-inspired feel)
    const speed = 0.52 * Math.pow(REAL_CHARON_DIST_KM / Math.max(6000, state.distanceKm), 0.7);
    state.orbitAngle = (state.orbitAngle + speed * dt) % (Math.PI * 2);
  }
}

export function getBarycenterLayout(vp: ViewportRect, state: BarycenterState) {
  const cx = vp.x + vp.w * 0.5;
  const cy = vp.y + vp.h * 0.5;
  const maxSpan = Math.min(vp.w, vp.h) * 0.42;

  // Map 30,000 km -> maxSpan * 1.45 so both orbits fit cleanly on screen
  const pxPerKm = (maxSpan * 1.28) / 26000;
  const plutoR = Math.max(24, Math.min(44, PLUTO_RADIUS_KM * pxPerKm * 4.2));
  const charonR = Math.max(13, plutoR * Math.pow(state.massRatioPct / 12.2, 0.33) * 0.52);

  // Visually exaggerate barycenter offset proportionally to plutoR so the student clearly sees
  // when the barycenter crosses outside Pluto's surface at 1,188 km!
  const plutoOrbitPx = (state.barycenterKm / PLUTO_RADIUS_KM) * plutoR;
  const totalSepPx = Math.max(plutoR + charonR + 28, state.distanceKm * pxPerKm);
  const charonOrbitPx = Math.max(totalSepPx - plutoOrbitPx, plutoR + charonR + 14);

  const cos = Math.cos(state.orbitAngle);
  const sin = Math.sin(state.orbitAngle);

  // Pluto sits opposite Charon across the barycenter (cx, cy)
  const plutoX = cx - cos * plutoOrbitPx;
  const plutoY = cy - sin * plutoOrbitPx;
  const charonX = cx + cos * charonOrbitPx;
  const charonY = cy + sin * charonOrbitPx;

  return { cx, cy, plutoR, charonR, plutoOrbitPx, charonOrbitPx, plutoX, plutoY, charonX, charonY, pxPerKm };
}

export function renderBarycenterScene(
  ctx: CanvasRenderingContext2D,
  vp: ViewportRect,
  state: BarycenterState,
  images: { pluto?: HTMLImageElement; charon?: HTMLImageElement }
): void {
  const layout = getBarycenterLayout(vp, state);
  const { cx, cy, plutoR, charonR, plutoOrbitPx, charonOrbitPx, plutoX, plutoY, charonX, charonY } = layout;

  ctx.save();

  // Subtle polar coordinate grid centered on the Barycenter
  ctx.strokeStyle = 'rgba(124, 198, 254, 0.09)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy, i * Math.min(vp.w, vp.h) * 0.11, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Charon orbital path
  ctx.beginPath();
  ctx.arc(cx, cy, charonOrbitPx, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(168, 220, 255, 0.42)';
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.setLineDash([]);

  // Pluto orbital path around the barycenter
  ctx.beginPath();
  ctx.arc(cx, cy, plutoOrbitPx, 0, Math.PI * 2);
  ctx.strokeStyle = state.outsidePluto ? 'rgba(111, 227, 176, 0.78)' : 'rgba(245, 185, 98, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Tidal locking axis line between Pluto & Charon
  ctx.beginPath();
  ctx.moveTo(plutoX, plutoY);
  ctx.lineTo(charonX, charonY);
  ctx.strokeStyle = 'rgba(250, 246, 238, 0.25)';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.setLineDash([]);

  // Draw Pluto
  ctx.save();
  ctx.translate(plutoX, plutoY);
  // Pluto rotates synchronously (tidally locked) to face Charon
  ctx.rotate(state.orbitAngle);
  if (images.pluto && images.pluto.complete && images.pluto.naturalWidth > 0) {
    ctx.drawImage(images.pluto, -plutoR * 1.1, -plutoR * 1.1, plutoR * 2.2, plutoR * 2.2);
  } else {
    ctx.fillStyle = '#B85332';
    ctx.beginPath();
    ctx.arc(0, 0, plutoR, 0, Math.PI * 2);
    ctx.fill();
  }
  // Surface radius ring (1,188 km)
  ctx.beginPath();
  ctx.arc(0, 0, plutoR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(124, 198, 254, 0.7)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // Draw Charon
  ctx.save();
  ctx.translate(charonX, charonY);
  ctx.rotate(state.orbitAngle + Math.PI);
  if (images.charon && images.charon.complete && images.charon.naturalWidth > 0) {
    ctx.drawImage(images.charon, -charonR * 1.06, -charonR * 1.06, charonR * 2.12, charonR * 2.12);
  } else {
    ctx.fillStyle = '#C9CFD6';
    ctx.beginPath();
    ctx.arc(0, 0, charonR, 0, Math.PI * 2);
    ctx.fill();
  }
  // Interactive drag halo on Charon
  ctx.beginPath();
  ctx.arc(0, 0, charonR + 6, 0, Math.PI * 2);
  ctx.strokeStyle = state.draggingCharon ? '#FAF6EE' : 'rgba(124, 198, 254, 0.55)';
  ctx.lineWidth = state.draggingCharon ? 2.5 : 1.4;
  ctx.stroke();
  ctx.restore();

  // Draw glowing Barycenter Crosshair (+)
  const crossColor = state.outsidePluto ? '#6FE3B0' : '#F5B962';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = crossColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(11, 0);
  ctx.moveTo(0, -11);
  ctx.lineTo(0, 11);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = crossColor;
  ctx.fill();
  ctx.restore();

  // Crisp labels for Pluto, Charon, and Barycenter
  ctx.font = '700 12px "Space Mono", monospace';
  ctx.textAlign = 'center';

  drawTag(ctx, plutoX, plutoY + plutoR + 16, 'PLUTO', '#FAF6EE');
  drawTag(ctx, charonX, charonY + charonR + 18, 'CHARON (DRAG)', '#A8DCFF');
  drawTag(
    ctx,
    cx,
    cy - 20,
    state.outsidePluto ? '★ BARYCENTER (OUTSIDE PLUTO!)' : 'BARYCENTER (INSIDE PLUTO)',
    crossColor
  );

  ctx.restore();
}

function drawTag(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, color: string): void {
  const w = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(7, 11, 20, 0.8)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2 - 7, y - 11, w + 14, 18, 5);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 2);
}

export function handleBarycenterPointerDown(
  px: number,
  py: number,
  vp: ViewportRect,
  state: BarycenterState
): boolean {
  const { charonX, charonY, charonR } = getBarycenterLayout(vp, state);
  if (Math.hypot(px - charonX, py - charonY) <= Math.max(36, charonR + 18)) {
    state.draggingCharon = true;
    return true;
  }
  return false;
}

export function handleBarycenterPointerMove(
  px: number,
  py: number,
  vp: ViewportRect,
  state: BarycenterState
): boolean {
  if (!state.draggingCharon) return false;
  const { cx, cy, pxPerKm } = getBarycenterLayout(vp, state);
  const dx = px - cx;
  const dy = py - cy;
  state.orbitAngle = Math.atan2(dy, dx);
  const distPx = Math.hypot(dx, dy);
  const estKm = Math.round(Math.max(6000, Math.min(30000, distPx / pxPerKm)));
  state.distanceKm = estKm;
  state.barycenterKm = computeBarycenterKm(state.distanceKm, state.massRatioPct);
  state.outsidePluto = state.barycenterKm > PLUTO_RADIUS_KM;
  return true;
}

export function handleBarycenterPointerUp(state: BarycenterState): void {
  state.draggingCharon = false;
}
