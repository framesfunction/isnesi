"use client";

export type ImpactBar = { label: string; pct: number; color: "brand" | "leaf" | "coral" };

export type ImpactConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  chartTitle?: string | null;
  chartNote?: string | null;
  bars: ImpactBar[];
  disclaimer?: string | null;
};

const COLOR_CLASS: Record<ImpactBar["color"], string> = {
  brand: "bg-[#1B3FA0]",
  leaf: "bg-[#2E9E4F]",
  coral: "bg-[#F47768]",
};
const DOT_CLASS: Record<ImpactBar["color"], string> = {
  brand: "",
  leaf: "dot.g",
  coral: "dot.c",
};

/** Impact / use-of-donations section with an illustrative bar breakdown. */
export function Impact({ config }: { config: ImpactConfig }) {
  const bars = config.bars ?? [];
  return (
    <section className="impact-use">
      <div className="wrap use-grid">
        <div>
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
          {config.ctaLabel ? (
            <a href={config.ctaHref ?? "#donate"} className="btn yellow">
              {config.ctaLabel}
            </a>
          ) : null}
        </div>
        <div className="chart-card">
          {config.chartTitle ? <h3>{config.chartTitle}</h3> : null}
          {config.chartNote ? <p>{config.chartNote}</p> : null}
          <div role="img" aria-label="Illustrative donation breakdown">
            {bars.map((bar, index) => {
              const width = Math.max(0, Math.min(100, bar.pct));
              return (
                <div key={index} className="bar">
                  <span style={{ width: `${width}%` }} className={COLOR_CLASS[bar.color]} />
                </div>
              );
            })}
          </div>
          <div className="legend">
            {bars.map((bar, index) => (
              <div key={index}>
                <span className="key">
                  <i className={`dot ${DOT_CLASS[bar.color]}`} aria-hidden="true" />
                  {bar.label}
                </span>
                <strong>{bar.pct}%</strong>
              </div>
            ))}
          </div>
          {config.disclaimer ? <small>{config.disclaimer}</small> : null}
        </div>
      </div>
    </section>
  );
}
