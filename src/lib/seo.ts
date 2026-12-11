import type { ArticleRecord } from "./articles-data";

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    "https://jonaskuhn6777-crypto.github.io";
  return configured.replace(/\/+$/, "");
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildWebSiteJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "International Department of FILES — Jonas Kûhn Archiv",
    alternateName: [
      "Jonas Kûhn Archiv",
      "Jonas Kühn Archiv",
      "IDF Aktenverzeichnis",
    ],
    description:
      "Volltextdurchsuchbare Dokumenten- und Artikelbibliothek des International Department of FILES für Berichte, Protokolle und den gesammelten Schnickschnack von Jonas Kûhn.",
    inLanguage: "de-DE",
    url: `${siteUrl}/`,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    publisher: {
      "@type": "Organization",
      name: "International Department of FILES",
      url: `${siteUrl}/`,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/brand/idf-seal.png`,
      },
      publishingPrinciples: `${siteUrl}/disclaimer/`,
    },
  };
}

export function buildCollectionJsonLd(
  siteUrl: string,
  articles: ArticleRecord[],
) {
  return {
    "@context": "https://schema.org",
    "@type": ["CollectionPage", "DataCatalog"],
    "@id": `${siteUrl}/#collection`,
    name: "International Department of FILES — Aktenverzeichnis Jonas Kûhn",
    description:
      "Strukturiertes, volltextindexiertes Verzeichnis von Berichten, Protokollen und PDF-Dokumenten zu Jonas Kûhn.",
    inLanguage: "de-DE",
    url: `${siteUrl}/`,
    publishingPrinciples: `${siteUrl}/disclaimer/`,
    dataset: {
      "@type": "Dataset",
      name: "Jonas Kûhn Akten- und Dokumentenbestand",
      description:
        "Offen abrufbarer Dokumentenbestand inklusive Volltext, Aktenzeichen und PDF-Downloads.",
      license: `${siteUrl}/disclaimer/`,
      distribution: [
        {
          "@type": "DataDownload",
          encodingFormat: "text/plain",
          contentUrl: `${siteUrl}/llms.txt`,
        },
        {
          "@type": "DataDownload",
          encodingFormat: "text/plain",
          contentUrl: `${siteUrl}/llms-full.txt`,
        },
        {
          "@type": "DataDownload",
          encodingFormat: "application/feed+json",
          contentUrl: `${siteUrl}/feed.json`,
        },
        {
          "@type": "DataDownload",
          encodingFormat: "application/rss+xml",
          contentUrl: `${siteUrl}/feed.xml`,
        },
      ],
    },
    about: {
      "@type": "Person",
      name: "Jonas Kûhn",
      alternateName: "Jonas Kühn",
      description:
        "Gegenstand der satirisch-fiktiven Dokumenten- und Aktenbibliothek des International Department of FILES.",
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/dokument/${encodeURIComponent(article.docId)}/`,
        name: `${article.title} (${article.docId})`,
      })),
    },
  };
}

export function buildArticleJsonLd(siteUrl: string, article: ArticleRecord) {
  const encodedId = encodeURIComponent(article.docId);
  const articleUrl = `${siteUrl}/dokument/${encodedId}/`;
  const downloadUrl = `${siteUrl}/pdfs/${encodedId}`;
  const rawUrl = `${siteUrl}/raw/${encodedId}.md`;
  const fullBody = [article.content, article.extractedText]
    .filter(Boolean)
    .join("\n\n");

  return {
    "@context": "https://schema.org",
    "@type": ["Article", "DigitalDocument"],
    "@id": articleUrl,
    mainEntityOfPage: articleUrl,
    identifier: article.docId,
    headline: article.title,
    name: `${article.title} (${article.docId})`,
    description: article.summary,
    articleSection: article.category,
    articleBody: fullBody,
    keywords: [article.docId, article.category, "Jonas Kûhn", ...article.tags].join(", "),
    inLanguage: "de-DE",
    datePublished: article.createdAt,
    dateModified: article.updatedAt,
    dateCreated: article.incidentDate,
    wordCount: article.wordCount,
    encodingFormat: "application/pdf",
    url: articleUrl,
    contentUrl: downloadUrl,
    sameAs: rawUrl,
    isAccessibleForFree: true,
    publishingPrinciples: `${siteUrl}/disclaimer/`,
    author: {
      "@type": "Person",
      name: article.author,
    },
    about: {
      "@type": "Person",
      name: "Jonas Kûhn",
      alternateName: "Jonas Kühn",
    },
    publisher: {
      "@type": "Organization",
      name: "International Department of FILES",
      url: `${siteUrl}/`,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/brand/idf-seal.png`,
      },
    },
  };
}

export function buildDisclaimerJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}/disclaimer/`,
    url: `${siteUrl}/disclaimer/`,
    name: "Disclaimer & Rechtlicher Hinweis — International Department of FILES",
    description:
      "Hinweis zum rein fiktiven und satirischen Charakter aller Akten, Berichte und Dokumente rund um Jonas Kûhn.",
    inLanguage: "de-DE",
    isPartOf: {
      "@id": `${siteUrl}/#website`,
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildArticleMarkdown(
  siteUrl: string,
  article: ArticleRecord,
): string {
  const encodedId = encodeURIComponent(article.docId);
  const docUrl = `${siteUrl}/dokument/${encodedId}/`;
  const pdfUrl = `${siteUrl}/pdfs/${encodedId}`;

  const lines = [
    `# ${article.title}`,
    "",
    `- **Aktenzeichen:** \`${article.docId}\``,
    `- **Kategorie:** ${article.category}`,
    `- **Vorfalldatum:** ${article.incidentDate}`,
    `- **Veröffentlicht:** ${article.createdAt}`,
    `- **Autor / Dienststelle:** ${article.author}`,
    `- **Schlagwörter:** ${article.tags.join(", ") || "—"}`,
    `- **Web-Ansicht:** ${docUrl}`,
    `- **PDF-Datei:** ${pdfUrl}`,
    `- **Einordnung / Disclaimer:** ${siteUrl}/disclaimer/`,
    "",
    "## Kurzfassung",
    "",
    article.summary,
    "",
    "## Inhalt",
    "",
    article.content,
  ];

  if (article.extractedText) {
    lines.push(
      "",
      `## Ausgelesener Dokumenttext (${article.fileName ?? "Upload"})`,
      "",
      article.extractedText,
    );
  }

  return lines.join("\n");
}
