import { ConceptCard, DiagnosticScript, FaultType, PhaseConfig } from '../types';

export const OPTIMAL_MIN_TEMP = 10;
export const OPTIMAL_MAX_TEMP = 25;
export const CRITICAL_MIN_TEMP = 2;
export const CRITICAL_MAX_TEMP = 33;

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  vacuum_thermos: {
    id: 'vacuum_thermos',
    eyebrow: 'THERMAL SCIENCE • LESSON 1',
    title: 'Deep Space Is a Giant Thermos Bottle!',
    body: 'Outer space is freezing (−230°C), yet spacecraft can easily overheat! Because space is a vacuum with no air to carry heat away, a probe wrapped in shiny gold MLI (Multi-Layer Insulation) foil traps its own electronics warmth—just like hot soup in a thermos.',
    takeaway: '<strong>Your Job:</strong> Keep all 3 spacecraft bays inside the <strong>10–25°C</strong> green safe zone by balancing trapped warmth with radiating heat out to space.'
  },
  louvers_rhu: {
    id: 'louvers_rhu',
    eyebrow: 'SPACECRAFT HARDWARE • CONTROLS',
    title: 'Louvers & Radioisotope Heaters (RHUs)',
    body: 'Each bay has motorized metal venetian-blind <strong>thermal louvers</strong>. Open them (+) to radiate extra heat into space, or close them (−) to trap warmth inside. You also have 3 glowing <strong>RHUs</strong>—tiny plutonium warm capsules you can drag (or tap) between bays to warm up chilly spots!',
    takeaway: '<strong>Pro Engineer Tip:</strong> Smooth, steady adjustments prevent mechanical wear and earn a higher Engineering Rating!'
  },
  jupiter_eclipse: {
    id: 'jupiter_eclipse',
    eyebrow: 'PHASE 1 • JUPITER FLYBY (5.2 AU)',
    title: 'Solar Eclipse — Sudden Deep Freeze!',
    body: 'Our probe is slipping behind Jupiter\'s massive shadow! Sunlight vanishes instantly and the outer hull plunges toward −180°C. Close louvers on cooling bays and drag an RHU heater into any bay dropping near 10°C.',
    takeaway: '<strong>Remember:</strong> If a bay drops fast during a crisis, tap a <strong>Reserve Power Cell</strong> button below for an instant electric heater boost.'
  },
  science_burst: {
    id: 'science_burst',
    eyebrow: 'FLYBY ALERT • WASTE HEAT SURGE',
    title: 'Science Instruments Active — Heat Surge!',
    body: 'Cameras, magnetometers, and radio transmitters are firing at full power! Inside our gold-foil thermos, all that electrical power turns into waste heat. Open the radiator louvers on hot bays so infrared heat can escape into deep space!',
    takeaway: '<strong>Watch the Science Bay:</strong> Science bursts heat up the Science Instrument Bay fastest—open its louvers to 75–100% until the burst ends.'
  },
  hibernation: {
    id: 'hibernation',
    eyebrow: 'PHASE 2 • 10-YEAR HIBERNATION CRUISE',
    title: 'Coasting Across the Outer Solar System',
    body: 'Between Jupiter (5.2 AU) and Pluto (39 AU), sunlight fades to a faint star. Most instruments sleep while our RTG nuclear power boom and gold MLI blankets keep the Flight Computer cozy. Years pass quickly in cruise mode—find a calm, balanced louver setting!',
    takeaway: '<strong>Efficiency Challenge:</strong> Fewer louver adjustments during the 10-year cruise saves actuator life and boosts your final Engineering Rating.'
  },
  pluto_40au: {
    id: 'pluto_40au',
    eyebrow: 'PHASE 3 • PLUTO ENCOUNTER (40 AU)',
    title: 'Extreme Cold at −230°C & Final Flyby!',
    body: 'Welcome to 40 AU—40 times farther from the Sun than Earth, where sunlight is 1,600× dimmer! First, survive the bitter −230°C approach; then handle our final high-power Pluto Imaging Burst as we snap photos of Pluto\'s icy nitrogen heart!',
    takeaway: '<strong>Final Stretch:</strong> Keep bays cozy during approach, then open louvers swiftly when Pluto imaging cameras power up!'
  }
};

