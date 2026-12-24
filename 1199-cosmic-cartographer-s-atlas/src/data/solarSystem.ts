import type { ChapterData, GlossaryEntry, WorldData } from '../types';

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'density',
    term: 'Density (g/cm³)',
    shortDef: 'How tightly packed a world’s matter is—measured in grams per cubic centimeter.',
    analogy: 'Liquid water is 1.00 g/cm³. A rocky planet like Earth (5.51) is like a bowling ball; Saturn (0.69) is lighter than water, like a giant beach ball!',
    accentColor: '#e8c86e',
  },
  {
    id: 'solar-wind',
    term: 'Solar Wind',
    shortDef: 'A nonstop stream of hot, charged particles blowing outward from the Sun at millions of km/h.',
    analogy: 'Like a cosmic hairdryer: near the young Sun, it blew away lightweight hydrogen and helium gas, leaving heavy rock and metal behind.',
    accentColor: '#e68a4d',
  },
  {
    id: 'frost-line',
    term: 'Frost Line',
    shortDef: 'The distance from the Sun (between Mars and Jupiter) where space becomes cold enough for water, ammonia, and methane to freeze into solid ice.',
    analogy: 'Think of a snow line on a tall mountain: below it, only bare rock survives; above it, snow and ice pile up to build huge giant planets.',
    accentColor: '#5ec9e6',
  },
  {
    id: 'jovian-shepherding',
    term: 'Jovian Shepherding',
    shortDef: 'How Jupiter’s immense gravity steers asteroids, sculpts the Asteroid Belt, and flings comets across the Solar System.',
    analogy: 'Like a giant sheepdog circling a flock—Jupiter’s gravitational tugs keep rocky debris corralled and helped deliver water-rich comets to young Earth.',
    accentColor: '#d9a05b',
  },
  {
    id: 'tidal-heating',
    term: 'Tidal Heating',
    shortDef: 'Internal warmth generated when a giant planet’s gravity repeatedly stretches and squeezes an orbiting moon.',
    analogy: 'Bend a metal paperclip back and forth rapidly and it feels warm—Jupiter does the same thing to Io and Europa, powering volcanoes and hidden oceans!',
    accentColor: '#48d6b8',
  },
  {
    id: 'cryovolcanism',
    term: 'Cryovolcanism',
    shortDef: 'Ice volcanoes that erupt freezing water, ammonia, or liquid nitrogen instead of molten rock.',
    analogy: 'Like a shaken soda bottle in deep space: underground pressure shoots icy geysers miles above moons like Enceladus and Triton.',
    accentColor: '#63d8e6',
  },
  {
    id: 'kuiper-fossils',
    term: 'Kuiper Fossils',
    shortDef: 'Ancient, frozen worlds orbiting beyond Neptune that preserve untouched ice and dust from the Solar System’s birth 4.6 billion years ago.',
    analogy: 'Like dinosaur fossils locked in amber—worlds like Charon and captured moon Triton are deep-freeze time capsules.',
    accentColor: '#9b82e6',
  },
  {
    id: 'retrograde-orbit',
    term: 'Retrograde Orbit',
    shortDef: 'An orbit that travels backward—opposite to the spin direction of its host planet.',
    analogy: 'Like a car driving the wrong way on a racetrack: Triton’s backward orbit proves Neptune captured it from the Kuiper Belt!',
    accentColor: '#c084fc',
  },
];

