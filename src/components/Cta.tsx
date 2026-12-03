import { revealDelay } from "../lib/hooks";
import { useSettings } from "../lib/settings";
import { EMAIL } from "../lib/links";
import DemoLink from "./DemoLink";

export default function Cta() {
  const { dict } = useSettings();
  const cta = dict.cta;

  return (
    <section className="section cta" id="erta-kirish">
      <div className="container">
        <div className="cta-inner">
          <p className="eyebrow" data-reveal>
            {cta.eyebrow}
          </p>
          <h2 className="cta-title" data-reveal style={revealDelay(60)}>
            {cta.titlePre} <em>{cta.titleEm}</em>
          </h2>
          <p className="cta-sub" data-reveal style={revealDelay(130)}>
            {cta.sub}
          </p>
          <div className="cta-actions" data-reveal style={revealDelay(200)}>
            <DemoLink className="btn btn-primary">
              {cta.primary}
              <span className="btn-arrow" aria-hidden="true">
                ↗
              </span>
            </DemoLink>
            <a className="btn btn-ghost" href={`mailto:${EMAIL}?subject=Harvest`}>
              {EMAIL}
            </a>
          </div>
          <p className="cta-note" data-reveal style={revealDelay(260)}>
            {cta.note}
          </p>
        </div>
      </div>
    </section>
  );
}
