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
import {
  generateFancyDocId,
  normalizeCategory,
} from "./doc-id";
import { generateArticlePdf } from "./pdf-generator";
import { buildArticleMarkdown, getSiteUrl } from "./seo";

const DB_NAME = "idf-jonas-kuhn-archiv-db";
const DB_VERSION = 1;
const STORE_ARTICLES = "articles";
const STORE_DELETED = "deleted";
const STORE_FILES = "files";
const LS_ARTICLES_KEY = "idf-archiv-articles-v1";
const LS_DELETED_KEY = "idf-archiv-deleted-v1";

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".txt",
  ".md",
  ".markdown",
  ".csv",
  ".json",
]);

interface StoredFileRecord {
  docId: string;
  blob: Blob;
  fileName: string;
  fileMime: string;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_ARTICLES)) {
          db.createObjectStore(STORE_ARTICLES, { keyPath: "docId" });
        }
        if (!db.objectStoreNames.contains(STORE_DELETED)) {
          db.createObjectStore(STORE_DELETED, { keyPath: "docId" });
        }
        if (!db.objectStoreNames.contains(STORE_FILES)) {
          db.createObjectStore(STORE_FILES, { keyPath: "docId" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function idbGetAll<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[]) ?? []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

function idbGet<T>(
  db: IDBDatabase,
  storeName: string,
  key: string,
): Promise<T | null> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function idbPut<T>(
  db: IDBDatabase,
  storeName: string,
  value: T,
): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB write failed"));
    } catch (err) {
      reject(err);
    }
  });
}

function idbDelete(
  db: IDBDatabase,
  storeName: string,
  key: string,
): Promise<void> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function readLocalFallback(): {
  articles: ArticleRecord[];
  deleted: string[];
} {
  try {
    const rawA = window.localStorage.getItem(LS_ARTICLES_KEY);
    const rawD = window.localStorage.getItem(LS_DELETED_KEY);
    return {
      articles: rawA ? (JSON.parse(rawA) as ArticleRecord[]) : [],
      deleted: rawD ? (JSON.parse(rawD) as string[]) : [],
    };
  } catch {
    return { articles: [], deleted: [] };
  }
}

