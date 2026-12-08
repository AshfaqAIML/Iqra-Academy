import Link from "next/link";
import type { Programme } from "@/lib/types";

/** Programme card — shows family, duration and the classification label. */
export function ProgramCard({ programme }: { programme: Programme }) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-line bg-surface-raised p-6 shadow-card transition-shadow hover:shadow-raised">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
          {programme.durationYears} سالہ
        </span>
        <span className="rounded-full border border-accent/50 px-3 py-1 text-xs text-accent">
          {programme.classificationLabelUr}
        </span>
      </div>
      <h3 className="text-xl font-bold leading-9">{programme.nameUr}</h3>
      <p className="font-latin mt-1 text-sm text-ink-muted">{programme.nameEn}</p>
      <p className="mt-3 flex-1 text-base leading-8 text-ink-muted">{programme.descriptionUr}</p>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm text-ink-muted">
          {programme.years.length} تعلیمی سال · {programme.years.map((y) => y.subjectSlugs.length).reduce((a, b) => a + b, 0)} مضامین (مجوزہ)
        </span>
        <Link
          href={`/programmes/${programme.slug}`}
          className="rounded-md bg-primary px-4 py-2 text-base text-on-primary transition-colors hover:bg-primary-soft"
        >
          تفصیل دیکھیں
        </Link>
      </div>
    </article>
  );
}
