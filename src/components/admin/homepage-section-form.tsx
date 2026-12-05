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
          {section.sectionType === "about" && (
            <AboutFields
              config={initialConfig}
              openMediaPicker={() => {
                setMediaPickerOpen(true);
              }}
              selectedMediaId={selectedMediaId}
            />
          )}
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
  // Stored configs are JSONB, so structured fields come back as arrays/objects.
  // Show them as editable JSON instead of falling back to "[]" and silently
  // wiping the existing value on the next save.
  if (typeof v === "string") return v;
  if (v === undefined || v === null) return "[]";
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return "[]";
  }
}

function strValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** Read a JSON array field, tolerating legacy string-encoded configs. */
function parseItems(
  config: Record<string, unknown>,
  key: string,
): Record<string, unknown>[] {
  let parsed: unknown = config[key];
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      parsed = [];
    }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (item): item is Record<string, unknown> =>
      item !== null && typeof item === "object" && !Array.isArray(item),
  );
}

const inputClass =
  "rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full";

const fieldsetClass =
  "space-y-3 rounded-2xl border border-line bg-cream/40 p-4";

function addItemButtonClass() {
  return "rounded-xl border border-dashed border-brand bg-white px-3 py-2 text-sm font-bold text-brand hover:bg-brand-soft transition-colors";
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openMediaPicker}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:border-brand transition-colors"
          >
            Choose hero image
          </button>
          {selectedMediaId ? (
            <span className="text-xs font-bold text-ink-muted">
              {cfg("altText", config) || "Image selected"}
            </span>
          ) : null}
        </div>
        <input
          type="hidden"
          name="mediaId"
          value={selectedMediaId || cfg("mediaId", config)}
        />
        <label className="mt-2 block">
          <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Alt text
          </span>
          <input
            type="text"
            name="altText"
            defaultValue={cfg("altText", config)}
            placeholder="Describe the image for screen-reader users"
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
          />
        </label>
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

function AboutFields({ config, openMediaPicker, selectedMediaId }: FieldProps) {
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
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Illustration image
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openMediaPicker}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:border-brand transition-colors"
          >
            Choose about image
          </button>
          <span className="text-xs font-bold text-ink-muted">
            {selectedMediaId
              ? "Image selected"
              : "Using the built-in illustration"}
          </span>
        </div>
        <input
          type="hidden"
          name="mediaId"
          value={selectedMediaId || cfg("mediaId", config)}
        />
        <input
          type="text"
          name="altText"
          defaultValue={cfg("altText", config)}
          placeholder="Describe the image for screen-reader users"
          className="mt-2 rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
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

type StoryFormItem = {
  pill: string;
  title: string;
  body: string;
  linkLabel: string;
  linkHref: string;
  image: string;
  altText: string;
};

function emptyStory(): StoryFormItem {
  return {
    pill: "",
    title: "",
    body: "",
    linkLabel: "Read the story →",
    linkHref: "/stories",
    image: "",
    altText: "",
  };
}

