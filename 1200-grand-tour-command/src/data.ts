import { BadgeDef, ConceptPopup, GlossaryTerm, TutorialStep } from './types';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'dsn',
    term: 'DSN (Deep Space Network)',
    shortLabel: 'DSN',
    definition:
      'A worldwide network of giant radio dish antennas (in California, Spain, and Australia) that talks to spacecraft millions or billions of miles away.',
    realWorld:
      'Because Earth rotates, NASA spaces three DSN complexes 120° apart so at least one dish can always see a distant probe.'
  },
  {
    id: 'rtg',
    term: 'RTG (Radioisotope Thermoelectric Generator)',
    shortLabel: 'RTG',
    definition:
      'A nuclear battery that turns heat from natural radioactive decay into steady electricity—no sunlight required!',
    realWorld:
      'Out past Jupiter, sunlight is 25× to 900× dimmer than on Earth, so spacecraft like Voyager and Dragonfly rely on RTGs.'
  },
  {
    id: 'gravity_assist',
    term: 'Gravity Assist (Slingshot)',
    shortLabel: 'Gravity Assist',
    definition:
      'Flying close to a moving planet so its gravity pulls and accelerates your spacecraft, giving you a huge speed boost without burning extra fuel.',
    realWorld:
      'Voyager 2 used a once-in-176-years alignment of Jupiter, Saturn, Uranus, and Neptune to complete the real Grand Tour.'
  },
  {
    id: 'heliopause',
    term: 'Heliopause',
    shortLabel: 'Heliopause',
    definition:
      'The outer edge of the Sun’s magnetic bubble (the heliosphere), where the solar wind slows down and interstellar space begins.',
    realWorld:
      'Voyager 1 and Voyager 2 are the only human-made spacecraft to cross the Heliopause and send back data from interstellar space.'
  },
  {
    id: 'radiation_belt',
    term: 'Radiation Belt',
    shortLabel: 'Radiation Belt',
    definition:
      'A doughnut-shaped zone of fast, electrically charged particles trapped by a planet’s powerful magnetic field that can scramble spacecraft computers.',
    realWorld:
      'Jupiter’s radiation belts are thousands of times stronger than Earth’s—Europa Clipper dips in briefly for science, then loops back out to safety.'
  },
  {
    id: 'aerobraking',
    term: 'Atmospheric Entry & Heat Shield',
    shortLabel: 'Entry Shield',
    definition:
      'Using a planet’s thick gases to slow down a fast-moving probe while a heat-resistant nose cone absorbs intense friction heat.',
    realWorld:
      'Uranus tilts nearly sideways (98°!), creating extreme seasonal winds and icy methane cloud layers for an entry probe to measure.'
  }
];

