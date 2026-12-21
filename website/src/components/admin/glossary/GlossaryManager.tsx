"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pickName } from "@/i18n/content";
import type { AppLocale } from "@/i18n/content";
import { apiErrorMessage } from "@/lib/api-error";
import { EmptyState } from "@/components/ui/EmptyState";
import { GLOSSARY_CATEGORIES, type GlossaryCategory } from "@/lib/constants/library";

/**
 * Glossary management (Prompt 10 §4): the terminology CMS — list with
 * category/text filters (client-side over the loaded page), create/edit form
 * with the full record (Arabic term, Urdu meaning + definition, root letters,
 * grammatical category, examples, source, subject) and a related-terms
 * multi-select (the API caps the list at 12 ids), plus confirm-first delete.
 * Data flows through the real /api/admin/glossary route (audited, permission
 * checked); interface chrome is localised, Arabic/Urdu content stays RTL.
 */

export interface GlossaryOptionSubject {
  id: string;
  nameUr: string;
  nameEn: string;
}

type AdminTerm = {
  id: string;
  termAr: string;
  urduMeaning: string;
  urduDefinition: string | null;
  englishEquivalent: string | null;
  rootLetters: string | null;
  grammaticalCategory: string | null;
  exampleAr: string | null;
  exampleUr: string | null;
  sourceUr: string | null;
  category: GlossaryCategory;
  subjectId: string | null;
  relatedTermIds: string[];
  subject: { nameUr: string } | null;
};

type TermForm = {
  termAr: string;
  urduMeaning: string;
  urduDefinition: string;
  englishEquivalent: string;
  rootLetters: string;
  grammaticalCategory: string;
  exampleAr: string;
  exampleUr: string;
  sourceUr: string;
  category: GlossaryCategory;
  subjectId: string;
  relatedTermIds: string[];
};

const EMPTY_FORM: TermForm = {
  termAr: "",
  urduMeaning: "",
  urduDefinition: "",
  englishEquivalent: "",
  rootLetters: "",
  grammaticalCategory: "",
  exampleAr: "",
  exampleUr: "",
  sourceUr: "",
  category: "GENERAL",
  subjectId: "",
  relatedTermIds: [],
};

/** One badge colour per classical-science category (visual grouping §4). */
const CATEGORY_BADGE: Record<GlossaryCategory, string> = {
  SARF: "bg-primary/10 text-primary",
  NAHW: "bg-accent/15 text-accent",
  FIQH: "bg-success/10 text-success",
  AQEEDAH: "bg-warning/10 text-warning",
  HADITH: "bg-danger/10 text-danger",
  TAFSIR: "bg-primary/15 text-primary",
  MANTIQ: "bg-success/15 text-success",
  BALAGHA: "bg-warning/15 text-warning",
  GENERAL: "bg-surface-alt text-ink-muted",
};

