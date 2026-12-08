import type { Metadata } from "next";
import { NotesManager } from "@/components/student/NotesManager";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "ذاتی نوٹس و نشانیاں",
  description: "اپنے محفوظ سبق، نشانیاں اور ذاتی نوٹس ایک جگہ۔",
};

export default function NotesPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "ذاتی نوٹس" }]} />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">ذاتی نوٹس و نشانیاں</h1>
        <p className="mt-2 text-base leading-8 text-ink-muted">
          آپ کی محفوظ نشانیاں اور ذاتی نوٹس — آپ کی نجی تحریر، صرف آپ کے لیے۔ اکاؤنٹ کے نظام
          کی تکمیل تک یہ اسی براؤزر میں محفوظ رہتے ہیں۔
        </p>
      </header>

      <NotesManager />
    </div>
  );
}
