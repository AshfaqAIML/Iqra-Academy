"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_ITEMS } from "@/data/site";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

interface Me {
  displayName: string;
  roles: string[];
}

function LogoMark() {
  return (
    <span
      aria-hidden
      className="grid size-9 place-items-center rounded-md border border-accent/70 bg-primary text-accent-strong text-xl font-bold"
    >
      د
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<Me | null>(null);

  // Session state from the server session cookie (no client-side storage).
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d?.ok && d?.data?.user) setMe(d.data.user);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null);
    router.push("/");
    router.refresh();
  };

  // Close the drawer when the route changes (derived during render — the
  // documented pattern for adjusting state on prop change, no effect needed).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line/40 bg-primary-deep text-header-ink shadow-raised">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="مینو کھولیں"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-md hover:bg-white/10 xl:hidden"
          >
            <span aria-hidden className="text-2xl leading-none">{open ? "✕" : "☰"}</span>
          </button>
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-lg leading-tight">
              درسِ نظامی آن لائن اکیڈمی
              <span className="block text-xs opacity-70 font-latin tracking-wide">
                Dars-e-Nizami Online Academy
              </span>
            </span>
          </Link>
        </div>

        {/* 8-item nav needs the full desktop width — the hamburger serves
            tablet sizes (responsive mobile navigation, Prompt 4 §1). */}
        <nav aria-label="مرکزی مینو" className="hidden items-center gap-1 xl:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-base transition-colors hover:bg-white/10 ${
                isActive(item.href) ? "bg-white/10 text-accent-strong" : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="تلاش"
            title="تلاش"
            className="grid size-10 place-items-center rounded-md text-xl hover:bg-white/10"
          >
            <span aria-hidden>⌕</span>
          </Link>
          <ThemeSwitcher compact />
          {me ? (
            <div className="hidden items-center gap-2 xl:flex">
              <Link
                href="/dashboard"
                className="max-w-32 truncate text-sm hover:text-accent-strong"
                title={me.displayName}
              >
                {me.displayName}
              </Link>
              <Link
                href="/dashboard"
                className="rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10"
              >
                ڈیش بورڈ
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10"
              >
                برآمد
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-md bg-accent px-4 py-1.5 text-base font-bold text-white hover:bg-accent-strong md:block"
            >
              داخل ہوں
            </Link>
          )}
        </div>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-primary-deep xl:hidden">
          <nav aria-label="موبائل مینو" className="mx-auto grid max-w-6xl gap-1 px-4 py-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-2.5 text-base ${
                  isActive(item.href) ? "bg-white/10 text-accent-strong" : "hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/dashboard" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              میرا ڈیش بورڈ
            </Link>
            <Link href="/study" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              میری مطالعہ لائبریری
            </Link>
            <Link href="/notes" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              میرے نوٹس
            </Link>
            <Link href="/vocabulary" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              محفوظ لغت
            </Link>
            <Link href="/admin" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              انتظامی ڈیش بورڈ
            </Link>
            {me ? (
              <button
                type="button"
                onClick={logout}
                className="rounded-md bg-white/10 px-3 py-2.5 text-start text-base"
              >
                برآمد ({me.displayName})
              </button>
            ) : (
              <>
                <Link href="/login" className="rounded-md bg-accent px-3 py-2.5 text-base font-bold text-white">
                  داخل ہوں
                </Link>
                <Link href="/register" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
                  رجسٹریشن
                </Link>
              </>
            )}
            <form action="/search" className="mt-2 flex gap-2">
              <input
                name="q"
                type="search"
                placeholder="تلاش کیجیے…"
                aria-label="تلاش"
                className="min-w-0 flex-1 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-base text-header-ink placeholder:text-header-ink/50 focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-primary px-4 py-2 text-base text-on-primary"
              >
                تلاش
              </button>
            </form>
          </nav>
        </div>
      )}
    </header>
  );
}