export function GlossaryManager({ subjects }: { subjects: GlossaryOptionSubject[] }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("admin.glossary");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");

  // ── list state (client-side load via the admin API) ──────────────────────
  const [terms, setTerms] = useState<AdminTerm[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const loadTerms = useCallback(
    async (nextPage: number) => {
      setListLoading(true);
      setListError(null);
      try {
        const res = await fetch(`/api/admin/glossary?page=${nextPage}`);
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setListError(apiErrorMessage(data) ?? tErrors("network"));
          return;
        }
        setTerms(data.data.terms as AdminTerm[]);
        setPage(data.data.page);
        setPages(data.data.pages);
        setTotal(data.data.total);
      } catch {
        setListError(tErrors("network"));
      } finally {
        setListLoading(false);
      }
    },
    [tErrors],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch-on-mount; setState only inside the async loader after awaits
    void loadTerms(1);
  }, [loadTerms]);

  // ── create / edit form ───────────────────────────────────────────────────
  const formRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<TermForm>(EMPTY_FORM);
  const [editing, setEditing] = useState<AdminTerm | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const setField = <K extends keyof TermForm>(key: K, value: TermForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const startEdit = (term: AdminTerm) => {
    setEditing(term);
    setSuccess(null);
    setError(null);
    setForm({
      termAr: term.termAr,
      urduMeaning: term.urduMeaning,
      urduDefinition: term.urduDefinition ?? "",
      englishEquivalent: term.englishEquivalent ?? "",
      rootLetters: term.rootLetters ?? "",
      grammaticalCategory: term.grammaticalCategory ?? "",
      exampleAr: term.exampleAr ?? "",
      exampleUr: term.exampleUr ?? "",
      sourceUr: term.sourceUr ?? "",
      category: term.category,
      subjectId: term.subjectId ?? "",
      relatedTermIds: term.relatedTermIds,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelEdit = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setSuccess(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/glossary", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editing.id } : {}),
          termAr: form.termAr.trim(),
          urduMeaning: form.urduMeaning.trim(),
          urduDefinition: form.urduDefinition.trim() || undefined,
          englishEquivalent: form.englishEquivalent.trim() || undefined,
          rootLetters: form.rootLetters.trim() || undefined,
          grammaticalCategory: form.grammaticalCategory.trim() || undefined,
          exampleAr: form.exampleAr.trim() || undefined,
          exampleUr: form.exampleUr.trim() || undefined,
          sourceUr: form.sourceUr.trim() || undefined,
          category: form.category,
          subjectId: form.subjectId || undefined,
          relatedTermIds: form.relatedTermIds,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(editing ? t("form.successUpdate") : t("form.successCreate"));
      cancelEdit();
      await loadTerms(page);
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const removeTerm = async (term: AdminTerm) => {
    if (!window.confirm(t("confirmDelete"))) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/glossary?id=${encodeURIComponent(term.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(t("form.successDelete"));
      await loadTerms(page);
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  // related-terms multi-select: other terms on the loaded page, capped at 12
  const otherTerms = terms.filter((term) => term.id !== editing?.id);
  const toggleRelated = (id: string) => {
    setForm((f) => {
      const selected = f.relatedTermIds.includes(id)
        ? f.relatedTermIds.filter((x) => x !== id)
        : f.relatedTermIds.length >= 12
          ? f.relatedTermIds
          : [...f.relatedTermIds, id];
      return { ...f, relatedTermIds: selected };
    });
  };

  // ── filters (client-side over the loaded page) ───────────────────────────
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const filtered = terms.filter((term) => {
    if (categoryFilter && term.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const haystack = [
        term.termAr,
        term.urduMeaning,
        term.urduDefinition,
        term.englishEquivalent,
        term.rootLetters,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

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

          <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={submit}>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.termAr")}</span>
              <input
                required
                dir="rtl"
                lang="ar"
                className={`${input} font-arabic text-lg`}
                value={form.termAr}
                onChange={(e) => setField("termAr", e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.urduMeaning")}</span>
              <input
                required
                dir="rtl"
                lang="ur"
                className={`${input} font-urdu`}
                value={form.urduMeaning}
                onChange={(e) => setField("urduMeaning", e.target.value)}
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <span className={label}>{t("form.fields.urduDefinition")}</span>
              <textarea
                rows={3}
                dir="rtl"
                lang="ur"
                className={`${input} font-urdu`}
                value={form.urduDefinition}
                onChange={(e) => setField("urduDefinition", e.target.value)}
              />
            </label>

            <label className="space-y-1">
              <span className={label}>{t("form.fields.rootLetters")}</span>
              <input
                dir="rtl"
                lang="ar"
                className={`${input} font-arabic`}
                placeholder="ض-ر-ب"
                value={form.rootLetters}
                onChange={(e) => setField("rootLetters", e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.grammaticalCategory")}</span>
              <input
                dir="rtl"
                lang="ur"
                className={`${input} font-urdu`}
                placeholder="فعل / مصدر / اسم"
                value={form.grammaticalCategory}
                onChange={(e) => setField("grammaticalCategory", e.target.value)}
              />
            </label>

            <label className="space-y-1">
              <span className={label}>{t("form.fields.category")}</span>
              <select
                required
                className={input}
                value={form.category}
                onChange={(e) => setField("category", e.target.value as GlossaryCategory)}
              >
                {GLOSSARY_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {t(`categories.${category}`)}
                  </option>
                ))}
              </select>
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
              <span className={label}>{t("form.fields.englishEquivalent")}</span>
              <input
                dir="ltr"
                className={input}
                value={form.englishEquivalent}
                onChange={(e) => setField("englishEquivalent", e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.sourceUr")}</span>
              <input
                dir="rtl"
                lang="ur"
                className={`${input} font-urdu`}
                value={form.sourceUr}
                onChange={(e) => setField("sourceUr", e.target.value)}
              />
            </label>

            <label className="space-y-1">
              <span className={label}>{t("form.fields.exampleAr")}</span>
              <input
                dir="rtl"
                lang="ar"
                className={`${input} font-arabic`}
                value={form.exampleAr}
                onChange={(e) => setField("exampleAr", e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className={label}>{t("form.fields.exampleUr")}</span>
              <input
                dir="rtl"
                lang="ur"
                className={`${input} font-urdu`}
                value={form.exampleUr}
                onChange={(e) => setField("exampleUr", e.target.value)}
              />
            </label>

            {/* related terms — checkbox list of the other loaded terms (max 12) */}
            <fieldset className="space-y-2 rounded-md border border-line p-4 md:col-span-2">
              <legend className="px-1 text-sm font-bold">{t("form.fields.relatedTerms")}</legend>
              <p className="text-xs text-ink-muted">{t("form.relatedNote")}</p>
              {otherTerms.length === 0 ? (
                <p className="text-sm text-ink-muted">{t("form.relatedEmpty")}</p>
              ) : (
                <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                  {otherTerms.map((term) => {
                    const checked = form.relatedTermIds.includes(term.id);
                    return (
                      <label key={term.id} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRelated(term.id)}
                        />
                        <span dir="rtl" lang="ar" className="truncate font-arabic">
                          {term.termAr}
                        </span>
                        <span className="truncate text-xs text-ink-muted">
                          {t(`categories.${term.category}`)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>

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

      {/* ── term table ─────────────────────────────────────────────────── */}
      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("listHeading", { total })}
        </h2>

        {/* filters — client-side over the loaded page */}
        <div className="mb-4 grid gap-3 rounded-lg border border-line bg-surface-raised p-4 shadow-card sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1 lg:col-span-2">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.search")}</span>
            <input
              type="search"
              className={input}
              placeholder={t("filters.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.category")}</span>
            <select
              className={input}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">{t("filters.all")}</option>
              {GLOSSARY_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {t(`categories.${category}`)}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-ink-muted lg:col-span-3">{t("filters.pageNote", { total })}</p>
        </div>

        {listLoading ? (
          <p className="py-8 text-center text-ink-muted">{t("loadingList")}</p>
        ) : listError ? (
          <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            {listError}
          </p>
        ) : terms.length === 0 ? (
          <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
            <table className="w-full min-w-[48rem] text-sm">
              <caption className="sr-only">{t("listCaption")}</caption>
              <thead className="bg-surface-alt">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.term")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.meaning")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.category")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.subject")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.source")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{tCommon("actionsLabel")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((term) => (
                  <tr key={term.id} className="border-t border-line/80 align-top">
                    <td className="px-4 py-2.5">
                      <span dir="rtl" lang="ar" className="block font-arabic text-base">{term.termAr}</span>
                      {term.rootLetters && (
                        <span dir="rtl" lang="ar" className="block font-arabic text-xs text-ink-muted">
                          {term.rootLetters}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <span dir="rtl" lang="ur" className="font-urdu">{term.urduMeaning}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${CATEGORY_BADGE[term.category] ?? CATEGORY_BADGE.GENERAL}`}
                      >
                        {t(`categories.${term.category}`)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      {term.subject ? (
                        <span dir="rtl" lang="ur" className="font-urdu">{term.subject.nameUr}</span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {term.sourceUr ? (
                        <span dir="rtl" lang="ur" className="font-urdu text-xs">{term.sourceUr}</span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(term)}
                          className="text-primary hover:underline"
                        >
                          {t("actions.edit")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => removeTerm(term)}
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
                    <td colSpan={6} className="px-4 py-6 text-center text-ink-muted">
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
              onClick={() => loadTerms(page - 1)}
              className="rounded-md border border-line px-4 py-1.5 hover:border-primary/40 disabled:opacity-50"
            >
              {t("pagination.prev")}
            </button>
            <span className="text-ink-muted">{t("pagination.info", { page, pages, total })}</span>
            <button
              type="button"
              disabled={page >= pages || listLoading}
              onClick={() => loadTerms(page + 1)}
              className="rounded-md border border-line px-4 py-1.5 hover:border-primary/40 disabled:opacity-50"
            >
              {t("pagination.next")}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
