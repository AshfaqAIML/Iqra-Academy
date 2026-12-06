import type { Metadata } from "next";
import Link from "next/link";
import { listProgrammes, programmeSlug } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ACADEMIC_DISCLAIMER } from "@/data/site";

export const metadata: Metadata = {
  title: "درسِ نظامی کے نصاب",
  description:
    "چار نصابی خاندان، پانچ مستقل پروگرام — تین، پانچ، سات/آٹھ اور پندرہ سالہ درسِ نظامی کا مکمل جائزہ۔",
};

export default async function CurriculaPage() {
  const programmes = await listProgrammes();

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "نصاب" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">درسِ نظامی کے نصاب</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          چار نصابی خاندانوں میں پانچ مستقل پروگرام۔ ہر پروگرام کے سال، علوم اور کتابیں الگ
          ہیں — سات سالہ اور آٹھ سالہ نصاب باہم مکمل طور پر مستقل اور الگ منتخب کیے
          جاتے ہیں۔
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/curricula/compare"
            className="rounded-md bg-accent px-5 py-2 text-base font-bold text-white hover:bg-accent-strong"
          >
            تمام پروگراموں کا موازنہ دیکھیں
          </Link>
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {programmes.map((p) => (
          <Card key={p.id} className="flex flex-col">
            <CardHeader
              title={p.titleUr}
              action={
                <span className="rounded-full bg-primary/10 px-3 py-0.5 text-sm font-bold text-primary">
                  {p.durationYears} سال
                </span>
              }
            />
            <CardBody className="flex flex-1 flex-col gap-3">
              <p className="text-base leading-8">{p.descriptionUr}</p>
              <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                {p.recognitionStatusUr && (
                  <div>
                    <dt className="font-bold text-ink">نصابی نوعیت</dt>
                    <dd className="text-ink-muted">{p.recognitionStatusUr}</dd>
                  </div>
                )}
                {p.academicLevelUr && (
                  <div>
                    <dt className="font-bold text-ink">تعلیمی سطح</dt>
                    <dd className="text-ink-muted">{p.academicLevelUr}</dd>
                  </div>
                )}
                {p.targetLearnerUr && (
                  <div className="sm:col-span-2">
                    <dt className="font-bold text-ink">مناسب طالبِ علم</dt>
                    <dd className="text-ink-muted">{p.targetLearnerUr}</dd>
                  </div>
                )}
              </dl>
              <p className="mt-auto text-xs leading-6 text-ink-muted">
                {p.structureStatusUr}
              </p>
              <Link
                href={`/programmes/${programmeSlug(p.familyKey, p.variantKey)}`}
                className="self-start rounded-md bg-primary px-5 py-2 text-base font-bold text-on-primary hover:bg-primary-soft"
              >
                پروگرام دیکھیں ←
              </Link>
            </CardBody>
          </Card>
        ))}
      </div>

      <p className="mt-8 rounded-lg border border-warning/40 bg-warning/5 px-5 py-4 text-sm leading-8 text-ink">
        {ACADEMIC_DISCLAIMER}
      </p>
    </div>
  );
}
