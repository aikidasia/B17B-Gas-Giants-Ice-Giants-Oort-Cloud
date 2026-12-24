import { SCULPTORS, WORLD_BY_ID } from '../data/geologyData';
import type { FeatureKind, SensorMode, TerrainTile } from '../types';

function seededRand(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface RenderPalette {
  base: string;
  mid: string;
  high: string;
  shadow: string;
  accent: string;
  isRadar: boolean;
}

function getPalette(tile: TerrainTile, sensorMode: SensorMode): RenderPalette {
  if (sensorMode === 'radar') {
    return {
      base: '#0d1b33',
      mid: '#16355e',
      high: '#38bdf8',
      shadow: '#050b16',
      accent: '#fbbf24',
      isRadar: true,
    };
  }
  const world = WORLD_BY_ID[tile.worldId];
  return {
    base: world.palette.base,
    mid: world.palette.mid,
    high: world.palette.high,
    shadow: world.palette.shadow,
    accent: world.palette.accent,
    isRadar: false,
  };
}

function drawFeature(
  ctx: CanvasRenderingContext2D,
  kind: FeatureKind,
  size: number,
  pal: RenderPalette,
  seed: number,
  worldId: string,
  alpha = 1
): void {
  const rand = seededRand(seed);
  const cx = size * 0.5;
  const cy = size * 0.48;
  const r = size * 0.32;

  ctx.save();
  ctx.globalAlpha *= alpha;

  switch (kind) {
    case 'crater_rays': {
      // Bright radial ejecta rays
      const rayCount = 13;
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2 + (rand() - 0.5) * 0.25;
        const len = r * (1.35 + rand() * 0.75);
        const spread = 0.045 + rand() * 0.05;
        const grad = ctx.createLinearGradient(
          cx,
          cy,
          cx + Math.cos(ang) * len,
          cy + Math.sin(ang) * len
        );
        grad.addColorStop(0, pal.isRadar ? 'rgba(251,191,36,0.75)' : pal.accent);
        grad.addColorStop(0.55, pal.isRadar ? 'rgba(56,189,248,0.35)' : pal.high);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang - spread) * r * 0.52, cy + Math.sin(ang - spread) * r * 0.52);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.lineTo(cx + Math.cos(ang + spread) * r * 0.52, cy + Math.sin(ang + spread) * r * 0.52);
        ctx.closePath();
        ctx.fill();
      }
      // Outer raised rim highlight
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
      ctx.fillStyle = pal.high;
      ctx.fill();
      // Crater bowl
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.mid;
      ctx.fill();
      // Directional inner shadow (sun from top-left)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
      ctx.clip();
      ctx.beginPath();
      ctx.arc(cx + r * 0.14, cy + r * 0.14, r * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.shadow;
      ctx.globalAlpha *= 0.75;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + r * 0.24, cy + r * 0.24, r * 0.44, 0, Math.PI * 2);
      ctx.fillStyle = pal.base;
      ctx.fill();
      ctx.restore();
      // Rim stroke
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.54, 0, Math.PI * 2);
      ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
      ctx.lineWidth = Math.max(2, size * 0.018);
      ctx.stroke();
      break;
    }

    case 'central_peak_crater': {
      // Outer ejecta apron
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.98, 0, Math.PI * 2);
      ctx.fillStyle = pal.mid;
      ctx.globalAlpha *= 0.55;
      ctx.fill();
      ctx.globalAlpha /= 0.55;

      // Terraced rim
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2);
      ctx.fillStyle = pal.high;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.64, 0, Math.PI * 2);
      ctx.fillStyle = pal.shadow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx + r * 0.08, cy + r * 0.08, r * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = pal.base;
      ctx.fill();

      // Inner terrace ring
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.54, 0, Math.PI * 2);
      ctx.strokeStyle = pal.mid;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Central rebound peak + shadow
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.14);
      ctx.lineTo(cx + r * 0.28, cy + r * 0.18);
      ctx.lineTo(cx - r * 0.06, cy + r * 0.2);
      ctx.closePath();
      ctx.fillStyle = pal.shadow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
      ctx.fill();
      break;
    }

    case 'multi_ring_basin': {
      const rings = [0.98, 0.72, 0.44];
      rings.forEach((mult, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r * mult, 0, Math.PI * 2);
        ctx.fillStyle = idx === 2 ? pal.shadow : idx === 1 ? pal.base : pal.mid;
        ctx.fill();
        ctx.strokeStyle = pal.isRadar
          ? idx === 0
            ? pal.high
            : pal.accent
          : pal.high;
        ctx.lineWidth = Math.max(2, size * (0.022 - idx * 0.004));
        ctx.stroke();

        // Shadow offset ring
        ctx.beginPath();
        ctx.arc(cx + 3, cy + 3, r * mult * 0.94, 0.2, Math.PI * 1.1);
        ctx.strokeStyle = pal.shadow;
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      // Flooded center plain
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = pal.isRadar ? '#081224' : pal.shadow;
      ctx.globalAlpha *= 0.65;
      ctx.fill();
      break;
    }

    case 'shield_volcano': {
      // Broad gently sloping concentric flanks
      const layers = 6;
      for (let i = 0; i < layers; i++) {
        const t = i / (layers - 1);
        const rad = r * (1.08 - t * 0.72);
        ctx.beginPath();
        ctx.ellipse(
          cx - t * 3,
          cy - t * 3,
          rad * 1.06,
          rad * 0.94,
          0.3,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = i < 2 ? pal.mid : i < 4 ? pal.high : pal.accent;
        ctx.globalAlpha *= 0.38;
        ctx.fill();
        ctx.globalAlpha /= 0.38;
        ctx.strokeStyle = pal.isRadar ? pal.high : pal.shadow;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
      // Radial lava ribs
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.24, cy + Math.sin(a) * r * 0.24);
        ctx.quadraticCurveTo(
          cx + Math.cos(a + 0.14) * r * 0.62,
          cy + Math.sin(a + 0.14) * r * 0.62,
          cx + Math.cos(a - 0.05) * r * 1.02,
          cy + Math.sin(a - 0.05) * r * 1.02
        );
        ctx.strokeStyle = pal.isRadar ? pal.accent : pal.shadow;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      // Summit caldera
      ctx.beginPath();
      ctx.arc(cx - 3, cy - 3, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = pal.shadow;
      ctx.fill();
      ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Glowing magma vent on Io
      if (worldId === 'io' && !pal.isRadar) {
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 3, r * 0.1, 0, Math.PI * 2);
        ctx.fillStyle = '#f97316';
        ctx.fill();
      }
      break;
    }

    case 'caldera_pit': {
      // Flowing lava lobes radiating outward
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + rand() * 0.3;
        const len = r * (0.85 + rand() * 0.35);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(
          cx + Math.cos(a + 0.25) * len * 0.6,
          cy + Math.sin(a + 0.25) * len * 0.6,
          cx + Math.cos(a) * len,
          cy + Math.sin(a) * len
        );
        ctx.strokeStyle = pal.isRadar ? pal.accent : pal.shadow;
        ctx.lineWidth = Math.max(4, size * 0.042);
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      // Scalloped caldera / pancake dome rim
      ctx.beginPath();
      const pts = 18;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const wobble = r * (0.48 + Math.sin(a * 5 + seed) * 0.06);
        const px = cx + Math.cos(a) * wobble;
        const py = cy + Math.sin(a) * wobble;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = pal.isRadar ? '#0a1930' : pal.shadow;
      ctx.fill();
      ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Inner glowing lava lake
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = pal.isRadar
        ? 'rgba(56,189,248,0.45)'
        : worldId === 'io'
          ? '#ef4444'
          : pal.mid;
      ctx.fill();
      break;
    }

    case 'lava_channels': {
      // Smooth dark lava flood plain
      ctx.fillStyle = pal.isRadar ? '#091529' : pal.shadow;
      ctx.globalAlpha *= 0.35;
      ctx.fillRect(size * 0.08, size * 0.1, size * 0.84, size * 0.78);
      ctx.globalAlpha /= 0.35;

      // Sinuous meandering lava rilles with raised levees
      for (let c = 0; c < 2; c++) {
        const yOff = (c - 0.5) * size * 0.24;
        ctx.beginPath();
        ctx.moveTo(size * 0.06, cy + yOff - 12);
        ctx.bezierCurveTo(
          size * 0.32,
          cy + yOff + 28,
          size * 0.62,
          cy + yOff - 32,
          size * 0.94,
          cy + yOff + 10
        );
        // Raised levee
        ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.lineWidth = Math.max(8, size * 0.075);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Dark molten channel center
        ctx.strokeStyle = pal.isRadar ? '#061021' : pal.shadow;
        ctx.lineWidth = Math.max(4, size * 0.038);
        ctx.stroke();

        if (worldId === 'io' && !pal.isRadar) {
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }
      break;
    }

    case 'cryovolcano_dome': {
      // Smooth blister dome with concentric frost lobes
      for (let i = 0; i < 4; i++) {
        const rad = r * (0.95 - i * 0.2);
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fillStyle = pal.isRadar
          ? i % 2 === 0
            ? 'rgba(56,189,248,0.28)'
            : 'rgba(251,191,36,0.22)'
          : i % 2 === 0
            ? pal.mid
            : pal.high;
        ctx.fill();
        ctx.strokeStyle = pal.isRadar ? pal.high : pal.accent;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      // Frost plume halo
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 0.55);
      grad.addColorStop(0, pal.isRadar ? '#fbbf24' : '#ffffff');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      // Central vent
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = pal.shadow;
      ctx.fill();
      break;
    }

    case 'rift_valley': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.42);
      const len = size * 0.92;
      const w = size * 0.24;

      // Outer stepped fault shoulders
      ctx.fillStyle = pal.high;
      ctx.fillRect(-len * 0.5, -w * 0.72, len, w * 0.22);
      ctx.fillRect(-len * 0.5, w * 0.5, len, w * 0.22);

      // Deep chasm floor
      ctx.fillStyle = pal.shadow;
      ctx.fillRect(-len * 0.5, -w * 0.5, len, w);

      // Sunlit lower scarp wall
      ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
      ctx.fillRect(-len * 0.5, w * 0.26, len, w * 0.24);

      // Fracture cracks along rift floor
      ctx.strokeStyle = pal.isRadar ? pal.high : pal.mid;
      ctx.lineWidth = 1.6;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-len * 0.45, i * 6);
        ctx.lineTo(len * 0.45, i * 6 + (i % 2 === 0 ? 4 : -4));
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'fault_scarp': {
      // Sweeping curved lobate thrust cliff
      ctx.beginPath();
      ctx.moveTo(size * 0.14, size * 0.12);
      ctx.quadraticCurveTo(size * 0.62, size * 0.42, size * 0.28, size * 0.86);
      // Shadow apron
      ctx.strokeStyle = pal.shadow;
      ctx.lineWidth = Math.max(12, size * 0.11);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Sunlit crest ridge
      ctx.beginPath();
      ctx.moveTo(size * 0.11, size * 0.12);
      ctx.quadraticCurveTo(size * 0.58, size * 0.42, size * 0.24, size * 0.86);
      ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
      ctx.lineWidth = Math.max(4, size * 0.036);
      ctx.stroke();

      // Secondary parallel compression wrinkles
      for (let k = 1; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(size * (0.11 + k * 0.14), size * 0.16);
        ctx.quadraticCurveTo(
          size * (0.58 + k * 0.11),
          size * 0.42,
          size * (0.24 + k * 0.14),
          size * 0.82
        );
        ctx.strokeStyle = pal.isRadar ? pal.high : pal.mid;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      break;
    }

    case 'graben_trough': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(0.35);
      const len = size * 0.9;
      for (const offset of [-size * 0.16, size * 0.14]) {
        const w = size * 0.13;
        ctx.fillStyle = pal.shadow;
        ctx.fillRect(-len * 0.5, offset - w * 0.5, len, w);
        // Bright parallel fault edges
        ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.fillRect(-len * 0.5, offset - w * 0.5 - 3, len, 3.5);
        ctx.fillRect(-len * 0.5, offset + w * 0.5, len, 3.5);
      }
      ctx.restore();
      break;
    }

    case 'ridge_belt': {
      // Intersecting or tightly packed parallel tectonic ridges
      ctx.save();
      ctx.translate(cx, cy);
      const angles = worldId === 'europa' ? [-0.55, 0.48, 0.08] : [-0.28, -0.22];
      angles.forEach((ang, aIdx) => {
        ctx.save();
        ctx.rotate(ang);
        const count = worldId === 'europa' ? 3 : 6;
        for (let i = 0; i < count; i++) {
          const y = (i - (count - 1) / 2) * (size * (worldId === 'europa' ? 0.16 : 0.1));
          ctx.beginPath();
          ctx.moveTo(-size * 0.5, y);
          ctx.bezierCurveTo(
            -size * 0.16,
            y + (i % 2 === 0 ? 8 : -8),
            size * 0.18,
            y - (i % 2 === 0 ? 8 : -8),
            size * 0.5,
            y
          );
          ctx.strokeStyle = pal.shadow;
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.strokeStyle =
            worldId === 'europa' && !pal.isRadar
              ? pal.accent
              : aIdx % 2 === 0
                ? pal.high
                : pal.accent;
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
        ctx.restore();
      });
      ctx.restore();
      break;
    }

    case 'braided_river': {
      // Multi-thread weaving river channels with teardrop islands
      const threads = 5;
      for (let t = 0; t < threads; t++) {
        const phase = t * 1.15;
        ctx.beginPath();
        ctx.moveTo(size * 0.06, cy + (t - 2) * 8);
        for (let s = 1; s <= 6; s++) {
          const x = size * (0.06 + (s / 6) * 0.88);
          const y =
            cy +
            Math.sin(s * 1.2 + phase) * size * 0.14 +
            (t - 2) * 5;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = pal.isRadar
          ? '#071426'
          : worldId === 'earth'
            ? '#38bdf8'
            : pal.shadow;
        ctx.lineWidth = Math.max(4, size * 0.032);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Highlighted bank edge
        ctx.strokeStyle = pal.isRadar ? pal.high : pal.high;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      // Teardrop sediment islands
      for (let i = 0; i < 4; i++) {
        const ix = size * (0.24 + i * 0.17);
        const iy = cy + (i % 2 === 0 ? -10 : 12);
        ctx.beginPath();
        ctx.ellipse(ix, iy, size * 0.065, size * 0.028, 0.12, 0, Math.PI * 2);
        ctx.fillStyle = pal.high;
        ctx.fill();
      }
      break;
    }

    case 'wind_dunes': {
      // Repeating crescent barchan dunes
      const rows = 4;
      const cols = 3;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const dx = size * (0.2 + col * 0.29 + (row % 2) * 0.11);
          const dy = size * (0.18 + row * 0.21);
          const dr = size * 0.095;
          ctx.beginPath();
          ctx.arc(dx, dy, dr, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.quadraticCurveTo(dx + dr * 0.22, dy, dx, dy - dr);
          ctx.closePath();
          ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
          ctx.fill();
          // Slip face shadow
          ctx.beginPath();
          ctx.arc(dx + 3, dy, dr * 0.82, -Math.PI * 0.35, Math.PI * 0.35);
          ctx.strokeStyle = pal.shadow;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
      break;
    }

    case 'yardangs': {
      // Streamlined wind-carved rock fins aligned diagonally
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.32);
      for (let i = -3; i <= 3; i++) {
        const y = i * size * 0.1;
        const xOff = (i % 2) * size * 0.08;
        const len = size * (0.28 + ((i + 4) % 3) * 0.08);
        // Shadow
        ctx.beginPath();
        ctx.ellipse(xOff + 4, y + 4, len * 0.5, size * 0.028, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.shadow;
        ctx.fill();
        // Fin ridge
        ctx.beginPath();
        ctx.ellipse(xOff, y, len * 0.5, size * 0.025, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'methane_delta': {
      // Radar-dark liquid methane lake on lower right
      ctx.beginPath();
      ctx.moveTo(size * 0.52, size * 0.92);
      ctx.quadraticCurveTo(size * 0.55, size * 0.52, size * 0.92, size * 0.44);
      ctx.lineTo(size * 0.92, size * 0.92);
      ctx.closePath();
      ctx.fillStyle = pal.isRadar ? '#040a17' : '#1e3a5f';
      ctx.fill();
      ctx.strokeStyle = pal.isRadar ? pal.high : pal.accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Winding methane river branching into delta fingers
      const branches = [
        [0.62, 0.62],
        [0.72, 0.56],
        [0.58, 0.75],
      ];
      ctx.beginPath();
      ctx.moveTo(size * 0.1, size * 0.14);
      ctx.bezierCurveTo(size * 0.25, size * 0.42, size * 0.42, size * 0.28, size * 0.56, size * 0.54);
      ctx.strokeStyle = pal.isRadar ? '#061224' : '#38bdf8';
      ctx.lineWidth = Math.max(6, size * 0.055);
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      branches.forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.moveTo(size * 0.54, size * 0.52);
        ctx.quadraticCurveTo(size * 0.6, size * 0.62, size * bx, size * by);
        ctx.strokeStyle = pal.isRadar ? '#061224' : '#38bdf8';
        ctx.lineWidth = 4;
        ctx.stroke();
      });
      break;
    }
  }

  ctx.restore();
}

function drawCloudCover(
  ctx: CanvasRenderingContext2D,
  size: number,
  worldId: string,
  time: number
): void {
  const world = WORLD_BY_ID[worldId as keyof typeof WORLD_BY_ID];
  const baseCol = world?.palette.cloud ?? '#e5d4a1';
  const swirlCol = world?.palette.cloudSwirl ?? '#c2a45f';

  ctx.save();
  ctx.fillStyle = baseCol;
  ctx.fillRect(0, 0, size, size);

  // Soft swirling planetary cloud bands
  for (let i = 0; i < 7; i++) {
    const y = (i / 6) * size;
    const shift = Math.sin(time * 0.9 + i * 1.1) * 10;
    ctx.beginPath();
    ctx.moveTo(-10, y);
    ctx.bezierCurveTo(
      size * 0.3,
      y + 18 + shift,
      size * 0.7,
      y - 18 - shift,
      size + 10,
      y + 6
    );
    ctx.strokeStyle = swirlCol;
    ctx.lineWidth = size * 0.14;
    ctx.globalAlpha = 0.45;
    ctx.stroke();
  }

  // Crisp telemetry warning pill
  ctx.globalAlpha = 1;
  const pillH = Math.max(24, size * 0.16);
  const pillY = size * 0.5 - pillH * 0.5;
  ctx.fillStyle = 'rgba(10, 18, 32, 0.86)';
  ctx.fillRect(size * 0.08, pillY, size * 0.84, pillH);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(size * 0.08, pillY, size * 0.84, pillH);

  ctx.fillStyle = '#fbbf24';
  ctx.font = `700 ${Math.max(10, Math.round(size * 0.075))}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OPAQUE CLOUDS', size * 0.5, pillY + pillH * 0.34);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = `700 ${Math.max(9, Math.round(size * 0.062))}px "Chakra Petch", sans-serif`;
  ctx.fillText('SWITCH TO RADAR [R]', size * 0.5, pillY + pillH * 0.74);

  ctx.restore();
}

function drawReliefOverlay(
  ctx: CanvasRenderingContext2D,
  tile: TerrainTile,
  size: number
): void {
  ctx.save();
  // Hypsometric contour rings across viewport
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.44, size * (0.12 * i), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Cross-section scan line across center
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(size * 0.08, size * 0.48);
  ctx.lineTo(size * 0.92, size * 0.48);
  ctx.stroke();

  // Elevation profile mini-chart along bottom of tile
  const boxH = size * 0.22;
  const boxY = size - boxH - 4;
  const boxX = 6;
  const boxW = size - 12;

  ctx.fillStyle = 'rgba(6, 14, 28, 0.88)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  // Baseline reference (plain level = 0.5)
  const midY = boxY + boxH * 0.5;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.beginPath();
  ctx.moveTo(boxX + 2, midY);
  ctx.lineTo(boxX + boxW - 2, midY);
  ctx.stroke();

  // Profile fill & line
  const prof = tile.elevationProfile;
  ctx.beginPath();
  prof.forEach((v, idx) => {
    const px = boxX + 4 + (idx / (prof.length - 1)) * (boxW - 8);
    const py = boxY + boxH - 3 - v * (boxH - 6);
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Fill under curve
  ctx.lineTo(boxX + boxW - 4, boxY + boxH - 2);
  ctx.lineTo(boxX + 4, boxY + boxH - 2);
  ctx.closePath();
  const fillGrad = ctx.createLinearGradient(0, boxY, 0, boxY + boxH);
  fillGrad.addColorStop(0, 'rgba(251, 191, 36, 0.45)');
  fillGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.3)');
  fillGrad.addColorStop(1, 'rgba(14, 165, 233, 0.08)');
  ctx.fillStyle = fillGrad;
  ctx.fill();

  ctx.fillStyle = '#bae6fd';
  ctx.font = `700 ${Math.max(8, Math.round(size * 0.055))}px "Space Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('ELEV PROFILE', boxX + 4, boxY + 2);

  ctx.restore();
}

export function drawTerrainTileCard(
  ctx: CanvasRenderingContext2D,
  tile: TerrainTile,
  x: number,
  y: number,
  size: number,
  sensorMode: SensorMode,
  reliefActive: boolean,
  isTarget: boolean,
  time: number
): void {
  const pal = getPalette(tile, sensorMode);
  const pad = Math.max(5, Math.round(size * 0.045));
  const inner = size - pad * 2;
  const radius = 10;

  ctx.save();
  ctx.translate(x - size * 0.5, y - size * 0.5);

  // Drop shadow
  ctx.shadowColor = isTarget ? 'rgba(56, 189, 248, 0.55)' : 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = isTarget ? 18 : 10;
  ctx.shadowOffsetY = 4;

  // Outer card chassis
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, radius);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Active target pulsing rim or sort-feedback rim
  let borderCol = isTarget ? '#38bdf8' : '#334155';
  let borderW = isTarget ? 3 : 1.5;
  if (tile.sortingState === 'sorted_correct') {
    borderCol = '#22c55e';
    borderW = 3.5;
  } else if (tile.sortingState === 'sorted_wrong' || tile.sortingState === 'missed') {
    borderCol = '#ef4444';
    borderW = 3.5;
  }
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = borderW;
  ctx.stroke();

  // Inner clipped orbital viewport
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, inner, inner, radius - 3);
  ctx.clip();
  ctx.translate(pad, pad);

  if (tile.cloudObscured && sensorMode === 'optical') {
    drawCloudCover(ctx, inner, tile.worldId, time);
  } else {
    // Base planetary regolith fill
    const bgGrad = ctx.createLinearGradient(0, 0, inner, inner);
    bgGrad.addColorStop(0, pal.mid);
    bgGrad.addColorStop(1, pal.base);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, inner, inner);

    // Subtle geometric relief contour background lines
    const rand = seededRand(tile.seed + 77);
    ctx.strokeStyle = pal.isRadar
      ? 'rgba(56, 189, 248, 0.14)'
      : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const ry = rand() * inner;
      ctx.moveTo(0, ry);
      ctx.bezierCurveTo(
        inner * 0.35,
        ry + (rand() - 0.5) * 28,
        inner * 0.65,
        ry + (rand() - 0.5) * 28,
        inner,
        ry + (rand() - 0.5) * 16
      );
      ctx.stroke();
    }

    // Optional faint secondary background feature (overlapping planetary history!)
    if (tile.secondarySculptor) {
      const secKind: FeatureKind =
        tile.secondarySculptor === 'impacts'
          ? 'crater_rays'
          : tile.secondarySculptor === 'tectonics'
            ? 'graben_trough'
            : tile.secondarySculptor === 'volcanism'
              ? 'lava_channels'
              : 'wind_dunes';
      drawFeature(ctx, secKind, inner, pal, tile.seed + 313, tile.worldId, 0.28);
    }

    // Dominant geological landform
    drawFeature(ctx, tile.featureKind, inner, pal, tile.seed, tile.worldId, 1);

    // Radar scanline sweep
    if (pal.isRadar) {
      const scanY = ((time * 42 + tile.seed) % inner);
      const scanGrad = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 4);
      scanGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      scanGrad.addColorStop(1, 'rgba(56, 189, 248, 0.32)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 12, inner, 16);
    }

    // Relief / Slope Scanner overlay
    if (reliefActive) {
      drawReliefOverlay(ctx, tile, inner);
    }
  }

  // Subtle corner telemetry reticle & scale bar
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 1.2;
  const tick = 8;
  // Top-left bracket
  ctx.beginPath();
  ctx.moveTo(5, 5 + tick);
  ctx.lineTo(5, 5);
  ctx.lineTo(5 + tick, 5);
  // Top-right bracket
  ctx.moveTo(inner - 5 - tick, 5);
  ctx.lineTo(inner - 5, 5);
  ctx.lineTo(inner - 5, 5 + tick);
  ctx.stroke();

  // Top telemetry badge: Optical vs Radar
  const tagText =
    tile.cloudObscured && sensorMode === 'optical'
      ? 'OPTICAL'
      : sensorMode === 'radar'
        ? 'SAR RADAR'
        : 'OPTICAL';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(6, 6, 56, 15);
  ctx.fillStyle = sensorMode === 'radar' ? '#38bdf8' : '#e2e8f0';
  ctx.font = '700 9px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagText, 10, 14);

  // Overlapping feature indicator badge (when present & visible)
  if (tile.secondarySculptor && !(tile.cloudObscured && sensorMode === 'optical')) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(inner - 54, 6, 48, 15);
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'right';
    ctx.fillText('MULTI', inner - 10, 14);
  }

  // Active target corner badge
  if (isTarget && tile.sortingState === 'belt') {
    const pulse = 0.65 + Math.sin(time * 6) * 0.35;
    ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, inner - 2, inner - 2);
  }

  ctx.restore(); // end inner clip

  // Sorted color flash overlay
  if (tile.sortingState === 'sorted_correct' || tile.sortingState === 'sorted_wrong') {
    const sc = SCULPTORS[tile.dominantSculptor];
    ctx.fillStyle =
      tile.sortingState === 'sorted_correct'
        ? 'rgba(34, 197, 94, 0.25)'
        : 'rgba(239, 68, 68, 0.28)';
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, radius);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.max(11, Math.round(size * 0.11))}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      tile.sortingState === 'sorted_correct' ? `✓ ${sc.label.toUpperCase()}` : '✗ MISSED',
      size * 0.5,
      size * 0.5
    );
  }

  ctx.restore();
}
