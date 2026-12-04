import Link from "next/link";

export type DonateConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  continueLabel?: string | null;
  paymentNote?: string | null;
  asideTitle?: string | null;
  asideBody?: string | null;
};

/**
 * Donate section (id="donate" in the reference).
 *
 * This is a summary and a route into the giving page, not a payment form. The
 * amount, frequency and payment method are chosen on `/donate`, where the real
 * donation flow lives and where the availability of online giving is stated
 * accurately. Keeping a second, non-functional form here would let a visitor
 * believe a gift had been started when nothing was recorded.
 */
export function Donate({ config }: { config: DonateConfig }) {
  return (
    <section id="donate">
      <div className="wrap donate-grid">
        <div className="donate">
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}

          <Link href="/donate" className="btn yellow mt-6">
            {config.continueLabel ?? "Continue to donate"}
          </Link>

          <div className="payment-note">
            {config.paymentNote ??
              "Choose an amount and payment method on the giving page. A payment is only confirmed by a verified provider, never by a redirect."}
          </div>
        </div>

        <aside className="donate-aside">
          <h3>{config.asideTitle ?? "Your kindness can make room for possibility."}</h3>
          <p>
            {config.asideBody ??
              "Every gift is recorded with a public reference and receipted. To give by bank transfer, or to arrange a recurring gift, contact the team."}
          </p>
          <p className="mt-3">
            <Link href="/contact" className="font-bold underline">
              Questions about giving?
            </Link>
          </p>
        </aside>
      </div>
    </section>
  );
}
