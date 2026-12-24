import { ComponentId, HazardDef, HazardId, ProbeComponentDef } from '../types';

export const CORE_COMPONENT: ProbeComponentDef = {
  id: 'core',
  name: 'Core Flight Computer',
  shortName: 'CORE',
  category: 'core',
  massKg: 80,
  powerW: -30,
  accentColor: '#38bdf8',
  badgeText: 'BUS',
  kidSummary: 'The spacecraft brain! It runs navigation, stores data, and connects every bay.',
  howItWorks:
    'Every robotic probe starts with a central bus containing its flight computer, star trackers, and reaction wheels so it knows which way it is pointing in space.',
  realWorldMission: 'All Deep-Space Probes',
  realWorldFact:
    'Spacecraft computers use radiation-hardened chips that are slower than a smartphone, but tough enough to survive cosmic rays for decades.',
};

export const COMPONENTS: ProbeComponentDef[] = [
  // POWER
  {
    id: 'solar_array',
    name: 'Solar Array Wing',
    shortName: 'SOLAR',
    category: 'power',
    massKg: 45,
    powerW: 160,
    solarScaled: true,
    accentColor: '#fbbf24',
    badgeText: 'PWR',
    kidSummary: 'Turns sunlight into electricity. Super strong near the Sun, but very weak past Mars!',
    howItWorks:
      'Photovoltaic cells capture photons from the Sun. Because sunlight spreads out with distance (the inverse-square law), a panel at Saturn gets only 1% of the sunlight it gets at Earth.',
    realWorldMission: 'Juno & Parker Solar Probe',
    realWorldFact:
      'Juno used three massive 9-meter solar wings to reach Jupiter—the farthest solar-powered probe ever built.',
  },
  {
    id: 'rtg_battery',
    name: 'RTG Nuclear Battery',
    shortName: 'RTG',
    category: 'power',
    massKg: 110,
    powerW: 140,
    accentColor: '#f59e0b',
    badgeText: 'NUC',
    kidSummary: 'Steady electricity anywhere in the Solar System—even in pitch-dark outer space!',
    howItWorks:
      'A Radioisotope Thermoelectric Generator converts heat from naturally decaying Plutonium-238 into steady electrical power with no moving parts, lasting for decades.',
    realWorldMission: 'Voyager 1 & 2, Cassini, Curiosity',
    realWorldFact:
      'Voyager 1 and 2 are still powered by their RTGs more than 45 years after launch, billions of kilometers from the Sun.',
  },
  {
    id: 'fuel_cell',
    name: 'High-Capacity Fuel Cell',
    shortName: 'CELL',
    category: 'power',
    massKg: 65,
    powerW: 110,
    accentColor: '#34d399',
    badgeText: 'PWR',
    kidSummary: 'Compact chemical power pack that gives steady energy without needing sunlight.',
    howItWorks:
      'Combines stored hydrogen and oxygen to generate clean electricity. Lighter than an RTG and great for boosting power on mid-range missions.',
    realWorldMission: 'Apollo & Lunar Landers',
    realWorldFact:
      'Fuel cells powered the Apollo spacecraft to the Moon and even produced clean drinking water as a byproduct!',
  },

  // PROTECTION
  {
    id: 'sunshield',
    name: 'Ceramic Sunshield',
    shortName: 'SHIELD',
    category: 'protection',
    massKg: 95,
    powerW: -10,
    mitigates: 'extreme_heat',
    accentColor: '#fb923c',
    badgeText: 'HEAT',
    kidSummary: 'Blocks blistering sunlight so delicate electronics stay cool near Mercury or the Sun.',
    howItWorks:
      'Made of layered carbon-composite and white ceramic coating that reflects intense solar radiation, keeping the probe at room temperature even when the outside hits 1,400 °C.',
    realWorldMission: 'Parker Solar Probe & MESSENGER',
    realWorldFact:
      'MESSENGER orbited Mercury behind a ceramic cloth sunshield that kept its instruments at a cozy 20 °C while the sunlit side baked at 370 °C.',
  },
  {
    id: 'rad_vault',
    name: 'Titanium Radiation Vault',
    shortName: 'VAULT',
    category: 'protection',
    massKg: 130,
    powerW: -15,
    mitigates: 'intense_radiation',
    accentColor: '#f43f5e',
    badgeText: 'RAD',
    kidSummary: 'Thick titanium armor box that shields computer chips from deadly planetary radiation belts.',
    howItWorks:
      'Jupiter traps high-speed electrons in a giant magnetic field that would fry unprotected electronics in hours. A thick titanium vault absorbs those particles before they reach the brain.',
    realWorldMission: 'Juno & Europa Clipper',
    realWorldFact:
      'Europa Clipper packs its core electronics inside a 9-millimeter-thick titanium-aluminum vault to survive 49 flybys through Jupiter’s harsh radiation.',
  },
  {
    id: 'cryo_insulation',
    name: 'Thermal Cryo-Blankets',
    shortName: 'CRYO',
    category: 'protection',
    massKg: 55,
    powerW: -20,
    mitigates: 'extreme_cold',
    accentColor: '#60a5fa',
    badgeText: 'COLD',
    kidSummary: 'Gold-foil insulation and mini-heaters that stop the probe from freezing solid in the outer Solar System.',
    howItWorks:
      'Multi-Layer Insulation (MLI) traps warmth inside the spacecraft bus like a high-tech thermos, protecting batteries and fuel lines at temperatures below -180 °C.',
    realWorldMission: 'Cassini & New Horizons',
    realWorldFact:
      'New Horizons was wrapped in shiny gold thermal blankets so it stayed warm enough to photograph Pluto at -230 °C.',
  },

  // COMMUNICATIONS
  {
    id: 'med_antenna',
    name: 'Medium-Gain Antenna',
    shortName: 'M-ANT',
    category: 'comms',
    massKg: 30,
    powerW: -25,
    commsTier: 1,
    accentColor: '#38bdf8',
    badgeText: 'COM1',
    kidSummary: 'Lightweight radio antenna for sending photos and data back from the inner Solar System.',
    howItWorks:
      'Transmits radio waves in a wide beam back to Earth’s Deep Space Network. Light and low-power, ideal for the Moon, Venus, Mercury, and Mars.',
    realWorldMission: 'Lunar Reconnaissance Orbiter',
    realWorldFact:
      'Radio waves travel at the speed of light—taking just 1.3 seconds to reach Earth from the Moon, or up to 20 minutes from Mars.',
  },
  {
    id: 'high_gain_dish',
    name: 'High-Gain Dish',
    shortName: 'H-DISH',
    category: 'comms',
    massKg: 85,
    powerW: -55,
    commsTier: 2,
    accentColor: '#00f0ff',
    badgeText: 'COM2',
    kidSummary: 'Giant parabolic radio dish needed to beam data across billions of kilometers from the outer planets!',
    howItWorks:
      'Focuses radio signals into a razor-sharp beam aimed right at Earth so faint transmissions from Jupiter, Saturn, or Neptune can still be heard clearly.',
    realWorldMission: 'Cassini & Voyager 2',
    realWorldFact:
      'Cassini’s 4-meter high-gain dish doubled as a sunshade during its early flyby of Venus before beaming back stunning photos of Saturn’s rings.',
  },

  // SCIENTIFIC INSTRUMENTS
  {
    id: 'spectrometer',
    name: 'Imaging Spectrometer',
    shortName: 'SPEC',
    category: 'science',
    massKg: 40,
    powerW: -35,
    accentColor: '#a78bfa',
    badgeText: 'SCI',
    kidSummary: 'Splits light into a rainbow barcode to discover what rocks, clouds, and ice are made of.',
    howItWorks:
      'Every chemical element absorbs and reflects unique wavelengths of light. By reading that light signature, scientists can identify water, methane, iron, or organic molecules from orbit.',
    realWorldMission: 'Mars Reconnaissance Orbiter & Dawn',
    realWorldFact:
      'Spectrometers helped prove that Mars once had flowing liquid water by spotting clay minerals locked in ancient riverbeds.',
  },
  {
    id: 'magnetometer',
    name: 'Fluxgate Magnetometer',
    shortName: 'MAG',
    category: 'science',
    massKg: 35,
    powerW: -25,
    accentColor: '#c084fc',
    badgeText: 'SCI',
    kidSummary: 'Detects invisible magnetic fields around planets—and can even sense salty oceans hidden under ice!',
    howItWorks:
      'Mounted on a boom away from the probe’s own electronics, it measures the strength and direction of planetary magnetospheres and induced magnetic currents.',
    realWorldMission: 'Galileo, MESSENGER, Europa Clipper',
    realWorldFact:
      'Galileo’s magnetometer discovered Europa’s hidden saltwater ocean because salty water conducts electricity and creates a subtle magnetic ripple.',
  },
  {
    id: 'sar_radar',
    name: 'Synthetic-Aperture Radar',
    shortName: 'SAR',
    category: 'science',
    massKg: 85,
    powerW: -75,
    accentColor: '#2dd4bf',
    badgeText: 'RADAR',
    kidSummary: 'Bounces radio pulses straight through thick opaque clouds to map hidden mountains and volcanoes!',
    howItWorks:
      'Ordinary cameras cannot see through Venus’s thick sulfuric acid clouds. SAR fires microwave radar pulses and combines echoes as the probe moves to build sharp 3D surface maps.',
    realWorldMission: 'Magellan & VERITAS',
    realWorldFact:
      'NASA’s Magellan spacecraft used Synthetic-Aperture Radar to map 98% of Venus’s hidden surface, revealing giant lava plains and volcanoes.',
  },
  {
    id: 'ice_radar',
    name: 'Ice-Penetrating Radar',
    shortName: 'ICE-R',
    category: 'science',
    massKg: 90,
    powerW: -80,
    accentColor: '#22d3ee',
    badgeText: 'RADAR',
    kidSummary: 'Sends deep radio waves through kilometers of solid ice to look for buried liquid oceans.',
    howItWorks:
      'Low-frequency radar waves travel straight through frozen water ice and bounce back whenever they hit pockets of liquid brine or the boundary of a deep ocean.',
    realWorldMission: 'Europa Clipper (REASON)',
    realWorldFact:
      'Europa’s buried ocean is thought to hold twice as much liquid water as all of Earth’s oceans combined!',
  },
  {
    id: 'nuclear_drone',
    name: 'Nuclear Rotorcraft Drone',
    shortName: 'DRONE',
    category: 'science',
    massKg: 180,
    powerW: -90,
    accentColor: '#f472b6',
    badgeText: 'AERO',
    kidSummary: 'A flying multi-rotor science lab that hops across thick alien skies to sample dunes and craters!',
    howItWorks:
      'On worlds with dense atmospheres and low gravity like Saturn’s moon Titan, a rotorcraft can fly effortlessly using eight spinning rotors powered by an onboard nuclear battery.',
    realWorldMission: 'NASA Dragonfly (Titan)',
    realWorldFact:
      'Dragonfly is designed to fly dozens of kilometers across Titan’s orange haze—farther in one flight than Mars rovers drive in years!',
  },
  {
    id: 'plasma_detector',
    name: 'Plasma & Dust Analyzer',
    shortName: 'PLASMA',
    category: 'science',
    massKg: 50,
    powerW: -40,
    accentColor: '#818cf8',
    badgeText: 'SCI',
    kidSummary: 'Catches electrically charged solar wind particles and microscopic space dust floating in rings or plumes.',
    howItWorks:
      'Uses sensitive electric antennas and impact sensors to study invisible plasma waves, auroras, and icy dust grains blasted into space by geysers or ring collisions.',
    realWorldMission: 'Cassini & Voyager 2',
    realWorldFact:
      'Cassini’s dust analyzer tasted microscopic ice grains erupting from Saturn’s moon Enceladus and found ingredients for life!',
  },
];

