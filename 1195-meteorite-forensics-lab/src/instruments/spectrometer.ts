import { REFERENCE_SPECTRA } from '../data/specimens';
import { SpecimenData, SpecimenProgress, SpectrumRefId } from '../types';

export interface SpectrometerState {
  extracted: boolean;
  laserAnim: number; // 0..1
  selectedRef: SpectrumRefId | null;
  mismatchMsg: string;
}

export function createSpectrometerState(alreadyDone: boolean, specimen: SpecimenData): SpectrometerState {
  return {
    extracted: alreadyDone,
    laserAnim: alreadyDone ? 1 : 0,
    selectedRef: alreadyDone ? specimen.correctSpectrumRef : null,
    mismatchMsg: '',
  };
}

export function triggerLaserExtraction(state: SpectrometerState): void {
  state.extracted = true;
  state.laserAnim = 0.01;
  state.mismatchMsg = '';
}

export function updateSpectrometer(state: SpectrometerState, dt: number): void {
  if (state.extracted && state.laserAnim < 1) {
    state.laserAnim = Math.min(1, state.laserAnim + dt * 1.4);
  }
}

export function computeCorrelation(specimen: SpecimenData, refId: SpectrumRefId | null): number {
  if (!refId) return 0;
  if (refId === specimen.correctSpectrumRef) return 99;
  const ref = REFERENCE_SPECTRA[refId];
  let sumDiff = 0;
  for (const sp of specimen.spectrumPeaks) {
    const match = ref.peaks.find((p) => p.label === sp.label);
    const rh = match ? match.height : 0.08;
    sumDiff += Math.abs(sp.height - rh);
  }
  return Math.max(18, Math.min(64, Math.round(78 - sumDiff * 24)));
}

