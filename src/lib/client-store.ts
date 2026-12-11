"use client";

import {
  buildAutoSummary,
  computeArchiveStatsFromList,
  countWords,
  getInitialSeedArticles,
  getStaticPdfHref,
  getStaticRawHref,
  isSeedDocId,
  type ArchiveStats,
  type ArticleRecord,
  type CreateArticleInput,
  type SearchArticleResult,
  type SortOrder,
  type UpdateArticleInput,
} from "./articles-data";
import { generateFancyDocId, normalizeCategory } from "./doc-id";
import { generateArticlePdf } from "./pdf-generator";
import { buildArticleMarkdown, getSiteUrl } from "./seo";
import { DOSSIER_BUCKET, getSupabaseClient } from "./supabase";

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".txt",
  ".md",
  ".markdown",
  ".csv",
  ".json",
]);

interface ArticleRow {
  id: number;
  doc_id: string;
  title: string;
  summary: string;
  content: string;
  extracted_text: string;
  category: string;
  tags: string[] | null;
  author: string;
  incident_date: string;
  file_name: string | null;
  file_mime: string | null;
  file_size: number | null;
  file_path: string | null;
  page_count: number;
  word_count: number;
  is_seed: boolean;
  created_at: string;
  updated_at: string;
}

function rowToArticleRecord(row: ArticleRow): ArticleRecord {
  return {
    id: row.id,
    docId: row.doc_id,
    title: row.title,
    summary: row.summary ?? "",
    content: row.content ?? "",
    extractedText: row.extracted_text ?? "",
    category: normalizeCategory(row.category),
    tags: Array.isArray(row.tags) ? row.tags : [],
    author: row.author ?? "Archivredaktion",
    incidentDate: row.incident_date,
    fileName: row.file_name ?? null,
    fileMime: row.file_mime ?? null,
    fileSize: row.file_size ?? null,
    filePath: row.file_path ?? null,
    pageCount: Math.max(1, row.page_count || 1),
    wordCount: Math.max(0, row.word_count || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isSeed: Boolean(row.is_seed),
  };
}

export async function loadAllArticles(): Promise<ArticleRecord[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return getInitialSeedArticles().sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  try {
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) {
      console.error("Failed to load articles from Supabase:", error);
      return getInitialSeedArticles().sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      );
    }

    return (data as ArticleRow[]).map(rowToArticleRecord);
  } catch (err) {
    console.error("Failed to load articles from Supabase:", err);
    return getInitialSeedArticles().sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }
}

export async function getClientArticleByDocId(
  docId: string,
): Promise<ArticleRecord | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return getInitialSeedArticles().find((a) => a.docId === docId) ?? null;
  }

  try {
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("doc_id", docId)
      .maybeSingle();

    if (error) {
      console.error("Failed to fetch article from Supabase:", error);
      return getInitialSeedArticles().find((a) => a.docId === docId) ?? null;
    }

    return data ? rowToArticleRecord(data as ArticleRow) : null;
  } catch (err) {
    console.error("Failed to fetch article from Supabase:", err);
    return getInitialSeedArticles().find((a) => a.docId === docId) ?? null;
  }
}

