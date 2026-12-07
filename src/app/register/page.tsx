"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ displayName: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = await res.json();
      if (!res.ok || !body.ok) {
        const issue = body.issues?.[0]?.message;
        setError(issue ? `درست نہیں: ${issue}` : (body.errorUr ?? "رجسٹریشن ناکام رہی"));
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("رابطہ ناکام رہا — دوبارہ کوشش کیجیے");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div dir="rtl" lang="ur" className="ornament-band bg-primary-deep py-16">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-lg bg-surface-raised p-8 shadow-modal">
          <h1 className="text-2xl font-bold text-primary">رجسٹریشن</h1>
          <p className="mt-1 text-sm text-ink-muted">
            نیا اکاؤنٹ بنائیے — طلبہ کو طالب علم کا کردار خود بخود ملتا ہے۔
          </p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-base font-bold">نام</span>
              <input
                type="text"
                required
                value={form.displayName}
                onChange={set("displayName")}
                className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-base font-bold">ای میل</span>
              <input
                type="email"
                required
                dir="ltr"
                value={form.email}
                onChange={set("email")}
                className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-base font-bold">پاس ورڈ</span>
              <input
                type="password"
                required
                dir="ltr"
                value={form.password}
                onChange={set("password")}
                className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
              />
              <span className="block text-xs text-ink-muted">
                کم از کم ۱۰ حروف، ایک بڑا حرف، ایک چھوٹا حرف اور ایک عدد
              </span>
            </label>
            {error && (
              <p role="alert" className="rounded-md bg-danger/10 px-4 py-2 text-base text-danger">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-md bg-primary px-5 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
            >
              {busy ? "…انتظار کیجیے" : "اکاؤنٹ بنائیے"}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-ink-muted">
            پہلے سے اکاؤنٹ ہے؟{" "}
            <Link href="/login" className="font-bold text-accent hover:underline">
              داخل ہوں
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
