import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BreadcrumbBar } from "@/components/BreadcrumbBar";
import { PageTitleBar } from "@/components/PageTitleBar";

export default function NotFound() {
  return (
    <>
      <BreadcrumbBar
        items={[
          { label: "Aktenverzeichnis", href: "/" },
          { label: "404 · Nicht gefunden" },
        ]}
      />

      <div className="mx-auto max-w-[1140px] px-4 pb-16 sm:px-6">
        <div className="max-w-2xl">
          <PageTitleBar
            kicker="FEHLER 404 · INTERNATIONAL DEPARTMENT OF FILES"
            title="Aktenzeichen nicht gefunden"
            subtitle="Das angeforderte Dokument existiert nicht im Verzeichnis oder wurde bereits aus dem Bestand entfernt."
            showShareButton={false}
          />

          <div className="mt-4 border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-accent-gold)] bg-[var(--color-breadcrumb-bg)] p-6">
            <p className="text-[14.5px] leading-relaxed text-[var(--color-text-primary)]">
              Prüfen Sie die Schreibweise der PDF-Signatur (z. B.{" "}
              <code className="font-mono-code font-semibold text-[var(--color-primary-navy)]">
                48291037461829-KXQM.pdf
              </code>
              ) oder nutzen Sie die Volltextsuche im Hauptverzeichnis.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/"
                className="pressable inline-flex items-center gap-1.5 rounded-[2px] bg-[var(--color-primary-navy)] px-4 py-2 text-[13.5px] font-bold text-white hover:bg-[var(--color-action-teal)]"
              >
                <span>Zum Aktenverzeichnis</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/veroeffentlichen"
                className="pressable inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-primary-navy)] bg-white px-4 py-2 text-[13.5px] font-bold text-[var(--color-primary-navy)] hover:bg-white/70"
              >
                <span>Neue Akte einreichen</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
