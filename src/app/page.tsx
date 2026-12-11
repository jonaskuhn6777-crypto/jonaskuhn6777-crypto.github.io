import { Suspense } from "react";
import type { Metadata } from "next";
import { ArchiveExplorer } from "@/components/ArchiveExplorer";
import { BreadcrumbBar } from "@/components/BreadcrumbBar";
import { EditorialHeroSlider } from "@/components/EditorialHeroSlider";
import { PageTitleBar } from "@/components/PageTitleBar";
import {
  computeArchiveStatsFromList,
  getInitialSeedArticles,
} from "@/lib/articles-data";
import { buildCollectionJsonLd, getSiteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "International Department of FILES — Aktenverzeichnis Jonas Kûhn",
  description:
    "Volltextdurchsuchbares Akten- und Dokumentenverzeichnis des International Department of FILES für Berichte, Protokolle und den gesammelten Schnickschnack von Jonas Kûhn.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const seedArticles = getInitialSeedArticles().sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const stats = computeArchiveStatsFromList(seedArticles);
  const featured = seedArticles.slice(0, 3);
  const siteUrl = getSiteUrl();
  const collectionJsonLd = buildCollectionJsonLd(siteUrl, seedArticles);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      <BreadcrumbBar items={[{ label: "Aktenverzeichnis" }]} />

      <div className="mx-auto max-w-[1140px] px-4 pb-12 sm:px-6">
        <PageTitleBar
          kicker="SACHGEBIET JONAS KÛHN · INTERNATIONAL DEPARTMENT OF FILES"
          title="Akten- & Dokumentenverzeichnis"
          subtitle="Zentrale Publikations- und Suchplattform für Vorfallsberichte, Protokolle und eingereichte PDF-Dokumente. Jeder Vorgang erhält automatisch ein eindeutiges .pdf-Aktenzeichen und wird vollständig indexiert."
        />

        <div className="mb-10">
          <EditorialHeroSlider featured={featured} />
        </div>

        <Suspense
          fallback={
            <div className="border border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] p-6 text-[14px] text-[var(--color-text-muted)]">
              Aktenverzeichnis wird geladen…
            </div>
          }
        >
          <ArchiveExplorer
            initialArticles={seedArticles}
            initialStats={stats}
          />
        </Suspense>
      </div>
    </>
  );
}
