"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

/**
 * Course selector — programme → academic year chain. Prop-driven (the server
 * pages pass database rows); in the student phase this becomes the enrolment
 * flow, here it navigates the curriculum. Names follow the interface locale
 * (guide §4): the recorded English name when one exists, the Urdu original
 * otherwise.
 */
export interface SelectorProgramme {
  slug: string;
  titleUr: string;
  titleEn: string | null;
  years: {
    number: number;
    titleUr: string;
    titleEn: string | null;
    stageLabelUr?: string | null;
    stageLabelEn?: string | null;
  }[];
}

/** Interface-language pick with honest fallback to the Urdu original. */
function byLocale(locale: string, en: string | null | undefined, ur: string): string {
  return locale === "en" && en ? en : ur;
}

export function CourseSelector({
  programmes,
  programmeSlug,
  yearOrder,
}: {
  programmes: readonly SelectorProgramme[];
  programmeSlug?: string;
  yearOrder?: number;
}) {
  const t = useTranslations("programmes");
  const locale = useLocale();
  const router = useRouter();
  const programme = programmes.find((p) => p.slug === programmeSlug);

  const go = (p: string, y?: number) => {
    router.push(y ? `/programmes/${p}/years/${y}` : `/programmes/${p}`);
  };

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-line bg-surface-raised p-4 shadow-card">
      <label className="flex-1 basis-56 space-y-1.5">
        <span className="block text-sm font-bold">{t("selector.programme")}</span>
        <select
          value={programmeSlug ?? ""}
          onChange={(e) => go(e.target.value)}
          className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
        >
          <option value="" disabled>
            {t("selector.selectProgramme")}
          </option>
          {programmes.map((p) => (
            <option key={p.slug} value={p.slug}>
              {byLocale(locale, p.titleEn, p.titleUr)}
            </option>
          ))}
        </select>
      </label>
      {programme && (
        <label className="flex-1 basis-48 space-y-1.5">
          <span className="block text-sm font-bold">{t("academicYearLabel")}</span>
          <select
            value={yearOrder ?? ""}
            onChange={(e) => go(programme.slug, Number(e.target.value))}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          >
            <option value="" disabled>
              {t("selector.selectYear")}
            </option>
            {programme.years.map((y) => (
              <option key={y.number} value={y.number}>
                {byLocale(locale, y.titleEn, y.titleUr)}
                {byLocale(locale, y.stageLabelEn, y.stageLabelUr ?? "")
                  ? ` (${byLocale(locale, y.stageLabelEn, y.stageLabelUr ?? "")})`
                  : ""}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