export const WORLDS: WorldData[] = [
  // =========================================================================
  // CHAPTER 1: WARMUP — INNER ROCKY WORLDS (4)
  // =========================================================================
  {
    id: 'mercury',
    name: 'Mercury',
    subtitle: 'Sun-Scorched Iron Core',
    chapterId: 1,
    kind: 'planet',
    zone: 'inner-rocky',
    zoneLabel: 'Inner Rocky',
    density: 5.43,
    densityNote: '2nd densest planet — giant metallic iron core',
    rings: 'None',
    atmosphere: 'Ultra-thin exosphere (O₂, Na, H₂)',
    geology: 'Caloris Basin craters & giant cooling-shrinkage cliffs (lobate scarps)',
    radiusKm: 2440,
    distanceLabel: '0.39 AU from Sun',
    systemLink: 'Intense solar wind stripped away any early gas envelope, leaving a dense metallic core wrapped in a thin rocky shell.',
    missionNote: 'Mapped by NASA’s MESSENGER; ESA/JAXA’s BepiColombo is en route.',
    accentColor: '#b8b2a6',
    orbitRing: 1,
    orbitSpeed: 0.42,
    initialAngle: 0.6,
    visualRadius: 8,
  },
  {
    id: 'venus',
    name: 'Venus',
    subtitle: 'Runaway Greenhouse World',
    chapterId: 1,
    kind: 'planet',
    zone: 'inner-rocky',
    zoneLabel: 'Inner Rocky',
    density: 5.24,
    densityNote: 'Dense silicate rock & iron core (Earth’s twin in size)',
    rings: 'None',
    atmosphere: 'Crushing 96% CO₂ with thick sulfuric acid clouds',
    geology: 'Vast basalt volcanic plains & Maxwell Montes highlands (465 °C surface)',
    radiusKm: 6052,
    distanceLabel: '0.72 AU from Sun',
    systemLink: 'Close to the Sun, greenhouse CO₂ trapped heat so strongly that any early oceans boiled away and solar wind carried the hydrogen into space.',
    missionNote: 'Radar-mapped by Magellan; upcoming DAVINCI & VERITAS missions.',
    accentColor: '#e8c47a',
    orbitRing: 2,
    orbitSpeed: 0.31,
    initialAngle: 2.3,
    visualRadius: 11,
  },
  {
    id: 'earth',
    name: 'Earth',
    subtitle: 'The Blue Ocean Biosphere',
    chapterId: 1,
    kind: 'planet',
    zone: 'inner-rocky',
    zoneLabel: 'Inner Rocky',
    density: 5.51,
    densityNote: 'Densest planet in the Solar System',
    rings: 'None',
    atmosphere: '78% Nitrogen, 21% Oxygen (shielded by magnetic field)',
    geology: 'Active plate tectonics, liquid water oceans & living biosphere',
    radiusKm: 6371,
    distanceLabel: '1.00 AU from Sun',
    systemLink: 'Earth’s strong magnetic field deflects the solar wind, while Jovian shepherding likely delivered water-rich asteroids to fill our oceans.',
    missionNote: 'Our home reference point for measuring density, AU, and habitability.',
    accentColor: '#4fa8e8',
    orbitRing: 3,
    orbitSpeed: 0.24,
    initialAngle: 4.1,
    visualRadius: 12,
  },
  {
    id: 'mars',
    name: 'Mars',
    subtitle: 'The Rusty Desert Frontier',
    chapterId: 1,
    kind: 'planet',
    zone: 'inner-rocky',
    zoneLabel: 'Inner Rocky',
    density: 3.93,
    densityNote: 'Lightest rocky planet — smaller iron core',
    rings: 'None',
    atmosphere: 'Thin 95% CO₂ (< 1% of Earth’s pressure)',
    geology: 'Olympus Mons shield volcano, Valles Marineris canyon & dry riverbeds',
    radiusKm: 3390,
    distanceLabel: '1.52 AU from Sun',
    systemLink: 'Once Mars’s magnetic field faded, the solar wind gradually eroded its thick early atmosphere, freezing its ancient lakes.',
    missionNote: 'Explored by Curiosity, Perseverance, Ingenuity, and MAVEN.',
    accentColor: '#d96b43',
    orbitRing: 4,
    orbitSpeed: 0.18,
    initialAngle: 5.4,
    visualRadius: 9.5,
  },

  // =========================================================================
  // CHAPTER 2: FROST LINE — GAS & ICE GIANTS (4)
  // =========================================================================
  {
    id: 'jupiter',
    name: 'Jupiter',
    subtitle: 'King of the Gas Giants',
    chapterId: 2,
    kind: 'planet',
    zone: 'gas-giant',
    zoneLabel: 'Gas Giant',
    density: 1.33,
    densityNote: 'Slightly denser than water — compressed hydrogen & helium',
    rings: 'Faint dusty gossamer rings',
    atmosphere: 'Hydrogen & Helium with swirling ammonia cloud bands',
    geology: 'Great Red Spot anticyclone & deep metallic hydrogen ocean',
    radiusKm: 69911,
    distanceLabel: '5.20 AU (Beyond Frost Line)',
    systemLink: 'Formed just beyond the Frost Line where abundant ice built a massive core fast—its gravity drives Jovian shepherding across the entire system.',
    missionNote: 'Studied up close by Galileo and NASA’s Juno orbiter.',
    accentColor: '#d9a05b',
    orbitRing: 5,
    orbitSpeed: 0.115,
    initialAngle: 1.0,
    visualRadius: 21,
  },
  {
    id: 'saturn',
    name: 'Saturn',
    subtitle: 'Jewel of the Ringed Worlds',
    chapterId: 2,
    kind: 'planet',
    zone: 'gas-giant',
    zoneLabel: 'Gas Giant',
    density: 0.69,
    densityNote: 'Less dense than liquid water (0.69 vs 1.00 g/cm³)!',
    rings: 'Bright, vast icy ring system with Cassini Division',
    atmosphere: 'Hydrogen & Helium with pale gold ammonia haze & polar hexagon',
    geology: 'North-pole hexagonal jet stream & fluid metallic hydrogen interior',
    radiusKm: 58232,
    distanceLabel: '9.58 AU from Sun',
    systemLink: 'Its famous rings are 99% pure water ice—shepherded by tiny moons and continuously refreshed by Enceladus’s icy plumes.',
    missionNote: 'Explored for 13 years by the NASA/ESA Cassini-Huygens mission.',
    accentColor: '#e6c98a',
    orbitRing: 6,
    orbitSpeed: 0.085,
    initialAngle: 3.5,
    visualRadius: 18,
  },
  {
    id: 'uranus',
    name: 'Uranus',
    subtitle: 'The Sideways Ice Giant',
    chapterId: 2,
    kind: 'planet',
    zone: 'ice-giant',
    zoneLabel: 'Ice Giant',
    density: 1.27,
    densityNote: 'Water, ammonia & methane ices under hydrogen gas',
    rings: '13 narrow, dark, vertically tilted rings',
    atmosphere: 'Hydrogen, Helium & ~2% Methane (pale cyan glow)',
    geology: '98° sideways axial tilt rolling on its side with extreme 42-year seasons',
    radiusKm: 25362,
    distanceLabel: '19.2 AU from Sun',
    systemLink: 'Far beyond the Frost Line, less hydrogen gas was left to grab, creating an Ice Giant rich in super-compressed water and ammonia.',
    missionNote: 'Visited once by Voyager 2 in 1986; top target for a future flagship orbiter.',
    accentColor: '#72d4e0',
    orbitRing: 7,
    orbitSpeed: 0.062,
    initialAngle: 5.1,
    visualRadius: 14.5,
  },
  {
    id: 'neptune',
    name: 'Neptune',
    subtitle: 'Supersonic Azure Giant',
    chapterId: 2,
    kind: 'planet',
    zone: 'ice-giant',
    zoneLabel: 'Ice Giant',
    density: 1.64,
    densityNote: 'Densest of all four giant planets',
    rings: '5 faint dusty rings with clumpy ring arcs',
    atmosphere: 'Hydrogen, Helium & Methane with 2,100 km/h supersonic winds',
    geology: 'High-altitude white methane cirrus clouds & transient dark storms',
    radiusKm: 24622,
    distanceLabel: '30.1 AU from Sun',
    systemLink: 'Neptune’s outward migration sculpted the Kuiper Belt and captured the Kuiper fossil Triton into a backward orbit.',
    missionNote: 'Discovered by mathematics before telescopes; visited by Voyager 2 in 1989.',
    accentColor: '#4c7be8',
    orbitRing: 8,
    orbitSpeed: 0.048,
    initialAngle: 2.0,
    visualRadius: 14,
  },

  // =========================================================================
  // CHAPTER 3: GALILEAN OCEAN & VOLCANIC MOONS (4)
  // =========================================================================
  {
    id: 'io',
    name: 'Io',
    subtitle: 'Volcanic Furnace of Jupiter',
    chapterId: 3,
    kind: 'moon',
    parentId: 'jupiter',
    zone: 'ocean-volcanic-moon',
    zoneLabel: 'Jovian Moon',
    density: 3.53,
    densityNote: 'Densest moon in the Solar System — silicate rock & iron',
    rings: 'None',
    atmosphere: 'Patchy sulfur dioxide (SO₂) gas from volcanic vents',
    geology: '400+ active sulfur volcanoes, lava lakes & zero impact craters',
    radiusKm: 1822,
    distanceLabel: 'Orbits Jupiter (innermost Galilean)',
    systemLink: 'Locked in orbital resonance with Europa and Ganymede, Jupiter’s tidal heating flexes Io’s rock by 100 meters, turning it inside out.',
    missionNote: 'Photographed erupting live by Voyager, Galileo, New Horizons & Juno.',
    accentColor: '#e8c547',
    orbitRing: 1,
    orbitSpeed: 1.25,
    initialAngle: 0.4,
    visualRadius: 5.5,
  },
  {
    id: 'europa',
    name: 'Europa',
    subtitle: 'Cracked Ice-Shell Ocean World',
    chapterId: 3,
    kind: 'moon',
    parentId: 'jupiter',
    zone: 'ocean-volcanic-moon',
    zoneLabel: 'Jovian Moon',
    density: 3.01,
    densityNote: 'Mostly silicate rock topped by a 100 km water-ice & ocean shell',
    rings: 'None',
    atmosphere: 'Wisp-thin oxygen exosphere created by radiation',
    geology: 'Smooth bright ice shell crisscrossed by reddish tectonic cracks (lineae)',
    radiusKm: 1561,
    distanceLabel: 'Orbits Jupiter (2nd Galilean)',
    systemLink: 'Tidal heating from Jupiter keeps a global salty ocean liquid beneath Europa’s ice—holding twice as much water as all Earth’s oceans!',
    missionNote: 'Target of NASA’s Europa Clipper mission to study ocean habitability.',
    accentColor: '#c9d8e8',
    orbitRing: 2,
    orbitSpeed: 0.92,
    initialAngle: 2.1,
    visualRadius: 5.2,
  },
  {
    id: 'ganymede',
    name: 'Ganymede',
    subtitle: 'Largest Moon & Magnetic Giant',
    chapterId: 3,
    kind: 'moon',
    parentId: 'jupiter',
    zone: 'ocean-volcanic-moon',
    zoneLabel: 'Jovian Moon',
    density: 1.94,
    densityNote: 'Half silicate rock, half water ice (bigger than Mercury!)',
    rings: 'None',
    atmosphere: 'Thin oxygen exosphere with polar auroras',
    geology: 'Two-tone dark ancient plains & bright grooved terrain; own magnetic field',
    radiusKm: 2634,
    distanceLabel: 'Orbits Jupiter (3rd Galilean)',
    systemLink: 'The only moon known to generate its own magnetic field, with a deep sandwiched subsurface ocean warmed by residual heat and tides.',
    missionNote: 'Primary destination of ESA’s JUICE (Jupiter Icy Moons Explorer).',
    accentColor: '#a69d8f',
    orbitRing: 3,
    orbitSpeed: 0.68,
    initialAngle: 4.0,
    visualRadius: 6.4,
  },
  {
    id: 'callisto',
    name: 'Callisto',
    subtitle: 'Ancient Cratered Time Capsule',
    chapterId: 3,
    kind: 'moon',
    parentId: 'jupiter',
    zone: 'ocean-volcanic-moon',
    zoneLabel: 'Jovian Moon',
    density: 1.83,
    densityNote: 'Undifferentiated mix of rock & ice — lowest Galilean density',
    rings: 'None',
    atmosphere: 'Ultra-thin carbon dioxide & oxygen exosphere',
    geology: 'Most heavily cratered world in the Solar System (Valhalla multi-ring basin)',
    radiusKm: 2410,
    distanceLabel: 'Orbits Jupiter (outermost Galilean)',
    systemLink: 'Orbiting outside the orbital resonance of Io, Europa, and Ganymede, Callisto escaped strong tidal heating and preserved its 4-billion-year-old crust.',
    missionNote: 'Low radiation zone makes Callisto a prime future human outpost concept.',
    accentColor: '#7d7368',
    orbitRing: 4,
    orbitSpeed: 0.48,
    initialAngle: 5.5,
    visualRadius: 5.8,
  },

  // =========================================================================
  // CHAPTER 4: LUNA & SATURN'S FLAGSHIP MOONS (3)
  // =========================================================================
  {
    id: 'luna',
    name: 'Luna (Moon)',
    subtitle: 'Earth’s Tidal Stabilizer',
    chapterId: 4,
    kind: 'moon',
    parentId: 'earth',
    zone: 'inner-rocky',
    zoneLabel: 'Terrestrial Moon',
    density: 3.34,
    densityNote: 'Rocky silicate mantle with tiny iron core (born from giant impact)',
    rings: 'None',
    atmosphere: 'Airless vacuum (trace argon & helium exosphere)',
    geology: 'Dark basaltic lava seas (maria), bright highlands & Tycho crater rays',
    radiusKm: 1737,
    distanceLabel: 'Orbits Earth (384,400 km)',
    systemLink: 'Born from a giant collision inside the Frost Line, Luna steadies Earth’s axial tilt and drives ocean tides that shaped coastal life.',
    missionNote: 'Only world beyond Earth walked on by humans (Apollo & Artemis).',
    accentColor: '#cfd3d8',
    orbitRing: 1,
    orbitSpeed: 1.15,
    initialAngle: 1.2,
    visualRadius: 5.2,
  },
  {
    id: 'titan',
    name: 'Titan',
    subtitle: 'Golden Haze & Methane Seas',
    chapterId: 4,
    kind: 'moon',
    parentId: 'saturn',
    zone: 'ringed-moon',
    zoneLabel: 'Saturnian Moon',
    density: 1.88,
    densityNote: 'Half rock, half water ice (larger than Mercury)',
    rings: 'None',
    atmosphere: 'Dense orange 95% Nitrogen & Methane haze (1.45× Earth pressure!)',
    geology: 'Liquid methane rivers, Kraken Mare seas & organic sand dunes at −179 °C',
    radiusKm: 2575,
    distanceLabel: 'Orbits Saturn',
    systemLink: 'The only moon with a thick atmosphere and active rain-and-lake cycle—using liquid methane in deep cold beyond the Frost Line.',
    missionNote: 'Huygens landed in 2005; NASA’s Dragonfly rotorcraft will fly there.',
    accentColor: '#e09a43',
    orbitRing: 2,
    orbitSpeed: 0.72,
    initialAngle: 1.6,
    visualRadius: 6.2,
  },
  {
    id: 'enceladus',
    name: 'Enceladus',
    subtitle: 'Geyser Fountain of Saturn’s E-Ring',
    chapterId: 4,
    kind: 'moon',
    parentId: 'saturn',
    zone: 'ringed-moon',
    zoneLabel: 'Saturnian Moon',
    density: 1.61,
    densityNote: 'Rocky core wrapped in bright snow-white water ice',
    rings: 'Feeds Saturn’s wide E-Ring with its own ice plumes!',
    atmosphere: 'Localized water-vapor plumes jetting from south pole',
    geology: 'Warm blue "tiger stripe" fissures spraying cryo-volcanic ocean geysers',
    radiusKm: 252,
    distanceLabel: 'Orbits Saturn (inside E-Ring)',
    systemLink: 'Tidal heating melts a global ocean with seafloor hydrothermal vents—its cryovolcanic plumes literally build Saturn’s E-Ring!',
    missionNote: 'Cassini flew right through its plumes and detected organic molecules.',
    accentColor: '#e8f6ff',
    orbitRing: 1,
    orbitSpeed: 1.28,
    initialAngle: 4.5,
    visualRadius: 4.8,
  },

  // =========================================================================
  // CHAPTER 5: ICE GIANT MOONS & KUIPER FOSSILS (3)
  // =========================================================================
  {
    id: 'miranda',
    name: 'Miranda',
    subtitle: 'The Frankenstein Ice Cliff Moon',
    chapterId: 5,
    kind: 'moon',
    parentId: 'uranus',
    zone: 'kuiper-fossil',
    zoneLabel: 'Uranian Moon',
    density: 1.20,
    densityNote: 'Lowest density flagship moon — mostly water ice',
    rings: 'None',
    atmosphere: 'None (airless frozen surface)',
    geology: 'Verona Rupes (20 km tall ice cliff!) & patchwork chevron coronae',
    radiusKm: 236,
    distanceLabel: 'Orbits Uranus',
    systemLink: 'Past orbital resonances with neighboring Uranian moons triggered bursts of tidal heating that buckled its icy crust into giant cliffs.',
    missionNote: 'Imaged in stunning detail during Voyager 2’s 1986 Uranus flyby.',
    accentColor: '#b7c7d6',
    orbitRing: 1,
    orbitSpeed: 1.05,
    initialAngle: 0.9,
    visualRadius: 4.8,
  },
  {
    id: 'triton',
    name: 'Triton',
    subtitle: 'Captured Backward Kuiper World',
    chapterId: 5,
    kind: 'moon',
    parentId: 'neptune',
    zone: 'kuiper-fossil',
    zoneLabel: 'Captured Kuiper Fossil',
    density: 2.06,
    densityNote: 'Rockier than icy Saturn moons — matches Pluto’s Kuiper density!',
    rings: 'None',
    atmosphere: 'Tenuous freezing nitrogen & methane haze',
    geology: 'Retrograde (backward) orbit, "cantaloupe" terrain & dark nitrogen geysers',
    radiusKm: 1353,
    distanceLabel: 'Orbits Neptune (Retrograde)',
    systemLink: 'A true Kuiper fossil captured by Neptune’s gravity—its backward orbit and high density prove it formed in the outer Kuiper Belt.',
    missionNote: 'Voyager 2 spotted active nitrogen geysers erupting 8 km high in 1989.',
    accentColor: '#d9b5b0',
    orbitRing: 1,
    orbitSpeed: -0.95, // NEGATIVE = RETROGRADE!
    initialAngle: 3.1,
    visualRadius: 5.6,
  },
  {
    id: 'charon',
    name: 'Charon',
    subtitle: 'Crimson-Capped Kuiper Partner',
    chapterId: 5,
    kind: 'moon',
    parentId: 'kuiper',
    zone: 'kuiper-fossil',
    zoneLabel: 'Kuiper Belt Fossil',
    density: 1.70,
    densityNote: 'Water ice & rock — half the diameter of its partner Pluto',
    rings: 'None',
    atmosphere: 'None (captures escaping methane from Pluto at its pole)',
    geology: 'Reddish Mordor Macula polar cap & 1,000 km equatorial canyon belt',
    radiusKm: 606,
    distanceLabel: '39.5 AU (Kuiper Belt)',
    systemLink: 'An ancient Kuiper fossil locked face-to-face with Pluto; methane escaping Pluto freezes on Charon’s pole and sunlight bakes it crimson red.',
    missionNote: 'Revealed for the first time by NASA’s New Horizons flyby in 2015.',
    accentColor: '#b58e88',
    orbitRing: 9,
    orbitSpeed: 0.036,
    initialAngle: 4.2,
    visualRadius: 8.5,
  },
];

