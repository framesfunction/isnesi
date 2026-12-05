import { notFound } from "next/navigation";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { ActionButton } from "@/components/admin/action-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { EmptyState } from "@/components/admin/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminPage } from "@/features/pages/admin-queries";
import {
  toggleSectionVisibilityAction,
  reorderSectionAction,
  deleteSectionAction,
  publishPageAction,
  unpublishPageAction,
  archivePageAction,
} from "@/features/pages/actions";
import { getSiteSettings } from "@/lib/settings";

/** Homepage editor: full production-grade management of all sections. */
export default async function HomepageEditorPage() {
  const user = await requireAdmin("/admin/homepage");
  if (!user) return null;

  const page = await getAdminPage("home");
  if (!page) return notFound();

  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <AdminPageHeader
        title="Homepage editor"
        description="Edit every section that appears on the homepage. Publish when ready."
      />

      <div className="mt-6 flex items-center justify-between gap-3">
        <Badge variant={page.status === "published" ? "success" : "neutral"}>
          Page: {page.status}
        </Badge>

        <div className="flex flex-wrap items-center gap-2">
          {page.status !== "published" && (
            <ActionButton
              action={publishPageAction}
              hidden={{ pageId: page.id }}
              label="Publish homepage"
              confirm="Publish the homepage to the public site?"
            />
          )}
          {page.status === "published" && (
            <ActionButton
              action={unpublishPageAction}
              hidden={{ pageId: page.id }}
              label="Unpublish"
              variant="danger"
            />
          )}
          <ActionButton
            action={archivePageAction}
            hidden={{ pageId: page.id }}
            label="Archive"
            variant="danger"
            confirm="Archive this page? It will be removed from the site and navigation."
          />
        </div>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center gap-3">
          <h2 className="font-display text-lg font-extrabold text-brand">
            Sections ({page.sections.length})
          </h2>
          <Link
            href="/admin/pages/home"
            className="text-xs font-bold text-ink hover:text-brand underline"
          >
            Edit page settings
          </Link>
        </div>

        {page.sections.length === 0 ? (
          <EmptyState
            title="No sections yet."
            description="Add your first section to start building the homepage."
            action={
              <Link
                href="/admin/pages/home"
                className="rounded-md border border-brand bg-white px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-soft transition-colors"
              >
                Go to page settings
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {page.sections.map((section, index) => (
              <SectionRow
                key={section.id}
                pageId={page.id}
                section={section}
                order={index}
              />
            ))}
          </div>
        )}
      </div>

      {/* SEO settings preview */}
      {settings.seoTitle && (
        <div className="mt-8 border-t border-line pt-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
            SEO Settings
          </h3>
          <p className="text-sm text-ink-muted">
            <code className="text-ink">{settings.seoTitle}</code>
          </p>
        </div>
      )}
    </div>
  );
}

function SectionRow({
  pageId,
  section,
  order,
}: {
  pageId: string;
  section: {
    id: string;
    sectionKey: string;
    sectionType: string;
    sortOrder: number;
    isEnabled: boolean;
    config: unknown;
  };
  order: number;
}) {
  const sectionTypeLabel = getSectionTypeLabel(section.sectionType);

  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/homepage/${section.id}`}
            className="font-display text-sm font-extrabold text-brand hover:underline"
          >
            {section.sectionKey}
          </Link>
          <Badge variant="neutral" className="text-xs">
            {sectionTypeLabel}
          </Badge>
          <span className="text-xs text-ink-muted">#{section.sortOrder}</span>
        </div>

        <div className="flex items-center gap-2">
          <ActionButton
            action={toggleSectionVisibilityAction}
            hidden={{
              pageId,
              sectionId: section.id,
              isEnabled: !section.isEnabled,
            }}
            label={section.isEnabled ? "Hide" : "Show"}
            variant={section.isEnabled ? "danger" : "default"}
          />

          {order > 0 && (
            <ActionButton
              action={reorderSectionAction}
              hidden={{ pageId, sectionId: section.id, direction: "up" }}
              label="Move up"
            />
          )}
          <ActionButton
            action={reorderSectionAction}
            hidden={{ pageId, sectionId: section.id, direction: "down" }}
            label="Move down"
          />

          <ActionButton
            action={deleteSectionAction}
            hidden={{ pageId, sectionId: section.id }}
            label="Delete"
            variant="danger"
            confirm={`Delete section "${section.sectionKey}"? This cannot be undone.`}
          />
        </div>
      </div>

      {/* Show a quick preview of the section config */}
      {section.config && typeof section.config === "object" && (
        <SectionConfigPreview config={section.config as Record<string, unknown>} />
      )}
    </div>
  );
}

/** Get a human-readable label for a section type. */
function getSectionTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    hero: "Hero",
    stats: "Stats",
    about: "About",
    programs: "Programs",
    impact: "Impact",
    kids: "Kids",
    stories: "Stories",
    news: "News",
    getin: "Get Involved",
    donate: "Donate",
    partners: "Partners",
    newsletter: "Newsletter",
    contact: "Contact",
    text: "Text",
    blocks: "Blocks",
  };
  return labels[type] ?? type;
}

function SectionConfigPreview({ config }: { config: Record<string, unknown> }) {
  const previewItems = [
    { key: "title", label: "Title" },
    { key: "eyebrow", label: "Eyebrow" },
    { key: "heading", label: "Heading" },
    { key: "mediaId", label: "Media" },
  ];

  const hasPreview = previewItems.some(
    (item) => config[item.key] && typeof config[item.key] === "string" && config[item.key] !== ""
  );

  if (!hasPreview) return null;

  return (
    <div className="border-t border-line pt-3 mt-3">
      <p className="text-xs text-ink-muted mb-2">Quick preview:</p>
      <ul className="flex flex-wrap gap-3 text-xs">
        {previewItems.map((item) => {
          const value = config[item.key];
          if (!value || typeof value !== "string") return null;
          return (
            <li key={item.key} className="flex items-center gap-1">
              <span className="text-ink-muted">{item.label}:</span>
              <span className="text-ink font-mono" title={value}>
                {value.length > 30 ? value.slice(0, 27) + "..." : value}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}