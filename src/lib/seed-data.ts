import type { ArticleCategory } from "./doc-id";
import seedJson from "./seed-articles.json";

export interface SeedArticle {
  docId: string;
  title: string;
  summary: string;
  content: string;
  category: ArticleCategory;
  tags: string[];
  author: string;
  incidentDate: string;
  createdAt: string;
  pageCount: number;
}

export const SEED_ARTICLES: SeedArticle[] = seedJson as SeedArticle[];
