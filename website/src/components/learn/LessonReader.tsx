"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "@/components/theme/ThemeProvider";
import { LessonBlockRenderer } from "@/components/learn/LessonBlockRenderer";
import { VideoEmbed } from "@/components/learn/VideoEmbed";
import { LessonNavigation } from "@/components/learn/LessonNavigation";
import { dbBlocksToLessonBlocks, groupIntoSections, type DbBlockRow } from "@/lib/lessonSections";
import { COPY_PERMISSION_NOTICES_UR } from "@/lib/constants/content";
import type { AppLocale } from "@/i18n/content";

/**
 * The full-text digital madrasa reader (Prompt 7). Reader chrome (controls,
 * TOC, resume, notes, completion, provenance) is interface and follows the
 * interface locale; the scholarly blocks themselves are CONTENT and keep
 * their recorded Arabic/Urdu in both locales (§4).
 */

const CHUNK = 40; // §9 — first render chunk; more stream in as you scroll

export interface ReaderEdition {
  editionLabel: string;
  publisherNameUr: string | null;
  yearPublishedGregorian: number | null;
  volumeCount: number;
  licenseStatus: string;
}

export interface LessonReaderProps {
  code: string;
  lessonId: string;
  titleUr: string;
  subjectGroupKey: string;
  subjectNameUr: string;
  subjectNameEn?: string | null;
  bookTitleUr: string;
  bookTitleEn?: string | null;
  bookTitleAr: string;
  copyrightStatus: string;
  verificationStatus: string;
  estimatedMinutes: number;
  rows: DbBlockRow[];
  objectives: string[] | null;
  prerequisitesUr: string[] | null;
  editions: ReaderEdition[];
  videos: { titleUr: string; youtubeUrl: string }[];
  prev?: { slug: string; titleUr: string };
  next?: { slug: string; titleUr: string };
  children?: ReactNode; // header context rendered above sections
}

interface ReaderState {
  progress: { status: string; completedAt: string | null } | null;
  bookmarks: { id: string; blockOrderIndex: number }[];
  highlights: { id: string; blockOrderIndex: number }[];
  revision: { id: string; blockOrderIndex: number }[];
  notes: { id: string; blockOrderIndex: number | null; bodyUr: string }[];
  lastSeenBlock: number | null;
}

const EMPTY_STATE: ReaderState = {
  progress: null,
  bookmarks: [],
  highlights: [],
  revision: [],
  notes: [],
  lastSeenBlock: null,
};

