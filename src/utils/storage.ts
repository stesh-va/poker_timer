import type { GeneratorDefaults, PersistedState, Segment, SessionState } from "../types";
import { DEFAULT_GENERATOR_OPTIONS } from "./blindGenerator";
import { createDefaultStructure } from "./blindGenerator";

const STORAGE_KEY = "poker-timer-state-v1";

export const DEFAULT_GENERATOR_DEFAULTS: GeneratorDefaults = {
  levelDurationMinutes: DEFAULT_GENERATOR_OPTIONS.levelDurationMinutes,
  firstSmallBlind: DEFAULT_GENERATOR_OPTIONS.firstSmallBlind,
  firstBigBlind: DEFAULT_GENERATOR_OPTIONS.firstBigBlind,
  levelCount: DEFAULT_GENERATOR_OPTIONS.levelCount,
  breakEveryLevels: DEFAULT_GENERATOR_OPTIONS.breakEveryLevels,
  breakDurationMinutes: DEFAULT_GENERATOR_OPTIONS.breakDurationMinutes,
};

export function getInitialState(): PersistedState {
  return {
    structure: createDefaultStructure(),
    generatorDefaults: { ...DEFAULT_GENERATOR_DEFAULTS },
    session: null,
  };
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as PersistedState;
    if (!Array.isArray(parsed.structure) || parsed.structure.length === 0) {
      return getInitialState();
    }
    return {
      structure: parsed.structure,
      generatorDefaults:
        parsed.generatorDefaults ?? { ...DEFAULT_GENERATOR_DEFAULTS },
      session: parsed.session ?? null,
    };
  } catch {
    return getInitialState();
  }
}

export function saveState(state: {
  structure: Segment[];
  generatorDefaults: GeneratorDefaults;
  session: SessionState | null;
}): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
