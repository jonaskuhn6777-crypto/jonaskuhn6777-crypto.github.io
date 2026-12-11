"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BreadcrumbBar } from "@/components/BreadcrumbBar";
import { DocumentDetailView } from "@/components/DocumentDetailView";
import { PageTitleBar } from "@/components/PageTitleBar";
import type { ArticleRecord } from "@/lib/articles-data";
import { getClientArticleByDocId, loadAllArticles } from "@/lib/client-store";

function LocalDocumentResolver() {
  const searchParams = useSearchParams();
  const docId = searchParams.get("id") ?? "";

  const [state, setState] = useState<{
    loading: boolean;
    article: ArticleRecord | null;
    related: ArticleRecord[];
  }>({ loading: true, article: null, related: [] });

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!docId) {
        if (active) setState({ loading: false, article: null, related: [] });
        return;
      }
      const found = await getClientArticleByDocId(docId);
      const all = await loadAllArticles();
      if (!active) return;
      const related = all
        .filter((a) => a.docId !== docId)
        .slice(0, 3);
      setState({ loading: false, article: found, related });
    })();
    return () => {
      active = false;
    };
  }, [docId]);

  if (state.loading) {
    return (
      <>
        <BreadcrumbBar
          items={[
            { label: "Aktenverzeichnis", href: "/" },
            { label: "Dokument wird geladen" },
          ]}
        />
        <div className="mx-auto max-w-[1140px] px-4 py-12 sm:px-6">
          <div className="border border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] p-6 text-[14px] text-[var(--color-text-muted)]">
            Akte wird aus dem lokalen Archiv geladen…
          </div>
        </div>
      </>
    );
  }

  if (!state.article) {
    return (
      <>
        <BreadcrumbBar
          items={[
            { label: "Aktenverzeichnis", href: "/" },
            { label: "Nicht gefunden" },
          ]}
        />
        <div className="mx-auto max-w-[1140px] px-4 pb-16 sm:px-6">
          <div className="max-w-2xl">
            <PageTitleBar
              kicker="AKTENANFRAGE · INTERNATIONAL DEPARTMENT OF FILES"
              title="Akte nicht im Browser-Speicher gefunden"
              subtitle="Diese Akte wurde in diesem Browser nicht hinterlegt oder bereits entfernt."
              showShareButton={false}
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/"
                className="pressable inline-flex items-center gap-1.5 rounded-[2px] bg-[var(--color-primary-navy)] px-4 py-2 text-[13.5px] font-bold text-white"
              >
                <span>Zum Aktenverzeichnis</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/veroeffentlichen/"
                className="pressable inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-primary-navy)] bg-white px-4 py-2 text-[13.5px] font-bold text-[var(--color-primary-navy)]"
              >
                <span>Neue Akte einreichen</span>
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <DocumentDetailView
      initialArticle={state.article}
      initialRelated={state.related}
    />
  );
}

export default function LocalDocumentPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1140px] px-4 py-12 sm:px-6">
          <div className="border border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] p-6 text-[14px] text-[var(--color-text-muted)]">
            Akte wird geladen…
          </div>
        </div>
      }
    >
      <LocalDocumentResolver />
    </Suspense>
  );
}
