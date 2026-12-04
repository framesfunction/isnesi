"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import NextImage from "next/image";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listMediaForPickerAction, type PickerMediaAsset } from "@/features/media/actions";
import { formatBytes } from "@/features/media/helpers";

type MediaPickerProps = {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: PickerMediaAsset) => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal that lets an editor pick a rights-cleared image from the media library.
 * No JSON, no file paths — just a gallery of assets with a preview.
 *
 * Keyboard behaviour: focus moves into the dialog on open, Tab is trapped
 * inside it, Escape closes it, and focus returns to the control that opened it.
 */
export function MediaPicker({ open, onClose, onSelect }: MediaPickerProps) {
  const [assets, setAssets] = useState<PickerMediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  // Keep the latest callback without re-running the focus effect on each render.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listMediaForPickerAction();
      if (result.status === "error") {
        setError(result.message ?? "Could not load the media library.");
        return;
      }
      setAssets(result.data?.assets ?? []);
    } catch {
      setError("Could not load the media library.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) load();
  }, [open, load]);

  useEffect(() => {
    if (!open) return;

    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFirst = window.setTimeout(() => {
      const first = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus();
    }, 0);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const root = dialogRef.current;
      if (!root) return;
      const focusable = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null,
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !root.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !root.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusFirst);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus?.();
    };
  }, [open]);

  const filtered = assets.filter(
    (asset) =>
      search.length === 0 ||
      asset.fileName.toLowerCase().includes(search.toLowerCase()),
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-picker-title"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col"
      >
        <div className="flex flex-col rounded-2xl border border-line bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-line p-4">
            <h2 id="media-picker-title" className="text-lg font-extrabold text-brand">
              Choose an image
            </h2>
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
              <X className="size-5" aria-hidden="true" />
            </Button>
          </div>
          <div className="overflow-y-auto p-4">
            <div className="mb-4">
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search media by file name…"
                aria-label="Search media by file name"
                className="w-full"
              />
            </div>
            {error ? (
              <p className="mb-4 text-sm font-bold text-coral">{error}</p>
            ) : null}
            {loading ? (
              <p className="text-sm text-ink-muted" role="status">
                Loading media library…
              </p>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-ink-muted">
                No images match your search. Upload assets in the Media library first.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {filtered.map((asset) => (
                  <MediaAssetCard
                    key={asset.id}
                    asset={asset}
                    onSelect={() => {
                      onSelect(asset);
                      onClose();
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MediaAssetCard({
  asset,
  onSelect,
}: {
  asset: PickerMediaAsset;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Select ${asset.fileName}`}
      className="w-full rounded-2xl border border-line bg-white p-3 text-left transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <div className="relative mb-2 h-32 overflow-hidden rounded-xl bg-muted">
        {asset.publicUrl ? (
          <NextImage
            src={asset.publicUrl}
            alt={asset.altText ?? asset.fileName}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 320px"
            className="object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-ink-muted">
            {asset.mimeType?.split("/").pop() ?? "file"}
          </div>
        )}
      </div>
      <p className="truncate text-sm font-semibold text-ink" title={asset.fileName}>
        {asset.fileName}
      </p>
      <p className="text-xs text-ink-muted">
        {formatBytes(asset.byteSize)}
        {asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ""}
      </p>
    </button>
  );
}
