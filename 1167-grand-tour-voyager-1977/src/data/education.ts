import { EducationalCard } from '../types';

export const INTRO_TUTORIAL_STEPS: EducationalCard[] = [
  {
    id: 'tut_1',
    tag: 'STEP 1 OF 3 · MISSION BRIEFING',
    title: 'The Once-in-176-Years Alignment',
    body: 'It is August 1977. For the first time since Thomas Jefferson was president, Jupiter, Saturn, Uranus, and Neptune are lined up on the same side of the Sun. As Voyager 2 Mission Director, you will chain all four planets into one historic 12-year Grand Tour!',
    glossaryTerm: 'ASTRONOMICAL UNIT (AU)',
    glossaryText: '1 AU is the average distance from Earth to the Sun (about 150 million km). Neptune orbits 30 times farther away at 30.1 AU!',
    realWorldText: 'Without this rare 176-year alignment, reaching Neptune with 1970s rockets would have taken over 30 years of flight time.',
  },
  {
    id: 'tut_2',
    tag: 'STEP 2 OF 3 · TRAJECTORY & SLINGSHOTS',
    title: 'Plot Your Launch & Gravity Assists',
    body: 'Use the Angle and Thrust sliders (or tap "JPL Aim" for NASA\'s computed solution) until the dotted gold path locks onto Jupiter\'s glowing Gravity Assist ring. Then press "Launch Voyager" and use the 1x–100x time-warp buttons to fast-forward across the years!',
    glossaryTerm: 'SPHERE OF INFLUENCE (SOI)',
    glossaryText: 'The invisible gravity zone around a planet where its pull becomes strong enough to bend and slingshot a passing spacecraft.',
    realWorldText: 'Voyager 2 launched on August 20, 1977 from Cape Canaveral aboard a Titan IIIE-Centaur rocket.',
  },
  {
    id: 'tut_3',
    tag: 'STEP 3 OF 3 · POWER & DEEP SPACE RADIO',
    title: 'Manage RTG Power & 8-Track Tape Data',
    body: 'Keep Cameras and Science ON during planet flybys to fill your 8-track tape recorder. Afterward, turn Cameras OFF and Radio Tx ON to stay inside your shrinking RTG wattage budget—then click "Playback to Earth (DSN)" to beam discoveries home across hours of light-time delay!',
    glossaryTerm: 'DEEP SPACE NETWORK (DSN)',
    glossaryText: 'Giant 70-meter dish antennas in California, Spain, and Australia that listen for faint radio whispers from spacecraft billions of kilometers away.',
    realWorldText: 'Even today, NASA\'s Deep Space Network still communicates with Voyager 2 more than 20 billion km from Earth!',
  },
];

export const CONCEPT_WIZARDS: Record<string, EducationalCard> = {
  gravity_assist: {
    id: 'gravity_assist',
    tag: 'NEW CONCEPT · ORBITAL MECHANICS',
    title: 'Gravity Assist: The Cosmic Slingshot!',
    body: 'Voyager 2 is entering Jupiter\'s Sphere of Influence! By swinging behind a moving planet, Voyager borrows a tiny fraction of the planet\'s orbital momentum—gaining a huge speed boost and bending toward Saturn without burning extra rocket fuel.',
    glossaryTerm: 'GRAVITY ASSIST (SLINGSHOT)',
    glossaryText: 'Using a planet\'s gravity and motion around the Sun to speed up and redirect a spacecraft—like a skateboarder grabbing onto a moving bus and letting go.',
    realWorldText: 'Jupiter\'s gravity boost accelerated Voyager 2 by roughly 10 km/s, cutting decades off the trip to Saturn, Uranus, and Neptune.',
  },
  tape_and_delay: {
    id: 'tape_and_delay',
    tag: 'NEW CONCEPT · TELEMETRY & LIGHT SPEED',
    title: '8-Track Tape Recorder & Light-Time Delay',
    body: 'Your cameras and instruments just recorded priceless planetary science onto Voyager\'s onboard 8-track digital tape! Switch Radio Tx ON (and turn Cameras OFF if wattage is tight) then press "Playback to Earth (DSN)" to transmit the data home.',
    glossaryTerm: 'LIGHT-TIME DELAY',
    glossaryText: 'Radio waves travel at the speed of light (300,000 km/s), yet space is so vast that a message takes 43 minutes from Jupiter and over 4 hours from Neptune!',
    realWorldText: 'Voyager 2 carries an 8-track magnetic tape recorder holding about 64 megabytes—smaller than a single modern smartphone photo album—reused at every planet.',
  },
  rtg_power: {
    id: 'rtg_power',
    tag: 'NEW CONCEPT · SPACECRAFT POWER',
    title: 'Dwindling RTG Nuclear Power',
    body: 'Far from the Sun, sunlight is too dim for solar panels. Voyager runs on Plutonium-238 RTGs that slowly lose ~4 watts every year. You can no longer run every instrument at once—toggle Cameras, Science, Radio Tx, and the Heater strategically!',
    glossaryTerm: 'RTG (RADIOISOTOPE THERMOELECTRIC GENERATOR)',
    glossaryText: 'A "nuclear battery" that turns natural heat from decaying plutonium into steady electricity—no moving parts, working in total darkness for decades.',
    realWorldText: 'Beyond Saturn (9.5 AU), temperatures plunge below -180°C. Real JPL engineers had to turn off instruments and heaters one by one to keep Voyager alive.',
  },
  golden_record: {
    id: 'golden_record',
    tag: 'MILESTONE · INTERSTELLAR AMBASSADOR',
    title: 'The Golden Record Enters Interstellar Space',
    body: 'Neptune\'s final gravity assist has flung Voyager 2 onto a permanent escape path out of our Solar System! Bolted to its side is a gold-plated copper phonograph disc—humanity\'s time capsule for any distant cosmic traveler.',
    glossaryTerm: 'INTERSTELLAR SPACE',
    glossaryText: 'The vast region between stars beyond the Sun\'s protective magnetic bubble (the heliosphere), where solar wind gives way to galactic space.',
    realWorldText: 'Chaired by planetary scientists in 1977, the Golden Record holds greetings in 55 languages, whale songs, Bach, Chuck Berry, and a pulsar map showing Earth\'s location.',
  },
};

export const FIELD_GUIDE_CARDS: EducationalCard[] = [
  ...INTRO_TUTORIAL_STEPS,
  CONCEPT_WIZARDS.gravity_assist,
  CONCEPT_WIZARDS.rtg_power,
  CONCEPT_WIZARDS.tape_and_delay,
  CONCEPT_WIZARDS.golden_record,
];
