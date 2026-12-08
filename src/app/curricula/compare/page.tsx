import type { Metadata } from "next";
import Link from "next/link";
import { listProgrammeComparison } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "نصابی موازنہ",
  description:
    "تین، پانچ، سات، آٹھ اور پندرہ سالہ درسِ نظامی کے پروگراموں کا مکمل موازنہ — مدت، داخلہ، علوم، کتابیں، گہرائی، امتحانات اور تکمیلی تقاضے۔",
};

export default async function ComparePage() {
  const rows = await listProgrammeComparison();

  const compare = [
    {
      key: "duration",
      labelUr: "نصابی مدت",
      render: (p: (typeof rows)[number]) => `${p.durationYears} سال`,
    },
    {
      key: "entry",
      labelUr: "شرائطِ داخلہ",
      render: (p: (typeof rows)[number]) => p.entryRequirementsUr ?? "—",
    },
    {
      key: "subjects",
      labelUr: "علوم (الگ الگ سالانہ ترتیب)",
      render: (p: (typeof rows)[number]) =>
        `${p.subjectCount} علوم · ${p.yearsCount} تعلیمی سال · ${p.totalHours} گھنٹے`,
    },
    {
      key: "books",
      labelUr: "مقررہ کتابیں",
      render: (p: (typeof rows)[number]) =>
        p.books.length > 0
          ? p.books.map(([, t]) => t).slice(0, 6).join("، ") +
            (p.books.length > 6 ? ` … (${p.books.length} کتابیں)` : "")
          : "—",
    },
    {
      key: "depth",
      labelUr: "مطالعے کی گہرائی",
      render: (p: (typeof rows)[number]) => p.depthOfStudyUr ?? "—",
    },
    {
      key: "exams",
      labelUr: "امتحانی ڈھانچہ",
      render: (p: (typeof rows)[number]) =>
        `ہر سال داخلی امتحانات + سالانہ امتحانات (کم از کم ۵۰٪)۔` +
        (p.dauraYears.length > 0 ? ` دورۂ حدیث: ${p.dauraYears.map((y) => `سالِ ${y}`).join("، ")} (کم از کم ۵۵٪)۔` : ""),
    },
    {
      key: "completion",
      labelUr: "تکمیلی تقاضے",
      render: (p: (typeof rows)[number]) => p.completionRequirementsUr ?? "—",
    },
    {
      key: "recognition",
      labelUr: "تعلیمی اعتراف",
      render: (p: (typeof rows)[number]) => p.recognitionStatusUr ?? "—",
    },
  ];

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "نصاب", href: "/curricula" }, { label: "موازنہ" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">نصابی پروگراموں کا موازنہ</h1>
        <p className="mt-3 max-w-4xl text-base leading-8 text-ink-muted">
          چار مدت کے چار نصابی خاندان — سات/آٹھ سالہ کے دو الگ وارینٹ سمیت پانچ مستقل
          پروگرام۔ سات سالہ اور آٹھ سالہ نصاب باہم مکمل طور پر الگ ہیں: ان کی سالانہ ترتیب،
          کتابوں کی رفتار اور دورۂ حدیث کا مقام سب مختلف ہے۔
        </p>
      </header>

      <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
        <table className="w-full min-w-[64rem] text-base">
          <caption className="sr-only">پانچ نصابی پروگراموں کا تفصیلی موازنہ</caption>
          <thead className="bg-surface-alt">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-bold">موازنہ</th>
              {rows.map((p) => (
                <th key={p.id} scope="col" className="min-w-56 px-4 py-3 text-start">
                  <Link href={`/programmes/${p.slug}`} className="font-bold text-primary hover:underline">
                    {p.titleUr}
                  </Link>
                  <span className="mt-1 block font-latin text-xs font-normal text-ink-muted">
                    {p.titleEn}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compare.map((row) => (
              <tr key={row.key} className="border-t border-line/80 align-top">
                <th scope="row" className="bg-surface-alt/50 px-4 py-3 text-start font-bold">
                  {row.labelUr}
                </th>
                {rows.map((p) => (
                  <td key={p.id} className="px-4 py-3 text-sm leading-7">
                    {row.render(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {rows.map((p) => (
          <Link
            key={p.id}
            href={`/programmes/${p.slug}/curriculum`}
            className="rounded-md border border-primary/40 px-5 py-2 text-base font-bold text-primary hover:bg-primary/5"
          >
            {p.titleUr} کی مکمل نصابی دستاویز
          </Link>
        ))}
      </div>

      <p className="mt-6 rounded-lg border border-warning/40 bg-warning/5 px-5 py-4 text-sm leading-8 text-ink">
        تمام سالانہ نقشے فی الحال <strong>مجوزہ (Academy-designed)</strong> ہیں — الجامعۃ الاشرفیہ
        کے شائع کردہ پندرہ سالہ نصاب کی سرکاری تصدیقِ نوعیت «تحقیق جاری» پر ہے، اور تصدیق کے
        بعد ادارہ جاتی نسخہ الگ سے متعین ہوگا۔ کوئی بھی پروگرام مکملِ نصابِ جائزہ سے پہلے
        «مکمل» قرار نہیں دیا جاتا۔
      </p>
    </div>
  );
}
