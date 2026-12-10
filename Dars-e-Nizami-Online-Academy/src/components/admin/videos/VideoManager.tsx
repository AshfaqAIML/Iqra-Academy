"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pickName, pickTitle } from "@/i18n/content";
import type { AppLocale } from "@/i18n/content";
import { apiErrorMessage } from "@/lib/api-error";
import { VideoEmbed } from "@/components/learn/VideoEmbed";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  VIDEO_LANGUAGES,
  COPYRIGHT_STATUSES,
  VIDEO_PUBLICATION_STATUSES,
  type VideoLanguage,
  type CopyrightStatus,
  type VideoPublicationStatus,
} from "@/lib/constants/library";

/**
 * Video resource management (Prompt 10 §3): the admin video CMS —
 * list + filters, create/edit form with a privacy-conscious YouTube live
 * preview (youtube-nocookie via <VideoEmbed />), publish/unpublish and
 * confirm-first delete, plus the playlist manager. Written lessons stay the
 * primary educational resource; videos are optional additions.
 * Data flows through the real /api/admin/videos* routes (audited, permission
 * checked); interface chrome is localised, Urdu record fields stay RTL.
 */

export interface VideoOptionSubject {
  id: string;
  nameUr: string;
  nameEn: string;
}
export interface VideoOptionBook {
  id: string;
  titleUr: string;
  titleEn: string | null;
  chapters: { id: string; orderIndex: number; titleUr: string }[];
  lessons: { id: string; titleUr: string; chapterId: string | null }[];
}

type AdminVideo = {
  id: string;
  youtubeUrl: string;
  titleUr: string;
  titleEn: string | null;
  channelName: string | null;
  thumbnailUrl: string | null;
  language: VideoLanguage;
  descriptionUr: string | null;
  subjectId: string | null;
  bookId: string | null;
  chapterId: string | null;
  lessonId: string | null;
  playlistId: string | null;
  position: number;
  externalUrl: string | null;
  copyrightStatus: CopyrightStatus;
  publicationStatus: VideoPublicationStatus;
  createdAt: string;
  subject: { nameUr: string } | null;
  book: { titleUr: string } | null;
  lesson: { titleUr: string; uniqueLessonCode: string } | null;
  playlist: { titleUr: string } | null;
};

type AdminPlaylist = {
  id: string;
  titleUr: string;
  titleEn: string | null;
  descriptionUr: string | null;
  subjectId: string | null;
  subject: { nameUr: string } | null;
  _count: { videos: number };
};

type VideoForm = {
  youtubeUrl: string;
  titleUr: string;
  titleEn: string;
  channelName: string;
  thumbnailUrl: string;
  language: VideoLanguage;
  descriptionUr: string;
  subjectId: string;
  bookId: string;
  chapterId: string;
  lessonId: string;
  playlistId: string;
  position: number;
  externalUrl: string;
  copyrightStatus: CopyrightStatus;
  publicationStatus: VideoPublicationStatus;
};

const EMPTY_FORM: VideoForm = {
  youtubeUrl: "",
  titleUr: "",
  titleEn: "",
  channelName: "",
  thumbnailUrl: "",
  language: "UR",
  descriptionUr: "",
  subjectId: "",
  bookId: "",
  chapterId: "",
  lessonId: "",
  playlistId: "",
  position: 0,
  externalUrl: "",
  copyrightStatus: "RESEARCHING",
  publicationStatus: "DRAFT",
};

/** Client-side YouTube id parse (watch | youtu.be | embed | shorts | live). */
function parseYoutubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/,
  );
  return m ? m[1] : null;
}

