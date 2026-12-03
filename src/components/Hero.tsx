import { useEffect, useRef } from "react";
import { createHeroScene } from "../three/heroScene";
import type { HeroHandle } from "../three/heroScene";
import { revealDelay } from "../lib/hooks";
import { useSettings } from "../lib/settings";

type HeroProps = {
  onDemo: () => void;
};

export default function Hero({ onDemo }: HeroProps) {
  const { dict, lang, theme } = useSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HeroHandle | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const scene = createHeroScene(canvas, {
      getProgress: () => {
        const total = section.offsetHeight - window.innerHeight;
        if (total <= 0) return 0;
        const top = section.getBoundingClientRect().top;
        return Math.min(1, Math.max(0, -top / total));
      },
      getTheme: () => themeRef.current,
    });
    sceneRef.current = scene;

    let frame = 0;

    const update = () => {
      frame = 0;
      const total = section.offsetHeight - window.innerHeight;
      const top = section.getBoundingClientRect().top;
      const progress = total > 0 ? Math.min(1, Math.max(0, -top / total)) : 0;
      section.style.setProperty("--p", progress.toFixed(4));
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
      section.style.removeProperty("--p");
      sceneRef.current = null;
      scene.dispose();
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setTheme(theme);
  }, [theme]);

  return (
    <section className="hero" id="top" ref={sectionRef}>
      <div className="hero-sticky">
        <canvas className="hero-canvas" ref={canvasRef} aria-hidden="true" />
        <div className="hero-veil" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />

        <div className="hero-inner container">
          <p className="hero-eyebrow" data-reveal>
            <span className="live-dot" />
            {dict.hero.eyebrow}
          </p>

          <h1 className="hero-title" key={lang}>
            <span className="hero-line">
              <span>{dict.hero.line1}</span>
            </span>
            <span className="hero-line">
              <span>{dict.hero.line2}</span>
            </span>
            <span className="hero-line hero-line--accent">
              <span>
                <em>{dict.hero.line3}</em>
              </span>
            </span>
          </h1>

          <p className="hero-sub" data-reveal style={revealDelay(120)}>
            {dict.hero.sub}
          </p>

          <div className="hero-actions" data-reveal style={revealDelay(220)}>
            <button type="button" className="btn btn-primary" onClick={onDemo}>
              {dict.hero.primary}
              <span className="btn-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
            <a className="btn btn-ghost" href="#qanday">
              {dict.hero.secondary}
              <span className="btn-arrow" aria-hidden="true">
                ↓
              </span>
            </a>
          </div>

          <p className="hero-hint" data-reveal style={revealDelay(300)}>
            <span className="hint-dot" aria-hidden="true" />
            {dict.hero.hint}
          </p>

          <div className="hero-foot" data-reveal style={revealDelay(360)}>
            <div className="hero-facts">
              {dict.hero.facts.map((fact) => (
                <span key={fact.label}>
                  <b>{fact.value}</b> {fact.label}
                </span>
              ))}
            </div>
            <span className="scroll-cue" aria-hidden="true">
              <span />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
