import { CATEGORIES, normalizeCategory, type ArticleCategory } from "./doc-id";
import { SEED_ARTICLES } from "./seed-data";

export interface ArticleRecord {
  id: number;
  docId: string;
  title: string;
  summary: string;
  content: string;
  extractedText: string;
  category: ArticleCategory;
  tags: string[];
  author: string;
  incidentDate: string;
  fileName: string | null;
  fileMime: string | null;
  fileSize: number | null;
  filePath?: string | null;
  pageCount: number;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
  isSeed?: boolean;
}

export interface SearchArticleResult extends ArticleRecord {
  matchSnippet: string | null;
  matchField: string | null;
}

export type SortOrder = "newest" | "oldest" | "incident_desc" | "title_asc";

export interface ArchiveStats {
  totalArticles: number;
  totalWords: number;
  uploadedFiles: number;
  categories: { category: ArticleCategory; count: number }[];
}

export interface CreateArticleInput {
  title: string;
  summary?: string;
  content: string;
  extractedText?: string;
  category?: string;
  tags?: string[];
  author?: string;
  incidentDate?: string;
  fileName?: string | null;
  fileMime?: string | null;
  fileSize?: number | null;
  pageCount?: number;
}

export interface UpdateArticleInput {
  title?: string;
  summary?: string;
  content?: string;
  category?: string;
  tags?: string[];
  author?: string;
  incidentDate?: string;
}

export function countWords(
  title: string,
  summary: string,
  content: string,
  extractedText: string,
): number {
  const combined = `${title} ${summary} ${content} ${extractedText}`.trim();
  if (!combined) return 0;
  return combined.split(/\s+/).filter(Boolean).length;
}

export function buildAutoSummary(
  content: string,
  extractedText: string,
  title: string,
): string {
  const source = content.trim() || extractedText.trim() || title.trim();
  const plain = source
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= 210) return plain;
  const cut = plain.slice(0, 210);
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > 120 ? cut.slice(0, lastSpace) : cut}…`;
}

export function getInitialSeedArticles(): ArticleRecord[] {
  return SEED_ARTICLES.map((seed, index) => ({
    id: index + 1,
    docId: seed.docId,
    title: seed.title,
    summary: seed.summary,
    content: seed.content,
    extractedText: "",
    category: normalizeCategory(seed.category),
    tags: seed.tags,
    author: seed.author,
    incidentDate: seed.incidentDate,
    fileName: null,
    fileMime: null,
    fileSize: null,
    filePath: null,
    pageCount: seed.pageCount,
    wordCount: countWords(seed.title, seed.summary, seed.content, ""),
    createdAt: seed.createdAt,
    updatedAt: seed.createdAt,
    isSeed: true,
  }));
}

const SEED_DOC_ID_SET = new Set(SEED_ARTICLES.map((s) => s.docId));

export function isSeedDocId(docId: string): boolean {
  return SEED_DOC_ID_SET.has(docId);
}

export function getSeedArticleByDocId(docId: string): ArticleRecord | null {
  return getInitialSeedArticles().find((a) => a.docId === docId) ?? null;
}

export function getDocumentHref(article: Pick<ArticleRecord, "docId" | "isSeed">): string {
  if (isSeedDocId(article.docId)) {
    return `/dokument/${encodeURIComponent(article.docId)}/`;
  }
  return `/dokument/lokal/?id=${encodeURIComponent(article.docId)}`;
}

export function getStaticPdfHref(docId: string): string {
  return `/pdfs/${encodeURIComponent(docId)}`;
}

export function getStaticRawHref(docId: string): string {
  return `/raw/${encodeURIComponent(docId)}.md`;
}

export function computeArchiveStatsFromList(
  articles: ArticleRecord[],
): ArchiveStats {
  const catCountMap = new Map<string, number>();
  let totalWords = 0;
  let uploadedFiles = 0;

  for (const article of articles) {
    totalWords += article.wordCount;
    if (article.fileName) uploadedFiles += 1;
    catCountMap.set(
      article.category,
      (catCountMap.get(article.category) ?? 0) + 1,
    );
  }

  return {
    totalArticles: articles.length,
    totalWords,
    uploadedFiles,
    categories: CATEGORIES.map((category) => ({
      category,
      count: catCountMap.get(category) ?? 0,
    })),
  };
}
