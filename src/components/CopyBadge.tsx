"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyBadgeProps {
  docId: string;
  size?: "sm" | "md";
}

export function CopyBadge({ docId, size = "sm" }: CopyBadgeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(docId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Aktenzeichen kopieren"
      aria-label={`Aktenzeichen ${docId} kopieren`}
      className={`pressable group inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] font-mono-code font-medium text-[var(--color-primary-navy)] hover:border-[var(--color-primary-navy)] ${
        size === "md" ? "px-3 py-1 text-[13px]" : "px-2.5 py-0.5 text-[11.5px]"
      }`}
    >
      <span className="truncate">{docId}</span>
      {copied ? (
        <Check
          className="h-3 w-3 shrink-0 text-[var(--success)]"
          strokeWidth={2.4}
        />
      ) : (
        <Copy
          className="h-3 w-3 shrink-0 text-[var(--color-text-subtle)] transition-colors group-hover:text-[var(--color-primary-navy)]"
          strokeWidth={1.8}
        />
      )}
    </button>
  );
}
