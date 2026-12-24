import type { DiveConfig, EducationalConcept } from '../types';

export const CONCEPTS: Record<string, EducationalConcept> = {
  gap_and_shield: {
    id: 'gap_and_shield',
    kicker: 'DIVE 01 • ORBITAL MECHANICS & SHIELDING',
    title: 'Threading the 2,000-km Gap with a Dish Shield',
    body: 'After 13 years exploring Saturn, Cassini used one last gravity assist from the giant moon Titan to dive into the unexplored 2,000-km gap between Saturn’s cloud tops and its innermost D-ring. Because tiny ice particles fly at over 120,000 km/h, flight controllers turn Cassini’s 4-meter white High-Gain Antenna dish forward like an umbrella to shield the delicate instruments behind it!',
    realWorld: 'Real NASA/ESA engineers at JPL commanded Cassini’s "ram-direction" shielding on its riskiest ring-plane crossings, listening with the Deep Space Network as microscopic dust grains pinged off the dish.',
    term: 'High-Gain Antenna (HGA) Shield',
    shortDef: 'Cassini’s large white dish antenna, normally used to radio Earth, doubled as a protective shield against high-speed ring dust.'
  },
  gravity_weighing: {
    id: 'gravity_weighing',
    kicker: 'DIVE 02 • DOPPLER GRAVITY SCIENCE',
    title: 'How Do You Weigh Saturn’s Rings Without a Scale?',
    body: 'By flying BETWEEN Saturn and its rings, Cassini feels Saturn’s huge gravity pulling downward and the rings’ subtle gravity pulling upward! Stay inside the glowing golden Gravity Science band so the analog needle locks in the green zone. That tiny tug shifts Cassini’s radio frequency—letting scientists calculate the exact mass and age of the rings.',
    realWorld: 'Using Doppler shift measurements on Earth’s Deep Space Network antennas, Cassini revealed Saturn’s rings weigh about 1.54 × 10¹⁹ kg—roughly 40% of the icy moon Mimas—proving the rings are surprisingly young!',
    term: 'Doppler Gravity Science',
    shortDef: 'Measuring tiny changes in a spacecraft’s speed via radio waves to calculate the mass of nearby planets and rings.'
  },
  magnetic_storms: {
    id: 'magnetic_storms',
    kicker: 'DIVE 03 • MAGNETOSPHERE & AURORAS',
    title: 'Watch Out for Shiftable Magnetic Storms!',
    body: 'Saturn’s rapid spin generates powerful magnetic storms and glowing purple-pink auroral currents right inside the ring gap. Flying through a magnetic storm band scrambles telemetry readings (making the analog needle jitter) and nudges your spacecraft’s orientation. Steer around the storm gaps or gently counter-steer your dish to stay locked!',
    realWorld: 'Cassini’s Magnetometer (MAG) discovered that Saturn’s magnetic axis is aligned to within 0.01° of its spin axis—a mystery planetary scientists still study today.',
    term: 'Magnetic Storm / Aurora',
    shortDef: 'Streams of electrically charged particles trapped by Saturn’s magnetic field that cause radio static and instrument interference.'
  },
  atmospheric_drag: {
    id: 'atmospheric_drag',
    kicker: 'DIVE 05 • UPPER ATMOSPHERE & DRAG',
    title: 'Skimming Saturn’s Golden Cloud Tops',
    body: 'As the proximal dives tighten, Cassini skims closer to Saturn’s hydrogen-and-helium upper atmosphere. Dipping too low creates atmospheric drag that pushes the spacecraft and heats the hull, while climbing too high scrapes dense D-ring ice chunks. Smooth, small adjustments keep you safe in the corridor.',
    realWorld: 'During the final 5 orbits, Cassini’s thrusters had to fire continuously just to keep the spacecraft from tumbling in Saturn’s thin upper atmosphere—directly sampling Saturn’s air for the first time!',
    term: 'Atmospheric Drag',
    shortDef: 'Friction caused by gas molecules hitting a spacecraft as it dips into a planet’s upper atmosphere.'
  },
  dsn_attitude: {
    id: 'dsn_attitude',
    kicker: 'DIVE 10 • DEEP SPACE NETWORK & ATTITUDE',
    title: 'Reaction Wheels & Deep Space Telemetry',
    body: 'Saturn is over 1.4 billion kilometers from Earth—radio signals take nearly 80 minutes to travel one way! Cassini cannot be joystick-flown live from Earth. Instead, engineers upload precise attitude sequences days in advance so its reaction wheels and thrusters automatically pivot the HGA shield on cue.',
    realWorld: 'NASA’s Deep Space Network (giant 70-meter dishes in California, Spain, and Australia) tracked Cassini’s whisper-quiet 20-watt radio signal across the Solar System.',
    term: 'Deep Space Network (DSN)',
    shortDef: 'NASA’s worldwide array of giant radio dishes that communicate with spacecraft billions of kilometers away.'
  },
  planetary_protection: {
    id: 'planetary_protection',
    kicker: 'DIVE 22 • THE GRAND FINALE • SEPT 15, 2017',
    title: 'Final Plunge: Protecting Enceladus’s Ocean',
    body: 'Cassini is nearly out of fuel. Earlier in the mission, it discovered geysers of liquid water erupting from a warm underground ocean on Saturn’s icy moon Enceladus—a prime place to search for extraterrestrial life! To guarantee Cassini can NEVER accidentally crash into and contaminate Enceladus, guide it on one final intentional plunge into Saturn’s golden atmosphere while streaming last-second science data!',
    realWorld: 'On September 15, 2017, Cassini plunged into Saturn at 113,000 km/h, fighting atmospheric torque with its thrusters to keep its antenna pointed at Earth until the very last second before vaporizing like a meteor.',
    term: 'Planetary Protection',
    shortDef: 'International space safety rules preventing Earth microbes on spacecraft from contaminating potentially habitable moons like Enceladus.'
  }
};

