import { useI18n, type Locale } from "../i18n/I18nContext";

export function LanguageSelect({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <label className={`lang-select${compact ? " lang-select--compact" : ""}`}>
      {!compact && <span className="lang-select__label">{t("language")}</span>}
      <select
        className="lang-select__control"
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        aria-label={t("language")}
      >
        <option value="ru">{t("langRu")}</option>
        <option value="en">{t("langEn")}</option>
      </select>
    </label>
  );
}
