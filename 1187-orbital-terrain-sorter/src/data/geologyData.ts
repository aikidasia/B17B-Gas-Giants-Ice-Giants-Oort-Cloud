import type {
  ConceptPopup,
  GlossaryEntry,
  Sculptor,
  SculptorMeta,
  WorldId,
  WorldSpec,
} from '../types';

export const SCULPTORS: Record<Sculptor, SculptorMeta> = {
  impacts: {
    id: 'impacts',
    label: 'Impacts',
    keyHint: '1',
    color: '#f59e0b',
    bgTint: 'rgba(245, 158, 11, 0.18)',
    shortHint: 'Craters, raised rims, central peaks & ejecta rays',
  },
  volcanism: {
    id: 'volcanism',
    label: 'Volcanism',
    keyHint: '2',
    color: '#ef4444',
    bgTint: 'rgba(239, 68, 68, 0.18)',
    shortHint: 'Shield domes, calderas, lava flows & icy cryodomes',
  },
  tectonics: {
    id: 'tectonics',
    label: 'Tectonics',
    keyHint: '3',
    color: '#a855f7',
    bgTint: 'rgba(168, 85, 247, 0.18)',
    shortHint: 'Rift valleys, fault scarps, grabens & ridge belts',
  },
  erosion: {
    id: 'erosion',
    label: 'Erosion',
    keyHint: '4',
    color: '#06b6d4',
    bgTint: 'rgba(6, 182, 212, 0.18)',
    shortHint: 'Braided rivers, wind dunes, yardangs & deltas',
  },
};

export const SCULPTOR_ORDER: Sculptor[] = [
  'impacts',
  'volcanism',
  'tectonics',
  'erosion',
];

