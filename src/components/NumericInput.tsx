import { useEffect, useState } from "react";

interface NumericInputProps {
  value: number;
  min?: number;
  max?: number;
  className?: string;
  onCommit: (value: number) => void;
}

/** Allows clearing the field while typing; restores `min` on blur if empty/invalid. */
export function NumericInput({
  value,
  min = 1,
  max,
  className,
  onCommit,
}: NumericInputProps) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  const commitText = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === "") {
      setText(String(min));
      onCommit(min);
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      setText(String(min));
      onCommit(min);
      return;
    }
    let next = Math.floor(parsed);
    if (next < min) next = min;
    if (max !== undefined && next > max) next = max;
    setText(String(next));
    onCommit(next);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      className={className}
      value={text}
      onChange={(e) => {
        const next = e.target.value.replace(/[^\d]/g, "");
        setText(next);
      }}
      onBlur={() => commitText(text)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
}
