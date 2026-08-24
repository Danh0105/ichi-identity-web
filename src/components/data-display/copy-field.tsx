"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { useToast } from "@/components/feedback/toast-provider";

/**
 * Label + monospace value + copy-to-clipboard button, for any value an admin
 * needs to paste elsewhere (a URL, an id, ...). Not for secrets — see
 * CredentialsRevealCard for the reveal-on-demand pattern used for passwords.
 */
export function CopyField({ label, value }: { label: string; value: string | null }) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    showToast(`Đã sao chép ${label.toLowerCase()}`, "success");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <code className="block truncate text-sm font-semibold text-slate-900">{value ?? "—"}</code>
      </div>
      {value && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Sao chép ${label}`}
          className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
        >
          {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
        </button>
      )}
    </div>
  );
}
