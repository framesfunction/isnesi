"use client";
import Image from "next/image";

export type PartnerItem = {
  name: string;
  /** Media id stored by the CMS (resolved to `logoUrl` at render time). */
  logo?: string | null;
  /** Public URL injected by the homepage media enrichment. */
  logoUrl?: string | null;
  altText?: string | null;
};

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
          {items.map((item, index) => {
            const logoSrc = item.logoUrl ?? item.logo ?? null;
            return (
              <div key={index} className="partner">
                {logoSrc ? (
                  <Image src={logoSrc} alt={item.altText ?? `${item.name} logo`} width={200} height={64} loading="lazy" decoding="async" style={{ maxHeight: "40px", width: "auto" }} />
                ) : (
                  item.name
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
