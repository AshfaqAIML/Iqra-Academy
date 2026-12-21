"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { NAV_ITEMS } from "@/data/site";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useNavLabel } from "@/components/layout/navLabels";

interface Me {
  displayName: string;
  roles: string[];
}

function LogoMark() {
  return (
    <span
      aria-hidden
      className="grid size-9 place-items-center rounded-md border border-accent/70 bg-primary text-xl font-bold text-accent-strong font-urdu"
    >
      د
    </span>
  );
}

function NavLink({ item, className, active }: { item: (typeof NAV_ITEMS)[number]; className?: string; active?: boolean }) {
  const label = useNavLabel(item);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={className}
    >
      {label}
    </Link>
  );
}

export function SiteHeader() {
  const locale = useLocale();
  const t = useTranslations("navigation");
  const tMeta = useTranslations("meta");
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
        else if (!cancelled) setMe(null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null);
    router.push("/");
    router.refresh();
  };

  // Close the drawer when the route changes (derived during render — the
  // documented pattern for adjusting state on prop change, no effect needed).
  const pathname = usePathname();
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Brand: the interface-language name first, the other language underneath.
  const brandPrimary = tMeta("title");
  const brandSecondary = tMeta("titleAlt");
  const secondaryFont = locale === "en" ? "font-urdu" : "font-latin";

  const navClass = (active: boolean) =>
    `rounded-md px-3 py-2 text-base transition-colors hover:bg-white/10 ${
      active ? "bg-white/10 text-accent-strong" : ""
    }`;

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line/40 bg-primary-deep text-header-ink shadow-raised">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:h-16 sm:gap-3 sm:px-4 sm:py-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label={t("openMenu")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-md hover:bg-white/10 2xl:hidden"
          >
            <span aria-hidden className="text-2xl leading-none">{open ? "✕" : "☰"}</span>
          </button>
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5">
            <LogoMark />
            <span className="text-base leading-tight sm:text-lg">
              {brandPrimary}
              <span className={`block text-xs opacity-70 tracking-wide ${secondaryFont}`}>{brandSecondary}</span>
            </span>
          </Link>
        </div>

        {/* 8-item nav needs the full 2xl row in EN (labels are long); the
            hamburger serves tablet and laptop widths — responsive navigation
            in BOTH locales (Prompt 4 §1, bilingual §3). */}
        <nav aria-label={t("mainMenu")} className="hidden items-center gap-1 2xl:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} item={item} className={navClass(isActive(item.href))} active={isActive(item.href)} />
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <Link
            href="/search"
            aria-label={t("searchAria")}
            title={t("searchAria")}
            className="grid size-10 place-items-center rounded-md text-xl hover:bg-white/10"
          >
            <span aria-hidden>⌕</span>
          </Link>
          <ThemeSwitcher compact />
          <LanguageSwitcher authenticated={Boolean(me)} />
          {me ? (
            <div className="hidden items-center gap-2 2xl:flex">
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
                {t("account.dashboard")}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10"
              >
                {t("account.logout")}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-md bg-accent px-4 py-1.5 text-base font-bold text-white hover:bg-accent-strong md:block"
            >
              {t("account.login")}
            </Link>
          )}
        </div>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-primary-deep 2xl:hidden">
          <nav aria-label={t("mobileMenu")} className="mx-auto grid max-w-6xl gap-1 px-4 py-4">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                className={`rounded-md px-3 py-2.5 text-base ${
                  isActive(item.href) ? "bg-white/10 text-accent-strong" : "hover:bg-white/10"
                }`}
              />
            ))}
            <Link href="/dashboard" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              {t("mobileExtras.myDashboard")}
            </Link>
            <Link href="/study" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              {t("mobileExtras.myStudyLibrary")}
            </Link>
            <Link href="/notes" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              {t("mobileExtras.myNotes")}
            </Link>
            <Link href="/vocabulary" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              {t("mobileExtras.myVocabulary")}
            </Link>
            <Link href="/admin" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
              {t("mobileExtras.adminDashboard")}
            </Link>
            {me ? (
              <button
                type="button"
                onClick={logout}
                className="rounded-md bg-white/10 px-3 py-2.5 text-start text-base"
              >
                {t("account.logoutAs", { name: me.displayName })}
              </button>
            ) : (
              <>
                <Link href="/login" className="rounded-md bg-accent px-3 py-2.5 text-base font-bold text-white">
                  {t("account.login")}
                </Link>
                <Link href="/register" className="rounded-md px-3 py-2.5 text-base hover:bg-white/10">
                  {t("account.register")}
                </Link>
              </>
            )}
            <form action="/search" className="mt-2 flex gap-2">
              <input
                name="q"
                type="search"
                placeholder={t("mobileSearch")}
                aria-label={t("searchAria")}
                className="min-w-0 flex-1 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-base text-header-ink placeholder:text-header-ink/50 focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-primary px-4 py-2 text-base text-on-primary"
              >
                {t("searchAria")}
              </button>
            </form>
          </nav>
        </div>
      )}
    </header>
  );
}
