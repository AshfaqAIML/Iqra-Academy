import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db";
import { currentUser } from "@/server/auth/session";
import { programmeOptions } from "@/server/queries/student";
import { ProfileForm } from "@/components/student/ProfileForm";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "میرا پروفائل",
  description: "اپنا اکاؤنٹ، زبان، تھیم اور تعلیمی ترجیحات منتظم کیجیے۔",
};

async function Profile() {
  const user = await currentUser();
  if (!user) redirect("/login");

  const [programmes, row] = await Promise.all([
    programmeOptions(),
    prisma.user.findUnique({
      where: { id: user.id },
      select: {
        email: true,
        profile: { select: { displayName: true, preferredLanguage: true, theme: true, readingMode: true } },
        studentProfile: { select: { defaultProgramId: true, studyPreferencesUr: true } },
      },
    }),
  ]);

  const profile = row?.profile;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="اکاؤنٹ" description="ای میل اور کردار صرف انتظامیہ بدل سکتی ہے" />
        <CardBody className="space-y-2 text-base">
          <p>
            ای میل: <span dir="ltr" className="font-latin">{row?.email ?? user.email}</span>
          </p>
          <p>
            کردار:{" "}
            {user.roles.length > 0
              ? user.roles.join(" · ")
              : "طالب علم"}
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="میری ترجیحات" description="نام، زبان، تھیم اور تعلیمی ترجیحات" />
        <CardBody>
          <ProfileForm
            initial={{
              displayName: profile?.displayName ?? user.displayName,
              preferredLanguage: profile?.preferredLanguage ?? "ur",
              theme: profile?.theme ?? "emerald",
              readingMode: profile?.readingMode ?? "day",
              defaultProgramId: row?.studentProfile?.defaultProgramId ?? null,
              studyPreferencesUr: row?.studentProfile?.studyPreferencesUr ?? null,
            }}
            programmes={programmes}
          />
        </CardBody>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "میرا پروفائل" }]} />
      <h1 className="mb-6 text-3xl font-bold text-primary">میرا پروفائل</h1>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">…لوڈ ہو رہا ہے</p>}>
        <Profile />
      </Suspense>
    </div>
  );
}
