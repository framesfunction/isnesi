"use client";
import Image from "next/image";

export type PartnerItem = { name: string; logo?: string | null; altText?: string | null };

export type PartnersConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: PartnerItem[];
};

/** Partners section. */
export function Partners({ config }: { config: PartnersConfig }) {
  const items = config.items ?? [];
  return (
    <section className="partners">
      <div className="wrap">
        <div className="section-head" style={{ marginBottom: "22px" }}>
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
        </div>
        <div className="partner-row">
          {items.map((item, index) => (
            <div key={index} className="partner">
              {item.logo ? (
                <Image src={item.logo} alt={item.altText ?? `${item.name} logo`} width={200} height={64} loading="lazy" decoding="async" style={{ maxHeight: "40px", width: "auto" }} />
              ) : (
                item.name
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