export const WORLDS: WorldSpec[] = [
  {
    id: 'moon',
    name: 'The Moon',
    shiftNumber: 1,
    tagline: 'Ancient Airless Impact Record',
    material: 'Silicate Rock & Basalt',
    atmosphere: 'None (Airless Vacuum)',
    cloudObscured: false,
    dominantSculptors: ['impacts', 'volcanism'],
    planetColor: '#94a3b8',
    planetBand: '#64748b',
    palette: {
      base: '#6f7682',
      mid: '#8b93a0',
      high: '#cbd5e1',
      shadow: '#272c35',
      accent: '#e2e8f0',
    },
    deductionClue:
      'Airless rocky world covered in bright rayed impact craters and dark ancient basalt lava plains.',
    realWorldFact:
      'Because the Moon has no wind or liquid water, impact craters and astronauts’ footprints can last for millions of years without eroding!',
    tileTemplates: [
      {
        featureKind: 'crater_rays',
        dominantSculptor: 'impacts',
        title: 'Rayed Impact Crater',
        clueTag: 'Bright radial ejecta streaks around circular bowl',
        correctiveTip:
          'Star-like streaks (ejecta rays) spraying outward from a circular bowl are a hallmark of an Impact crater.',
        elevationProfile: [0.48, 0.5, 0.54, 0.72, 0.42, 0.2, 0.16, 0.22, 0.16, 0.2, 0.42, 0.72, 0.54, 0.5, 0.48, 0.47],
      },
      {
        featureKind: 'central_peak_crater',
        dominantSculptor: 'impacts',
        title: 'Central-Peak Crater',
        clueTag: 'Terraced circular rim with rebounding middle mountain',
        correctiveTip:
          'A sharp central peak inside a circular bowl forms when rock rebounds right after a huge meteorite Impact.',
        elevationProfile: [0.45, 0.48, 0.65, 0.76, 0.35, 0.18, 0.24, 0.56, 0.54, 0.24, 0.18, 0.35, 0.76, 0.65, 0.48, 0.45],
      },
      {
        featureKind: 'lava_channels',
        dominantSculptor: 'volcanism',
        title: 'Sinuous Basalt Rille',
        clueTag: 'Dark smooth lava plain with winding molten channel',
        correctiveTip:
          'Smooth dark rock plains with winding collapsed lava tubes are shaped by ancient Volcanism.',
        elevationProfile: [0.52, 0.53, 0.52, 0.5, 0.46, 0.32, 0.28, 0.35, 0.48, 0.52, 0.54, 0.53, 0.52, 0.52, 0.51, 0.52],
      },
      {
        featureKind: 'multi_ring_basin',
        dominantSculptor: 'impacts',
        title: 'Multi-Ring Basin',
        clueTag: 'Giant concentric shockwave rings',
        correctiveTip:
          'Concentric bullseye rings spanning hundreds of kilometers are carved by massive asteroid Impacts.',
        elevationProfile: [0.5, 0.64, 0.44, 0.68, 0.36, 0.22, 0.18, 0.2, 0.18, 0.22, 0.36, 0.68, 0.44, 0.64, 0.5, 0.49],
      },
    ],
  },
  {
    id: 'mars',
    name: 'Mars',
    shiftNumber: 2,
    tagline: 'Red Planet of Giant Volcanoes & Ancient Rivers',
    material: 'Iron-Oxide Basalt Rock',
    atmosphere: 'Thin Carbon Dioxide (Clear)',
    cloudObscured: false,
    dominantSculptors: ['volcanism', 'erosion', 'tectonics'],
    planetColor: '#d96b43',
    planetBand: '#9f3f22',
    palette: {
      base: '#9c4c33',
      mid: '#c06848',
      high: '#e8a27c',
      shadow: '#421d14',
      accent: '#f5cba7',
    },
    deductionClue:
      'Rust-red rocky world with massive shield volcanoes, a continent-wide rift canyon, and dry ancient riverbeds.',
    realWorldFact:
      'Mars hosts Olympus Mons—a shield volcano three times taller than Mt. Everest—and dry braided valleys that prove liquid water once flowed there.',
    tileTemplates: [
      {
        featureKind: 'shield_volcano',
        dominantSculptor: 'volcanism',
        title: 'Giant Shield Volcano',
        clueTag: 'Broad gently sloping mountain with summit caldera',
        correctiveTip:
          'Notice the broad dome rising high above the plains in Relief view—that is a Shield Volcano built by runny lava!',
        elevationProfile: [0.22, 0.28, 0.38, 0.52, 0.66, 0.8, 0.88, 0.68, 0.68, 0.88, 0.8, 0.66, 0.52, 0.38, 0.28, 0.22],
      },
      {
        featureKind: 'rift_valley',
        dominantSculptor: 'tectonics',
        title: 'Canyon Rift System',
        clueTag: 'Straight deep chasm with steep parallel walls',
        correctiveTip:
          'Straight, sharp-walled canyons splitting the crust apart are carved by Tectonics, not rivers.',
        elevationProfile: [0.72, 0.73, 0.72, 0.7, 0.66, 0.24, 0.14, 0.13, 0.14, 0.24, 0.66, 0.7, 0.72, 0.73, 0.72, 0.72],
      },
      {
        featureKind: 'braided_river',
        dominantSculptor: 'erosion',
        title: 'Ancient Outflow Valley',
        clueTag: 'Branching teardrop islands & winding dry channels',
        correctiveTip:
          'Branching channels with streamlined teardrop islands are classic signs of water Erosion.',
        elevationProfile: [0.62, 0.6, 0.58, 0.42, 0.38, 0.48, 0.32, 0.28, 0.44, 0.34, 0.42, 0.58, 0.6, 0.62, 0.63, 0.62],
      },
      {
        featureKind: 'wind_dunes',
        dominantSculptor: 'erosion',
        title: 'Barchan Sand Dunes',
        clueTag: 'Crescent-shaped ridges sculpted by steady winds',
        correctiveTip:
          'Repeating crescent ripples aligned in one direction are wind-blown sand dunes—pure Erosion!',
        elevationProfile: [0.42, 0.52, 0.6, 0.44, 0.42, 0.54, 0.62, 0.45, 0.43, 0.55, 0.63, 0.45, 0.42, 0.52, 0.6, 0.44],
      },
      {
        featureKind: 'central_peak_crater',
        dominantSculptor: 'impacts',
        title: 'Rampart Impact Crater',
        clueTag: 'Circular bowl with raised rim & central rebound peak',
        correctiveTip:
          'Use Relief Scanner: a sunken floor below the surrounding plain plus a raised rim means Impact!',
        elevationProfile: [0.5, 0.52, 0.68, 0.74, 0.32, 0.2, 0.28, 0.52, 0.5, 0.28, 0.2, 0.32, 0.74, 0.68, 0.52, 0.5],
      },
    ],
  },
  {
    id: 'venus',
    name: 'Venus',
    shiftNumber: 3,
    tagline: 'Cloud-Shrouded Volcanic Greenhouse',
    material: 'Basalt Rock (Superheated)',
    atmosphere: 'Thick Opaque Sulfuric Clouds',
    cloudObscured: true,
    dominantSculptors: ['volcanism', 'tectonics'],
    planetColor: '#e2b969',
    planetBand: '#b8893c',
    palette: {
      base: '#8a6b35',
      mid: '#b58d47',
      high: '#e8c97e',
      shadow: '#382913',
      accent: '#fde68a',
      cloud: '#e8d7a8',
      cloudSwirl: '#d1b575',
    },
    deductionClue:
      'Hidden under thick yellow clouds—Radar reveals vast volcanic lava domes and wrinkled tectonic ridge belts.',
    realWorldFact:
      'Because Venus is wrapped in permanent clouds, NASA’s Magellan spacecraft mapped almost the entire planet using imaging radar!',
    tileTemplates: [
      {
        featureKind: 'caldera_pit',
        dominantSculptor: 'volcanism',
        title: 'Pancake Lava Dome',
        clueTag: 'Thick circular volcanic dome with collapsed center',
        correctiveTip:
          'Toggle Radar Mode! Thick dome edges with radiating lava aprons are classic Volcanism on Venus.',
        cloudObscured: true,
        elevationProfile: [0.3, 0.32, 0.36, 0.68, 0.76, 0.74, 0.58, 0.52, 0.58, 0.74, 0.76, 0.68, 0.36, 0.32, 0.3, 0.3],
      },
      {
        featureKind: 'ridge_belt',
        dominantSculptor: 'tectonics',
        title: 'Tessera Ridge Belt',
        clueTag: 'Radar-bright crinkled crust folds & intersecting fractures',
        correctiveTip:
          'Bright parallel crumpled ridges in Radar Mode show crust squeezed and buckled by Tectonics.',
        cloudObscured: true,
        elevationProfile: [0.42, 0.62, 0.45, 0.68, 0.48, 0.72, 0.44, 0.66, 0.46, 0.7, 0.44, 0.64, 0.46, 0.6, 0.44, 0.42],
      },
      {
        featureKind: 'lava_channels',
        dominantSculptor: 'volcanism',
        title: 'Vast Lava Plain',
        clueTag: 'Radar-dark smooth plains fed by bright lava streams',
        correctiveTip:
          'Long winding lava channels feeding radar-dark plains are created by widespread Volcanism.',
        cloudObscured: true,
        elevationProfile: [0.48, 0.49, 0.48, 0.46, 0.34, 0.3, 0.34, 0.46, 0.48, 0.5, 0.49, 0.48, 0.48, 0.49, 0.48, 0.48],
      },
      {
        featureKind: 'graben_trough',
        dominantSculptor: 'tectonics',
        title: 'Stretched Graben Rift',
        clueTag: 'Dropped fault block between bright parallel cliff lines',
        correctiveTip:
          'Parallel radar-bright cliff walls with a sunken block between them form a tectonic Graben.',
        cloudObscured: true,
        elevationProfile: [0.68, 0.69, 0.68, 0.66, 0.32, 0.28, 0.28, 0.29, 0.28, 0.28, 0.32, 0.66, 0.68, 0.69, 0.68, 0.68],
      },
    ],
  },
  {
    id: 'mercury',
    name: 'Mercury',
    shiftNumber: 4,
    tagline: 'Shrinking Iron-Core World',
    material: 'Dense Silicate Rock & Iron Core',
    atmosphere: 'None (Ultra-Thin Exosphere)',
    cloudObscured: false,
    dominantSculptors: ['impacts', 'tectonics'],
    planetColor: '#8c8680',
    planetBand: '#5d5853',
    palette: {
      base: '#5c5854',
      mid: '#7d7771',
      high: '#b5afa8',
      shadow: '#23201e',
      accent: '#d6d1cb',
    },
    deductionClue:
      'Airless dark-gray rocky world packed with multi-ring basins and giant curved tectonic cliffs from planetary shrinkage.',
    realWorldFact:
      'As Mercury’s huge iron core cooled and contracted, its rocky crust wrinkled like a drying apple, forming cliffs (lobate scarps) up to 3 km tall!',
    tileTemplates: [
      {
        featureKind: 'fault_scarp',
        dominantSculptor: 'tectonics',
        title: 'Lobate Thrust Scarp',
        clueTag: 'Long curved cliff where shrinking crust buckled upward',
        correctiveTip:
          'A single sweeping cliff casting a sharp shadow across the terrain is a thrust fault scarp—Tectonics!',
        elevationProfile: [0.34, 0.35, 0.36, 0.37, 0.38, 0.4, 0.68, 0.72, 0.7, 0.68, 0.66, 0.65, 0.64, 0.63, 0.62, 0.62],
      },
      {
        featureKind: 'multi_ring_basin',
        dominantSculptor: 'impacts',
        title: 'Caloris-Type Basin',
        clueTag: 'Massive ringed crater floor with fractured rim',
        correctiveTip:
          'Giant concentric circular rings are unmistakable signatures of an asteroid Impact basin.',
        elevationProfile: [0.54, 0.7, 0.46, 0.72, 0.38, 0.2, 0.16, 0.18, 0.16, 0.2, 0.38, 0.72, 0.46, 0.7, 0.54, 0.52],
      },
      {
        featureKind: 'crater_rays',
        dominantSculptor: 'impacts',
        title: 'Fresh Rayed Crater',
        clueTag: 'Bright radial ejecta blanket over dark gray plains',
        correctiveTip:
          'Bright radial streaks blasting outward from a circular pit always indicate an Impact.',
        elevationProfile: [0.46, 0.48, 0.54, 0.7, 0.38, 0.18, 0.15, 0.2, 0.15, 0.18, 0.38, 0.7, 0.54, 0.48, 0.46, 0.46],
      },
      {
        featureKind: 'fault_scarp',
        dominantSculptor: 'tectonics',
        secondarySculptor: 'impacts',
        title: 'Scarp Cutting Crater',
        clueTag: 'Curved thrust cliff slicing straight across an older crater',
        correctiveTip:
          'When a long thrust cliff slices across terrain, crust compression (Tectonics) is the dominant sculptor.',
        elevationProfile: [0.32, 0.34, 0.36, 0.38, 0.4, 0.68, 0.74, 0.72, 0.7, 0.68, 0.66, 0.65, 0.64, 0.63, 0.62, 0.62],
      },
    ],
  },
  {
    id: 'io',
    name: 'Io',
    shiftNumber: 5,
    tagline: 'Tidal-Heated Volcanic Furnace',
    material: 'Sulfur-Coated Silicate Rock',
    atmosphere: 'Thin Sulfur Dioxide Plumes',
    cloudObscured: false,
    dominantSculptors: ['volcanism', 'tectonics'],
    planetColor: '#e5c64f',
    planetBand: '#b87e22',
    palette: {
      base: '#a89638',
      mid: '#d4be4c',
      high: '#f5e88c',
      shadow: '#382a10',
      accent: '#ef4444',
    },
    deductionClue:
      'Sulfur-yellow moon constantly resurfaced by dark lava calderas and glowing flows—almost no impact craters survive!',
    realWorldFact:
      'Jupiter’s immense gravity stretches and squeezes Io like a stress ball, melting its interior and fueling over 400 active volcanoes!',
    tileTemplates: [
      {
        featureKind: 'caldera_pit',
        dominantSculptor: 'volcanism',
        secondarySculptor: 'tectonics',
        title: 'Active Sulfur Patera',
        clueTag: 'Irregular dark lava lake with glowing rim & radial flows',
        correctiveTip:
          'Dark scalloped lava lakes with bright flows pouring outward are active Volcanic calderas.',
        elevationProfile: [0.54, 0.56, 0.6, 0.64, 0.42, 0.32, 0.3, 0.31, 0.3, 0.32, 0.42, 0.64, 0.6, 0.56, 0.54, 0.54],
      },
      {
        featureKind: 'lava_channels',
        dominantSculptor: 'volcanism',
        secondarySculptor: 'impacts',
        title: 'Fresh Lava Overprint',
        clueTag: 'Branching dark magma rivers burying older surface',
        correctiveTip:
          'Even with subtle older markings underneath, fresh dark magma flows mean Volcanism dominates!',
        elevationProfile: [0.5, 0.52, 0.55, 0.58, 0.54, 0.46, 0.44, 0.48, 0.54, 0.56, 0.52, 0.5, 0.49, 0.5, 0.5, 0.5],
      },
      {
        featureKind: 'fault_scarp',
        dominantSculptor: 'tectonics',
        secondarySculptor: 'volcanism',
        title: 'Tilted Thrust Mountain',
        clueTag: 'Sharp fractured crustal block shoved skyward',
        correctiveTip:
          'Huge jagged mountain blocks pushed up along straight fault lines are formed by Tectonics.',
        elevationProfile: [0.3, 0.32, 0.36, 0.42, 0.52, 0.78, 0.84, 0.76, 0.64, 0.52, 0.44, 0.38, 0.34, 0.32, 0.31, 0.3],
      },
      {
        featureKind: 'shield_volcano',
        dominantSculptor: 'volcanism',
        title: 'Plume-Ringed Vent',
        clueTag: 'Central dark vent surrounded by bright fallout ring',
        correctiveTip:
          'A raised volcanic cone with a central glowing vent and radial lava aprons is Volcanism.',
        elevationProfile: [0.28, 0.34, 0.44, 0.56, 0.68, 0.8, 0.84, 0.64, 0.64, 0.84, 0.8, 0.68, 0.56, 0.44, 0.34, 0.28],
      },
    ],
  },
  {
    id: 'europa',
    name: 'Europa',
    shiftNumber: 6,
    tagline: 'Fractured Ice Shell Over Global Ocean',
    material: 'Water-Ice Crust Over Liquid Ocean',
    atmosphere: 'Ultra-Thin Oxygen Exosphere',
    cloudObscured: false,
    dominantSculptors: ['tectonics', 'volcanism'],
    planetColor: '#cbe4f2',
    planetBand: '#9c7258',
    palette: {
      base: '#8db4c9',
      mid: '#b9d8e8',
      high: '#e8f5fc',
      shadow: '#3b4e5c',
      accent: '#b86f52',
    },
    deductionClue:
      'Smooth icy shell crisscrossed by rust-tinted tectonic cracks and smooth cryovolcanic ice domes.',
    realWorldFact:
      'On icy moons like Europa, solid water ice acts like bedrock while warm slushy ice from below erupts as cryovolcanism!',
    tileTemplates: [
      {
        featureKind: 'ridge_belt',
        dominantSculptor: 'tectonics',
        title: 'Double Ice Ridges',
        clueTag: 'Crisscrossing reddish-brown fractures in bright water ice',
        correctiveTip:
          'Long straight crisscrossing double ridges are fractures opened and squeezed by icy Tectonics.',
        elevationProfile: [0.46, 0.48, 0.64, 0.42, 0.64, 0.48, 0.46, 0.48, 0.66, 0.4, 0.66, 0.48, 0.46, 0.48, 0.47, 0.46],
      },
      {
        featureKind: 'graben_trough',
        dominantSculptor: 'tectonics',
        secondarySculptor: 'volcanism',
        title: 'Ice-Pull Band',
        clueTag: 'Ice plates pulling apart like Earth’s mid-ocean ridges',
        correctiveTip:
          'Parallel bands where an icy crust stretches apart are a classic example of icy Tectonics.',
        elevationProfile: [0.66, 0.66, 0.64, 0.6, 0.34, 0.3, 0.32, 0.34, 0.32, 0.3, 0.34, 0.6, 0.64, 0.66, 0.66, 0.66],
      },
      {
        featureKind: 'cryovolcano_dome',
        dominantSculptor: 'volcanism',
        secondarySculptor: 'tectonics',
        title: 'Cryovolcanic Ice Dome',
        clueTag: 'Smooth warm-ice blister pushing up through fractured crust',
        correctiveTip:
          'Warm slushy ice erupting to form a smooth circular dome is Cryovolcanism—sort into Volcanism!',
        elevationProfile: [0.34, 0.36, 0.42, 0.56, 0.72, 0.82, 0.86, 0.82, 0.82, 0.86, 0.82, 0.72, 0.56, 0.42, 0.36, 0.34],
      },
      {
        featureKind: 'rift_valley',
        dominantSculptor: 'tectonics',
        title: 'Chaos Fracture Zone',
        clueTag: 'Broken ice rafts separated by deep linear rifts',
        correctiveTip:
          'Sharp linear cracks breaking an ice sheet into drifting blocks are powered by Tectonics.',
        elevationProfile: [0.68, 0.68, 0.66, 0.62, 0.24, 0.18, 0.2, 0.18, 0.24, 0.62, 0.66, 0.68, 0.68, 0.66, 0.66, 0.68],
      },
    ],
  },
  {
    id: 'titan',
    name: 'Titan',
    shiftNumber: 7,
    tagline: 'Hazy World of Methane Rivers & Ice Bedrock',
    material: 'Water-Ice Bedrock & Liquid Methane',
    atmosphere: 'Dense Orange Nitrogen-Methane Haze',
    cloudObscured: true,
    dominantSculptors: ['erosion', 'volcanism'],
    planetColor: '#d98a36',
    planetBand: '#a65e1c',
    palette: {
      base: '#7a5832',
      mid: '#a67a44',
      high: '#d6ab6d',
      shadow: '#2b1e10',
      accent: '#38bdf8',
      cloud: '#d98a36',
      cloudSwirl: '#b8681f',
    },
    deductionClue:
      'Wrapped in thick orange haze—Radar reveals liquid methane rivers, shoreline deltas, and hydrocarbon dunes!',
    realWorldFact:
      'Titan is the only world besides Earth with rain, rivers, and lakes on its surface—except the rain is liquid methane and the pebbles are frozen water ice!',
    tileTemplates: [
      {
        featureKind: 'methane_delta',
        dominantSculptor: 'erosion',
        title: 'Methane River Delta',
        clueTag: 'Radar-dark winding river feeding into a flat liquid sea',
        correctiveTip:
          'Switch to Radar Mode! Winding channels fanning into a dark smooth basin are liquid methane Erosion.',
        cloudObscured: true,
        elevationProfile: [0.64, 0.62, 0.58, 0.48, 0.42, 0.32, 0.24, 0.2, 0.2, 0.22, 0.26, 0.34, 0.44, 0.56, 0.6, 0.62],
      },
      {
        featureKind: 'wind_dunes',
        dominantSculptor: 'erosion',
        secondarySculptor: 'tectonics',
        title: 'Hydrocarbon Dune Sea',
        clueTag: 'Long parallel wind-swept sand ridges across icy plains',
        correctiveTip:
          'Parallel sweeping dune streaks in Radar Mode are sculpted by atmospheric wind Erosion!',
        cloudObscured: true,
        elevationProfile: [0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.44],
      },
      {
        featureKind: 'cryovolcano_dome',
        dominantSculptor: 'volcanism',
        title: 'Icy Cryovolcano',
        clueTag: 'Radar-bright broad ice mountain with summit pit',
        correctiveTip:
          'A broad radar-bright dome with a summit vent on an icy world is Cryovolcanism (Volcanism)!',
        cloudObscured: true,
        elevationProfile: [0.26, 0.32, 0.42, 0.56, 0.72, 0.84, 0.86, 0.66, 0.66, 0.86, 0.84, 0.72, 0.56, 0.42, 0.32, 0.26],
      },
      {
        featureKind: 'braided_river',
        dominantSculptor: 'erosion',
        secondarySculptor: 'impacts',
        title: 'Incised Methane Canyon',
        clueTag: 'Branching drainage network carving into icy hills',
        correctiveTip:
          'Tree-like branching networks cutting downhill are carved by flowing liquid Erosion.',
        cloudObscured: true,
        elevationProfile: [0.66, 0.64, 0.54, 0.38, 0.46, 0.3, 0.24, 0.36, 0.28, 0.42, 0.54, 0.62, 0.65, 0.66, 0.66, 0.66],
      },
    ],
  },
  {
    id: 'earth',
    name: 'Earth',
    shiftNumber: 8,
    tagline: 'Living Engine of All Four Sculptors',
    material: 'Silicate Rock, Liquid Water & Active Plates',
    atmosphere: 'Nitrogen-Oxygen Weather System',
    cloudObscured: false,
    dominantSculptors: ['erosion', 'tectonics', 'volcanism', 'impacts'],
    planetColor: '#3b82f6',
    planetBand: '#22c55e',
    palette: {
      base: '#3b6e5c',
      mid: '#5a8f6f',
      high: '#c9b88b',
      shadow: '#1b3838',
      accent: '#38bdf8',
    },
    deductionClue:
      'Active rocky ocean world where plate tectonics, volcanoes, rushing rivers, and wind constantly recycle the crust.',
    realWorldFact:
      'Earth is shaped by all four geological sculptors at once—which is why studying Earth helps geologists decode every other planet in our Solar System!',
    tileTemplates: [
      {
        featureKind: 'yardangs',
        dominantSculptor: 'erosion',
        title: 'Desert Yardang Field',
        clueTag: 'Streamlined wind-carved rock fins aligned like ship hulls',
        correctiveTip:
          'Long, sleek rock ridges carved by sandblasting winds are Yardangs—a classic Erosion landform.',
        elevationProfile: [0.42, 0.58, 0.44, 0.4, 0.6, 0.42, 0.4, 0.62, 0.44, 0.4, 0.58, 0.44, 0.42, 0.56, 0.44, 0.42],
      },
      {
        featureKind: 'rift_valley',
        dominantSculptor: 'tectonics',
        secondarySculptor: 'erosion',
        title: 'Continental Rift Valley',
        clueTag: 'Steep stepped fault cliffs pulling a continent apart',
        correctiveTip:
          'Stepped parallel fault walls dropping a wide valley floor mean active plate Tectonics!',
        elevationProfile: [0.74, 0.74, 0.72, 0.6, 0.48, 0.24, 0.18, 0.18, 0.18, 0.24, 0.48, 0.6, 0.72, 0.74, 0.74, 0.74],
      },
      {
        featureKind: 'shield_volcano',
        dominantSculptor: 'volcanism',
        secondarySculptor: 'erosion',
        title: 'Oceanic Shield Island',
        clueTag: 'Broad basaltic mountain with dark summit caldera',
        correctiveTip:
          'A broad volcanic mountain with radiating lava ribs and a summit caldera is built by Volcanism.',
        elevationProfile: [0.2, 0.28, 0.4, 0.54, 0.7, 0.82, 0.88, 0.68, 0.68, 0.88, 0.82, 0.7, 0.54, 0.4, 0.28, 0.2],
      },
      {
        featureKind: 'central_peak_crater',
        dominantSculptor: 'impacts',
        secondarySculptor: 'erosion',
        title: 'Eroded Impact Structure',
        clueTag: 'Circular shock ring & central uplift weathered by time',
        correctiveTip:
          'Even when weathered by rain, a circular shock ring with a central uplift is an ancient Impact!',
        elevationProfile: [0.48, 0.5, 0.62, 0.68, 0.36, 0.26, 0.32, 0.52, 0.5, 0.32, 0.26, 0.36, 0.68, 0.62, 0.5, 0.48],
      },
      {
        featureKind: 'braided_river',
        dominantSculptor: 'erosion',
        title: 'Glacial Braided River',
        clueTag: 'Interweaving silver water channels & gravel bars',
        correctiveTip:
          'Interweaving channels splitting and rejoining around sediment bars are sculpted by water Erosion.',
        elevationProfile: [0.6, 0.58, 0.46, 0.36, 0.44, 0.3, 0.26, 0.4, 0.32, 0.44, 0.56, 0.6, 0.62, 0.6, 0.6, 0.6],
      },
    ],
  },
];

