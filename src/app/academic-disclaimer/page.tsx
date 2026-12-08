import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ACADEMIC_DISCLAIMER } from "@/data/site";

export const metadata: Metadata = {
  title: "علمی وضاحت نامہ",
  description:
    "نصابی نوعیت، تصدیق کے اصول اور کوئی بھی تسلیم شدہ عالمیت کے دعوے سے واضح علیحدگی — علمی وضاحت نامہ۔",
};

export default function AcademicDisclaimerPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "علمی وضاحت نامہ" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">علمی وضاحت نامہ</h1>
        <p className="mt-3 rounded-lg border border-warning/40 bg-warning/5 px-5 py-4 text-base leading-8">
          {ACADEMIC_DISCLAIMER}
        </p>
      </header>

      <div className="space-y-6 text-base leading-9 text-ink-muted">
        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۱۔ نصابی نوعیت کی ایمانداری</h2>
          <p>
            اکیڈمی کے نصابی پروگراموں کی نوعیت ہر پروگرام کے صفحے پر صاف لکھی جاتی ہے: جو
            نصاب کسی مستند ادارے سے تصدیق شدہ نہیں، وہ «اکیڈمی کا مرتب کردہ» کہلاتا ہے۔
            کسی پروگرام کو کسی مستند ادارے کا نصاب تبھی قرار دیا جاتا ہے جب اس کا مستند
            حوالہ ریکارڈ کے ساتھ موجود ہو۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۲۔ عالمیت کے دعوے سے علیحدگی</h2>
          <p>
            تین سالہ مختصر پروگرام روایتی عالمیت کا متبادل نہیں اور اسے اس کے برابر قرار
            نہیں دیا جاتا۔ ہر پروگرام کا تعلیمی دائرہ اس کے صفحے پر واضح ہے — کوئی مبالغہ
            آمیز مساوات پیش نہیں کی جاتی۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۳۔ حوالوں اور متون کی تصدیق</h2>
          <p>
            عربی عبارتیں صرف تصدیق شدہ اشاعتوں سے درج کی جاتی ہیں؛ جہاں تک مصنف کی نسبت
            روایتی ہے وہ روایت کے طور پر لکھی جاتی ہے۔ من گھڑت حوالے، جعلی احادیث یا غلط
            صفحہ و اشاعت کے حوالے شائع نہیں ہوتے — سبق کی اشاعت سے پہلے علمی اور لسانی
            جائزہ لازم ہے۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۴۔ «مکمل» کا مطلب</h2>
          <p>
            کوئی بھی سبق یا کتاب «مکمل» صرف اُس صورت میں کہلاتی ہے جب اس کا جائزہ شدہ مواد
            مکمل شائع ہو۔ زیرِ جائزہ یا مسودے کی حالت میں ہر چیز اسی حالت کے ساتھ ظاہر
            ہوتی ہے — نیم مکمل مواد کبھی مکمل نہیں بتایا جاتا۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۵۔ سوال و جواب</h2>
          <p>
            علمی وضاحتوں سے متعلق کوئی سوال ہو تو{" "}
            <Link href="/contact" className="font-bold text-accent hover:underline">
              رابطے کے صفحے
            </Link>{" "}
            سے بھیجیے۔
          </p>
        </section>
      </div>
    </div>
  );
}
