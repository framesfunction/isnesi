"use client";

export type ProgramItem = { icon: string; title: string; body: string };

export type ProgramsConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: ProgramItem[];
  columns?: "2" | "3";
};

/** Programs section (id="work" in the reference). */
export function Programs({ config }: { config: ProgramsConfig }) {
  const items = config.items ?? [];
  return (
    <section className="programs" id="work">
      <div className="wrap">
        <div className="section-head">
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
        </div>
        <div className={`program-grid`}>
          {items.map((item, index) => {
            const toneClass = index % 3 === 1 ? "bg-[#E4F4E7]" : index % 3 === 2 ? "bg-[#FFF2C9]" : "bg-[#E6EDFF]";
            return (
              <article key={index} className="program">
                <div className={`program-icon ${toneClass}`} aria-hidden="true">
                  {item.icon}
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
