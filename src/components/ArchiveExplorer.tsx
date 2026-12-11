"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  FileText,
  FileUp,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from "lucide-react";
import {
  getDocumentHref,
  type ArchiveStats,
  type ArticleRecord,
  type SearchArticleResult,
  type SortOrder,
} from "@/lib/articles-data";
import {
  loadAllArticles,
  openOrDownloadArticlePdf,
  searchClientArticles,
} from "@/lib/client-store";
import { CATEGORIES, normalizeCategory } from "@/lib/doc-id";
import { ArticleCard } from "./ArticleCard";
import { CopyBadge } from "./CopyBadge";
import { PublishSheet } from "./PublishSheet";

interface ArchiveExplorerProps {
  initialArticles: ArticleRecord[];
  initialStats: ArchiveStats;
}

const FILTER_OPTIONS = ["Alle", ...CATEGORIES] as const;

export function ArchiveExplorer({
  initialArticles,
  initialStats,
}: ArchiveExplorerProps) {
  const searchParams = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const quickFileInputRef = useRef<HTMLInputElement>(null);

  const urlQ = searchParams.get("q") ?? "";
  const urlCatRaw = searchParams.get("category") ?? "";
  const urlCat =
    urlCatRaw && urlCatRaw !== "Alle" ? normalizeCategory(urlCatRaw) : "Alle";

  const [allArticles, setAllArticles] =
    useState<ArticleRecord[]>(initialArticles);
  const [query, setQuery] = useState(urlQ);
  const [category, setCategory] = useState<string>(urlCat);
  const [sort, setSort] = useState<SortOrder>("newest");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [animateCards, setAnimateCards] = useState(true);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [dropActive, setDropActive] = useState(false);

  const refreshFromStore = useCallback(async () => {
    const merged = await loadAllArticles();
    setAllArticles(merged);
  }, []);

  useEffect(() => {
    void refreshFromStore();
  }, [refreshFromStore]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refreshFromStore();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [refreshFromStore]);

  useEffect(() => {
    setQuery(urlQ);
    setCategory(urlCat);
  }, [urlQ, urlCat]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (
        (e.key === "k" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "/" && !inInput)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const syncUrlParams = (nextQ: string, nextCat: string) => {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextCat && nextCat !== "Alle") params.set("category", nextCat);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/?${qs}` : "/");
  };

  const { articles, total, stats } = useMemo(() => {
    return searchClientArticles(allArticles, { q: query, category, sort });
  }, [allArticles, query, category, sort]);

  const handleQuickFile = (file: File | null) => {
    if (!file) return;
    setDroppedFile(file);
    setSheetOpen(true);
  };

  const resetFilters = () => {
    setAnimateCards(false);
    setQuery("");
    setCategory("Alle");
    setSort("newest");
    syncUrlParams("", "Alle");
    searchInputRef.current?.focus();
  };

  const isSearching = query.trim().length > 0;
  const activeStats = stats ?? initialStats;
  const catCountMap = new Map(
    activeStats.categories.map((c) => [c.category, c.count]),
  );

  return (
    <div className="space-y-7">
      {/* Sharp 4-column Institutional Telemetry Ledger */}
      <div className="grid grid-cols-2 border border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] sm:grid-cols-4">
        <div className="border-b border-r border-[var(--color-border-subtle)] bg-white px-4 py-3.5 sm:border-b-0">
          <span className="micro-label block">Archivierte Akten</span>
          <span className="font-serif-editorial mt-1 block text-[24px] font-bold text-[var(--color-primary-navy)]">
            {activeStats.totalArticles}
          </span>
        </div>
        <div className="border-b border-[var(--color-border-subtle)] bg-white px-4 py-3.5 sm:border-r sm:border-b-0">
          <span className="micro-label block">Indexierte Wörter</span>
          <span className="font-serif-editorial mt-1 block text-[24px] font-bold text-[var(--color-primary-navy)]">
            {activeStats.totalWords.toLocaleString("de-DE")}
          </span>
        </div>
        <div className="border-r border-[var(--color-border-subtle)] bg-white px-4 py-3.5">
          <span className="micro-label block">Signatur-Schema</span>
          <span className="font-mono-code mt-2 block truncate text-[13px] font-semibold text-[var(--color-action-teal)]">
            NNNN…-XXXX.pdf
          </span>
        </div>
        <div className="bg-white px-4 py-3.5">
          <span className="micro-label block">Such- &amp; KI-Index</span>
          <span className="mt-2 block text-[13px] font-bold text-[var(--color-primary-navy)]">
            Volltext + llms.txt aktiv
          </span>
        </div>
      </div>

      {/* Full-Text Search Bar + Primary Submit Action */}
      <div className="space-y-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <div className="relative flex flex-1 items-stretch">
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => {
                const next = e.target.value;
                setAnimateCards(false);
                setQuery(next);
                syncUrlParams(next, category);
              }}
              aria-label="Volltextsuche in Titeln, Inhalten, Dokumenten und Aktenzeichen"
              placeholder="Volltextsuche: Titel, Inhalte, PDF-Texte oder Signatur (z. B. KXQM, Kaffee, Monstera)…"
              className="h-[46px] min-w-0 flex-1 rounded-none border border-[var(--color-border-strong)] bg-white pr-14 pl-4 text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-navy)] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setAnimateCards(false);
                  setQuery("");
                  syncUrlParams("", category);
                  searchInputRef.current?.focus();
                }}
                aria-label="Suchfeld leeren"
                className="pressable absolute top-1/2 right-[54px] -translate-y-1/2 rounded-[2px] bg-[var(--color-breadcrumb-bg)] p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-primary-navy)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-[56px] hidden -translate-y-1/2 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] px-1.5 py-0.5 font-mono-code text-[11px] text-[var(--color-text-muted)] sm:inline-block">
                /
              </kbd>
            )}
            <button
              type="button"
              onClick={() => searchInputRef.current?.focus()}
              aria-label="Suchfeld fokussieren"
              className="pressable flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-none bg-[var(--color-accent-gold)] text-[var(--color-text-primary)] hover:bg-[#d69500]"
            >
              <Search className="h-4.5 w-4.5" strokeWidth={2.4} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setDroppedFile(null);
              setSheetOpen(true);
            }}
            className="pressable inline-flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-[2px] bg-[var(--color-action-teal)] px-5 text-[14px] font-bold text-white hover:bg-[var(--color-action-teal-hover)]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            <span>Akte einreichen / Upload</span>
          </button>
        </div>

        {/* Sharp Drag-and-Drop Schnell-Upload Strip */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDropActive(true);
          }}
          onDragLeave={() => setDropActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDropActive(false);
            handleQuickFile(e.dataTransfer.files?.[0] ?? null);
          }}
          className={`flex flex-wrap items-center justify-between gap-3 border border-dashed px-4 py-3 transition-colors ${
            dropActive
              ? "border-[var(--color-action-teal)] bg-[#EEF5FA]"
              : "border-[var(--color-border-strong)] bg-[var(--color-breadcrumb-bg)]/80"
          }`}
        >
          <div className="flex items-center gap-2.5 text-[13px] text-[var(--color-text-primary)]">
            <FileUp
              className="h-4 w-4 shrink-0 text-[var(--color-primary-navy)]"
              strokeWidth={2}
            />
            <span>
              Schnell-Upload: Datei (PDF, Markdown, TXT, CSV, JSON) einfach hier
              ablegen — Text wird automatisch ausgelesen &amp; mit Signatur
              versehen.
            </span>
          </div>
          <label className="pressable cursor-pointer rounded-[2px] border border-[var(--color-primary-navy)] bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--color-primary-navy)] hover:bg-[var(--color-primary-navy)] hover:text-white">
            Datei wählen
            <input
              ref={quickFileInputRef}
              type="file"
              accept=".pdf,.txt,.md,.markdown,.csv,.json,application/pdf,text/plain,text/markdown,text/csv,application/json"
              className="sr-only"
              onChange={(e) => {
                handleQuickFile(e.target.files?.[0] ?? null);
                if (quickFileInputRef.current) {
                  quickFileInputRef.current.value = "";
                }
              }}
            />
          </label>
        </div>

        {/* Rectangular Category Filter Tabs (with Counts) & View/Sort Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Nach Kategorie filtern"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = category === opt;
              const count =
                opt === "Alle"
                  ? activeStats.totalArticles
                  : (catCountMap.get(opt) ?? 0);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setAnimateCards(false);
                    setCategory(opt);
                    syncUrlParams(query, opt);
                  }}
                  className={`pressable inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-[12.5px] font-bold ${
                    active
                      ? "border-[var(--color-primary-navy)] border-b-[3px] border-b-[var(--color-accent-gold)] bg-[var(--color-primary-navy)] text-white"
                      : "border-[var(--color-border-subtle)] bg-white text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-breadcrumb-bg)]"
                  }`}
                >
                  <span>{opt}</span>
                  <span
                    className={`font-mono-code text-[11px] ${
                      active
                        ? "text-[var(--color-accent-gold)]"
                        : "text-[var(--color-text-subtle)]"
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Ansicht wählen"
              className="inline-flex border border-[var(--color-border-strong)] bg-white"
            >
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                aria-pressed={viewMode === "cards"}
                title="Kartenansicht"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-bold transition-colors ${
                  viewMode === "cards"
                    ? "bg-[var(--color-primary-navy)] text-white"
                    : "text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Karten</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-pressed={viewMode === "table"}
                title="Tabellarische Registeransicht"
                className={`inline-flex items-center gap-1.5 border-l border-[var(--color-border-strong)] px-2.5 py-1.5 text-[12px] font-bold transition-colors ${
                  viewMode === "table"
                    ? "bg-[var(--color-primary-navy)] text-white"
                    : "text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Register</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-select"
                className="text-[12.5px] font-semibold text-[var(--color-text-muted)]"
              >
                Sortierung
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => {
                  setAnimateCards(false);
                  setSort(e.target.value as SortOrder);
                }}
                className="rounded-none border border-[var(--color-border-strong)] bg-white px-3 py-1.5 text-[13px] font-semibold text-[var(--color-primary-navy)] focus:border-[var(--color-action-teal)] focus:outline-none"
              >
                <option value="newest">Neueste zuerst</option>
                <option value="incident_desc">Vorfalldatum</option>
                <option value="oldest">Älteste zuerst</option>
                <option value="title_asc">Titel A–Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Status Rule */}
      <div className="flex items-center justify-between border-b-2 border-[var(--color-primary-navy)] pb-2 text-[13px] text-[var(--color-text-muted)]">
        <span>
          <strong className="font-bold text-[var(--color-primary-navy)]">
            {total}
          </strong>{" "}
          {total === 1 ? "Akte" : "Akten"}
          {isSearching ? ` für „${query.trim()}“` : " im Verzeichnis"}
        </span>
        {(isSearching || category !== "Alle" || sort !== "newest") && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[12.5px] font-bold text-[var(--color-action-teal)] hover:underline"
          >
            Filter zurücksetzen
          </button>
        )}
      </div>

      {/* Article / Dossier List or Register Table */}
      {articles.length === 0 ? (
        <div className="border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-accent-gold)] bg-[var(--color-breadcrumb-bg)] px-6 py-12 text-center">
          <p className="editorial-h2 text-[19px]">
            Keine passenden Akten gefunden
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] text-[var(--color-text-muted)]">
            Für Ihre Suchanfrage liegt aktuell kein Archivdokument vor. Sie
            können die Filter zurücksetzen oder direkt einen neuen Eintrag
            anlegen.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="pressable rounded-[2px] border border-[var(--color-primary-navy)] bg-white px-4 py-2 text-[13.5px] font-bold text-[var(--color-primary-navy)]"
            >
              Alle Akten anzeigen
            </button>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="pressable rounded-[2px] bg-[var(--color-action-teal)] px-4 py-2 text-[13.5px] font-bold text-white"
            >
              Neue Akte anlegen
            </button>
          </div>
        </div>
      ) : viewMode === "table" ? (
        <div className="overflow-x-auto border border-[var(--color-border-subtle)] bg-white">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b-2 border-[var(--color-primary-navy)] bg-[var(--color-breadcrumb-bg)] text-[11.5px] font-bold uppercase tracking-wider text-[var(--color-primary-navy)]">
                <th className="px-4 py-3">Aktenzeichen</th>
                <th className="px-4 py-3">Titel &amp; Sachgebiet</th>
                <th className="px-4 py-3 whitespace-nowrap">Vorfall</th>
                <th className="px-4 py-3 whitespace-nowrap">Umfang</th>
                <th className="px-4 py-3 text-right">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)]">
              {articles.map((article: SearchArticleResult) => {
                const detailHref = getDocumentHref(article);
                return (
                  <tr
                    key={article.docId}
                    className="transition-colors hover:bg-[var(--color-breadcrumb-bg)]/50"
                  >
                    <td className="px-4 py-3 align-top">
                      <CopyBadge docId={article.docId} />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <Link
                        href={detailHref}
                        className="font-serif-editorial font-bold text-[var(--color-primary-navy)] hover:text-[var(--color-action-teal)] hover:underline"
                      >
                        {article.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--color-text-muted)]">
                        <span className="font-bold uppercase text-[var(--color-action-teal)]">
                          {article.category}
                        </span>
                        <span>·</span>
                        <span>{article.author}</span>
                      </div>
                    </td>
                    <td className="font-mono-code px-4 py-3 align-top whitespace-nowrap text-[12px] text-[var(--color-text-muted)]">
                      {article.incidentDate}
                    </td>
                    <td className="px-4 py-3 align-top whitespace-nowrap text-[12.5px] text-[var(--color-text-muted)]">
                      {article.wordCount} W. · {article.pageCount} S.
                    </td>
                    <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void openOrDownloadArticlePdf(article, false)
                          }
                          className="pressable inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[var(--color-border-strong)] bg-white px-2 py-1 text-[11.5px] font-bold text-[var(--color-primary-navy)] hover:border-[var(--color-primary-navy)]"
                        >
                          <FileText className="h-3 w-3" />
                          <span>PDF</span>
                        </button>
                        <Link
                          href={detailHref}
                          className="pressable inline-flex items-center gap-1 rounded-[2px] bg-[var(--color-primary-navy)] px-2.5 py-1 text-[11.5px] font-bold text-white hover:bg-[var(--color-action-teal)]"
                        >
                          <span>Öffnen</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {articles.map((article, idx) => (
            <ArticleCard
              key={article.docId}
              article={article}
              isSearching={isSearching}
              index={idx}
              animateEnter={animateCards}
            />
          ))}
        </div>
      )}

      <PublishSheet
        open={sheetOpen}
        initialFile={droppedFile}
        onClose={() => {
          setSheetOpen(false);
          setDroppedFile(null);
        }}
        onPublished={() => {
          void refreshFromStore();
        }}
      />
    </div>
  );
}
