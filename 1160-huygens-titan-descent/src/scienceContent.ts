import type { ChuteWindow, PenetrometerSample, ScienceCard } from './types';

export const CHUTE_WINDOWS: ChuteWindow[] = [
  {
    stage: 'drogue',
    label: 'Drogue Chute',
    minAltKm: 132,
    maxAltKm: 155,
    idealAltKm: 146,
    targetSpeedMs: 115,
    hint: 'Deploy Drogue Chute between 155–132 km to stabilize supersonic entry.',
  },
  {
    stage: 'main',
    label: 'Main Chute',
    minAltKm: 96,
    maxAltKm: 126,
    idealAltKm: 114,
    targetSpeedMs: 42,
    hint: 'Deploy Main Chute between 126–96 km to slow down and jettison the heat shield.',
  },
  {
    stage: 'stabilizer',
    label: 'Stabilizer Chute',
    minAltKm: 36,
    maxAltKm: 64,
    idealAltKm: 52,
    targetSpeedMs: 6.2,
    hint: 'Deploy Stabilizer Chute between 64–36 km for a steady final landing.',
  },
];

export const TUTORIAL_STEPS: Array<{
  kicker: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDef: string;
}> = [
  {
    kicker: 'Mission Briefing • Step 1 of 3',
    title: 'Welcome to Huygens Mission Control',
    body: 'On January 14, 2005, the Huygens probe plunged into the thick, orange smog of Saturn’s largest moon, Titan. Your job is to guide the 2.5-hour descent (compressed into ~2 minutes), protect the probe, and beam scientific data back to the Cassini orbiter overhead.',
    vocabTerm: 'Nitrogen-Methane Smog',
    vocabDef: 'Titan’s air is mostly nitrogen (like Earth!) mixed with methane gas that sunlight turns into thick, burnt-orange haze.',
  },
  {
    kicker: 'Mission Briefing • Step 2 of 3',
    title: 'Time Your Three Parachutes',
    body: 'Watch your Altitude meter and the Parachute Staging panel on the bottom-left. When the probe enters each green target altitude window, tap the Deploy button (or press SPACE). Deploying in the window keeps the canopy intact and earns bonus research points!',
    vocabTerm: 'Parachute Staging',
    vocabDef: 'Using a sequence of parachutes—first a small strong Drogue, then a huge Main canopy, then a steady Stabilizer—so the probe slows down safely without tearing.',
  },
  {
    kicker: 'Mission Briefing • Step 3 of 3',
    title: 'Decode Sensors & Analyze Touchdown',
    body: 'On the bottom-right, slide the tuner (or press UP/DOWN / W/S) to match your blue line to the glowing amber temperature/pressure waveform. Watch out for shimmering Thermal Inversion pockets that scramble the signal—hit Recalibrate (or R) to clear them! At 0 km, you will inspect the landing ripples.',
    vocabTerm: 'Telemetry Data Link',
    vocabDef: 'The radio connection sending measurements from the probe up to the orbiting spacecraft. Matching the sensor graph keeps the link strong!',
  },
];

