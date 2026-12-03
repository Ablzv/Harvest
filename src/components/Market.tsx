import { useEffect, useState } from "react";
import { MARKET_ROWS, SPOTLIGHT, formatNumber } from "../lib/data";
import { prefersReducedMotion, revealDelay } from "../lib/hooks";
import { useSettings } from "../lib/settings";

type MarketProps = {
  onDemo: () => void;
};

export default function Market({ onDemo }: MarketProps) {
  const { dict } = useSettings();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const timer = window.setInterval(() => setTick((value) => value + 1), 2800);
    return () => window.clearInterval(timer);
  }, []);

  const activeIndex = tick % MARKET_ROWS.length;

  const rows = MARKET_ROWS.map((row, index) => {
    const wave = Math.sin(tick * 0.85 + index * 1.6);
    const price = Math.round((row.basePrice * (1 + wave * 0.018)) / 100) * 100;
    const stock = Math.max(
      12,
      Math.round(row.baseStock * (1 + Math.sin(tick * 0.55 + index * 1.2) * 0.05)),
    );
    return {
      ...row,
      price,
      stock,
      direction: price >= row.basePrice ? "is-up" : "is-down",
    };
  });

  const spotlight = rows.find((row) => row.id === SPOTLIGHT) ?? rows[0];
  const spotlightName = dict.market.produce[spotlight.id].name;

  return (
    <section className="section market" id="bozor">
      <div className="container market-head">
        <div>
          <p className="eyebrow" data-reveal>
            <span className="eyebrow-num">03</span> {dict.market.eyebrow}
          </p>
          <h2 className="h2" data-reveal style={revealDelay(60)}>
            {dict.market.titlePre} <em>{dict.market.titleEm}</em>
            {dict.market.titlePost}
          </h2>
        </div>
        <p className="market-live" data-reveal style={revealDelay(120)}>
          <span className="live-dot" /> {dict.market.live} · {tick + 1}
          {dict.market.update}
        </p>
      </div>

      <div className="container market-grid">
        <article className="spot" data-reveal>
          <div className="spot-media">
            <img src="/img/tomato.jpg" alt={spotlightName} loading="lazy" />
            <span className="chip spot-chip">{dict.market.chip}</span>
          </div>
          <div className="spot-body">
            <h3 className="spot-name">
              {spotlightName} · {spotlight.farm}
            </h3>
            <p className="spot-price">
              {formatNumber(spotlight.price)} <small>{dict.market.perKg}</small>
            </p>
            <p className="spot-meta">
              {dict.market.today} {formatNumber(spotlight.stock)}{" "}
              {dict.market.kgAvailable} · {spotlight.distance} km ·{" "}
              {dict.market.deadline}
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={onDemo}>
              {dict.market.order}
              <span className="btn-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          </div>
        </article>

        <div className="market-panel" data-reveal style={revealDelay(90)}>
          <table className="market-table">
            <thead>
              <tr>
                <th>{dict.market.headers.product}</th>
                <th>{dict.market.headers.farm}</th>
                <th className="hide-sm">{dict.market.headers.distance}</th>
                <th className="num">{dict.market.headers.price}</th>
                <th className="num hide-sm">{dict.market.headers.stock}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id} className={index === activeIndex ? "is-active" : undefined}>
                  <td>
                    <span className="row-name">{dict.market.produce[row.id].name}</span>
                    <span className="row-unit">{dict.market.produce[row.id].unit}</span>
                  </td>
                  <td className="row-farm">{row.farm}</td>
                  <td className="hide-sm row-muted">
                    {row.distance} {dict.map.km}
                  </td>
                  <td className="num">
                    <span className={`price ${row.direction}`}>{formatNumber(row.price)}</span>
                  </td>
                  <td className="num row-muted hide-sm">
                    {formatNumber(row.stock)} {dict.market.kgShort}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="market-note">{dict.market.note}</p>
        </div>
      </div>
    </section>
  );
}
