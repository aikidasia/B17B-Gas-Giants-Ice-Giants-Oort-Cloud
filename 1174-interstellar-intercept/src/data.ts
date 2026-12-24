import type {
  EncyclopediaEntry,
  ExplainerCard,
  MissionData,
  PaintTheme,
  PaintThemeId,
} from './types';

export const PAINT_THEMES: Record<PaintThemeId, PaintTheme> = {
  cyan: {
    id: 'cyan',
    name: 'Deep Cyan Telemetry',
    description: 'Standard observatory radar palette with crisp cyan arcs.',
    unlockScore: 0,
    cssClass: 'theme-cyan',
    primaryHex: 0x22d3ee,
    secondaryHex: 0xf59e0b,
    gridHex: 0x38bdf8,
    hyperbolaHex: 0x22d3ee,
    ellipseHex: 0xf59e0b,
    swatchColor: '#22d3ee',
    swatchSecondary: '#f59e0b',
  },
  amber: {
    id: 'amber',
    name: 'Solar Amber Flare',
    description: 'High-contrast golden solar telemetry inspired by perihelion passes.',
    unlockScore: 150,
    cssClass: 'theme-amber',
    primaryHex: 0xfbbf24,
    secondaryHex: 0x38bdf8,
    gridHex: 0xf59e0b,
    hyperbolaHex: 0xfbbf24,
    ellipseHex: 0x38bdf8,
    swatchColor: '#fbbf24',
    swatchSecondary: '#38bdf8',
  },
  violet: {
    id: 'violet',
    name: 'Pulsar Violet Array',
    description: 'Deep-space radio telescope magenta and cyan interstellar glow.',
    unlockScore: 350,
    cssClass: 'theme-violet',
    primaryHex: 0xe879f9,
    secondaryHex: 0x22d3ee,
    gridHex: 0xa855f7,
    hyperbolaHex: 0xe879f9,
    ellipseHex: 0x22d3ee,
    swatchColor: '#e879f9',
    swatchSecondary: '#22d3ee',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Astrometry',
    description: 'Classic phosphor radar green tuned for rapid comet tracking.',
    unlockScore: 550,
    cssClass: 'theme-emerald',
    primaryHex: 0x34d399,
    secondaryHex: 0xfbbf24,
    gridHex: 0x10b981,
    hyperbolaHex: 0x34d399,
    ellipseHex: 0xfbbf24,
    swatchColor: '#34d399',
    swatchSecondary: '#fbbf24',
  },
};

export const TUTORIAL_STEPS: ExplainerCard[] = [
  {
    id: 'tut_1',
    badge: 'INTERACTIVE TUTORIAL · 1 OF 3',
    title: 'Welcome to the Coordinate Radar Plotter',
    body: 'You are an Interstellar Object Tracker! The glowing golden star in the center is our Sun, and each dashed ring measures 1 Astronomical Unit (1 AU = Earth’s distance from the Sun).',
    analogy: 'Think of the radar like a top-down map of our Solar System neighborhood—watching for visitors passing through!',
  },
  {
    id: 'tut_2',
    badge: 'INTERACTIVE TUTORIAL · 2 OF 3',
    title: 'Eccentricity (e): Bound vs. Interstellar',
    body: 'Eccentricity (e) measures how stretched an orbit is. If e is less than 1 (e < 1), the object is trapped in a closed loop around the Sun. If e is greater than 1 (e > 1), its path is an open Hyperbola—it came from another star!',
    analogy: 'Analogy: Roll a marble gently into a bowl (e < 1) and it loops forever. Roll it super fast (e > 1) and it curves around once and shoots right out!',
    formula: 'e < 1.00 = Bound Ellipse  |  e > 1.00 = Interstellar Hyperbola',
  },
  {
    id: 'tut_3',
    badge: 'INTERACTIVE TUTORIAL · 3 OF 3',
    title: 'Plot, Scan, and Scramble the Interceptor',
    body: 'Every mission has 3 quick steps: (1) Fit the glowing orbital arc to the radar blips, (2) Run a Spectroscopic Ice Scan to test scientific hypotheses, and (3) Fly the Comet Interceptor probe to capture close-up data while dodging micro-meteoroids!',
    analogy: 'Real-world link: Space agencies are building a real Comet Interceptor probe to wait in space and chase future interstellar visitors!',
  },
];

