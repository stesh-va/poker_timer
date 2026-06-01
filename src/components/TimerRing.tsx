import { formatTime } from "../utils/segments";

const SIZE = 280;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface TimerRingProps {
  remainingMs: number;
  totalMs: number;
  indeterminate?: boolean;
}

export function TimerRing({
  remainingMs,
  totalMs,
  indeterminate = false,
}: TimerRingProps) {
  const progress =
    totalMs > 0
      ? Math.min(1, Math.max(0, 1 - remainingMs / totalMs))
      : 0;

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <div className="timer-ring" aria-hidden="false">
      <svg
        className="timer-ring__svg"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        role="img"
        aria-label={formatTime(remainingMs)}
      >
        <circle
          className="timer-ring__track"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
        />
        <circle
          className={`timer-ring__progress${indeterminate ? " timer-ring__progress--heads-up" : ""}`}
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={indeterminate ? CIRCUMFERENCE * 0.15 : dashOffset}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </svg>
      <div className="timer-ring__time" aria-live="polite">
        {formatTime(remainingMs)}
      </div>
    </div>
  );
}
