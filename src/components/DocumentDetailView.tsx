"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Paperclip } from "lucide-react";
import {
  getDocumentHref,
  type ArticleRecord,
} from "@/lib/articles-data";
import { getClientArticleByDocId, loadAllArticles } from "@/lib/client-store";
import { ArticleActions } from "./ArticleActions";
import { ArticleContent } from "./ArticleContent";
import { BreadcrumbBar } from "./BreadcrumbBar";
import { CopyBadge } from "./CopyBadge";
import { PageTitleBar } from "./PageTitleBar";

interface DocumentDetailViewProps {
  initialArticle: ArticleRecord;
  initialRelated: ArticleRecord[];
}

function formatGermanDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;
    return new Intl.DateTimeFormat("de-DE", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return isoDate;
  }
}

function formatBytes(bytes: number | null): string {
  if (!bytes) return "Dynamisch generiert";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DocumentDetailView({
  initialArticle,
  initialRelated,
}: DocumentDetailViewProps) {
  const [article, setArticle] = useState<ArticleRecord>(initialArticle);
  const [related, setRelated] = useState<ArticleRecord[]>(initialRelated);

  useEffect(() => {
    let active = true;
    void (async () => {
      const localVersion = await getClientArticleByDocId(initialArticle.docId);
      const all = await loadAllArticles();
      if (!active) return;
      if (localVersion) {
        setArticle(localVersion);
      }
      const nextRelated = all
        .filter((item) => item.docId !== initialArticle.docId)
        .sort((a, b) => {
          const aMatch = a.category === (localVersion ?? initialArticle).category ? 0 : 1;
          const bMatch = b.category === (localVersion ?? initialArticle).category ? 0 : 1;
          if (aMatch !== bMatch) return aMatch - bMatch;
          return b.createdAt.localeCompare(a.createdAt);
        })
        .slice(0, 3);
      setRelated(nextRelated);
    })();
    return () => {
      active = false;
    };
  }, [initialArticle]);

  return (
    <>
      <BreadcrumbBar
        items={[
          { label: "Aktenverzeichnis", href: "/" },
          {
            label: article.category,
            href: `/?category=${encodeURIComponent(article.category)}`,
          },
          { label: article.docId },
        ]}
      />

      <div className="mx-auto max-w-[1140px] px-4 pb-16 sm:px-6">
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-2.5 pt-7">
            <CopyBadge docId={article.docId} size="md" />
            <span className="rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-banner-light)] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[var(--color-primary-navy)]">
              {article.category}
            </span>
            {article.fileName && (
              <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-action-teal)]/30 bg-[#EEF5FA] px-3 py-1 text-[12px] font-semibold text-[var(--color-action-teal)]">
                <Paperclip className="h-3.5 w-3.5" />
                <span>{article.fileName}</span>
              </span>
            )}
          </div>

          <PageTitleBar title={article.title} subtitle={article.summary} />

          <article className="space-y-8 pt-2">
            <dl className="grid grid-cols-2 border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-primary-navy)] bg-[var(--color-breadcrumb-bg)] sm:grid-cols-4">
              <div className="border-b border-r border-[var(--color-border-subtle)] bg-white p-4 sm:border-b-0">
                <dt className="micro-label">Vorfalldatum</dt>
                <dd className="mt-1 text-[13.5px] font-semibold text-[var(--color-text-primary)]">
                  {formatGermanDate(article.incidentDate)}
                </dd>
              </div>
              <div className="border-b border-[var(--color-border-subtle)] bg-white p-4 sm:border-r sm:border-b-0">
                <dt className="micro-label">Veröffentlicht</dt>
                <dd className="mt-1 text-[13.5px] font-semibold text-[var(--color-text-primary)]">
                  {formatGermanDate(article.createdAt)}
                </dd>
              </div>
              <div className="border-r border-[var(--color-border-subtle)] bg-white p-4">
                <dt className="micro-label">Autor / Dienststelle</dt>
                <dd className="mt-1 truncate text-[13.5px] font-semibold text-[var(--color-text-primary)]">
                  {article.author}
                </dd>
              </div>
              <div className="bg-white p-4">
                <dt className="micro-label">Umfang</dt>
                <dd className="mt-1 text-[13.5px] font-semibold text-[var(--color-text-primary)]">
                  {article.wordCount.toLocaleString("de-DE")} Wörter ·{" "}
                  {article.pageCount} S.
                </dd>
              </div>
            </dl>

            <ArticleActions
              article={article}
              onUpdated={(updated) => setArticle(updated)}
            />

            <section
              aria-label="Akteninhalt"
              className="border border-[var(--color-border-subtle)] border-t-[3px] border-t-[var(--color-primary-navy)] bg-white p-6 sm:p-9"
            >
              <ArticleContent markdown={article.content} />
            </section>

            {article.extractedText && (
              <section
                aria-label="Ausgelesener Dokumenttext"
                className="border border-[var(--color-border-strong)] border-l-4 border-l-[var(--color-accent-gold)] bg-[var(--color-breadcrumb-bg)] p-6 sm:p-8"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-3">
                  <div className="flex items-center gap-2">
                    <FileText
                      className="h-4 w-4 text-[var(--color-primary-navy)]"
                      strokeWidth={2}
                    />
                    <h2 className="editorial-h2 text-[17px]">
                      Indexierter Volltext aus „{article.fileName ?? "Anhang"}“
                    </h2>
                  </div>
                  <span className="font-mono-code text-[12px] text-[var(--color-text-muted)]">
                    {formatBytes(article.fileSize)}
                  </span>
                </div>
                <pre className="whitespace-pre-wrap break-words font-sans text-[14.5px] leading-relaxed text-[var(--color-text-primary)]">
                  {article.extractedText}
                </pre>
              </section>
            )}

            {article.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="micro-label mr-1">Schlagwörter:</span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/?q=${encodeURIComponent(tag)}`}
                    className="pressable rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] px-3 py-1 text-[12.5px] font-medium text-[var(--color-primary-navy)] hover:border-[var(--color-primary-navy)]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            <aside className="flex flex-wrap items-center justify-between gap-2 border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-accent-gold)] bg-[var(--color-banner-light)] px-4 py-3 text-[12.5px] leading-relaxed text-[var(--color-text-muted)]">
              <span>
                <strong className="font-bold text-[var(--color-primary-navy)]">
                  Archivvermerk:
                </strong>{" "}
                Akte {article.docId} aus dem Sachgebiet Jonas Kûhn.
              </span>
              <Link
                href="/disclaimer"
                className="font-bold text-[var(--color-action-teal)] hover:underline"
              >
                Rechtliche Einordnung &amp; Disclaimer →
              </Link>
            </aside>
          </article>

          {related.length > 0 && (
            <section className="mt-12 border-t-2 border-[var(--color-primary-navy)] pt-7">
              <h2 className="editorial-h2 mb-4 text-[20px]">
                Weitere Akten aus dem Verzeichnis
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.docId}
                    href={getDocumentHref(item)}
                    className="dossier-card p-4"
                  >
                    <span className="font-mono-code block truncate text-[11px] font-semibold text-[var(--color-action-teal)]">
                      {item.docId}
                    </span>
                    <h3 className="editorial-h2 mt-1.5 line-clamp-2 text-[15px]">
                      {item.title}
                    </h3>
                    <span className="mt-2 block text-[12px] font-medium text-[var(--color-text-muted)]">
                      {item.category}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
