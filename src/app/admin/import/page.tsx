import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ImportPanel } from "@/components/admin/ImportPanel";

export const metadata: Metadata = {
  title: "بلک درآمد",
  description: "نصابی میٹا ڈیٹا کی JSON درآمد — پہلے تصدیق، پھر تحریر۔",
};

export default function AdminImportPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "انتظامی سیکشن", href: "/admin" },
          { label: "بلک درآمد" },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">بلک درآمد</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          مضامین، مصنفین، کتب اور ابواب کا میٹا ڈیٹا JSON کے ذریعے درآمد کریں۔ پہلے
          «تصدیدی دوڑ» (dry-run) چلائیں — ہر سطر کی خرابی دکھائی جاتی ہے — پھر صرف
          درست ریکارڈ تحریر ہوتے ہیں۔ موجودہ ریکارڈ خاموشی سے تبدیل نہیں ہوتے۔
        </p>
      </header>

      <ImportPanel />
    </div>
  );
}