export const SCIENCE_CARDS: Record<string, ScienceCard> = {
  upper_haze: {
    id: 'upper_haze',
    kicker: '154 km Altitude • Entry Sequence',
    title: 'Entering Titan’s Thick Orange Haze',
    body: 'Your heat shield just survived blazing entry friction! Now you are falling through Titan’s upper stratosphere at over 300 m/s. Wait for the green window and deploy the Drogue Chute to pull off the back cover and steady the probe.',
    vocabTerm: 'Drogue Parachute',
    vocabDef: 'A compact, super-strong starter parachute built to open at high speed and stabilize a spacecraft before the giant main chute opens.',
    realWorldNote: 'Real Mission: Huygens deployed its 2.6-meter drogue chute at ~155 km altitude.',
  },
  hasi_sensors: {
    id: 'hasi_sensors',
    kicker: '136 km Altitude • HASI Instrument',
    title: 'Decoding Temperature & Pressure Profiles',
    body: 'Now that the probe is steady, the Atmospheric Structure Instrument (HASI) is measuring Titan’s freezing air (-180°C!). Match your blue tuner curve to the shifting amber sensor line on the bottom-right to lock the radio link and collect Research Points.',
    vocabTerm: 'Atmospheric Profile',
    vocabDef: 'A vertical graph showing how temperature and air pressure change as you drop from high in the sky down to the ground.',
    realWorldNote: 'Real Mission: Titan’s surface air pressure is 1.5 times Earth’s—thick enough that humans could fly with strap-on wings!',
  },
  main_chute: {
    id: 'main_chute',
    kicker: '122 km Altitude • Main Canopy Window',
    title: 'Main Parachute & Heat Shield Release',
    body: 'You are entering the Main Chute window! Deploying the 8.3-meter Main Chute slows Huygens sharply and lets the scorched bottom heat shield drop away so the descent camera and temperature booms can view Titan directly.',
    vocabTerm: 'Aeroshell Heat Shield',
    vocabDef: 'The dish-shaped protective shell on the bottom of the probe that absorbs intense entry heat, then drops off once the air slows the probe.',
    realWorldNote: 'Real Mission: Releasing the heat shield uncovered the DISR descent camera lens.',
  },
  thermal_inversion: {
    id: 'thermal_inversion',
    kicker: 'Atmospheric Hazard • Signal Scramble',
    title: 'Thermal Inversion Pocket Detected!',
    body: 'You just flew into a shimmering Thermal Inversion band! Sudden shifts in air density and temperature temporarily scramble your HASI sensor graph. Tap RECALIBRATE (or press R) to clear the static and re-lock the signal.',
    vocabTerm: 'Thermal Inversion',
    vocabDef: 'An atmospheric layer where warmer air sits on top of cooler air—the opposite of normal—which traps haze and bends sensor readings.',
    realWorldNote: 'Real Mission: Titan’s dense methane haze absorbs sunlight high up, creating a strong stratospheric thermal inversion.',
  },
  stabilizer_channels: {
    id: 'stabilizer_channels',
    kicker: '62 km Altitude • Haze Clearing',
    title: 'Stabilizer Chute & Dendritic Channels',
    body: 'Look below—the orange smog is parting to reveal dark, branching river valleys carved into icy highlands! Deploy the smaller Stabilizer Chute so Huygens descends briskly enough to reach the surface before its batteries run low.',
    vocabTerm: 'Dendritic Channels',
    vocabDef: 'Tree-like branching river networks carved into solid ice bedrock by liquid methane rain flowing downhill toward dark seas.',
    realWorldNote: 'Real Mission: At 40 km, Huygens photographed river channels and shorelines that looked startlingly like Earth’s.',
  },
  touchdown_penetrometer: {
    id: 'touchdown_penetrometer',
    kicker: '0.0 km • First Touchdown in the Outer Solar System!',
    title: 'Penetrometer Surface Analysis',
    body: 'Huygens has touched down safely on Titan! A small rod on the bottom called a penetrometer poked into the ground on impact, recording sound and force ripples. Categorize the 3 impact waveforms to discover what Titan’s surface is made of!',
    vocabTerm: 'Penetrometer & Hydrocarbons',
    vocabDef: 'A penetrometer measures how hard or squishy the ground is on impact. Hydrocarbons (like liquid methane and ethane) act like water on Titan, soaking its ice-sand soil.',
    realWorldNote: 'Real Mission: Scientists compared Titan’s landing site to damp sand or crème brûlée—a thin crust over soft methane-soaked ice grains!',
  },
};

export const PENETROMETER_SAMPLES: PenetrometerSample[] = [
  {
    id: 'sample_cobble',
    material: 'ice_cobble',
    label: 'Impact Spike A — Rigid Contact',
    hint: 'Look at the tall, sharp initial force peak followed by crisp, rapid ringing. That happens when the spike strikes a rock-hard object!',
    explanation: 'Correct! At -179°C, frozen water ice is as hard as granite rock. Liquid methane rivers tumbled these water-ice cobbles until they became smooth and rounded.',
    peakAmplitude: 0.94,
    ringFrequency: 28,
    decayRate: 4.5,
    secondaryBump: 0.1,
  },
  {
    id: 'sample_sand',
    material: 'methane_sand',
    label: 'Impact Spike B — Crust & Cushion',
    hint: 'Notice a medium first crunch that quickly gives way to a soft, cushioned second hump—just like stepping onto damp beach sand.',
    explanation: 'Correct! Huygens broke through a thin crust into damp, methane-soaked sand made of tiny frozen ice and hydrocarbon grains.',
    peakAmplitude: 0.56,
    ringFrequency: 13,
    decayRate: 2.6,
    secondaryBump: 0.42,
  },
  {
    id: 'sample_mud',
    material: 'hydrocarbon_mud',
    label: 'Impact Spike C — Soft Shoreline Silt',
    hint: 'This waveform has a low, gentle, slow-moving ripple with no sharp spike—typical of very soft, liquid-saturated sediment.',
    explanation: 'Correct! Near Titan’s dark hydrocarbon lakeshores, fine methane-soaked silt absorbs impact softly with a broad low-frequency wave.',
    peakAmplitude: 0.32,
    ringFrequency: 7,
    decayRate: 1.8,
    secondaryBump: 0.28,
  },
];
