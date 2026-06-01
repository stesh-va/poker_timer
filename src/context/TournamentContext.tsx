import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  BatchGeneratorOptions,
  GeneratorDefaults,
  Segment,
  SessionState,
} from "../types";
import { audioService } from "../services/audioService";
import {
  createDefaultStructure,
  generateStructure,
} from "../utils/blindGenerator";
import {
  countLevels,
  getNextLevelSegment,
  levelNumberAt,
  segmentDurationMs,
} from "../utils/segments";
import {
  DEFAULT_GENERATOR_DEFAULTS,
  loadState,
  saveState,
} from "../utils/storage";
import { createId } from "../utils/ids";

interface TournamentContextValue {
  structure: Segment[];
  generatorDefaults: GeneratorDefaults;
  session: SessionState;
  view: "game" | "settings";
  setView: (view: "game" | "settings") => void;
  currentSegment: Segment | null;
  nextLevelSegment: Segment | null;
  levelNumber: number;
  totalLevels: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  togglePause: () => void;
  reset: () => void;
  prevSegment: () => void;
  nextSegment: () => void;
  setStructure: (structure: Segment[]) => void;
  updateSegment: (id: string, patch: Partial<Segment>) => void;
  addSegment: (type: "level" | "break", afterIndex?: number) => void;
  removeSegment: (id: string) => void;
  moveSegment: (id: string, direction: -1 | 1) => void;
  generateFromBatch: (options: BatchGeneratorOptions, replace: boolean) => void;
  resetToFactory: () => void;
  setGeneratorDefaults: (defaults: GeneratorDefaults) => void;
}

const defaultSession: SessionState = {
  status: "idle",
  segmentIndex: 0,
  remainingMs: 0,
  headsUp: false,
};

const TournamentContext = createContext<TournamentContextValue | null>(null);

function syncRemainingWithSegment(
  session: SessionState,
  structure: Segment[],
): SessionState {
  const seg = structure[session.segmentIndex];
  if (!seg || session.headsUp) return session;
  return {
    ...session,
    remainingMs: segmentDurationMs(seg),
  };
}

