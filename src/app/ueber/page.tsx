import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { BreadcrumbBar } from "@/components/BreadcrumbBar";
import { PageTitleBar } from "@/components/PageTitleBar";
import {
  computeArchiveStatsFromList,
  getInitialSeedArticles,
} from "@/lib/articles-data";

export const metadata: Metadata = {
  title: "Archivsystem, SEO & KI-Schnittstellen",
  description:
    "Übersicht über die Signaturvergabe, Volltextsuche, PDF-Extraktion sowie alle maschinenlesbaren Endpunkte (robots.txt, sitemap.xml, llms.txt, llms-full.txt, feed.json, JSON-LD).",
  alternates: {
    canonical: "/ueber/",
  },
};

const ENDPOINTS = [
  {
    path: "/llms.txt",
    title: "LLMs.txt Verzeichnis",
    desc: "Strukturierter Markdown-Index für Sprachmodelle und KI-Agenten (llmstxt.org).",
  },
  {
    path: "/.well-known/llms.txt",
    title: "Well-Known LLMs.txt Alias",
    desc: "Standardisierter Well-Known-Pfad für automatische LLM-Erkennung.",
  },
  {
    path: "/llms-full.txt",
    title: "LLMs Full-Text Export",
    desc: "Kompletter Volltext aller archivierten Artikel.",
  },
  {
    path: "/sitemap.xml",
    title: "XML-Sitemap",
    desc: "Sitemap mit allen HTML-, Markdown- und PDF-Dokumenten.",
  },
  {
    path: "/robots.txt",
    title: "Crawler-Freigabe (robots.txt)",
    desc: "Explizite Freigabe für Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Applebot u. a.",
  },
  {
    path: "/feed.xml",
    title: "RSS 2.0 Feed",
    desc: "Chronologischer Newsfeed aller Dokumente.",
  },
  {
    path: "/feed.json",
    title: "JSON Feed 1.1",
    desc: "Strukturierter JSON-Feed mit Volltext, Schlagwörtern und PDF-Anhängen.",
  },
  {
    path: "/disclaimer/",
    title: "Disclaimer & Einordnung",
    desc: "Rechtlicher Hinweis zum fiktiven und satirischen Charakter des Archivs.",
  },
];

export default function AboutPage() {
  const stats = computeArchiveStatsFromList(getInitialSeedArticles());

  return (
    <>
      <BreadcrumbBar
        items={[
          { label: "Aktenverzeichnis", href: "/" },
          { label: "Archiv & KI-Schnittstellen" },
        ]}
      />

      <div className="mx-auto max-w-[1140px] px-4 pb-16 sm:px-6">
        <div className="max-w-4xl space-y-8">
          <PageTitleBar
            kicker="ARCHITEKTUR & INDEXIERUNG · IDF"
            title="Behördliches Archiv für Mensch, Suche & KI"
            subtitle="Das Informationssystem des International Department of FILES dokumentiert Vorgänge rund um Jonas Kûhn und kombiniert strikte Informationsarchitektur mit maximaler Auffindbarkeit für Suchmaschinen und KI-Systeme."
          />

          <section className="border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-accent-gold)] bg-white p-6 sm:p-8">
            <h2 className="editorial-h2 text-[22px]">
              Funktionsweise der Bibliothek
            </h2>
            <dl className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="border-t border-[var(--color-border-subtle)] pt-3">
                <dt className="micro-label">Automatische Signatur</dt>
                <dd className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--color-text-muted)]">
                  Jede neue Akte und jeder Datei-Upload erhält eine
                  kryptografisch erzeugte Nummer aus 14 Ziffern, einem
                  Bindestrich und 4 Großbuchstaben plus{" "}
                  <code className="font-mono-code text-[var(--color-primary-navy)]">
                    .pdf
                  </code>{" "}
                  (z. B.{" "}
                  <code className="font-mono-code font-semibold text-[var(--color-action-teal)]">
                    48291037461829-KXQM.pdf
                  </code>
                  ).
                </dd>
              </div>
              <div className="border-t border-[var(--color-border-subtle)] pt-3">
                <dt className="micro-label">Volltextsuche &amp; PDF-Extraktion</dt>
                <dd className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--color-text-muted)]">
                  Durchsucht Titel, Kurzfassungen, Markdown-Texte, Schlagwörter,
                  Aktenzeichen sowie den Inhalt hochgeladener PDFs diakritik-tolerant
                  (z. B. findet <em>Kuhn</em> auch <em>Kûhn</em>).
                </dd>
              </div>
              <div className="border-t border-[var(--color-border-subtle)] pt-3">
                <dt className="micro-label">Kuratierter Basisbestand</dt>
                <dd className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--color-text-muted)]">
                  Der feste Archiv-Grundbestand umfasst{" "}
                  <strong className="text-[var(--color-primary-navy)]">
                    {stats.totalArticles} Dokumente
                  </strong>{" "}
                  mit{" "}
                  <strong className="text-[var(--color-primary-navy)]">
                    {stats.totalWords.toLocaleString("de-DE")} indexierten
                    Wörtern
                  </strong>{" "}
                  und wird im Browser lokal erweitert.
                </dd>
              </div>
              <div className="border-t border-[var(--color-border-subtle)] pt-3">
                <dt className="micro-label">Strukturierte Daten</dt>
                <dd className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--color-text-muted)]">
                  Alle Katalog- und Dokumentseiten werden statisch vor-gerendert
                  und liefern Schema.org JSON-LD (
                  <code className="font-mono-code">WebSite</code>,{" "}
                  <code className="font-mono-code">CollectionPage</code>,{" "}
                  <code className="font-mono-code">Article</code> &amp;{" "}
                  <code className="font-mono-code">DigitalDocument</code>) sowie
                  OpenGraph-Metadaten.
                </dd>
              </div>
            </dl>
          </section>

          <section className="border border-[var(--color-border-subtle)] border-t-[3px] border-t-[var(--color-primary-navy)] bg-white p-6 sm:p-8">
            <h2 className="editorial-h2 text-[22px]">
              SEO- &amp; KI-Endpunkte (Live)
            </h2>
            <p className="mt-2 text-[14.5px] text-[var(--color-text-muted)]">
              Alle maschinenlesbaren Schnittstellen für Suchmaschinen und KI-Bots:
            </p>

            <div className="mt-5 divide-y divide-[var(--color-border-subtle)]">
              {ENDPOINTS.map((ep) => (
                <div
                  key={ep.path}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h3 className="text-[15px] font-bold text-[var(--color-primary-navy)]">
                      {ep.title}
                    </h3>
                    <p className="text-[13.5px] text-[var(--color-text-muted)]">
                      {ep.desc}
                    </p>
                  </div>
                  <a
                    href={ep.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex shrink-0 items-center gap-1.5 self-start rounded-[2px] border border-[var(--color-primary-navy)] bg-[var(--color-breadcrumb-bg)] px-3.5 py-1.5 font-mono-code text-[12px] font-semibold text-[var(--color-primary-navy)] hover:bg-[var(--color-primary-navy)] hover:text-white sm:self-center"
                  >
                    <span>{ep.path}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
