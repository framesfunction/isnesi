"use client";

export type KidsConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
};

/** Kids' Corner section. */
export function Kids({ config }: { config: KidsConfig }) {
  return (
    <section className="kids">
      <div className="wrap kids-grid">
        <div>
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
          {config.ctaLabel ? (
            <a href={config.ctaHref ?? "#contact"} className="btn coral">
              {config.ctaLabel}
            </a>
          ) : null}
        </div>
        <div className="kids-art">
          <svg viewBox="0 0 380 250" role="img" aria-label="Playful illustration of diverse children learning and playing together">
            <circle cx={190} cy={115} r={95} fill="#FFF1C8" />
            <path d="M85 185q-5-54 30-57t38 57" fill="#1B3FA0" />
            <circle cx={115} cy={98} r={27} fill="#9B5B3C" />
            <path d="M93 94q0-35 25-34 28 0 28 31" fill="#172443" />
            <path d="M222 190q-3-59 35-59t38 59" fill="#2E9E4F" />
            <circle cx={257} cy={102} r={27} fill="#C88758" />
            <path d="M230 94q4-37 31-34 25 3 25 34" fill="#34241E" />
            <path d="M145 180q0-47 42-47t43 47" fill="#F47768" />
            <circle cx={187} cy={105} r={26} fill="#7C4935" />
            <path d="M161 98q7-33 30-29 25 2 24 31" fill="#201B1A" />
            <circle cx={190} cy={29} r={8} fill="#FFC83D" />
            <path d="M44 53l10 16 18 3-14 13 3 18-17-9-16 9 3-18-14-13 18-3z" fill="#F47768" />
            <path d="M320 35l7 12 14 2-10 10 2 14-13-7-12 7 2-14-10-10 14-2z" fill="#2E9E4F" />
          </svg>
          <span className="kids-label">Learn • Play • Belong</span>
        </div>
      </div>
    </section>
  );
}
