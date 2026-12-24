import { COMPONENT_MAP } from '../data/components';
import { ComponentId } from '../types';

/**
 * Draws a crisp aerospace-blueprint vector icon for any spacecraft module
 * centered at (cx, cy) with fitting radius `r`.
 */
export function drawComponentSchematic(
  ctx: CanvasRenderingContext2D,
  id: ComponentId,
  cx: number,
  cy: number,
  r: number,
  timeSec = 0,
): void {
  const def = COMPONENT_MAP[id];
  const accent = def?.accentColor ?? '#38bdf8';

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = Math.max(1.4, r * 0.085);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (id) {
    case 'core': {
      // Octagonal flight bus + pulsing CPU core
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(a) * r * 0.78;
        const py = Math.sin(a) * r * 0.78;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.fill();
      ctx.stroke();

      // Inner processor square + bus pins
      ctx.strokeRect(-r * 0.34, -r * 0.34, r * 0.68, r * 0.68);
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 3.2);
      ctx.fillStyle = `rgba(0, 240, 255, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'solar_array': {
      // Photovoltaic wing lattice
      const w = r * 1.48;
      const h = r * 0.78;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeRect(-w / 2, -h / 2, w, h);
      // Cell grid lines
      ctx.beginPath();
      for (let i = -2; i <= 2; i++) {
        const x = (i / 3) * (w / 2);
        ctx.moveTo(x, -h / 2);
        ctx.lineTo(x, h / 2);
      }
      ctx.moveTo(-w / 2, 0);
      ctx.lineTo(w / 2, 0);
      ctx.stroke();
      // Center hinge strut
      ctx.fillStyle = accent;
      ctx.fillRect(-r * 0.1, -h / 2 - r * 0.14, r * 0.2, h + r * 0.28);
      break;
    }

    case 'rtg_battery': {
      // Finned nuclear cylinder
      ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
      ctx.fillRect(-r * 0.46, -r * 0.62, r * 0.92, r * 1.24);
      ctx.strokeRect(-r * 0.46, -r * 0.62, r * 0.92, r * 1.24);
      // Radiator fins
      ctx.beginPath();
      for (let i = -2; i <= 2; i++) {
        const y = i * r * 0.22;
        ctx.moveTo(-r * 0.72, y);
        ctx.lineTo(-r * 0.46, y);
        ctx.moveTo(r * 0.46, y);
        ctx.lineTo(r * 0.72, y);
      }
      ctx.stroke();
      // Core glow dot
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'fuel_cell': {
      // Twin pressurized tanks + lightning glyph
      ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
      ctx.beginPath();
      ctx.roundRect(-r * 0.62, -r * 0.56, r * 0.52, r * 1.12, r * 0.2);
      ctx.roundRect(r * 0.1, -r * 0.56, r * 0.52, r * 1.12, r * 0.2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.1, -r * 0.25);
      ctx.lineTo(r * 0.1, -r * 0.25);
      ctx.moveTo(-r * 0.1, r * 0.25);
      ctx.lineTo(r * 0.1, r * 0.25);
      ctx.stroke();
      break;
    }

    case 'sunshield': {
      // Multi-layer curved ceramic heat shield
      ctx.beginPath();
      ctx.arc(0, r * 0.35, r * 0.88, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.55, r * 0.74, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.75, r * 0.6, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
      // Heat deflection rays
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, -r * 0.72);
      ctx.lineTo(-r * 0.25, -r * 0.45);
      ctx.moveTo(0, -r * 0.8);
      ctx.lineTo(0, -r * 0.52);
      ctx.moveTo(r * 0.4, -r * 0.72);
      ctx.lineTo(r * 0.25, -r * 0.45);
      ctx.stroke();
      break;
    }

    case 'rad_vault': {
      // Thick armored hexagonal vault + trefoil dot
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const px = Math.cos(a) * r * 0.76;
        const py = Math.sin(a) * r * 0.76;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.18)';
      ctx.fill();
      ctx.stroke();

      // Inner shield ring
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22, r * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'cryo_insulation': {
      // Quilted diamond thermal blanket + snowflake center
      ctx.fillStyle = 'rgba(96, 165, 250, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.76);
      ctx.lineTo(r * 0.76, 0);
      ctx.lineTo(0, r * 0.76);
      ctx.lineTo(-r * 0.76, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        ctx.moveTo(Math.cos(a) * -r * 0.36, Math.sin(a) * -r * 0.36);
        ctx.lineTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36);
      }
      ctx.stroke();
      break;
    }

    case 'med_antenna': {
      // Mast + dual broadcast arcs
      ctx.beginPath();
      ctx.moveTo(0, r * 0.65);
      ctx.lineTo(0, -r * 0.35);
      ctx.moveTo(-r * 0.32, r * 0.65);
      ctx.lineTo(r * 0.32, r * 0.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.35, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -r * 0.35, r * 0.36, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.35, r * 0.56, Math.PI * 1.22, Math.PI * 1.78);
      ctx.stroke();
      break;
    }

    case 'high_gain_dish': {
      // Giant parabolic dish + feed horn
      ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.76, Math.PI * 1.08, Math.PI * 1.92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Feed tripod
      ctx.beginPath();
      ctx.moveTo(-r * 0.38, r * 0.05);
      ctx.lineTo(0, -r * 0.56);
      ctx.lineTo(r * 0.38, r * 0.05);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.58, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      // Base mount
      ctx.beginPath();
      ctx.moveTo(0, r * 0.1);
      ctx.lineTo(0, r * 0.66);
      ctx.moveTo(-r * 0.35, r * 0.66);
      ctx.lineTo(r * 0.35, r * 0.66);
      ctx.stroke();
      break;
    }

    case 'spectrometer': {
      // Optical prism + split rainbow rays
      ctx.fillStyle = 'rgba(167, 139, 250, 0.18)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.65);
      ctx.lineTo(r * 0.62, r * 0.5);
      ctx.lineTo(-r * 0.62, r * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Incoming + dispersed beams
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, 0);
      ctx.lineTo(-r * 0.25, 0);
      ctx.moveTo(r * 0.25, -r * 0.1);
      ctx.lineTo(r * 0.78, -r * 0.38);
      ctx.moveTo(r * 0.28, 0.02 * r);
      ctx.lineTo(r * 0.8, 0.02 * r);
      ctx.moveTo(r * 0.25, r * 0.14);
      ctx.lineTo(r * 0.78, r * 0.42);
      ctx.stroke();
      break;
    }

    case 'magnetometer': {
      // Fluxgate boom + magnetic field loops
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, r * 0.55);
      ctx.lineTo(r * 0.35, -r * 0.35);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.35, -r * 0.35, r * 0.15, 0, Math.PI * 2);
      ctx.fill();
      // Magnetic field arcs
      ctx.beginPath();
      ctx.ellipse(r * 0.2, -r * 0.2, r * 0.52, r * 0.28, -Math.PI / 4, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'sar_radar': {
      // Slanted radar panel + piercing microwave beams
      ctx.fillStyle = 'rgba(45, 212, 191, 0.18)';
      ctx.save();
      ctx.rotate(-Math.PI / 6);
      ctx.fillRect(-r * 0.65, -r * 0.22, r * 1.3, r * 0.34);
      ctx.strokeRect(-r * 0.65, -r * 0.22, r * 1.3, r * 0.34);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(0, r * 0.25, r * 0.32, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.25, r * 0.55, Math.PI * 0.18, Math.PI * 0.82);
      ctx.stroke();
      break;
    }

    case 'ice_radar': {
      // Ice surface line + penetrating deep sonar waves
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.15);
      ctx.lineTo(r * 0.72, -r * 0.15);
      ctx.stroke();
      // Emitter bar above ice
      ctx.fillRect(-r * 0.45, -r * 0.58, r * 0.9, r * 0.22);
      // Penetrating waves below ice
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 0.35, Math.PI * 0.2, Math.PI * 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 0.62, Math.PI * 0.22, Math.PI * 0.78);
      ctx.stroke();
      break;
    }

    case 'nuclear_drone': {
      // Quad/Octo rotorcraft frame
      const spin = timeSec * 5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.52, -r * 0.52);
      ctx.lineTo(r * 0.52, r * 0.52);
      ctx.moveTo(r * 0.52, -r * 0.52);
      ctx.lineTo(-r * 0.52, r * 0.52);
      ctx.stroke();

      const offsets: [number, number][] = [
        [-0.52, -0.52],
        [0.52, -0.52],
        [-0.52, 0.52],
        [0.52, 0.52],
      ];
      for (const [ox, oy] of offsets) {
        ctx.beginPath();
        ctx.arc(ox * r, oy * r, r * 0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ox * r + Math.cos(spin) * r * 0.2, oy * r + Math.sin(spin) * r * 0.2);
        ctx.lineTo(ox * r - Math.cos(spin) * r * 0.2, oy * r - Math.sin(spin) * r * 0.2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
      ctx.fillRect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48);
      ctx.strokeRect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48);
      break;
    }

    case 'plasma_detector': {
      // Sine wave + cross dipole antennas
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, 0);
      ctx.lineTo(r * 0.72, 0);
      ctx.moveTo(0, -r * 0.72);
      ctx.lineTo(0, r * 0.72);
      ctx.stroke();
      ctx.beginPath();
      for (let i = -8; i <= 8; i++) {
        const x = (i / 8) * r * 0.68;
        const y = Math.sin(i * 0.8 + timeSec * 4) * r * 0.28;
        if (i === -8) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}
