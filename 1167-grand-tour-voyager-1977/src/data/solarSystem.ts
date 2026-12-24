import { PlanetConfig, PlanetId, LegTarget } from '../types';

export const LAUNCH_YEAR = 1977.63; // Aug 20, 1977
export const INTERSTELLAR_WORLD_RADIUS = 458;
export const MU_SUN = 520000; // Tuned heliocentric gravity constant in display-world units^3 / yr^2

export const BASE_BUS_WATTS = 110;
export const SUBSYSTEM_WATTS = {
  cameras: 120,
  science: 100,
  transmitter: 140,
  heater: 90,
} as const;

export const PLANETS: PlanetConfig[] = [
  {
    id: 'earth',
    name: 'Earth',
    au: 1.0,
    worldRadius: 72,
    periodYears: 1.0,
    flybyYear: LAUNCH_YEAR,
    flybyAngleRad: (135 * Math.PI) / 180,
    soiRadius: 22,
    spriteKey: 'earth',
    displaySize: 28,
    colorHex: 0x5ec2c6,
    accentCss: '#5ec2c6',
    gravityBoostKmS: 0,
    discoveries: ['Titan IIIE-Centaur Launch Injection'],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    au: 5.2,
    worldRadius: 152,
    periodYears: 11.86,
    flybyYear: 1979.52, // Jul 1979
    flybyAngleRad: (40 * Math.PI) / 180,
    soiRadius: 42,
    spriteKey: 'jupiter',
    displaySize: 54,
    colorHex: 0xf4b942,
    accentCss: '#f4b942',
    gravityBoostKmS: 10.2,
    discoveries: [
      'Great Red Spot Storm Mosaic',
      'Active Volcanoes on Io',
      'Europa Cracked Ice Crust',
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    au: 9.54,
    worldRadius: 232,
    periodYears: 29.46,
    flybyYear: 1981.65, // Aug 1981
    flybyAngleRad: (-22 * Math.PI) / 180,
    soiRadius: 42,
    spriteKey: 'saturn',
    displaySize: 66,
    colorHex: 0xf4d58d,
    accentCss: '#f4d58d',
    gravityBoostKmS: 9.4,
    discoveries: [
      'Braided F-Ring & Dark Spokes',
      'Enceladus Smooth Ice Plains',
      'Titan Dense Nitrogen Haze',
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    au: 19.19,
    worldRadius: 318,
    periodYears: 84.01,
    flybyYear: 1986.06, // Jan 1986
    flybyAngleRad: (-92 * Math.PI) / 180,
    soiRadius: 40,
    spriteKey: 'uranus',
    displaySize: 44,
    colorHex: 0x7bdff2,
    accentCss: '#7bdff2',
    gravityBoostKmS: 6.8,
    discoveries: [
      '10 New Moons & Faint Rings',
      '59° Tilted Magnetic Field',
      'Miranda Giant Ice Cliffs',
    ],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    au: 30.07,
    worldRadius: 404,
    periodYears: 164.79,
    flybyYear: 1989.65, // Aug 1989
    flybyAngleRad: (-152 * Math.PI) / 180,
    soiRadius: 42,
    spriteKey: 'neptune',
    displaySize: 44,
    colorHex: 0x5c80ff,
    accentCss: '#7fa1ff',
    gravityBoostKmS: 5.5,
    discoveries: [
      'Great Dark Spot Supersonic Winds',
      'Triton Nitrogen Ice Geysers',
      'Faint Adams Ring Arcs',
    ],
  },
];

export const PLANET_BY_ID: Record<PlanetId, PlanetConfig> = {
  earth: PLANETS[0],
  jupiter: PLANETS[1],
  saturn: PLANETS[2],
  uranus: PLANETS[3],
  neptune: PLANETS[4],
};

export const GRAND_TOUR_SEQUENCE: LegTarget[] = [
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'interstellar',
];

/** Counter-clockwise orbital angle of a planet at a given mission year (screen-space: -y is up). */
export function getPlanetAngle(planet: PlanetConfig, year: number): number {
  const omega = -(2 * Math.PI) / planet.periodYears;
  return planet.flybyAngleRad + omega * (year - planet.flybyYear);
}

export function getPlanetPosition(planet: PlanetConfig, year: number): { x: number; y: number } {
  const angle = getPlanetAngle(planet, year);
  return {
    x: Math.cos(angle) * planet.worldRadius,
    y: Math.sin(angle) * planet.worldRadius,
  };
}

/** Piecewise-linear smooth mapping from display world radius to Astronomical Units (AU). */
const RADIUS_KNOTS: Array<[number, number]> = [
  [0, 0],
  [72, 1.0],
  [152, 5.2],
  [232, 9.54],
  [318, 19.19],
  [404, 30.07],
  [458, 36.0],
];

export function worldRadiusToAU(r: number): number {
  if (r <= 0) return 0;
  for (let i = 0; i < RADIUS_KNOTS.length - 1; i++) {
    const [r0, a0] = RADIUS_KNOTS[i];
    const [r1, a1] = RADIUS_KNOTS[i + 1];
    if (r <= r1) {
      const t = (r - r0) / (r1 - r0);
      return a0 + t * (a1 - a0);
    }
  }
  const [rLast, aLast] = RADIUS_KNOTS[RADIUS_KNOTS.length - 1];
  return aLast + (r - rLast) * 0.12;
}

/** Real astronomical one-way light-time delay in minutes (1 AU ≈ 8.317 light-minutes). */
export function computeLightDelayMinutes(
  vx: number,
  vy: number,
  earthX: number,
  earthY: number,
): number {
  const rV = Math.hypot(vx, vy);
  const auV = worldRadiusToAU(rV);
  const angV = Math.atan2(vy, vx);
  const angE = Math.atan2(earthY, earthX);
  // Law of cosines in true AU space between Earth (1 AU) and Voyager (auV)
  const distAU = Math.sqrt(
    Math.max(0.01, 1 + auV * auV - 2 * auV * Math.cos(angV - angE)),
  );
  return distAU * 8.317;
}

export function formatLightDelay(minutes: number): string {
  if (minutes < 60) {
    const m = Math.floor(minutes);
    const s = Math.round((minutes - m) * 60);
    return `${m}m ${String(s).padStart(2, '0')}s`;
  }
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes - h * 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function formatMissionDate(yearFloat: number): string {
  const y = Math.floor(yearFloat);
  const mIdx = Math.min(11, Math.max(0, Math.floor((yearFloat - y) * 12)));
  return `${MONTH_NAMES[mIdx]} ${y}`;
}

/** Realistic Voyager 2 RTG electrical output (starts ~470 W in 1977, decays ~9.5 W/yr in game pacing so power budgeting becomes engaging by Saturn/Uranus/Neptune). */
export function computeRtgWatts(missionYear: number): number {
  const elapsed = Math.max(0, missionYear - LAUNCH_YEAR);
  return Math.max(310, Math.round(470 - elapsed * 10.5));
}
