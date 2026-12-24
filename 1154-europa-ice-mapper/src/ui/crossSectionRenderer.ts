import { ThinIcePocket } from '../types';

/**
 * Draws a crisp, glowing-cyan radar-cutaway cross-section diagram of Europa's
 * fractured ivory ice shell, reddish-brown lineae ridges, thin-ice pocket (<10 km),
 * 100 km global saltwater ocean (2x Earth's ocean volume), and hydrothermal seafloor vents.
 */
export function renderCrossSectionDiagram(
  canvas: HTMLCanvasElement,
  pocket: ThinIcePocket
): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || 660;
  const cssH = canvas.clientHeight || 260;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  const w = cssW;
  const h = cssH;

  // 1. Deep space top band
  const spaceGrad = ctx.createLinearGradient(0, 0, 0, h);
  spaceGrad.addColorStop(0, '#040a16');
  spaceGrad.addColorStop(0.24, '#08182e');
  spaceGrad.addColorStop(1, '#030812');
  ctx.fillStyle = spaceGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle radar blueprint grid
  ctx.strokeStyle = 'rgba(56, 224, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 40; gx < w; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 20; gy < h; gy += 28) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Layer Y coordinates
  const surfaceY = h * 0.24;
  const thickIceBottomY = h * 0.48;
  // Thin pocket thickness scaled relative to 22 km typical crust
  const thinDepthFrac = Math.max(0.22, Math.min(0.45, pocket.thicknessKm / 22));
  const thinPocketBottomY = surfaceY + (thickIceBottomY - surfaceY) * thinDepthFrac;
  const oceanBottomY = h * 0.84;

  // 2. Global Saltwater Ocean (~100 km deep)
  const oceanGrad = ctx.createLinearGradient(0, thinPocketBottomY, 0, oceanBottomY);
  oceanGrad.addColorStop(0, '#0d6f94');
  oceanGrad.addColorStop(0.35, '#084b6e');
  oceanGrad.addColorStop(0.85, '#052b47');
  oceanGrad.addColorStop(1, '#041d33');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, surfaceY + 4, w, oceanBottomY - surfaceY);

  // Subtle ocean current wave lines
  ctx.strokeStyle = 'rgba(56, 224, 255, 0.22)';
  ctx.lineWidth = 1.2;
  for (let row = 0; row < 4; row++) {
    const wy = thickIceBottomY + 18 + row * ((oceanBottomY - thickIceBottomY - 26) / 4);
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = wy + Math.sin(x * 0.028 + row * 1.4) * 3.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // 3. Rocky Silicate Seafloor & Hydrothermal Vents
  const rockGrad = ctx.createLinearGradient(0, oceanBottomY, 0, h);
  rockGrad.addColorStop(0, '#3a2d2b');
  rockGrad.addColorStop(1, '#1d1616');
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(0, oceanBottomY + 4);
  for (let x = 0; x <= w; x += 24) {
    const bump = Math.sin(x * 0.045) * 4 + Math.cos(x * 0.09) * 2;
    ctx.lineTo(x, oceanBottomY + bump);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Hydrothermal vents rising from seafloor
  const ventXs = [w * 0.34, w * 0.56, w * 0.76];
  for (const vx of ventXs) {
    // Vent chimney
    ctx.fillStyle = '#5c423a';
    ctx.beginPath();
    ctx.moveTo(vx - 9, oceanBottomY + 5);
    ctx.lineTo(vx - 3, oceanBottomY - 12);
    ctx.lineTo(vx + 3, oceanBottomY - 12);
    ctx.lineTo(vx + 9, oceanBottomY + 5);
    ctx.closePath();
    ctx.fill();

    // Warm mineral plume rising into ocean
    const vGrad = ctx.createLinearGradient(vx, oceanBottomY - 12, vx, oceanBottomY - 52);
    vGrad.addColorStop(0, 'rgba(255, 165, 80, 0.65)');
    vGrad.addColorStop(0.5, 'rgba(56, 224, 255, 0.35)');
    vGrad.addColorStop(1, 'rgba(56, 224, 255, 0)');
    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.moveTo(vx - 3, oceanBottomY - 12);
    ctx.quadraticCurveTo(vx - 14, oceanBottomY - 34, vx - 6, oceanBottomY - 52);
    ctx.lineTo(vx + 10, oceanBottomY - 52);
    ctx.quadraticCurveTo(vx + 14, oceanBottomY - 30, vx + 3, oceanBottomY - 12);
    ctx.closePath();
    ctx.fill();
  }

  // 4. Fractured Ivory Ice Shell with Thin Ice Pocket Dip in the Center!
  const pocketCenterX = w * 0.52;
  const pocketHalfW = w * 0.16;

  const iceGrad = ctx.createLinearGradient(0, surfaceY, 0, thickIceBottomY);
  iceGrad.addColorStop(0, '#f3efe6');
  iceGrad.addColorStop(0.45, '#d9e7ee');
  iceGrad.addColorStop(1, '#7bb8cf');
  ctx.fillStyle = iceGrad;

  ctx.beginPath();
  ctx.moveTo(0, surfaceY);
  ctx.lineTo(w, surfaceY);
  ctx.lineTo(w, thickIceBottomY);

  // Ice-ocean interface rises smoothly at the thin-ice pocket!
  for (let x = w; x >= 0; x -= 8) {
    const dist = Math.abs(x - pocketCenterX);
    let y = thickIceBottomY + Math.sin(x * 0.03) * 2.5;
    if (dist < pocketHalfW * 1.4) {
      const bell = Math.cos((dist / (pocketHalfW * 1.4)) * (Math.PI * 0.5));
      const smooth = bell * bell;
      y = thickIceBottomY - (thickIceBottomY - thinPocketBottomY) * smooth;
    }
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Reddish-brown Lineae fractures across top of ice crust
  ctx.strokeStyle = '#b85a35';
  ctx.lineWidth = 2;
  const crackXs = [w * 0.18, w * 0.36, pocketCenterX - 18, pocketCenterX + 8, w * 0.74, w * 0.88];
  for (const cx of crackXs) {
    ctx.beginPath();
    ctx.moveTo(cx, surfaceY);
    ctx.lineTo(cx + 8, surfaceY + 12);
    ctx.lineTo(cx - 4, surfaceY + 24);
    ctx.stroke();
  }

  // Glowing cyan radar-cutaway bottom edge of the ice shell
  ctx.strokeStyle = '#38e0ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 8) {
    const dist = Math.abs(x - pocketCenterX);
    let y = thickIceBottomY + Math.sin(x * 0.03) * 2.5;
    if (dist < pocketHalfW * 1.4) {
      const bell = Math.cos((dist / (pocketHalfW * 1.4)) * (Math.PI * 0.5));
      const smooth = bell * bell;
      y = thickIceBottomY - (thickIceBottomY - thinPocketBottomY) * smooth;
    }
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // 5. Glowing Cyan REASON Radar Beam scanning down from orbit into the Thin Ice Pocket
  const beamGrad = ctx.createLinearGradient(pocketCenterX, 6, pocketCenterX, thinPocketBottomY + 22);
  beamGrad.addColorStop(0, 'rgba(56, 224, 255, 0.5)');
  beamGrad.addColorStop(1, 'rgba(56, 224, 255, 0.04)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(pocketCenterX - 6, 8);
  ctx.lineTo(pocketCenterX + 6, 8);
  ctx.lineTo(pocketCenterX + 46, thinPocketBottomY + 20);
  ctx.lineTo(pocketCenterX - 46, thinPocketBottomY + 20);
  ctx.closePath();
  ctx.fill();

  // Radar pulse arcs
  ctx.strokeStyle = 'rgba(56, 224, 255, 0.75)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(pocketCenterX, 8, i * 24, Math.PI * 0.35, Math.PI * 0.65);
    ctx.stroke();
  }

  // 6. Optional Water-Vapor Plume erupting from the fracture!
  if (pocket.hasPlume) {
    const pGrad = ctx.createLinearGradient(pocketCenterX, surfaceY, pocketCenterX, 6);
    pGrad.addColorStop(0, 'rgba(180, 248, 255, 0.85)');
    pGrad.addColorStop(1, 'rgba(56, 224, 255, 0.0)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.moveTo(pocketCenterX - 3, surfaceY);
    ctx.lineTo(pocketCenterX - 24, 8);
    ctx.lineTo(pocketCenterX + 24, 8);
    ctx.lineTo(pocketCenterX + 3, surfaceY);
    ctx.closePath();
    ctx.fill();
  }

  // 7. Depth Ruler & Crisp Scientific Callouts
  const compact = w < 440;
  const rulerW = compact ? 52 : 64;
  ctx.fillStyle = 'rgba(7, 17, 32, 0.82)';
  ctx.fillRect(6, 8, rulerW, h - 16);
  ctx.strokeStyle = 'rgba(56, 224, 255, 0.35)';
  ctx.strokeRect(6, 8, rulerW, h - 16);

  ctx.font = compact ? '10px "Space Mono", monospace' : '11px "Space Mono", monospace';
  ctx.fillStyle = '#9db7cf';
  ctx.textAlign = 'left';
  ctx.fillText('0 km', 11, surfaceY + 4);
  ctx.fillText(`${pocket.thicknessKm}km`, 11, thinPocketBottomY + 4);
  if (!compact || Math.abs(thickIceBottomY - thinPocketBottomY) > 14) {
    ctx.fillText('22 km', 11, thickIceBottomY + 4);
  }
  ctx.fillText(`${pocket.oceanDepthKm}km`, 11, oceanBottomY + 4);

  const labelCenterX = rulerW + (w - rulerW) * 0.5;
  const maxLabelW = w - rulerW - 18;

  // Layer Labels
  ctx.font = compact ? '700 11px "Chakra Petch", sans-serif' : '700 12px "Chakra Petch", sans-serif';
  ctx.fillStyle = '#03111f';
  ctx.textAlign = 'center';
  ctx.fillText('FRACTURED IVORY ICE & LINEAE', labelCenterX, surfaceY + 16, maxLabelW);

  // Highlighted Ice Thickness Callout
  const isThin = pocket.thicknessKm < 10;
  ctx.fillStyle = '#38e0ff';
  ctx.font = compact ? '700 12px "Chakra Petch", sans-serif' : '700 13px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    isThin
      ? `THIN ICE POCKET: ${pocket.thicknessKm} km`
      : `BASELINE ICE SHELL: ${pocket.thicknessKm} km`,
    labelCenterX,
    Math.max(surfaceY - 8, 20),
    maxLabelW
  );

  // Ocean Label (2 lines on compact phone screens so it stays super crisp and never clips)
  ctx.fillStyle = '#baf4ff';
  ctx.font = compact ? '700 12px "Chakra Petch", sans-serif' : '700 14px "Chakra Petch", sans-serif';
  const oceanMidY = (thickIceBottomY + oceanBottomY) * 0.52;
  if (compact) {
    ctx.fillText(`GLOBAL SALTWATER OCEAN (${pocket.oceanDepthKm} km)`, labelCenterX, oceanMidY - 7, maxLabelW);
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#7ef9ff';
    ctx.fillText("2× ALL EARTH'S OCEANS", labelCenterX, oceanMidY + 9, maxLabelW);
  } else {
    ctx.fillText(
      `GLOBAL SALTWATER OCEAN (${pocket.oceanDepthKm} km DEEP — 2× EARTH'S OCEANS)`,
      labelCenterX,
      oceanMidY,
      maxLabelW
    );
  }

  // Seafloor Label
  ctx.fillStyle = '#e8c4b0';
  ctx.font = compact ? '700 11px "Chakra Petch", sans-serif' : '700 12px "Chakra Petch", sans-serif';
  ctx.fillText('HYDROTHERMAL SEAFLOOR VENTS & MANTLE', labelCenterX, h - 10, maxLabelW);
}
