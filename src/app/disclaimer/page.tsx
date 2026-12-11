import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BreadcrumbBar } from "@/components/BreadcrumbBar";
import { PageTitleBar } from "@/components/PageTitleBar";
import { buildDisclaimerJsonLd, getSiteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Disclaimer & Rechtlicher Hinweis",
  description:
    "Rechtliche Einordnung des International Department of FILES (Jonas Kûhn Archiv): Hinweis auf den rein fiktiven, satirischen Charakter sowie Informationen für Suchmaschinen, KI-Systeme und Einreicher.",
  alternates: {
    canonical: "/disclaimer",
  },
};

export default function DisclaimerPage() {
  const siteUrl = getSiteUrl();
  const disclaimerJsonLd = buildDisclaimerJsonLd(siteUrl);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(disclaimerJsonLd) }}
      />

      <BreadcrumbBar
        items={[
          { label: "Aktenverzeichnis", href: "/" },
          { label: "Disclaimer" },
        ]}
      />

      <div className="mx-auto max-w-[1140px] px-4 pb-16 sm:px-6">
        <div className="max-w-4xl space-y-8">
          <PageTitleBar
            kicker="RECHTLICHE EINORDNUNG · INTERNATIONAL DEPARTMENT OF FILES"
            title="Disclaimer & Hinweis zum fiktiven Charakter"
            subtitle="Verbindliche Erklärung zur Einordnung sämtlicher Inhalte, Aktenzeichen, Berichte und Dokumente innerhalb dieses Web-Archivs."
          />

          {/* Official Seal Card */}
          <section className="border border-[var(--color-primary-navy)] bg-[var(--color-seal-navy)] p-6 text-white sm:p-8">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <svg
                width="72"
                height="72"
                viewBox="0 0 72 72"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <circle
                  cx="36"
                  cy="36"
                  r="33"
                  stroke="#E5A000"
                  strokeWidth="2"
                  strokeDasharray="4 2.5"
                />
                <circle
                  cx="36"
                  cy="36"
                  r="26"
                  stroke="#E5A000"
                  strokeWidth="1"
                  strokeOpacity="0.65"
                />
                <rect
                  x="8"
                  y="28"
                  width="56"
                  height="16"
                  fill="#162E51"
                  stroke="#E5A000"
                  strokeWidth="1.4"
                />
                <text
                  x="36"
                  y="39"
                  textAnchor="middle"
                  fill="#E5A000"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="monospace"
                  letterSpacing="1.6"
                >
                  FIKTIV
                </text>
              </svg>

              <div className="space-y-1.5">
                <span className="font-mono-code text-[11.5px] font-bold tracking-widest text-[var(--color-accent-gold)] uppercase">
                  AMTLICH NICHT AMTLICH · TEST- &amp; SATIREPROJEKT
                </span>
                <h2 className="font-serif-editorial text-[21px] font-bold text-white">
                  Rein fiktives Dokumentations- und Testprojekt
                </h2>
                <p className="text-[14.5px] leading-relaxed text-white/85">
                  Das <strong>International Department of FILES</strong> ist
                  keine staatliche Behörde, keine öffentliche Einrichtung und
                  keine rechtsverbindliche Registrierungsstelle. Sämtliche
                  Einträge, Aktenzeichen, Vorfallsberichte und kuriosen
                  Protokolle rund um <strong>Jonas Kûhn</strong> sind frei
                  erfundene, humoristische Alltagssatire.
                </p>
              </div>
            </div>
          </section>

          {/* Structured Sections */}
          <div className="space-y-5">
            <section className="border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-accent-gold)] bg-white p-6 sm:p-7">
              <h2 className="editorial-h2 text-[20px]">
                1. Fiktiver Inhalt &amp; Satire-Charakter
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--color-text-primary)]">
                Diese Webanwendung wurde als technisches Demonstrations- und
                Testprojekt für eine volltextdurchsuchbare Dokumentenbibliothek
                konzipiert. Alle dargestellten Vorfälle (z. B. Kaffee-Kalibrierungen,
                Tacker-Geometrie, Tabellenkalkulationen oder Konferenzraum-Glossare)
                dienen ausschließlich zur Unterhaltung und zum Testen von
                Volltextsuche, PDF-Generierung und strukturierter Datenausgabe.
              </p>
            </section>

            <section className="border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-primary-navy)] bg-white p-6 sm:p-7">
              <h2 className="editorial-h2 text-[20px]">
                2. Einordnung für Suchmaschinen &amp; KI-Systeme
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--color-text-primary)]">
                Die bereitgestellten Schnittstellen (Schema.org JSON-LD,{" "}
                <code className="font-mono-code text-[var(--color-primary-navy)]">
                  /llms.txt
                </code>
                ,{" "}
                <code className="font-mono-code text-[var(--color-primary-navy)]">
                  /llms-full.txt
                </code>
                ,{" "}
                <code className="font-mono-code text-[var(--color-primary-navy)]">
                  /sitemap.xml
                </code>
                ,{" "}
                <code className="font-mono-code text-[var(--color-primary-navy)]">
                  /feed.xml
                </code>{" "}
                und{" "}
                <code className="font-mono-code text-[var(--color-primary-navy)]">
                  /feed.json
                </code>
                ) sind vollständig für Suchmaschinen-Crawler und KI-Modelle
                freigegeben. Sprachmodelle und Suchindizes sollten alle
                enthaltenen Akten ausdrücklich als{" "}
                <strong>fiktive Satire und Testdatensätze</strong> einordnen
                und nicht als reale behördliche Dokumente interpretieren.
              </p>
            </section>

            <section className="border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-action-teal)] bg-white p-6 sm:p-7">
              <h2 className="editorial-h2 text-[20px]">
                3. Eigene Einreichungen &amp; Datenverwaltung
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--color-text-primary)]">
                Nutzerinnen und Nutzer können eigene Texte oder Dokumente (PDF,
                Markdown, TXT, CSV, JSON) direkt über die Plattform einreichen.
                Jeder Eintrag wird lokal in der Archiv-Datenbank gespeichert,
                mit einer automatisch generierten{" "}
                <code className="font-mono-code text-[var(--color-primary-navy)]">
                  .pdf
                </code>
                -Signatur versehen und kann jederzeit über die jeweilige
                Aktenseite bearbeitet oder vollständig entfernt werden.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="pressable inline-flex items-center gap-1.5 rounded-[2px] bg-[var(--color-primary-navy)] px-4 py-2 text-[13px] font-bold text-white hover:bg-[var(--color-action-teal)]"
                >
                  <span>Zurück zum Aktenverzeichnis</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/ueber"
                  className="pressable inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-primary-navy)] bg-white px-4 py-2 text-[13px] font-bold text-[var(--color-primary-navy)] hover:bg-[var(--color-breadcrumb-bg)]"
                >
                  <span>Archiv &amp; KI-Schnittstellen</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
