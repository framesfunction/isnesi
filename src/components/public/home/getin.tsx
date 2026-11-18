"use client";

import { useState } from "react";

export type GetInvolvedConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  referralNote?: string | null;
  tabs: string[];
  submitLabel?: string | null;
  disclaimer?: string | null;
};

const TAB_LABELS: Record<string, string> = {
  Volunteer: "How would you like to volunteer?",
  Partner: "Tell us about your organisation and partnership idea.",
  "Refer a child": "Share a safe way for our team to contact the family. Please do not include sensitive medical details.",
};

/** Get Involved section (id="involved" in the reference) with an enquiry form. */
export function GetInvolved({ config }: { config: GetInvolvedConfig }) {
  const tabs = config.tabs ?? ["Volunteer", "Partner", "Refer a child"];
  const [kind, setKind] = useState(tabs[0] ?? "Volunteer");

  const detailsLabel = TAB_LABELS[kind] ?? TAB_LABELS[tabs[0] ?? "Volunteer"] ?? "How would you like to volunteer?";

  return (
    <section className="getin" id="involved">
      <div className="wrap get-grid">
        <div>
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
          {config.referralNote ? <p>{config.referralNote}</p> : null}
        </div>
        <div className="form-card">
          <div className="tabs" role="tablist" aria-label="Choose enquiry type">
            {tabs.map((tab, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={kind === tab}
                data-kind={tab}
                onClick={() => setKind(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <form id="enquiry" noValidate>
            <input type="hidden" id="kind" name="kind" value={kind} />
            <div className="two">
              <div className="field">
                <label htmlFor="name">Your name</label>
                <input id="name" name="name" autoComplete="name" required />
              </div>
              <div className="field">
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" autoComplete="email" required />
              </div>
            </div>
            <div className="field">
              <label htmlFor="phone">Phone number (optional)</label>
              <input id="phone" name="phone" autoComplete="tel" />
            </div>
            <div className="field">
              <label htmlFor="details" id="detailsLabel">
                {detailsLabel}
              </label>
              <textarea id="details" name="details" required />
            </div>
            <button className="btn" type="submit">
              {config.submitLabel ?? "Send enquiry →"}
            </button>
            <p className="note">
              {config.disclaimer ?? "Demo only: information stays in this browser session and is not sent to ISNESI. Connect a secure backend before launch."}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
