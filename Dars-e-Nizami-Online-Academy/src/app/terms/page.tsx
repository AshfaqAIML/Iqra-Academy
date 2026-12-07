import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "شرائطِ استعمال",
  description: "درسِ نظامی آن لائن اکیڈمی کی شرائطِ استعمال — اکاؤنٹ، مواد اور تعلیمی ضوابط۔",
};

export default function TermsPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "شرائطِ استعمال" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">شرائطِ استعمال</h1>
        <p className="mt-2 text-sm text-ink-muted">
          اکاؤنٹ بنانے سے پہلے یہ شرائط پڑھ لیجیے — رجسٹریشن ان پر آپ کی اتفاق فہمی کی علامت ہے۔
        </p>
      </header>

      <div className="space-y-6 text-base leading-9 text-ink-muted">
        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۱۔ اکاؤنٹ کی ذمہ داری</h2>
          <p>
            اپنے اکاؤنٹ کا پاس ورڈ محفوظ رکھیے اور اسے کسی سے شیئر نہ کیجیے۔ اکاؤنٹ پر ہونے
            والی تمام سرگرمی کی ذمہ داری اکاؤنٹ کے مالک کی ہے۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۲۔ مواد کا استعمال</h2>
          <p>
            اکیڈمی کے نصابی مواد کا مقصد ذاتی تعلیم ہے۔ مواد کی اجازت کے بغیر تجارتی اشاعت،
            دوبارہ فروخت یا بغیر حوالہ نقل منع ہے۔ کلاسیکی متون سے متعلق کاپی رائٹ کی مکمل
            تفصیل ہر کتاب کے صفحے پر موجود ہے — ہم کاپی رائٹ کا مکمل احترام کرتے ہیں۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۳۔ تعلیمی سلوک</h2>
          <p>
            امتحانات میں بے ایمانی (غلط طور پر جواب حاصل کرنا، دوسروں کے اکاؤنٹ کا استعمال)
            تعلیمی ضوابط کی خلاف ورزی ہے اور اس کا نتیجہ کوششوں کی منسوخی یا اکاؤنٹ کی معطلی
            ہو سکتا ہے۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۴۔ نصابی انتظام</h2>
          <p>
            نصابی ڈھانچے وقت کے ساتھ علمی جائزوں کی روشنی میں بہتر بنائے جا سکتے ہیں؛ شائع
            شدہ مواد کی حالت اور حوالے ہر سبق کے صفحے پر درج رہتے ہیں۔
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">۵۔ فہریں اور مسلک</h2>
          <p>
            اکیڈمی اہلِ سنت وجماعت (بریلوی) مسلک پر قائم ہے — مزید تفصیل{" "}
            <Link href="/academic-disclaimer" className="font-bold text-accent hover:underline">
              علمی وضاحت نامے
            </Link>{" "}
            میں موجود ہے۔
          </p>
        </section>
      </div>
    </div>
  );
}
