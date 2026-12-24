export type ToolId = 'microscope' | 'magnetism' | 'density' | 'spectrometer';

export type MeteoriteTypeId =
  | 'carbonaceous_chondrite'
  | 'iron_core'
  | 'martian_snc'
  | 'lunar_anorthosite';

export type ParentWorldId = 'asteroid_belt' | 'mars' | 'moon';

export type SpectrumRefId = 'solar_nebula' | 'cosmic_core' | 'mars_atmosphere' | 'lunar_regolith';

export interface MicroscopeTarget {
  id: string;
  label: string;
  /** Normalized coordinates [0..1] in the thin-section texture */
  nx: number;
  ny: number;
  radius: number;
  note: string;
  glossaryId?: string;
}

export interface SpectrumPeak {
  label: string;
  /** Normalized x position [0..1] along mass/isotope axis */
  x: number;
  /** Normalized peak height [0..1] */
  height: number;
  color: string;
}

export interface SpecimenData {
  id: string;
  code: string;
  findLocation: string;
  fieldDescription: string;
  spritePath: string;
  thinSectionPath: string;
  correctType: MeteoriteTypeId;
  correctWorld: ParentWorldId;
  museumTitle: string;
  ageLabel: string;
  originStory: string;
  realWorldTakeaway: string;
  microscopeTargets: MicroscopeTarget[];
  microscopeSummary: string;
  /** Magnetic pull in milliTesla (0 to 100) */
  magnetismMT: number;
  magnetismCategory: 'None / Trace' | 'Low' | 'Moderate' | 'Very High';
  magnetismSummary: string;
  /** Density data */
  massGrams: number;
  volumeCm3: number;
  densityGcm3: number;
  densitySummary: string;
  /** Noble-gas spectrometer data */
  correctSpectrumRef: SpectrumRefId;
  spectrumPeaks: SpectrumPeak[];
  spectrumSummary: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
  realWorld: string;
}

export interface SpecimenProgress {
  taggedTargetIds: string[];
  microscopeDone: boolean;
  magnetismDone: boolean;
  densityDone: boolean;
  spectrometerDone: boolean;
  classified: boolean;
}

export interface SaveState {
  schemaVersion: number;
  activeSpecimenId: string;
  tutorialDone: boolean;
  seenConcepts: string[];
  progress: Record<string, SpecimenProgress>;
  score: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    player: { x: number; y: number };
    specimenId: string;
    activeTool: ToolId;
    completedCount: number;
    evidenceCount: number;
    tutorialStep: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectSpecimen(id: string): void;
  setTool(tool: ToolId): void;
  completeActiveSpecimen(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
