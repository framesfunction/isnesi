import type { Metadata } from "next";
import Link from "next/link";

import { ActionForm } from "@/components/admin/action-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { saveSiteSettingAction } from "@/features/settings/actions";
import { listAdminSiteSettings } from "@/features/settings/admin-queries";
import type { AdminSiteSetting } from "@/features/settings/admin-queries";
import { requirePermission } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Site settings" };
export const dynamic = "force-dynamic";

const FIELD_LABELS =
  "flex flex-col gap-1.5 text-xs font-black uppercase tracking-[0.12em] text-ink-muted";
const INPUT_CLASS =
  "min-h-10 rounded-xl border border-line bg-white px-3 text-sm text-ink";
const TEXTAREA_CLASS =
  "min-h-44 w-full rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink";

/**
 * Structured settings rendered as JSON editors. These are the keys the public
 * chrome (header, footer, contact details) reads through `lib/settings.ts`.
 */
const STRUCTURED_SETTINGS: Array<{
  key: string;
  label: string;
  description: string;
}> = [
  {
    key: "seo",
    label: "SEO",
    description: "Default title, description, Open Graph image and theme colour.",
  },
  {
    key: "nav",
    label: "Navigation",
    description: "Header links as an array of { label, href }.",
  },
  {
    key: "footer",
    label: "Footer",
    description:
      "Footer text, tagline, columns, social links and copyright holder.",
  },
  {
    key: "contact",
    label: "Contact",
    description: "Email, phone, location and social links used on the homepage.",
  },
  {
    key: "social",
    label: "Social / WhatsApp",
    description: "WhatsApp link used by the floating contact button.",
  },
];

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  return JSON.stringify(value, null, 2);
}

function findSetting(
  settings: AdminSiteSetting[],
  key: string,
): AdminSiteSetting | undefined {
  return settings.find((setting) => setting.key === key);
}

export default async function AdminSettingsPage() {
  const { allowed } = await requirePermission(
    "settings.manage",
    "/admin/settings",
  );
  if (!allowed) {
    return (
      <Card className="border border-line">
        <CardContent className="p-6 text-sm text-ink-muted">
          You need the <strong className="text-ink">settings.manage</strong>{" "}
          permission to view this page.
        </CardContent>
      </Card>
    );
  }

  const settings = await listAdminSiteSettings();
  if (settings === null) {
    return (
      <Card className="border border-line">
        <CardContent className="p-6 text-sm text-ink-muted">
          The database is not connected, so site settings could not be loaded.
          Configure Supabase and reload.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <AdminPageHeader
        eyebrow="Administration"
        title="Site settings"
        description="Public-facing site configuration. Secrets and API keys are managed through deployment configuration."
      />

      <Card className="mb-8 border border-line">
        <CardHeader>
          <CardTitle className="font-display text-base font-extrabold text-brand">
            Public site configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-xs text-ink-muted">
            These values drive the header, footer, homepage contact block and
            SEO defaults. Edit the JSON and save; invalid JSON is rejected
            server-side.
          </p>
          {STRUCTURED_SETTINGS.map((setting) => {
            const existing = findSetting(settings, setting.key);
            return (
              <div
                key={setting.key}
                className="rounded-2xl border border-line bg-brand-soft/40 p-4"
              >
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-sm font-extrabold text-brand">
                    {setting.label}{" "}
                    <code className="font-mono text-xs text-ink-muted">
                      {setting.key}
                    </code>
                  </h3>
                  {existing ? (
                    <span className="text-[11px] text-ink-muted">
                      Updated{" "}
                      {new Date(existing.updatedAt).toLocaleDateString()}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-coral-strong">
                      Not configured
                    </span>
                  )}
                </div>
                <p className="mb-3 text-xs text-ink-muted">
                  {setting.description}
                </p>
                <ActionForm
                  action={saveSiteSettingAction}
                  submitLabel={`Save ${setting.label}`}
                >
                  <input type="hidden" name="key" value={setting.key} />
                  <input type="hidden" name="isPublic" value="on" />
                  <label className={FIELD_LABELS}>
                    <span>JSON value</span>
                    <textarea
                      name="value"
                      defaultValue={formatValue(existing?.value)}
                      className={TEXTAREA_CLASS}
                      spellCheck={false}
                    />
                  </label>
                </ActionForm>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card className="mb-8 border border-line">
        <CardHeader>
          <CardTitle className="font-display text-base font-extrabold text-brand">
            Add or update any setting
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ActionForm action={saveSiteSettingAction} submitLabel="Save setting">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className={FIELD_LABELS}>
                <span>Key</span>
                <input
                  type="text"
                  name="key"
                  defaultValue=""
                  className={INPUT_CLASS}
                  placeholder="e.g. organisation"
                />
              </label>
              <label className={FIELD_LABELS}>
                <span>Value</span>
                <input
                  type="text"
                  name="value"
                  defaultValue=""
                  className={INPUT_CLASS}
                  placeholder="Plain text or JSON"
                />
              </label>
              <div className="flex items-end">
                <label className="flex cursor-pointer items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    name="isPublic"
                    defaultChecked
                    className="form-checkbox"
                  />
                  Public
                </label>
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              Public settings are readable by the public site; private settings
              are admin-only. Never store secrets or API keys here. Values that
              start with <code>{"{"}</code> or <code>[</code> are saved as JSON.
            </p>
          </ActionForm>
        </CardContent>
      </Card>

      <Card className="border border-line">
        <CardHeader>
          <CardTitle className="font-display text-base font-extrabold text-brand">
            Current settings ({settings.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-muted">
                  <th className="p-3 font-bold">Key</th>
                  <th className="p-3 font-bold">Value</th>
                  <th className="p-3 font-bold">Public</th>
                  <th className="p-3 font-bold">Updated</th>
                  <th className="p-3 font-bold">Updated by</th>
                </tr>
              </thead>
              <tbody>
                {settings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-ink-muted">
                      No settings configured yet.
                    </td>
                  </tr>
                ) : (
                  settings.map((setting) => (
                    <tr key={setting.key} className="border-t border-line">
                      <td className="p-3 font-mono text-sm">{setting.key}</td>
                      <td className="p-3 text-sm">
                        {typeof setting.value === "string" ? (
                          <span className="font-mono">{setting.value}</span>
                        ) : (
                          <code className="text-xs text-ink-muted">
                            {JSON.stringify(setting.value)}
                          </code>
                        )}
                      </td>
                      <td className="p-3 text-sm">
                        {setting.isPublic ? (
                          <span className="text-xs font-bold text-leaf-strong">
                            Yes
                          </span>
                        ) : (
                          <span className="text-xs text-ink-muted">No</span>
                        )}
                      </td>
                      <td className="p-3 text-sm text-ink-muted">
                        {new Date(setting.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="p-3 text-sm text-ink-muted">
                        {setting.updatedBy ?? "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex gap-2">
        <Link href="/admin">
          <Button variant="outline">Back to dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
