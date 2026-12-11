"use client";

import Link from "next/link";
import { ArrowRight, FileText, Paperclip } from "lucide-react";
import {
  getDocumentHref,
  type SearchArticleResult,
} from "@/lib/articles-data";
import { openOrDownloadArticlePdf } from "@/lib/client-store";
import { CopyBadge } from "./CopyBadge";
import { HighlightedText } from "./HighlightedText";

interface ArticleCardProps {
  article: SearchArticleResult;
  isSearching?: boolean;
  index?: number;
  animateEnter?: boolean;
}

function formatGermanDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;
    return new Intl.DateTimeFormat("de-DE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function ArticleCard({
  article,
  isSearching = false,
  index = 0,
  animateEnter = false,
}: ArticleCardProps) {
  const detailHref = getDocumentHref(article);
  const showSnippet = isSearching && Boolean(article.matchSnippet);

  return (
    <article
      style={
        animateEnter && index < 8
          ? { animationDelay: `${index * 38}ms` }
          : undefined
      }
      className={`dossier-card p-5 sm:p-6 ${
        animateEnter && index < 8 ? "dossier-stagger" : ""
      } ${showSnippet ? "!border-l-[var(--color-accent-gold)]" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <CopyBadge docId={article.docId} />
          <span className="rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-banner-light)] px-2.5 py-0.5 text-[11.5px] font-bold uppercase tracking-wider text-[var(--color-primary-navy)]">
            {article.category}
          </span>
          {article.fileName && (
            <span
              className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--color-action-teal)]/30 bg-[#EEF5FA] px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--color-action-teal)]"
              title={`Quelldatei: ${article.fileName}`}
            >
              <Paperclip className="h-3 w-3" strokeWidth={2} />
              <span>Datei-Upload</span>
            </span>
          )}
        </div>

        <time
          dateTime={article.incidentDate}
          className="font-mono-code text-[12px] text-[var(--color-text-muted)]"
        >
          Vorfall: {formatGermanDate(article.incidentDate)}
        </time>
      </div>

      <h2 className="editorial-h2 mt-3 text-[20px] sm:text-[21px]">
        <Link
          href={detailHref}
          className="transition-colors hover:text-[var(--color-action-teal)] hover:underline"
        >
          {article.title}
        </Link>
      </h2>

      {showSnippet && article.matchSnippet ? (
        <div className="mt-3 border border-[var(--color-border-subtle)] border-l-[3px] border-l-[var(--color-accent-gold)] bg-[var(--color-breadcrumb-bg)] px-3.5 py-2.5">
          <span className="micro-label mb-1 block">
            Treffer im {article.matchField ?? "Inhalt"}
          </span>
          <p className="text-[14px] leading-relaxed text-[var(--color-text-primary)]">
            <HighlightedText text={article.matchSnippet} />
          </p>
        </div>
      ) : (
        <p className="mt-2 line-clamp-2 text-[14.5px] leading-relaxed text-[var(--color-text-muted)]">
          {article.summary}
        </p>
      )}

      {article.tags.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {article.tags.slice(0, 5).map((tag) => (
            <span
              key={tag}
              className="rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-white)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--color-text-muted)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-subtle)] pt-3.5 text-[12.5px] text-[var(--color-text-muted)]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium text-[var(--color-text-primary)]">
            {article.author}
          </span>
          <span aria-hidden="true">|</span>
          <span>{article.wordCount.toLocaleString("de-DE")} Wörter</span>
          <span aria-hidden="true">|</span>
          <span>
            {article.pageCount} {article.pageCount === 1 ? "Seite" : "Seiten"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void openOrDownloadArticlePdf(article, false)}
            className="pressable inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-primary-navy)] hover:border-[var(--color-primary-navy)]"
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>PDF</span>
          </button>

          <Link
            href={detailHref}
            className="pressable inline-flex items-center gap-1 text-[13px] font-bold text-[var(--color-action-teal)] hover:underline"
          >
            <span>Akte öffnen</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    </article>
  );
}
