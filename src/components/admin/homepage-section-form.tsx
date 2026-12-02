"use client";

import { useState } from "react";

import { ActionForm } from "@/components/admin/action-form";
import { saveSectionAction } from "@/features/pages/actions";
import { MediaPicker } from "@/components/admin/media-picker";

type SectionEditFormProps = {
  pageId: string;
  section: {
    id: string;
    sectionKey: string;
    sectionType: string;
    sortOrder: number;
    isEnabled: boolean;
    config: Record<string, unknown>;
  };
  initialConfig: Record<string, unknown>;
};

export function SectionEditForm({
  pageId,
  section,
  initialConfig,
}: SectionEditFormProps) {
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [selectedMediaId, setSelectedMediaId] = useState(cfg("mediaId", initialConfig));

  return (
    <div className="space-y-6">
      <ActionForm
        action={saveSectionAction}
        submitLabel="Save section"
        successMessage="Section saved."
      >
        <input type="hidden" name="kind" value={section.sectionType} />
        <input type="hidden" name="pageId" value={pageId} />
        <input type="hidden" name="sectionId" value={section.id} />
        <input
          type="hidden"
          name="sectionKey"
          defaultValue={section.sectionKey}
        />
        <input
          type="number"
          name="sortOrder"
          defaultValue={section.sortOrder}
        />
        <input
          type="checkbox"
          name="isEnabled"
          defaultChecked={section.isEnabled}
          value="on"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
          <div className="lg:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
              Section key
            </label>
            <input
              type="text"
              name="sectionKey"
              defaultValue={section.sectionKey}
              className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
              Sort order
            </label>
            <input
              type="number"
              name="sortOrder"
              defaultValue={String(section.sortOrder)}
              className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
            />
          </div>
          <div className="lg:col-span-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isEnabled"
                defaultChecked={section.isEnabled}
                className="size-5 rounded border border-line"
              />
              <span className="text-sm font-semibold text-ink">Enabled</span>
            </label>
          </div>
        </div>

        {/* Kind-specific fields */}
        <div className="mt-6 space-y-6">
          {section.sectionType === "hero" && (
            <HeroFields
              config={initialConfig}
              openMediaPicker={() => {
                setMediaPickerOpen(true);
              }}
              selectedMediaId={selectedMediaId}
            />
          )}
          {section.sectionType === "stats" && <StatsFields config={initialConfig} />}
          {section.sectionType === "about" && <AboutFields config={initialConfig} />}
          {section.sectionType === "programs" && <ProgramsFields config={initialConfig} />}
          {section.sectionType === "impact" && <ImpactFields config={initialConfig} />}
          {section.sectionType === "kids" && <KidsFields config={initialConfig} />}
          {section.sectionType === "stories" && <StoriesFields config={initialConfig} />}
          {section.sectionType === "news" && <NewsFields config={initialConfig} />}
          {section.sectionType === "getin" && <GetInFields config={initialConfig} />}
          {section.sectionType === "donate" && <DonateFields config={initialConfig} />}
          {section.sectionType === "partners" && <PartnersFields config={initialConfig} />}
          {section.sectionType === "newsletter" && <NewsletterFields config={initialConfig} />}
          {section.sectionType === "contact" && <ContactFields config={initialConfig} />}
          {section.sectionType === "text" && <TextFields config={initialConfig} />}
          {section.sectionType === "blocks" && <BlocksFields config={initialConfig} />}
        </div>

        <div className="mt-8 flex gap-3">
          <button
            className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white shadow-[0_4px_0_#10296e] hover:shadow-[0_6px_0_#10296e] hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Save section
          </button>
        </div>
      </ActionForm>

      {mediaPickerOpen && (
        <MediaPicker
          open={mediaPickerOpen}
          onClose={() => setMediaPickerOpen(false)}
          onSelect={(asset) => {
            if (!asset.publicUrl) return;
            setSelectedMediaId(asset.id);
            setMediaPickerOpen(false);
          }}
        />
      )}
    </div>
  );
}

/* --------------------------------- kind-specific fields -------------------------------- */

type FieldProps = {
  config: Record<string, unknown>;
  openMediaPicker?: () => void;
  selectedMediaId?: string;
  setSelectedMediaId?: (id: string) => void;
};

function cfg(key: string, config: Record<string, unknown>): string {
  const v = config[key];
  return typeof v === "string" ? v : "";
}

function cfgJson(key: string, config: Record<string, unknown>): string {
  const v = config[key];
  return typeof v === "string" ? v : "[]";
}

function HeroFields({ config, openMediaPicker, selectedMediaId }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Title <span className="text-coral-strong">*</span>
        </label>
        <input
          type="text"
          name="title"
          defaultValue={cfg("title", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          required
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Description
        </label>
        <input
          type="text"
          name="description"
          defaultValue={cfg("description", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Lead
        </label>
        <textarea
          name="lead"
          defaultValue={cfg("lead", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="flex items-center gap-2">
          <button
            type="button"
            onClick={openMediaPicker}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:border-brand transition-colors"
          >
            Choose hero image
          </button>
          {selectedMediaId && (
            <span className="text-xs font-bold text-ink-muted">
              {cfg("altText", config) ?? selectedMediaId}
            </span>
          )}
        </label>
        <input
          type="hidden"
          name="mediaId"
          value={selectedMediaId ?? cfg("mediaId", config)}
        />
        <input type="hidden" name="altText" defaultValue={cfg("altText", config)} />
      </div>
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          CTA actions (up to 2)
        </label>
        <textarea
          name="actions"
          defaultValue={cfgJson("actions", config)}
          rows={4}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
        <p className="text-xs text-ink-muted">{`[{ "label": "Explore our work ✦", "href": "#work", "emphasis": "primary" }]`}</p>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Sticker one
        </label>
        <input
          type="text"
          name="stickerOne"
          defaultValue={cfg("stickerOne", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Sticker two
        </label>
        <input
          type="text"
          name="stickerTwo"
          defaultValue={cfg("stickerTwo", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Tagline
        </label>
        <input
          type="text"
          name="tagline"
          defaultValue={cfg("tagline", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Diversity note
        </label>
        <input
          type="text"
          name="diversityNote"
          defaultValue={cfg("diversityNote", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function StatsFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Stats items (JSON array)
        </label>
        <textarea
          name="items"
          defaultValue={cfgJson("items", config)}
          rows={4}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
        <p className="text-xs text-ink-muted">{`[{ "value": 250, "label": "Children reached*" }]`}</p>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Footnote
        </label>
        <input
          type="text"
          name="footnote"
          defaultValue={cfg("footnote", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function AboutFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Vision title
        </label>
        <input
          type="text"
          name="visionTitle"
          defaultValue={cfg("visionTitle", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Vision body
        </label>
        <textarea
          name="visionBody"
          defaultValue={cfg("visionBody", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Mission title
        </label>
        <input
          type="text"
          name="missionTitle"
          defaultValue={cfg("missionTitle", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Mission body
        </label>
        <textarea
          name="missionBody"
          defaultValue={cfg("missionBody", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function ProgramsFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Items (JSON array)
        </label>
        <textarea
          name="items"
          defaultValue={cfgJson("items", config)}
          rows={4}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
        <p className="text-xs text-ink-muted">{`[{ "icon": "📚", "title": "Inclusive Education", "body": "..." }]`}</p>
      </div>
    </div>
  );
}

function ImpactFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          CTA label
        </label>
        <input
          type="text"
          name="ctaLabel"
          defaultValue={cfg("ctaLabel", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          CTA href
        </label>
        <input
          type="text"
          name="ctaHref"
          defaultValue={cfg("ctaHref", config) ?? "#donate"}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Bars (JSON array)
        </label>
        <textarea
          name="bars"
          defaultValue={cfgJson("bars", config)}
          rows={4}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
        <p className="text-xs text-ink-muted">{`[{ "label": "Programmes & direct support", "pct": 65, "color": "brand" }]`}</p>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Disclaimer
        </label>
        <input
          type="text"
          name="disclaimer"
          defaultValue={cfg("disclaimer", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function KidsFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          CTA label
        </label>
        <input
          type="text"
          name="ctaLabel"
          defaultValue={cfg("ctaLabel", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          CTA href
        </label>
        <input
          type="text"
          name="ctaHref"
          defaultValue={cfg("ctaHref", config) ?? "#contact"}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function StoriesFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Items (JSON array)
        </label>
        <textarea
          name="items"
          defaultValue={cfgJson("items", config)}
          rows={4}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
        <p className="text-xs text-ink-muted">{`[{ "pill": "In the classroom", "title": "...", "body": "...", "linkLabel": "Read the story →", "linkHref": "#contact" }]`}</p>
      </div>
    </div>
  );
}

function NewsFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          CTA label
        </label>
        <input
          type="text"
          name="ctaLabel"
          defaultValue={cfg("ctaLabel", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          CTA href
        </label>
        <input
          type="text"
          name="ctaHref"
          defaultValue={cfg("ctaHref", config) ?? "#contact"}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function GetInFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Referral note
        </label>
        <textarea
          name="referralNote"
          defaultValue={cfg("referralNote", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Tabs (JSON array)
        </label>
        <textarea
          name="tabs"
          defaultValue={cfgJson("tabs", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Submit label
        </label>
        <input
          type="text"
          name="submitLabel"
          defaultValue={cfg("submitLabel", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Disclaimer
        </label>
        <textarea
          name="disclaimer"
          defaultValue={cfg("disclaimer", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function DonateFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Frequencies (JSON array)
        </label>
        <textarea
          name="frequencies"
          defaultValue={cfgJson("frequencies", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Amounts (JSON array)
        </label>
        <textarea
          name="amounts"
          defaultValue={cfgJson("amounts", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Methods (JSON array)
        </label>
        <textarea
          name="methods"
          defaultValue={cfgJson("methods", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Payment note
        </label>
        <input
          type="text"
          name="paymentNote"
          defaultValue={cfg("paymentNote", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Continue label
        </label>
        <input
          type="text"
          name="continueLabel"
          defaultValue={cfg("continueLabel", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Disclaimer
        </label>
        <textarea
          name="disclaimer"
          defaultValue={cfg("disclaimer", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Aside title
        </label>
        <input
          type="text"
          name="asideTitle"
          defaultValue={cfg("asideTitle", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Aside body
        </label>
        <textarea
          name="asideBody"
          defaultValue={cfg("asideBody", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function PartnersFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Items (JSON array)
        </label>
        <textarea
          name="items"
          defaultValue={cfgJson("items", config)}
          rows={4}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
        <p className="text-xs text-ink-muted">{`[{ "name": "PARTNER LOGO", "logo": null, "altText": null }]`}</p>
      </div>
    </div>
  );
}

function NewsletterFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Input placeholder
        </label>
        <input
          type="text"
          name="inputPlaceholder"
          defaultValue={cfg("inputPlaceholder", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Button label
        </label>
        <input
          type="text"
          name="buttonLabel"
          defaultValue={cfg("buttonLabel", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Consent label
        </label>
        <input
          type="text"
          name="consentLabel"
          defaultValue={cfg("consentLabel", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function ContactFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Intro
        </label>
        <textarea
          name="intro"
          defaultValue={cfg("intro", config)}
          rows={3}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Email label
          </label>
          <input
            type="text"
            name="emailLabel"
            defaultValue={cfg("emailLabel", config)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Email value
          </label>
          <input
            type="text"
            name="emailValue"
            defaultValue={cfg("emailValue", config)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </div>
        <div className="lg:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Email href
          </label>
          <input
            type="text"
            name="emailHref"
            defaultValue={cfg("emailHref", config)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Location label
          </label>
          <input
            type="text"
            name="locationLabel"
            defaultValue={cfg("locationLabel", config)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </div>
        <div className="lg:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Location value
          </label>
          <input
            type="text"
            name="locationValue"
            defaultValue={cfg("locationValue", config)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Phone label
          </label>
          <input
            type="text"
            name="phoneLabel"
            defaultValue={cfg("phoneLabel", config)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </div>
        <div className="lg:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Phone value
          </label>
          <input
            type="text"
            name="phoneValue"
            defaultValue={cfg("phoneValue", config)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </div>
        <div className="lg:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Phone href
          </label>
          <input
            type="text"
            name="phoneHref"
            defaultValue={cfg("phoneHref", config)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Social label
          </label>
          <input
            type="text"
            name="socialLabel"
            defaultValue={cfg("socialLabel", config)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </div>
        <div className="lg:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Socials (JSON array)
          </label>
          <textarea
            name="socials"
            defaultValue={cfgJson("socials", config)}
            rows={4}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
          />
          <p className="text-xs text-ink-muted">{`[{ "platform": "Facebook", "url": "#" }]`}</p>
        </div>
      </div>
    </div>
  );
}

function TextFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Heading (optional)
        </label>
        <input
          type="text"
          name="heading"
          defaultValue={cfg("heading", config)}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Text
        </label>
        <textarea
          name="text"
          defaultValue={cfg("text", config)}
          rows={6}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
        />
      </div>
    </div>
  );
}

function BlocksFields({ config }: FieldProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Content blocks (JSON)
        </label>
        <textarea
          name="body"
          defaultValue={cfgJson("body", config)}
          rows={6}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full font-mono"
        />
        <p className="text-xs text-ink-muted">
          Blocks are heading, paragraph, list, quote, callout and image.
        </p>
      </div>
    </div>
  );
}
