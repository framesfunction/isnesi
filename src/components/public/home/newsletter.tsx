"use client";

export type NewsletterConfig = {
  heading?: string | null;
  intro?: string | null;
};

/** Newsletter signup section. */
export function Newsletter({ config }: { config: NewsletterConfig }) {
  return (
    <section className="newsletter" id="newsletter">
      <div className="wrap newsletter-grid">
        <div>
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
        </div>
        <form id="newsletterForm">
          <label htmlFor="newsEmail" className="skip">
            Email address
          </label>
          <input id="newsEmail" type="email" placeholder="Your email address" required />
          <button type="submit">Sign me up</button>
        </form>
      </div>
    </section>
  );
}