export const CONCEPT_EXPLAINERS: Record<string, ExplainerCard> = {
  plot_basics: {
    id: 'plot_basics',
    badge: 'NEW CONCEPT · PERIHELION & DOPPLER SHIFT',
    title: 'Fitting the Orbit & Reading Doppler Arrows',
    body: 'Slide Eccentricity (e) and Perihelion (q, the closest point to the Sun) until your glowing dashed arc lines up with the observed radar blips. Notice the colored velocity arrow: blue means moving toward the Sun (faster), and orange-red means moving away!',
    analogy: 'Doppler Shift is just like a siren changing pitch as an ambulance passes—except astronomers measure shifts in starlight to clock an object’s speed!',
    formula: 'Perihelion (q) = Closest approach to the Sun in AU',
  },
  scan_outgassing: {
    id: 'scan_outgassing',
    badge: 'NEW CONCEPT · SPECTROSCOPY & OUTGASSING',
    title: 'Testing Non-Gravitational Outgassing',
    body: 'When sunlight warms frozen gases on a comet or interstellar visitor, the ice turns directly into gas jets—a process called Outgassing. Those jets act like tiny rocket thrusters! A Spectroscopic Scan splits reflected light into a chemical fingerprint to see what gases are present.',
    analogy: 'Analogy: Outgassing is like letting go of an untied balloon—escaping gas gently pushes the object off a gravity-only track.',
  },
  intercept_probe: {
    id: 'intercept_probe',
    badge: 'NEW SYSTEM · COMET INTERCEPTOR PROBE',
    title: 'Scramble the Rapid-Response Probe!',
    body: 'Steer your probe from Earth’s orbit (1 AU) into the pulsing ring around the visitor before it escapes past the outer radar ring! Hold inside the ring for 1 second to complete the Data Lock while dodging micro-meteoroid swarms.',
    analogy: 'Controls: Use WASD / Arrow Keys or Click & Drag directly on the radar to fly. Press SPACE (or tap ION BOOST) for a quick thruster burst!',
  },
  borisov_intro: {
    id: 'borisov_intro',
    badge: 'MISSION 02 BRIEFING · 2I/BORISOV (2019)',
    title: 'An Unmistakable Interstellar Comet!',
    body: 'Unlike mysterious, dry-looking ’Oumuamua, our second interstellar visitor—Comet 2I/Borisov—arrived on an extreme hyperbolic path (e > 2.2) with a bright, glowing icy coma and tail!',
    analogy: 'Compare its orbit and chemical fingerprint with ’Oumuamua to see how different two visitors from other star systems can be.',
  },
  bound_contrast: {
    id: 'bound_contrast',
    badge: 'MISSION 03 BRIEFING · BOUND VS. UNBOUND',
    title: 'Spot the Solar System Resident!',
    body: 'Not every fast comet comes from another star! Watch the radar blips carefully: if the curve bends back into a closed oval (e < 1), this comet belongs to our own Solar System.',
    analogy: 'Real astronomers check e < 1 vs. e > 1 first whenever a new object appears on sky-survey telescopes!',
  },
};