function stripDiacriticsAndLower(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function extractHighlightSnippet(
  text: string,
  terms: string[],
  maxLength = 195,
): string | null {
  if (!text.trim() || terms.length === 0) return null;

  const cleanText = text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanText) return null;

  const normalized = stripDiacriticsAndLower(cleanText);
  let firstMatchIdx = -1;
  let matchedLen = 0;

  for (const term of terms) {
    const normTerm = stripDiacriticsAndLower(term);
    if (!normTerm) continue;
    const idx = normalized.indexOf(normTerm);
    if (idx !== -1 && (firstMatchIdx === -1 || idx < firstMatchIdx)) {
      firstMatchIdx = idx;
      matchedLen = normTerm.length;
    }
  }

  if (firstMatchIdx === -1) return null;

  const contextBefore = Math.floor((maxLength - matchedLen) / 2);
  let start = Math.max(0, firstMatchIdx - contextBefore);
  let end = Math.min(cleanText.length, start + maxLength);

  if (start > 0) {
    const nextSpace = cleanText.indexOf(" ", start);
    if (nextSpace !== -1 && nextSpace < firstMatchIdx) {
      start = nextSpace + 1;
    }
  }
  if (end < cleanText.length) {
    const prevSpace = cleanText.lastIndexOf(" ", end);
    if (prevSpace > firstMatchIdx + matchedLen) {
      end = prevSpace;
    }
  }

  let slice = cleanText.slice(start, end);
  if (start > 0) slice = `…${slice}`;
  if (end < cleanText.length) slice = `${slice}…`;

  const escapedTerms = terms
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .filter((t) => t.length >= 2);

  if (escapedTerms.length > 0) {
    const regex = new RegExp(`(${escapedTerms.join("|")})`, "gi");
    slice = slice.replace(regex, "[[$1]]");
  }

  return slice;
}

