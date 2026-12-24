import { AtmosphereLayer, AtmosphereState } from '../types';
import { ViewportRect } from './convection';

export function createInitialAtmosphereState(): AtmosphereState {
  const layers: AtmosphereLayer[] = [
    {
      id: 'troposphere',
      name: 'N₂ / CH₄ Troposphere',
      altMin: 8,
      altMax: 42,
      uvMin: 330,
      uvMax: 430,
      color: '#D8EEFF',
      decoded: false,
      scanProgress: 0,
      summary: 'Thin nitrogen-methane mist fed by daily sublimation from Sputnik Planitia.',
    },
    {
      id: 'tholin_haze',
      name: 'Blue Tholin Haze Strata',
      altMin: 55,
      altMax: 120,
      uvMin: 220,
      uvMax: 310,
      color: '#7CC6FE',
      decoded: false,
      scanProgress: 0,
      summary: '~20 layered organic haze bands scattering pale-blue sunlight across Pluto’s limb.',
    },
    {
      id: 'exosphere',
      name: 'Escaping Upper Exosphere',
      altMin: 135,
      altMax: 192,
      uvMin: 155,
      uvMax: 230,
      color: '#5B9BE6',
      decoded: false,
      scanProgress: 0,
      summary: 'UV-warmed upper gas gently escaping into space while heavy tholins snow downward.',
    },
  ];

  return {
    altitudeKm: 85,
    uvFilterNm: 265,
    activeLayerId: 'tholin_haze',
    layers,
  };
}

export function getAlignedLayer(state: AtmosphereState): AtmosphereLayer | null {
  for (const layer of state.layers) {
    const altMatch = state.altitudeKm >= layer.altMin && state.altitudeKm <= layer.altMax;
    const uvMatch = state.uvFilterNm >= layer.uvMin && state.uvFilterNm <= layer.uvMax;
    if (altMatch && uvMatch) return layer;
  }
  return null;
}

export function stepAtmosphere(
  state: AtmosphereState,
  dt: number,
  onLayerDecoded: (layer: AtmosphereLayer, allDecoded: boolean) => void
): void {
  const aligned = getAlignedLayer(state);
  state.activeLayerId = aligned ? aligned.id : null;

  for (const layer of state.layers) {
    if (layer.decoded) {
      layer.scanProgress = 100;
      continue;
    }
    if (aligned && aligned.id === layer.id) {
      layer.scanProgress = Math.min(100, layer.scanProgress + 42 * dt);
      if (layer.scanProgress >= 100) {
        layer.decoded = true;
        const allDecoded = state.layers.every((l) => l.decoded);
        onLayerDecoded(layer, allDecoded);
      }
    } else {
      layer.scanProgress = Math.max(0, layer.scanProgress - 18 * dt);
    }
  }
}

