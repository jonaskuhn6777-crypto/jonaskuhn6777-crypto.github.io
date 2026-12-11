"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import type { ArticleRecord } from "@/lib/articles-data";
import { PublishForm } from "./PublishForm";

interface PublishSheetProps {
  open: boolean;
  initialFile?: File | null;
  onClose: () => void;
  onPublished: (article: ArticleRecord) => void;
}

export function PublishSheet({
  open,
  initialFile = null,
  onClose,
  onPublished,
}: PublishSheetProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-sheet-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-[#122647]/65 backdrop-blur-[2px]"
          />

          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "translateY(14px) scale(0.96)" }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: "translateY(0px) scale(1)" }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "translateY(10px) scale(0.97)" }
            }
            transition={{
              duration: shouldReduceMotion ? 0.18 : 0.26,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-none border border-[var(--color-primary-navy)] bg-white shadow-[0_24px_64px_rgba(18,38,71,0.35)]"
          >
            <div className="flex items-center justify-between gap-4 border-b-[3px] border-[var(--color-accent-gold)] bg-[var(--color-primary-navy)] px-5 py-4 text-white sm:px-7">
              <div>
                <span className="font-mono-code text-[11px] font-semibold uppercase tracking-widest text-[var(--color-accent-gold)]">
                  DIREKTEINREICHUNG · IDF ARCHIV
                </span>
                <h2
                  id="publish-sheet-title"
                  className="font-serif-editorial mt-0.5 text-[20px] font-bold text-white"
                >
                  Akte erstellen oder Dokument hochladen
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fenster schließen"
                className="pressable rounded-[2px] border border-white/30 p-1.5 text-white hover:border-[var(--color-accent-gold)] hover:text-[var(--color-accent-gold)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 sm:p-7">
              <PublishForm
                initialFile={initialFile}
                onSuccess={(article) => {
                  onPublished(article);
                }}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