export const COMPONENT_MAP: Record<ComponentId, ProbeComponentDef> = {
  core: CORE_COMPONENT,
  ...Object.fromEntries(COMPONENTS.map((c) => [c.id, c])),
} as Record<ComponentId, ProbeComponentDef>;

export const HAZARDS: Record<HazardId, HazardDef> = {
  thick_clouds: {
    id: 'thick_clouds',
    name: 'Opaque Cloud Deck',
    icon: '☁',
    color: '#fbbf24',
    kidSummary: 'Thick sulfuric-acid clouds completely block normal cameras from seeing the ground.',
    solutionHint: 'Equip Synthetic-Aperture Radar (SAR) to pierce right through the clouds.',
    realWorldNote: 'Venus is wrapped in clouds 20 km thick that reflect 75% of sunlight.',
  },
  extreme_heat: {
    id: 'extreme_heat',
    name: 'Blistering Solar Heat',
    icon: '☀',
    color: '#fb923c',
    kidSummary: 'Intense sunlight near the Sun will melt unprotected circuits in minutes!',
    solutionHint: 'Add a Ceramic Sunshield to reflect heat away from your instruments.',
    realWorldNote: 'Sunlight at Mercury is up to 11 times stronger than at Earth.',
  },
  dim_sunlight: {
    id: 'dim_sunlight',
    name: 'Weak Distant Sunlight',
    icon: '◐',
    color: '#facc15',
    kidSummary: 'Far from the Sun, each Solar Array produces much less electricity.',
    solutionHint: 'Stack extra Solar Arrays, add a Fuel Cell, or switch to an RTG Nuclear Battery.',
    realWorldNote: 'At Mars, solar panels generate less than half the power they make at Earth.',
  },
  deep_space_comms: {
    id: 'deep_space_comms',
    name: 'Deep Space Distance',
    icon: '📡',
    color: '#00f0ff',
    kidSummary: 'Millions or billions of kilometers away, small antennas are too faint for Earth to hear.',
    solutionHint: 'Install a High-Gain Dish to focus your radio signal back to Earth.',
    realWorldNote: 'Signals from Neptune take over 4 hours at light speed to reach NASA’s Deep Space Network.',
  },
  intense_radiation: {
    id: 'intense_radiation',
    name: 'Deadly Radiation Belts',
    icon: '☢',
    color: '#f43f5e',
    kidSummary: 'High-energy trapped particles will scramble and fry unshielded electronics.',
    solutionHint: 'Protect your bus with a Titanium Radiation Vault.',
    realWorldNote: 'Jupiter’s radiation belts are millions of times stronger than Earth’s Van Allen belts.',
  },
  subsurface_ice: {
    id: 'subsurface_ice',
    name: 'Kilometers of Solid Ice',
    icon: '❄',
    color: '#22d3ee',
    kidSummary: 'A thick frozen crust hides the mysterious ocean underneath.',
    solutionHint: 'Equip Ice-Penetrating Radar to scan through the frozen shell.',
    realWorldNote: 'Europa’s ice crust is estimated to be 15 to 25 kilometers thick.',
  },
  extreme_cold: {
    id: 'extreme_cold',
    name: 'Deep Space Cryo-Freeze',
    icon: '🌡',
    color: '#60a5fa',
    kidSummary: 'Temperatures plunge below -180 °C, freezing batteries and sensors solid.',
    solutionHint: 'Wrap the probe with Thermal Cryo-Blankets to keep internal systems warm.',
    realWorldNote: 'At Neptune, cloud-top temperatures drop to -214 °C.',
  },
  thick_atmosphere: {
    id: 'thick_atmosphere',
    name: 'Dense Methane Haze',
    icon: '🌀',
    color: '#f472b6',
    kidSummary: 'Thick orange nitrogen-methane air makes flying possible—and exploring from orbit tricky!',
    solutionHint: 'Pack a Nuclear Rotorcraft Drone to fly beneath the haze and sample the surface.',
    realWorldNote: 'Titan’s atmosphere is 4 times denser than Earth’s air, making it a paradise for drones.',
  },
};

