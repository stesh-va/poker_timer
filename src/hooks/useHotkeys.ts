import { useEffect } from "react";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function useHotkeys(handlers: {
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onFullscreen?: () => void;
  enabled?: boolean;
}): void {
  const { onTogglePause, onPrev, onNext, onFullscreen, enabled = true } =
    handlers;

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;

      if (e.code === "Space") {
        e.preventDefault();
        onTogglePause();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        onPrev();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        onNext();
      } else if (e.code === "KeyF" && onFullscreen) {
        e.preventDefault();
        onFullscreen();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, onTogglePause, onPrev, onNext, onFullscreen]);
}
