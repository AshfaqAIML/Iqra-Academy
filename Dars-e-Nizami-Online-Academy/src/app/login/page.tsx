"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body = await res.json();
      if (!res.ok || !body.ok) {
        setError(body.errorUr ?? "داخلہ ناکام رہا");
        return;
      }
      router.push(next);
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
          <h1 className="text-2xl font-bold text-primary">داخل ہوں</h1>
          <p className="mt-1 text-sm text-ink-muted">
            اپنے اکاؤنٹ میں داخل ہو کر مطالعہ جاری رکھیے۔
          </p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-base font-bold">ای میل</span>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-base font-bold">پاس ورڈ</span>
              <input
                type="password"
                required
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
              />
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
              {busy ? "…انتظار کیجیے" : "داخل ہوں"}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-ink-muted">
            اکاؤنٹ نہیں ہے؟{" "}
            <Link href="/register" className="font-bold text-accent hover:underline">
              رجسٹریشن کیجیے
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  // useSearchParams is a request-time value → Suspense boundary (Cache Components)
  return (
    <Suspense
      fallback={
        <div dir="rtl" lang="ur" className="bg-primary-deep py-24 text-center text-base text-header-ink">
          …صفحہ لوڈ ہو رہا ہے
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
