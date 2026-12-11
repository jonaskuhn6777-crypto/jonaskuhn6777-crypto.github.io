import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { ArticleRecord } from "./articles-data";

/**
 * pdf-lib StandardFonts use WinAnsi (Windows-1252) encoding.
 * Replace unsupported Unicode characters safely so PDF generation never fails.
 */
function toWinAnsiSafe(input: string): string {
  return input
    .replace(/[„“”]/g, '"')
    .replace(/[‚‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/•/g, "-")
    .replace(/→/g, "->")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, " ");
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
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

function stripMarkdownSyntax(markdown: string): string {
  return markdown
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^>\s?/gm, '"')
    .trim();
}

export async function generateArticlePdf(
  article: ArticleRecord,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(toWinAnsiSafe(`${article.title} (${article.docId})`));
  pdfDoc.setAuthor(toWinAnsiSafe(article.author));
  pdfDoc.setSubject(toWinAnsiSafe(`Jonas Kûhn Archiv — ${article.category}`));
  pdfDoc.setKeywords([article.docId, article.category, ...article.tags].map(toWinAnsiSafe));

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontMono = await pdfDoc.embedFont(StandardFonts.CourierBold);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const marginX = 56;
  const topY = pageHeight - 56;
  const bottomY = 56;
  const maxWidth = pageWidth - marginX * 2;

  const ink = rgb(0.11, 0.11, 0.11);
  const navy = rgb(0.086, 0.18, 0.318); // #162E51
  const gold = rgb(0.898, 0.627, 0); // #E5A000
  const muted = rgb(0.34, 0.36, 0.4);
  const hairline = rgb(0.87, 0.88, 0.89);

  let page: PDFPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = topY;

  const ensureSpace = (neededHeight: number) => {
    if (y - neededHeight < bottomY) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = topY;
    }
  };

  // Top archival header
  page.drawText(
    "INTERNATIONAL DEPARTMENT OF FILES  |  JONAS KUHN ARCHIV",
    {
      x: marginX,
      y,
      size: 8.5,
      font: fontBold,
      color: navy,
    },
  );
  y -= 18;

  // Fancy Document ID
  page.drawText(`AKTENZEICHEN: ${toWinAnsiSafe(article.docId)}`, {
    x: marginX,
    y,
    size: 11,
    font: fontMono,
    color: navy,
  });
  y -= 24;

  // Title
  const titleLines = wrapText(article.title, fontBold, 20, maxWidth);
  for (const line of titleLines) {
    ensureSpace(26);
    page.drawText(line, {
      x: marginX,
      y,
      size: 20,
      font: fontBold,
      color: navy,
    });
    y -= 25;
  }
  y -= 4;

  // Metadata line
  const metaLine = `Kategorie: ${article.category}   |   Vorfall: ${article.incidentDate}   |   Autor: ${article.author}`;
  const metaLines = wrapText(metaLine, fontRegular, 9.5, maxWidth);
  for (const line of metaLines) {
    page.drawText(line, {
      x: marginX,
      y,
      size: 9.5,
      font: fontRegular,
      color: muted,
    });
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

  // Summary lead
  if (article.summary) {
    const summaryLines = wrapText(article.summary, fontBold, 11, maxWidth);
    for (const line of summaryLines) {
      ensureSpace(16);
      page.drawText(line, {
        x: marginX,
        y,
        size: 11,
        font: fontBold,
        color: ink,
      });
      y -= 16;
    }
    y -= 10;
  }

  // Main body + extracted text
  const combinedBody = [
    stripMarkdownSyntax(article.content),
    article.extractedText
      ? `\n--- AUSGELESENER DOKUMENTTEXT (${article.fileName ?? "Anhang"}) ---\n\n${article.extractedText}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const rawLines = toWinAnsiSafe(combinedBody).split(/\r?\n/);
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      y -= 8;
      continue;
    }

    if (trimmed.startsWith("## ") || trimmed.startsWith("### ")) {
      const headingText = trimmed.replace(/^#{2,3}\s+/, "");
      y -= 6;
      const wrapped = wrapText(headingText, fontBold, 13, maxWidth);
      for (const l of wrapped) {
        ensureSpace(20);
        page.drawText(l, {
          x: marginX,
          y,
          size: 13,
          font: fontBold,
          color: ink,
        });
        y -= 18;
      }
      y -= 2;
      continue;
    }

    const wrapped = wrapText(trimmed, fontRegular, 10.5, maxWidth);
    for (const l of wrapped) {
      ensureSpace(15);
      page.drawText(l, {
        x: marginX,
        y,
        size: 10.5,
        font: fontRegular,
        color: ink,
      });
      y -= 15;
    }
  }

  // Page footers across all pages
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    p.drawLine({
      start: { x: marginX, y: 38 },
      end: { x: pageWidth - marginX, y: 38 },
      thickness: 0.5,
      color: hairline,
    });
    p.drawText(
      toWinAnsiSafe(`${article.docId}  |  Seite ${idx + 1} von ${totalPages}`),
      {
        x: marginX,
        y: 24,
        size: 8.5,
        font: fontRegular,
        color: muted,
      },
    );
  });

  return pdfDoc.save();
}
