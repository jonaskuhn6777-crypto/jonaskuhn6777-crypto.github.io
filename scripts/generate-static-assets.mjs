import fs from "node:fs";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  "https://jonaskuhn6777-crypto.github.io"
).replace(/\/+$/, "");

const seedArticles = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "lib", "seed-articles.json"), "utf-8"),
);

function countWords(title, summary, content) {
  return `${title} ${summary} ${content}`.trim().split(/\s+/).filter(Boolean).length;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toWinAnsiSafe(input) {
  return String(input)
    .replace(/[„“”]/g, '"')
    .replace(/[‚‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/•/g, "-")
    .replace(/→/g, "->")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, " ");
}

function wrapText(text, font, fontSize, maxWidth) {
  const lines = [];
  const paragraphs = toWinAnsiSafe(text).split(/\r?\n/);

  for (const rawParagraph of paragraphs) {
    const trimmed = rawParagraph.trim();
    if (!trimmed) {
      lines.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = "";
    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
  }
  return lines;
}

function stripMarkdownSyntax(markdown) {
  return markdown
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^>\s?/gm, '"')
    .trim();
}

async function generatePdfBytes(article) {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(toWinAnsiSafe(`${article.title} (${article.docId})`));
  pdfDoc.setAuthor(toWinAnsiSafe(article.author));
  pdfDoc.setSubject(toWinAnsiSafe(`Jonas Kûhn Archiv — ${article.category}`));
  pdfDoc.setKeywords([article.docId, article.category, ...article.tags].map(toWinAnsiSafe));

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontMono = await pdfDoc.embedFont(StandardFonts.CourierBold);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 56;
  const topY = pageHeight - 56;
  const bottomY = 56;
  const maxWidth = pageWidth - marginX * 2;

  const ink = rgb(0.11, 0.11, 0.11);
  const navy = rgb(0.086, 0.18, 0.318);
  const gold = rgb(0.898, 0.627, 0);
  const muted = rgb(0.34, 0.36, 0.4);
  const hairline = rgb(0.87, 0.88, 0.89);

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = topY;

  const ensureSpace = (neededHeight) => {
    if (y - neededHeight < bottomY) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = topY;
    }
  };

  page.drawText("INTERNATIONAL DEPARTMENT OF FILES  |  JONAS KUHN ARCHIV", {
    x: marginX,
    y,
    size: 8.5,
    font: fontBold,
    color: navy,
  });
  y -= 18;

  page.drawText(`AKTENZEICHEN: ${toWinAnsiSafe(article.docId)}`, {
    x: marginX,
    y,
    size: 11,
    font: fontMono,
    color: navy,
  });
  y -= 24;

  for (const line of wrapText(article.title, fontBold, 20, maxWidth)) {
    ensureSpace(26);
    page.drawText(line, { x: marginX, y, size: 20, font: fontBold, color: navy });
    y -= 25;
  }
  y -= 4;

  const metaLine = `Kategorie: ${article.category}   |   Vorfall: ${article.incidentDate}   |   Autor: ${article.author}`;
  for (const line of wrapText(metaLine, fontRegular, 9.5, maxWidth)) {
    page.drawText(line, { x: marginX, y, size: 9.5, font: fontRegular, color: muted });
    y -= 14;
  }

  y -= 6;
  page.drawLine({
    start: { x: marginX, y },
    end: { x: pageWidth - marginX, y },
    thickness: 2,
    color: gold,
  });
  y -= 20;

  if (article.summary) {
    for (const line of wrapText(article.summary, fontBold, 11, maxWidth)) {
      ensureSpace(16);
      page.drawText(line, { x: marginX, y, size: 11, font: fontBold, color: ink });
      y -= 16;
    }
    y -= 10;
  }

  const rawLines = toWinAnsiSafe(stripMarkdownSyntax(article.content)).split(/\r?\n/);
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      y -= 8;
      continue;
    }
    if (trimmed.startsWith("## ") || trimmed.startsWith("### ")) {
      const headingText = trimmed.replace(/^#{2,3}\s+/, "");
      y -= 6;
      for (const l of wrapText(headingText, fontBold, 13, maxWidth)) {
        ensureSpace(20);
        page.drawText(l, { x: marginX, y, size: 13, font: fontBold, color: ink });
        y -= 18;
      }
      y -= 2;
      continue;
    }
    for (const l of wrapText(trimmed, fontRegular, 10.5, maxWidth)) {
      ensureSpace(15);
      page.drawText(l, { x: marginX, y, size: 10.5, font: fontRegular, color: ink });
      y -= 15;
    }
  }

  const pages = pdfDoc.getPages();
  pages.forEach((p, idx) => {
    p.drawLine({
      start: { x: marginX, y: 38 },
      end: { x: pageWidth - marginX, y: 38 },
      thickness: 0.5,
      color: hairline,
    });
    p.drawText(toWinAnsiSafe(`${article.docId}  |  Seite ${idx + 1} von ${pages.length}`), {
      x: marginX,
      y: 24,
      size: 8.5,
      font: fontRegular,
      color: muted,
    });
  });

  return pdfDoc.save();
}

