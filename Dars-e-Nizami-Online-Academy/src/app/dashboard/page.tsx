import type { Metadata } from "next";
import { DashboardClient } from "@/components/student/DashboardClient";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "طالب علم ڈیش بورڈ",
  description: "مطالعہ جاری رکھیے، پیش رفت دیکھیے اور امتحان کی تیاری کیجیے۔",
};

export default function DashboardPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "میرا مطالعہ" }]} />
      <h1 className="mb-6 text-3xl font-bold text-primary">طالب علم ڈیش بورڈ</h1>
      <DashboardClient />
    </div>
  );
}