export function renderSpectrometer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  specimen: SpecimenData,
  progress: SpecimenProgress,
  state: SpectrometerState,
  specImg: HTMLImageElement | undefined
): void {
  ctx.fillStyle = 'rgba(13, 18, 24, 0.6)';
  ctx.fillRect(0, 0, w, h);

  // Top Vacuum Laser Extraction Chamber
  const chamberH = Math.min(82, h * 0.24);
  const pad = 16;
  ctx.save();
  ctx.fillStyle = 'rgba(19, 27, 35, 0.92)';
  ctx.strokeStyle = 'rgba(200, 155, 84, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(pad, 12, w - pad * 2, chamberH);
  ctx.strokeRect(pad, 12, w - pad * 2, chamberH);

  const rockX = pad + 56;
  const rockY = 12 + chamberH * 0.5;
  if (specImg && specImg.complete && specImg.naturalWidth > 0) {
    const s = Math.min(54, chamberH - 14);
    ctx.drawImage(specImg, rockX - s * 0.5, rockY - s * 0.5, s, s);
  }

  // Laser beam during extraction
  if (state.extracted && state.laserAnim < 0.92) {
    const pulse = 0.6 + 0.4 * Math.sin(time * 40);
    ctx.strokeStyle = `rgba(249, 115, 22, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pad + 12, 16);
    ctx.lineTo(rockX, rockY);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 220, 130, 0.9)';
    ctx.beginPath();
    ctx.arc(rockX, rockY, 8 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chamber status text
  ctx.textAlign = 'left';
  ctx.font = '700 12px SpaceMono, monospace';
  ctx.fillStyle = state.extracted ? '#3ec4b8' : '#f0b34b';
  const statusText = !state.extracted
    ? 'VACUUM CHAMBER READY • FIRE LASER TO RELEASE TRAPPED GASES'
    : state.laserAnim < 0.95
    ? 'LASER HEATING SAMPLE • EXTRACTING NOBLE-GAS ISOTOPES...'
    : progress.spectrometerDone
    ? `MATCH CONFIRMED: ${REFERENCE_SPECTRA[specimen.correctSpectrumRef].label.toUpperCase()}`
    : 'GAS SPECTRUM CAPTURED • SELECT A REFERENCE OVERLAY BELOW TO MATCH';
  ctx.fillText(statusText, pad + 102, 12 + chamberH * 0.42);

  if (state.selectedRef) {
    const corr = computeCorrelation(specimen, state.selectedRef);
    ctx.font = '700 12px SpaceMono, monospace';
    ctx.fillStyle = corr >= 90 ? '#4ec47d' : '#f0b34b';
    ctx.fillText(
      `OVERLAY: ${REFERENCE_SPECTRA[state.selectedRef].shortLabel.toUpperCase()}  |  MATCH CORRELATION: ${corr}%`,
      pad + 102,
      12 + chamberH * 0.74
    );
  } else if (state.mismatchMsg) {
    ctx.fillStyle = '#f87171';
    ctx.fillText(state.mismatchMsg, pad + 102, 12 + chamberH * 0.74);
  }
  ctx.restore();

  // Main Mass Spectrum Oscilloscope Chart
  const chartX = pad;
  const chartY = 24 + chamberH;
  const chartW = w - pad * 2;
  const chartH = Math.max(120, h - chartY - 16);

  ctx.save();
  ctx.fillStyle = '#0c1319';
  ctx.strokeStyle = 'rgba(62, 196, 184, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(chartX, chartY, chartW, chartH);
  ctx.strokeRect(chartX, chartY, chartW, chartH);

  // Gridlines
  ctx.strokeStyle = 'rgba(62, 196, 184, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    const gy = chartY + (chartH - 30) * (i / 4);
    ctx.beginPath();
    ctx.moveTo(chartX, gy);
    ctx.lineTo(chartX + chartW, gy);
    ctx.stroke();
  }

  const baseLineY = chartY + chartH - 28;
  const maxBarH = chartH - 54;

  // Draw measured specimen peaks if extracted
  if (state.extracted) {
    const grow = Math.min(1, state.laserAnim * 1.15);
    for (const peak of specimen.spectrumPeaks) {
      const px = chartX + 26 + peak.x * (chartW - 52);
      const bh = peak.height * maxBarH * grow;
      const barW = Math.max(18, Math.min(34, chartW * 0.055));

      const grad = ctx.createLinearGradient(px, baseLineY - bh, px, baseLineY);
      grad.addColorStop(0, peak.color);
      grad.addColorStop(1, 'rgba(20, 35, 45, 0.3)');
      ctx.fillStyle = grad;
      ctx.fillRect(px - barW * 0.5, baseLineY - bh, barW, bh);

      ctx.strokeStyle = peak.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px - barW * 0.5, baseLineY - bh, barW, bh);

      // Isotope label
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 11px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(peak.label, px, baseLineY + 16);
    }
  } else {
    ctx.fillStyle = 'rgba(170, 182, 194, 0.55)';
    ctx.font = '700 13px SpaceMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('AWAITING GAS EXTRACTION...', chartX + chartW * 0.5, chartY + chartH * 0.5);
  }

  // Draw Reference Overlay Dashed Markers if selected
  if (state.extracted && state.selectedRef) {
    const ref = REFERENCE_SPECTRA[state.selectedRef];
    const isMatch = state.selectedRef === specimen.correctSpectrumRef;
    ctx.strokeStyle = isMatch ? '#4ec47d' : '#f87171';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    for (const rp of ref.peaks) {
      const px = chartX + 26 + rp.x * (chartW - 52);
      const ry = baseLineY - rp.height * maxBarH;
      const halfW = Math.max(14, Math.min(24, chartW * 0.04));
      ctx.beginPath();
      ctx.moveTo(px - halfW, ry);
      ctx.lineTo(px + halfW, ry);
      ctx.stroke();

      // Small diamond marker
      ctx.setLineDash([]);
      ctx.fillStyle = isMatch ? '#4ec47d' : '#f87171';
      ctx.beginPath();
      ctx.arc(px, ry, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.setLineDash([5, 4]);
    }
    ctx.setLineDash([]);
  }

  ctx.restore();
}
