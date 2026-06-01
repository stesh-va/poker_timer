import type { Segment } from "../types";

export function segmentDurationMs(segment: Segment): number {
  return segment.durationMinutes * 60 * 1000;
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function getNextLevelSegment(
  structure: Segment[],
  fromIndex: number,
): Segment | null {
  for (let i = fromIndex + 1; i < structure.length; i++) {
    if (structure[i].type === "level") return structure[i];
  }
  return null;
}

export function countLevels(structure: Segment[]): number {
  return structure.filter((s) => s.type === "level").length;
}

export function levelNumberAt(structure: Segment[], index: number): number {
  let n = 0;
  for (let i = 0; i <= index && i < structure.length; i++) {
    if (structure[i].type === "level") n++;
  }
  return n;
}

export function segmentLabel(
  segment: Segment,
  breakFallback = "Break",
): string {
  if (segment.type === "break") {
    const raw = segment.label?.trim();
    if (!raw || raw === "break" || raw === "Break" || raw === "Перерыв") {
      return breakFallback;
    }
    return raw;
  }
  return `${segment.smallBlind} / ${segment.bigBlind}`;
}