export const GLOSSARY_LIST: EducationalConcept[] = Object.values(CONCEPTS);

const DIVE_TITLES: Array<[string, string]> = [
  ['Titan Swingby Entry', 'First crossing of the unexplored 2,000-km gap'],
  ['First Gravity Pass', 'Measuring the subtle tug of Saturn’s rings'],
  ['Auroral Current', 'First encounter with shiftable magnetic storms'],
  ['D-Ring Fringe', 'Dense micro-meteoroid dust band along the inner ring'],
  ['Cloud-Top Skim', 'Feeling the faint breath of Saturn’s upper atmosphere'],
  ['Hexagon Horizon', 'Swooping past Saturn’s jet-stream cloud deck'],
  ['Ring-Plane Shear', 'Angled ice streams sweep across the corridor'],
  ['Magnetosphere Pulse', 'Dual auroral bands scramble gravity telemetry'],
  ['Inner Halo Dust', 'High-velocity crystal sheets test HGA alignment'],
  ['DSN Lock Run', 'Long-baseline gravity scan for NASA’s Deep Space Network'],
  ['Mid-Campaign Tightening', 'Corridor narrows as periapsis drops deeper'],
  ['Twin Storm Alley', 'Rapid magnetic shifts demand calm attitude control'],
  ['Golden Arch Grazing', 'Precision flight beneath luminous D-ring ringlets'],
  ['Doppler Peak Pass', 'Peak gravitational sensitivity between planet and rings'],
  ['Charged Dust Veil', 'Electrified ring dust paired with auroral static'],
  ['Deep Periapsis I', 'Entering the final seven ultra-close proximal orbits'],
  ['Deep Periapsis II', 'Atmospheric haze thickens along the lower boundary'],
  ['Atmosphere Sniff I', 'Sampling hydrogen & helium while shielding from dust'],
  ['Atmosphere Sniff II', 'Tightest stable orbit before the final plunge'],
  ['Ring Mass Convergence', 'Locking in the final ring-mass decimal digits'],
  ['Penultimate Orbit', 'One last gravity pass before the Grand Finale'],
  ['The Grand Finale', 'Intentional plunge into Saturn to protect Enceladus!']
];

export const DIVE_CONFIGS: DiveConfig[] = DIVE_TITLES.map(([title, subtitle], idx) => {
  const id = idx + 1;
  const t = (id - 1) / 21; // 0.0 on Dive 1 -> 1.0 on Dive 22
  const isFinale = id === 22;

  let conceptId: string | undefined;
  if (id === 1) conceptId = 'gap_and_shield';
  else if (id === 2) conceptId = 'gravity_weighing';
  else if (id === 3) conceptId = 'magnetic_storms';
  else if (id === 5) conceptId = 'atmospheric_drag';
  else if (id === 10) conceptId = 'dsn_attitude';
  else if (id === 22) conceptId = 'planetary_protection';

  return {
    id,
    title,
    subtitle,
    gapRatio: isFinale ? 0.44 : Math.max(0.32, 0.54 - t * 0.21),
    durationSec: id === 1 ? 22 : isFinale ? 24 : 18 + Math.round(t * 6),
    scrollSpeed: 210 + t * 145,
    dustInterval: id === 1 ? 1.45 : Math.max(0.48, 1.25 - t * 0.72),
    dustSpeedMult: 0.9 + t * 0.55,
    curveAmp: id === 1 ? 0.035 : Math.min(0.115, 0.045 + t * 0.07),
    curveFreq: 0.95 + t * 0.65,
    stormCount: id < 3 ? 0 : isFinale ? 3 : Math.min(4, 1 + Math.floor((id - 2) / 5)),
    stormIntensity: id < 3 ? 0 : Math.min(1.0, 0.35 + t * 0.65),
    isFinale,
    conceptId
  };
});

export function formatRingMassEstimate(completedCount: number): string {
  if (completedCount <= 0) return 'Scanning...';
  // Converges smoothly toward the real Cassini measurement: 1.54 × 10^19 kg
  const trueVal = 1.54;
  const uncertainty = Math.max(0.01, (1 - Math.min(22, completedCount) / 22) * 0.42);
  const est = trueVal + (completedCount % 2 === 0 ? 1 : -1) * uncertainty * 0.35;
  return `${est.toFixed(2)} ± ${uncertainty.toFixed(2)} ×10¹⁹ kg`;
}
