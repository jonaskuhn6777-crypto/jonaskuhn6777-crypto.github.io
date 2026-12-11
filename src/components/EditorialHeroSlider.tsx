"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  getDocumentHref,
  type ArticleRecord,
} from "@/lib/articles-data";
import { openOrDownloadArticlePdf } from "@/lib/client-store";

interface EditorialHeroSliderProps {
  featured: ArticleRecord[];
}

export function EditorialHeroSlider({ featured }: EditorialHeroSliderProps) {
  const slides = featured.slice(0, 3);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");

  if (slides.length === 0) return null;

  const active = slides[index % slides.length];

  const goPrev = () => {
    setDirection("prev");
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setDirection("next");
    setIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      aria-label="Hervorgehobene Akten und Vorfallsberichte"
      className="relative overflow-hidden border border-[var(--color-primary-navy)] bg-[var(--color-seal-navy)] text-white"
    >
      {/* Authoritative architectural backdrop: hairline ledger grid + restrained seal watermark */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 opacity-[0.14] md:block lg:right-14"
        aria-hidden="true"
      >
        <img
          src="/brand/idf-seal.png"
          alt=""
          width={290}
          height={290}
          className="h-[260px] w-[260px] object-contain"
        />
      </div>

      {/* Slim white navigation chevrons (< and >) on sm:+ */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Vorherige Akte"
            className="pressable absolute top-1/2 left-2 z-20 hidden -translate-y-1/2 p-2 text-white/85 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] hover:text-[var(--color-accent-gold)] sm:left-3 sm:block"
          >
            <ChevronLeft className="h-7 w-7" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Nächste Akte"
            className="pressable absolute top-1/2 right-2 z-20 hidden -translate-y-1/2 p-2 text-white/85 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] hover:text-[var(--color-accent-gold)] sm:right-3 sm:block"
          >
            <ChevronRight className="h-7 w-7" strokeWidth={1.75} />
          </button>
        </>
      )}

      {/* Stage content: Floating top-left white editorial card (border-left: 4px solid #E5A000) */}
      <div className="relative z-10 flex min-h-[340px] flex-col justify-between p-5 sm:min-h-[370px] sm:p-10 md:px-14 md:py-9">
        <div
          key={`${active.docId}-${direction}`}
          className="max-w-[490px] border-l-4 border-[var(--color-accent-gold)] bg-white p-6 text-[var(--color-text-primary)] shadow-[0_6px_22px_rgba(0,0,0,0.22)] sm:p-7"
          style={{
            animation: "dossierEnter 240ms var(--ease-out) both",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="kicker-label">
              {active.category} · {active.incidentDate}
            </span>
            <span className="font-mono-code text-[11.5px] font-semibold text-[var(--color-primary-navy)]">
              {active.docId}
            </span>
          </div>

          <h2 className="editorial-h2 mt-2.5 text-[21px] sm:text-[23px]">
            <Link
              href={getDocumentHref(active)}
              className="hover:text-[var(--color-action-teal)] hover:underline"
            >
              {active.title}
            </Link>
          </h2>

          <p className="mt-2.5 line-clamp-3 text-[14px] leading-relaxed text-[var(--color-text-muted)]">
            {active.summary}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Link
              href={getDocumentHref(active)}
              className="pressable inline-flex items-center gap-1.5 rounded-[2px] bg-[var(--color-primary-navy)] px-4 py-2 text-[13px] font-bold text-white hover:bg-[var(--color-action-teal)]"
            >
              <span>Akte einsehen</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </Link>
            <button
              type="button"
              onClick={() => void openOrDownloadArticlePdf(active, false)}
              className="cursor-pointer text-[13px] font-bold text-[var(--color-action-teal)] hover:underline"
            >
              PDF-Ansicht
            </button>
          </div>
        </div>

        {/* Slide Index, Mobile Controls & Gold Selector Bars */}
        {slides.length > 1 && (
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
            <span className="font-mono-code text-[12px] text-white/80">
              AUSWAHLAKTE 0{index + 1} / 0{slides.length}
            </span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Akten-Auswahl">
                {slides.map((slide, i) => {
                  const selected = i === index;
                  return (
                    <button
                      key={slide.docId}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`Akte ${i + 1}: ${slide.title}`}
                      onClick={() => {
                        setDirection(i >= index ? "next" : "prev");
                        setIndex(i);
                      }}
                      className={`h-1.5 transition-all duration-200 ease-out ${
                        selected
                          ? "w-8 bg-[var(--color-accent-gold)] sm:w-10"
                          : "w-4 bg-white/35 hover:bg-white/65 sm:w-5"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="flex items-center gap-1 sm:hidden">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Vorherige Akte"
                  className="pressable inline-flex h-7 w-7 items-center justify-center border border-white/25 text-white hover:border-[var(--color-accent-gold)] hover:text-[var(--color-accent-gold)]"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Nächste Akte"
                  className="pressable inline-flex h-7 w-7 items-center justify-center border border-white/25 text-white hover:border-[var(--color-accent-gold)] hover:text-[var(--color-accent-gold)]"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
