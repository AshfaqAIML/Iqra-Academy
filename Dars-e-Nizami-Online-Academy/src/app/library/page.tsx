import type { Metadata } from "next";
import { listBooks, listSubjects } from "@/server/queries/catalog";
import { LibraryBrowser } from "@/components/learn/LibraryBrowser";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "کتب خانہ",
  description: "کلاسیکی درسِ نظامی کتابوں کا ڈیجیٹل کتب خانہ — موضوع، مصنف اور درجے کے مطابق۔",
};

export default async function LibraryPage() {
  const [books, subjects] = await Promise.all([listBooks(), listSubjects()]);

  const browserBooks = books.map((b) => ({
    slug: b.slug,
    titleAr: b.titleAr,
    titleUr: b.titleUr,
    authorNameUr: b.author.nameUr,
    descriptionUr: b.descriptionUr,
    languageLabelUr:
      b.originalLanguage === "ARABIC" ? "عربی" : b.originalLanguage === "PERSIAN" ? "فارسی" : "اردو",
    levelLabelUr: b.academicImportanceUr ?? "عمومی",
    eraLabelUr: b.historicalPeriodUr ?? "—",
    verified: b.verificationStatus === "VERIFIED",
    subjectSlug: b.subject.slug,
    subjectNameUr: b.subject.nameUr,
    subjectGroupKey: b.subject.groupKey,
    searchText: b.searchTextNormalized ?? "",
  }));

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "کتب خانہ" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">ڈیجیٹل کتب خانہ</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">
          درسِ نظامی کی کلاسیکی کتابیں — صرف تصدیق شدہ تصانیف کے ساتھ۔ ہر کتاب کا تعارف، مصنف،
          علم، درجہ اور تصدیق کی حالت درج ہے؛ اشاعتی تفصیل اور نسخوں کا تعین نصابی مرحلے میں
          مکمل ہوگا۔
        </p>
      </header>

      <LibraryBrowser
        books={browserBooks}
        subjects={subjects.map((s) => ({ slug: s.slug, nameUr: s.nameUr }))}
      />
    </div>
  );
}
