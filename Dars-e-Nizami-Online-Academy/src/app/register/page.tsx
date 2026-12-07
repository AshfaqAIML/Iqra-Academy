import type { Metadata } from "next";
import { RegisterForm } from "@/components/student/RegisterForm";
import { programmeOptions } from "@/server/queries/student";

export const metadata: Metadata = {
  title: "رجسٹریشن",
  description: "درسِ نظامی آن لائن اکیڈمی میں نیا طالب علم اکاؤنٹ بنائیے۔",
};

export default async function RegisterPage() {
  const programmes = await programmeOptions();
  return (
    <div dir="rtl" lang="ur" className="ornament-band bg-primary-deep py-16">
      <div className="mx-auto max-w-md px-4">
        <RegisterForm programmes={programmes} />
      </div>
    </div>
  );
}