export function renderAtmosphereScene(
  ctx: CanvasRenderingContext2D,
  vp: ViewportRect,
  state: AtmosphereState,
  time: number
): void {
  const cx = vp.x + vp.w * 0.5;
  // Large curved horizon of Pluto at the bottom of the viewport
  const horizonR = Math.max(vp.w, vp.h) * 1.15;
  const horizonCy = vp.y + vp.h * 0.80 + horizonR;
  const skyHeight = vp.h * 0.62; // 0..200 km mapped vertically above horizon

  const altToY = (altKm: number) => vp.y + vp.h * 0.80 - (altKm / 200) * skyHeight;

  ctx.save();

  // 1. Layered pale-blue atmospheric glow arching over the limb
  const atmGrad = ctx.createRadialGradient(
    cx,
    horizonCy,
    horizonR,
    cx,
    horizonCy,
    horizonR + skyHeight * 1.12
  );
  atmGrad.addColorStop(0, 'rgba(168, 220, 255, 0.58)');
  atmGrad.addColorStop(0.28, 'rgba(124, 198, 254, 0.34)');
  atmGrad.addColorStop(0.65, 'rgba(72, 136, 212, 0.14)');
  atmGrad.addColorStop(1, 'rgba(7, 11, 20, 0)');

  ctx.fillStyle = atmGrad;
  ctx.beginPath();
  ctx.arc(cx, horizonCy, horizonR + skyHeight * 1.12, Math.PI * 1.1, Math.PI * 1.9);
  ctx.lineTo(cx, horizonCy);
  ctx.closePath();
  ctx.fill();

  // 2. ~18 delicate concentric tholin haze strata arcs
  for (let i = 0; i < 18; i++) {
    const alt = 12 + i * 10.2;
    const r = horizonR + (alt / 200) * skyHeight;
    const shimmer = 0.08 + 0.08 * Math.sin(time * 1.2 + i * 0.7);
    const inTholinBand = alt >= 50 && alt <= 125;
    ctx.beginPath();
    ctx.arc(cx, horizonCy, r, Math.PI * 1.22, Math.PI * 1.78);
    ctx.strokeStyle = inTholinBand
      ? `rgba(168, 220, 255, ${(0.24 + shimmer).toFixed(3)})`
      : `rgba(124, 198, 254, ${(0.12 + shimmer * 0.6).toFixed(3)})`;
    ctx.lineWidth = inTholinBand ? 2.0 : 1.1;
    ctx.stroke();
  }

  // 3. Drifting organic tholin particles settling toward the rust-tholin surface
  for (let i = 0; i < 28; i++) {
    const seed = i * 19.37;
    const px = vp.x + ((Math.sin(seed) * 0.5 + 0.5) * 0.8 + 0.1) * vp.w;
    const fallProg = ((time * 0.06 + (i % 7) * 0.14) % 1 + 1) % 1;
    const py = altToY(185 - fallProg * 175);
    ctx.fillStyle = fallProg > 0.65 ? 'rgba(184, 83, 50, 0.65)' : 'rgba(168, 220, 255, 0.68)';
    ctx.beginPath();
    ctx.arc(px + Math.sin(time + seed) * 6, py, fallProg > 0.65 ? 2.2 : 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Curved rust-tholin & ivory-frost surface of Pluto at bottom
  const surfGrad = ctx.createRadialGradient(cx, horizonCy - horizonR * 0.02, horizonR * 0.9, cx, horizonCy, horizonR);
  surfGrad.addColorStop(0, '#4E1F17');
  surfGrad.addColorStop(0.75, '#8C3B2B');
  surfGrad.addColorStop(0.96, '#B85332');
  surfGrad.addColorStop(1, '#F4EFE6');
  ctx.fillStyle = surfGrad;
  ctx.beginPath();
  ctx.arc(cx, horizonCy, horizonR, Math.PI * 1.15, Math.PI * 1.85);
  ctx.lineTo(vp.x + vp.w, vp.y + vp.h);
  ctx.lineTo(vp.x, vp.y + vp.h);
  ctx.closePath();
  ctx.fill();

  // Bright backlit pale-blue horizon rim
  ctx.beginPath();
  ctx.arc(cx, horizonCy, horizonR, Math.PI * 1.18, Math.PI * 1.82);
  ctx.strokeStyle = '#A8DCFF';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 5. Highlight decoded & target atmospheric altitude bands on left axis
  for (const layer of state.layers) {
    const yMid = altToY((layer.altMin + layer.altMax) * 0.5);
    const isAligned = state.activeLayerId === layer.id;
    ctx.save();
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.textAlign = 'left';
    const lx = vp.x + 18;
    ctx.fillStyle = layer.decoded ? '#6FE3B0' : isAligned ? '#FAF6EE' : 'rgba(168, 220, 255, 0.72)';
    const label = `${layer.decoded ? '✓ ' : ''}${layer.name} (${layer.altMin}-${layer.altMax} km)`;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(7, 11, 20, 0.74)';
    ctx.beginPath();
    ctx.roundRect(lx - 6, yMid - 10, tw + 12, 18, 5);
    ctx.fill();
    ctx.fillStyle = layer.decoded ? '#6FE3B0' : isAligned ? '#FAF6EE' : '#A8DCFF';
    ctx.fillText(label, lx, yMid + 3);
    ctx.restore();
  }

  // 6. Active UV Spectrometer Scan Line at state.altitudeKm
  const scanY = altToY(state.altitudeKm);
  const aligned = getAlignedLayer(state);
  const beamColor = aligned ? '#6FE3B0' : '#7CC6FE';

  ctx.beginPath();
  ctx.moveTo(vp.x + 12, scanY);
  ctx.lineTo(vp.x + vp.w - 12, scanY);
  ctx.strokeStyle = beamColor;
  ctx.lineWidth = aligned ? 2.6 : 1.6;
  ctx.setLineDash(aligned ? [] : [8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Scanner reticle pill at center
  const reticleText = aligned
    ? `SIGNAL LOCKED: ${aligned.name.toUpperCase()} (${Math.round(aligned.scanProgress)}%)`
    : `SCAN ALT: ${Math.round(state.altitudeKm)} km • UV: ${Math.round(state.uvFilterNm)} nm`;
  ctx.font = '700 12px "Space Mono", monospace';
  ctx.textAlign = 'center';
  const rw = ctx.measureText(reticleText).width;
  ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
  ctx.strokeStyle = beamColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - rw / 2 - 12, scanY - 26, rw + 24, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = aligned ? '#6FE3B0' : '#FAF6EE';
  ctx.fillText(reticleText, cx, scanY - 11);

  ctx.restore();
}

export function handleAtmospherePointer(
  py: number,
  vp: ViewportRect,
  state: AtmosphereState
): void {
  const skyHeight = vp.h * 0.62;
  const horizonY = vp.y + vp.h * 0.80;
  const alt = ((horizonY - py) / skyHeight) * 200;
  state.altitudeKm = Math.round(Math.max(0, Math.min(200, alt)));
}
