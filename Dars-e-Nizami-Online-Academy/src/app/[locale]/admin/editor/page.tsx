import type { Metadata } from "next";
import Link from "next/link";
import { lessonBySlug } from "@/data/lessons";
import { BlockEditor } from "@/components/admin/BlockEditor";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "سبق ترتیب دینے والا",
  description: "منظم بلاک ایڈیٹر — عربی متن، اردو ترجمہ، تشریح اور مشقیں۔",
};

export default function EditorPage() {
  const lesson = lessonBySlug("mizan-as-sarf-01")!;

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "انتظامیہ", href: "/admin" },
          { label: "سبق ایڈیٹر" },
        ]}
      />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">سبق ترتیب دینے والا</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          منظم تعلیمی ایڈیٹر — عربی متن اور اردو ترجمہ ہمیشہ الگ بلاک، بذریعہ قسم شناخت شدہ۔
          محفوظ کرنا، نسخوں کی تاریخ اور جائزے کا مکمل سلسلہ مرحلۂ ۳ اور ۶ میں شامل ہوگا؛ یہ
          ڈیزائن مرحلے کا ایڈیٹر انٹرفیس ہے۔{" "}
          <Link href={`/read/${lesson.slug}`} className="text-accent hover:underline">
            نتیجہ یہاں دیکھیے
          </Link>
          ۔
        </p>
      </header>

      <BlockEditor lesson={lesson} />
    </div>
  );
}
