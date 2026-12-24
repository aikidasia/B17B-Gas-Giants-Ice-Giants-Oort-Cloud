/**
 * Museum-poster 2D Canvas planetary & moon illustrator.
 * Renders all 18 Solar System worlds with accurate visual hallmarks
 * (rings, cloud bands, craters, ice plumes, volcanoes, tectonic lineae, polar caps)
 * and caches crisp offscreen canvases for 60fps rendering.
 */

const spriteCache = new Map<string, HTMLCanvasElement>();

export function getPlanetSprite(worldId: string, pixelSize: number): HTMLCanvasElement {
  const size = Math.max(32, Math.round(pixelSize));
  const key = `${worldId}:${size}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawWorldIllustration(ctx, worldId, size / 2, size / 2, size * 0.34);
  }
  spriteCache.set(key, canvas);
  return canvas;
}

export function drawWorldIllustration(
  ctx: CanvasRenderingContext2D,
  worldId: string,
  cx: number,
  cy: number,
  radius: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Back rings (behind planet body)
  if (worldId === 'saturn') {
    drawSaturnRings(ctx, radius, true);
  } else if (worldId === 'uranus') {
    drawUranusRings(ctx, radius, true);
  }

  // Outer atmospheric halo / plume behind limb
  if (worldId === 'earth') {
    drawHalo(ctx, radius, 'rgba(92, 184, 255, 0.34)', 1.24);
  } else if (worldId === 'venus') {
    drawHalo(ctx, radius, 'rgba(245, 206, 120, 0.30)', 1.22);
  } else if (worldId === 'titan') {
    drawHalo(ctx, radius, 'rgba(235, 162, 68, 0.36)', 1.26);
  } else if (worldId === 'neptune') {
    drawHalo(ctx, radius, 'rgba(82, 134, 255, 0.30)', 1.22);
  } else if (worldId === 'uranus') {
    drawHalo(ctx, radius, 'rgba(126, 224, 236, 0.28)', 1.2);
  } else if (worldId === 'enceladus') {
    drawEnceladusPlumes(ctx, radius);
  } else if (worldId === 'io') {
    drawIoPlume(ctx, radius);
  }

  // Planet / moon sphere clipped body
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();

  switch (worldId) {
    case 'mercury':
      drawMercury(ctx, radius);
      break;
    case 'venus':
      drawVenus(ctx, radius);
      break;
    case 'earth':
      drawEarth(ctx, radius);
      break;
    case 'mars':
      drawMars(ctx, radius);
      break;
    case 'jupiter':
      drawJupiter(ctx, radius);
      break;
    case 'saturn':
      drawSaturnBody(ctx, radius);
      break;
    case 'uranus':
      drawUranusBody(ctx, radius);
      break;
    case 'neptune':
      drawNeptune(ctx, radius);
      break;
    case 'luna':
      drawLuna(ctx, radius);
      break;
    case 'io':
      drawIo(ctx, radius);
      break;
    case 'europa':
      drawEuropa(ctx, radius);
      break;
    case 'ganymede':
      drawGanymede(ctx, radius);
      break;
    case 'callisto':
      drawCallisto(ctx, radius);
      break;
    case 'titan':
      drawTitan(ctx, radius);
      break;
    case 'enceladus':
      drawEnceladus(ctx, radius);
      break;
    case 'miranda':
      drawMiranda(ctx, radius);
      break;
    case 'triton':
      drawTriton(ctx, radius);
      break;
    case 'charon':
      drawCharon(ctx, radius);
      break;
    default:
      fillSphereGradient(ctx, radius, '#d4af37', '#6b5520');
  }

  // Spherical museum-poster lighting & crisp terminator shadow
  applyTerminatorShading(ctx, radius);
  ctx.restore();

  // Subtle brass rim accent
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245, 238, 220, 0.22)';
  ctx.lineWidth = Math.max(1, radius * 0.03);
  ctx.stroke();

  // Front rings (in front of planet body)
  if (worldId === 'saturn') {
    drawSaturnRings(ctx, radius, false);
  } else if (worldId === 'uranus') {
    drawUranusRings(ctx, radius, false);
  }

  ctx.restore();
}

function drawHalo(ctx: CanvasRenderingContext2D, r: number, color: string, scale: number): void {
  const g = ctx.createRadialGradient(0, 0, r * 0.88, 0, 0, r * scale);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * scale, 0, Math.PI * 2);
  ctx.fill();
}

function fillSphereGradient(
  ctx: CanvasRenderingContext2D,
  r: number,
  lightColor: string,
  midColor: string,
  darkColor?: string
): void {
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.08, 0, 0, r * 1.15);
  g.addColorStop(0, lightColor);
  g.addColorStop(0.65, midColor);
  g.addColorStop(1, darkColor ?? midColor);
  ctx.fillStyle = g;
  ctx.fillRect(-r, -r, r * 2, r * 2);
}

function applyTerminatorShading(ctx: CanvasRenderingContext2D, r: number): void {
  // Warm sunlit top-left specular lift
  const highlight = ctx.createRadialGradient(-r * 0.38, -r * 0.38, r * 0.05, -r * 0.25, -r * 0.25, r * 0.9);
  highlight.addColorStop(0, 'rgba(255, 252, 240, 0.24)');
  highlight.addColorStop(1, 'rgba(255, 252, 240, 0)');
  ctx.fillStyle = highlight;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  // Deep crescent shadow on bottom-right
  const shadow = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.45, r * 0.15, r * 0.15, r * 1.25);
  shadow.addColorStop(0, 'rgba(6, 10, 22, 0)');
  shadow.addColorStop(0.7, 'rgba(6, 10, 22, 0.22)');
  shadow.addColorStop(1, 'rgba(6, 10, 22, 0.68)');
  ctx.fillStyle = shadow;
  ctx.fillRect(-r, -r, r * 2, r * 2);
}

function drawCrater(ctx: CanvasRenderingContext2D, x: number, y: number, cr: number, fill: string, rim: string): void {
  ctx.beginPath();
  ctx.arc(x, y, cr, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(0.8, cr * 0.16);
  ctx.stroke();
}

function drawMercury(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#c7c2b8', '#8d877e', '#58534d');
  // Caloris basin & cratered highlands
  drawCrater(ctx, -r * 0.24, -r * 0.12, r * 0.26, 'rgba(92,86,78,0.55)', 'rgba(225,218,205,0.45)');
  drawCrater(ctx, r * 0.32, r * 0.22, r * 0.18, 'rgba(70,66,60,0.55)', 'rgba(210,204,194,0.35)');
  drawCrater(ctx, r * 0.18, -r * 0.38, r * 0.13, 'rgba(84,78,70,0.5)', 'rgba(220,215,205,0.35)');
  drawCrater(ctx, -r * 0.4, r * 0.35, r * 0.15, 'rgba(68,64,58,0.55)', 'rgba(195,190,180,0.3)');
  drawCrater(ctx, -r * 0.05, r * 0.18, r * 0.09, 'rgba(75,70,64,0.55)', 'rgba(225,220,210,0.4)');
}

function drawVenus(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#f5dca4', '#d9a959', '#9c6c2c');
  // Swirling sulfuric acid cloud chevrons
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.35)';
  ctx.lineWidth = r * 0.14;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const y = i * r * 0.34;
    ctx.beginPath();
    ctx.moveTo(-r * 1.1, y - r * 0.08);
    ctx.bezierCurveTo(-r * 0.3, y + r * 0.18, r * 0.3, y - r * 0.18, r * 1.1, y + r * 0.08);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(168, 112, 42, 0.28)';
  ctx.lineWidth = r * 0.09;
  for (let i = -1; i <= 1; i++) {
    const y = i * r * 0.44 + r * 0.16;
    ctx.beginPath();
    ctx.moveTo(-r * 1.1, y + r * 0.1);
    ctx.bezierCurveTo(-r * 0.2, y - r * 0.16, r * 0.4, y + r * 0.16, r * 1.1, y - r * 0.06);
    ctx.stroke();
  }
}

function drawEarth(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#4db2f0', '#1d66b8', '#0d3166');
  // Stylized continents
  ctx.fillStyle = '#4e9e68';
  ctx.beginPath();
  ctx.ellipse(-r * 0.32, -r * 0.18, r * 0.32, r * 0.24, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6eb06b';
  ctx.beginPath();
  ctx.ellipse(-r * 0.12, r * 0.24, r * 0.2, r * 0.28, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fa85e';
  ctx.beginPath();
  ctx.ellipse(r * 0.42, -r * 0.1, r * 0.28, r * 0.34, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Polar ice caps
  ctx.fillStyle = 'rgba(244, 250, 255, 0.88)';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.92, r * 0.48, r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, r * 0.94, r * 0.42, r * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Swirling white cloud wisps
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = r * 0.09;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.75, -r * 0.4);
  ctx.quadraticCurveTo(-r * 0.1, -r * 0.55, r * 0.55, -r * 0.28);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, r * 0.12);
  ctx.quadraticCurveTo(r * 0.1, r * 0.28, r * 0.78, r * 0.05);
  ctx.stroke();
}

function drawMars(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#e88b61', '#c45633', '#7d2f18');
  // Dark basalt Syrtis Major region
  ctx.fillStyle = 'rgba(98, 38, 22, 0.42)';
  ctx.beginPath();
  ctx.ellipse(r * 0.26, -r * 0.1, r * 0.32, r * 0.22, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Valles Marineris canyon scar
  ctx.strokeStyle = 'rgba(72, 22, 12, 0.72)';
  ctx.lineWidth = Math.max(1.4, r * 0.065);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.48, r * 0.06);
  ctx.quadraticCurveTo(-r * 0.05, r * 0.16, r * 0.34, r * 0.08);
  ctx.stroke();
  // Olympus Mons subtle caldera
  drawCrater(ctx, -r * 0.42, -r * 0.28, r * 0.12, 'rgba(232,140,95,0.55)', 'rgba(130,52,28,0.45)');
  // North polar ice cap
  ctx.fillStyle = 'rgba(248, 244, 240, 0.85)';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.92, r * 0.36, r * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawJupiter(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#f2dfc4', '#cfa06e', '#8c5c38');
  const bands: Array<[number, number, string]> = [
    [-0.74, 0.16, '#9c785c'],
    [-0.48, 0.2, '#e8d2b0'],
    [-0.24, 0.17, '#ba6d42'],
    [-0.02, 0.22, '#f0dec2'],
    [0.24, 0.19, '#b5613b'],
    [0.5, 0.18, '#dec29b'],
    [0.74, 0.18, '#8a684f'],
  ];
  for (const [yFrac, hFrac, color] of bands) {
    ctx.fillStyle = color;
    ctx.fillRect(-r, yFrac * r - (hFrac * r) / 2, r * 2, hFrac * r);
  }
  // Great Red Spot
  ctx.save();
  ctx.translate(r * 0.24, r * 0.26);
  ctx.fillStyle = '#c84b31';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.24, r * 0.14, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c094';
  ctx.lineWidth = Math.max(1, r * 0.035);
  ctx.stroke();
  ctx.restore();
}

function drawSaturnBody(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#f7e6be', '#d6b67c', '#967642');
  const bands: Array<[number, number, string]> = [
    [-0.55, 0.18, 'rgba(176, 146, 94, 0.42)'],
    [-0.18, 0.16, 'rgba(248, 232, 192, 0.45)'],
    [0.14, 0.2, 'rgba(186, 150, 92, 0.42)'],
    [0.52, 0.18, 'rgba(148, 120, 74, 0.45)'],
  ];
  for (const [yFrac, hFrac, color] of bands) {
    ctx.fillStyle = color;
    ctx.fillRect(-r, yFrac * r - (hFrac * r) / 2, r * 2, hFrac * r);
  }
}

function drawSaturnRings(ctx: CanvasRenderingContext2D, r: number, backHalf: boolean): void {
  ctx.save();
  ctx.rotate(-0.34);
  const startAngle = backHalf ? Math.PI : 0;
  const endAngle = backHalf ? Math.PI * 2 : Math.PI;

  const rings: Array<[number, number, string]> = [
    [2.18, 0.18, 'rgba(226, 206, 165, 0.72)'],
    [1.92, 0.08, 'rgba(18, 22, 36, 0.55)'], // Cassini Division
    [1.68, 0.26, 'rgba(244, 226, 184, 0.86)'],
    [1.36, 0.12, 'rgba(184, 162, 124, 0.48)'],
  ];

  for (const [rxMult, lwMult, color] of rings) {
    ctx.beginPath();
    ctx.ellipse(0, 0, r * rxMult, r * rxMult * 0.34, 0, startAngle, endAngle);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.2, r * lwMult);
    ctx.stroke();
  }
  ctx.restore();
}

function drawUranusBody(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#b5f0f5', '#6ec7d4', '#377c8f');
  ctx.fillStyle = 'rgba(220, 250, 255, 0.18)';
  ctx.fillRect(-r, -r * 0.2, r * 2, r * 0.36);
}

function drawUranusRings(ctx: CanvasRenderingContext2D, r: number, backHalf: boolean): void {
  ctx.save();
  ctx.rotate(1.36); // Steeply tilted ~98° vertical rings!
  const startAngle = backHalf ? Math.PI : 0;
  const endAngle = backHalf ? Math.PI * 2 : Math.PI;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.78, r * 0.54, 0, startAngle, endAngle);
  ctx.strokeStyle = 'rgba(190, 232, 240, 0.52)';
  ctx.lineWidth = Math.max(1, r * 0.07);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.54, r * 0.46, 0, startAngle, endAngle);
  ctx.strokeStyle = 'rgba(148, 200, 214, 0.35)';
  ctx.lineWidth = Math.max(0.8, r * 0.045);
  ctx.stroke();
  ctx.restore();
}

function drawNeptune(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#6a9bff', '#3362d6', '#162d7a');
  // Great Dark Spot
  ctx.fillStyle = 'rgba(16, 32, 92, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.18, r * 0.14, r * 0.24, r * 0.14, 0.08, 0, Math.PI * 2);
  ctx.fill();
  // Supersonic white methane cirrus streaks
  ctx.strokeStyle = 'rgba(224, 242, 255, 0.62)';
  ctx.lineWidth = Math.max(1, r * 0.055);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, -r * 0.28);
  ctx.lineTo(r * 0.32, -r * 0.22);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.1, r * 0.34);
  ctx.lineTo(r * 0.64, r * 0.3);
  ctx.stroke();
}

function drawLuna(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#e2e5ea', '#b2b7c0', '#6d737e');
  // Dark basaltic maria
  ctx.fillStyle = 'rgba(92, 97, 108, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.22, -r * 0.18, r * 0.32, r * 0.26, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(r * 0.26, -r * 0.06, r * 0.24, r * 0.22, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-r * 0.08, r * 0.16, r * 0.22, r * 0.16, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Tycho crater & bright ejecta rays
  ctx.strokeStyle = 'rgba(244, 247, 252, 0.45)';
  ctx.lineWidth = Math.max(0.8, r * 0.03);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    ctx.beginPath();
    ctx.moveTo(r * 0.08, r * 0.56);
    ctx.lineTo(r * 0.08 + Math.cos(a) * r * 0.42, r * 0.56 + Math.sin(a) * r * 0.42);
    ctx.stroke();
  }
  drawCrater(ctx, r * 0.08, r * 0.56, r * 0.1, 'rgba(130,136,146,0.7)', 'rgba(245,248,255,0.7)');
}

function drawIo(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#f5e06b', '#d9a838', '#995c1c');
  // Mottled sulfur & lava calderas
  ctx.fillStyle = 'rgba(214, 96, 36, 0.52)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.25, r * 0.15, r * 0.28, r * 0.2, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(248, 242, 184, 0.55)';
  ctx.beginPath();
  ctx.ellipse(r * 0.28, -r * 0.24, r * 0.22, r * 0.16, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Dark volcanic patera vents
  const vents: Array<[number, number, number]> = [
    [-0.18, -0.22, 0.08],
    [0.24, 0.18, 0.1],
    [-0.36, 0.32, 0.07],
    [0.05, -0.02, 0.06],
  ];
  for (const [vx, vy, vr] of vents) {
    drawCrater(ctx, vx * r, vy * r, vr * r, '#2a1810', '#e66424');
  }
}

function drawIoPlume(ctx: CanvasRenderingContext2D, r: number): void {
  // Iconic blue-gold volcanic umbrella plume rising off the upper-right limb
  const g = ctx.createRadialGradient(r * 0.85, -r * 0.55, r * 0.05, r * 0.92, -r * 0.62, r * 0.42);
  g.addColorStop(0, 'rgba(255, 224, 130, 0.75)');
  g.addColorStop(0.5, 'rgba(128, 198, 255, 0.42)');
  g.addColorStop(1, 'rgba(128, 198, 255, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(r * 0.92, -r * 0.62, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

function drawEuropa(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#f5f8fc', '#cfdce8', '#8da4ba');
  // Reddish-brown tectonic lineae crisscrossing the ice shell
  ctx.strokeStyle = 'rgba(168, 92, 62, 0.62)';
  ctx.lineWidth = Math.max(1, r * 0.042);
  const arcs: Array<[number, number, number, number, number, number]> = [
    [-0.95, -0.25, 0.0, 0.1, 0.95, -0.35],
    [-0.85, 0.45, -0.1, -0.05, 0.9, 0.25],
    [-0.45, -0.95, 0.15, 0.0, 0.35, 0.95],
    [-0.75, -0.65, 0.05, 0.25, 0.78, 0.65],
    [0.55, -0.88, -0.15, 0.1, -0.45, 0.92],
  ];
  for (const [x1, y1, cx1, cy1, x2, y2] of arcs) {
    ctx.beginPath();
    ctx.moveTo(x1 * r, y1 * r);
    ctx.quadraticCurveTo(cx1 * r, cy1 * r, x2 * r, y2 * r);
    ctx.stroke();
  }
}

function drawGanymede(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#d9d2c5', '#9e9586', '#5e564b');
  // Galileo Regio dark ancient region
  ctx.fillStyle = 'rgba(72, 62, 52, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, -r * 0.26, r * 0.44, r * 0.36, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Bright grooved tectonic sulci
  ctx.strokeStyle = 'rgba(235, 228, 214, 0.55)';
  ctx.lineWidth = Math.max(1, r * 0.055);
  ctx.beginPath();
  ctx.moveTo(-r * 0.7, r * 0.42);
  ctx.quadraticCurveTo(r * 0.1, r * 0.12, r * 0.8, -r * 0.22);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.4, r * 0.72);
  ctx.quadraticCurveTo(r * 0.25, r * 0.35, r * 0.85, r * 0.12);
  ctx.stroke();
}

function drawCallisto(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#9e9180', '#63594d', '#363029');
  // Valhalla multi-ring impact basin
  ctx.strokeStyle = 'rgba(218, 212, 200, 0.45)';
  ctx.lineWidth = Math.max(0.9, r * 0.03);
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.14, r * 0.12 * i, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Sparkling white icy crater specks
  const specks: Array<[number, number, number]> = [
    [0.32, -0.34, 0.055],
    [0.45, 0.12, 0.045],
    [-0.12, 0.44, 0.05],
    [0.18, 0.54, 0.04],
    [-0.52, 0.26, 0.045],
    [0.08, -0.58, 0.04],
    [-0.44, -0.48, 0.035],
    [0.58, -0.08, 0.035],
  ];
  ctx.fillStyle = 'rgba(242, 240, 234, 0.85)';
  for (const [sx, sy, sr] of specks) {
    ctx.beginPath();
    ctx.arc(sx * r, sy * r, sr * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitan(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#f5ba64', '#cf8630', '#7a4412');
  // Subtle north-polar photochemical haze hood
  ctx.fillStyle = 'rgba(130, 88, 38, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.78, r * 0.62, r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawEnceladus(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#ffffff', '#dff0fa', '#9ebbd1');
  // Blue "tiger stripe" fissures at the south pole
  ctx.strokeStyle = 'rgba(66, 158, 214, 0.78)';
  ctx.lineWidth = Math.max(1.1, r * 0.055);
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo((i * 0.22 - 0.18) * r, r * 0.62);
    ctx.lineTo((i * 0.22 + 0.18) * r, r * 0.86);
    ctx.stroke();
  }
}

function drawEnceladusPlumes(ctx: CanvasRenderingContext2D, r: number): void {
  // Glowing south-polar ice geyser jets shooting below the limb!
  ctx.save();
  const g = ctx.createLinearGradient(0, r * 0.85, 0, r * 1.62);
  g.addColorStop(0, 'rgba(176, 236, 255, 0.85)');
  g.addColorStop(1, 'rgba(176, 236, 255, 0)');
  ctx.fillStyle = g;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * r * 0.16, r * 0.88);
    ctx.lineTo(i * r * 0.32 - r * 0.08, r * 1.56);
    ctx.lineTo(i * r * 0.32 + r * 0.08, r * 1.56);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawMiranda(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#d9e0e8', '#9ea9b5', '#5b6570');
  // Iconic bright Chevron corona
  ctx.strokeStyle = 'rgba(244, 248, 252, 0.82)';
  ctx.lineWidth = Math.max(1.2, r * 0.075);
  ctx.beginPath();
  ctx.moveTo(-r * 0.24, -r * 0.1);
  ctx.lineTo(r * 0.06, -r * 0.38);
  ctx.lineTo(r * 0.36, -r * 0.08);
  ctx.stroke();
  // Verona Rupes dark cliff shadow
  ctx.strokeStyle = 'rgba(42, 48, 58, 0.72)';
  ctx.lineWidth = Math.max(1.2, r * 0.065);
  ctx.beginPath();
  ctx.moveTo(-r * 0.56, r * 0.25);
  ctx.lineTo(r * 0.45, r * 0.48);
  ctx.stroke();
}

function drawTriton(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#f0d8d2', '#cfa49c', '#875f5c');
  // Textured cantaloupe terrain dimples on upper half
  ctx.strokeStyle = 'rgba(138, 92, 86, 0.4)';
  ctx.lineWidth = Math.max(0.8, r * 0.035);
  for (let x = -0.45; x <= 0.45; x += 0.3) {
    for (let y = -0.45; y <= 0.0; y += 0.26) {
      ctx.beginPath();
      ctx.arc(x * r, y * r, r * 0.11, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Dark windblown nitrogen geyser streaks on southern frost cap
  ctx.fillStyle = 'rgba(244, 232, 228, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.56, r * 0.78, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(66, 48, 52, 0.65)';
  ctx.lineWidth = Math.max(1, r * 0.045);
  ctx.beginPath();
  ctx.moveTo(-r * 0.26, r * 0.56);
  ctx.lineTo(r * 0.02, r * 0.46);
  ctx.moveTo(r * 0.14, r * 0.62);
  ctx.lineTo(r * 0.42, r * 0.52);
  ctx.stroke();
}

function drawCharon(ctx: CanvasRenderingContext2D, r: number): void {
  fillSphereGradient(ctx, r, '#cfd2d6', '#91969e', '#52565e');
  // Iconic Mordor Macula crimson-brown tholin polar cap
  const g = ctx.createRadialGradient(0, -r * 0.85, r * 0.08, 0, -r * 0.72, r * 0.62);
  g.addColorStop(0, 'rgba(138, 46, 36, 0.92)');
  g.addColorStop(0.65, 'rgba(156, 68, 50, 0.65)');
  g.addColorStop(1, 'rgba(156, 68, 50, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(-r, -r, r * 2, r * 1.1);
  // Serenity Chasma equatorial canyon
  ctx.strokeStyle = 'rgba(54, 58, 66, 0.72)';
  ctx.lineWidth = Math.max(1.2, r * 0.055);
  ctx.beginPath();
  ctx.moveTo(-r * 0.78, r * 0.16);
  ctx.quadraticCurveTo(0, r * 0.26, r * 0.78, r * 0.1);
  ctx.stroke();
}
