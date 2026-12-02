"use client";

import { NewsletterForm } from "@/components/public/newsletter-form";

export type NewsletterConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  inputPlaceholder?: string | null;
  buttonLabel?: string | null;
  consentLabel?: string | null;
};

/** Newsletter signup section. */
export function Newsletter({ config }: { config: NewsletterConfig }) {
  return (
    <section className="newsletter" id="newsletter">
      <div className="wrap newsletter-grid">
        <div>
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
        </div>
        <NewsletterForm
          inputPlaceholder={config.inputPlaceholder}
          buttonLabel={config.buttonLabel}
          consentLabel={config.consentLabel}
        />
      </div>
    </section>
  );
}
