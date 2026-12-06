import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ContactForm } from "@/components/site/ContactForm";

export const metadata: Metadata = {
  title: "رابطہ",
  description: "درسِ نظامی آن لائن اکیڈمی سے رابطہ — داخلے، نصاب، تدریس یا تکنیکی امور کے لیے پیغام بھیجیے۔",
};

export default function ContactPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "رابطہ" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">رابطہ</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">
          داخلے، نصاب، تدریس میں حصہ داری یا تکنیکی مدد کے لیے پیغام بھیجیے۔ پیغام آپ
          کے دیے گئے ای میل پر جواب دیا جائے گا — اکیڈمی کا کوئی علاحدہ فون نمبر فی الحال
          جاری نہیں۔
        </p>
      </header>

      <ContactForm />
    </div>
  );
}
