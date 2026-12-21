"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import {
  addNote,
  isBookmarked,
  isCompleted,
  markComplete,
  setLastLesson,
  toggleBookmark,
} from "@/lib/progress";

/**
 * The lesson reader shell — the platform's most carefully designed surface.
 * Controls: adjustable text size, adjustable line height, night reading,
 * distraction-free mode, print, bookmark and personal note. All reader
 * chrome is interface (translated); the lesson content passed as children
 * keeps its own language. Study state is local in this phase (lib/progress).
 */
export function ReaderShell({
  slug,
  titleUr,
  statusLabelUr,
  children,
}: {
  slug: string;
  titleUr: string;
  statusLabelUr: string;
  children: ReactNode;
}) {
  const { reading, setReading } = useTheme();
  const { notify } = useToast();
  const t = useTranslations("reader");
  const tCommon = useTranslations("common");
  const [size, setSize] = useState(1);
  const [leading, setLeading] = useState(1);
  const [focusMode, setFocusMode] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    // One-shot sync with localStorage — deferred to a microtask so state
    // updates run in a callback, not synchronously in the effect body.
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setBookmarked(isBookmarked(slug));
      setDone(isCompleted(slug));
      setLastLesson({ slug, titleUr });
    });
    return () => {
      cancelled = true;
      document.documentElement.removeAttribute("data-focus");
    };
  }, [slug, titleUr]);

  const toggleFocus = () => {
    const next = !focusMode;
    setFocusMode(next);
    document.documentElement.setAttribute("data-focus", next ? "on" : "off");
  };

  const onBookmark = () => {
    const added = toggleBookmark({ slug, titleUr });
    setBookmarked(added);
    notify(added ? t("toastBookmarked") : t("toastBookmarkRemoved"), "success");
  };

  const onSaveNote = () => {
    if (!noteText.trim()) return;
    addNote(slug, titleUr, noteText.trim());
    setNoteText("");
    setNoteOpen(false);
    notify(t("toastNoteSaved"), "success");
  };

  const onMarkComplete = () => {
    markComplete(slug);
    setDone(true);
    notify(t("toastCompleted"), "success");
  };

  return (
    <div>
      {/* Reader control bar */}
      <div className="no-print sticky top-16 z-30 mb-6 border-y border-line/60 bg-surface/95 py-2 backdrop-blur">
        <div className="reader-shell mx-auto flex max-w-3xl flex-wrap items-center gap-2 px-4">
          <div className="flex items-center gap-1 rounded-md border border-line bg-surface-raised p-1">
            <button
              type="button"
              aria-label={t("textSmaller")}
              onClick={() => setSize((s) => Math.max(0, s - 1))}
              className="rounded px-2 py-1 text-sm hover:bg-surface-alt"
            >
              ا−
            </button>
            <span aria-hidden className="px-1 text-sm text-ink-muted">
              | خط |
            </span>
            <button
              type="button"
              aria-label={t("textLarger")}
              onClick={() => setSize((s) => Math.min(3, s + 1))}
              className="rounded px-2 py-1 text-sm hover:bg-surface-alt"
            >
              ا+
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-md border border-line bg-surface-raised p-1">
            <button
              type="button"
              aria-label={t("lineHeightLess")}
              onClick={() => setLeading((l) => Math.max(0, l - 1))}
              className="rounded px-2 py-1 text-sm hover:bg-surface-alt"
            >
              ⇕−
            </button>
            <button
              type="button"
              aria-label={t("lineHeightMore")}
              onClick={() => setLeading((l) => Math.min(2, l + 1))}
              className="rounded px-2 py-1 text-sm hover:bg-surface-alt"
            >
              ⇕+
            </button>
          </div>

          <button
            type="button"
            onClick={() => setReading(reading === "night" ? "day" : "night")}
            aria-pressed={reading === "night"}
            className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
              reading === "night" ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface-raised text-ink-muted hover:text-ink"
            }`}
          >
            {reading === "night" ? `☀ ${tCommon("dayReading")}` : `🌙 ${tCommon("nightReading")}`}
          </button>

          <button
            type="button"
            onClick={toggleFocus}
            aria-pressed={focusMode}
            className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
              focusMode ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface-raised text-ink-muted hover:text-ink"
            }`}
          >
            {focusMode ? `⤢ ${t("regularReading")}` : `⤢ ${t("focusMode")}`}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-md border border-line bg-surface-raised px-3 py-1.5 text-sm text-ink-muted hover:text-ink"
          >
            🖨 {t("print")}
          </button>

          <span className="flex-1" aria-hidden />

          <button
            type="button"
            onClick={onBookmark}
            aria-pressed={bookmarked}
            className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
              bookmarked ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface-raised text-ink-muted hover:text-ink"
            }`}
          >
            {bookmarked ? t("bookmarkSaved") : t("bookmarkAdd")}
          </button>

          <button
            type="button"
            onClick={() => setNoteOpen(true)}
            className="rounded-md border border-line bg-surface-raised px-3 py-1.5 text-sm text-ink-muted hover:text-ink"
          >
            {t("noteButton")}
          </button>
        </div>
      </div>

      {/* Demo status banner — honest, per academic integrity rules */}
      <p className="reader-shell mx-auto mb-6 max-w-3xl rounded-md border border-warning/50 bg-warning/5 px-4 py-3 text-sm leading-7 text-ink-muted">
        ⚠{" "}
        <span className="font-urdu" dir="rtl" lang="ur">
          {statusLabelUr}
        </span>
      </p>

      {/* Reading column */}
      <article
        className="reader reader-shell mx-auto max-w-3xl"
        data-size={size}
        data-leading={leading}
      >
        {children}

        <div className="no-print mt-8 flex justify-center border-t border-line pt-6">
          <button
            type="button"
            onClick={onMarkComplete}
            disabled={done}
            className="rounded-md bg-primary px-6 py-3 text-base text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
          >
            {done ? t("completedButton") : t("markComplete")}
          </button>
        </div>
      </article>

      <Modal
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        title={t("noteModalTitle")}
        footer={
          <>
            <button
              type="button"
              onClick={onSaveNote}
              className="rounded-md bg-primary px-4 py-2 text-base text-on-primary hover:bg-primary-soft"
            >
              {tCommon("save")}
            </button>
            <button
              type="button"
              onClick={() => setNoteOpen(false)}
              className="rounded-md border border-line px-4 py-2 text-base hover:bg-surface-alt"
            >
              {tCommon("cancel")}
            </button>
          </>
        }
      >
        <p className="mb-2 text-sm text-ink-muted">{t("notePrivacy")}</p>
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          rows={5}
          dir="rtl"
          placeholder={t("noteEditorPlaceholder")}
          className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base leading-8 focus:border-primary focus:outline-none"
        />
      </Modal>
    </div>
  );
}