export const CHAPTERS: ChapterData[] = [
  {
    id: 1,
    title: 'Chapter I: Inner Rocky Warmup',
    badge: 'Warmup • 4 Worlds',
    isWarmup: true,
    worldIds: ['mercury', 'venus', 'earth', 'mars'],
    conceptTitle: 'Solar Wind & Rocky Worlds',
    conceptSubtitle: 'Why are the four inner planets small, dense, and rocky?',
    conceptBody:
      'Close to our young Sun, intense heat and the Solar Wind swept lightweight hydrogen and helium gas outward. Only heavy metals and silicate rock could clump together here—giving Mercury, Venus, Earth, and Mars high densities (3.9 to 5.5 g/cm³). Match all 4 inner worlds by their density and atmosphere to unlock the outer Solar System!',
    conceptKeyFact: 'Reference Scale: Liquid water has a density of 1.00 g/cm³. Earth is 5.51 g/cm³!',
    conceptTerms: ['solar-wind', 'density'],
    accentColor: '#e68a4d',
  },
  {
    id: 2,
    title: 'Chapter II: Beyond the Frost Line',
    badge: 'Giants • 4 Worlds',
    worldIds: ['jupiter', 'saturn', 'uranus', 'neptune'],
    conceptTitle: 'The Frost Line & Jovian Shepherding',
    conceptSubtitle: 'Crossing from rocky worlds into Gas & Ice Giants',
    conceptBody:
      'Between Mars and Jupiter lies the Frost Line—where sunlight is faint enough for water, ammonia, and methane to freeze into solid ice. With abundant ice, Jupiter and Saturn grew giant cores fast and captured vast hydrogen-helium envelopes (low density: 0.69–1.33 g/cm³!). Farther out, Uranus and Neptune became methane-tinted Ice Giants. Jupiter’s massive gravity acts as a cosmic shepherd, sculpting the Asteroid Belt and steering comets.',
    conceptKeyFact: 'Saturn’s density is just 0.69 g/cm³—less dense than liquid water!',
    conceptTerms: ['frost-line', 'jovian-shepherding'],
    accentColor: '#5ec9e6',
  },
  {
    id: 3,
    title: 'Chapter III: Tidal-Heated Galilean Moons',
    badge: 'Jovian System • 4 Moons',
    worldIds: ['io', 'europa', 'ganymede', 'callisto'],
    conceptTitle: 'Tidal Heating & Subsurface Oceans',
    conceptSubtitle: 'How Jupiter powers volcanoes and liquid oceans far from the Sun',
    conceptBody:
      'Out at Jupiter, sunlight is 27 times weaker than at Earth—yet its moons are geologically alive! Jupiter’s immense gravity stretches and squeezes Io, Europa, and Ganymede in a rhythmic orbital tug-of-war called Tidal Heating. Notice a real cosmic gradient: as you move outward from Jupiter, the moons get icier and less dense—from rocky volcanic Io (3.53 g/cm³) to icy cratered Callisto (1.83 g/cm³).',
    conceptKeyFact: 'Density decreases with distance from Jupiter: Io (3.53) → Europa (3.01) → Ganymede (1.94) → Callisto (1.83).',
    conceptTerms: ['tidal-heating', 'density'],
    accentColor: '#48d6b8',
  },
  {
    id: 4,
    title: 'Chapter IV: Moons of Air, Fire & Ice Plumes',
    badge: 'Iconic Moons • 3 Moons',
    worldIds: ['luna', 'titan', 'enceladus'],
    conceptTitle: 'Cryovolcanoes, Thick Hazes & Ring Builders',
    conceptSubtitle: 'Three radically different moons shaped by collisions, cold, and plumes',
    conceptBody:
      'Not all moons are alike! Earth’s Moon (Luna) is an airless rocky world (3.34 g/cm³) forged inside the Frost Line. Out at Saturn, Titan wraps itself in an orange nitrogen-methane atmosphere thicker than Earth’s air, while tiny snowy Enceladus blasts cryovolcanic water-ice geysers into space—feeding Saturn’s shimmering E-Ring!',
    conceptKeyFact: 'Enceladus is only 252 km in radius, yet its south-pole geysers build an entire planetary ring.',
    conceptTerms: ['cryovolcanism', 'tidal-heating'],
    accentColor: '#e8c86e',
  },
  {
    id: 5,
    title: 'Chapter V: Ice Giant Moons & Kuiper Fossils',
    badge: 'Outer Frontier • 3 Moons',
    worldIds: ['miranda', 'triton', 'charon'],
    conceptTitle: 'Kuiper Fossils & Captured Worlds',
    conceptSubtitle: 'Frozen time capsules at the edge of the Solar System',
    conceptBody:
      'At the Solar System’s frozen rim, ancient Kuiper Fossils preserve primordial ices from 4.6 billion years ago. Compare Miranda’s lightweight water-ice cliffs (1.20 g/cm³) with Triton’s denser, rocky-icy body (2.06 g/cm³) orbiting Neptune backward—proving Triton was captured from the Kuiper Belt—and Charon, Pluto’s crimson-capped partner.',
    conceptKeyFact: 'Triton orbits Neptune backward (retrograde)—the smoking gun of a captured Kuiper Belt world.',
    conceptTerms: ['kuiper-fossils', 'retrograde-orbit'],
    accentColor: '#9b82e6',
  },
];

