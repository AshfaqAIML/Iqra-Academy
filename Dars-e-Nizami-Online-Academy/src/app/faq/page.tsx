import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { FAQS } from "@/data/site";

export const metadata: Metadata = {
  title: "عام سوالات",
  description: "درسِ نظامی آن لائن اکیڈمی کے بارے میں عام سوالات اور ان کے جوابات۔",
};

export default function FaqPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "عام سوالات" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">عام سوالات</h1>
        <p className="mt-2 text-base leading-8 text-ink-muted">
          اکیڈمی، نصاب اور تعلیمی طریقے کے بارے میں عمومی سوالات۔ مزید سوال کے لیے{" "}
          <Link href="/contact" className="font-bold text-accent hover:underline">
            رابطے کا صفحہ
          </Link>{" "}
          موجود ہے۔
        </p>
      </header>

      <div className="space-y-3">
        {FAQS.map((faq, i) => (
          <section
            key={faq.q}
            className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card"
          >
            <h2 className="text-base font-bold text-primary">
              <span className="me-2 text-accent">{i + 1}.</span>
              {faq.q}
            </h2>
            <p className="mt-2 text-base leading-8 text-ink-muted">{faq.a}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
