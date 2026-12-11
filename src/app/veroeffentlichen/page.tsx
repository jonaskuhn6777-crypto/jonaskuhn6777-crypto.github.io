import type { Metadata } from "next";
import { BreadcrumbBar } from "@/components/BreadcrumbBar";
import { PageTitleBar } from "@/components/PageTitleBar";
import { PublishForm } from "@/components/PublishForm";

export const metadata: Metadata = {
  title: "Akte einreichen & Dokument hochladen",
  description:
    "Neuen Vorfallsbericht verfassen oder PDF/Textdatei hochladen. Jedes Dokument erhält automatisch eine eindeutige Archivnummer im .pdf-Format und wird im Volltext durchsuchbar.",
  alternates: {
    canonical: "/veroeffentlichen",
  },
};

export default function PublishPage() {
  return (
    <>
      <BreadcrumbBar
        items={[
          { label: "Aktenverzeichnis", href: "/" },
          { label: "Akte einreichen" },
        ]}
      />

      <div className="mx-auto max-w-[1140px] px-4 pb-16 sm:px-6">
        <div className="max-w-3xl">
          <PageTitleBar
            kicker="NEUER ARCHIVEINTRAG · INTERNATIONAL DEPARTMENT OF FILES"
            title="Akte erstellen oder Dokument hochladen"
            subtitle="Jede Einreichung erhält automatisch ein eindeutiges Aktenzeichen (z. B. 74920183649201-KXQM.pdf). Hochgeladene PDF-, Markdown- oder Textdateien werden sofort ausgelesen und für Volltextsuche, Google sowie KI-Crawler bereitgestellt."
          />

          <div className="mt-4 border border-[var(--color-border-subtle)] border-t-[3px] border-t-[var(--color-primary-navy)] bg-white p-6 sm:p-8">
            <PublishForm />
          </div>
        </div>
      </div>
    </>
  );
}
