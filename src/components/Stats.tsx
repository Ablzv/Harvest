import { useCountUp, revealDelay } from "../lib/hooks";
import { useSettings } from "../lib/settings";

type StatProps = {
  value: number;
  suffix: string;
  label: string;
  delay: number;
};

function Stat({ value, suffix, label, delay }: StatProps) {
  const valueRef = useCountUp(value);

  return (
    <div className="stat" data-reveal style={revealDelay(delay)}>
      <p className="stat-value">
        <span ref={valueRef}>0</span>
        {suffix ? <i>{suffix}</i> : null}
      </p>
      <p className="stat-label">{label}</p>
    </div>
  );
}

export default function Stats() {
  const { dict } = useSettings();

  return (
    <section className="stats" id="natijalar">
      <div className="container">
        <div className="stats-grid">
          {dict.stats.map((item, index) => (
            <Stat
              key={item.label}
              value={item.value}
              suffix={item.suffix}
              label={item.label}
              delay={index * 80}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