export const WORLDS_BY_ID: Record<string, WorldData> = Object.fromEntries(
  WORLDS.map((w) => [w.id, w])
);

/**
 * Generates a gentle, targeted scientific clue comparing the selected world
 * and the mismatched fingerprint card.
 */
export function buildGentleHint(world: WorldData, card: WorldData): string {
  // Specific signature hints first for memorable learning moments
  if (world.id === 'saturn' && card.density >= 1.0) {
    return `Look at the density: Saturn is the only planet less dense than water (0.69 g/cm³), whereas this card lists ${card.density.toFixed(2)} g/cm³!`;
  }
  if (card.id === 'saturn' && world.id !== 'saturn') {
    return `Check that 0.69 g/cm³ density and bright Cassini Division rings—that fingerprint belongs to the famous ringed giant that would float in water!`;
  }
  if (world.id === 'earth' && card.density < 5.45) {
    return `Hint: Earth is the single densest planet in the Solar System (5.51 g/cm³) with a nitrogen-oxygen atmosphere and liquid water oceans.`;
  }
  if (world.id === 'venus' && !card.atmosphere.includes('sulfuric')) {
    return `Look at the atmosphere: Venus is wrapped in a crushing CO₂ greenhouse with thick sulfuric acid clouds (5.24 g/cm³).`;
  }
  if (world.id === 'mars' && card.density > 4.5) {
    return `Compare densities: Mars is the lightest of the four rocky planets (3.93 g/cm³) with a thin CO₂ atmosphere and giant canyons.`;
  }
  if (world.id === 'mercury' && card.atmosphere.includes('CO₂')) {
    return `Check the atmosphere: Mercury is too small and sun-baked for thick CO₂—it has only an ultra-thin exosphere and a dense iron core (5.43 g/cm³).`;
  }
  if (world.id === 'uranus' && !card.geology.includes('98°')) {
    return `Look for Uranus’s unmistakable hallmark: narrow vertically tilted rings and a 98° sideways tilt with pale cyan methane clouds.`;
  }
  if (world.id === 'neptune' && card.density < 1.5) {
    return `Compare giant densities: Neptune is the densest of all four giant planets (1.64 g/cm³) with supersonic 2,100 km/h winds.`;
  }
  if (world.id === 'io' && !card.geology.includes('volcano')) {
    return `Think of tidal heating: Io is the innermost, densest Galilean moon (3.53 g/cm³), covered in 400+ active sulfur volcanoes!`;
  }
  if (world.id === 'europa' && !card.geology.includes('lineae')) {
    return `Look for Europa’s smooth bright water-ice shell crisscrossed by reddish cracks (lineae) hiding a global salty ocean (3.01 g/cm³).`;
  }
  if (world.id === 'ganymede' && !card.geology.includes('magnetic')) {
    return `Remember Ganymede’s superpower: it’s the largest moon in the Solar System (1.94 g/cm³) and the only moon with its own magnetic field!`;
  }
  if (world.id === 'callisto' && !card.geology.includes('cratered')) {
    return `Callisto orbits farthest from Jupiter, escaping strong tidal heating—look for the lowest Galilean density (1.83 g/cm³) and ancient craters.`;
  }
  if (world.id === 'enceladus' && !card.rings.includes('E-Ring')) {
    return `Look for the icy geyser clue: tiny Enceladus (1.61 g/cm³) sprays water-vapor plumes from south-pole tiger stripes that feed Saturn’s E-Ring!`;
  }
  if (world.id === 'titan' && !card.atmosphere.includes('Nitrogen')) {
    return `Look at the atmosphere: Titan is the only moon with a thick orange nitrogen-methane haze and liquid methane seas (1.88 g/cm³).`;
  }
  if (world.id === 'luna' && card.density < 3.0) {
    return `Compare rock vs. ice: Earth’s Moon (Luna) formed inside the Frost Line, so it’s much denser (3.34 g/cm³) and airless compared to icy outer moons!`;
  }
  if (world.id === 'triton' && !card.geology.includes('Retrograde')) {
    return `Look for the Kuiper capture clue: Triton has a higher rocky-icy density (2.06 g/cm³) and a backward (retrograde) orbit around Neptune!`;
  }
  if (world.id === 'miranda' && card.density > 1.5) {
    return `Compare densities: Miranda is mostly water ice (1.20 g/cm³—lowest of all flagship moons!) and famous for the 20 km Verona Rupes ice cliff.`;
  }
  if (world.id === 'charon' && !card.geology.includes('Mordor')) {
    return `Look for the Kuiper partner clue: Charon (1.70 g/cm³) has no atmosphere of its own, yet captures escaping methane from Pluto to form its red polar cap!`;
  }

  // Fallback general density + atmosphere comparison
  const diff = world.density - card.density;
  if (Math.abs(diff) >= 0.4) {
    const dir = diff > 0 ? 'denser' : 'less dense';
    return `Check the density bar: ${world.name} is ${dir} (${world.density.toFixed(2)} g/cm³) than this card (${card.density.toFixed(2)} g/cm³). Compare its atmosphere and surface clues!`;
  }
  return `Close density! Look closely at the Primary Atmosphere and Geologic Signature to tell ${world.name} apart from ${card.name}’s fingerprint.`;
}
