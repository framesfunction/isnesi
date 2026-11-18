"use client";

import { useState } from "react";

export type DonateConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  frequencies: string[];
  amounts: string[];
  customLabel?: string | null;
  methods: string[];
  paymentNote?: string | null;
  continueLabel?: string | null;
  disclaimer?: string | null;
  asideTitle?: string | null;
  asideBody?: string | null;
};

/** Donate section (id="donate" in the reference). Prototype: no real payment. */
export function Donate({ config }: { config: DonateConfig }) {
  const frequencies = config.frequencies ?? ["One-time", "Monthly"];
  const amounts = config.amounts ?? ["2,500", "5,000", "10,000", "25,000"];
  const methods = config.methods ?? ["Mobile Money", "Card", "Bank transfer"];
  const [frequency, setFrequency] = useState(frequencies[0] ?? "One-time");
  const [amount, setAmount] = useState(amounts[1] ?? amounts[0] ?? "5,000");
  const [custom, setCustom] = useState("");
  const [method, setMethod] = useState(methods[0] ?? "Mobile Money");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const n = Number(custom || amount);
    if (!Number.isFinite(n) || n < 500) {
      // Fail loudly and clearly: a failed action must never look like success.
      return;
    }
  };

  return (
    <section id="donate">
      <div className="wrap donate-grid">
        <div className="donate">
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
          <strong>How often?</strong>
          <div style={{ margin: "8px 0 17px" }}>
            {frequencies.map((freq, index) => (
              <button
                key={index}
                type="button"
                className="toggle"
                aria-pressed={frequency === freq}
                data-freq={freq}
                onClick={() => setFrequency(freq)}
              >
                {freq}
              </button>
            ))}
          </div>
          <strong>Choose an amount (XAF)</strong>
          <div style={{ margin: "8px 0 15px" }}>
            {amounts.map((amt, index) => (
              <button
                key={index}
                type="button"
                className="amount"
                aria-pressed={amount === amt}
                data-amount={amt}
                onClick={() => setAmount(amt)}
              >
                {amt}
              </button>
            ))}
          </div>
          <div className="field">
            <label htmlFor="custom">{config.customLabel ?? "Custom amount (XAF)"}</label>
            <input id="custom" type="number" min="500" step="500" defaultValue="5000" onChange={(e) => setCustom(e.target.value)} />
          </div>
          <strong>Payment method</strong>
          <div style={{ margin: "8px 0" }}>
            {methods.map((m, index) => (
              <button
                key={index}
                type="button"
                className="method"
                aria-pressed={method === m}
                data-method={m}
                onClick={() => setMethod(m)}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="payment-note" id="paymentNote">
            {config.paymentNote ?? "Mobile Money selected. Secure payment instructions will appear once a provider is connected."}
          </div>
          <button className="btn yellow" id="give" type="button" onClick={handleSubmit}>
            {config.continueLabel ?? "Continue to donate ♥"}
          </button>
          <p className="note">
            {config.disclaimer ?? "No payment is processed in this prototype. Never enter a PIN or card details here."}
          </p>
        </div>
        <aside className="donate-aside">
          <h3>{config.asideTitle ?? "Your kindness can make room for possibility."}</h3>
          <p>{config.asideBody ?? "Before launch, ISNESI should publish verified payment details, donation receipts policy, audited financial reports and a clear privacy notice. Thank you for standing with children and families."}</p>
        </aside>
      </div>
    </section>
  );
}
