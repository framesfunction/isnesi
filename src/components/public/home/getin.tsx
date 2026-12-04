"use client";

import { useState } from "react";

import { EnquiryForm } from "@/components/public/enquiry-form";
import type { EnquiryTypeInput } from "@/lib/validation/enquiry";

export type GetInvolvedConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  referralNote?: string | null;
  tabs: string[];
  submitLabel?: string | null;
};

/**
 * The tab labels are editorial copy, so they are matched loosely to the CRM's
 * enquiry taxonomy. Anything unrecognised is recorded as a general enquiry
 * rather than silently discarded.
 */
const TAB_TYPES: Array<{ pattern: RegExp; type: EnquiryTypeInput }> = [
  { pattern: /volunteer/i, type: "volunteer" },
  { pattern: /partner|organis/i, type: "partnership" },
  { pattern: /media|press/i, type: "media" },
  { pattern: /refer|child|family/i, type: "contact" },
];

function enquiryTypeForTab(tab: string): EnquiryTypeInput {
  return TAB_TYPES.find(({ pattern }) => pattern.test(tab))?.type ?? "other";
}

/**
 * Get Involved section (id="involved" in the reference).
 *
 * Submissions go through the same server action and CRM intake as the contact
 * page. The tab strip only chooses the enquiry type — it never changes where
 * the data is sent.
 */
export function GetInvolved({ config }: { config: GetInvolvedConfig }) {
  const configuredTabs = Array.isArray(config.tabs)
    ? config.tabs.filter(
        (tab): tab is string => typeof tab === "string" && tab.trim().length > 0,
      )
    : [];
  const tabs =
    configuredTabs.length > 0
      ? configuredTabs
      : ["Volunteer", "Partner", "Refer a child"];
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const enquiryType = enquiryTypeForTab(activeTab);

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
          <div className="tabs" role="group" aria-label="Choose enquiry type">
            {tabs.map((tab, index) => (
              <button
                key={`${tab}-${index}`}
                type="button"
                aria-pressed={activeTab === tab}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          {/* Remount on tab change so the fixed enquiry type resets cleanly. */}
          <EnquiryForm
            key={enquiryType}
            kind={enquiryType}
            bare
            hideHeading
            submitLabel={config.submitLabel ?? "Send enquiry"}
          />
        </div>
      </div>
    </section>
  );
}
