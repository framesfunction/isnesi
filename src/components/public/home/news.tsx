"use client";

export type NewsConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
};

/** News section (id="news" in the reference). */
export function News({ config }: { config: NewsConfig }) {
  return (
    <section id="news" style={{ background: "#F0F5FF" }}>
      <div className="wrap">
        <div className="section-head">
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
          {config.ctaLabel ? (
            <a href={config.ctaHref ?? "#contact"} className="btn outline" style={{ marginTop: "15px" }}>
              {config.ctaLabel}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
