"use client";

export type Stat = { value: number; label: string };

export type StatsConfig = {
  title?: string | null;
  description?: string | null;
  items: Stat[];
  footnote?: string | null;
};

/** Stats section (id="impact" in the reference). */
export function Stats({ config }: { config: StatsConfig }) {
  const items = config.items ?? [];
  return (
    <section id="impact" className="stats">
      <div className="wrap">
        <div className="stats-grid">
          {items.map((item, index) => (
            <div key={index} className="stat">
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
        {config.footnote ? (
          <p className="smallnote">{config.footnote}</p>
        ) : null}
      </div>
    </section>
  );
}
