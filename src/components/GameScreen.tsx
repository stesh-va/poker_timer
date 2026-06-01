import { useTournament } from "../context/TournamentContext";
import { useI18n } from "../i18n/I18nContext";
import { useFullscreen } from "../hooks/useFullscreen";
import { useHotkeys } from "../hooks/useHotkeys";
import { segmentDurationMs, segmentLabel } from "../utils/segments";
import { LanguageSelect } from "./LanguageSelect";
import { ThemeToggle } from "./ThemeToggle";
import { TimerRing } from "./TimerRing";

export function GameScreen() {
  const {
    session,
    currentSegment,
    nextLevelSegment,
    levelNumber,
    totalLevels,
    start,
    togglePause,
    reset,
    prevSegment,
    nextSegment,
    setView,
  } = useTournament();

  const { t } = useI18n();
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  useHotkeys({
    onTogglePause: togglePause,
    onPrev: prevSegment,
    onNext: nextSegment,
    onFullscreen: toggleFullscreen,
    enabled: true,
  });

  const isIdle = session.status === "idle";
  const headsUp = session.headsUp || session.status === "heads_up";
  const breakLabel = t("break");

  const handleReset = () => {
    if (isIdle || window.confirm(t("confirmReset"))) {
      reset();
    }
  };

  const segmentTitle =
    currentSegment?.type === "break"
      ? t("break")
      : t("levelOf", { current: levelNumber, total: totalLevels });

  const currentBlinds =
    currentSegment?.type === "level"
      ? `${currentSegment.smallBlind} / ${currentSegment.bigBlind}`
      : currentSegment?.type === "break"
        ? segmentLabel(currentSegment, breakLabel)
        : "—";

  const nextBlinds = headsUp
    ? "—"
    : nextLevelSegment?.type === "level"
      ? `${nextLevelSegment.smallBlind} / ${nextLevelSegment.bigBlind}`
      : nextLevelSegment?.type === "break"
        ? segmentLabel(nextLevelSegment, breakLabel)
        : "—";

  const mainAction = () => {
    if (isIdle) start();
    else togglePause();
  };

  const mainLabel =
    session.status === "idle"
      ? t("start")
      : session.status === "paused"
        ? t("resume")
        : t("pause");

  const totalMs = currentSegment ? segmentDurationMs(currentSegment) : 0;

  return (
    <div className="game-screen">
      <header className="game-header">
        <div className="game-header__left">
          <span className="app-brand">{t("appTitle")}</span>
          <button
            type="button"
            className="btn btn-ghost btn-compact"
            onClick={() => setView("settings")}
          >
            {t("settings")}
          </button>
        </div>
        <div className="game-header__right">
          <ThemeToggle />
          <LanguageSelect compact />
          <button
            type="button"
            className="btn btn-ghost btn-compact"
            onClick={toggleFullscreen}
            title={t("fullscreenTitle")}
            aria-label={isFullscreen ? t("exitFullscreen") : t("fullscreen")}
          >
            {isFullscreen ? "↙" : "⛶"}
          </button>
        </div>
      </header>

      <main className="game-main">
        <p className="segment-meta">{segmentTitle}</p>

        <TimerRing
          remainingMs={session.remainingMs}
          totalMs={totalMs}
          indeterminate={headsUp}
        />

        {headsUp && (
          <div className="heads-up-banner" role="status">
            {t("headsUpBanner")}
          </div>
        )}

        <div className="blinds-row">
          <div className="blinds-card blinds-card--current">
            <span className="blinds-label">{t("current")}</span>
            <span className="blinds-value">{currentBlinds}</span>
          </div>
          <div className="blinds-card blinds-card--next">
            <span className="blinds-label">{t("next")}</span>
            <span className="blinds-value">{nextBlinds}</span>
          </div>
        </div>

        <div className="segment-nav segment-nav--mobile">
          <button
            type="button"
            className="btn btn-secondary btn-touch"
            onClick={prevSegment}
            aria-label={t("prevLevel")}
          >
            ← {t("prevLevel")}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-touch"
            onClick={nextSegment}
            aria-label={t("nextLevel")}
          >
            {t("nextLevel")} →
          </button>
        </div>

        <div className="controls">
          <button
            type="button"
            className="btn btn-primary btn-touch"
            onClick={mainAction}
          >
            {mainLabel}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-touch"
            onClick={handleReset}
          >
            {t("reset")}
          </button>
        </div>

        <p className="hotkeys-hint hotkeys-hint--desktop">{t("hotkeysShort")}</p>
        <p className="hotkeys-hint hotkeys-hint--mobile">{t("mobileTouchHint")}</p>
      </main>
    </div>
  );
}
