"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/doc-id";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const [bannerOpen, setBannerOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState("");

  const catMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCatOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!catOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCatOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [catOpen]);

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = headerQuery.trim();
    if (trimmed) {
      router.push(`/?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/");
    }
  };

  return (
    <header className="w-full">
      {/* Zone 1: Official Meta Banner (#F0F0F0) */}
      <div className="w-full border-b border-[var(--color-border-subtle)] bg-[var(--color-banner-light)]">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
          <div className="flex min-h-[32px] flex-wrap items-center gap-x-2.5 gap-y-1 py-1.5 text-[12px] text-[var(--color-text-primary)]">
            {/* Crisp rectangular institutional emblem (16x11) */}
            <svg
              width="16"
              height="11"
              viewBox="0 0 16 11"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="16" height="11" fill="#162E51" />
              <rect y="8.5" width="16" height="2.5" fill="#E5A000" />
              <rect x="2" y="2" width="5" height="4.5" fill="#FFFFFF" />
              <rect x="9" y="2" width="5" height="1.5" fill="#DFE1E2" />
              <rect x="9" y="5" width="5" height="1.5" fill="#DFE1E2" />
            </svg>
            <span>
              Offizielles Verzeichnis des{" "}
              <strong className="font-semibold">
                International Department of Files
              </strong>{" "}
              — Sachgebiet Jonas Kûhn
            </span>
            <button
              type="button"
              onClick={() => setBannerOpen((prev) => !prev)}
              aria-expanded={bannerOpen}
              className="inline-flex items-center gap-1 font-semibold text-[var(--color-action-teal)] hover:underline"
            >
              <span>So erkennen Sie das Archiv</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ease-out ${
                  bannerOpen ? "rotate-180" : ""
                }`}
                strokeWidth={2.2}
              />
            </button>
          </div>

          {bannerOpen && (
            <div className="grid grid-cols-1 gap-4 border-t border-[var(--color-border-subtle)] py-3.5 text-[12.5px] leading-relaxed text-[var(--color-text-muted)] sm:grid-cols-2">
              <div>
                <p className="font-bold text-[var(--color-primary-navy)]">
                  Eindeutige .pdf-Signaturvergabe
                </p>
                <p className="mt-0.5">
                  Jedes eingereichte Dokument erhält automatisch eine
                  14-stellige Archivnummer mit 4-Buchstaben-Kürzel im Format{" "}
                  <code className="font-mono-code text-[var(--color-text-primary)]">
                    NNNNNNNNNNNNNN-XXXX.pdf
                  </code>
                  .
                </p>
              </div>
              <div>
                <p className="font-bold text-[var(--color-primary-navy)]">
                  Volltextsuche &amp; KI-Bereitschaft
                </p>
                <p className="mt-0.5">
                  Sämtliche Akten, PDF-Extrakte und Markdown-Einträge werden via
                  SQLite FTS5, Schema.org JSON-LD,{" "}
                  <a
                    href="/llms.txt"
                    className="font-mono-code text-[var(--color-action-teal)] hover:underline"
                  >
                    /llms.txt
                  </a>{" "}
                  und{" "}
                  <a
                    href="/sitemap.xml"
                    className="font-mono-code text-[var(--color-action-teal)] hover:underline"
                  >
                    /sitemap.xml
                  </a>{" "}
                  bereitgestellt.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Zone 2: Main Navy Header (#162E51) + 3px Gold Rule (#E5A000) */}
      <div className="w-full border-b-[3px] border-[var(--color-accent-gold)] bg-[var(--color-primary-navy)] text-white">
        <div className="mx-auto flex max-w-[1140px] flex-col justify-between gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:items-center">
          {/* Left: Official Seal + Two-Line Serif Wordmark */}
          <Link
            href="/"
            className="group flex items-center gap-4 self-start focus-visible:outline-white"
          >
            <img
              src="/brand/idf-seal.png"
              alt="Amtssiegel International Department of Files — Jonas Kûhn"
              width={74}
              height={74}
              className="h-[62px] w-[62px] shrink-0 object-contain transition-transform duration-200 ease-out group-hover:scale-[1.02] sm:h-[74px] sm:w-[74px]"
            />
            <div className="flex flex-col">
              <span className="font-serif-editorial text-[15px] leading-snug tracking-[0.01em] text-white/95 sm:text-[18px]">
                International Department of
              </span>
              <span className="font-serif-editorial text-[30px] font-bold uppercase leading-[0.98] tracking-[0.04em] text-white sm:text-[36px]">
                FILES
              </span>
            </div>
          </Link>

          {/* Right: Utility Navigation + Combined Gold Search Box */}
          <div className="flex flex-col gap-3 lg:items-end">
            <div className="hidden flex-wrap items-center gap-3 text-[12.5px] font-semibold text-white/90 sm:flex">
              <Link href="/veroeffentlichen" className="hover:text-[var(--color-accent-gold)] hover:underline">
                Akte einreichen
              </Link>
              <span className="h-3 w-px bg-white/35" aria-hidden="true" />
              <Link href="/ueber" className="hover:text-[var(--color-accent-gold)] hover:underline">
                Archiv &amp; KI
              </Link>
              <span className="h-3 w-px bg-white/35" aria-hidden="true" />
              <a href="/llms.txt" className="hover:text-[var(--color-accent-gold)] hover:underline">
                LLMs.txt
              </a>
              <span className="h-3 w-px bg-white/35" aria-hidden="true" />
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("idf:replay-intro"))
                }
                className="cursor-pointer hover:text-[var(--color-accent-gold)] hover:underline"
              >
                Siegel-Intro
              </button>
            </div>

            <form
              onSubmit={handleHeaderSearch}
              role="search"
              aria-label="Globale Aktensuche"
              className="flex w-full items-stretch sm:w-[300px]"
            >
              <input
                type="search"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder="Akten, PDFs, Inhalte suchen…"
                aria-label="Suchbegriff eingeben"
                className="h-[36px] min-w-0 flex-1 rounded-none border-0 bg-white px-3 text-[13.5px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Suche starten"
                className="pressable flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-none bg-[var(--color-accent-gold)] text-[var(--color-text-primary)] hover:bg-[#d69500]"
              >
                <Search className="h-4 w-4" strokeWidth={2.4} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Zone 3: Primary Charcoal Navigation Bar (#262626) */}
      <nav
        aria-label="Hauptnavigation"
        className="w-full bg-[var(--color-nav-charcoal)] text-white"
      >
        <div className="mx-auto flex min-h-[48px] max-w-[1140px] items-center justify-between px-4 sm:px-6">
          {/* Desktop Horizontal Navigation */}
          <div className="hidden items-stretch sm:flex">
            <Link
              href="/"
              className={`inline-flex h-[48px] items-center border-b-[3px] px-4 text-[14px] font-bold transition-colors ${
                pathname === "/" || pathname.startsWith("/dokument")
                  ? "border-[var(--color-accent-gold)] text-[var(--color-accent-gold)]"
                  : "border-transparent text-white hover:text-[var(--color-accent-gold)]"
              }`}
            >
              Aktenverzeichnis
            </Link>

            <div ref={catMenuRef} className="relative flex items-stretch">
              <button
                type="button"
                onClick={() => setCatOpen((prev) => !prev)}
                aria-expanded={catOpen}
                aria-haspopup="menu"
                className={`inline-flex h-[48px] items-center gap-1.5 border-b-[3px] px-4 text-[14px] font-bold transition-colors ${
                  catOpen
                    ? "border-[var(--color-accent-gold)] text-[var(--color-accent-gold)]"
                    : "border-transparent text-white hover:text-[var(--color-accent-gold)]"
                }`}
              >
                <span>Kategorien</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ease-out ${
                    catOpen ? "rotate-180" : ""
                  }`}
                  strokeWidth={2.4}
                />
              </button>

              {catOpen && (
                <div
                  role="menu"
                  style={{ transformOrigin: "top left" }}
                  className="absolute top-[48px] left-0 z-40 w-60 border border-[var(--color-border-strong)] border-t-[3px] border-t-[var(--color-accent-gold)] bg-white py-1 text-[var(--color-text-primary)] shadow-[0_10px_28px_rgba(22,46,81,0.2)]"
                >
                  <Link
                    href="/"
                    role="menuitem"
                    onClick={() => setCatOpen(false)}
                    className="block px-4 py-2 text-[13.5px] font-semibold text-[var(--color-primary-navy)] hover:bg-[var(--color-breadcrumb-bg)]"
                  >
                    Alle Kategorien
                  </Link>
                  <div className="my-1 border-t border-[var(--color-border-subtle)]" />
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat}
                      href={`/?category=${encodeURIComponent(cat)}`}
                      role="menuitem"
                      onClick={() => setCatOpen(false)}
                      className="block px-4 py-2 text-[13.5px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)] hover:text-[var(--color-action-teal)]"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/veroeffentlichen"
              className={`inline-flex h-[48px] items-center border-b-[3px] px-4 text-[14px] font-bold transition-colors ${
                pathname.startsWith("/veroeffentlichen")
                  ? "border-[var(--color-accent-gold)] text-[var(--color-accent-gold)]"
                  : "border-transparent text-white hover:text-[var(--color-accent-gold)]"
              }`}
            >
              Akte einreichen
            </Link>

            <Link
              href="/ueber"
              className={`inline-flex h-[48px] items-center border-b-[3px] px-4 text-[14px] font-bold transition-colors ${
                pathname.startsWith("/ueber")
                  ? "border-[var(--color-accent-gold)] text-[var(--color-accent-gold)]"
                  : "border-transparent text-white hover:text-[var(--color-accent-gold)]"
              }`}
            >
              Archiv &amp; KI
            </Link>
          </div>

          <div className="hidden text-[12px] font-semibold tracking-wide text-white/75 md:block">
            JONAS KÛHN · SACHGEBIET SCHNICKSCHNACK
          </div>

          {/* Mobile Compact Nav */}
          <div className="flex w-full items-center justify-between sm:hidden">
            <div className="flex items-center gap-3 text-[13px] font-bold">
              <Link
                href="/"
                className={
                  pathname === "/" || pathname.startsWith("/dokument")
                    ? "text-[var(--color-accent-gold)]"
                    : "text-white"
                }
              >
                Akten
              </Link>
              <Link
                href="/veroeffentlichen"
                className={
                  pathname.startsWith("/veroeffentlichen")
                    ? "text-[var(--color-accent-gold)]"
                    : "text-white"
                }
              >
                Einreichen
              </Link>
              <Link
                href="/ueber"
                className={
                  pathname.startsWith("/ueber")
                    ? "text-[var(--color-accent-gold)]"
                    : "text-white"
                }
              >
                Archiv &amp; KI
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Kategorien-Menü öffnen"
              className="inline-flex items-center gap-1.5 px-2 py-1 text-[12.5px] font-bold text-white"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4 text-[var(--color-accent-gold)]" />
              ) : (
                <Menu className="h-4 w-4 text-[var(--color-accent-gold)]" />
              )}
              <span>Kategorien</span>
            </button>
          </div>
        </div>

        {/* Mobile Category Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/15 bg-[var(--color-nav-charcoal-deep)] px-4 py-3 sm:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-2.5 py-1.5 text-[13px] font-semibold text-[var(--color-accent-gold)]"
              >
                Alle Kategorien
              </Link>
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  href={`/?category=${encodeURIComponent(cat)}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-2.5 py-1.5 text-[13px] text-white/90 hover:text-[var(--color-accent-gold)]"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