export const ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  {
    id: 'log_oumuamua',
    category: 'INTERSTELLAR VISITOR · 2017',
    title: "1I/'Oumuamua (e = 1.20)",
    summary:
      'Discovered by the Pan-STARRS telescope in Hawaii, ’Oumuamua (“scout” in Hawaiian) was the first known interstellar object to pass through our Solar System. It tumbled end-over-end, looked elongated (~400 m long), and showed a mysterious extra push away from the Sun without a visible dust tail.',
    realWorld:
      'Leading studies suggest trapped hydrogen (H₂) or nitrogen (N₂) ice gently outgassed in sunlight, acting like an invisible thruster.',
  },
  {
    id: 'log_borisov',
    category: 'INTERSTELLAR COMET · 2019',
    title: 'Comet 2I/Borisov (e = 3.36)',
    summary:
      'Spotted by amateur astronomer Gennady Borisov, 2I/Borisov was the first clearly active interstellar comet. It boasted a frosty coma and tail packed with Carbon Monoxide (CO) and water ice (H₂O).',
    realWorld:
      'Its extra-high CO gas ratio hints that it formed in a very cold outer region of another star’s planet-forming disk.',
  },
  {
    id: 'log_eccentricity',
    category: 'ORBITAL MECHANICS',
    title: 'Eccentricity (e < 1 vs. e > 1)',
    summary:
      'Eccentricity (e) describes the shape of an orbit. A circle has e = 0; stretched ovals (ellipses) have 0 < e < 1 and stay bound to the Sun. Paths with e > 1 are open hyperbolas—meaning the object moves faster than solar escape speed and leaves forever.',
    realWorld:
      'Earth’s orbit has e = 0.017 (almost a circle), while ’Oumuamua had e = 1.20 and 2I/Borisov reached e = 3.36!',
  },
  {
    id: 'log_perihelion',
    category: 'ORBITAL MECHANICS',
    title: 'Perihelion (q) & Escape Speed',
    summary:
      'Perihelion is the point where an orbiting body passes closest to the Sun. Because solar gravity pulls strongest there, comets and interstellar visitors whip around perihelion at their peak speed.',
    realWorld:
      'At perihelion (0.25 AU), ’Oumuamua rocketed past the Sun at 87.7 km/s—over 196,000 mph!',
  },
  {
    id: 'log_outgassing',
    category: 'ASTROPHYSICS',
    title: 'Outgassing & Non-Gravitational Push',
    summary:
      'When frozen volatile ices (water, CO, N₂, or H₂) warm up near the Sun, they sublimate straight from solid ice into gas. Jets of escaping gas push the object slightly faster or off its gravity-only path.',
    realWorld:
      'Astronomers also test Solar Radiation Pressure (light pushing on thin surfaces) whenever an object accelerates without a dusty tail.',
  },
  {
    id: 'log_doppler',
    category: 'OBSERVATIONAL TOOLS',
    title: 'Doppler Shift & Spectroscopy',
    summary:
      'Light waves stretch slightly redder when an object moves away (redshift) and compress slightly bluer when it approaches (blueshift). Splitting that light into a spectrum also reveals exact chemical fingerprints of ice and rock.',
    realWorld:
      'Observatories combine Doppler velocity vectors with telescope positions to calculate e and q within days of discovery.',
  },
  {
    id: 'log_interceptor',
    category: 'SPACEFLIGHT MISSION',
    title: 'Rapid-Response Comet Interceptor',
    summary:
      'Because interstellar visitors zip past so quickly, there isn’t time to build a rocket after spotting one. A rapid-response probe waits in space at Earth’s Sun-Earth L2 point, ready to fire its thrusters when a fresh target is discovered.',
    realWorld:
      'ESA and JAXA’s real Comet Interceptor mission uses this exact “wait-in-space” strategy to chase a pristine comet or interstellar visitor!',
  },
];

