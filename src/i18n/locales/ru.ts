import type { TranslationKey } from "./en";

export const ru: Record<TranslationKey, string> = {
  appTitle: "Покер-таймер",
  themeLight: "Светлая тема",
  themeDark: "Тёмная тема",
  language: "Язык",
  invalidBlinds: "Большой блайнд должен быть не меньше малого.",
  langRu: "Русский",
  langEn: "English",

  settings: "Настройки",
  fullscreen: "На весь экран",
  exitFullscreen: "Выйти из полноэкранного",
  fullscreenTitle: "На весь экран (F)",

  break: "Перерыв",
  level: "Уровень",
  levelOf: "Уровень {{current}} / {{total}}",

  current: "Сейчас",
  next: "Далее",

  start: "Старт",
  pause: "Пауза",
  resume: "Продолжить",
  reset: "Сброс",

  headsUpBanner:
    "Турнир в хедз-апе — финальный уровень без ограничения по времени",

  confirmReset: "Сбросить таймер и вернуться к первому сегменту?",
  confirmReplaceStructure:
    "Заменить всю структуру турнира сгенерированной?",
  confirmFactoryReset:
    "Восстановить заводские настройки и структуру?",

  hotkeys:
    "Пробел — пауза · ← → — предыдущий / следующий сегмент · F — полный экран",
  hotkeysShort: "Пробел · ← → · F",
  mobileTouchHint: "Кнопки ниже — смена уровня",
  prevLevel: "Назад",
  nextLevel: "Далее",

  backToGame: "← К игре",
  timerIdle: "Таймер не запущен",
  timerRunning: "Таймер: {{time}} · сегмент {{index}}",

  batchGenerator: "Пакетная генерация",
  batchGeneratorDesc:
    "Задайте длительность уровня, стартовые блайнды и число раундов. Перерывы вставляются каждые N уровней.",

  levelMin: "Уровень (мин)",
  firstSb: "Первый SB",
  firstBb: "Первый BB",
  levels: "Уровней",
  breakEvery: "Перерыв каждые (уровней)",
  breakMin: "Перерыв (мин)",
  generateReplace: "Сгенерировать и заменить",
  resetFactory: "Заводские настройки",

  tournamentStructure: "Структура турнира",
  addLevel: "+ Уровень",
  addBreak: "+ Перерыв",
  structureEditHint:
    "Изменения применяются к текущему сегменту сразу (время и блайнды).",

  colNumber: "№",
  colType: "Тип",
  colMin: "Мин",
  colSb: "SB",
  colBbLabel: "BB / название",
  colActions: "Действия",
  typeLevel: "Уровень",
  typeBreak: "Перерыв",
  live: "сейчас",
  moveUp: "Вверх",
  moveDown: "Вниз",
  remove: "Удалить",
};
