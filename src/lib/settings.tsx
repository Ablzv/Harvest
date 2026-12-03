import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { DICT, type Dict, type Lang, type Theme } from "./i18n";

type SettingsValue = {
  lang: Lang;
  theme: Theme;
  dict: Dict;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

const SettingsContext = createContext<SettingsValue | null>(null);

const LANG_KEY = "harvest:lang";
const THEME_KEY = "harvest:theme";

const readStored = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const store = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* private mode — sozlamalar sessiya ichida qoladi */
  }
};

const initialLang = (): Lang => {
  const stored = readStored(LANG_KEY);
  if (stored === "uz" || stored === "ru" || stored === "en") return stored;
  return "uz";
};

const initialTheme = (): Theme => {
  const stored = readStored(THEME_KEY);
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    const dict = DICT[lang];
    const root = document.documentElement;
    root.lang = lang;
    root.dataset.lang = lang;
    store(LANG_KEY, lang);
    document.title = dict.meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", dict.meta.description);
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    store(THEME_KEY, theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#060907" : "#f3f5ec");
  }, [theme]);

  const toggleTheme = useCallback(
    () => setTheme((current) => (current === "dark" ? "light" : "dark")),
    [],
  );

  const value = useMemo<SettingsValue>(
    () => ({
      lang,
      theme,
      dict: DICT[lang],
      setLang,
      setTheme,
      toggleTheme,
    }),
    [lang, theme, toggleTheme],
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings(): SettingsValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings() SettingsProvider ichida ishlatilishi kerak.");
  }
  return context;
}
