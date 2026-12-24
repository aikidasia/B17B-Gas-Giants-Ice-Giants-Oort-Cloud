import type { MissionStage, PlanetTheme, WizardStep } from './types';

export const SATURN_THEME: PlanetTheme = {
  id: 'saturn',
  name: 'Saturn',
  coreColor: '#2c2216',
  limbColor: '#d9a452',
  hazeInner: 'rgba(245, 198, 102, 0.52)',
  hazeOuter: 'rgba(92, 194, 245, 0.16)',
  hasRings: true,
  ringColor: '#bfeaff',
  maxAltitudeKm: 600,
  minTempK: 70,
  maxTempK: 190,
};

export const PLUTO_THEME: PlanetTheme = {
  id: 'pluto',
  name: 'Pluto',
  coreColor: '#1a2030',
  limbColor: '#8fb4dc',
  hazeInner: 'rgba(130, 196, 255, 0.45)',
  hazeOuter: 'rgba(167, 139, 250, 0.16)',
  hasRings: false,
  ringColor: '#c4d8ff',
  maxAltitudeKm: 220,
  minTempK: 35,
  maxTempK: 115,
};

export const MISSION_STAGES: MissionStage[] = [
  {
    index: 0,
    id: 'saturn_haze',
    title: 'Saturn: Outer Haze & Upper Sky',
    shortName: 'Saturn: Outer Haze',
    planet: SATURN_THEME,
    introConceptKey: 'intro_tutorial',
    summaryText:
      'You successfully cleared cosmic background noise and inverted Saturn’s outer haze radio bending into clean temperature and pressure measurements!',
    layers: [
      {
        id: 'sat_exosphere',
        name: 'Outer Methane Haze',
        altitudeKm: 480,
        temperatureK: 138,
        pressureLabel: '0.02 mbar',
        pressureMbar: 0.02,
        phenomenon: 'haze',
        targetFilter: 32,
        targetSpec: 64,
        bendStrength: 0.25,
        scatterIntensity: 0.08,
        thermalIntensity: 0.05,
        conceptKey: 'baseline_filter',
        objectiveHint: 'Tune Baseline Filter to clear static, then match Spectral Spectrometer curve.',
      },
      {
        id: 'sat_stratosphere',
        name: 'Upper Stratosphere',
        altitudeKm: 310,
        temperatureK: 118,
        pressureLabel: '1.8 mbar',
        pressureMbar: 1.8,
        phenomenon: 'deep_refraction',
        targetFilter: 68,
        targetSpec: 42,
        bendStrength: 0.52,
        scatterIntensity: 0.06,
        thermalIntensity: 0.1,
        conceptKey: 'spectrometer',
        objectiveHint: 'Track the deeper radio bend with the Spectral Spectrometer and lock the layer.',
      },
      {
        id: 'sat_tropopause',
        name: 'Cold Tropopause Dip',
        altitudeKm: 150,
        temperatureK: 86,
        pressureLabel: '85 mbar',
        pressureMbar: 85,
        phenomenon: 'deep_refraction',
        targetFilter: 44,
        targetSpec: 24,
        bendStrength: 0.78,
        scatterIntensity: 0.05,
        thermalIntensity: 0.0,
        objectiveHint: 'Dense cold air bends the beam sharply! Clear noise and lock the cold dip.',
      },
    ],
  },
  {
    index: 1,
    id: 'saturn_rings_thermal',
    title: 'Saturn: Icy Rings & Warm Band',
    shortName: 'Saturn: Rings & Heat',
    planet: SATURN_THEME,
    introConceptKey: 'scatter_spikes',
    summaryText:
      'You measured icy ring boulder density from radio scatter flutter and tracked a sharp warm gas thermal spike inside Saturn’s atmosphere!',
    layers: [
      {
        id: 'sat_ring_c',
        name: 'Inner Icy Ring Plane',
        altitudeKm: 520,
        temperatureK: 92,
        pressureLabel: 'Ring Transit',
        pressureMbar: 0.001,
        phenomenon: 'ring_scatter',
        targetFilter: 74,
        targetSpec: 35,
        bendStrength: 0.18,
        scatterIntensity: 0.85,
        thermalIntensity: 0.0,
        ringParticleCm: 28,
        ringDensityLabel: 'Moderate (τ = 0.42)',
        objectiveHint: 'Scatter Spikes! Ice chunks flutter the signal—filter noise & match the mean wave.',
      },
      {
        id: 'sat_ring_b',
        name: 'Dense B-Ring Core',
        altitudeKm: 410,
        temperatureK: 84,
        pressureLabel: 'Ring Transit',
        pressureMbar: 0.002,
        phenomenon: 'ring_scatter',
        targetFilter: 26,
        targetSpec: 28,
        bendStrength: 0.24,
        scatterIntensity: 1.0,
        thermalIntensity: 0.0,
        ringParticleCm: 64,
        ringDensityLabel: 'Dense Ice (τ = 1.15)',
        objectiveHint: 'Heavy icy ring chunks! Steady the Baseline Filter and sample particle density.',
      },
      {
        id: 'sat_thermal_band',
        name: 'Warm Hydrocarbon Band',
        altitudeKm: 230,
        temperatureK: 168,
        pressureLabel: '14.5 mbar',
        pressureMbar: 14.5,
        phenomenon: 'thermal_spike',
        targetFilter: 58,
        targetSpec: 84,
        bendStrength: 0.62,
        scatterIntensity: 0.1,
        thermalIntensity: 0.95,
        conceptKey: 'thermal_spikes',
        objectiveHint: 'Thermal Spike! Frequency surges upward in warm gas—sweep Spectrometer high!',
      },
    ],
  },
  {
    index: 2,
    id: 'pluto_sky',
    title: 'Pluto: Tenuous Nitrogen Sky',
    shortName: 'Pluto: Nitrogen Sky',
    planet: PLUTO_THEME,
    introConceptKey: 'pluto_intro',
    summaryText:
      'Outstanding! You sounded Pluto’s razor-thin microbar atmosphere, capturing its methane thermal inversion and freezing surface frost!',
    layers: [
      {
        id: 'pluto_haze',
        name: 'Blue Tholin Haze Layer',
        altitudeKm: 170,
        temperatureK: 88,
        pressureLabel: '0.002 mbar (2 μbar)',
        pressureMbar: 0.002,
        phenomenon: 'ring_scatter',
        targetFilter: 80,
        targetSpec: 58,
        bendStrength: 0.22,
        scatterIntensity: 0.45,
        thermalIntensity: 0.15,
        ringParticleCm: 0.2,
        ringDensityLabel: 'Fine Haze (τ = 0.06)',
        objectiveHint: 'Faint distant signal! Filter heavy cosmic static and measure Pluto’s blue haze.',
      },
      {
        id: 'pluto_thermal',
        name: 'Methane Thermal Inversion',
        altitudeKm: 95,
        temperatureK: 104,
        pressureLabel: '0.006 mbar (6 μbar)',
        pressureMbar: 0.006,
        phenomenon: 'thermal_spike',
        targetFilter: 35,
        targetSpec: 88,
        bendStrength: 0.48,
        scatterIntensity: 0.12,
        thermalIntensity: 0.92,
        objectiveHint: 'Thermal Spike! Sunlight warms Pluto’s methane high above the ice—match the peak!',
      },
      {
        id: 'pluto_surface',
        name: 'Nitrogen Frost Boundary',
        altitudeKm: 12,
        temperatureK: 42,
        pressureLabel: '0.011 mbar (11 μbar)',
        pressureMbar: 0.011,
        phenomenon: 'deep_refraction',
        targetFilter: 62,
        targetSpec: 16,
        bendStrength: 0.85,
        scatterIntensity: 0.15,
        thermalIntensity: 0.0,
        objectiveHint: 'Final grazing beam before occultation! Lock Pluto’s 42 K freezing surface pressure.',
      },
    ],
  },
];

