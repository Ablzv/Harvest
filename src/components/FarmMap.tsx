import { useState } from "react";
import { FARMS, KITCHEN_POINT } from "../lib/data";
import type { FarmId } from "../lib/data";
import { revealDelay } from "../lib/hooks";
import { useSettings } from "../lib/settings";

type FarmMapProps = {
  onDemo: () => void;
};

export default function FarmMap({ onDemo }: FarmMapProps) {
  const { dict } = useSettings();
  const [selectedId, setSelectedId] = useState<FarmId>(FARMS[0].id);
  const selected = FARMS.find((farm) => farm.id === selectedId) ?? FARMS[0];
  const selectedInfo = dict.map.farms[selected.id];
  const map = dict.map;

  return (
    <section className="section map" id="fermalar">
      <div className="container section-head">
        <p className="eyebrow" data-reveal>
          <span className="eyebrow-num">04</span> {map.eyebrow}
        </p>
        <h2 className="h2" data-reveal style={revealDelay(60)}>
          {map.titlePre} <em>{map.titleEm}</em>
          {map.titlePost}
        </h2>
        <p className="lead" data-reveal style={revealDelay(140)}>
          {map.lead}
        </p>
      </div>

      <div className="container map-layout">
        <div className="map-frame" data-reveal>
          <svg
            className="map-svg"
            viewBox="0 0 800 520"
            role="group"
            aria-label={dict.a11y.map}
          >
            <defs>
              <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="#FFFFFF" strokeOpacity="0.045" />
              </pattern>
              <linearGradient id="mapWater" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#2FBF71" stopOpacity="0.05" />
                <stop offset="0.5" stopColor="#2FBF71" stopOpacity="0.32" />
                <stop offset="1" stopColor="#2FBF71" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            <rect width="800" height="520" rx="18" fill="#070C09" />
            <rect width="800" height="520" rx="18" fill="url(#mapGrid)" />

            <path
              d="M120 150C180 90 300 70 380 110c70 35 90 100 50 150-50 60-180 60-250 20-60-35-90-80-60-130Z"
              fill="#C6F24E"
              fillOpacity="0.035"
              stroke="#C6F24E"
              strokeOpacity="0.12"
            />
            <path
              d="M480 260c60-40 180-30 230 30 50 60 10 140-70 160s-170-20-190-80c-15-45 0-80 30-110Z"
              fill="#2FBF71"
              fillOpacity="0.05"
              stroke="#2FBF71"
              strokeOpacity="0.16"
            />

            <path
              d="M-20 430C120 400 200 460 330 435s190-75 310-35 120 40 190 10"
              fill="none"
              stroke="url(#mapWater)"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M-20 430C120 400 200 460 330 435s190-75 310-35 120 40 190 10"
              fill="none"
              stroke="#8AF0B4"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeLinecap="round"
            />

            <path
              d="M40 120C180 190 260 200 400 250s260 40 380 -20"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.1"
              strokeWidth="1.4"
              strokeDasharray="10 14"
            />
            <path
              d="M170 500C230 400 320 350 430 330s230 -30 340 -110"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.08"
              strokeWidth="1.4"
              strokeDasharray="6 12"
            />

            {FARMS.map((farm) => (
              <line
                key={`link-${farm.id}`}
                className={`map-link${farm.id === selected.id ? " is-selected" : ""}`}
                x1={KITCHEN_POINT.x}
                y1={KITCHEN_POINT.y}
                x2={farm.x}
                y2={farm.y}
              />
            ))}

            {FARMS.map((farm) => {
              const isSelected = farm.id === selected.id;
              return (
                <g
                  key={farm.id}
                  className={`map-pin${isSelected ? " is-selected" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${farm.name}, ${farm.area}, ${farm.distanceKm} ${map.km}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(farm.id)}
                  onMouseEnter={() => setSelectedId(farm.id)}
                  onFocus={() => setSelectedId(farm.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedId(farm.id);
                    }
                  }}
                >
                  <circle className="pin-halo" cx={farm.x} cy={farm.y} r={17} />
                  <circle className="pin-ring" cx={farm.x} cy={farm.y} r={9} />
                  <circle className="pin-core" cx={farm.x} cy={farm.y} r={4.2} />
                  <text className="pin-label" x={farm.x + 16} y={farm.y + 4}>
                    {farm.name}
                  </text>
                </g>
              );
            })}

            <g className="map-hub">
              <circle
                cx={KITCHEN_POINT.x}
                cy={KITCHEN_POINT.y}
                r={16}
                fill="rgba(198,242,78,0.12)"
              />
              <rect
                x={KITCHEN_POINT.x - 6}
                y={KITCHEN_POINT.y - 6}
                width={12}
                height={12}
                rx={2.5}
                transform={`rotate(45 ${KITCHEN_POINT.x} ${KITCHEN_POINT.y})`}
                fill="#C6F24E"
              />
              <text className="hub-label" x={KITCHEN_POINT.x + 20} y={KITCHEN_POINT.y + 4}>
                {map.hubLabel}
              </text>
            </g>
          </svg>

          <div className="map-legend">
            <span>
              <i className="legend-dot legend-dot--farm" /> {map.legend.farm}
            </span>
            <span>
              <i className="legend-dot legend-dot--hub" /> {map.legend.hub}
            </span>
            <span>
              <i className="legend-dot legend-dot--river" /> {map.legend.river}
            </span>
          </div>
        </div>

        <aside className="farm-panel" data-reveal style={revealDelay(100)}>
          <div className="farm-head">
            <span className="chip">{selected.area}</span>
            <span className="farm-rating">★ {selected.rating.toFixed(1)}</span>
          </div>

          <h3 className="farm-name">{selected.name}</h3>
          <p className="farm-meta">
            {selected.distanceKm} {map.km} · {map.toCity} · {map.eta}
          </p>

          <div className="chips">
            {selected.produce.map((id) => (
              <span className="chip chip--soft" key={id}>
                {dict.market.produce[id].name}
              </span>
            ))}
          </div>

          <p className="farm-note">{selectedInfo.note}</p>

          <button type="button" className="btn btn-primary btn-sm farm-btn" onClick={onDemo}>
            {map.order}
            <span className="btn-arrow" aria-hidden="true">
              ↗
            </span>
          </button>

          <p className="farm-foot">
            {map.stockLabel}: {selectedInfo.stock}
          </p>
        </aside>
      </div>
    </section>
  );
}
