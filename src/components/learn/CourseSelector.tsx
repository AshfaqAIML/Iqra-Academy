"use client";

import { useRouter } from "next/navigation";

/**
 * Course selector — programme → academic year chain. Prop-driven (the server
 * pages pass database rows); in the student phase this becomes the enrolment
 * flow, here it navigates the curriculum.
 */
export interface SelectorProgramme {
  slug: string;
  titleUr: string;
  years: { number: number; titleUr: string; stageLabelUr?: string | null }[];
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
  const router = useRouter();
  const programme = programmes.find((p) => p.slug === programmeSlug);

  const go = (p: string, y?: number) => {
    router.push(y ? `/programmes/${p}/years/${y}` : `/programmes/${p}`);
  };

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-line bg-surface-raised p-4 shadow-card">
      <label className="flex-1 basis-56 space-y-1.5">
        <span className="block text-sm font-bold">نصابی پروگرام</span>
        <select
          value={programmeSlug ?? ""}
          onChange={(e) => go(e.target.value)}
          className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
        >
          <option value="" disabled>
            پروگرام منتخب کیجیے
          </option>
          {programmes.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.titleUr}
            </option>
          ))}
        </select>
      </label>
      {programme && (
        <label className="flex-1 basis-48 space-y-1.5">
          <span className="block text-sm font-bold">تعلیمی سال</span>
          <select
            value={yearOrder ?? ""}
            onChange={(e) => go(programme.slug, Number(e.target.value))}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          >
            <option value="" disabled>
              سال منتخب کیجیے
            </option>
            {programme.years.map((y) => (
              <option key={y.number} value={y.number}>
                {y.titleUr}
                {y.stageLabelUr ? ` (${y.stageLabelUr})` : ""}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