export function LessonReader(props: LessonReaderProps) {
  const { reading, setReading } = useTheme();
  const t = useTranslations("reader");
  const tCommon = useTranslations("common");
  const locale = useLocale() as AppLocale;
  const [size, setSize] = useState(1);
  const [leading, setLeading] = useState(1);
  const [focusMode, setFocusMode] = useState(false);
  const [visibleCount, setVisibleCount] = useState(CHUNK);
  const [state, setState] = useState<ReaderState>(EMPTY_STATE);
  const [authenticated, setAuthenticated] = useState(false);
  const [noteTarget, setNoteTarget] = useState<number | null>(null);
  const [noteText, setNoteText] = useState("");
  const [resumeBanner, setResumeBanner] = useState<number | null>(null);
  const [copiedBlock, setCopiedBlock] = useState<number | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const secondsRef = useRef(0);

  const { rows } = props;
  const subjectName = locale === "en" && props.subjectNameEn ? props.subjectNameEn : props.subjectNameUr;
  const bookTitle = locale === "en" && props.bookTitleEn ? props.bookTitleEn : props.bookTitleUr;

  // --- server study state (anonymous → silent skip, §7 "persist securely") ---
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/reader/${props.code}`, { cache: "no-store" });
        if (!res.ok) return; // anonymous → localStorage-only below
        const data = await res.json();
        if (cancelled || !data.ok || !data.data.lesson) return;
        setAuthenticated(true);
        setState({
          progress: data.data.progress,
          bookmarks: data.data.bookmarks ?? [],
          highlights: data.data.highlights ?? [],
          revision: data.data.revision ?? [],
          notes: data.data.notes ?? [],
          lastSeenBlock: data.data.lastSeenBlock,
        });
        if (data.data.lastSeenBlock && data.data.lastSeenBlock > 1) {
          setResumeBanner(data.data.lastSeenBlock);
        }
      } catch {
        /* offline — anonymous path */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [props.code]);

  // --- reading progress ping (lastSeenBlock + seconds, PUT /api/progress/complete) ---
  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => {
      secondsRef.current = Math.round((Date.now() - started) / 1000);
    }, 1000);
    const onLeave = () => {
      if (document.visibilityState !== "hidden") return;
      void navigator.sendBeacon?.(
        "/api/progress/complete",
        new Blob(
          [
            JSON.stringify({
              lessonId: props.lessonId,
              secondsSpent: secondsRef.current,
              lastSeenBlock: lastVisibleRef.current,
            }),
          ],
          { type: "application/json" },
        ),
      );
    };
    document.addEventListener("visibilitychange", onLeave);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onLeave);
    };
  }, [props.lessonId]);

  // distraction-free mode hides site chrome (globals.css [data-focus="on"])
  useEffect(() => {
    if (focusMode) document.documentElement.setAttribute("data-focus", "on");
    else document.documentElement.removeAttribute("data-focus");
    return () => document.documentElement.removeAttribute("data-focus");
  }, [focusMode]);

  const lastVisibleRef = useRef(1);

  // --- scroll progress strand (visual, 0-100% of document) ---
  const [scrollPct, setScrollPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.round((doc.scrollTop / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // --- §9 lazy chunks: order ordered, more appended as you scroll ---
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(c + CHUNK, rows.length));
        }
      },
      { rootMargin: "1200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rows.length]);

  const blocks = useMemo(
    () => dbBlocksToLessonBlocks(rows, props.objectives, props.prerequisitesUr),
    [rows, props.objectives, props.prerequisitesUr],
  );
  const sectioned = useMemo(
    () => groupIntoSections(rows, blocks, props.subjectGroupKey),
    [rows, blocks, props.subjectGroupKey],
  );

  const arabicParagraphs = useMemo(() => {
    // paragraph numbering: consecutive ARABIC_PASSAGE rows in reading order
    const nums = new Map<number, number>();
    let n = 0;
    for (const row of rows) {
      if (row.type === "ARABIC_PASSAGE") nums.set(row.orderIndex, ++n);
    }
    return nums;
  }, [rows]);

  const isMarked = (kind: "bookmarks" | "highlights", order: number) =>
    state[kind].some((m) => m.blockOrderIndex === order);
  const notesAt = (order: number) => state.notes.filter((nt) => nt.blockOrderIndex === order);

  const mark = async (kind: "BOOKMARK" | "HIGHLIGHT", order: number) => {
    if (!authenticated) return; // anonymous: keep localStorage-only behaviour
    const list = kind === "BOOKMARK" ? "bookmarks" : "highlights";
    const existing = state[list].find((m) => m.blockOrderIndex === order);
    if (existing) {
      setState((s) => ({ ...s, [list]: s[list].filter((m) => m.id !== existing.id) }));
      await fetch(`/api/bookmarks?id=${existing.id}`, { method: "DELETE" });
    } else {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: props.lessonId, blockOrderIndex: order, kind }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setState((s) => ({ ...s, [list]: [...s[list], data.data.bookmark] }));
      }
    }
  };

  const markComplete = async () => {
    if (!authenticated) return;
    const res = await fetch("/api/progress/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: props.lessonId, secondsSpent: secondsRef.current }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setState((s) => ({ ...s, progress: { status: "COMPLETED", completedAt: new Date().toISOString() } }));
    }
  };

  // Prompt 8 §5 — add/remove this lesson on the revision list (kind=REVISION).
  const inRevision = state.revision.length > 0;
  const toggleRevision = async () => {
    if (!authenticated) return;
    if (inRevision) {
      const id = state.revision[0].id;
      setState((s) => ({ ...s, revision: s.revision.filter((r) => r.id !== id) }));
      await fetch(`/api/bookmarks?id=${id}`, { method: "DELETE" });
    } else {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: props.lessonId, blockOrderIndex: 0, kind: "REVISION" }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setState((s) => ({ ...s, revision: [data.data.bookmark] }));
      }
    }
  };

  const saveNote = async () => {
    if (!authenticated || !noteText.trim() || noteTarget === null) return;
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: props.lessonId,
        blockOrderIndex: noteTarget,
        bodyUr: noteText.trim(),
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setState((s) => ({ ...s, notes: [data.data.note, ...s.notes] }));
      setNoteText("");
      setNoteTarget(null);
    }
  };

  const copyPassage = useCallback(
    async (order: number, text: string, source?: string) => {
      const sep = locale === "en" ? ", " : "، ";
      const attribution =
        `— ${props.bookTitleAr} (${bookTitle})` +
        (source ? `${sep}${source}` : "") +
        `${sep}${tCommon("siteName")}`;
      const { volume, page } = (() => {
        const row = rows.find((r) => r.orderIndex === order);
        const d = (row?.data ?? {}) as { volume?: string; page?: string };
        return { volume: d.volume, page: d.page };
      })();
      const loc = [
        volume ? t("volume", { number: volume }) : null,
        page ? t("page", { number: page }) : null,
      ]
        .filter(Boolean)
        .join(sep);
      try {
        await navigator.clipboard.writeText(
          props.copyrightStatus === "PUBLIC_DOMAIN"
            ? `${text}\n${attribution}${loc ? `${sep}${loc}` : ""}`
            : text,
        );
        setCopiedBlock(order);
        setTimeout(() => setCopiedBlock(null), 2000);
      } catch {
        /* clipboard denied */
      }
    },
    [props.bookTitleAr, props.copyrightStatus, rows, bookTitle, locale, t, tCommon],
  );

  const jumpTo = (order: number) => {
    document.getElementById(`b-${order}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const completed = state.progress?.status === "COMPLETED";
  const copyNotice = COPY_PERMISSION_NOTICES_UR[props.copyrightStatus] ?? COPY_PERMISSION_NOTICES_UR.RESEARCHING;
  const edition = props.editions[0];

  const controlBtn =
    "rounded-md border border-line bg-surface-raised px-3 py-1.5 text-sm font-bold text-ink hover:border-primary/40 hover:bg-primary/5";

  return (
    <div
      data-focus={focusMode ? "on" : undefined}
      style={{ fontSize: `${size}rem` }}
      className="mx-auto max-w-6xl px-4 pb-16"
    >
      {/* ---- reading progress strand (fixed, 2px gold fill) ---- */}
      <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent print:hidden">
        <div
          className="progress-strand h-full transition-[width] duration-300"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* ---- reading controls (§7) ---- */}
      <div className="glass-light sticky top-0 z-20 -mx-4 mb-6 flex flex-wrap items-center gap-2 border-b border-line px-4 py-2 print:hidden">
        <label className="flex items-center gap-1 text-xs text-ink-muted">
          {t("textSize")}
          <button
            type="button"
            aria-label={t("textSmaller")}
            onClick={() => setSize((s) => Math.max(0.85, s - 0.08))}
            className={controlBtn}
          >
            أ−
          </button>
          <button
            type="button"
            aria-label={t("textLarger")}
            onClick={() => setSize((s) => Math.min(1.6, s + 0.08))}
            className={controlBtn}
          >
            أ+
          </button>
        </label>
        <label className="flex items-center gap-1 text-xs text-ink-muted">
          {t("lineHeight")}
          <button
            type="button"
            aria-label={t("lineHeightLess")}
            onClick={() => setLeading((l) => Math.max(1, l - 0.15))}
            className={controlBtn}
          >
            ⇕−
          </button>
          <button
            type="button"
            aria-label={t("lineHeightMore")}
            onClick={() => setLeading((l) => Math.min(2.2, l + 0.15))}
            className={controlBtn}
          >
            ⇕+
          </button>
        </label>
        <button type="button" className={controlBtn} onClick={() => setReading(reading === "night" ? "day" : "night")}>
          {reading === "night" ? `☀️ ${tCommon("dayReading")}` : `🌙 ${tCommon("nightReading")}`}
        </button>
        <button type="button" className={controlBtn} onClick={() => setFocusMode((f) => !f)}>
          {focusMode ? t("fullPageMode") : t("focusMode")}
        </button>
        <button type="button" className={controlBtn} onClick={() => window.print()}>
          🖨️ {t("print")}
        </button>
        <button
          type="button"
          className={controlBtn}
          aria-pressed={inRevision}
          title={t("revisionTitle")}
          onClick={toggleRevision}
        >
          {inRevision ? t("revisionActive") : t("revisionAdd")}
        </button>
        <span className="ms-auto text-xs text-ink-muted">
          {subjectName} · {bookTitle}
          {completed ? ` · ${t("completedMark")}` : ""}
        </span>
      </div>

      {/* ---- resume banner (§7 continue where stopped) ---- */}
      {resumeBanner !== null && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 py-2.5 print:hidden">
          <span className="text-sm font-bold text-ink">
            {t("resumePrompt", { block: resumeBanner })}
          </span>
          <span className="flex gap-2">
            <button
              type="button"
              className="rounded-md bg-accent px-3 py-1.5 text-sm font-bold text-white"
              onClick={() => {
                jumpTo(resumeBanner);
                setResumeBanner(null);
              }}
            >
              {t("resume")}
            </button>
            <button type="button" className={controlBtn} onClick={() => setResumeBanner(null)}>
              {t("startOver")}
            </button>
          </span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        {/* ---- in-lesson table of contents (§4) ---- */}
        <aside className="hidden lg:block print:hidden">
          <nav
            aria-label={t("toc")}
            className="sticky top-16 max-h-[70vh] space-y-1 overflow-y-auto rounded-lg border border-line bg-surface-raised p-3 shadow-card"
          >
            <p className="mb-2 border-b border-line/70 pb-2 text-sm font-bold text-primary">{t("toc")}</p>
            {sectioned.sections.map((s) => (
              <a
                key={s.key}
                href={`#s-${s.key}`}
                className="block rounded px-2 py-1 text-sm leading-7 text-ink-muted hover:bg-primary/5 hover:text-primary"
              >
                <span className="font-urdu" dir="rtl" lang="ur">
                  {s.labelUr}
                </span>
              </a>
            ))}
            <p className="mt-2 border-t border-line/70 pt-2 text-xs leading-6 text-ink-muted">
              <span className="font-urdu" dir="rtl" lang="ur">
                {copyNotice}
              </span>
            </p>
          </nav>
        </aside>

        <article
          className="min-w-0 space-y-10"
          style={{ lineHeight: `${leading * 2}` }}
        >
          {sectioned.sections.map((section) => (
            <section
              key={section.key}
              id={`s-${section.key}`}
              className="scroll-mt-24"
              aria-labelledby={`h-${section.key}`}
            >
              <h2
                id={`h-${section.key}`}
                className="mb-4 flex items-center gap-3 text-xl font-bold text-primary"
              >
                <span aria-hidden className="gold-rule inline-block w-8" />
                <span className="font-urdu" dir="rtl" lang="ur">
                  {section.labelUr}
                </span>
              </h2>

              {section.blocks.map(({ order, block }) => {
                const row = rows.find((r) => r.orderIndex === order);
                const isArabic = row?.type === "ARABIC_PASSAGE";
                const isTranslation = row?.type === "URDU_TRANSLATION";
                const para = isArabic ? arabicParagraphs.get(order) : undefined;
                const noteList = notesAt(order);
                const d = (row?.data ?? {}) as { textAr?: string; textUr?: string; source?: string; volume?: string; page?: string };

                return (
                  <div key={order} id={`b-${order}`} className="group relative scroll-mt-24">
                    {/* per-block study actions (§7) */}
                    {authenticated && (
                      <div className="absolute -start-14 top-1 hidden flex-col gap-1 opacity-0 transition group-hover:opacity-100 lg:flex print:hidden">
                        <button
                          type="button"
                          aria-label={t("bookmarkAria")}
                          title={t("bookmarkLabel")}
                          onClick={() => mark("BOOKMARK", order)}
                          className={`rounded px-1.5 py-0.5 text-sm ${isMarked("bookmarks", order) ? "bg-warning/20 text-warning" : "bg-surface-alt text-ink-muted hover:bg-warning/10"}`}
                        >
                          🔖
                        </button>
                        <button
                          type="button"
                          aria-label={t("highlightAria")}
                          title={t("highlightLabel")}
                          onClick={() => mark("HIGHLIGHT", order)}
                          className={`rounded px-1.5 py-0.5 text-sm ${isMarked("highlights", order) ? "bg-accent/20 text-accent" : "bg-surface-alt text-ink-muted hover:bg-accent/10"}`}
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          aria-label={t("noteLabel")}
                          title={t("noteLabel")}
                          onClick={() => setNoteTarget(order)}
                          className="rounded bg-surface-alt px-1.5 py-0.5 text-sm text-ink-muted hover:bg-primary/10"
                        >
                          📝
                        </button>
                      </div>
                    )}

                    <div
                      className={
                        isMarked("highlights", order)
                          ? "rounded-lg bg-accent/15 px-3 py-1"
                          : isMarked("bookmarks", order)
                            ? "rounded-lg bg-warning/10 px-3 py-1"
                            : undefined
                      }
                    >
                      {isArabic ? (
                        <div className="space-y-1.5">
                          <div className="gilded rounded-xl border border-accent/25 bg-gradient-to-b from-accent/[0.07] to-transparent px-4 py-3 sm:px-5">
                            <div className="flex items-start gap-3">
                              <span aria-hidden className="mt-2 hidden shrink-0 font-latin text-lg text-accent sm:inline">۞</span>
                              <span className="mt-1 shrink-0 rounded-full bg-surface-alt px-2 py-0.5 text-xs font-bold tabular-nums text-ink-muted">
                                {para !== undefined ? t("paragraph", { number: para }) : ""}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p dir="rtl" lang="ar" className="font-arabic arabic-passage text-ink">
                                  {d.textAr}
                                </p>
                              </div>
                            </div>
                          </div>
                          {/* provenance card (§8) */}
                          <div className="ms-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line/60 pt-1.5 text-xs text-ink-muted">
                            <span>
                              — {bookTitle}
                              {d.source ? ` (${d.source})` : ""}
                            </span>
                            {d.volume && <span>{t("volume", { number: d.volume })}</span>}
                            {d.page && <span>{t("page", { number: d.page })}</span>}
                            {edition && (
                              <span>
                                {edition.editionLabel}
                                {edition.publisherNameUr ? ` — ${edition.publisherNameUr}` : ""}
                              </span>
                            )}
                            <span
                              className={`rounded-full px-2 py-0.5 font-bold ${
                                props.verificationStatus === "VERIFIED"
                                  ? "bg-success/10 text-success"
                                  : "bg-warning/10 text-warning"
                              }`}
                            >
                              {props.verificationStatus === "VERIFIED" ? t("verifiedText") : t("researchOngoing")}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyPassage(order, d.textAr ?? "", d.source)}
                              className="text-accent hover:underline print:hidden"
                            >
                              {copiedBlock === order ? t("copiedWithAttribution") : t("copy")}
                            </button>
                          </div>
                        </div>
                      ) : isTranslation ? (
                        // §3 — visually distinct translation, immediately beneath its Arabic
                        <div dir="rtl" lang="ur" className="rounded-lg border-s-4 border-accent/70 bg-accent/[0.08] px-4 py-3">
                          <p className="font-urdu text-base leading-loose text-ink">{d.textUr}</p>
                          <p className="mt-1 text-xs font-bold text-ink-muted" dir={locale === "en" ? "ltr" : "rtl"}>
                            {t("urduTranslation")}
                          </p>
                        </div>
                      ) : (
                        <LessonBlockRenderer blocks={[block]} />
                      )}
                    </div>

                    {/* private notes under the block */}
                    {noteList.length > 0 && (
                      <div className="mt-2 space-y-1 print:hidden">
                        {noteList.map((nt) => (
                          <p key={nt.id} className="rounded-md bg-primary/5 px-3 py-1.5 text-sm text-ink">
                            📝{" "}
                            <span className="font-urdu" dir="rtl" lang="ur">
                              {nt.bodyUr}
                            </span>
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* optional video in its section (§4.19) */}
              {section.key === "OPTIONAL_VIDEO" &&
                props.videos.map((v, i) => (
                  <VideoEmbed key={i} videoId={youtubeId(v.youtubeUrl) ?? ""} title={v.titleUr} />
                ))}
            </section>
          ))}

          {rows.length > visibleCount && (
            <p className="rounded-lg border border-dashed border-line px-4 py-3 text-center text-sm text-ink-muted">
              {t("lazyLoading", { visible: visibleCount, total: rows.length })}
            </p>
          )}
          <div ref={sentinelRef} aria-hidden className="h-1" />

          {/* note editor modal */}
          {noteTarget !== null && (
            <div className="fixed inset-0 z-40 grid place-items-center bg-black/30 px-4 print:hidden">
              <div className="w-full max-w-md rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                <h3 className="mb-2 text-lg font-bold text-primary">{t("noteEditorTitle", { block: noteTarget })}</h3>
                <textarea
                  dir="rtl"
                  rows={4}
                  className="w-full rounded-md border border-line bg-surface px-3 py-2 text-base focus:border-primary focus:outline-none"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder={t("notePlaceholder")}
                />
                <div className="mt-3 flex justify-end gap-2">
                  <button type="button" className={controlBtn} onClick={() => setNoteTarget(null)}>
                    {tCommon("cancel")}
                  </button>
                  <button
                    type="button"
                    className="rounded-md bg-primary px-4 py-1.5 text-sm font-bold text-on-primary"
                    onClick={saveNote}
                  >
                    {tCommon("save")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </article>
      </div>

      {/* mark complete (§7) + prev/next (§1) */}
      <div className="mt-10 print:hidden">
        {authenticated && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface-raised px-4 py-3">
            <span className="text-sm text-ink-muted">
              {completed ? t("completedMessage") : t("markCompletePrompt")}
            </span>
            <button
              type="button"
              disabled={completed}
              onClick={markComplete}
              className="rounded-md bg-accent px-5 py-2 text-sm font-bold text-white hover:bg-accent-strong disabled:opacity-50"
            >
              {t("markCompleteButton")}
            </button>
          </div>
        )}
        <LessonNavigation prev={props.prev} next={props.next} />
      </div>
    </div>
  );
}

function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}