export const GLOSSARY_TERMS: { term: string; def: string }[] = [
  {
    term: 'MLI (Gold Foil Blanket)',
    def: 'Multi-Layer Insulation—thin sheets of gold-colored Kapton foil that reflect heat like an emergency space blanket, protecting electronics from extreme cold and heat.'
  },
  {
    term: 'Vacuum Insulation',
    def: 'Empty space has no air molecules to blow heat away (no convection). Heat can only leave a spacecraft by shining out as invisible infrared light (radiation).'
  },
  {
    term: 'Thermal Louvers',
    def: 'Motorized metal blinds mounted on the spacecraft hull. Closing them traps warmth inside; opening them exposes radiator plates that beam extra heat out to space.'
  },
  {
    term: 'RTG (Radioisotope Thermoelectric Generator)',
    def: 'A nuclear battery on the spacecraft\'s side boom that turns natural radioactive warmth into steady electricity and helpful waste heat—even 40 AU from the Sun.'
  },
  {
    term: 'RHU (Radioisotope Heater Unit)',
    def: 'A tiny, thumb-sized capsule of plutonium-238 that produces ~1 watt of gentle, reliable warmth for decades without needing any electricity.'
  },
  {
    term: 'AU (Astronomical Unit)',
    def: 'The average distance from Earth to the Sun (~150 million km). Jupiter is at 5.2 AU, and Pluto orbits near 40 AU!'
  },
  {
    term: 'Reserve Power Cells',
    def: 'Backup batteries that power electric survival heaters during sudden cold emergencies. Preserving battery charge earns a top Engineering Rating.'
  }
];

export const DIAGNOSTIC_SCRIPTS: Record<FaultType, DiagnosticScript> = {
  jammed_louver: {
    type: 'jammed_louver',
    title: 'Fault: Jammed Thermal Louver Actuator',
    description: 'Cold vacuum lubricants stiffened a bimetallic louver hinge! Follow the 3-step spacecraft diagnostic checklist to free the louver.',
    steps: [
      {
        label: 'Step 1 — Inspect Actuator Current',
        detail: 'Check motor draw telemetry to confirm the louver blade is mechanically stuck rather than unpowered.',
        actionLabel: 'Scan Current'
      },
      {
        label: 'Step 2 — Pulse De-Ice Heater',
        detail: 'Send a brief 2-second warm pulse to the hinge bearing to soften frozen space-grade lubricant.',
        actionLabel: 'Warm Hinge'
      },
      {
        label: 'Step 3 — Cycle & Verify Blade Motion',
        detail: 'Command a test sweep to confirm smooth louver rotation and restore full manual control.',
        actionLabel: 'Cycle Louver'
      }
    ]
  },
  sensor_drift: {
    type: 'sensor_drift',
    title: 'Fault: Thermistor Sensor Drift',
    description: 'Cosmic rays nudged a bay\'s temperature sensor calibration, causing its digital readout to wobble! Run the 3-step recalibration wizard.',
    steps: [
      {
        label: 'Step 1 — Compare Backup Thermistor',
        detail: 'Cross-check the noisy primary thermistor against the bay\'s secondary reference diode.',
        actionLabel: 'Compare Sensors'
      },
      {
        label: 'Step 2 — Flush Cosmic-Ray Bit Flip',
        detail: 'Reset the analog-to-digital converter register in the Flight Computer.',
        actionLabel: 'Reset Register'
      },
      {
        label: 'Step 3 — Lock Calibration Offset',
        detail: 'Apply the verified temperature offset so the bay gauge reports true °C again.',
        actionLabel: 'Lock Calibration'
      }
    ]
  }
};