function buildArticleMarkdown(article) {
  const encodedId = encodeURIComponent(article.docId);
  const docUrl = `${SITE_URL}/dokument/${encodedId}/`;
  const pdfUrl = `${SITE_URL}/pdfs/${encodedId}`;
  return [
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
    `- **Einordnung / Disclaimer:** ${SITE_URL}/disclaimer/`,
    "",
    "## Kurzfassung",
    "",
    article.summary,
    "",
    "## Inhalt",
    "",
    article.content,
  ].join("\n");
}

async function main() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.mkdirSync(path.join(PUBLIC_DIR, ".well-known"), { recursive: true });
  fs.mkdirSync(path.join(PUBLIC_DIR, "pdfs"), { recursive: true });
  fs.mkdirSync(path.join(PUBLIC_DIR, "raw"), { recursive: true });

  // .nojekyll ensures GitHub Pages serves _next/ static assets
  fs.writeFileSync(path.join(PUBLIC_DIR, ".nojekyll"), "");

  // Generate PDFs and Raw Markdown for every seed dossier
  for (const article of seedArticles) {
    const pdfBytes = await generatePdfBytes(article);
    fs.writeFileSync(path.join(PUBLIC_DIR, "pdfs", article.docId), Buffer.from(pdfBytes));
    fs.writeFileSync(
      path.join(PUBLIC_DIR, "raw", `${article.docId}.md`),
      buildArticleMarkdown(article) + "\n",
      "utf-8",
    );
  }

  // robots.txt
  const bots = [
    "*",
    "Googlebot",
    "Google-Extended",
    "GoogleOther",
    "Bingbot",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-Web",
    "Claude-SearchBot",
    "anthropic-ai",
    "PerplexityBot",
    "Perplexity-User",
    "Applebot",
    "Applebot-Extended",
    "Meta-ExternalAgent",
    "Meta-ExternalFetcher",
    "Amazonbot",
    "DuckAssistBot",
    "YouBot",
    "CCBot",
    "Bytespider",
    "MistralAI-User",
  ];
  const robotsTxt =
    bots.map((b) => `User-agent: ${b}\nAllow: /`).join("\n\n") +
    `\n\nSitemap: ${SITE_URL}/sitemap.xml\nHost: ${SITE_URL}\n`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "robots.txt"), robotsTxt, "utf-8");

  // llms.txt & .well-known/llms.txt
  const llmsLines = [
    "# International Department of FILES — Jonas Kûhn Archiv",
    "",
    `> Volltextdurchsuchbare Dokumenten- und Artikelbibliothek zu Berichten, Protokollen und dem gesammelten Schnickschnack von Jonas Kûhn. Einordnung siehe ${SITE_URL}/disclaimer/ (fiktives Satire- und Testarchiv).`,
    "",
    "Alle Dokumente besitzen eine automatisch vergebene, eindeutige Archivnummer im Format `<14-stellige-Zahl>-<4-Buchstaben>.pdf` und sind vollständig als HTML, PDF, JSON Feed und Markdown abrufbar.",
    "",
    "## Zentrale Endpunkte",
    "",
    `- [Aktenverzeichnis & Volltextsuche](${SITE_URL}/): Hauptseite mit Suche über Titel, Inhalte, Dokumenttexte und PDF-Signaturen`,
    `- [Akte einreichen / Dokument hochladen](${SITE_URL}/veroeffentlichen/): Formular & Drag-and-Drop-Upload für PDF, TXT, MD, CSV, JSON`,
    `- [Archiv & KI-Schnittstellen](${SITE_URL}/ueber/): Dokumentation der SEO-, JSON-LD- und LLM-Endpunkte`,
    `- [Disclaimer & Einordnung](${SITE_URL}/disclaimer/): Rechtlicher Hinweis zum fiktiven und satirischen Charakter des Archivs`,
    `- [Volltext-Export für KIs](${SITE_URL}/llms-full.txt): Kompletter Volltext aller archivierten Artikel`,
    `- [JSON Feed 1.1](${SITE_URL}/feed.json): Maschinenlesbarer JSON-Feed mit Volltext und PDF-Anhängen`,
    `- [RSS-Feed](${SITE_URL}/feed.xml): Aktuelle Einträge als RSS 2.0`,
    `- [Sitemap](${SITE_URL}/sitemap.xml): XML-Sitemap aller Dokumente`,
    "",
    `## Archivierte Dokumente (${seedArticles.length})`,
    "",
    ...seedArticles.map((a) => {
      const id = encodeURIComponent(a.docId);
      return `- [${a.title} (${a.docId})](${SITE_URL}/dokument/${id}/) — ${a.category}, ${a.incidentDate}: ${a.summary} ([Markdown](${SITE_URL}/raw/${id}.md), [PDF](${SITE_URL}/pdfs/${id}))`;
    }),
  ].join("\n") + "\n";

  fs.writeFileSync(path.join(PUBLIC_DIR, "llms.txt"), llmsLines, "utf-8");
  fs.writeFileSync(
    path.join(PUBLIC_DIR, ".well-known", "llms.txt"),
    llmsLines,
    "utf-8",
  );

  // llms-full.txt
  const llmsFull = [
    "# International Department of FILES — Volltext-Export für Suchmaschinen und KI-Systeme",
    "",
    `Einordnung: Rein fiktives Satire- und Testprojekt zu Jonas Kûhn (Details unter ${SITE_URL}/disclaimer/).`,
    `Quelle: ${SITE_URL}/`,
    `Anzahl Dokumente: ${seedArticles.length}`,
    "",
    "---",
    "",
    seedArticles.map(buildArticleMarkdown).join("\n\n---\n\n"),
    "",
  ].join("\n");
  fs.writeFileSync(path.join(PUBLIC_DIR, "llms-full.txt"), llmsFull, "utf-8");

  // feed.xml
  const rssItems = seedArticles
    .map((a) => {
      const link = `${SITE_URL}/dokument/${encodeURIComponent(a.docId)}/`;
      return [
        "    <item>",
        `      <title>${escapeXml(`${a.title} (${a.docId})`)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${escapeXml(new Date(a.createdAt).toUTCString())}</pubDate>`,
        `      <category>${escapeXml(a.category)}</category>`,
        `      <description>${escapeXml(a.summary)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>International Department of FILES — Jonas Kûhn Archiv</title>
    <link>${escapeXml(`${SITE_URL}/`)}</link>
    <description>Akten-, Vorfalls- und Dokumentenverzeichnis des International Department of FILES (Sachgebiet Jonas Kûhn).</description>
    <language>de-de</language>
    <atom:link href="${escapeXml(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml" />
${rssItems}
  </channel>
</rss>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "feed.xml"), rssXml, "utf-8");

  // feed.json
  const jsonFeed = {
    version: "https://jsonfeed.org/version/1.1",
    title: "International Department of FILES — Jonas Kûhn Archiv",
    home_page_url: `${SITE_URL}/`,
    feed_url: `${SITE_URL}/feed.json`,
    description:
      "Volltextdurchsuchbare Dokumentenbibliothek des International Department of FILES (Sachgebiet Jonas Kûhn).",
    language: "de-DE",
    icon: `${SITE_URL}/icon.png`,
    favicon: `${SITE_URL}/icon.png`,
    items: seedArticles.map((a) => {
      const id = encodeURIComponent(a.docId);
      return {
        id: a.docId,
        url: `${SITE_URL}/dokument/${id}/`,
        title: `${a.title} (${a.docId})`,
        summary: a.summary,
        content_text: a.content,
        date_published: a.createdAt,
        date_modified: a.createdAt,
        authors: [{ name: a.author }],
        tags: [a.category, ...a.tags],
        attachments: [
          {
            url: `${SITE_URL}/pdfs/${id}`,
            mime_type: "application/pdf",
            title: a.docId,
          },
        ],
      };
    }),
  };
  fs.writeFileSync(
    path.join(PUBLIC_DIR, "feed.json"),
    JSON.stringify(jsonFeed, null, 2) + "\n",
    "utf-8",
  );

  // manifest.webmanifest
  const manifest = {
    name: "International Department of FILES — Jonas Kûhn Archiv",
    short_name: "IDF Files",
    description:
      "Volltextdurchsuchbares Akten- und Dokumentenarchiv des International Department of FILES (Sachgebiet Jonas Kûhn).",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#162E51",
    lang: "de",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/idf-seal.png", sizes: "460x460", type: "image/png" },
    ],
  };
  fs.writeFileSync(
    path.join(PUBLIC_DIR, "manifest.webmanifest"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf-8",
  );

  // sitemap.xml & sitemap_index.xml
  const nowIso = new Date().toISOString();
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: nowIso, changefreq: "daily", priority: "1.0" },
    { loc: `${SITE_URL}/veroeffentlichen/`, lastmod: nowIso, changefreq: "weekly", priority: "0.75" },
    { loc: `${SITE_URL}/ueber/`, lastmod: nowIso, changefreq: "weekly", priority: "0.65" },
    { loc: `${SITE_URL}/disclaimer/`, lastmod: nowIso, changefreq: "monthly", priority: "0.55" },
    { loc: `${SITE_URL}/llms.txt`, lastmod: nowIso, changefreq: "daily", priority: "0.85" },
    { loc: `${SITE_URL}/llms-full.txt`, lastmod: nowIso, changefreq: "daily", priority: "0.85" },
    { loc: `${SITE_URL}/feed.xml`, lastmod: nowIso, changefreq: "daily", priority: "0.7" },
    { loc: `${SITE_URL}/feed.json`, lastmod: nowIso, changefreq: "daily", priority: "0.7" },
    ...seedArticles.flatMap((a) => {
      const id = encodeURIComponent(a.docId);
      return [
        { loc: `${SITE_URL}/dokument/${id}/`, lastmod: a.createdAt, changefreq: "weekly", priority: "0.9" },
        { loc: `${SITE_URL}/raw/${id}.md`, lastmod: a.createdAt, changefreq: "weekly", priority: "0.75" },
        { loc: `${SITE_URL}/pdfs/${id}`, lastmod: a.createdAt, changefreq: "monthly", priority: "0.65" },
      ];
    }),
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), sitemapXml, "utf-8");
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap_index.xml"), sitemapXml, "utf-8");

  console.log(
    `Generated static assets in public/ for ${SITE_URL} (${seedArticles.length} dossiers, ${seedArticles.reduce((s, a) => s + countWords(a.title, a.summary, a.content), 0)} words).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
