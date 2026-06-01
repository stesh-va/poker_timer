export const en = {
  appTitle: "Poker Timer",
  themeLight: "Light theme",
  themeDark: "Dark theme",
  language: "Language",
  invalidBlinds: "Big blind must be greater than or equal to small blind.",
  langRu: "Русский",
  langEn: "English",

  settings: "Settings",
  fullscreen: "Fullscreen",
  exitFullscreen: "Exit fullscreen",
  fullscreenTitle: "Fullscreen (F)",

  break: "Break",
  level: "Level",
  levelOf: "Level {{current}} / {{total}}",

  current: "Current",
  next: "Next",

  start: "Start",
  pause: "Pause",
  resume: "Resume",
  reset: "Reset",

  headsUpBanner:
    "Tournament in heads-up — final level runs without limit",

  confirmReset: "Reset the tournament timer to the first segment?",
  confirmReplaceStructure:
    "Replace the entire tournament structure with the generated one?",
  confirmFactoryReset:
    "Restore factory default structure and generator settings?",

  hotkeys: "Space — pause · ← → — previous / next segment · F — fullscreen",
  hotkeysShort: "Space · ← → · F",
  mobileTouchHint: "Tap buttons below to change level",
  prevLevel: "Previous",
  nextLevel: "Next",

  backToGame: "← Back to game",
  timerIdle: "Timer idle",
  timerRunning: "Timer: {{time}} · segment {{index}}",

  batchGenerator: "Batch generator",
  batchGeneratorDesc:
    "Set level time, starting blinds, and round count. Breaks are inserted every N blind levels.",

  levelMin: "Level (min)",
  firstSb: "First SB",
  firstBb: "First BB",
  levels: "Levels",
  breakEvery: "Break every (levels)",
  breakMin: "Break (min)",
  generateReplace: "Generate & replace structure",
  resetFactory: "Reset to factory defaults",

  tournamentStructure: "Tournament structure",
  addLevel: "+ Level",
  addBreak: "+ Break",
  structureEditHint:
    "Edits apply to the current segment immediately (duration and blinds).",

  colNumber: "#",
  colType: "Type",
  colMin: "Min",
  colSb: "SB",
  colBbLabel: "BB / Label",
  colActions: "Actions",
  typeLevel: "Level",
  typeBreak: "Break",
  live: "live",
  moveUp: "Move up",
  moveDown: "Move down",
  remove: "Remove",
} as const;

export type TranslationKey = keyof typeof en;
