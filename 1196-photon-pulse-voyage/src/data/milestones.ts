import { ConceptPopupData, MilestoneData } from '../types';

export const BAND_LABELS: readonly string[] = ['L-BAND', 'X-BAND', 'Ka-BAND'];

export const MILESTONES: readonly MilestoneData[] = [
  {
    id: 'sun',
    index: 0,
    name: 'The Sun',
    subtitle: 'Solar Photosphere Departure',
    lightTimeLabel: '0 min',
    lightTimeMinutes: 0,
    auDistance: '0.00 AU',
    kmDistance: '0 km',
    spriteKey: 'sun',
    spritePath: 'assets/sprites/sun.png',
    accentColor: '#ffb74d',
    displayScale: 0.72,
    legDistance: 0,
    syncHitsRequired: 1,
    needleSpeed: 0.65,
    targetWidth: 0.28,
    requireBandLock: false,
    probeName: 'Parker Solar Probe',
    probeAgency: 'NASA',
    probeFact:
      'Launched in 2018, Parker Solar Probe flies through the Sun’s scorching outer atmosphere (the corona) using a carbon-composite heat shield.',
    scienceHighlight:
      'A photon born deep inside the Sun’s core can take over 100,000 years to bounce to the surface—then it shoots into space at 299,792 km/s!',
    realWorldConnection:
      'Solar observatories watch coronal mass ejections so Earth’s power grids, GPS satellites, and astronauts have early space-weather warnings.',
    glossary: {
      term: 'Photon',
      plainDefinition:
        'A tiny packet of light energy with zero mass that always travels through empty space at the universe’s top speed: the speed of light (c).',
    },
  },
  {
    id: 'mercury',
    index: 1,
    name: 'Mercury',
    subtitle: 'Innermost Cratered World',
    lightTimeLabel: '3.2 min',
    lightTimeMinutes: 3.2,
    auDistance: '0.39 AU',
    kmDistance: '58 million km',
    spriteKey: 'mercury',
    spritePath: 'assets/sprites/mercury.png',
    accentColor: '#b0bec5',
    displayScale: 0.44,
    legDistance: 950,
    syncHitsRequired: 1,
    needleSpeed: 0.72,
    targetWidth: 0.27,
    requireBandLock: false,
    probeName: 'MESSENGER & BepiColombo',
    probeAgency: 'NASA / ESA–JAXA',
    probeFact:
      'MESSENGER orbited Mercury for 4 years and discovered water ice hidden inside permanently shadowed craters at its poles.',
    scienceHighlight:
      'Even at light speed, sunlight takes 3 minutes and 12 seconds to reach Mercury—about the length of a single pop song.',
    realWorldConnection:
      'Spacecraft near Mercury use sunshades and high-temperature ceramic insulation—similar to heat-shield tech used in aerospace and firefighting gear.',
    glossary: {
      term: 'Light-Minute',
      plainDefinition:
        'The distance light travels in one minute: about 18 million kilometers (11 million miles).',
    },
  },
  {
    id: 'venus',
    index: 2,
    name: 'Venus',
    subtitle: 'Shrouded Cloud Furnace',
    lightTimeLabel: '6 min',
    lightTimeMinutes: 6.0,
    auDistance: '0.72 AU',
    kmDistance: '108 million km',
    spriteKey: 'venus',
    spritePath: 'assets/sprites/venus.png',
    accentColor: '#ffd54f',
    displayScale: 0.5,
    legDistance: 1050,
    syncHitsRequired: 2,
    needleSpeed: 0.78,
    targetWidth: 0.25,
    requireBandLock: false,
    probeName: 'Magellan & Akatsuki',
    probeAgency: 'NASA / JAXA',
    probeFact:
      'Because Venus is covered in thick sulfuric-acid clouds, NASA’s Magellan used radar waves instead of cameras to map 98% of its volcanic surface.',
    scienceHighlight:
      'Venus has a runaway greenhouse effect that makes it hotter than Mercury—hot enough to melt lead—even though it is nearly twice as far from the Sun.',
    realWorldConnection:
      'Studying Venus’s atmosphere helps climate scientists understand how greenhouse gases trap heat on planets, including Earth.',
    glossary: {
      term: 'Radar Mapping',
      plainDefinition:
        'Bouncing radio waves off a surface and timing their echo to measure mountains and valleys even through thick clouds.',
    },
  },
  {
    id: 'earth',
    index: 3,
    name: 'Earth',
    subtitle: '1 AU Home Baseline',
    lightTimeLabel: '8.3 min',
    lightTimeMinutes: 8.3,
    auDistance: '1.00 AU',
    kmDistance: '150 million km',
    spriteKey: 'earth',
    spritePath: 'assets/sprites/earth.png',
    accentColor: '#4fc3f7',
    displayScale: 0.52,
    legDistance: 1100,
    syncHitsRequired: 2,
    needleSpeed: 0.84,
    targetWidth: 0.24,
    requireBandLock: false,
    probeName: 'Deep Space Network (DSN)',
    probeAgency: 'NASA JPL',
    probeFact:
      'Earth’s Deep Space Network uses giant 70-meter dish antennas in California, Spain, and Australia so at least one dish always faces every spacecraft as Earth spins.',
    scienceHighlight:
      'Whenever you look up at the daytime sky, you are seeing the Sun as it actually looked 8 minutes and 20 seconds ago!',
    realWorldConnection:
      'The exact same radio-frequency engineering behind the DSN powers satellite internet, weather forecasting, and global GPS timing.',
    glossary: {
      term: 'Astronomical Unit (AU)',
      plainDefinition:
        'The average distance between Earth and the Sun (about 150 million km). Astronomers use AU as a handy cosmic ruler.',
    },
  },
  {
    id: 'mars',
    index: 4,
    name: 'Mars',
    subtitle: 'The Red Frontier',
    lightTimeLabel: '12.7 min',
    lightTimeMinutes: 12.7,
    auDistance: '1.52 AU',
    kmDistance: '228 million km',
    spriteKey: 'mars',
    spritePath: 'assets/sprites/mars.png',
    accentColor: '#ff7043',
    displayScale: 0.48,
    legDistance: 1150,
    syncHitsRequired: 2,
    needleSpeed: 0.9,
    targetWidth: 0.23,
    requireBandLock: false,
    probeName: 'Perseverance & Ingenuity',
    probeAgency: 'NASA',
    probeFact:
      'Because radio signals take up to 22 minutes one way between Earth and Mars, Mars rovers and helicopters cannot be joystick-driven in real time—they navigate autonomously!',
    scienceHighlight:
      'Light reaches Mars in 12.7 minutes from the Sun, crossing the inner rocky neighborhood before entering the Asteroid Belt.',
    realWorldConnection:
      'Autonomous hazard-avoidance software built for Mars rovers directly inspires self-driving robots, drones, and search-and-rescue vehicles.',
    glossary: {
      term: 'Command Latency',
      plainDefinition:
        'The waiting time between sending a message and having it arrive—limited by the speed of light, no matter how fast your computer is.',
    },
  },
  {
    id: 'jupiter',
    index: 5,
    name: 'Jupiter',
    subtitle: 'King of the Gas Giants',
    lightTimeLabel: '43 min',
    lightTimeMinutes: 43.0,
    auDistance: '5.20 AU',
    kmDistance: '778 million km',
    spriteKey: 'jupiter',
    spritePath: 'assets/sprites/jupiter.png',
    accentColor: '#ffb74d',
    displayScale: 0.68,
    legDistance: 1250,
    syncHitsRequired: 2,
    needleSpeed: 0.96,
    targetWidth: 0.22,
    requireBandLock: true,
    probeName: 'Juno & Europa Clipper',
    probeAgency: 'NASA',
    probeFact:
      'Juno carries its electronics inside a titanium radiation vault to survive Jupiter’s intense magnetic belts while peering beneath its swirling ammonia clouds.',
    scienceHighlight:
      'Crossing the vast gap from Mars to Jupiter jumps light-time from 12.7 minutes to 43 minutes—more than triple the distance!',
    realWorldConnection:
      'DSN engineers boost Signal-to-Noise Ratio (SNR) by locking onto crisp X-Band and Ka-Band carrier channels—just like you will do from here onward.',
    glossary: {
      term: 'Signal-to-Noise Ratio (SNR)',
      plainDefinition:
        'How strong a spacecraft’s message is compared to background space static. Higher SNR means clearer, faster data downloads.',
    },
  },
  {
    id: 'saturn',
    index: 6,
    name: 'Saturn',
    subtitle: 'Ringed Jewel of the Outer System',
    lightTimeLabel: '1.3 hr',
    lightTimeMinutes: 79.3,
    auDistance: '9.58 AU',
    kmDistance: '1.43 billion km',
    spriteKey: 'saturn',
    spritePath: 'assets/sprites/saturn.png',
    accentColor: '#ffe082',
    displayScale: 0.72,
    legDistance: 1300,
    syncHitsRequired: 2,
    needleSpeed: 1.02,
    targetWidth: 0.21,
    requireBandLock: true,
    probeName: 'Cassini–Huygens',
    probeAgency: 'NASA / ESA / ASI',
    probeFact:
      'Cassini orbited Saturn for 13 years, discovered liquid-water geysers erupting from moon Enceladus, and deployed the Huygens lander onto Titan.',
    scienceHighlight:
      'At nearly 10 AU, sunlight takes 1 hour and 19 minutes to arrive and is roughly 100 times dimmer than on Earth—too faint for ordinary solar panels.',
    realWorldConnection:
      'Outer-planet missions use radioisotope power systems and tightly focused high-gain dish antennas to send crisp photos across a billion kilometers.',
    glossary: {
      term: 'Inverse-Square Law',
      plainDefinition:
        'When you double your distance from a light source, the light spreads over 4 times the area—so it becomes 4 times dimmer.',
    },
  },
  {
    id: 'uranus',
    index: 7,
    name: 'Uranus',
    subtitle: 'Sideways Ice Giant',
    lightTimeLabel: '2.7 hr',
    lightTimeMinutes: 160.0,
    auDistance: '19.20 AU',
    kmDistance: '2.87 billion km',
    spriteKey: 'uranus',
    spritePath: 'assets/sprites/uranus.png',
    accentColor: '#80deea',
    displayScale: 0.58,
    legDistance: 1350,
    syncHitsRequired: 2,
    needleSpeed: 1.08,
    targetWidth: 0.2,
    requireBandLock: true,
    probeName: 'Voyager 2 (1986 Flyby)',
    probeAgency: 'NASA',
    probeFact:
      'Voyager 2 is the only spacecraft ever to visit Uranus, discovering 10 new moons and confirming its bizarre 98-degree sideways tilt.',
    scienceHighlight:
      'A photon spends 2 hours and 40 minutes racing through dark space to reach Uranus’s pale cyan methane clouds.',
    realWorldConnection:
      'To beam photos back from 19 AU, NASA engineers reprogrammed Voyager 2 in flight with image-compression algorithms—pioneering techniques used in modern video streaming.',
    glossary: {
      term: 'Telemetry Compression',
      plainDefinition:
        'Shrinking scientific data into compact codes so a distant probe can send more discoveries using less radio power.',
    },
  },
  {
    id: 'neptune',
    index: 8,
    name: 'Neptune',
    subtitle: 'Supersonic Cobalt Winds',
    lightTimeLabel: '4.2 hr',
    lightTimeMinutes: 250.0,
    auDistance: '30.05 AU',
    kmDistance: '4.50 billion km',
    spriteKey: 'neptune',
    spritePath: 'assets/sprites/neptune.png',
    accentColor: '#448aff',
    displayScale: 0.58,
    legDistance: 1400,
    syncHitsRequired: 2,
    needleSpeed: 1.12,
    targetWidth: 0.19,
    requireBandLock: true,
    probeName: 'Voyager 2 (1989 Flyby)',
    probeAgency: 'NASA',
    probeFact:
      'Voyager 2 measured winds over 2,100 km/h on Neptune and photographed nitrogen geysers erupting on its frozen moon Triton.',
    scienceHighlight:
      'Sunlight takes over 4 hours to cross 30 AU to Neptune—so dim that noon on Neptune looks like twilight on Earth.',
    realWorldConnection:
      'Ground antennas had to be linked together ("arrayed") across continents and cooled near absolute zero to hear Voyager 2’s whisper-faint Neptune broadcast.',
    glossary: {
      term: 'Antenna Arraying',
      plainDefinition:
        'Combining signals from multiple radio dishes at once so they act like one giant super-sensitive ear.',
    },
  },
  {
    id: 'pluto',
    index: 9,
    name: 'Pluto',
    subtitle: 'Kuiper Belt Heart',
    lightTimeLabel: '5.5 hr',
    lightTimeMinutes: 328.0,
    auDistance: '39.48 AU',
    kmDistance: '5.91 billion km',
    spriteKey: 'pluto',
    spritePath: 'assets/sprites/pluto.png',
    accentColor: '#d7ccc8',
    displayScale: 0.46,
    legDistance: 1450,
    syncHitsRequired: 2,
    needleSpeed: 1.16,
    targetWidth: 0.18,
    requireBandLock: true,
    probeName: 'New Horizons',
    probeAgency: 'NASA / JHUAPL',
    probeFact:
      'New Horizons zoomed past Pluto in 2015, revealing water-ice mountains and a vast bright heart-shaped nitrogen glacier called Tombaugh Regio.',
    scienceHighlight:
      'At 5.5 light-hours away, New Horizons’ radio downlink was only about 1–2 kilobits per second—it took 15 months to send all its flyby data home!',
    realWorldConnection:
      'Mission planners prioritize and queue science packets just like network engineers manage bandwidth during emergencies.',
    glossary: {
      term: 'Kuiper Belt',
      plainDefinition:
        'A huge donut-shaped ring of icy worlds beyond Neptune’s orbit, left over from when the Solar System formed 4.6 billion years ago.',
    },
  },
  {
    id: 'voyager1',
    index: 10,
    name: 'Voyager 1',
    subtitle: 'Interstellar Space Pioneer',
    lightTimeLabel: '22+ hr',
    lightTimeMinutes: 1360.0,
    auDistance: '164+ AU',
    kmDistance: '24.5+ billion km',
    spriteKey: 'voyager1',
    spritePath: 'assets/sprites/voyager1.png',
    accentColor: '#ffd740',
    displayScale: 0.62,
    legDistance: 1550,
    syncHitsRequired: 3,
    needleSpeed: 1.2,
    targetWidth: 0.18,
    requireBandLock: true,
    probeName: 'Voyager 1 Interstellar Mission',
    probeAgency: 'NASA JPL',
    probeFact:
      'Launched in 1977, Voyager 1 is humanity’s farthest spacecraft—carrying the Golden Record with Earth’s music and greetings into interstellar space!',
    scienceHighlight:
      'A photon leaving the Sun takes over 22 hours (nearly an entire Earth day!) to catch up to Voyager 1, making a round-trip message take almost 2 full days.',
    realWorldConnection:
      'When Voyager 1’s flight computer glitched in 2023, engineers diagnosed and patched its 1970s memory from 24 billion km away—waiting 45 hours after each test command!',
    glossary: {
      term: 'Heliopause',
      plainDefinition:
        'The outer boundary where the Sun’s solar wind bubble ends and true interstellar space between the stars begins.',
    },
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopupData> = {
  light_time_intro: {
    id: 'light_time_intro',
    badge: 'MISSION BRIEFING • CONCEPT 1',
    title: 'How Fast Is a Beam of Light?',
    summary:
      'Light zips through empty space at 299,792 km per second—fast enough to circle Earth 7.5 times in ONE second! Yet space is so huge that sunlight still needs minutes or hours to reach each planet.',
    keyTerm: 'Astronomical Unit (AU)',
    keyTermMeaning:
      '1 AU is the average distance from Earth to the Sun (150 million km). Watch the AU & Light-Time rail at the top as you fly!',
    tip: 'Collect glowing gold Data Packets on the frequency lanes to earn Data Points and recharge Photon Fuel.',
  },
  first_calibration: {
    id: 'first_calibration',
    badge: 'SYSTEM UNLOCKED • RELAY CALIBRATION',
    title: 'Syncing an Interplanetary Relay',
    summary:
      'You have arrived at Mercury! To lock your photon beam onto a planetary relay dish, watch the sweeping cyan phase needle and trigger SYNC when it enters the green target window.',
    keyTerm: 'Phase Synchronization',
    keyTermMeaning:
      'Matching the timing of your light pulse to the receiving antenna so scientific probe data transmits cleanly without static.',
    tip: 'Missing a sync drains Photon Fuel. Hit the green zone to trigger a Burst Bloom and unlock the Probe-Fact Dossier!',
  },
  solar_weather: {
    id: 'solar_weather',
    badge: 'HAZARD ALERT • SPACE WEATHER',
    title: 'Solar Plasma Interference Detected',
    summary:
      'Watch out for swirling red-magenta plasma storms! Real spacecraft face bursts of charged solar particles that scramble radio waves and slow down data transmissions.',
    keyTerm: 'Space Weather',
    keyTermMeaning:
      'Streams of solar wind and magnetic storms from the Sun that can disrupt spacecraft radios, GPS satellites, and power grids.',
    tip: 'Look for the red warning lane ahead and steer to a clear frequency band (W/S, ↑/↓, or tap a lane). Colliding drains Photon Fuel and triggers a brief Speed Reset!',
  },
  dsn_upgrade: {
    id: 'dsn_upgrade',
    badge: 'REAL-WORLD TOOL UNLOCKED • DEEP SPACE NETWORK',
    title: 'DSN Telemetry & Carrier Band Locking',
    summary:
      'You are entering the Outer Solar System! Past Mars, signals grow 25× fainter. Your HUD now activates live Signal-to-Noise Ratio (SNR) telemetry and Carrier Band Locking.',
    keyTerm: 'Carrier Frequency Band (L / X / Ka)',
    keyTermMeaning:
      'NASA’s Deep Space Network tunes giant dish antennas to specific radio bands (like X-Band or Ka-Band) to separate weak spacecraft whispers from cosmic noise.',
    tip: 'During outer-planet calibrations, move your photon into the highlighted target Band BEFORE hitting SYNC!',
  },
};