export function searchClientArticles(
  allArticles: ArticleRecord[],
  options?: {
    q?: string;
    category?: string;
    sort?: SortOrder;
  },
): {
  articles: SearchArticleResult[];
  total: number;
  stats: ArchiveStats;
} {
  const stats = computeArchiveStatsFromList(allArticles);
  const q = options?.q?.trim() ?? "";
  const category =
    options?.category && options.category !== "Alle"
      ? normalizeCategory(options.category)
      : null;
  const sort = options?.sort ?? "newest";

  const filteredByCategory = category
    ? allArticles.filter((a) => a.category === category)
    : allArticles;

  let results: Array<{ article: SearchArticleResult; score: number }> = [];

  if (!q) {
    results = filteredByCategory.map((a) => ({
      article: { ...a, matchSnippet: null, matchField: null },
      score: 0,
    }));
  } else {
    const terms = q
      .split(/[\s,;:!?()[\]{}"'`]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const normTerms = terms.map(stripDiacriticsAndLower).filter(Boolean);
    const normWhole = stripDiacriticsAndLower(q);

    for (const article of filteredByCategory) {
      const fields: Array<{ label: string; text: string; weight: number }> = [
        { label: "Signatur", text: article.docId, weight: 10 },
        { label: "Titel", text: article.title, weight: 8 },
        { label: "Dokumenttext", text: article.extractedText, weight: 5 },
        { label: "Artikelinhalt", text: article.content, weight: 4 },
        { label: "Kurzfassung", text: article.summary, weight: 3 },
        { label: "Schlagwörter", text: article.tags.join(", "), weight: 3 },
        { label: "Autor", text: article.author, weight: 2 },
      ];

      const haystack = stripDiacriticsAndLower(
        fields.map((f) => f.text).join(" "),
      );

      const matchesAllTerms =
        normTerms.length > 0 &&
        normTerms.every((term) => haystack.includes(term));
      const matchesSubstring = haystack.includes(normWhole);

      if (!matchesAllTerms && !matchesSubstring) continue;

      let score = 0;
      let matchSnippet: string | null = null;
      let matchField: string | null = null;

      for (const field of fields) {
        if (!field.text) continue;
        const normField = stripDiacriticsAndLower(field.text);
        if (
          normTerms.some((t) => normField.includes(t)) ||
          normField.includes(normWhole)
        ) {
          score += field.weight;
          if (!matchSnippet) {
            const excerpt = extractHighlightSnippet(
              field.text,
              terms.length > 0 ? terms : [q],
            );
            if (excerpt) {
              matchSnippet = excerpt;
              matchField = field.label;
            }
          }
        }
      }

      results.push({
        article: {
          ...article,
          matchSnippet,
          matchField,
        },
        score,
      });
    }
  }

  results.sort((a, b) => {
    if (q && sort === "newest" && b.score !== a.score) {
      return b.score - a.score;
    }
    switch (sort) {
      case "oldest":
        return a.article.createdAt.localeCompare(b.article.createdAt);
      case "incident_desc":
        return b.article.incidentDate.localeCompare(a.article.incidentDate);
      case "title_asc":
        return a.article.title.localeCompare(b.article.title, "de");
      case "newest":
      default:
        return b.article.createdAt.localeCompare(a.article.createdAt);
    }
  });

  return {
    articles: results.map((r) => r.article),
    total: results.length,
    stats,
  };
}

function getFileExtension(filename: string, mime: string): string {
  const dot = filename.lastIndexOf(".");
  const ext = dot !== -1 ? filename.slice(dot).toLowerCase() : "";
  if (ALLOWED_EXTENSIONS.has(ext)) return ext;
  if (mime === "application/pdf") return ".pdf";
  if (mime.startsWith("text/markdown")) return ".md";
  if (mime === "application/json") return ".json";
  if (mime === "text/csv") return ".csv";
  if (mime.startsWith("text/")) return ".txt";
  return "";
}

function deriveTitleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  const cleaned = base.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  return cleaned || "Hochgeladenes Archivdokument";
}

export async function publishClientArticle(
  input: CreateArticleInput,
  file?: File | null,
): Promise<{ article: ArticleRecord; extractionNote?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Archiv-Datenbank ist derzeit nicht konfiguriert.");
  }

  const existing = await loadAllArticles();
  const existingIds = new Set(existing.map((a) => a.docId));

  let docId = generateFancyDocId();
  for (let i = 0; i < 10 && existingIds.has(docId); i += 1) {
    docId = generateFancyDocId();
  }

  let extractedText = (input.extractedText ?? "").trim();
  let fileName: string | null = input.fileName ?? null;
  let fileMime: string | null = input.fileMime ?? null;
  let fileSize: number | null = input.fileSize ?? null;
  let pageCount = input.pageCount;
  let extractionNote: string | undefined;
  let ext = "";

  if (file) {
    if (file.size === 0) {
      throw new Error("Die hochgeladene Datei ist leer.");
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error("Die Datei überschreitet das maximale Limit von 15 MB.");
    }
    ext = getFileExtension(file.name, file.type);
    if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
      throw new Error(
        "Nicht unterstütztes Dateiformat. Erlaubt sind PDF, TXT, MD, CSV und JSON.",
      );
    }

    fileName = file.name;
    fileSize = file.size;
    fileMime =
      file.type ||
      (ext === ".pdf"
        ? "application/pdf"
        : ext === ".json"
          ? "application/json"
          : ext === ".csv"
            ? "text/csv"
            : "text/plain");

    if (ext === ".pdf") {
      try {
        const buffer = await file.arrayBuffer();
        const { extractText } = await import("unpdf");
        const parsed = await extractText(new Uint8Array(buffer), {
          mergePages: true,
        });
        pageCount = Math.max(1, parsed.totalPages || 1);
        extractedText = (parsed.text ?? "")
          .replace(/\u0000/g, "")
          .replace(/[ \t]+\n/g, "\n")
          .replace(/\n{3,}/g, "\n\n")
          .trim();

        if (!extractedText) {
          extractionNote =
            "Die PDF-Datei enthält keinen maschinenlesbaren Text (z. B. reiner Scan). Metadaten und Titel bleiben durchsuchbar.";
        }
      } catch {
        pageCount = 1;
        extractionNote =
          "Der PDF-Text konnte im Browser nicht automatisch extrahiert werden. Die Datei wurde dennoch archiviert.";
      }
    } else {
      extractedText = (await file.text()).replace(/\u0000/g, "").trim();
      const words = extractedText.split(/\s+/).filter(Boolean).length;
      pageCount = Math.max(1, Math.ceil(words / 350));
    }
  }

  let title = input.title.trim();
  if (!title && fileName) {
    title = deriveTitleFromFilename(fileName);
  }
  if (!title) {
    throw new Error(
      "Bitte geben Sie einen Aktentitel an oder laden Sie eine Datei hoch.",
    );
  }

  let content = input.content.trim();
  if (!content && fileName) {
    content = extractedText
      ? `Hochgeladenes Quelldokument **${fileName}** (${pageCount ?? 1} ${(pageCount ?? 1) === 1 ? "Seite" : "Seiten"}).\n\nDer vollständige Text des Dokuments wurde automatisch ausgelesen und in die Volltextsuche aufgenommen.`
      : `Hochgeladenes Quelldokument **${fileName}**. ${extractionNote ?? ""}`.trim();
  }
  if (!content) {
    throw new Error(
      "Bitte verfassen Sie einen Artikelinhalt oder hängen Sie ein Dokument an.",
    );
  }

  const summary =
    input.summary && input.summary.trim().length > 0
      ? input.summary.trim()
      : buildAutoSummary(content, extractedText, title);

  const category = normalizeCategory(input.category);
  const tags = Array.from(
    new Set(
      (input.tags ?? [])
        .map((t) => t.trim())
        .filter((t) => t.length > 0)
        .slice(0, 12),
    ),
  );
  const author =
    input.author && input.author.trim().length > 0
      ? input.author.trim()
      : "Archivredaktion";

  const todayIso = new Date().toISOString().slice(0, 10);
  const incidentDate =
    input.incidentDate && /^\d{4}-\d{2}-\d{2}$/.test(input.incidentDate.trim())
      ? input.incidentDate.trim()
      : todayIso;

  const now = new Date().toISOString();
  const wordCount = countWords(title, summary, content, extractedText);
  const finalPages = Math.max(
    1,
    pageCount ?? Math.ceil(Math.max(1, wordCount) / 340),
  );

  let uploadedFilePath: string | null = null;
  if (file) {
    const safeDocId = docId.replace(/[^a-zA-Z0-9._-]/g, "_");
    uploadedFilePath = `${safeDocId}/${Date.now()}${ext || ".bin"}`;

    const { error: uploadError } = await supabase.storage
      .from(DOSSIER_BUCKET)
      .upload(uploadedFilePath, file, {
        contentType: fileMime || "application/octet-stream",
        upsert: true,
      });

    if (uploadError) {
      throw new Error(
        `Datei konnte nicht hochgeladen werden: ${uploadError.message}`,
      );
    }
  }

  const { data, error: insertError } = await supabase
    .from("articles")
    .insert({
      doc_id: docId,
      title,
      summary,
      content,
      extracted_text: extractedText,
      category,
      tags,
      author,
      incident_date: incidentDate,
      file_name: fileName,
      file_mime: fileMime,
      file_size: fileSize,
      file_path: uploadedFilePath,
      page_count: finalPages,
      word_count: wordCount,
      is_seed: false,
      created_at: now,
      updated_at: now,
    })
    .select("*")
    .single();

  if (insertError || !data) {
    if (uploadedFilePath) {
      await supabase.storage
        .from(DOSSIER_BUCKET)
        .remove([uploadedFilePath])
        .catch(() => {});
    }
    throw new Error(
      `Akte konnte nicht gespeichert werden: ${insertError?.message ?? "Unbekannter Fehler"}`,
    );
  }

  return {
    article: rowToArticleRecord(data as ArticleRow),
    extractionNote,
  };
}