export const BADGE_DEFS: BadgeDef[] = [
  {
    id: 'europa_complete',
    icon: '🧊',
    name: 'Ice Plume Hunter',
    description: 'Complete 100% ice-radar science at Jupiter’s moon Europa.'
  },
  {
    id: 'titan_complete',
    icon: '🚁',
    name: 'Methane Aviator',
    description: 'Complete 100% rotorcraft sampling across Saturn’s moon Titan.'
  },
  {
    id: 'uranus_complete',
    icon: '🌀',
    name: 'Ice Giant Diver',
    description: 'Complete 100% atmospheric descent telemetry at Uranus.'
  },
  {
    id: 'voyager_complete',
    icon: '📡',
    name: 'Interstellar Listener',
    description: 'Lock 100% deep-space whispers from Voyager beyond the Heliopause.'
  },
  {
    id: 'slingshot_nav',
    icon: '✨',
    name: 'Slingshot Navigator',
    description: 'Nail 2 golden Gravity-Assist burns at Europa.'
  },
  {
    id: 'storm_commander',
    icon: '🛡️',
    name: 'Storm Commander',
    description: 'Resolve 2 Emergency Scramble crises cleanly.'
  }
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    eyebrow: 'BRIEFING 1 OF 5 • YOUR FLEET',
    title: 'Welcome, Outer Solar System Commander!',
    body: 'You are directing FOUR real-world robotic missions at once: Europa Clipper (Jupiter), Titan Rotorcraft (Saturn), Uranus Atmospheric Probe, and Voyager beyond the Heliopause. Reach 100% Science (SCI) on all four consoles to complete the Grand Tour!',
    realWorld: 'Real NASA flight teams use multi-screen mission control rooms to track health, power, and science across the solar system simultaneously.'
  },
  {
    eyebrow: 'BRIEFING 2 OF 5 • DEEP SPACE NETWORK',
    title: 'Share 3 Giant DSN Dishes',
    body: 'Look at the top bar: you have 3 Deep Space Network (DSN) radio dishes on Earth. Click +DISH on any console to link a dish! Linked consoles upload science much faster and keep Voyager’s faint interstellar signal alive. Click again to cycle dishes (0 → 1 → 2 → 0).',
    realWorld: 'Earth’s DSN dishes are 70 meters wide—nearly the size of a football field—and must be scheduled carefully among dozens of active spacecraft.',
    highlightMission: 'dsn'
  },
  {
    eyebrow: 'BRIEFING 3 OF 5 • EUROPA & TITAN',
    title: 'Radar Plumes & Nuclear Rotorcraft',
    body: 'Console 1 (Europa): Switch between INNER Orbit (scans cyan ice plumes & catches golden Gravity-Assist windows) and OUTER Orbit (safe from red radiation belts). Console 2 (Titan): Tap any glowing landing site or click FLY NEXT SITE, then LAND / SAMPLE to drill while your nuclear RTG recharges!',
    realWorld: 'Titan’s thick nitrogen atmosphere and low gravity make flying a nuclear quadcopter easier than flying a helicopter on Earth!',
    highlightMission: 'europa'
  },
  {
    eyebrow: 'BRIEFING 4 OF 5 • URANUS & VOYAGER',
    title: 'Sideways Clouds & Interstellar Whispers',
    body: 'Console 3 (Uranus): Use PITCH UP / PITCH DN to keep the entry probe inside the green corridor so the heat shield stays cool, then hit CHUTE / BEAM to transmit science packets. Console 4 (Voyager): Use TUNE - / TUNE + to match your cyan wave with Voyager’s faint gold whisper, then hit LOCK SIGNAL!',
    realWorld: 'Voyager’s radio signal is billions of times weaker than a smartphone battery by the time it reaches Earth—over 20 light-hours away!',
    highlightMission: 'voyager'
  },
  {
    eyebrow: 'BRIEFING 5 OF 5 • CRISES & GLOSSARY',
    title: 'Watch for Solar Storms & Use the Glossary',
    body: 'Space is dynamic! When a red EMERGENCY SCRAMBLE banner flashes, click it to reroute shields and protect your fleet. Hover or tap any purple Glossary chip at the bottom anytime for plain-language explanations. Ready to command?',
    realWorld: 'Every term in the Glossary connects your in-game decisions to real planetary science and spacecraft engineering.'
  }
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  grav_assist: {
    id: 'grav_assist',
    eyebrow: 'NEW SYSTEM • ORBITAL MECHANICS',
    title: 'Gravity-Assist Window Open!',
    body: 'A golden arc just appeared around Europa! Hit GRAV ASSIST on Console 1 while Clipper is inside the gold zone to steal a tiny bit of orbital energy—recharging +35% RTG power and boosting science for free!',
    realWorld: 'Mission planners time gravity-assist flybys to the exact second so probes can reach the outer planets using much smaller rockets.'
  },
  radiation_belt: {
    id: 'radiation_belt',
    eyebrow: 'HAZARD ALERT • JUPITER MAGNETOSPHERE',
    title: 'Radiation Belt Surge!',
    body: 'Jupiter’s magnetic field traps intense radiation. When red radiation arcs sweep over Clipper in Inner Orbit, click SWITCH ORBIT to pull back to the safer Outer Orbit until the danger passes!',
    realWorld: 'Europa Clipper’s sensitive electronics sit inside a thick titanium-aluminum vault to survive Jupiter’s harsh radiation environment.'
  },
  titan_squall: {
    id: 'titan_squall',
    eyebrow: 'WEATHER ALERT • TITAN ATMOSPHERE',
    title: 'Methane Wind Squall!',
    body: 'Amber wind gusts are sweeping across Titan’s dunes and methane seas. Flying against heavy wind drains your RTG battery faster—click LAND / SAMPLE to shelter on the surface and recharge safely!',
    realWorld: 'Titan is the only world besides Earth with liquid rivers, lakes, and rain—except its rain is icy liquid methane at -179°C!'
  },
  uranus_chute: {
    id: 'uranus_chute',
    eyebrow: 'DESCENT MILESTONE • URANUS',
    title: 'Cloud Deck Reached — Deploy Chute!',
    body: 'Your Uranus entry probe has pierced the upper haze into the cyan methane clouds! Click CHUTE / BEAM to deploy the drogue parachute and stream atmospheric science packets back to Earth.',
    realWorld: 'Deploying a parachute slows the probe down so its sensors have time to sniff Uranus’s gases before deep atmospheric pressure crushes it.'
  }
};
