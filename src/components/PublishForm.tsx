"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  FileUp,
  Loader2,
  PenLine,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  getDocumentHref,
  type ArticleRecord,
} from "@/lib/articles-data";
import {
  MAX_UPLOAD_BYTES,
  openOrDownloadArticlePdf,
  publishClientArticle,
} from "@/lib/client-store";
import { CATEGORIES, type ArticleCategory } from "@/lib/doc-id";
import { ArticleContent } from "./ArticleContent";

interface PublishFormProps {
  initialFile?: File | null;
  onSuccess?: (article: ArticleRecord) => void;
}

type SubmitMode = "article" | "upload";
type EditorTab = "write" | "preview";

const ALLOWED_EXT = /\.(pdf|txt|md|markdown|csv|json)$/i;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PublishForm({
  initialFile = null,
  onSuccess,
}: PublishFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [mode, setMode] = useState<SubmitMode>(
    initialFile ? "upload" : "article",
  );
  const [editorTab, setEditorTab] = useState<EditorTab>("write");
  const [file, setFile] = useState<File | null>(initialFile);
  const [dragging, setDragging] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ArticleCategory>("Vorfallbericht");
  const [incidentDate, setIncidentDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [author, setAuthor] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState<{
    article: ArticleRecord;
    note?: string;
  } | null>(null);

  useEffect(() => {
    if (initialFile) {
      setMode("upload");
      applySelectedFile(initialFile);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFile]);

  const applySelectedFile = (selected: File | null) => {
    setError(null);
    if (!selected) {
      setFile(null);
      return;
    }

    if (selected.size === 0) {
      setError("Die ausgewählte Datei ist leer.");
      return;
    }
    if (selected.size > MAX_UPLOAD_BYTES) {
      setError("Die Datei überschreitet das Limit von 15 MB.");
      return;
    }
    if (!ALLOWED_EXT.test(selected.name)) {
      setError(
        "Nicht unterstütztes Dateiformat. Erlaubt sind PDF, MD, TXT, CSV und JSON.",
      );
      return;
    }

    setFile(selected);
    if (!title.trim()) {
      const derived = selected.name
        .replace(/\.[^.]+$/, "")
        .replace(/[_-]+/g, " ")
        .trim();
      if (derived) setTitle(derived);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      applySelectedFile(dropped);
    }
  };

  const insertMarkdownSnippet = (snippet: string) => {
    setEditorTab("write");
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const before = content.slice(0, start);
    const after = content.slice(end);
    const next = `${before}${snippet}${after}`;
    setContent(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "upload" && !file) {
      setError("Bitte wählen Sie ein Dokument zum Hochladen aus.");
      return;
    }
    if (!file && !title.trim()) {
      setError("Bitte geben Sie einen Aktentitel an oder laden Sie eine Datei hoch.");
      return;
    }
    if (!file && !content.trim()) {
      setError("Bitte verfassen Sie einen Artikelinhalt oder hängen Sie ein Dokument an.");
      return;
    }

    setSubmitting(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await publishClientArticle(
        {
          title: title.trim(),
          category,
          incidentDate,
          author: author.trim(),
          tags,
          summary: summary.trim(),
          content: content.trim(),
        },
        file,
      );

      setPublished({
        article: res.article,
        note: res.extractionNote,
      });
      setTitle("");
      setSummary("");
      setContent("");
      setTagsInput("");
      setFile(null);
      setEditorTab("write");
      if (fileInputRef.current) fileInputRef.current.value = "";
      onSuccess?.(res.article);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unbekannter Fehler beim Veröffentlichen.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const dropzoneSection = (
    <div>
      <label className="micro-label mb-2 block">
        {mode === "upload"
          ? "Quelldokument hochladen * (Volltext wird automatisch extrahiert)"
          : "Dokument anhängen (optional — PDF, MD, TXT, CSV, JSON)"}
      </label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative border border-dashed p-5 text-center transition-colors ${
          dragging
            ? "border-[var(--color-action-teal)] bg-[#EEF5FA]"
            : "border-[var(--color-border-strong)] bg-[var(--color-breadcrumb-bg)]/70 hover:border-[var(--color-primary-navy)]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md,.markdown,.csv,.json,application/pdf,text/plain,text/markdown,text/csv,application/json"
          onChange={(e) => applySelectedFile(e.target.files?.[0] ?? null)}
          className="sr-only"
          id="document-upload-input"
        />

        {!file ? (
          <label
            htmlFor="document-upload-input"
            className="flex cursor-pointer flex-col items-center gap-2"
          >
            <div className="flex h-10 w-10 items-center justify-center border border-[var(--color-border-subtle)] bg-white">
              <FileUp
                className="h-5 w-5 text-[var(--color-primary-navy)]"
                strokeWidth={1.9}
              />
            </div>
            <p className="text-[14px] font-bold text-[var(--color-primary-navy)]">
              PDF, Markdown, TXT, CSV oder JSON hierher ziehen oder auswählen
            </p>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Maximal 15 MB · Inhalte werden sofort extrahiert, mit einer
              .pdf-Signatur versehen &amp; im Volltext durchsuchbar
            </p>
          </label>
        ) : (
          <div className="flex items-center justify-between gap-3 border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-left">
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-bold text-[var(--color-primary-navy)]">
                {file.name}
              </p>
              <p className="text-[12px] text-[var(--color-text-muted)]">
                {formatBytes(file.size)} · Bereit zur Textextraktion &amp;
                Signaturvergabe
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              aria-label="Ausgewählte Datei entfernen"
              className="pressable rounded-[2px] border border-[var(--color-border-subtle)] p-1.5 text-[var(--color-text-muted)] hover:border-[var(--color-primary-navy)] hover:text-[var(--color-primary-navy)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {published && (
        <div
          role="status"
          className="border border-[var(--success)] border-l-4 bg-[var(--success-soft)] p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--success)]"
              strokeWidth={2.2}
            />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14.5px] font-bold text-[var(--color-primary-navy)]">
                  Dokument veröffentlicht &amp; volltextindexiert
                </p>
                <span className="font-mono-code rounded-[2px] border border-[var(--color-primary-navy)] bg-white px-2.5 py-0.5 text-[12px] font-semibold text-[var(--color-primary-navy)]">
                  {published.article.docId}
                </span>
              </div>
              <p className="text-[13.5px] text-[var(--color-text-primary)]">
                „{published.article.title}“ ist ab sofort über die Volltextsuche
                und als PDF abrufbar.
              </p>
              {published.note && (
                <p className="text-[12.5px] text-[var(--color-text-muted)]">
                  {published.note}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={getDocumentHref(published.article)}
                  className="pressable inline-flex items-center gap-1.5 rounded-[2px] bg-[var(--color-primary-navy)] px-4 py-1.5 text-[12.5px] font-bold text-white hover:bg-[var(--color-action-teal)]"
                >
                  <span>Akte öffnen</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    void openOrDownloadArticlePdf(published.article, false)
                  }
                  className="pressable inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[var(--color-primary-navy)] bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--color-primary-navy)]"
                >
                  PDF anzeigen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode Switch Tabs */}
      <div
        role="tablist"
        aria-label="Einreichungsmodus wählen"
        className="grid grid-cols-2 border border-[var(--color-border-strong)] bg-[var(--color-breadcrumb-bg)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "article"}
          onClick={() => setMode("article")}
          className={`flex items-center justify-center gap-2 border-b-[3px] px-4 py-3 text-[13.5px] font-bold transition-colors ${
            mode === "article"
              ? "border-b-[var(--color-accent-gold)] bg-[var(--color-primary-navy)] text-white"
              : "border-b-transparent bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
          }`}
        >
          <PenLine className="h-4 w-4" strokeWidth={2} />
          <span>Artikel verfassen</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === "upload"}
          onClick={() => setMode("upload")}
          className={`flex items-center justify-center gap-2 border-l border-[var(--color-border-strong)] border-b-[3px] px-4 py-3 text-[13.5px] font-bold transition-colors ${
            mode === "upload"
              ? "border-b-[var(--color-accent-gold)] bg-[var(--color-primary-navy)] text-white"
              : "border-b-transparent bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
          }`}
        >
          <FileText className="h-4 w-4" strokeWidth={2} />
          <span>Dokument direkt hochladen</span>
        </button>
      </div>

      {/* Auto-ID preview strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-accent-gold)] bg-[var(--color-breadcrumb-bg)] px-4 py-3">
        <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--color-primary-navy)]">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[var(--color-accent-gold-dark)]"
            strokeWidth={2}
          />
          <span>Automatische Aktenzeichen-Vergabe beim Einreichen:</span>
        </div>
        <code className="font-mono-code rounded-[2px] border border-[var(--color-border-strong)] bg-white px-2.5 py-0.5 text-[12px] font-semibold text-[var(--color-primary-navy)]">
          XXXXXXXXXXXXXX-XXXX.pdf
        </code>
      </div>

      {/* Upload mode leads with dropzone */}
      {mode === "upload" && dropzoneSection}

      {/* Title */}
      <div>
        <label htmlFor="article-title" className="micro-label mb-1.5 block">
          Aktentitel{" "}
          {mode === "article" && !file
            ? "*"
            : "(optional — wird sonst aus Dateiname abgeleitet)"}
        </label>
        <input
          id="article-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="z. B. Protokoll zur spontanen Schreibtischlampen-Justierung"
          className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-action-teal)] focus:outline-none"
        />
      </div>

      {/* Category Buttons */}
      <div>
        <span className="micro-label mb-2 block">Sachgebiet / Kategorie</span>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`pressable rounded-[2px] border px-3.5 py-1.5 text-[13px] font-bold ${
                  active
                    ? "border-[var(--color-primary-navy)] bg-[var(--color-primary-navy)] text-white"
                    : "border-[var(--color-border-strong)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Metadata Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="article-incident-date"
            className="micro-label mb-1.5 block"
          >
            Vorfalldatum
          </label>
          <input
            id="article-incident-date"
            type="date"
            value={incidentDate}
            onChange={(e) => setIncidentDate(e.target.value)}
            className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3.5 py-2 text-[14px] text-[var(--color-text-primary)] focus:border-[var(--color-action-teal)] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="article-author" className="micro-label mb-1.5 block">
            Autor / Dienststelle
          </label>
          <input
            id="article-author"
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="z. B. Referat Flur Nord"
            className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3.5 py-2 text-[14px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-action-teal)] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="article-tags" className="micro-label mb-1.5 block">
            Schlagwörter (Komma)
          </label>
          <input
            id="article-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Kaffee, Etiketten, Etage 3"
            className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3.5 py-2 text-[14px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-action-teal)] focus:outline-none"
          />
        </div>
      </div>

      {/* Summary */}
      <div>
        <label htmlFor="article-summary" className="micro-label mb-1.5 block">
          Kurzfassung (optional — wird sonst automatisch erstellt)
        </label>
        <input
          id="article-summary"
          type="text"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Prägnante Zusammenfassung in ein bis zwei Sätzen"
          className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-[14.5px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-action-teal)] focus:outline-none"
        />
      </div>

      {/* Content with Markdown Toolbar + Live Preview */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="article-content" className="micro-label">
            {mode === "upload"
              ? "Begleittext / Einordnung (optional)"
              : `Akteninhalt (Markdown unterstützt) ${!file ? "*" : ""}`}
          </label>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setEditorTab("write")}
              className={`rounded-[2px] border px-2.5 py-0.5 text-[11.5px] font-bold ${
                editorTab === "write"
                  ? "border-[var(--color-primary-navy)] bg-[var(--color-primary-navy)] text-white"
                  : "border-[var(--color-border-subtle)] bg-white text-[var(--color-text-muted)]"
              }`}
            >
              Bearbeiten
            </button>
            <button
              type="button"
              onClick={() => setEditorTab("preview")}
              className={`inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-0.5 text-[11.5px] font-bold ${
                editorTab === "preview"
                  ? "border-[var(--color-primary-navy)] bg-[var(--color-primary-navy)] text-white"
                  : "border-[var(--color-border-subtle)] bg-white text-[var(--color-text-muted)]"
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>Vorschau</span>
            </button>
          </div>
        </div>

        {editorTab === "write" ? (
          <div className="border border-[var(--color-border-strong)] bg-white">
            <div className="flex flex-wrap items-center gap-1 border-b border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] px-2.5 py-1.5">
              {[
                { label: "H2", snippet: "## Abschnitt\n\n" },
                { label: "Fett", snippet: "**wichtig**" },
                { label: "Kursiv", snippet: "*Hinweis*" },
                { label: "Liste", snippet: "- Punkt 1\n- Punkt 2\n" },
                { label: "Zitat", snippet: "> „Zitattext“\n" },
              ].map((tool) => (
                <button
                  key={tool.label}
                  type="button"
                  onClick={() => insertMarkdownSnippet(tool.snippet)}
                  className="pressable rounded-[2px] border border-[var(--color-border-subtle)] bg-white px-2 py-0.5 text-[11.5px] font-semibold text-[var(--color-primary-navy)] hover:border-[var(--color-primary-navy)]"
                >
                  {tool.label}
                </button>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              id="article-content"
              rows={mode === "upload" ? 4 : 7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                file || mode === "upload"
                  ? "Optionale Einordnung zum hochgeladenen Dokument..."
                  : "## Ablauf\n\nBeschreiben Sie den Vorgang möglichst detailreich..."
              }
              className="w-full rounded-none border-0 bg-white px-3.5 py-3 text-[14.5px] leading-relaxed text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:outline-none"
            />
          </div>
        ) : (
          <div className="min-h-[160px] border border-[var(--color-border-strong)] bg-[var(--color-breadcrumb-bg)]/50 p-4">
            {content.trim() ? (
              <ArticleContent markdown={content} />
            ) : (
              <p className="text-[13.5px] text-[var(--color-text-muted)]">
                Noch kein Akteninhalt eingegeben.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Article mode places optional attachment below */}
      {mode === "article" && dropzoneSection}

      {error && (
        <p
          role="alert"
          className="border border-[var(--danger)] border-l-4 bg-[var(--danger-soft)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--danger)]"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-subtle)] pt-4">
        <p className="text-[12.5px] text-[var(--color-text-muted)]">
          Jede Veröffentlichung erhält sofort ein eindeutiges .pdf-Aktenzeichen
          und wird im Volltext indexiert.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="pressable inline-flex items-center gap-2 rounded-[2px] bg-[var(--color-action-teal)] px-6 py-2.5 text-[14px] font-bold text-white hover:bg-[var(--color-action-teal-hover)] disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>
            {submitting
              ? "Signatur wird vergeben…"
              : "Veröffentlichen & Signatur vergeben"}
          </span>
        </button>
      </div>
    </form>
  );
}
