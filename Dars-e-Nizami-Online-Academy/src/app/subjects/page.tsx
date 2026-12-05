import type { Metadata } from "next";
import { SUBJECTS, SUBJECT_GROUPS } from "@/data/subjects";
import type { SubjectGroupId } from "@/lib/types";
import { SubjectCard } from "@/components/learn/Cards";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "علومِ اسلامیہ",
  description: "بائیس علومِ اسلامیہ کی مکمل فہرست — قرآن سے تحقیقی منہج تک۔",
};

export default function SubjectsPage() {
  const groups = Object.entries(SUBJECT_GROUPS) as [SubjectGroupId, string][];

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "علوم" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">علومِ اسلامیہ کی فہرست</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">
          اکیڈمی کا عالمی کیٹلاگ — {SUBJECTS.length} علوم، ہر پروگرام میں سال بہ سال ان کی
          الگ تفصیل کے ساتھ۔ کوئی علم بغیر تعلق کے کسی سال میں شامل نہیں سمجھا جاتا۔
        </p>
      </header>

      <div className="space-y-12">
        {groups.map(([groupId, groupLabel]) => {
          const subjects = SUBJECTS.filter((s) => s.group === groupId);
          if (subjects.length === 0) return null;
          return (
            <section key={groupId}>
              <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
                <span aria-hidden className="gold-rule inline-block w-8" />
                {groupLabel}
                <span className="text-sm font-normal text-ink-muted">({subjects.length})</span>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {subjects.map((s) => (
                  <SubjectCard key={s.slug} subject={s} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
