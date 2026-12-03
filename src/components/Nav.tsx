import { useEffect, useState } from "react";
import { LANGS } from "../lib/i18n";
import { useSettings } from "../lib/settings";

type NavProps = {
  onDemo: () => void;
};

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

export default function Nav({ onDemo }: NavProps) {
  const { dict, lang, setLang, theme, toggleTheme } = useSettings();
  const [scrolled, setScrolled] = useState(false);

  const links = [
    { href: "#muammo", label: dict.nav.why },
    { href: "#qanday", label: dict.nav.how },
    { href: "#bozor", label: dict.nav.market },
    { href: "#fermalar", label: dict.nav.farms },
  ];

  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      const max = root.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      root.style.setProperty("--scroll", progress.toFixed(4));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
      root.style.removeProperty("--scroll");
    };
  }, []);

  const themeLabel = theme === "dark" ? dict.a11y.themeToLight : dict.a11y.themeToDark;

  return (
    <>
      <div className="page-progress" aria-hidden="true">
        <span />
      </div>

      <header className={`nav${scrolled ? " is-scrolled" : ""}`}>
        <a className="brand" href="#top" aria-label={dict.a11y.home}>
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path
                d="M12 3c4.6 2.3 6.7 5.9 6.7 9.4 0 4-3.1 7.4-6.7 8.6-3.6-1.2-6.7-4.6-6.7-8.6C5.3 8.9 7.4 5.3 12 3Z"
                fill="currentColor"
                opacity="0.18"
              />
              <path
                d="M12 3c4.6 2.3 6.7 5.9 6.7 9.4 0 4-3.1 7.4-6.7 8.6-3.6-1.2-6.7-4.6-6.7-8.6C5.3 8.9 7.4 5.3 12 3Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <path d="M12 6v12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              <path
                d="M12 11.5 15.6 9M12 15l-3.5-2.4"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>
          </span>
          <span className="brand-word">HARVEST</span>
        </a>

        <nav className="nav-links" aria-label={dict.a11y.nav}>
          {links.map((link) => (
            <a key={link.href} className="nav-link" href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <div className="lang-switch" role="group" aria-label={dict.a11y.lang}>
            {LANGS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="lang-btn"
                aria-pressed={lang === item.id}
                title={item.name}
                onClick={() => setLang(item.id)}
              >
                {item.label}
              </button>
            ))}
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

          <button
            type="button"
            className="btn btn-primary btn-sm nav-cta"
            onClick={onDemo}
          >
            {dict.nav.cta}
            <span className="btn-arrow" aria-hidden="true">
              ↗
            </span>
          </button>
        </div>
      </header>
    </>
  );
}
