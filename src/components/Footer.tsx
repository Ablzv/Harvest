import { useSettings } from "../lib/settings";
import {
  EMAIL,
  GITHUB_URL,
  PHONE_DISPLAY,
  PHONE_HREF,
  PORTFOLIO_URL,
  TELEGRAM_URL,
  demoHref,
  isDemoExternal,
} from "../lib/links";

export default function Footer() {
  const { dict } = useSettings();
  const footer = dict.footer;

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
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
                </svg>
              </span>
              <span className="brand-word">HARVEST</span>
            </a>
            <p>{footer.desc}</p>
          </div>

          <nav className="footer-col" aria-label={dict.a11y.footerPlatform}>
            <h4>{footer.platform}</h4>
            <a href="#qanday">{footer.how}</a>
            <a href="#bozor">{footer.market}</a>
            <a href="#fermalar">{footer.map}</a>
            <a href="#erta-kirish">{footer.early}</a>
          </nav>

          <nav className="footer-col" aria-label={dict.a11y.footerCompany}>
            <h4>{footer.company}</h4>
            <a href="#muammo">{footer.why}</a>
            <a href={`mailto:${EMAIL}`}>{footer.contact}</a>
            <a href={`mailto:${EMAIL}?subject=Harvest%20hamkorlik`}>{footer.partner}</a>
            <a
              href={demoHref}
              {...(isDemoExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {footer.demo}
            </a>
            <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">
              {footer.portfolio}
            </a>
          </nav>

          <div className="footer-col">
            <h4>{footer.contactTitle}</h4>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              Telegram · @ablazov1
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              GitHub · Ablzv
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{footer.rights}</span>
          <span>{footer.status}</span>
        </div>
      </div>
    </footer>
  );
}