export const CURATED_MISSIONS: MissionData[] = [
  {
    id: 'oumuamua',
    code: 'MISSION 01',
    name: "1I/'Oumuamua",
    year: '2017',
    spriteKey: 'oumuamua',
    orbitClass: 'interstellar',
    eccentricity: 1.20,
    perihelionAU: 0.45,
    omegaRad: -0.65,
    direction: 1,
    tumbleRate: 2.2,
    hasComa: false,
    hasNonGravPush: true,
    scanSubtitle: "Measure 'Oumuamua's faint light spectrum and unusual acceleration",
    anomalyBadge: 'NON-GRAV PUSH · NO DUST TAIL',
    spectrum: [
      { label: 'H₂ / N₂ Ice', percent: 76, color: '#22d3ee' },
      { label: 'Non-Grav Push', percent: 84, color: '#f59e0b' },
      { label: 'H₂O Dust Tail', percent: 8, color: '#64748b' },
      { label: 'CO Gas Coma', percent: 12, color: '#818cf8' },
      { label: 'Reddish Rock', percent: 68, color: '#fb7185' },
    ],
    hypothesisQuestion:
      "’Oumuamua sped up slightly leaving the Sun, yet telescopes saw no dusty comet tail. Which hypothesis best fits the spectroscopic scan?",
    hypotheses: [
      {
        id: 'h_ice',
        title: 'H₂ / N₂ Volatile Ice Outgassing',
        detail: 'Invisible trapped hydrogen or nitrogen ice sublimated in sunlight, creating a gentle rocket push.',
        isCorrect: true,
        feedback:
          'Spot on! High H₂/N₂ volatile ice + non-gravitational push with almost no dust matches leading astrophysical models of ’Oumuamua!',
      },
      {
        id: 'h_sail',
        title: 'Solar Radiation Pressure (Light Sail)',
        detail: 'Sunlight pushing directly on an ultra-thin, pancake-like body.',
        isCorrect: true,
        isPartial: true,
        feedback:
          'Interesting! Astronomers genuinely debated solar radiation pressure too—it works if the object is paper-thin, though invisible H₂/N₂ ice outgassing is the leading natural explanation. Telemetry accepted!',
      },
      {
        id: 'h_grav',
        title: 'Purely Solar Gravity Only',
        detail: 'No extra forces at all—only the Sun’s gravity shaped its path.',
        isCorrect: false,
        feedback:
          'Check the orange Non-Grav Push bar (84%)! Gravity alone cannot explain the extra outward acceleration measured by telescopes. Try another hypothesis!',
      },
    ],
    unlockLogIds: ['log_oumuamua', 'log_eccentricity', 'log_outgassing'],
    summaryText:
      "You plotted ’Oumuamua’s unmistakable hyperbolic path (e = 1.20), analyzed its invisible outgassing push, and intercepted close-up tumbling imagery!",
    meteoroidCount: 5,
    targetSpeedFactor: 0.95,
  },
  {
    id: 'borisov',
    code: 'MISSION 02',
    name: 'Comet 2I/Borisov',
    year: '2019',
    spriteKey: 'borisov',
    orbitClass: 'interstellar',
    eccentricity: 2.30,
    perihelionAU: 1.15,
    omegaRad: 0.55,
    direction: -1,
    tumbleRate: 0.3,
    hasComa: true,
    hasNonGravPush: true,
    scanSubtitle: 'Inspect 2I/Borisov’s bright glowing coma and icy tail chemistry',
    anomalyBadge: 'HYPERBOLIC ICY COMET · HIGH CO',
    spectrum: [
      { label: 'CO Gas Coma', percent: 92, color: '#38bdf8' },
      { label: 'H₂O Water Ice', percent: 78, color: '#22d3ee' },
      { label: 'CN Cyanogen', percent: 64, color: '#e879f9' },
      { label: 'Silicate Dust', percent: 55, color: '#fbbf24' },
      { label: 'Metallic Core', percent: 18, color: '#94a3b8' },
    ],
    hypothesisQuestion:
      '2I/Borisov shows a bright coma packed with Carbon Monoxide (CO) and Water Ice on a steep e > 2 hyperbola. What does this reveal?',
    hypotheses: [
      {
        id: 'b_comet',
        title: 'Cold-Disk Interstellar Comet Outgassing',
        detail: 'Formed in a freezing outer disk around another star, preserving lots of CO ice that boils off near our Sun.',
        isCorrect: true,
        feedback:
          'Correct! The huge CO and H₂O peaks prove 2I/Borisov is a pristine icy comet ejected from a cold region of another star system!',
      },
      {
        id: 'b_rock',
        title: 'Dry Metallic Inner-Belt Asteroid',
        detail: 'A solid iron-stone asteroid with no frozen gases.',
        isCorrect: false,
        feedback:
          'Look at the CO (92%) and H₂O (78%) bars—this visitor is bursting with volatile ices, not a dry metal rock!',
      },
      {
        id: 'b_captured',
        title: 'Bound Local Comet (e < 1)',
        detail: 'A regular Solar System comet looping gently around the Sun.',
        isCorrect: false,
        feedback:
          'Remember Phase 1! Its eccentricity is far above 1.0, meaning it is moving way too fast to be bound to our Sun.',
      },
    ],
    unlockLogIds: ['log_borisov', 'log_doppler', 'log_interceptor'],
    summaryText:
      'Comet 2I/Borisov’s cold-disk CO ice signature and blazing hyperbolic escape trajectory are now archived in your Planetary Encyclopedia!',
    meteoroidCount: 7,
    targetSpeedFactor: 1.08,
  },
  {
    id: 'bound_comet',
    code: 'MISSION 03',
    name: 'C/2026-K2 Sol-Runner',
    year: '2026',
    spriteKey: 'borisov',
    orbitClass: 'bound',
    eccentricity: 0.65,
    perihelionAU: 0.70,
    omegaRad: -1.35,
    direction: 1,
    tumbleRate: 0.35,
    hasComa: true,
    hasNonGravPush: false,
    scanSubtitle: 'Compare a bound Solar System comet against interstellar visitors',
    anomalyBadge: 'BOUND ELLIPSE · WATER-RICH',
    spectrum: [
      { label: 'H₂O Water Ice', percent: 88, color: '#22d3ee' },
      { label: 'Silicate Dust', percent: 72, color: '#fbbf24' },
      { label: 'CO Gas Coma', percent: 26, color: '#818cf8' },
      { label: 'CN Cyanogen', percent: 34, color: '#e879f9' },
      { label: 'Non-Grav Push', percent: 22, color: '#f59e0b' },
    ],
    hypothesisQuestion:
      'This comet has e = 0.65 (closed ellipse) and mostly Water Ice with lower CO than 2I/Borisov. What is its origin?',
    hypotheses: [
      {
        id: 'c_bound',
        title: 'Bound Solar System Periodic Comet',
        detail: 'Gravity holds it in a repeating elliptical loop around our Sun, warming its water ice each pass.',
        isCorrect: true,
        feedback:
          'Exact match! With e < 1 and classic Solar System water-ice ratios, this comet is a returning local resident!',
      },
      {
        id: 'c_inter',
        title: 'Unbound Interstellar Rogue',
        detail: 'Escaping the Solar System forever on a hyperbola.',
        isCorrect: false,
        feedback:
          'Check its eccentricity (e = 0.65)! Any orbit with e < 1 stays gravitationally bound to the Sun.',
      },
      {
        id: 'c_sail',
        title: 'Artificial Reflective Probe',
        detail: 'A dustless metallic foil pushed purely by sunlight.',
        isCorrect: false,
        feedback:
          'Strong H₂O ice (88%) and silicate dust (72%) are classic signatures of a natural icy comet!',
      },
    ],
    unlockLogIds: ['log_perihelion'],
    summaryText:
      'Great contrast study! Comparing bound elliptical comets (e < 1) with hyperbolic visitors (e > 1) sharpens real-world sky-survey tracking.',
    meteoroidCount: 8,
    targetSpeedFactor: 1.0,
  },
];

