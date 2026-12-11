"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Download,
  FileCode2,
  Link2,
  Loader2,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import type { ArticleRecord } from "@/lib/articles-data";
import {
  deleteClientArticle,
  openOrDownloadArticleMarkdown,
  openOrDownloadArticlePdf,
  updateClientArticle,
} from "@/lib/client-store";
import { CATEGORIES, type ArticleCategory } from "@/lib/doc-id";

interface ArticleActionsProps {
  article: ArticleRecord;
  onUpdated?: (updated: ArticleRecord) => void;
}

export function ArticleActions({ article, onUpdated }: ArticleActionsProps) {
  const router = useRouter();
  const docId = article.docId;

  const [linkCopied, setLinkCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState(article.title);
  const [category, setCategory] = useState<ArticleCategory>(article.category);
  const [incidentDate, setIncidentDate] = useState(article.incidentDate);
  const [author, setAuthor] = useState(article.author);
  const [tagsInput, setTagsInput] = useState(article.tags.join(", "));
  const [summary, setSummary] = useState(article.summary);
  const [content, setContent] = useState(article.content);

  const [error, setError] = useState<string | null>(null);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Der Aktentitel darf nicht leer sein.");
      return;
    }

    setSaving(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const updated = await updateClientArticle(docId, {
        title: title.trim(),
        category,
        incidentDate,
        author: author.trim(),
        tags,
        summary: summary.trim(),
        content: content.trim(),
      });
      if (!updated) {
        throw new Error("Akte konnte nicht aktualisiert werden.");
      }
      setEditing(false);
      onUpdated?.(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Speichern fehlgeschlagen.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await deleteClientArticle(docId);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Löschen fehlgeschlagen.");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void openOrDownloadArticlePdf(article, true)}
          className="pressable inline-flex cursor-pointer items-center gap-2 rounded-[2px] bg-[var(--color-action-teal)] px-4 py-2 text-[13.5px] font-bold text-white hover:bg-[var(--color-action-teal-hover)]"
        >
          <Download className="h-4 w-4" strokeWidth={2.1} />
          <span>PDF herunterladen</span>
        </button>

        <button
          type="button"
          onClick={() => void openOrDownloadArticlePdf(article, false)}
          className="pressable inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[var(--color-primary-navy)] bg-white px-4 py-2 text-[13.5px] font-bold text-[var(--color-primary-navy)] hover:bg-[var(--color-breadcrumb-bg)]"
        >
          <span>Im Browser öffnen</span>
        </button>

        <button
          type="button"
          onClick={() => openOrDownloadArticleMarkdown(article)}
          className="pressable inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[var(--color-border-strong)] bg-white px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
        >
          <FileCode2 className="h-4 w-4 text-[var(--color-action-teal)]" strokeWidth={1.9} />
          <span>Markdown / KI</span>
        </button>

        <button
          type="button"
          onClick={copyLink}
          className="pressable inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-border-strong)] bg-white px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
        >
          {linkCopied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--success)]" strokeWidth={2.3} />
              <span className="text-[var(--success)]">Link kopiert</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5 text-[var(--color-action-teal)]" strokeWidth={1.9} />
              <span>Link kopieren</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setTitle(article.title);
            setCategory(article.category);
            setIncidentDate(article.incidentDate);
            setAuthor(article.author);
            setTagsInput(article.tags.join(", "));
            setSummary(article.summary);
            setContent(article.content);
            setEditing((prev) => !prev);
          }}
          aria-expanded={editing}
          className={`pressable inline-flex items-center gap-1.5 rounded-[2px] border px-3.5 py-2 text-[13px] font-semibold ${
            editing
              ? "border-[var(--color-primary-navy)] bg-[var(--color-primary-navy)] text-white"
              : "border-[var(--color-border-strong)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-breadcrumb-bg)]"
          }`}
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span>Bearbeiten</span>
        </button>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="pressable ml-auto inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-white px-3 py-2 text-[12.5px] font-semibold text-[var(--color-text-muted)] hover:border-[var(--danger)] hover:text-[var(--danger)]"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Entfernen</span>
          </button>
        ) : (
          <div className="ml-auto flex items-center gap-2 rounded-[2px] border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-1.5">
            <span className="text-[12px] font-bold text-[var(--danger)]">
              Akte löschen?
            </span>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="pressable rounded-[2px] bg-[var(--danger)] px-2.5 py-0.5 text-[12px] font-bold text-white disabled:opacity-60"
            >
              {deleting ? "…" : "Ja"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="pressable rounded-[2px] border border-[var(--color-border-strong)] bg-white px-2 py-0.5 text-[12px] font-medium text-[var(--color-text-primary)]"
            >
              Abbrechen
            </button>
          </div>
        )}
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 border border-[var(--color-primary-navy)] border-l-4 border-l-[var(--color-accent-gold)] bg-[var(--color-breadcrumb-bg)] p-5"
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-2.5">
            <h3 className="editorial-h2 text-[17px]">
              Akte {docId} bearbeiten
            </h3>
            <button
              type="button"
              onClick={() => setEditing(false)}
              aria-label="Bearbeitung schließen"
              className="rounded-[2px] border border-[var(--color-border-strong)] bg-white p-1 text-[var(--color-text-muted)] hover:text-[var(--color-primary-navy)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div>
            <label htmlFor="edit-title" className="micro-label mb-1 block">
              Aktentitel *
            </label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3 py-2 text-[14.5px] text-[var(--color-text-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="edit-category" className="micro-label mb-1 block">
                Kategorie
              </label>
              <select
                id="edit-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3 py-2 text-[13.5px]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="edit-date" className="micro-label mb-1 block">
                Vorfalldatum
              </label>
              <input
                id="edit-date"
                type="date"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label htmlFor="edit-author" className="micro-label mb-1 block">
                Autor / Dienststelle
              </label>
              <input
                id="edit-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3 py-2 text-[13.5px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-summary" className="micro-label mb-1 block">
                Kurzfassung
              </label>
              <input
                id="edit-summary"
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label htmlFor="edit-tags" className="micro-label mb-1 block">
                Schlagwörter (Komma)
              </label>
              <input
                id="edit-tags"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3 py-2 text-[13.5px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-content" className="micro-label mb-1 block">
              Akteninhalt (Markdown)
            </label>
            <textarea
              id="edit-content"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-none border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-[14px] leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="pressable rounded-[2px] border border-[var(--color-border-strong)] bg-white px-4 py-2 text-[13px] font-bold text-[var(--color-text-primary)]"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={saving}
              className="pressable inline-flex items-center gap-1.5 rounded-[2px] bg-[var(--color-action-teal)] px-5 py-2 text-[13px] font-bold text-white hover:bg-[var(--color-action-teal-hover)] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Änderungen speichern</span>
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="text-[13px] font-semibold text-[var(--danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
