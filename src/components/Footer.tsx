import { useSettings } from "../lib/settings";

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
            <a href="mailto:hello@harvest.uz">{footer.contact}</a>
            <a href="mailto:hello@harvest.uz?subject=Harvest%20hamkorlik">{footer.partner}</a>
          </nav>

          <div className="footer-col">
            <h4>{footer.contactTitle}</h4>
            <a href="mailto:hello@harvest.uz">hello@harvest.uz</a>
            <span>+998 71 200 00 00</span>
            <span>{footer.address}</span>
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