const PROC_NAMES_INTER = ['3I/Vega-Drift', '4I/Lyra-Shard', '5I/Cygnus-Wisp', '6I/Altair-Runner', '7I/Sirius-Frost'];
const PROC_NAMES_BOUND = ['P/2027-A4', 'C/2028-M9', 'P/2029-V2', 'C/2030-R7'];

export function generateProceduralMission(missionNumber: number): MissionData {
  const isInterstellar = missionNumber % 3 !== 0;
  const seed = missionNumber * 7919;
  const rand = (offset: number) => {
    const x = Math.sin(seed + offset * 131.7) * 10000;
    return x - Math.floor(x);
  };

  const e = isInterstellar
    ? Number((1.24 + rand(1) * 1.16).toFixed(2))
    : Number((0.40 + rand(1) * 0.44).toFixed(2));
  const q = Number((0.45 + rand(2) * 1.15).toFixed(2));
  const omega = (rand(3) * 2 - 1) * Math.PI * 0.85;
  const direction: 1 | -1 = rand(4) > 0.5 ? 1 : -1;
  const isIcy = rand(5) > 0.42;

  const name = isInterstellar
    ? PROC_NAMES_INTER[(missionNumber - 4) % PROC_NAMES_INTER.length]
    : PROC_NAMES_BOUND[(missionNumber - 4) % PROC_NAMES_BOUND.length];

  return {
    id: `proc_${missionNumber}`,
    code: `MISSION ${String(missionNumber).padStart(2, '0')}`,
    name,
    year: String(2026 + missionNumber),
    spriteKey: isIcy ? 'borisov' : 'oumuamua',
    orbitClass: isInterstellar ? 'interstellar' : 'bound',
    eccentricity: e,
    perihelionAU: q,
    omegaRad: omega,
    direction,
    tumbleRate: isIcy ? 0.35 : 2.1,
    hasComa: isIcy,
    hasNonGravPush: isInterstellar && !isIcy,
    scanSubtitle: `Analyze ${name}'s spectroscopic signature and orbital energy`,
    anomalyBadge: isInterstellar
      ? isIcy
        ? 'HYPERBOLIC ICY COMET'
        : 'HYPERBOLIC TUMBLER'
      : 'BOUND ELLIPTICAL TRACK',
    spectrum: isIcy
      ? [
          { label: 'H₂O Water Ice', percent: Math.round(70 + rand(6) * 24), color: '#22d3ee' },
          { label: 'CO Gas Coma', percent: Math.round((isInterstellar ? 72 : 25) + rand(7) * 20), color: '#38bdf8' },
          { label: 'Silicate Dust', percent: Math.round(45 + rand(8) * 30), color: '#fbbf24' },
          { label: 'CN Cyanogen', percent: Math.round(35 + rand(9) * 35), color: '#e879f9' },
        ]
      : [
          { label: 'H₂ / N₂ Ice', percent: Math.round(65 + rand(6) * 25), color: '#22d3ee' },
          { label: 'Non-Grav Push', percent: Math.round(68 + rand(7) * 22), color: '#f59e0b' },
          { label: 'Reddish Rock', percent: Math.round(60 + rand(8) * 25), color: '#fb7185' },
          { label: 'H₂O Dust Tail', percent: Math.round(6 + rand(9) * 14), color: '#64748b' },
        ],
    hypothesisQuestion: isInterstellar
      ? isIcy
        ? `${name} is on an unbound hyperbola (e = ${e.toFixed(2)}) with strong CO and H₂O ice peaks. What is it?`
        : `${name} is tumbling on an unbound hyperbola (e = ${e.toFixed(2)}) with a non-gravitational push and no dust tail. Best explanation?`
      : `${name} follows a closed orbit (e = ${e.toFixed(2)}) with steady water-ice outgassing. How should we classify it?`,
    hypotheses: isInterstellar
      ? isIcy
        ? [
            {
              id: 'p_ok',
              title: 'Interstellar Icy Comet (e > 1)',
              detail: 'Active frozen gases from another star system escaping the Sun.',
              isCorrect: true,
              feedback: `Confirmed! ${name} is an active interstellar comet passing through our Solar System!`,
            },
            {
              id: 'p_no1',
              title: 'Bound Inner-Belt Asteroid (e < 1)',
              detail: 'A dry local rock in a circular orbit.',
              isCorrect: false,
              feedback: 'Look at both e > 1 and the high volatile ice peaks—try again!',
            },
          ]
        : [
            {
              id: 'p_ok',
              title: 'Volatile-Ice Interstellar Tumbler (e > 1)',
              detail: 'Unbound visitor gently accelerated by invisible H₂/N₂ ice outgassing.',
              isCorrect: true,
              feedback: `Confirmed! ${name} shows ’Oumuamua-like tumbling and invisible volatile outgassing!`,
            },
            {
              id: 'p_no1',
              title: 'Gravity-Only Bound Planetoid',
              detail: 'Trapped around the Sun with zero outgassing.',
              isCorrect: false,
              feedback: 'Both e > 1 and the high Non-Grav Push bar rule out a bound gravity-only rock!',
            },
          ]
      : [
          {
            id: 'p_ok',
            title: 'Bound Periodic Solar System Comet (e < 1)',
            detail: 'Gravitationally bound to the Sun on a repeating elliptical loop.',
            isCorrect: true,
            feedback: `Exact! With e = ${e.toFixed(2)} < 1, ${name} stays in our Solar System!`,
          },
          {
            id: 'p_no1',
            title: 'Unbound Hyperbolic Visitor (e > 1)',
            detail: 'Moving above escape speed from another star.',
            isCorrect: false,
            feedback: 'Remember: e < 1 means a closed, bound ellipse around our Sun!',
          },
        ],
    unlockLogIds: [],
    summaryText: `Telemetry captured for ${name} (e = ${e.toFixed(2)}, q = ${q.toFixed(2)} AU). Deep-space catalog updated!`,
    meteoroidCount: Math.min(12, 6 + Math.floor(missionNumber / 2)),
    targetSpeedFactor: Math.min(1.35, 1.0 + (missionNumber - 3) * 0.05),
  };
}
