"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import Logo from "@/app/components/Logo";
import {
  LOGO_PREFIX,
  LOGO_TYPES,
  logoUrl,
  MAX_LOGO_BYTES,
} from "@/lib/media";

const smallButton =
  "rounded-md border border-line-strong bg-white px-3 py-1.5 text-sm hover:border-ink disabled:opacity-50";

const EXTENSIONS: Record<string, string> = {
  "image/svg+xml": "svg",
  "image/png": "png",
  "image/webp": "webp",
  "image/jpeg": "jpg",
};

// Uploads straight to Blob. The logo goes live once the form is saved.
export default function LogoField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File) {
    setError("");

    if (!LOGO_TYPES.includes(file.type)) {
      setError("Please choose an SVG, PNG, WebP or JPG file.");
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      setError("The logo must be 1MB or smaller.");
      return;
    }

    setUploading(true);

    try {
      const blob = await upload(
        `${LOGO_PREFIX}logo.${EXTENSIONS[file.type]}`,
        file,
        {
          access: "private",
          handleUploadUrl: "/admin/content/upload",
          contentType: file.type,
        }
      );

      onChange(blob.pathname);
    } catch (uploadError) {
      console.error(uploadError);
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="text-xs font-medium text-muted">{label}</p>

      <div
        className="mt-2 flex flex-wrap items-center gap-4"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const file = event.dataTransfer.files[0];
          if (file && !uploading) void handleFile(file);
        }}
      >
        <div className="flex h-24 w-56 items-center justify-center rounded-lg border border-dashed border-line-strong bg-paper p-4">
          <Logo src={logoUrl(value)} className="h-10 w-auto" />
        </div>

        <div className="flex flex-col items-start gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={LOGO_TYPES.join(",")}
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className={smallButton}
          >
            {uploading ? "Uploading…" : "Upload new logo"}
          </button>
          {value && !uploading && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-sm text-muted hover:text-red-700"
            >
              Use the original logo
            </button>
          )}
        </div>
      </div>

      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