export async function updateClientArticle(
  docId: string,
  patch: UpdateArticleInput,
): Promise<ArticleRecord | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Archiv-Datenbank ist derzeit nicht konfiguriert.");
  }

  const existing = await getClientArticleByDocId(docId);
  if (!existing) return null;

  const title =
    patch.title !== undefined && patch.title.trim().length > 0
      ? patch.title.trim()
      : existing.title;
  const content =
    patch.content !== undefined && patch.content.trim().length > 0
      ? patch.content.trim()
      : existing.content;
  const summary =
    patch.summary !== undefined
      ? patch.summary.trim() ||
        buildAutoSummary(content, existing.extractedText, title)
      : existing.summary;
  const category =
    patch.category !== undefined
      ? normalizeCategory(patch.category)
      : existing.category;
  const tags =
    patch.tags !== undefined
      ? Array.from(
          new Set(
            patch.tags
              .map((t) => t.trim())
              .filter((t) => t.length > 0)
              .slice(0, 12),
          ),
        )
      : existing.tags;
  const author =
    patch.author !== undefined
      ? patch.author.trim() || "Archivredaktion"
      : existing.author;
  const incidentDate =
    patch.incidentDate !== undefined &&
    /^\d{4}-\d{2}-\d{2}$/.test(patch.incidentDate.trim())
      ? patch.incidentDate.trim()
      : existing.incidentDate;

  const wordCount = countWords(title, summary, content, existing.extractedText);
  const updatedAt = new Date().toISOString();

  const { data, error } = await supabase
    .from("articles")
    .update({
      title,
      summary,
      content,
      category,
      tags,
      author,
      incident_date: incidentDate,
      word_count: wordCount,
      updated_at: updatedAt,
    })
    .eq("doc_id", docId)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `Akte konnte nicht aktualisiert werden: ${error?.message ?? "Unbekannter Fehler"}`,
    );
  }

  return rowToArticleRecord(data as ArticleRow);
}