export function VideoManager({
  subjects,
  books,
}: {
  subjects: VideoOptionSubject[];
  books: VideoOptionBook[];
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("admin.videos");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");

  // ── list state (client-side load via the admin API) ──────────────────────
  const [videos, setVideos] = useState<AdminVideo[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const loadVideos = useCallback(async (nextPage: number) => {
    setListLoading(true);
    setListError(null);
    try {
      const res = await fetch(`/api/admin/videos?page=${nextPage}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setListError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setVideos(data.data.videos as AdminVideo[]);
      setPage(data.data.page);
      setPages(data.data.pages);
      setTotal(data.data.total);
    } catch {
      setListError(tErrors("network"));
    } finally {
      setListLoading(false);
    }
  }, [tErrors]);

  // ── playlists state ──────────────────────────────────────────────────────
  const [playlists, setPlaylists] = useState<AdminPlaylist[]>([]);
  const [playlistLoading, setPlaylistLoading] = useState(true);

  const loadPlaylists = useCallback(async () => {
    setPlaylistLoading(true);
    try {
      const res = await fetch("/api/admin/videos/playlists");
      const data = await res.json();
      if (res.ok && data.ok) setPlaylists(data.data.playlists as AdminPlaylist[]);
    } catch {
      // the playlist table keeps its previous state — the form still works
    } finally {
      setPlaylistLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch-on-mount; setState only inside the async loaders after awaits
    void loadVideos(1);
    void loadPlaylists();
  }, [loadVideos, loadPlaylists]);

  // ── create / edit form ───────────────────────────────────────────────────
  const formRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<VideoForm>(EMPTY_FORM);
  const [editing, setEditing] = useState<AdminVideo | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const setField = <K extends keyof VideoForm>(key: K, value: VideoForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const startEdit = (video: AdminVideo) => {
    setEditing(video);
    setSuccess(null);
    setError(null);
    setForm({
      youtubeUrl: video.youtubeUrl,
      titleUr: video.titleUr,
      titleEn: video.titleEn ?? "",
      channelName: video.channelName ?? "",
      thumbnailUrl: video.thumbnailUrl ?? "",
      language: video.language,
      descriptionUr: video.descriptionUr ?? "",
      subjectId: video.subjectId ?? "",
      bookId: video.bookId ?? "",
      chapterId: video.chapterId ?? "",
      lessonId: video.lessonId ?? "",
      playlistId: video.playlistId ?? "",
      position: video.position,
      externalUrl: video.externalUrl ?? "",
      copyrightStatus: video.copyrightStatus,
      publicationStatus: video.publicationStatus,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelEdit = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setSuccess(null);
  };

  const previewId = useMemo(() => parseYoutubeId(form.youtubeUrl.trim()), [form.youtubeUrl]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/videos", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editing.id } : {}),
          youtubeUrl: form.youtubeUrl.trim(),
          titleUr: form.titleUr.trim(),
          titleEn: form.titleEn.trim() || undefined,
          channelName: form.channelName.trim() || undefined,
          thumbnailUrl: form.thumbnailUrl.trim() || undefined,
          language: form.language,
          descriptionUr: form.descriptionUr.trim() || undefined,
          subjectId: form.subjectId || undefined,
          bookId: form.bookId || undefined,
          chapterId: form.chapterId || undefined,
          lessonId: form.lessonId || undefined,
          playlistId: form.playlistId || undefined,
          position: form.position,
          externalUrl: form.externalUrl.trim() || undefined,
          copyrightStatus: form.copyrightStatus,
          publicationStatus: form.publicationStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(editing ? t("form.successUpdate") : t("form.successCreate"));
      cancelEdit();
      await loadVideos(page);
      await loadPlaylists();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  /** Full-body PATCH (the schema re-validates every field) toggling publication. */
  const togglePublish = async (video: AdminVideo) => {
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/videos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: video.id,
          youtubeUrl: video.youtubeUrl,
          titleUr: video.titleUr,
          titleEn: video.titleEn ?? undefined,
          channelName: video.channelName ?? undefined,
          thumbnailUrl: video.thumbnailUrl ?? undefined,
          language: video.language,
          descriptionUr: video.descriptionUr ?? undefined,
          subjectId: video.subjectId ?? undefined,
          bookId: video.bookId ?? undefined,
          chapterId: video.chapterId ?? undefined,
          lessonId: video.lessonId ?? undefined,
          playlistId: video.playlistId ?? undefined,
          position: video.position,
          externalUrl: video.externalUrl ?? undefined,
          copyrightStatus: video.copyrightStatus,
          publicationStatus: video.publicationStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(
        video.publicationStatus === "PUBLISHED" ? t("form.successUnpublish") : t("form.successPublish"),
      );
      await loadVideos(page);
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const removeVideo = async (video: AdminVideo) => {
    if (!window.confirm(t("confirmDelete"))) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/videos?id=${encodeURIComponent(video.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(t("form.successDelete"));
      await loadVideos(page);
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  // ── list filters (client-side over the loaded page) ──────────────────────
  const [search, setSearch] = useState("");
  const [languageFilter, setLanguageFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = videos.filter((v) => {
    if (languageFilter && v.language !== languageFilter) return false;
    if (statusFilter && v.publicationStatus !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const haystack = [v.titleUr, v.titleEn, v.channelName].filter(Boolean).join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const selectedBook = books.find((b) => b.id === form.bookId);
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base leading-7 focus:border-primary focus:outline-none";
  const label = "block text-sm font-bold";

  return (
    <>
      {/* ── create / edit form ──────────────────────────────────────────── */}
      <div ref={formRef}>
        <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h2 className="text-lg font-bold text-primary">
            {editing ? t("form.titleEdit") : t("form.titleNew")}
          </h2>
          <p className="mt-1 text-sm leading-6 text-ink-muted">{t("form.note")}</p>

          <form className="mt-4 grid gap-3 md:grid-cols-3" onSubmit={submit}>
            <label className="space-y-1 md:col-span-2">
              <span className={label}>{t("form.fields.youtubeUrl")}</span>
              <input
                required
                dir="ltr"
                type="url"
                placeholder="https://www.youtube.com/watch?v=…"
                className={input}
                value={form.youtubeUrl}
                onChange={(e) => setField("youtubeUrl", e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.language")}</span>
              <select
                className={input}
                value={form.language}
                onChange={(e) => setField("language", e.target.value as VideoLanguage)}
              >
                {VIDEO_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {t(`languages.${lang}`)}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className={label}>{t("form.fields.titleUr")}</span>
              <input
                required
                dir="rtl"
                lang="ur"
                className={`${input} font-urdu`}
                value={form.titleUr}
                onChange={(e) => setField("titleUr", e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.titleEn")}</span>
              <input
                dir="ltr"
                className={input}
                value={form.titleEn}
                onChange={(e) => setField("titleEn", e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.channelName")}</span>
              <input
                dir="rtl"
                lang="ur"
                className={`${input} font-urdu`}
                value={form.channelName}
                onChange={(e) => setField("channelName", e.target.value)}
              />
            </label>

            <label className="space-y-1">
              <span className={label}>{tCommon("subjectLabel")}</span>
              <select
                className={input}
                value={form.subjectId}
                onChange={(e) => setField("subjectId", e.target.value)}
              >
                <option value="">{tCommon("noneOption")}</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {pickName(locale, s)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className={label}>{tCommon("bookLabel")}</span>
              <select
                className={input}
                value={form.bookId}
                onChange={(e) => {
                  setField("bookId", e.target.value);
                  setField("chapterId", "");
                  setField("lessonId", "");
                }}
              >
                <option value="">{tCommon("noneOption")}</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {pickTitle(locale, b)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.chapter")}</span>
              <select
                className={input}
                value={form.chapterId}
                disabled={!selectedBook}
                onChange={(e) => {
                  setField("chapterId", e.target.value);
                  setField("lessonId", "");
                }}
              >
                <option value="">{tCommon("noneOption")}</option>
                {selectedBook?.chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.orderIndex}. {c.titleUr}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className={label}>{tCommon("lessonLabel")}</span>
              <select
                className={input}
                value={form.lessonId}
                disabled={!selectedBook}
                onChange={(e) => setField("lessonId", e.target.value)}
              >
                <option value="">{tCommon("noneOption")}</option>
                {selectedBook?.lessons
                  .filter((l) => !form.chapterId || l.chapterId === form.chapterId)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.titleUr}
                    </option>
                  ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.playlist")}</span>
              <select
                className={input}
                value={form.playlistId}
                onChange={(e) => setField("playlistId", e.target.value)}
              >
                <option value="">{tCommon("noneOption")}</option>
                {playlists.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.titleUr}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.position")}</span>
              <input
                required
                type="number"
                min={0}
                max={999}
                className={input}
                value={form.position}
                onChange={(e) => setField("position", Number(e.target.value))}
              />
            </label>

            <label className="space-y-1">
              <span className={label}>{t("form.fields.copyrightStatus")}</span>
              <select
                className={input}
                value={form.copyrightStatus}
                onChange={(e) => setField("copyrightStatus", e.target.value as CopyrightStatus)}
              >
                {COPYRIGHT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {t(`copyright.${status}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.publicationStatus")}</span>
              <select
                className={input}
                value={form.publicationStatus}
                onChange={(e) =>
                  setField("publicationStatus", e.target.value as VideoPublicationStatus)
                }
              >
                {VIDEO_PUBLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {t(`status.${status}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.thumbnailUrl")}</span>
              <input
                dir="ltr"
                type="url"
                className={input}
                value={form.thumbnailUrl}
                onChange={(e) => setField("thumbnailUrl", e.target.value)}
              />
            </label>

            <label className="space-y-1 md:col-span-3">
              <span className={label}>{t("form.fields.descriptionUr")}</span>
              <textarea
                rows={2}
                dir="rtl"
                lang="ur"
                className={`${input} font-urdu`}
                value={form.descriptionUr}
                onChange={(e) => setField("descriptionUr", e.target.value)}
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <span className={label}>{t("form.fields.externalUrl")}</span>
              <input
                dir="ltr"
                type="url"
                className={input}
                value={form.externalUrl}
                onChange={(e) => setField("externalUrl", e.target.value)}
              />
              <span dir="rtl" lang="ur" className="block font-urdu text-xs text-ink-muted">
                {t("form.externalUrlHint")}
              </span>
            </label>

            {/* live preview — privacy-conscious youtube-nocookie embed */}
            <div className="space-y-1 md:col-span-3">
              <span className={label}>{t("form.preview")}</span>
              {previewId ? (
                <VideoEmbed videoId={previewId} title={form.titleUr.trim() || undefined} />
              ) : (
                <p className="rounded-md border border-dashed border-line bg-surface-alt/40 px-4 py-3 text-sm text-ink-muted">
                  {t("form.previewHint")}
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="md:col-span-3 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}
            {success && (
              <p className="md:col-span-3 rounded-md bg-success/10 px-3 py-2 text-sm font-bold text-success">
                ✓ {success}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3 md:col-span-3">
              <button
                disabled={busy}
                className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
              >
                {editing ? t("form.submitEdit") : t("form.submitNew")}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-md border border-line px-4 py-2 text-sm hover:border-primary/40"
                >
                  {t("form.cancelEdit")}
                </button>
              )}
            </div>
          </form>
        </section>
      </div>

      {/* ── video list ────────────────────────────────────────────────── */}
      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("listHeading", { total })}
        </h2>

        {/* filters — client-side over the loaded page */}
        <div className="mb-4 grid gap-3 rounded-lg border border-line bg-surface-raised p-4 shadow-card sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.search")}</span>
            <input
              type="search"
              className={input}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.language")}</span>
            <select className={input} value={languageFilter} onChange={(e) => setLanguageFilter(e.target.value)}>
              <option value="">{t("filters.all")}</option>
              {VIDEO_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {t(`languages.${lang}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.status")}</span>
            <select className={input} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">{t("filters.all")}</option>
              {VIDEO_PUBLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t(`status.${status}`)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {listLoading ? (
          <p className="py-8 text-center text-ink-muted">{t("loadingList")}</p>
        ) : listError ? (
          <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            {listError}
          </p>
        ) : videos.length === 0 ? (
          <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
            <table className="w-full min-w-[56rem] text-sm">
              <caption className="sr-only">{t("listCaption")}</caption>
              <thead className="bg-surface-alt">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.title")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.channel")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.language")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.links")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.playlist")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.copyright")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.status")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.created")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v.id} className="border-t border-line/80 align-top">
                    <td className="px-4 py-2.5">
                      <span dir="rtl" lang="ur" className="block font-urdu text-base">{v.titleUr}</span>
                      {v.titleEn && <span className="block text-xs text-ink-muted">{v.titleEn}</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      {v.channelName ? (
                        <span dir="rtl" lang="ur" className="font-urdu">{v.channelName}</span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-2.5">{t(`languages.${v.language}`)}</td>
                    <td className="px-4 py-2.5">
                      {v.subject || v.book || v.lesson ? (
                        <span className="block space-y-0.5">
                          {v.subject && (
                            <span dir="rtl" lang="ur" className="block font-urdu">{v.subject.nameUr}</span>
                          )}
                          {v.book && (
                            <span dir="rtl" lang="ur" className="block font-urdu text-xs text-ink-muted">
                              {v.book.titleUr}
                            </span>
                          )}
                          {v.lesson && (
                            <span dir="rtl" lang="ur" className="block font-urdu text-xs text-ink-muted">
                              {v.lesson.titleUr}{" "}
                              <span className="font-latin">({v.lesson.uniqueLessonCode})</span>
                            </span>
                          )}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {v.playlist ? (
                        <>
                          <span dir="rtl" lang="ur" className="font-urdu">{v.playlist.titleUr}</span>{" "}
                          <span className="rounded bg-surface-alt px-1.5 py-0.5 text-xs font-bold tabular-nums">
                            #{v.position}
                          </span>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-2.5">{t(`copyright.${v.copyrightStatus}`)}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          v.publicationStatus === "PUBLISHED"
                            ? "bg-success/10 text-success"
                            : "bg-warning/10 text-warning"
                        }`}
                      >
                        {t(`status.${v.publicationStatus}`)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 tabular-nums">
                      {new Date(v.createdAt).toLocaleDateString(dateLocale)}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(v)}
                          className="text-primary hover:underline"
                        >
                          {t("actions.edit")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => togglePublish(v)}
                          className="text-primary hover:underline disabled:opacity-50"
                        >
                          {v.publicationStatus === "PUBLISHED"
                            ? t("actions.unpublish")
                            : t("actions.publish")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => removeVideo(v)}
                          className="text-danger hover:underline disabled:opacity-50"
                        >
                          {t("actions.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-6 text-center text-ink-muted">
                      {t("noMatches")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <button
              type="button"
              disabled={page <= 1 || listLoading}
              onClick={() => loadVideos(page - 1)}
              className="rounded-md border border-line px-4 py-1.5 hover:border-primary/40 disabled:opacity-50"
            >
              {t("pagination.prev")}
            </button>
            <span className="text-ink-muted">{t("pagination.info", { page, pages, total })}</span>
            <button
              type="button"
              disabled={page >= pages || listLoading}
              onClick={() => loadVideos(page + 1)}
              className="rounded-md border border-line px-4 py-1.5 hover:border-primary/40 disabled:opacity-50"
            >
              {t("pagination.next")}
            </button>
          </div>
        )}
      </section>

      {/* ── playlist manager ──────────────────────────────────────────── */}
      <PlaylistManager
        subjects={subjects}
        playlists={playlists}
        loading={playlistLoading}
        onReload={loadPlaylists}
      />
    </>
  );
}

/** Playlist panel — lists, creates, edits and (confirm-first) deletes playlists. */
function PlaylistManager({
  subjects,
  playlists,
  loading,
  onReload,
}: {
  subjects: VideoOptionSubject[];
  playlists: AdminPlaylist[];
  loading: boolean;
  onReload: () => Promise<void>;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("admin.videos.playlists");
  const tVideos = useTranslations("admin.videos");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");

  const [form, setForm] = useState({ titleUr: "", titleEn: "", descriptionUr: "", subjectId: "" });
  const [editing, setEditing] = useState<AdminPlaylist | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/videos/playlists", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editing.id } : {}),
          titleUr: form.titleUr.trim(),
          titleEn: form.titleEn.trim() || undefined,
          descriptionUr: form.descriptionUr.trim() || undefined,
          subjectId: form.subjectId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(editing ? t("successUpdate") : t("successCreate"));
      setEditing(null);
      setForm({ titleUr: "", titleEn: "", descriptionUr: "", subjectId: "" });
      await onReload();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (playlist: AdminPlaylist) => {
    if (!window.confirm(t("confirmDelete"))) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/videos/playlists?id=${encodeURIComponent(playlist.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(t("successDelete"));
      await onReload();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base leading-7 focus:border-primary focus:outline-none";
  const label = "block text-sm font-bold";

  return (
    <section className="mt-10">
      <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
        <span aria-hidden className="gold-rule inline-block w-8" />
        {t("heading", { count: playlists.length })}
      </h2>

      <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
        <h3 className="text-lg font-bold text-primary">
          {editing ? t("formTitleEdit") : t("formTitleNew")}
        </h3>
        <form className="mt-3 grid gap-3 md:grid-cols-2" onSubmit={submit}>
          <label className="space-y-1">
            <span className={label}>{t("fields.titleUr")}</span>
            <input
              required
              dir="rtl"
              lang="ur"
              className={`${input} font-urdu`}
              value={form.titleUr}
              onChange={(e) => setForm((f) => ({ ...f, titleUr: e.target.value }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("fields.titleEn")}</span>
            <input
              dir="ltr"
              className={input}
              value={form.titleEn}
              onChange={(e) => setForm((f) => ({ ...f, titleEn: e.target.value }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>{tCommon("subjectLabel")}</span>
            <select
              className={input}
              value={form.subjectId}
              onChange={(e) => setForm((f) => ({ ...f, subjectId: e.target.value }))}
            >
              <option value="">{tCommon("noneOption")}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {pickName(locale, s)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("fields.descriptionUr")}</span>
            <input
              dir="rtl"
              lang="ur"
              className={`${input} font-urdu`}
              value={form.descriptionUr}
              onChange={(e) => setForm((f) => ({ ...f, descriptionUr: e.target.value }))}
            />
          </label>

          {error && (
            <p role="alert" className="md:col-span-2 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
              {error}
            </p>
          )}
          {success && (
            <p className="md:col-span-2 rounded-md bg-success/10 px-3 py-2 text-sm font-bold text-success">
              ✓ {success}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 md:col-span-2">
            <button
              disabled={busy}
              className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
            >
              {editing ? t("submitEdit") : t("submitNew")}
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm({ titleUr: "", titleEn: "", descriptionUr: "", subjectId: "" });
                }}
                className="rounded-md border border-line px-4 py-2 text-sm hover:border-primary/40"
              >
                {t("cancelEdit")}
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="mt-4">
        {loading ? (
          <p className="py-6 text-center text-ink-muted">{t("heading", { count: playlists.length })}</p>
        ) : playlists.length === 0 ? (
          <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
            <table className="w-full min-w-[36rem] text-sm">
              <caption className="sr-only">{t("caption")}</caption>
              <thead className="bg-surface-alt">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.title")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.subject")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.videos")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{tCommon("actionsLabel")}</th>
                </tr>
              </thead>
              <tbody>
                {playlists.map((p) => (
                  <tr key={p.id} className="border-t border-line/80">
                    <td className="px-4 py-2.5">
                      <span dir="rtl" lang="ur" className="font-urdu text-base">{p.titleUr}</span>
                      {p.titleEn && <span className="block text-xs text-ink-muted">{p.titleEn}</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      {p.subject ? (
                        <span dir="rtl" lang="ur" className="font-urdu">{p.subject.nameUr}</span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums">{p._count.videos}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(p);
                            setSuccess(null);
                            setError(null);
                            setForm({
                              titleUr: p.titleUr,
                              titleEn: p.titleEn ?? "",
                              descriptionUr: p.descriptionUr ?? "",
                              subjectId: p.subjectId ?? "",
                            });
                          }}
                          className="text-primary hover:underline"
                        >
                          {tCommon("edit")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => remove(p)}
                          className="text-danger hover:underline disabled:opacity-50"
                        >
                          {tVideos("actions.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
