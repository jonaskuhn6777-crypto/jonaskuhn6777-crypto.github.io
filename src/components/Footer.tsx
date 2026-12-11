"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 w-full">
      {/* Tier 1: Charcoal Return & Quick Index Strip */}
      <div className="w-full border-t-[3px] border-[var(--color-accent-gold)] bg-[var(--color-nav-charcoal)] text-white">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-4 py-4 text-[13px] sm:px-6">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold">
            <Link href="/" className="hover:text-[var(--color-accent-gold)]">
              Aktenverzeichnis
            </Link>
            <Link
              href="/veroeffentlichen"
              className="hover:text-[var(--color-accent-gold)]"
            >
              Akte einreichen
            </Link>
            <Link href="/ueber" className="hover:text-[var(--color-accent-gold)]">
              Archiv &amp; KI-Schnittstellen
            </Link>
            <Link
              href="/disclaimer"
              className="hover:text-[var(--color-accent-gold)]"
            >
              Disclaimer
            </Link>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("idf:replay-intro"))
              }
              className="cursor-pointer text-[var(--color-accent-gold)] hover:underline"
            >
              Siegel-Intro abspielen
            </button>
          </div>

          <a
            href="#hauptinhalt"
            className="text-[12.5px] font-semibold text-white/80 hover:text-white hover:underline"
          >
            Nach oben ↑
          </a>
        </div>
      </div>

      {/* Tier 2: Deep Navy Institutional Seal & Crawler Endpoints */}
      <div className="w-full bg-[var(--color-primary-navy)] text-white">
        <div className="mx-auto flex max-w-[1140px] flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <img
              src="/brand/idf-seal.png"
              alt="Siegel International Department of Files"
              width={56}
              height={56}
              className="h-14 w-14 shrink-0 object-contain"
            />
            <div className="space-y-1">
              <p className="font-serif-editorial text-[15px] font-bold text-white">
                International Department of FILES · Sachgebiet Jonas Kûhn
              </p>
              <p className="max-w-xl text-[12.5px] leading-relaxed text-white/75">
                Zentrales Akten-, Vorfalls- und Dokumentenverzeichnis mit
                automatischer Signaturvergabe, Volltextsuche und offenen
                Schnittstellen für Suchmaschinen und KI-Systeme.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono-code text-[12px] text-white/85">
            <a href="/llms.txt" className="hover:text-[var(--color-accent-gold)] hover:underline">
              llms.txt
            </a>
            <a href="/llms-full.txt" className="hover:text-[var(--color-accent-gold)] hover:underline">
              llms-full.txt
            </a>
            <a href="/sitemap.xml" className="hover:text-[var(--color-accent-gold)] hover:underline">
              sitemap.xml
            </a>
            <a href="/robots.txt" className="hover:text-[var(--color-accent-gold)] hover:underline">
              robots.txt
            </a>
            <a href="/feed.xml" className="hover:text-[var(--color-accent-gold)] hover:underline">
              feed.xml
            </a>
            <a href="/feed.json" className="hover:text-[var(--color-accent-gold)] hover:underline">
              feed.json
            </a>
          </div>
        </div>
      </div>

      {/* Tier 3: Bottom-of-Page Engraved Fictional Seal & Disclaimer Link */}
      <div className="w-full border-t border-white/15 bg-[#0D1C36] text-white/85">
        <div className="mx-auto flex max-w-[1140px] flex-col items-start justify-between gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3.5">
            {/* Crisp engraved SVG Fictional Seal */}
            <svg
              width="44"
              height="44"
              viewBox="0 0 44 44"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle
                cx="22"
                cy="22"
                r="20"
                stroke="#E5A000"
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />
              <circle
                cx="22"
                cy="22"
                r="15.5"
                stroke="#E5A000"
                strokeWidth="0.9"
                strokeOpacity="0.65"
              />
              <rect
                x="5"
                y="17"
                width="34"
                height="10"
                fill="#122647"
                stroke="#E5A000"
                strokeWidth="1"
              />
              <text
                x="22"
                y="24"
                textAnchor="middle"
                fill="#E5A000"
                fontSize="6.5"
                fontWeight="700"
                fontFamily="monospace"
                letterSpacing="0.8"
              >
                FIKTIV
              </text>
            </svg>

            <div className="space-y-0.5 text-[12px] leading-snug">
              <p className="font-mono-code font-semibold tracking-wider text-[var(--color-accent-gold)] uppercase">
                Fiktiv-Siegel · Rein fiktives Satire- &amp; Testarchiv
              </p>
              <p className="text-white/75">
                Keine reale Behörde. Alle Aktenzeichen, Berichte und Vorgänge
                über Jonas Kûhn sind frei erfunden.
              </p>
            </div>
          </div>

          <Link
            href="/disclaimer"
            className="pressable shrink-0 rounded-[2px] border border-[var(--color-accent-gold)]/60 px-3 py-1.5 text-[12px] font-bold text-[var(--color-accent-gold)] hover:border-[var(--color-accent-gold)] hover:bg-[var(--color-accent-gold)] hover:text-[#1B1B1B]"
          >
            Vollständiger Disclaimer →
          </Link>
        </div>
      </div>
    </footer>
  );
}
