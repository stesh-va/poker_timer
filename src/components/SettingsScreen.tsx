import { useState } from "react";
import type { BatchGeneratorOptions, Segment } from "../types";
import { useTournament } from "../context/TournamentContext";
import { useI18n } from "../i18n/I18nContext";
import { DEFAULT_GENERATOR_OPTIONS } from "../utils/blindGenerator";
import { formatTime } from "../utils/segments";
import { LanguageSelect } from "./LanguageSelect";

export function SettingsScreen() {
  const {
    structure,
    generatorDefaults,
    session,
    setView,
    updateSegment,
    addSegment,
    removeSegment,
    moveSegment,
    generateFromBatch,
    resetToFactory,
    setGeneratorDefaults,
  } = useTournament();

  const { t } = useI18n();

  const [batch, setBatch] = useState({
    levelDurationMinutes: generatorDefaults.levelDurationMinutes,
    firstSmallBlind: generatorDefaults.firstSmallBlind,
    firstBigBlind: generatorDefaults.firstBigBlind,
    levelCount: generatorDefaults.levelCount,
    breakEveryLevels: generatorDefaults.breakEveryLevels,
    breakDurationMinutes: generatorDefaults.breakDurationMinutes,
  });

  const handleGenerate = () => {
    const options: BatchGeneratorOptions = {
      levelDurationMinutes: batch.levelDurationMinutes,
      firstSmallBlind: batch.firstSmallBlind,
      firstBigBlind: batch.firstBigBlind,
      levelCount: batch.levelCount,
      breakEveryLevels: batch.breakEveryLevels,
      breakDurationMinutes: batch.breakDurationMinutes,
    };
    if (window.confirm(t("confirmReplaceStructure"))) {
      generateFromBatch(options, true);
      setGeneratorDefaults({
        levelDurationMinutes: batch.levelDurationMinutes,
        firstSmallBlind: batch.firstSmallBlind,
        firstBigBlind: batch.firstBigBlind,
        levelCount: batch.levelCount,
        breakEveryLevels: batch.breakEveryLevels,
        breakDurationMinutes: batch.breakDurationMinutes,
      });
    }
  };

  const handleFactoryReset = () => {
    if (window.confirm(t("confirmFactoryReset"))) {
      resetToFactory();
      setBatch({
        levelDurationMinutes: DEFAULT_GENERATOR_OPTIONS.levelDurationMinutes,
        firstSmallBlind: DEFAULT_GENERATOR_OPTIONS.firstSmallBlind,
        firstBigBlind: DEFAULT_GENERATOR_OPTIONS.firstBigBlind,
        levelCount: DEFAULT_GENERATOR_OPTIONS.levelCount,
        breakEveryLevels: DEFAULT_GENERATOR_OPTIONS.breakEveryLevels,
        breakDurationMinutes: DEFAULT_GENERATOR_OPTIONS.breakDurationMinutes,
      });
    }
  };

  const sessionHint =
    session.status === "idle"
      ? t("timerIdle")
      : t("timerRunning", {
          time: formatTime(session.remainingMs),
          index: session.segmentIndex + 1,
        });

  return (
    <div className="settings-screen">
      <header className="settings-header">
        <button type="button" className="btn btn-ghost" onClick={() => setView("game")}>
          {t("backToGame")}
        </button>
        <div className="settings-header__right">
          <LanguageSelect />
          <span className="settings-session-hint">{sessionHint}</span>
        </div>
      </header>

      <section className="settings-panel">
        <h2>{t("batchGenerator")}</h2>
        <p className="panel-desc">{t("batchGeneratorDesc")}</p>
        <div className="form-grid">
          <label>
            {t("levelMin")}
            <input
              type="number"
              min={1}
              value={batch.levelDurationMinutes}
              onChange={(e) =>
                setBatch((b) => ({
                  ...b,
                  levelDurationMinutes: Number(e.target.value) || 1,
                }))
              }
            />
          </label>
          <label>
            {t("firstSb")}
            <input
              type="number"
              min={1}
              value={batch.firstSmallBlind}
              onChange={(e) =>
                setBatch((b) => ({
                  ...b,
                  firstSmallBlind: Number(e.target.value) || 1,
                }))
              }
            />
          </label>
          <label>
            {t("firstBb")}
            <input
              type="number"
              min={1}
              value={batch.firstBigBlind}
              onChange={(e) =>
                setBatch((b) => ({
                  ...b,
                  firstBigBlind: Number(e.target.value) || 1,
                }))
              }
            />
          </label>
          <label>
            {t("levels")}
            <input
              type="number"
              min={1}
              max={50}
              value={batch.levelCount}
              onChange={(e) =>
                setBatch((b) => ({
                  ...b,
                  levelCount: Number(e.target.value) || 1,
                }))
              }
            />
          </label>
          <label>
            {t("breakEvery")}
            <input
              type="number"
              min={0}
              value={batch.breakEveryLevels}
              onChange={(e) =>
                setBatch((b) => ({
                  ...b,
                  breakEveryLevels: Number(e.target.value),
                }))
              }
            />
          </label>
          <label>
            {t("breakMin")}
            <input
              type="number"
              min={1}
              value={batch.breakDurationMinutes}
              onChange={(e) =>
                setBatch((b) => ({
                  ...b,
                  breakDurationMinutes: Number(e.target.value) || 1,
                }))
              }
            />
          </label>
        </div>
        <div className="panel-actions">
          <button type="button" className="btn btn-primary" onClick={handleGenerate}>
            {t("generateReplace")}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleFactoryReset}>
            {t("resetFactory")}
          </button>
        </div>
      </section>

      <section className="settings-panel">
        <div className="panel-head">
          <h2>{t("tournamentStructure")}</h2>
          <div className="panel-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => addSegment("level")}
            >
              {t("addLevel")}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => addSegment("break")}
            >
              {t("addBreak")}
            </button>
          </div>
        </div>
        <p className="panel-desc">{t("structureEditHint")}</p>

        <div className="structure-table-wrap">
          <table className="structure-table">
            <thead>
              <tr>
                <th>{t("colNumber")}</th>
                <th>{t("colType")}</th>
                <th>{t("colMin")}</th>
                <th>{t("colSb")}</th>
                <th>{t("colBbLabel")}</th>
                <th>{t("colActions")}</th>
              </tr>
            </thead>
            <tbody>
              {structure.map((seg, index) => (
                <StructureRow
                  key={seg.id}
                  segment={seg}
                  index={index}
                  isCurrent={session.segmentIndex === index}
                  onUpdate={updateSegment}
                  onRemove={removeSegment}
                  onMove={moveSegment}
                  canRemove={structure.length > 1}
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function StructureRow({
  segment,
  index,
  isCurrent,
  onUpdate,
  onRemove,
  onMove,
  canRemove,
}: {
  segment: Segment;
  index: number;
  isCurrent: boolean;
  onUpdate: (id: string, patch: Partial<Segment>) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  canRemove: boolean;
}) {
  const { t } = useI18n();
  const defaultBreak = t("break");

  return (
    <tr className={isCurrent ? "row-current" : undefined}>
      <td>
        {index + 1}
        {isCurrent && <span className="current-badge">{t("live")}</span>}
      </td>
      <td>{segment.type === "level" ? t("typeLevel") : t("typeBreak")}</td>
      <td>
        <input
          type="number"
          min={1}
          className="table-input"
          value={segment.durationMinutes}
          onChange={(e) =>
            onUpdate(segment.id, {
              durationMinutes: Number(e.target.value) || 1,
            })
          }
        />
      </td>
      <td>
        {segment.type === "level" ? (
          <input
            type="number"
            min={1}
            className="table-input"
            value={segment.smallBlind}
            onChange={(e) =>
              onUpdate(segment.id, {
                smallBlind: Number(e.target.value) || 1,
              })
            }
          />
        ) : (
          "—"
        )}
      </td>
      <td>
        {segment.type === "level" ? (
          <input
            type="number"
            min={1}
            className="table-input"
            value={segment.bigBlind}
            onChange={(e) =>
              onUpdate(segment.id, {
                bigBlind: Number(e.target.value) || 1,
              })
            }
          />
        ) : (
          <input
            type="text"
            className="table-input"
            value={
              segment.label === "break" || segment.label === "Break"
                ? defaultBreak
                : (segment.label ?? defaultBreak)
            }
            onChange={(e) => onUpdate(segment.id, { label: e.target.value })}
          />
        )}
      </td>
      <td className="row-actions">
        <button
          type="button"
          className="btn-icon"
          title={t("moveUp")}
          disabled={index === 0}
          onClick={() => onMove(segment.id, -1)}
        >
          ↑
        </button>
        <button
          type="button"
          className="btn-icon"
          title={t("moveDown")}
          onClick={() => onMove(segment.id, 1)}
        >
          ↓
        </button>
        <button
          type="button"
          className="btn-icon btn-icon--danger"
          title={t("remove")}
          disabled={!canRemove}
          onClick={() => onRemove(segment.id)}
        >
          ×
        </button>
      </td>
    </tr>
  );
}
