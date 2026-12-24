import type { ChannelState, ColorMode, FilterId, MissionConfig, PlanetId } from './types';

const TEX_SIZE = 256;
const HALF = TEX_SIZE / 2;
const PLANET_R = 104;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Fast deterministic 2D value noise */
function hash2(ix: number, iy: number, seed: number): number {
  let n = ix * 374761393 + iy * 668265263 + seed * 1442695041;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function noise2(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise2(x * freq, y * freq, seed + i * 31);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

interface BakedPlanet {
  id: PlanetId;
  channels: Partial<Record<FilterId, Float32Array>>;
  alpha: Float32Array;
}

export class PlanetCompositor {
  private cache = new Map<PlanetId, BakedPlanet>();
  private offscreen: HTMLCanvasElement;
  private offCtx: CanvasRenderingContext2D;
  private imageData: ImageData;
  private bgImage: HTMLImageElement;
  private bgReady = false;
  private stars: Array<{ x: number; y: number; r: number; phase: number; speed: number }> = [];
  private lockPulse = 0;
  private lockPulseColor = '#4ef2a1';
  private time = 0;

  constructor() {
    this.offscreen = document.createElement('canvas');
    this.offscreen.width = TEX_SIZE;
    this.offscreen.height = TEX_SIZE;
    const ctx = this.offscreen.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.offCtx = ctx;
    this.imageData = ctx.createImageData(TEX_SIZE, TEX_SIZE);

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/bg_observatory.png';

    for (let i = 0; i < 55; i++) {
      this.stars.push({
        x: hash2(i, 1, 901),
        y: hash2(i, 2, 901),
        r: 0.7 + hash2(i, 3, 901) * 1.5,
        phase: hash2(i, 4, 901) * Math.PI * 2,
        speed: 0.8 + hash2(i, 5, 901) * 1.8,
      });
    }
  }

  triggerLockPulse(color = '#4ef2a1'): void {
    this.lockPulse = 1.0;
    this.lockPulseColor = color;
  }

  step(dt: number): void {
    this.time += dt;
    if (this.lockPulse > 0) {
      this.lockPulse = Math.max(0, this.lockPulse - dt * 1.9);
    }
  }

  private getBakedPlanet(id: PlanetId): BakedPlanet {
    const existing = this.cache.get(id);
    if (existing) return existing;

    const total = TEX_SIZE * TEX_SIZE;
    const alpha = new Float32Array(total);
    const baked: BakedPlanet = { id, channels: {}, alpha };

    if (id === 'jupiter') {
      const rBuf = new Float32Array(total);
      const gBuf = new Float32Array(total);
      const bBuf = new Float32Array(total);

      for (let py = 0; py < TEX_SIZE; py++) {
        for (let px = 0; px < TEX_SIZE; px++) {
          const idx = py * TEX_SIZE + px;
          const dx = (px - HALF) / PLANET_R;
          const dy = (py - HALF) / (PLANET_R * 0.935); // Jupiter oblateness
          const r2 = dx * dx + dy * dy;
          if (r2 > 1.02) continue;

          const edge = 1 - smoothstep(0.96, 1.01, Math.sqrt(r2));
          alpha[idx] = edge;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));

          // Spherical coordinates & lighting
          const lon = Math.atan2(dx, Math.max(0.08, z));
          const lat = Math.asin(Math.max(-1, Math.min(1, dy)));
          const sun = clamp01(0.32 + 0.78 * (dx * -0.35 + dy * -0.22 + z * 0.92));
          const limb = Math.pow(z, 0.38);

          // Turbulent zonal bands
          const warp = (fbm(lon * 2.2 + 4, lat * 4.5 + 2, 17, 4) - 0.5) * 0.24;
          const fineTurb = (fbm(lon * 6.5, lat * 11.0, 43, 3) - 0.5) * 0.14;
          const bandLat = lat + warp;

          // Distinct belts & zones
          const eqZone = Math.exp(-Math.pow((bandLat - 0.0) / 0.17, 2));
          const seb = Math.exp(-Math.pow((bandLat - 0.30) / 0.14, 2));
          const neb = Math.exp(-Math.pow((bandLat + 0.28) / 0.13, 2));
          const stz = Math.exp(-Math.pow((bandLat - 0.54) / 0.12, 2));
          const ntz = Math.exp(-Math.pow((bandLat + 0.52) / 0.12, 2));
          const polar = smoothstep(0.75, 1.25, Math.abs(lat));

          const ripples = Math.sin(bandLat * 24 + fineTurb * 14) * 0.08;

          // Great Red Spot at south-east quadrant
          const gx = (lon - 0.28) / 0.30;
          const gy = (lat - 0.34) / 0.16;
          const gr = Math.sqrt(gx * gx + gy * gy);
          const grsMask = 1 - smoothstep(0.62, 1.05, gr);
          const grsSwirl = Math.sin(gr * 14 - Math.atan2(gy, gx) * 2.0) * 0.12 * grsMask;

          // Small white oval storm
          const ox = (lon + 0.42) / 0.11;
          const oy = (lat - 0.56) / 0.08;
          const oval = 1 - smoothstep(0.5, 1.0, Math.sqrt(ox * ox + oy * oy));

          // Subtle spacecraft CCD grain
          const grain = (hash2(px, py, 101) - 0.5) * 0.025;

          const baseBright = 0.72 + eqZone * 0.22 + stz * 0.14 + ntz * 0.12 - seb * 0.26 - neb * 0.24 - polar * 0.22 + ripples + fineTurb * 0.45 + oval * 0.22;

          // Physical filter reflectance:
          // Red (650nm): GRS is bright terracotta; belts moderately warm
          const rVal = (baseBright + seb * 0.12 + neb * 0.10 + grsMask * (0.28 + grsSwirl) + grain) * sun * limb;
          // Green (550nm): GRS is noticeably darker; warm ochre zones
          const gVal = (baseBright * 0.90 - seb * 0.04 - grsMask * (0.14 - grsSwirl * 0.7) + grain) * sun * limb;
          // Blue (450nm): GRS absorbs blue deeply (very dark!); belts dark; polar haze slightly bluish
          const bVal = (baseBright * 0.76 - seb * 0.12 - neb * 0.10 - grsMask * 0.42 + polar * 0.08 + grain) * sun * limb;

          rBuf[idx] = clamp01(rVal * 1.18);
          gBuf[idx] = clamp01(gVal * 1.14);
          bBuf[idx] = clamp01(bVal * 1.12);
        }
      }
      baked.channels.red = rBuf;
      baked.channels.green = gBuf;
      baked.channels.blue = bBuf;
    } else if (id === 'uranus') {
      const rBuf = new Float32Array(total);
      const ch4Buf = new Float32Array(total);
      const irBuf = new Float32Array(total);

      for (let py = 0; py < TEX_SIZE; py++) {
        for (let px = 0; px < TEX_SIZE; px++) {
          const idx = py * TEX_SIZE + px;
          const dx = (px - HALF) / PLANET_R;
          const dy = (py - HALF) / PLANET_R;
          const r2 = dx * dx + dy * dy;

          // Delicate tilted vertical ring around Uranus (98 deg axial tilt)
          const ringX = dx * 0.96 - dy * 0.28;
          const ringY = dx * 0.28 + dy * 0.96;
          const ringDist = Math.sqrt((ringX / 0.38) ** 2 + (ringY / 1.24) ** 2);
          const ringBand = Math.exp(-Math.pow((ringDist - 1.0) / 0.045, 2)) * 0.75
                         + Math.exp(-Math.pow((ringDist - 0.91) / 0.025, 2)) * 0.35;
          const inFrontOfPlanet = ringX > 0;

          if (r2 > 1.02) {
            if (ringBand > 0.03) {
              alpha[idx] = clamp01(ringBand * 0.85);
              rBuf[idx] = clamp01(ringBand * 0.22);
              ch4Buf[idx] = clamp01(ringBand * 0.42);
              irBuf[idx] = clamp01(ringBand * 0.92);
            }
            continue;
          }

          const edge = 1 - smoothstep(0.96, 1.01, Math.sqrt(r2));
          alpha[idx] = Math.max(edge, ringBand * 0.8);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
          const sun = clamp01(0.38 + 0.72 * (dx * -0.32 + dy * -0.18 + z * 0.93));
          const limb = Math.pow(z, 0.34);

          // Sideways tilted latitude (nearly left-to-right bands!)
          const lat = Math.asin(Math.max(-1, Math.min(1, dx * 0.92 + dy * 0.34)));
          const lon = Math.atan2(dy * 0.92 - dx * 0.34, Math.max(0.08, z));
          const turb = (fbm(lon * 3.0 + 9, lat * 5.0 + 3, 211, 4) - 0.5) * 0.16;

          // Bright North Polar Methane Hood on the right-ish pole
          const polarHood = smoothstep(0.32, 0.92, lat + turb * 0.5);
          // Hidden storm bands & discrete storm knots
          const hiddenBands = Math.sin((lat + turb * 0.35) * 18) * 0.5 + 0.5;
          const s1 = 1 - smoothstep(0.35, 1.0, Math.hypot((lat + 0.22) / 0.14, (lon - 0.24) / 0.20));
          const s2 = 1 - smoothstep(0.35, 1.0, Math.hypot((lat - 0.12) / 0.11, (lon + 0.35) / 0.16));
          const grain = (hash2(px, py, 202) - 0.5) * 0.025;

          // Red (650nm): smooth pale cyan marble in true color
          const rVal = (0.68 + polarHood * 0.12 + hiddenBands * 0.05 + grain) * sun * limb;
          // Methane 890nm: deep atmosphere absorbs 890nm heavily; polar hood & high storms shine!
          const ch4Val = (0.16 + polarHood * 0.72 + s1 * 0.58 + s2 * 0.44 + hiddenBands * 0.14 + grain) * sun * limb;
          // Infrared 1600nm: reveals deep cloud belts, bright equatorial bands, and ring arc
          const irVal = (0.24 + hiddenBands * 0.42 + polarHood * 0.26 + s1 * 0.38 + s2 * 0.52 + grain) * sun * limb;

          const frontRingBoost = inFrontOfPlanet ? ringBand : 0;
          rBuf[idx] = clamp01(rVal * 1.12 + frontRingBoost * 0.15);
          ch4Buf[idx] = clamp01(ch4Val * 1.18 + frontRingBoost * 0.28);
          irBuf[idx] = clamp01(irVal * 1.18 + frontRingBoost * 0.75);
        }
      }
      baked.channels.red = rBuf;
      baked.channels.methane = ch4Buf;
      baked.channels.ir = irBuf;
    } else {
      // Neptune
      const uvBuf = new Float32Array(total);
      const rBuf = new Float32Array(total);
      const ch4Buf = new Float32Array(total);
      const irBuf = new Float32Array(total);

      for (let py = 0; py < TEX_SIZE; py++) {
        for (let px = 0; px < TEX_SIZE; px++) {
          const idx = py * TEX_SIZE + px;
          const dx = (px - HALF) / PLANET_R;
          const dy = (py - HALF) / (PLANET_R * 0.98);
          const r2 = dx * dx + dy * dy;
          if (r2 > 1.02) continue;

          const edge = 1 - smoothstep(0.96, 1.01, Math.sqrt(r2));
          alpha[idx] = edge;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
          const lon = Math.atan2(dx, Math.max(0.08, z));
          const lat = Math.asin(Math.max(-1, Math.min(1, dy)));
          const sun = clamp01(0.30 + 0.78 * (dx * -0.34 + dy * -0.20 + z * 0.92));
          const limb = Math.pow(z, 0.36);

          const warp = (fbm(lon * 2.6 + 2, lat * 5.2 + 7, 307, 4) - 0.5) * 0.22;
          const jets = Math.sin((lat + warp * 0.45) * 20) * 0.5 + 0.5;

          // Great Dark Spot vortex
          const vx = (lon + 0.24) / 0.28;
          const vy = (lat - 0.18) / 0.15;
          const vr = Math.sqrt(vx * vx + vy * vy);
          const darkSpot = 1 - smoothstep(0.55, 1.02, vr);
          const vortexRim = Math.exp(-Math.pow((vr - 0.95) / 0.22, 2));

          // Bright high-altitude methane-ice companion clouds ("Scooter" & cirrus streaks)
          const streak1 = 1 - smoothstep(0.3, 1.0, Math.hypot((lon + 0.20) / 0.34, (lat - 0.34) / 0.055));
          const streak2 = 1 - smoothstep(0.3, 1.0, Math.hypot((lon - 0.34) / 0.28, (lat + 0.26) / 0.05));
          const streak3 = 1 - smoothstep(0.3, 1.0, Math.hypot((lon - 0.12) / 0.22, (lat - 0.54) / 0.065));
          const iceClouds = clamp01(streak1 * 1.0 + streak2 * 0.85 + streak3 * 0.75 + vortexRim * 0.35);

          // South polar warm thermal collar
          const southPole = smoothstep(0.55, 1.05, lat);
          const northCollar = smoothstep(0.55, 1.05, -lat);
          const grain = (hash2(px, py, 303) - 0.5) * 0.025;

          // UV 340nm: bright upper haze collar + vortex rim
          const uvVal = (0.36 + northCollar * 0.38 + southPole * 0.24 + vortexRim * 0.42 + jets * 0.18 - darkSpot * 0.24 + grain) * sun * limb;
          // Red 650nm: rich atmosphere + strong dark spot hole
          const rVal = (0.62 + jets * 0.18 - darkSpot * 0.48 + iceClouds * 0.22 + grain) * sun * limb;
          // Methane 890nm: deep sky dark; high-altitude methane-ice streaks blaze brightly!
          const ch4Val = (0.12 + iceClouds * 0.86 + jets * 0.12 - darkSpot * 0.10 + grain) * sun * limb;
          // Infrared 1600nm: warm deep south polar collar & supersonic jet shear bands
          const irVal = (0.18 + southPole * 0.58 + jets * 0.34 + vortexRim * 0.28 + grain) * sun * limb;

          uvBuf[idx] = clamp01(uvVal * 1.15);
          rBuf[idx] = clamp01(rVal * 1.15);
          ch4Buf[idx] = clamp01(ch4Val * 1.22);
          irBuf[idx] = clamp01(irVal * 1.16);
        }
      }
      baked.channels.uv = uvBuf;
      baked.channels.red = rBuf;
      baked.channels.methane = ch4Buf;
      baked.channels.ir = irBuf;
    }

    this.cache.set(id, baked);
    return baked;
  }

  /** Render a single filter's raw grayscale probe thumbnail onto a small canvas */
  renderChannelThumbnail(canvas: HTMLCanvasElement, planetId: PlanetId, filterId: FilterId): void {
    const baked = this.getBakedPlanet(planetId);
    const buf = baked.channels[filterId];
    if (!buf) return;

    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(w, h);
    const data = img.data;
    for (let y = 0; y < h; y++) {
      const sy = Math.floor((y / h) * TEX_SIZE);
      for (let x = 0; x < w; x++) {
        const sx = Math.floor((x / w) * TEX_SIZE);
        const sIdx = sy * TEX_SIZE + sx;
        const a = baked.alpha[sIdx];
        const v = Math.round(clamp01(buf[sIdx] * 1.08) * 255);
        const dIdx = (y * w + x) * 4;
        if (a > 0.02) {
          data[dIdx] = v;
          data[dIdx + 1] = v;
          data[dIdx + 2] = v;
          data[dIdx + 3] = Math.round(a * 255);
        } else {
          data[dIdx] = 10;
          data[dIdx + 1] = 15;
          data[dIdx + 2] = 28;
          data[dIdx + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  /** Composite all active channels and draw the full Planetary Viewport */
  renderViewport(
    canvas: HTMLCanvasElement,
    mission: MissionConfig,
    channels: ChannelState[],
    mode: ColorMode,
    blinking: boolean,
    selectedChannelId: FilterId,
    overallAccuracy: number,
    showReticle: boolean,
  ): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cw = canvas.width;
    const ch = canvas.height;

    // 1. Deep-space observatory backdrop
    ctx.fillStyle = '#070b18';
    ctx.fillRect(0, 0, cw, ch);

    if (this.bgReady) {
      const imgAspect = this.bgImage.width / this.bgImage.height;
      const canAspect = cw / ch;
      let dw = cw;
      let dh = ch;
      let dx = 0;
      let dy = 0;
      if (canAspect > imgAspect) {
        dh = cw / imgAspect;
        dy = (ch - dh) * 0.5;
      } else {
        dw = ch * imgAspect;
        dx = (cw - dw) * 0.5;
      }
      ctx.globalAlpha = 0.65;
      ctx.drawImage(this.bgImage, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Subtle twinkling stars
    for (const s of this.stars) {
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
      ctx.fillStyle = `rgba(215, 238, 255, ${(twinkle * 0.72).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * cw, s.y * ch, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle studio vignette
    const vig = ctx.createRadialGradient(cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.25, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.7);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(3,6,14,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cw, ch);

    // 2. Composite planet pixels into offscreen buffer
    const baked = this.getBakedPlanet(mission.id);
    const out = this.imageData.data;
    out.fill(0);

    // Determine effective channel parameters (when blinking, show raw uncalibrated probe state)
    const activeEntries = mission.channels.map((cfg) => {
      const st = channels.find((c) => c.id === cfg.id);
      const enabled = blinking ? true : (st ? st.enabled : true);
      const ox = blinking ? cfg.initialOffsetX : (st ? st.offsetX : 0);
      const oy = blinking ? cfg.initialOffsetY : (st ? st.offsetY : 0);
      const exp = blinking ? cfg.initialExposure : (st ? st.exposure : 1);
      const tint = blinking
        ? ([0.45, 0.45, 0.45] as [number, number, number]) // Raw grayscale blend during Blink!
        : mode === 'true'
          ? cfg.trueColorTint
          : cfg.falseColorTint;
      return {
        cfg,
        buf: baked.channels[cfg.id],
        enabled,
        ox: Math.round(ox),
        oy: Math.round(oy),
        exp,
        tint,
      };
    });

    for (let py = 0; py < TEX_SIZE; py++) {
      for (let px = 0; px < TEX_SIZE; px++) {
        let rAcc = 0;
        let gAcc = 0;
        let bAcc = 0;
        let aAcc = 0;

        for (let i = 0; i < activeEntries.length; i++) {
          const entry = activeEntries[i];
          if (!entry.enabled || !entry.buf) continue;
          const sx = px - entry.ox;
          const sy = py - entry.oy;
          if (sx < 0 || sx >= TEX_SIZE || sy < 0 || sy >= TEX_SIZE) continue;
          const sIdx = sy * TEX_SIZE + sx;
          const a = baked.alpha[sIdx];
          if (a <= 0.005) continue;

          const lum = clamp01(entry.buf[sIdx] * entry.exp);
          rAcc += lum * entry.tint[0];
          gAcc += lum * entry.tint[1];
          bAcc += lum * entry.tint[2];
          if (a > aAcc) aAcc = a;
        }

        if (aAcc > 0.005) {
          const oIdx = (py * TEX_SIZE + px) * 4;
          out[oIdx] = Math.round(clamp01(rAcc) * 255);
          out[oIdx + 1] = Math.round(clamp01(gAcc) * 255);
          out[oIdx + 2] = Math.round(clamp01(bAcc) * 255);
          out[oIdx + 3] = Math.round(clamp01(aAcc) * 255);
        }
      }
    }

    this.offCtx.putImageData(this.imageData, 0, 0);

    // 3. Draw atmospheric glow + composited planet centered in viewport
    const cx = cw * 0.5;
    const cy = ch * 0.5;
    const drawSize = Math.min(cw, ch) * 0.80;
    const planetRadiusPx = (PLANET_R / TEX_SIZE) * drawSize;

    // Atmospheric limb halo (brightens as calibration improves)
    const glowStrength = blinking ? 0.15 : 0.45 + 0.55 * (overallAccuracy / 100);
    const glowGrad = ctx.createRadialGradient(cx, cy, planetRadiusPx * 0.78, cx, cy, planetRadiusPx * 1.24);
    const glowCol = mode === 'true' ? mission.trueGlowColor : mission.falseGlowColor;
    glowGrad.addColorStop(0, glowCol);
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = glowStrength;
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, planetRadiusPx * 1.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.offscreen, cx - drawSize * 0.5, cy - drawSize * 0.5, drawSize, drawSize);

    // 4. Scientific Fiducial Reticle & Active Channel Drift Vector
    if (showReticle) {
      ctx.save();
      const targetR = planetRadiusPx + 3;

      // Dashed target limb reference ring
      ctx.strokeStyle = overallAccuracy >= 90 ? 'rgba(78, 242, 161, 0.55)' : 'rgba(116, 212, 255, 0.34)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, targetR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Subtle corner tick marks around the limb
      const ticks = 4;
      for (let i = 0; i < ticks; i++) {
        const ang = (i * Math.PI) / 2;
        const x1 = cx + Math.cos(ang) * (targetR + 6);
        const y1 = cy + Math.sin(ang) * (targetR + 6);
        const x2 = cx + Math.cos(ang) * (targetR + 14);
        const y2 = cy + Math.sin(ang) * (targetR + 14);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Draw active channel's current offset marker if not locked & not blinking
      if (!blinking) {
        const selState = channels.find((c) => c.id === selectedChannelId);
        const selCfg = mission.channels.find((c) => c.id === selectedChannelId);
        if (selState && selCfg && selState.enabled) {
          const pxScale = drawSize / TEX_SIZE;
          const offX = selState.offsetX * pxScale;
          const offY = selState.offsetY * pxScale;
          const dist = Math.hypot(selState.offsetX, selState.offsetY);
          if (dist > 1.8) {
            ctx.strokeStyle = selCfg.swatchColor;
            ctx.fillStyle = selCfg.swatchColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx + offX, cy + offY);
            ctx.lineTo(cx, cy);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(cx + offX, cy + offY, 4.5, 0, Math.PI * 2);
            ctx.fill();

            // Target center crosshair
            ctx.strokeStyle = 'rgba(255,255,255,0.75)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(cx - 6, cy);
            ctx.lineTo(cx + 6, cy);
            ctx.moveTo(cx, cy - 6);
            ctx.lineTo(cx, cy + 6);
            ctx.stroke();
          }
        }
      }

      // Lock-in celebration pulse ring
      if (this.lockPulse > 0) {
        const expand = (1 - this.lockPulse) * 28;
        ctx.strokeStyle = this.lockPulseColor;
        ctx.globalAlpha = this.lockPulse * 0.85;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, targetR + expand, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }
}