function writeLocalFallback(articles: ArticleRecord[], deleted: string[]): void {
  try {
    window.localStorage.setItem(LS_ARTICLES_KEY, JSON.stringify(articles));
    window.localStorage.setItem(LS_DELETED_KEY, JSON.stringify(deleted));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadAllArticles(): Promise<ArticleRecord[]> {
  const seeds = getInitialSeedArticles();
  const db = await openDb();

  let customArticles: ArticleRecord[] = [];
  let deletedIds = new Set<string>();

  if (db) {
    const stored = await idbGetAll<ArticleRecord>(db, STORE_ARTICLES);
    const delRows = await idbGetAll<{ docId: string }>(db, STORE_DELETED);
    customArticles = stored;
    deletedIds = new Set(delRows.map((d) => d.docId));
    db.close();
  } else if (typeof window !== "undefined") {
    const fb = readLocalFallback();
    customArticles = fb.articles;
    deletedIds = new Set(fb.deleted);
  }

  const byId = new Map<string, ArticleRecord>();
  for (const seed of seeds) {
    if (!deletedIds.has(seed.docId)) {
      byId.set(seed.docId, seed);
    }
  }
  for (const custom of customArticles) {
    if (!deletedIds.has(custom.docId)) {
      byId.set(custom.docId, custom);
    }
  }

  return Array.from(byId.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export async function getClientArticleByDocId(
  docId: string,
): Promise<ArticleRecord | null> {
  const all = await loadAllArticles();
  return all.find((a) => a.docId === docId) ?? null;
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

  if (file) {
    if (file.size === 0) {
      throw new Error("Die hochgeladene Datei ist leer.");
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error("Die Datei überschreitet das maximale Limit von 15 MB.");
    }
    const ext = getFileExtension(file.name, file.type);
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
    throw new Error("Bitte geben Sie einen Aktentitel an oder laden Sie eine Datei hoch.");
  }

  let content = input.content.trim();
  if (!content && fileName) {
    content = extractedText
      ? `Hochgeladenes Quelldokument **${fileName}** (${pageCount ?? 1} ${(pageCount ?? 1) === 1 ? "Seite" : "Seiten"}).\n\nDer vollständige Text des Dokuments wurde automatisch ausgelesen und in die lokale Volltextsuche aufgenommen.`
      : `Hochgeladenes Quelldokument **${fileName}**. ${extractionNote ?? ""}`.trim();
  }
  if (!content) {
    throw new Error("Bitte verfassen Sie einen Artikelinhalt oder hängen Sie ein Dokument an.");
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

  const article: ArticleRecord = {
    id: Date.now(),
    docId,
    title,
    summary,
    content,
    extractedText,
    category,
    tags,
    author,
    incidentDate,
    fileName,
    fileMime,
    fileSize,
    pageCount: finalPages,
    wordCount,
    createdAt: now,
    updatedAt: now,
    isSeed: false,
  };

  const db = await openDb();
  if (db) {
    await idbPut(db, STORE_ARTICLES, article);
    if (file) {
      await idbPut<StoredFileRecord>(db, STORE_FILES, {
        docId,
        blob: file,
        fileName: file.name,
        fileMime: fileMime || "application/octet-stream",
      });
    }
    db.close();
  } else {
    const fb = readLocalFallback();
    writeLocalFallback([article, ...fb.articles], fb.deleted);
  }

  return { article, extractionNote };
}

export async function updateClientArticle(
  docId: string,
  patch: UpdateArticleInput,
): Promise<ArticleRecord | null> {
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

  const updated: ArticleRecord = {
    ...existing,
    title,
    summary,
    content,
    category,
    tags,
    author,
    incidentDate,
    wordCount: countWords(title, summary, content, existing.extractedText),
    updatedAt: new Date().toISOString(),
    isSeed: false,
  };

  const db = await openDb();
  if (db) {
    await idbPut(db, STORE_ARTICLES, updated);
    db.close();
  } else {
    const fb = readLocalFallback();
    const filtered = fb.articles.filter((a) => a.docId !== docId);
    writeLocalFallback([updated, ...filtered], fb.deleted);
  }

  return updated;
}

export async function deleteClientArticle(docId: string): Promise<boolean> {
  const db = await openDb();
  if (db) {
    await idbDelete(db, STORE_ARTICLES, docId);
    await idbDelete(db, STORE_FILES, docId);
    if (isSeedDocId(docId)) {
      await idbPut(db, STORE_DELETED, { docId });
    }
    db.close();
    return true;
  }

  const fb = readLocalFallback();
  const filtered = fb.articles.filter((a) => a.docId !== docId);
  const nextDeleted = isSeedDocId(docId)
    ? Array.from(new Set([...fb.deleted, docId]))
    : fb.deleted;
  writeLocalFallback(filtered, nextDeleted);
  return true;
}

export async function openOrDownloadArticlePdf(
  article: ArticleRecord,
  forceDownload = false,
): Promise<void> {
  let blob: Blob | null = null;

  const db = await openDb();
  if (db) {
    const fileRec = await idbGet<StoredFileRecord>(db, STORE_FILES, article.docId);
    db.close();
    if (fileRec && fileRec.fileMime === "application/pdf") {
      blob = fileRec.blob;
    }
  }

  if (!blob && article.isSeed && isSeedDocId(article.docId)) {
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

  if (!blob) {
    const bytes = await generateArticlePdf(article);
    blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
  }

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
  if (article.isSeed && isSeedDocId(article.docId)) {
    window.open(getStaticRawHref(article.docId), "_blank", "noopener,noreferrer");
    return;
  }

  const markdown = buildArticleMarkdown(getSiteUrl(), article);
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
