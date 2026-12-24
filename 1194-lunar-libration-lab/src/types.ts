export type WorldId = 'moon' | 'pyros' | 'cryos';

export type LimbDirection = 'east' | 'west' | 'north' | 'south';

export interface RimFeature {
  id: string;
  name: string;
  worldId: WorldId;
  /** Selenographic/planetographic longitude in degrees (-180 to +180; +E, -W). Limb is at +/-90. */
  lonDeg: number;
  /** Latitude in degrees (-90 to +90; +N, -S). Poles are at +/-90. */
  latDeg: number;
  limb: LimbDirection;
  /** Minimum optics tier required to resolve this feature (1 = base, 2 = reflector, 3 = space optics) */
  minOpticsTier: 1 | 2 | 3;
  /** Educational points awarded on first scan */
  points: number;
  /** Short hint shown before discovery */
  hint: string;
  /** Fact card subtitle */
  category: string;
  /** Real-world K-12 fact card body */
  factBody: string;
  /** Plain-language real-world connection */
  realWorldNote: string;
  /** Feature visual radius in normalized disc units */
  radiusNorm: number;
}

export interface WorldPreset {
  id: WorldId;
  name: string;
  shortName: string;
  hostName: string;
  subtitle: string;
  hostSprite: string;
  discSprite: string;
  defaultEccentricity: number;
  defaultTiltDeg: number;
  orbitalPeriodDays: number;
  accentColor: string;
  rimGlowLonColor: string;
  rimGlowLatColor: string;
  /** Small extra parallax factor (e.g. Earth's Moon has ~1 deg diurnal parallax) */
  diurnalParallaxDeg: number;
  description: string;
}

export interface OpticsTier {
  tier: 1 | 2 | 3;
  name: string;
  magnification: string;
  cost: number;
  scanSpeedMultiplier: number;
  driftReduction: number;
  description: string;
  realWorldTool: string;
}

export interface ConceptTerm {
  id: string;
  title: string;
  shortTag: string;
  plainDefinition: string;
  whyItMatters: string;
  tryThis: string;
}

export interface ProjectedFeature {
  feature: RimFeature;
  /** Normalized coordinates on disc (-1..1, +x right/East, +y down/South) */
  nx: number;
  ny: number;
  /** Depth towards observer (+1 center, 0 limb, <0 far side) */
  nz: number;
  /** True if currently on the visible hemisphere and unlocked by current optics tier */
  visible: boolean;
  /** True if revealed specifically by libration (near or past the normal 50% boundary) */
  inLibrationZone: boolean;
  /** True if hidden only because optics tier is too low */
  needsOpticsUpgrade: boolean;
  /** Screen pixel coordinates (updated each render frame) */
  screenX: number;
  screenY: number;
}

export interface OrbitalSnapshot {
  meanAnomalyRad: number;
  eccentricAnomalyRad: number;
  trueAnomalyRad: number;
  /** Distance from host in semi-major axis units (1 - e*cos E) */
  radiusNorm: number;
  /** Relative orbital speed (1.0 at circular orbit) */
  speedNorm: number;
  /** Current longitude libration in degrees (+ reveals Eastern limb, - reveals Western limb) */
  librationLonDeg: number;
  /** Current latitude libration in degrees (+ reveals Northern limb, - reveals Southern limb) */
  librationLatDeg: number;
  /** Maximum longitude libration over full orbit (deg) */
  maxLibrationLonDeg: number;
  /** Maximum latitude libration over full orbit (deg) */
  maxLibrationLatDeg: number;
  /** Total percentage of the body's surface visible over a complete orbit (50% .. ~75%) */
  totalVisiblePercent: number;
}

export interface SaveData {
  schemaVersion: number;
  score: number;
  discoveredIds: string[];
  opticsTier: 1 | 2 | 3;
  seenConcepts: string[];
  tutorialCompleted: boolean;
  muted: boolean;
}

export type ScreenMode = 'title' | 'playing';

export interface SimState {
  screen: ScreenMode;
  worldId: WorldId;
  eccentricity: number;
  axialTiltDeg: number;
  orbitalSpeed: number;
  paused: boolean;
  meanAnomalyRad: number;
  score: number;
  opticsTier: 1 | 2 | 3;
  discoveredIds: Set<string>;
  seenConcepts: Set<string>;
  /** Reticle position in normalized disc space (-1.15 .. 1.15) */
  reticleX: number;
  reticleY: number;
  /** Optional target slew position when player clicks/taps a crater */
  slewTargetX: number | null;
  slewTargetY: number | null;
  /** Currently scanning feature ID */
  scanningFeatureId: string | null;
  /** Scan progress 0..1 */
  scanProgress: number;
  /** Tracking stability 0..1 (1 = perfectly centered, decays when drifting off target) */
  trackingStability: number;
  /** Tutorial step: 0 = welcome, 1 = eccentricity, 2 = tilt, 3 = scan crater, -1 = done/dismissed */
  tutorialStep: number;
  /** Active modal overlay if any */
  activeModal:
    | { type: 'concept'; conceptId: string }
    | { type: 'fact'; featureId: string; isNewDiscovery: boolean }
    | { type: 'cards' }
    | { type: 'optics' }
    | { type: 'glossary' }
    | null;
  /** Floating toast message */
  toast: { text: string; timer: number } | null;
  /** Visual discovery pulse ring */
  discoveryPulse: { nx: number; ny: number; timer: number } | null;
  elapsedTime: number;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    worldId: WorldId;
    eccentricity: number;
    axialTiltDeg: number;
    visiblePercent: number;
    discoveredCount: number;
    opticsTier: number;
    tutorialStep: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setWorld(id: WorldId): void;
  setParams(eccentricity: number, axialTiltDeg: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