export const WORLD_BY_ID: Record<WorldId, WorldSpec> = Object.fromEntries(
  WORLDS.map((w) => [w.id, w])
) as Record<WorldId, WorldSpec>;

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  tutorial_welcome: {
    id: 'tutorial_welcome',
    badge: 'MISSION BRIEFING • STEP 1',
    title: 'Four Universal Geological Sculptors',
    body: 'Every rocky and icy world in our Solar System is shaped by the same four processes: Impacts, Volcanism, Tectonics, and Erosion. Unlabeled orbital tiles are arriving on the belt—sort each tile into its matching gate before it reaches the end!',
    tip: 'Click or tap any gate button below (or press keys 1–4, or drag a tile straight to its gate).',
    vocabTerm: 'Comparative Planetology',
    vocabDef: 'Studying landforms on Earth and other planets side-by-side to learn how worlds evolve.',
  },
  relief_scanner: {
    id: 'relief_scanner',
    badge: 'NEW TOOL UNLOCKED • SHIFT 2',
    title: 'Relief & Slope Scanner',
    body: 'From straight above, a sunken Impact Crater and a tall Shield Volcano can both look circular! Activate the Relief Scanner to overlay elevation contour lines and a live height cross-section along the bottom of every tile.',
    tip: 'Press [E] or tap "Relief Scan" anytime: craters dip below the plain with a raised rim, while volcanoes rise like domes!',
    vocabTerm: 'Topographic Relief',
    vocabDef: 'The height difference between the highest peaks and lowest valleys on a planet’s surface.',
  },
  radar_mode: {
    id: 'radar_mode',
    badge: 'NEW TOOL UNLOCKED • SHIFT 3',
    title: 'Orbital Radar Imaging (SAR)',
    body: 'This mystery world is wrapped in thick, opaque clouds—regular optical cameras only see blank cloud swirls! Switch to Radar Mode to beam radio waves straight through the atmosphere and map the solid terrain beneath.',
    tip: 'Press [R] or tap "Radar" to see through clouds. Bright radar = rough cliffs/lava; dark radar = smooth plains or liquid.',
    vocabTerm: 'Synthetic Aperture Radar (SAR)',
    vocabDef: 'A spacecraft instrument that bounces radio waves off a planet’s surface to make detailed maps through thick clouds or darkness.',
  },
  overlapping_features: {
    id: 'overlapping_features',
    badge: 'FIELD TECHNIQUE • SHIFT 5',
    title: 'Overlapping Surface History',
    body: 'Real planetary surfaces are layered like a scrapbook! From now on, some tiles show two processes at once—such as fresh lava burying old craters, or a fault cliff cutting across a basin. Identify the dominant sculptor reshaping the tile.',
    tip: 'Use the Relief Scanner and check which landform cuts across or covers the other—in geology, the younger feature cuts the older one!',
    vocabTerm: 'Cross-Cutting Relationships',
    vocabDef: 'A real geology rule: if a lava flow or fault crack cuts across another feature, that lava or fault happened more recently.',
  },
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Impact Basin',
    sculptor: 'impacts',
    definition: 'A giant circular bowl (often with multiple rings) blasted into a planet’s crust by a high-speed asteroid or comet.',
    example: 'Caloris Basin on Mercury and Mare Orientale on the Moon.',
  },
  {
    term: 'Ejecta Rays',
    sculptor: 'impacts',
    definition: 'Bright streaks of pulverized rock or ice thrown far outward in a star pattern during a meteorite impact.',
    example: 'Tycho Crater’s bright rays visible on the Moon with binoculars.',
  },
  {
    term: 'Central Peak',
    sculptor: 'impacts',
    definition: 'A mountain in the middle of a large crater formed when deeply compressed rock springs back upward right after impact.',
    example: 'Gale Crater on Mars (home of the Curiosity rover).',
  },
  {
    term: 'Shield Volcano',
    sculptor: 'volcanism',
    definition: 'A wide, gently sloping volcanic mountain built layer by layer from runny basalt lava flows.',
    example: 'Mauna Loa on Earth and Olympus Mons on Mars.',
  },
  {
    term: 'Caldera',
    sculptor: 'volcanism',
    definition: 'A large bowl-shaped collapse pit at the top of a volcano where the roof sank after magma drained out below.',
    example: 'Kīlauea on Earth and Loki Patera on Io.',
  },
  {
    term: 'Cryovolcanism',
    sculptor: 'volcanism',
    definition: '“Ice volcanism” on cold outer worlds, where slushy water, ammonia, or methane erupts instead of molten rock.',
    example: 'Smooth ice domes on Europa and icy peaks on Titan.',
  },
  {
    term: 'Rift Valley',
    sculptor: 'tectonics',
    definition: 'A deep, straight-walled chasm formed when a planet’s crust stretches and pulls apart along huge fractures.',
    example: 'East African Rift on Earth and Valles Marineris on Mars.',
  },
  {
    term: 'Graben',
    sculptor: 'tectonics',
    definition: 'A flat-floored trough created when a block of crust drops down between two parallel fault cracks.',
    example: 'Stretched plains on Venus, Mars, and Europa.',
  },
  {
    term: 'Fault Scarp',
    sculptor: 'tectonics',
    definition: 'A steep, sweeping cliff created when rock layers are shoved up and over each other as a planet’s crust compresses.',
    example: 'Giant lobate scarps on shrinking Mercury.',
  },
  {
    term: 'Braided Channel',
    sculptor: 'erosion',
    definition: 'A network of winding river paths that split and rejoin around teardrop-shaped islands of gravel or ice.',
    example: 'Glacial rivers in Alaska, ancient Mars valleys, and Titan’s methane rivers.',
  },
  {
    term: 'Yardang',
    sculptor: 'erosion',
    definition: 'A streamlined ridge of rock carved by relentless desert winds carrying sand grains—shaped like an upside-down boat hull.',
    example: 'Lut Desert on Earth and Medusae Fossae on Mars.',
  },
  {
    term: 'Radar Imaging (SAR)',
    sculptor: 'tool',
    definition: 'Bouncing radio pulses off a world’s surface to map terrain through thick clouds. Rough terrain glows bright; smooth flats look dark.',
    example: 'Used by NASA’s Magellan at Venus and Cassini at Titan.',
  },
  {
    term: 'Topographic Relief',
    sculptor: 'tool',
    definition: 'Measuring elevation highs and lows (shown with contour lines and cross-sections) to tell sunken craters apart from tall volcanic domes.',
    example: 'Laser altimeters orbiting the Moon and Mars.',
  },
];
