import { useTournament } from "../context/TournamentContext";
import { useI18n } from "../i18n/I18nContext";
import { useFullscreen } from "../hooks/useFullscreen";
import { useHotkeys } from "../hooks/useHotkeys";
import { segmentDurationMs, segmentLabel } from "../utils/segments";
import { LanguageSelect } from "./LanguageSelect";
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

  const isRunning =
    session.status === "running" || session.status === "heads_up";
  const isPaused = session.status === "paused";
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

  const primaryAction = () => {
    if (isIdle) start();
    else togglePause();
  };

  const primaryLabel = isIdle ? t("start") : isPaused ? t("resume") : t("pause");

  const totalMs = currentSegment ? segmentDurationMs(currentSegment) : 0;

  return (
    <div className="game-screen">
      <header className="game-header">
        <div className="game-header__left">
          <span className="app-brand">{t("appTitle")}</span>
          <button
            type="button"
            className="btn btn-ghost btn-settings"
            onClick={() => setView("settings")}
          >
            {t("settings")}
          </button>
          <LanguageSelect />
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={toggleFullscreen}
          title={t("fullscreenTitle")}
        >
          {isFullscreen ? t("exitFullscreen") : t("fullscreen")}
        </button>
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

        <div className="controls">
          <button type="button" className="btn btn-primary btn-lg" onClick={primaryAction}>
            {primaryLabel}
          </button>
          {!isIdle && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={togglePause}
            >
              {isRunning ? t("pause") : t("resume")}
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={handleReset}>
            {t("reset")}
          </button>
        </div>

        <p className="hotkeys-hint">{t("hotkeys")}</p>
      </main>
    </div>
  );
}
