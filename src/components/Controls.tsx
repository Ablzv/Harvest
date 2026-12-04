import { LANGUAGES } from "../lib/languages";
import { useSettings } from "../lib/settings";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Controls() {
  const { dict, lang, setLang, translating, theme, toggleTheme } = useSettings();
  const themeLabel = theme === "dark" ? dict.a11y.themeToLight : dict.a11y.themeToDark;

  return (
    <>
      <div className={`lang-select${translating ? " is-translating" : ""}`}>
        <select
          className="lang-select-input"
          value={lang}
          aria-label={dict.a11y.lang}
          title={dict.a11y.lang}
          onChange={(event) => setLang(event.target.value)}
        >
          {LANGUAGES.map((item) => (
            <option key={item.code} value={item.code}>
              {item.name}
            </option>
          ))}
        </select>

        {translating ? (
          <span className="lang-select-status" aria-hidden="true">
            …
          </span>
        ) : null}
      </div>

      <button
        type="button"
        className="theme-toggle"
        onClick={toggleTheme}
        aria-label={themeLabel}
        title={themeLabel}
      >
        {theme === "dark" ? <SunIcon /> : <MoonIcon />}
      </button>
    </>
  );
}
