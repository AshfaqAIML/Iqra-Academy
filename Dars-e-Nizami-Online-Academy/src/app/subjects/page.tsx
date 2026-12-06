import type { Metadata } from "next";
import { listSubjects } from "@/server/queries/catalog";
import { SUBJECT_GROUPS, SUBJECT_GROUP_LABELS_UR } from "@/lib/constants/curriculum";
import { SubjectCard } from "@/components/learn/Cards";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "علومِ اسلامیہ",
  description: "بائیس علومِ اسلامیہ کی مکمل فہرست — قرآن سے تحقیقی منہج تک۔",
};

export default async function SubjectsPage() {
  const subjects = await listSubjects();
  const groups = SUBJECT_GROUPS.map((g) => ({
    key: g,
    label: SUBJECT_GROUP_LABELS_UR[g],
    subjects: subjects.filter((s) => s.groupKey === g),
  })).filter((g) => g.subjects.length > 0);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "علوم" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">علومِ اسلامیہ کی فہرست</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">
          اکیڈمی کا عالمی کیٹلاگ — {subjects.length} علوم، ہر پروگرام میں سال بہ سال ان کی
          الگ تفصیل کے ساتھ۔ کوئی علم بغیر تعلق کے کسی سال میں شامل نہیں سمجھا جاتا۔
        </p>
      </header>

      <div className="space-y-12">
        {groups.map((group) => (
          <section key={group.key}>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {group.label}
              <span className="text-sm font-normal text-ink-muted">({group.subjects.length})</span>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {group.subjects.map((s) => (
                <SubjectCard
                  key={s.id}
                  subject={s}
                  bookCount={s._count.primaryBooks}
                  lessonCount={s._count.lessons}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