export interface ConceptPopupDef {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  realWorldExample: string;
  accentColor: string;
}

export const CONCEPT_POPUPS: Record<string, ConceptPopupDef> = {
  sar_clouds: {
    id: 'sar_clouds',
    title: 'New System: Cloud-Piercing Radar (SAR)',
    subtitle: 'Seeing Through Venus’s Thick Clouds',
    body: 'Venus is completely wrapped in bright yellow sulfuric-acid clouds. Regular cameras only see fog! Synthetic-Aperture Radar (SAR) beams microwaves straight through the clouds to map hidden mountains and lava plains.',
    realWorldExample: 'Real-World Link: NASA’s Magellan probe mapped 98% of Venus using SAR in the 1990s.',
    accentColor: '#2dd4bf',
  },
  sunshield_heat: {
    id: 'sunshield_heat',
    title: 'New Hazard: Blistering Solar Heat',
    subtitle: 'Surviving Close to the Sun',
    body: 'Mercury orbits so close to the Sun that Solar Arrays produce 250% power—awesome! However, that same sunlight will bake your probe’s electronics unless you install a Ceramic Sunshield.',
    realWorldExample: 'Real-World Link: MESSENGER and Parker Solar Probe hide behind white ceramic heat shields.',
    accentColor: '#fb923c',
  },
  dim_sunlight: {
    id: 'dim_sunlight',
    title: 'New Physics: The Inverse-Square Law',
    subtitle: 'Why Sunlight Fades Far From the Sun',
    body: 'As you travel farther from the Sun, sunlight spreads out over a much larger area. At Mars, each Solar Array makes only 45% of its normal power! Try adding extra Solar Arrays or a High-Capacity Fuel Cell.',
    realWorldExample: 'Real-World Link: Mars orbiters use wide solar wings, while deep-space probes switch to nuclear RTGs.',
    accentColor: '#fbbf24',
  },
  deep_space_rtg: {
    id: 'deep_space_rtg',
    title: 'New Systems: High-Gain Dish & RTG Power',
    subtitle: 'Entering Deep Space',
    body: 'Out in the Asteroid Belt and beyond, Medium-Gain Antennas are too weak to reach Earth—you now need a High-Gain Dish! And because sunlight is fading fast, an RTG Nuclear Battery gives steady power anywhere.',
    realWorldExample: 'Real-World Link: Voyager, Cassini, and New Horizons all pair giant High-Gain Dishes with RTGs.',
    accentColor: '#00f0ff',
  },
  radiation_vault: {
    id: 'radiation_vault',
    title: 'New Hazard: Jupiter’s Radiation Belts',
    subtitle: 'Shielding Against Charged Particles',
    body: 'Jupiter’s giant magnetic field traps high-speed radiation particles that fry ordinary spacecraft computers. Install a Titanium Radiation Vault—and note that sunlight is now down to 5%, so RTG Nuclear Batteries are essential!',
    realWorldExample: 'Real-World Link: Juno and Europa Clipper protect their avionics inside thick titanium vaults.',
    accentColor: '#f43f5e',
  },
  ice_radar: {
    id: 'ice_radar',
    title: 'New Instrument: Ice-Penetrating Radar',
    subtitle: 'Searching for Alien Oceans',
    body: 'Europa is covered in a thick shell of solid water ice, with a giant liquid ocean sloshing underneath. Ice-Penetrating Radar sends low-frequency radio waves straight through the ice to map the hidden sea.',
    realWorldExample: 'Real-World Link: NASA’s Europa Clipper carries the REASON ice-penetrating radar.',
    accentColor: '#22d3ee',
  },
  cryo_cold: {
    id: 'cryo_cold',
    title: 'New Hazard: Deep Space Cryo-Freeze',
    subtitle: 'Keeping Warm at -180 °C',
    body: 'Out at Saturn and beyond, sunlight is less than 1% as bright as Earth and temperatures plunge below -180 °C. Wrap your probe with Thermal Cryo-Blankets so its batteries and instruments do not freeze!',
    realWorldExample: 'Real-World Link: Cassini and New Horizons used gold Multi-Layer Insulation blankets like a space thermos.',
    accentColor: '#60a5fa',
  },
  titan_drone: {
    id: 'titan_drone',
    title: 'New Instrument: Nuclear Rotorcraft Drone',
    subtitle: 'Flying on an Alien Moon',
    body: 'Saturn’s moon Titan has thick air and low gravity—perfect for flying! A Nuclear Rotorcraft Drone can hop between organic sand dunes and icy craters, collecting samples no orbiter could touch.',
    realWorldExample: 'Real-World Link: NASA’s Dragonfly mission is sending an 8-rotor nuclear octocopter to Titan.',
    accentColor: '#f472b6',
  },
};
