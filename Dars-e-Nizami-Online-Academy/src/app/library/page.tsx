import type { Metadata } from "next";
import { LibraryBrowser } from "@/components/learn/LibraryBrowser";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "کتب خانہ",
  description: "کلاسیکی درسِ نظامی کتابوں کا ڈیجیٹل کتب خانہ — موضوع، مصنف اور درجے کے مطابق۔",
};

export default function LibraryPage() {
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

      <LibraryBrowser />
    </div>
  );
}