function StoriesFields({ config }: FieldProps) {
  const [items, setItems] = useState<StoryFormItem[]>(() => {
    const parsed = parseItems(config, "items");
    return (parsed.length > 0 ? parsed : [{}]).map((item) => ({
      pill: strValue(item.pill),
      title: strValue(item.title),
      body: strValue(item.body),
      linkLabel: strValue(item.linkLabel) || "Read the story →",
      linkHref: strValue(item.linkHref) || "/stories",
      image: strValue(item.image),
      altText: strValue(item.altText),
    }));
  });
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);

  const update = (index: number, patch: Partial<StoryFormItem>) => {
    setItems((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  };

  const serialized = items.map((item) => ({
    pill: item.pill,
    title: item.title,
    body: item.body,
    linkLabel: item.linkLabel,
    linkHref: item.linkHref,
    image: item.image || null,
    altText: item.altText || null,
  }));

  return (
    <div className="space-y-4">
      <input type="hidden" name="items" value={JSON.stringify(serialized)} />
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className={inputClass}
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
          className={inputClass}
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
          className={inputClass}
        />
      </div>

      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
          Stories
        </p>
        {items.map((item, index) => (
          <fieldset key={index} className={fieldsetClass}>
            <legend className="px-1 text-xs font-bold uppercase tracking-wider text-ink-muted">
              Story {index + 1}
            </legend>
            <div className="flex justify-end">
              {items.length > 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) =>
                      prev.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  className="text-xs font-bold text-coral-strong hover:underline"
                >
                  Remove
                </button>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Pill
                </span>
                <input
                  type="text"
                  value={item.pill}
                  onChange={(event) => update(index, { pill: event.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Title
                </span>
                <input
                  type="text"
                  value={item.title}
                  onChange={(event) => update(index, { title: event.target.value })}
                  className={inputClass}
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Body
              </span>
              <textarea
                value={item.body}
                onChange={(event) => update(index, { body: event.target.value })}
                rows={2}
                className={inputClass}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Link label
                </span>
                <input
                  type="text"
                  value={item.linkLabel}
                  onChange={(event) =>
                    update(index, { linkLabel: event.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Link href
                </span>
                <input
                  type="text"
                  value={item.linkHref}
                  onChange={(event) =>
                    update(index, { linkHref: event.target.value })
                  }
                  className={inputClass}
                />
              </label>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPickerIndex(index)}
                  className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:border-brand transition-colors"
                >
                  Choose story image
                </button>
                <span className="text-xs font-bold text-ink-muted">
                  {item.image
                    ? "Image selected"
                    : "No image (a seed fallback is shown)"}
                </span>
              </div>
              <label className="mt-2 block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Alt text
                </span>
                <input
                  type="text"
                  value={item.altText}
                  onChange={(event) =>
                    update(index, { altText: event.target.value })
                  }
                  className={inputClass}
                />
              </label>
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          onClick={() => setItems((prev) => [...prev, emptyStory()])}
          className={addItemButtonClass()}
        >
          Add story
        </button>
      </div>

      {pickerIndex !== null ? (
        <MediaPicker
          open
          onClose={() => setPickerIndex(null)}
          onSelect={(asset) => {
            if (!asset.publicUrl) return;
            const current = items[pickerIndex];
            update(pickerIndex, {
              image: asset.id,
              altText: current?.altText || asset.altText || "",
            });
            setPickerIndex(null);
          }}
        />
      ) : null}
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
    </div>
  );
}

function DonateFields({ config, openProviderPicker }: FieldProps) {
  const providers = config?.provider ?? [];
  const providerNames = typeof providers === "string" ? [providers] : providers;

  return (
    <div className="space-y-4">
      <p className="rounded-xl bg-cream px-3 py-2 text-xs text-ink-muted">
        This section links to the giving page. Amounts, frequency and payment
        method are chosen there, so they are not edited here.
      </p>

      {/* Provider selection */}
      {providers.length > 0 ? (
        <div className="mb-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Online giving provider
          </label>
          <div className="flex flex-wrap gap-2">
            {providerNames.map((provider, index) => (
              <span
                key={index}
                className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink"
              >
                {provider}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="mb-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Online giving provider
          </label>
          <select
            name="provider"
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
            onChange={(e) => openProviderPicker?.(e.target.value)}
          >
            <option value="">Select a provider</option>
            <option value="stripe">Stripe</option>
            <option value="mobile_money">Mobile Money (XAF/MTN/Mobile)</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="cash">Cash Donations</option>
          </select>
        </div>
      )}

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
          Note under the button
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

type PartnerFormItem = {
  name: string;
  logo: string;
  altText: string;
};

function emptyPartner(): PartnerFormItem {
  return { name: "", logo: "", altText: "" };
}

function PartnersFields({ config }: FieldProps) {
  const [items, setItems] = useState<PartnerFormItem[]>(() => {
    const parsed = parseItems(config, "items");
    return (parsed.length > 0 ? parsed : [{}]).map((item) => ({
      name: strValue(item.name),
      logo: strValue(item.logo),
      altText: strValue(item.altText),
    }));
  });
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);

  const update = (index: number, patch: Partial<PartnerFormItem>) => {
    setItems((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  };

  const serialized = items.map((item) => ({
    name: item.name,
    logo: item.logo || null,
    altText: item.altText || null,
  }));

  return (
    <div className="space-y-4">
      <input type="hidden" name="items" value={JSON.stringify(serialized)} />
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
          Eyebrow
        </label>
        <input
          type="text"
          name="eyebrow"
          defaultValue={cfg("eyebrow", config)}
          className={inputClass}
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
          className={inputClass}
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
          className={inputClass}
        />
      </div>

      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
          Partners
        </p>
        {items.map((item, index) => (
          <fieldset key={index} className={fieldsetClass}>
            <legend className="px-1 text-xs font-bold uppercase tracking-wider text-ink-muted">
              Partner {index + 1}
            </legend>
            <div className="flex justify-end">
              {items.length > 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) =>
                      prev.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  className="text-xs font-bold text-coral-strong hover:underline"
                >
                  Remove
                </button>
              ) : null}
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Name
              </span>
              <input
                type="text"
                value={item.name}
                onChange={(event) => update(index, { name: event.target.value })}
                className={inputClass}
              />
            </label>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPickerIndex(index)}
                  className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:border-brand transition-colors"
                >
                  Choose partner logo
                </button>
                <span className="text-xs font-bold text-ink-muted">
                  {item.logo
                    ? "Logo selected"
                    : "No logo (the partner name is shown)"}
                </span>
              </div>
              <label className="mt-2 block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Alt text
                </span>
                <input
                  type="text"
                  value={item.altText}
                  onChange={(event) =>
                    update(index, { altText: event.target.value })
                  }
                  className={inputClass}
                />
              </label>
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          onClick={() => setItems((prev) => [...prev, emptyPartner()])}
          className={addItemButtonClass()}
        >
          Add partner
        </button>
      </div>

      {pickerIndex !== null ? (
        <MediaPicker
          open
          onClose={() => setPickerIndex(null)}
          onSelect={(asset) => {
            if (!asset.publicUrl) return;
            const current = items[pickerIndex];
            update(pickerIndex, {
              logo: asset.id,
              altText: current?.altText || asset.altText || "",
            });
            setPickerIndex(null);
          }}
        />
      ) : null}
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

function ContactFields({ config, openProviderPicker }: FieldProps) {
  const providers = config?.provider ?? [];
  const providerNames = typeof providers === "string" ? [providers] : providers;

  return (
    <div className="space-y-4">
      {/* Provider selection */}
      {providers.length > 0 ? (
        <div className="mb-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Email provider
          </label>
          <div className="flex flex-wrap gap-2">
            {providerNames.map((provider, index) => (
              <span
                key={index}
                className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink"
              >
                {provider}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="mb-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
            Email provider
          </label>
          <select
            name="provider"
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink w-full"
            onChange={(e) => openProviderPicker?.(e.target.value)}
          >
            <option value="">Select a provider</option>
            <option value="smtp">SMTP Server</option>
            <option value="mailgun">Mailgun</option>
            <option value="sendgrid">SendGrid</option>
            <option value="ses">AWS SES</option>
          </select>
        </div>
      )}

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
          defaultValue={cfgJson("blocks", config)}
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
