import { useEffect, useState } from "react";
import Controls from "./Controls";
import DemoLink from "./DemoLink";
import { useSettings } from "../lib/settings";

export default function Nav() {
  const { dict } = useSettings();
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
          <Controls />

          <DemoLink className="btn btn-primary btn-sm nav-cta">
            {dict.nav.cta}
            <span className="btn-arrow" aria-hidden="true">
              ↗
            </span>
          </DemoLink>
        </div>
      </header>
    </>
  );
}
