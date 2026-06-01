import type { BatchGeneratorOptions, Segment } from "../types";
import { createId } from "./ids";

const NICE_STEPS = [
  1, 2, 3, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 250, 300, 400,
  500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000,
  10000, 15000, 20000, 25000, 50000, 100000,
];

function roundToNice(value: number): number {
  if (value <= NICE_STEPS[0]) return NICE_STEPS[0];
  for (let i = 0; i < NICE_STEPS.length - 1; i++) {
    const lo = NICE_STEPS[i];
    const hi = NICE_STEPS[i + 1];
    if (value <= hi) {
      return value - lo <= hi - value ? lo : hi;
    }
  }
  return NICE_STEPS[NICE_STEPS.length - 1];
}

/** Next chip value strictly greater than current (fixes 5/10 stalling at 5/10). */
function nextNiceAbove(current: number, multiplier: number): number {
  const target = current * multiplier;
  for (const step of NICE_STEPS) {
    if (step > current && step >= target - 0.001) {
      return step;
    }
  }
  const fallback = roundToNice(target);
  return fallback > current ? fallback : current + 1;
}

/** Gentler ramp: ~25% early, ~33% mid, ~40% later — no full double on first jumps. */
function blindMultiplier(levelIndex: number): number {
  if (levelIndex <= 2) return 1.25;
  if (levelIndex <= 5) return 1.33;
  if (levelIndex <= 9) return 1.4;
  return 1.25;
}

function nextBlindPair(sb: number, bb: number, levelIndex: number): {
  smallBlind: number;
  bigBlind: number;
} {
  const multiplier = blindMultiplier(levelIndex);
  let nextSb = nextNiceAbove(sb, multiplier);
  let nextBb = nextNiceAbove(bb, multiplier);

  if (nextBb < nextSb * 2) {
    const minBb = nextSb * 2;
    nextBb =
      NICE_STEPS.find((s) => s >= minBb) ?? roundToNice(minBb);
  }

  return { smallBlind: nextSb, bigBlind: nextBb };
}

export function validateBlindPair(sb: number, bb: number): boolean {
  return sb >= 1 && bb >= 1 && bb >= sb;
}

export function generateStructure(options: BatchGeneratorOptions): Segment[] {
  const {
    levelDurationMinutes,
    firstSmallBlind,
    firstBigBlind,
    levelCount,
    breakEveryLevels,
    breakDurationMinutes,
  } = options;

  const segments: Segment[] = [];
  let sb = firstSmallBlind;
  let bb = firstBigBlind;
  let levelsSinceBreak = 0;

  for (let i = 0; i < levelCount; i++) {
    if (i > 0) {
      const next = nextBlindPair(sb, bb, i);
      sb = next.smallBlind;
      bb = next.bigBlind;
    }

    segments.push({
      id: createId(),
      type: "level",
      durationMinutes: levelDurationMinutes,
      smallBlind: sb,
      bigBlind: bb,
    });

    levelsSinceBreak++;
    if (
      breakEveryLevels > 0 &&
      levelsSinceBreak >= breakEveryLevels &&
      i < levelCount - 1
    ) {
      segments.push({
        id: createId(),
        type: "break",
        durationMinutes: breakDurationMinutes,
        label: "break",
      });
      levelsSinceBreak = 0;
    }
  }

  return segments;
}

export const DEFAULT_GENERATOR_OPTIONS: BatchGeneratorOptions = {
  levelDurationMinutes: 12,
  firstSmallBlind: 25,
  firstBigBlind: 50,
  levelCount: 12,
  breakEveryLevels: 5,
  breakDurationMinutes: 10,
};

export function createDefaultStructure(): Segment[] {
  return generateStructure(DEFAULT_GENERATOR_OPTIONS);
}
