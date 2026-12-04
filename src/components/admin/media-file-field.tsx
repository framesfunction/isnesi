"use client";

import { useRef, useState } from "react";

import { MEDIA_ACCEPT } from "@/features/media/helpers";

/**
 * Upload control for the media library.
 *
 * The native file input stays in the accessibility tree (visually hidden) and
 * is associated with the visible label, so clicking the label or tabbing to the
 * control both open the picker. Dropping a file writes it back to the input via
 * `DataTransfer`, so the surrounding server action receives it exactly as if it
 * had been chosen through the dialog.
 */
export function MediaFileField() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function applyFiles(files: FileList | null) {
    const input = inputRef.current;
    if (!input || !files || files.length === 0) return;
    const file = files[0];
    setFileName(file.name);
    try {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      input.files = transfer.files;
    } catch {
      // DataTransfer is unavailable in some older browsers; the file input
      // still works through the picker, so this is a progressive enhancement.
    }
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        applyFiles(event.dataTransfer.files);
      }}
      className={[
        "mb-6 rounded-2xl border-2 border-dashed p-8 text-center transition-colors",
        "focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30",
        dragging ? "border-brand bg-brand-soft/40" : "border-line",
      ].join(" ")}
    >
      <input
        ref={inputRef}
        id="media-file"
        type="file"
        name="file"
        required
        accept={MEDIA_ACCEPT}
        className="sr-only"
        onChange={(event) => applyFiles(event.target.files)}
      />
      <label
        htmlFor="media-file"
        className="flex cursor-pointer flex-col items-center justify-center gap-2"
      >
        <span aria-hidden="true" className="text-2xl">
          📁
        </span>
        <span className="font-bold text-brand">
          Click to browse, or drag and drop a file
        </span>
      </label>
      <p className="mt-1 text-xs text-ink-muted" aria-live="polite">
        {fileName ?? "JPEG, PNG, WebP, AVIF, MP4, WebM or PDF · up to 50 MB"}
      </p>
    </div>
  );
}