export function TournamentProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadState(), []);
  const [structure, setStructureState] = useState<Segment[]>(initial.structure);
  const [generatorDefaults, setGeneratorDefaultsState] = useState(
    initial.generatorDefaults,
  );
  const [session, setSession] = useState<SessionState>(() => {
    if (initial.session) {
      const seg = initial.structure[initial.session.segmentIndex];
      if (seg && initial.session.remainingMs > 0) {
        return initial.session;
      }
    }
    const first = initial.structure[0];
    return {
      ...defaultSession,
      remainingMs: first ? segmentDurationMs(first) : 0,
    };
  });
  const [view, setView] = useState<"game" | "settings">("game");
  const lastTickRef = useRef<number | null>(null);
  const sessionRef = useRef(session);
  const structureRef = useRef(structure);

  sessionRef.current = session;
  structureRef.current = structure;

  useEffect(() => {
    saveState({ structure, generatorDefaults, session });
  }, [structure, generatorDefaults, session]);

  const currentSegment = structure[session.segmentIndex] ?? null;
  const nextLevelSegment = getNextLevelSegment(
    structure,
    session.segmentIndex,
  );
  const levelNumber = currentSegment
    ? levelNumberAt(structure, session.segmentIndex)
    : 0;
  const totalLevels = countLevels(structure);

  const goToSegment = useCallback((index: number, resetTime = true) => {
    const struct = structureRef.current;
    const clamped = Math.max(0, Math.min(index, struct.length - 1));
    const seg = struct[clamped];
    if (!seg) return;

    setSession((prev) => ({
      status:
        prev.status === "idle"
          ? "idle"
          : prev.status === "heads_up"
            ? "heads_up"
            : prev.status,
      segmentIndex: clamped,
      remainingMs: resetTime ? segmentDurationMs(seg) : prev.remainingMs,
      headsUp: false,
    }));
  }, []);

  const enterHeadsUp = useCallback(() => {
    const struct = structureRef.current;
    const idx = sessionRef.current.segmentIndex;
    const seg = struct[idx];
    if (!seg) return;
    setSession((prev) => ({
      ...prev,
      status: "heads_up",
      headsUp: true,
      remainingMs: segmentDurationMs(seg),
    }));
  }, []);

  const prevSegment = useCallback(() => {
    goToSegment(sessionRef.current.segmentIndex - 1);
  }, [goToSegment]);

  const nextSegment = useCallback(() => {
    const struct = structureRef.current;
    const idx = sessionRef.current.segmentIndex + 1;
    if (idx >= struct.length) {
      enterHeadsUp();
    } else {
      goToSegment(idx);
    }
  }, [goToSegment, enterHeadsUp]);

  const start = useCallback(() => {
    const struct = structureRef.current;
    const seg = struct[sessionRef.current.segmentIndex] ?? struct[0];
    if (!seg) return;
    setSession({
      status: "running",
      segmentIndex: sessionRef.current.segmentIndex,
      remainingMs:
        sessionRef.current.remainingMs > 0
          ? sessionRef.current.remainingMs
          : segmentDurationMs(seg),
      headsUp: false,
    });
    lastTickRef.current = performance.now();
  }, []);

  const pause = useCallback(() => {
    setSession((prev) => {
      if (prev.status !== "running" && prev.status !== "heads_up") return prev;
      return { ...prev, status: "paused" };
    });
    lastTickRef.current = null;
  }, []);

  const resume = useCallback(() => {
    setSession((prev) => {
      if (prev.status !== "paused") return prev;
      return {
        ...prev,
        status: prev.headsUp ? "heads_up" : "running",
      };
    });
    lastTickRef.current = performance.now();
  }, []);

  const togglePause = useCallback(() => {
    const s = sessionRef.current.status;
    if (s === "running" || s === "heads_up") pause();
    else if (s === "paused") resume();
    else if (s === "idle") start();
  }, [pause, resume, start]);

  const reset = useCallback(() => {
    const struct = structureRef.current;
    const first = struct[0];
    setSession({
      status: "idle",
      segmentIndex: 0,
      remainingMs: first ? segmentDurationMs(first) : 0,
      headsUp: false,
    });
    lastTickRef.current = null;
  }, []);

  const setStructure = useCallback(
    (next: Segment[]) => {
      setStructureState(next);
      setSession((prev) => {
        const idx = Math.min(prev.segmentIndex, next.length - 1);
        if (idx < 0 || !next[idx]) {
          return {
            status: "idle",
            segmentIndex: 0,
            remainingMs: next[0] ? segmentDurationMs(next[0]) : 0,
            headsUp: false,
          };
        }
        return syncRemainingWithSegment(
          { ...prev, segmentIndex: idx, headsUp: false },
          next,
        );
      });
    },
    [],
  );

  const updateSegment = useCallback((id: string, patch: Partial<Segment>) => {
    setStructureState((prev) => {
      const next = prev.map((s) => {
        if (s.id !== id) return s;
        return { ...s, ...patch } as Segment;
      });

      setSession((sess) => {
        const current = next[sess.segmentIndex];
        if (current?.id === id) {
          return syncRemainingWithSegment(sess, next);
        }
        return sess;
      });

      return next;
    });
  }, []);

  const addSegment = useCallback(
    (type: "level" | "break", afterIndex?: number) => {
      const insertAt =
        afterIndex !== undefined
          ? afterIndex + 1
          : structureRef.current.length;
      const prevSeg = structureRef.current[insertAt - 1];
      const newSeg: Segment =
        type === "level"
          ? {
              id: createId(),
              type: "level",
              durationMinutes: prevSeg?.durationMinutes ?? 12,
              smallBlind:
                prevSeg?.type === "level" ? prevSeg.bigBlind : 25,
              bigBlind:
                prevSeg?.type === "level" ? prevSeg.bigBlind * 2 : 50,
            }
          : {
              id: createId(),
              type: "break",
              durationMinutes: 10,
              label: "break",
            };

      setStructureState((prev) => {
        const next = [...prev];
        next.splice(insertAt, 0, newSeg);
        return next;
      });
    },
    [],
  );

  const removeSegment = useCallback((id: string) => {
    const prev = structureRef.current;
    if (prev.length <= 1) return;
    const idx = prev.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const next = prev.filter((s) => s.id !== id);
    const sess = sessionRef.current;
    let newIndex = sess.segmentIndex;
    if (idx < sess.segmentIndex) newIndex--;
    else if (idx === sess.segmentIndex) {
      newIndex = Math.min(newIndex, next.length - 1);
    }
    setStructureState(next);
    setSession(
      syncRemainingWithSegment(
        {
          ...sess,
          segmentIndex: Math.max(0, newIndex),
          headsUp: false,
          status: sess.status === "heads_up" ? "paused" : sess.status,
        },
        next,
      ),
    );
  }, []);

  const moveSegment = useCallback((id: string, direction: -1 | 1) => {
    const prev = structureRef.current;
    const idx = prev.findIndex((s) => s.id === id);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= prev.length) return;
    const next = [...prev];
    [next[idx], next[target]] = [next[target], next[idx]];
    const sess = sessionRef.current;
    const newIndex =
      sess.segmentIndex === idx
        ? target
        : sess.segmentIndex === target
          ? idx
          : sess.segmentIndex;
    setStructureState(next);
    setSession(syncRemainingWithSegment({ ...sess, segmentIndex: newIndex }, next));
  }, []);

  const generateFromBatch = useCallback(
    (options: BatchGeneratorOptions, replace: boolean) => {
      const generated = generateStructure(options);
      if (replace) {
        setStructure(generated);
        setGeneratorDefaultsState({
          levelDurationMinutes: options.levelDurationMinutes,
          firstSmallBlind: options.firstSmallBlind,
          firstBigBlind: options.firstBigBlind,
          levelCount: options.levelCount,
          breakEveryLevels: options.breakEveryLevels,
          breakDurationMinutes: options.breakDurationMinutes,
        });
      } else {
        setStructureState((prev) => [...prev, ...generated]);
      }
    },
    [setStructure],
  );

  const resetToFactory = useCallback(() => {
    setStructure(createDefaultStructure());
    setGeneratorDefaultsState({ ...DEFAULT_GENERATOR_DEFAULTS });
    reset();
  }, [setStructure, reset]);

  const setGeneratorDefaults = useCallback((d: GeneratorDefaults) => {
    setGeneratorDefaultsState(d);
  }, []);

  useEffect(() => {
    if (session.status !== "running" && session.status !== "heads_up") {
      lastTickRef.current = null;
      return;
    }

    let raf = 0;
    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setSession((prev) => {
        if (prev.status !== "running" && prev.status !== "heads_up") {
          return prev;
        }

        if (prev.headsUp || prev.status === "heads_up") {
          const remaining = prev.remainingMs - delta;
          if (remaining > 0) {
            return { ...prev, remainingMs: remaining };
          }
          const seg = structureRef.current[prev.segmentIndex];
          if (!seg) return prev;
          return { ...prev, remainingMs: segmentDurationMs(seg) };
        }

        const remaining = prev.remainingMs - delta;
        if (remaining > 0) {
          return { ...prev, remainingMs: remaining };
        }

        const struct = structureRef.current;
        const nextIndex = prev.segmentIndex + 1;
        if (nextIndex >= struct.length) {
          const lastLevelIndex = [...struct]
            .map((s, i) => (s.type === "level" ? i : -1))
            .filter((i) => i >= 0)
            .pop();
          if (lastLevelIndex === undefined) return prev;
          audioService.playLevelEnd();
          return {
            status: "heads_up",
            segmentIndex: lastLevelIndex,
            remainingMs: segmentDurationMs(struct[lastLevelIndex]),
            headsUp: true,
          };
        }

        audioService.playLevelEnd();
        return {
          ...prev,
          status: "running",
          segmentIndex: nextIndex,
          remainingMs: segmentDurationMs(struct[nextIndex]),
          headsUp: false,
        };
      });

      raf = requestAnimationFrame(tick);
    };

    lastTickRef.current = performance.now();
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [session.status, session.headsUp]);

  const value: TournamentContextValue = {
    structure,
    generatorDefaults,
    session,
    view,
    setView,
    currentSegment,
    nextLevelSegment,
    levelNumber,
    totalLevels,
    start,
    pause,
    resume,
    togglePause,
    reset,
    prevSegment,
    nextSegment,
    setStructure,
    updateSegment,
    addSegment,
    removeSegment,
    moveSegment,
    generateFromBatch,
    resetToFactory,
    setGeneratorDefaults,
  };

  return (
    <TournamentContext.Provider value={value}>
      {children}
    </TournamentContext.Provider>
  );
}

export function useTournament(): TournamentContextValue {
  const ctx = useContext(TournamentContext);
  if (!ctx) throw new Error("useTournament must be used within TournamentProvider");
  return ctx;
}