export const CONCEPT_WIZARDS: Record<string, WizardStep[]> = {
  intro_tutorial: [
    {
      badge: 'INTERACTIVE TUTORIAL · 1 OF 2',
      title: 'X-Raying Alien Skies With Radio Waves',
      body:
        'Right before a spacecraft slips behind a planet, its radio signal to Earth skims through the planet’s atmosphere. Just like a straw looks bent in a glass of water, alien air bends (refracts) the radio beam!',
      callout:
        'Your Mission: Watch the Aether-9 probe dive behind Saturn on the left, read the live radio oscilloscope on the right, and measure temperature, pressure, and icy rings.',
    },
    {
      badge: 'INTERACTIVE TUTORIAL · 2 OF 2',
      title: 'How to Sound an Atmospheric Layer',
      body:
        'Use the two instruments at the bottom of your console: first tune the Baseline Filter to strip away cosmic static, then sweep the Spectral Spectrometer until the green Model Curve matches the cyan Radio Signal.',
      callout:
        'Tip: When both meters turn bright green, press LOCK SAMPLE (or hold steady for 1 second) to plot the real temperature on your Altitude Profile graph!',
    },
  ],
  baseline_filter: [
    {
      badge: 'NEW TOOL · BASELINE FILTER',
      title: 'Clearing Cosmic Radio Noise',
      body:
        'Space is full of faint radio static from stars and solar wind. That background noise makes your oscilloscope trace fuzzy and jittery.',
      callout:
        'Action: Slide the Baseline Filter (or press W / S) until the Noise readout drops to CLEAR and the cyan waveform turns sharp and steady.',
    },
  ],
  spectrometer: [
    {
      badge: 'NEW TOOL · SPECTRAL SPECTROMETER',
      title: 'Turning Wave Bending into Temperature',
      body:
        'Denser, colder gas slows down and bends radio waves more strongly, shifting the signal’s frequency. Your Spectral Spectrometer compares the live frequency dip against atmospheric physics models.',
      callout:
        'Action: Slide the Spectral Spectrometer (or press A / D) to line up the green Model Curve right over the cyan Signal Wave, then lock your reading!',
    },
  ],
  scatter_spikes: [
    {
      badge: 'NEW PHENOMENON · SCATTER SPIKES',
      title: 'Reading Icy Rings from Signal Flutter',
      body:
        'When the radio beam slices through Saturn’s rings, floating chunks of water ice block and diffract the waves—making the oscilloscope amplitude flutter wildly with sharp Scatter Spikes!',
      callout:
        'Science Secret: Bigger, denser ice boulders cause stronger flutter. Filter the baseline noise and align the Spectrometer to measure ring particle size (cm) and optical density!',
    },
  ],
  thermal_spikes: [
    {
      badge: 'NEW PHENOMENON · THERMAL SPIKES',
      title: 'Spotting Warm Gas Layers',
      body:
        'Sometimes a planet’s atmosphere has a warmer layer trapped above cold air (a thermal inversion). Warm gas makes the radio waveform frequency surge sharply upward—creating a glowing coral Thermal Spike!',
      callout:
        'Action: Sweep your Spectral Spectrometer higher to catch the upward frequency surge and reveal the warm gas layer on your profile graph.',
    },
  ],
  pluto_intro: [
    {
      badge: 'FINAL TARGET · PLUTO',
      title: 'Sounding a Razor-Thin Alien Sky',
      body:
        'Pluto’s nitrogen atmosphere is 100,000 times thinner than Earth’s—measured in tiny microbars (μbar)! Because Pluto is so far away, cosmic noise is stronger and every micro-bend counts.',
      callout:
        'Combine every skill: Baseline Filter + Spectral Spectrometer + Haze Scatter + Methane Thermal Spike to earn your Planetary Profile Report certificate!',
    },
  ],
};

export const GLOSSARY_ENTRIES: Array<{ term: string; def: string }> = [
  {
    term: 'Radio Occultation',
    def: 'When a spacecraft passes behind a planet from Earth’s view, its radio signal slices through the atmosphere so scientists can measure temperature and pressure without landing.',
  },
  {
    term: 'Signal Refraction (Bending)',
    def: 'Radio waves slow down slightly in gas, curving toward denser air—just like light bending through a glass lens.',
  },
  {
    term: 'Baseline Filter',
    def: 'A frequency notch filter that removes background cosmic radio static so the spacecraft’s clean carrier wave stands out.',
  },
  {
    term: 'Spectral Spectrometer',
    def: 'An instrument that measures tiny shifts in radio frequency and inverts them into an exact altitude-vs-temperature profile.',
  },
  {
    term: 'Scatter Spikes',
    def: 'Rapid amplitude flutters caused when icy ring chunks or haze particles cross and scatter the radio beam—revealing particle size and density.',
  },
  {
    term: 'Thermal Spikes',
    def: 'Sharp upward frequency surges on the oscilloscope caused by warm gas layers (thermal inversions) high in an alien sky.',
  },
];
