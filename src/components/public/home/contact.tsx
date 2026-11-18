"use client";

export type ContactConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  emailLabel?: string | null;
  emailValue?: string | null;
  emailHref?: string | null;
  locationLabel?: string | null;
  locationValue?: string | null;
  phoneLabel?: string | null;
  phoneValue?: string | null;
  phoneHref?: string | null;
  socialLabel?: string | null;
  socials: Array<{ platform: string; url: string }>;
};

/** Contact section (id="contact" in the reference). */
export function Contact({ config }: { config: ContactConfig }) {
  const socials = config.socials ?? [];
  return (
    <section className="contact" id="contact">
      <div className="wrap contact-grid">
        <div>
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
          {config.emailHref ? (
            <a href={config.emailHref} className="btn">
              {config.emailLabel ? `${config.emailLabel} →` : "Email our team →"}
            </a>
          ) : null}
        </div>
        <div className="contact-info">
          {config.emailLabel ? (
            <p>
              <strong>{config.emailLabel}</strong><br />
              {config.emailHref ? (
                <a href={config.emailHref}>{config.emailValue}</a>
              ) : (
                config.emailValue
              )}
            </p>
          ) : null}
          {config.locationLabel ? (
            <p>
              <strong>{config.locationLabel}</strong><br />
              {config.locationValue}
            </p>
          ) : null}
          {config.phoneLabel ? (
            <p>
              <strong>{config.phoneLabel}</strong><br />
              {config.phoneHref ? (
                <a href={config.phoneHref}>{config.phoneValue}</a>
              ) : (
                config.phoneValue
              )}
            </p>
          ) : null}
          {config.socialLabel ? (
            <p>
              <strong>{config.socialLabel}</strong><br />
              {socials.map((social, index) => (
                <span key={index}>
                  <a href={social.url}>{social.platform}</a>{index < socials.length - 1 ? " · " : ""}
                </span>
              ))}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
