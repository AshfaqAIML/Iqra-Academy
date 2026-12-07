import type { Metadata } from "next";
import Link from "next/link";
import {
  listProgrammeComparison,
  getProgrammeValidation,
  institutionByName,
} from "@/server/queries/catalog";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "نصابی انتظام",
  description: "نصابی پروگراموں، ورژنوں اور سورس ریکارڈز کا انتظامی جائزہ۔",
};

const AUTHORITY_LABEL: Record<string, string> = {
  INSTITUTIONAL: "ادارہ جاتی",
  ACADEMY_DESIGNED: "اکیڈمی کا نقشہ",
};
const VERIFICATION_LABEL: Record<string, string> = {
  VERIFIED: "تصدیق شدہ",
  RESEARCHING: "تحقیق جاری",
  PENDING: "زیرِ جائزہ",
};

export default async function AdminCurriculumPage() {
  const [comparison, ashrafia] = await Promise.all([
    listProgrammeComparison(),
    institutionByName("Al-Jamiatul Ashrafia"),
  ]);
  const validations = await Promise.all(
    comparison.map(async (p) => {
      const v = await getProgrammeValidation(p.slug);
      const version = v?.versions.find((x) => x.status === "ACTIVE");
      return {
        slug: p.slug,
        authority: version?.authority ?? null,
        versionLabel: version?.versionLabel ?? null,
      };
    }),
  );
  const validationBySlug = new Map(validations.map((v) => [v.slug, v]));

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "انتظامی سیکشن", href: "/admin" },
          { label: "نصابی انتظام" },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">نصابی انتظام</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          پانچ مستقل پروگرام، ان کے فعال نصابی ورژن اور ہر نصاب کا سورس ریکارڈ۔ تدریسی
          مقاصد، اوقات، امتحانات اور مضمونی نقشے ہر پروگرام کے صفحے سے منتظم کیے جاتے ہیں۔
        </p>
      </header>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          نصابی پروگرام
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {comparison.map((p) => {
            const v = validationBySlug.get(p.slug);
            return (
              <Card key={p.id}>
                <CardHeader
                  title={p.titleUr}
                  action={
                    <span className="rounded-full bg-primary/10 px-3 py-0.5 text-sm font-bold text-primary">
                      {p.durationYears} سال
                    </span>
                  }
                />
                <CardBody className="space-y-2 text-sm leading-7">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <dt className="text-ink-muted">تعلیمی سال</dt>
                    <dd className="tabular-nums">{p.yearsCount}</dd>
                    <dt className="text-ink-muted">علوم</dt>
                    <dd className="tabular-nums">{p.subjectCount}</dd>
                    <dt className="text-ink-muted">مقررہ کتابیں</dt>
                    <dd className="tabular-nums">{p.bookCount}</dd>
                    <dt className="text-ink-muted">مجموعی گھنٹے</dt>
                    <dd className="tabular-nums">{p.totalHours}</dd>
                    <dt className="text-ink-muted">ورژن</dt>
                    <dd>{v?.versionLabel ?? "—"}</dd>
                    <dt className="text-ink-muted">نصابی نوعیت</dt>
                    <dd>{v?.authority ? AUTHORITY_LABEL[v.authority.authorityType] ?? "—" : "—"}</dd>
                    <dt className="text-ink-muted">تصدیقی حالت</dt>
                    <dd>
                      {v?.authority ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            v.authority.verificationStatus === "VERIFIED"
                              ? "bg-success/10 text-success"
                              : v.authority.verificationStatus === "RESEARCHING"
                                ? "bg-warning/10 text-warning"
                                : "bg-surface-alt text-ink-muted"
                          }`}
                        >
                          {VERIFICATION_LABEL[v.authority.verificationStatus] ?? v.authority.verificationStatus}
                        </span>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </dl>
                  <Link
                    href={`/admin/curriculum/${p.slug}`}
                    className="inline-block rounded-md bg-primary px-4 py-2 text-base font-bold text-on-primary hover:bg-primary-soft"
                  >
                    نصاب منتظم کریں ←
                  </Link>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Source / validation records */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          سورس و تصدیقی ریکارڈ
        </h2>
        <div className="space-y-3">
          {validations
            .filter((v) => v.authority)
            .map((v) => (
              <article
                key={v.slug}
                className="rounded-lg border border-line bg-surface-raised p-5 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-primary">
                    {comparison.find((p) => p.slug === v.slug)?.titleUr}
                  </h3>
                  <span className="rounded-full bg-surface-alt px-3 py-0.5 text-xs font-bold">
                    {v.authority!.authorityType === "INSTITUTIONAL"
                      ? "ادارہ جاتی"
                      : "اکیڈمی کا نقشہ"}{" "}
                    · {VERIFICATION_LABEL[v.authority!.verificationStatus]}
                  </span>
                </div>
                {v.authority!.sourcePublicationUr && (
                  <p className="mt-2 text-sm leading-7 text-ink-muted">
                    سورس: {v.authority!.sourcePublicationUr}
                    {v.authority!.sourceAcademicYear ? ` (${v.authority!.sourceAcademicYear})` : ""}
                  </p>
                )}
                {v.authority!.evidenceUr && (
                  <p className="mt-1 text-sm leading-7 text-ink-muted">{v.authority!.evidenceUr}</p>
                )}
                {v.authority!.sourceUrl && (
                  <p dir="ltr" className="mt-1 text-left">
                    <span className="font-latin break-all text-xs text-accent">
                      {v.authority!.sourceUrl}
                    </span>
                  </p>
                )}
              </article>
            ))}
          {ashrafia && (
            <p className="rounded-lg border border-dashed border-line px-5 py-4 text-sm leading-7 text-ink-muted">
              ادارہ جاتی ریکارڈ: <strong className="text-ink">{ashrafia.nameUr}</strong> —{" "}
              {ashrafia.notesUr}
            </p>
          )}
        </div>
      </section>

      <p className="text-sm leading-7 text-ink-muted">
        عوامی موازنہ{" "}
        <Link href="/curricula/compare" className="font-bold text-accent hover:underline">
          اس صفحے
        </Link>{" "}
        پر دستیاب ہے۔
      </p>
    </div>
  );
}