export async function deleteClientArticle(docId: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Archiv-Datenbank ist derzeit nicht konfiguriert.");
  }

  const { data: existingRow } = await supabase
    .from("articles")
    .select("file_path")
    .eq("doc_id", docId)
    .maybeSingle();

  const { error } = await supabase
    .from("articles")
    .delete()
    .eq("doc_id", docId);

  if (error) {
    throw new Error(`Akte konnte nicht gelöscht werden: ${error.message}`);
  }

  const filePath = (existingRow as { file_path?: string | null } | null)
    ?.file_path;
  if (filePath) {
    await supabase.storage
      .from(DOSSIER_BUCKET)
      .remove([filePath])
      .catch(() => {});
  }

  return true;
}

export async function openOrDownloadArticlePdf(
  article: ArticleRecord,
  forceDownload = false,
): Promise<void> {
  const supabase = getSupabaseClient();
  if (article.filePath && article.fileMime === "application/pdf" && supabase) {
    const { data } = supabase.storage
      .from(DOSSIER_BUCKET)
      .getPublicUrl(
        article.filePath,
        forceDownload ? { download: article.docId } : undefined,
      );

    if (data?.publicUrl) {
      if (forceDownload) {
        const a = document.createElement("a");
        a.href = data.publicUrl;
        a.download = article.docId;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        window.open(data.publicUrl, "_blank", "noopener,noreferrer");
      }
      return;
    }
  }

  if (
    article.isSeed &&
    isSeedDocId(article.docId) &&
    article.createdAt === article.updatedAt
  ) {
    const href = getStaticPdfHref(article.docId);
    if (forceDownload) {
      const a = document.createElement("a");
      a.href = href;
      a.download = article.docId;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else {
      window.open(href, "_blank", "noopener,noreferrer");
    }
    return;
  }

  const bytes = await generateArticlePdf(article);
  const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  if (forceDownload) {
    const a = document.createElement("a");
    a.href = url;
    a.download = article.docId;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

export function openOrDownloadArticleMarkdown(article: ArticleRecord): void {
  if (
    article.isSeed &&
    isSeedDocId(article.docId) &&
    article.createdAt === article.updatedAt
  ) {
    window.open(getStaticRawHref(article.docId), "_blank", "noopener,noreferrer");
    return;
  }

  const markdown = buildArticleMarkdown(getSiteUrl(), article);
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
