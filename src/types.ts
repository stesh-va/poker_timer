export type SegmentType = "level" | "break";

export interface LevelSegment {
  id: string;
  type: "level";
  durationMinutes: number;
  smallBlind: number;
  bigBlind: number;
}

export interface BreakSegment {
  id: string;
  type: "break";
  durationMinutes: number;
  label?: string;
}

export type Segment = LevelSegment | BreakSegment;

export interface BatchGeneratorOptions {
  levelDurationMinutes: number;
  firstSmallBlind: number;
  firstBigBlind: number;
  levelCount: number;
  breakEveryLevels: number;
  breakDurationMinutes: number;
}

export interface GeneratorDefaults {
  levelDurationMinutes: number;
  firstSmallBlind: number;
  firstBigBlind: number;
  levelCount: number;
  breakEveryLevels: number;
  breakDurationMinutes: number;
}

export type SessionStatus = "idle" | "running" | "paused" | "heads_up";

export interface SessionState {
  status: SessionStatus;
  segmentIndex: number;
  remainingMs: number;
  headsUp: boolean;
}

export interface PersistedState {
  structure: Segment[];
  generatorDefaults: GeneratorDefaults;
  session: SessionState | null;
}
