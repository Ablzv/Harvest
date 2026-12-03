import { useEffect, useRef } from "react";
import { revealDelay } from "../lib/hooks";
import { useSettings } from "../lib/settings";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export default function HowItWorks() {
  const { dict } = useSettings();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const viewport = window.innerHeight;
      const progress = clamp01((viewport - rect.top) / (viewport + rect.height * 0.5));
      section.style.setProperty("--rail", progress.toFixed(4));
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
      section.style.removeProperty("--rail");
    };
  }, []);

  return (
    <section className="section steps" id="qanday" ref={sectionRef}>
      <div className="container section-head">
        <p className="eyebrow" data-reveal>
          <span className="eyebrow-num">02</span> {dict.steps.eyebrow}
        </p>
        <h2 className="h2" data-reveal style={revealDelay(60)}>
          {dict.steps.titlePre} <em>{dict.steps.titleEm}</em>
          {dict.steps.titlePost}
        </h2>
      </div>

      <div className="container">
        <ol className="steps-grid">
          {dict.steps.items.map((step, index) => (
            <li className="step" key={step.num} data-reveal style={revealDelay(index * 110)}>
              <span className="step-num">{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <span className="step-meta">{step.meta}</span>
            </li>
          ))}
        </ol>

        <div className="steps-rail" aria-hidden="true">
          <span />
        </div>
      </div>
    </section>
  );
}
