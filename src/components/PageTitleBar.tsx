"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Copy, Play, Rss, FileCode2 } from "lucide-react";

interface PageTitleBarProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  showShareButton?: boolean;
}

export function PageTitleBar({
  kicker,
  title,
  subtitle,
  showShareButton = true,
}: PageTitleBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
        setMenuOpen(false);
      }, 1100);
    } catch {
      setMenuOpen(false);
    }
  };

  const handleReplayIntro = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("idf:replay-intro"));
  };

  return (
    <div className="bg-[var(--color-surface-white)] pt-7 pb-5 sm:pt-9">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl space-y-3">
          {kicker && <span className="kicker-label block">{kicker}</span>}
          <h1 className="editorial-h1 text-[30px] sm:text-[36px]">{title}</h1>
          <div className="double-gold-rule" aria-hidden="true">
            <span />
            <span />
          </div>
          {subtitle && (
            <p className="pt-1 text-[16px] leading-relaxed text-[var(--color-text-muted)]">
              {subtitle}
            </p>
          )}
        </div>

        {showShareButton && (
          <div ref={containerRef} className="relative shrink-0 self-start">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="pressable inline-flex items-stretch rounded-[2px] bg-[var(--color-action-teal)] text-[13px] font-bold text-white hover:bg-[var(--color-action-teal-hover)]"
            >
              <span className="px-3.5 py-2">Teilen</span>
              <span
                className="flex items-center border-l border-white/30 px-2.5 py-2"
                aria-hidden="true"
              >
                <ChevronRight
                  className={`h-3.5 w-3.5 transition-transform duration-150 ease-out ${
                    menuOpen ? "rotate-90" : ""
                  }`}
                  strokeWidth={2.4}
                />
              </span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                style={{ transformOrigin: "top right" }}
                className="absolute right-0 z-30 mt-1.5 w-56 border border-[var(--color-border-strong)] border-t-[3px] border-t-[var(--color-accent-gold)] bg-[var(--color-surface-white)] py-1 shadow-[0_8px_24px_rgba(22,46,81,0.16)]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleCopyUrl}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[var(--color-action-teal)]" />
                  )}
                  <span>{copied ? "Link kopiert" : "Seitenlink kopieren"}</span>
                </button>

                <a
                  href="/llms.txt"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
                >
                  <FileCode2 className="h-3.5 w-3.5 text-[var(--color-action-teal)]" />
                  <span>LLMs.txt Verzeichnis</span>
                </a>

                <a
                  href="/feed.xml"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
                >
                  <Rss className="h-3.5 w-3.5 text-[var(--color-action-teal)]" />
                  <span>RSS-Feed öffnen</span>
                </a>

                <div className="my-1 border-t border-[var(--color-border-subtle)]" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleReplayIntro}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] font-medium text-[var(--color-primary-navy)] hover:bg-[var(--color-breadcrumb-bg)]"
                >
                  <Play className="h-3.5 w-3.5 text-[var(--color-accent-gold-dark)]" />
                  <span>Siegel-Intro abspielen</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
