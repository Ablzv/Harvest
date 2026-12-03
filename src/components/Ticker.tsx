import { useSettings } from "../lib/settings";

export default function Ticker() {
  const { dict } = useSettings();
  const row = [...dict.ticker, ...dict.ticker];

  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track" key={dict.meta.title}>
        {row.map((item, index) => (
          <span className="ticker-item" key={`${item}-${index}`}>
            {item}
            <span className="ticker-sep" />
          </span>
        ))}
      </div>
    </div>
  );
}