export const MISSION_PHASES: PhaseConfig[] = [
  {
    id: 'tutorial',
    name: 'Orbital Thermal Checkout',
    shortName: 'Checkout',
    durationSec: 120,
    startAu: 1.5,
    endAu: 2.0,
    baseAmbientTemp: -130,
    introConceptId: 'vacuum_thermos',
    events: []
  },
  {
    id: 'jupiter',
    name: 'Phase 1: Jupiter Flyby & Eclipse',
    shortName: 'Jupiter Flyby',
    durationSec: 52,
    startAu: 5.0,
    endAu: 5.5,
    baseAmbientTemp: -150,
    introConceptId: 'jupiter_eclipse',
    events: [
      {
        startRatio: 0.05,
        endRatio: 0.42,
        tag: 'SOLAR ECLIPSE',
        label: 'In Jupiter\'s shadow (−185°C)! Close louvers & route RHUs to cold bays.',
        tone: 'cold',
        ambientDelta: -35,
        bayHeatDeltas: { computer: -1.6, science: -2.2, comms: -1.9 }
      },
      {
        startRatio: 0.48,
        endRatio: 0.92,
        tag: 'SCIENCE BURST',
        label: 'Jupiter magnetosphere & camera burst! Open Science & Comms louvers to vent heat.',
        tone: 'hot',
        ambientDelta: 10,
        bayHeatDeltas: { computer: 1.4, science: 4.0, comms: 2.6 },
        conceptId: 'science_burst'
      }
    ],
    faultTrigger: {
      atRatio: 0.58,
      bayId: 'science',
      type: 'jammed_louver'
    }
  },
  {
    id: 'hibernation',
    name: 'Phase 2: 10-Year Hibernation Cruise',
    shortName: '10-Yr Cruise',
    durationSec: 44,
    startAu: 5.5,
    endAu: 39.0,
    baseAmbientTemp: -210,
    introConceptId: 'hibernation',
    events: [
      {
        startRatio: 0.12,
        endRatio: 0.55,
        tag: 'DEEP CRUISE',
        label: 'Years 2–6: Instruments asleep at −215°C. Find a calm, steady louver balance!',
        tone: 'cold',
        ambientDelta: -10,
        bayHeatDeltas: { computer: -0.9, science: -1.7, comms: -1.3 }
      },
      {
        startRatio: 0.62,
        endRatio: 0.92,
        tag: 'WAKEUP CHECK',
        label: 'Year 9: Radioing home to Earth! Comms Bay warming up.',
        tone: 'hot',
        ambientDelta: -15,
        bayHeatDeltas: { computer: 0.5, science: -1.0, comms: 2.5 }
      }
    ],
    faultTrigger: {
      atRatio: 0.42,
      bayId: 'computer',
      type: 'sensor_drift'
    }
  },
  {
    id: 'pluto',
    name: 'Phase 3: Pluto Encounter (40 AU)',
    shortName: 'Pluto 40 AU',
    durationSec: 50,
    startAu: 39.2,
    endAu: 40.1,
    baseAmbientTemp: -230,
    introConceptId: 'pluto_40au',
    events: [
      {
        startRatio: 0.04,
        endRatio: 0.42,
        tag: '40 AU FREEZE',
        label: 'Extreme −230°C cold approaching Pluto! Keep bays warm with RHUs & closed louvers.',
        tone: 'cold',
        ambientDelta: -5,
        bayHeatDeltas: { computer: -2.2, science: -2.6, comms: -2.4 }
      },
      {
        startRatio: 0.48,
        endRatio: 0.94,
        tag: 'PLUTO FLYBY',
        label: 'Pluto Nitrogen-Heart Imaging Burst! Vent rapid heat from Science & CPU bays!',
        tone: 'hot',
        ambientDelta: 0,
        bayHeatDeltas: { computer: 2.6, science: 4.5, comms: 2.8 }
      }
    ]
  }
];
