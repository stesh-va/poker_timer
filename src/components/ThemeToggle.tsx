import { useTheme } from "../context/ThemeContext";
import { useI18n } from "../i18n/I18nContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();

  return (
    <button
      type="button"
      className="btn btn-ghost btn-icon-text"
      onClick={toggleTheme}
      title={theme === "dark" ? t("themeLight") : t("themeDark")}
      aria-label={theme === "dark" ? t("themeLight") : t("themeDark")}
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}
