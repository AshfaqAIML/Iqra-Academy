import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "پرائیویسی پالیسی",
  description: "درسِ نظامی آن لائن اکیڈمی کی پرائیویسی پالیسی — آپ کا ڈیٹا کیسے محفوظ رکھا جاتا ہے۔",
};

export default function PrivacyPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "پرائیویسی پالیسی" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">پرائیویسی پالیسی</h1>
        <p className="mt-2 text-sm text-ink-muted">
          آخری اشاعت: اکیڈمی کے قیام کے موقع سے نافذ — کسی بڑی تبدیلی پر یہاں درج کیا جائے گا۔
        </p>
      </header>

      <div className="space-y-6 text-base leading-9 text-ink-muted">
        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۱۔ کن معلومات کو محفوظ کیا جاتا ہے</h2>
          <p>
            رجسٹریشن پر: نام (نمایاں نام)، ای میل اور پاس ورڈ (صرف Argon2id hash کی صورت میں —
            اصل پاس ورڈ کبھی محفوظ نہیں کیا جاتا)۔ استعمال کے دوران: آپ کی اپنی پیش رفت،
            ذاتی نوٹس، نشانیاں، محفوظ الفاظ اور امتحانی کوششیں — یہ سب صرف آپ کے اکاؤنٹ سے
            منسلک اور صرف آپ کے لیے دستیاب ہیں۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۲۔ طلبہ کی نجی معلومات کی حفاظت</h2>
          <p>
            ذاتی نوٹس، نشانیاں، پیش رفت اور نتائج مالکیت کی سطح پر محفوظ ہیں: کوئی بھی دوسرا
            طالبِ علم ان تک پہنچ ہی نہیں سکتا۔ منتظمین بھی صرف اپنی مخصوص اجازت کے تحت
            انتظامی کام دیکھ سکتے ہیں، اور حساس کاموں کا ریکارڈ آڈٹ لاگ میں محفوظ رہتا ہے۔
            طلبہ کا کوئی بھی نجی ڈیٹا کبھی عوامی صفحات پر ظاہر نہیں ہوتا۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۳۔ سیشن اور کوکیز</h2>
          <p>
            داخلے کے لیے ایک httpOnly سیشن کوکی استعمال ہوتی ہے جس کا اصل ٹوکن صرف سرور کے
            پاس ہش کی صورت میں محفوظ ہوتا ہے۔ کوئی تیسرے فریق کا ٹریکنگ کوکی استعمال نہیں
            ہوتا۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۴۔ رابطے کے پیغام</h2>
          <p>
            رابطے کے فارم سے بھیجا گیا پیغام (نام، ای میل، موضوع اور متن) صرف اکیڈمی کے عملے کے
            جواب کے لیے محفوظ کیا جاتا ہے اور کسی بھی عوامی جگہ ظاہر نہیں ہوتا۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۵۔ ڈیٹا کی منتقلی نہیں</h2>
          <p>
            آپ کا تعلیمی ڈیٹا کسی تیسرے فریق کو فروخت یا فراہم نہیں کیا جاتا۔ نظاماتی بیک اپ
            صرف ڈیٹا کی بحالی کے لیے لیے جاتے ہیں۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۶۔ اپنا ڈیٹا دیکھیے یا حذف کروائیے</h2>
          <p>
            اپنے اکاؤنٹ کا ڈیٹا دیکھنے یا حذف کروانے کی درخواست رابطے کے صفحے سے بھیجیے —
            درخواست پر عمل درآمد کا ریکارڈ رکھا جاتا ہے۔
          </p>
        </section>
      </div>
    </div>
  );
}
