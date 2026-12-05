import Link from "next/link";
import { ACADEMIC_DISCLAIMER, FOOTER_SECTIONS } from "@/data/site";
import { FooterYear } from "./FooterYear";

export function SiteFooter() {
  return (
    <footer className="site-footer ornament-band mt-16 border-t-4 border-accent/60 bg-primary-deep text-header-ink">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <h2 className="text-lg font-bold">درسِ نظامی آن لائن اکیڈمی</h2>
          <p className="text-sm leading-8 opacity-80">
            مکمل آن لائن دینی تعلیمی ادارہ — اہلِ سنت وجماعت کے مسلک پر، اردو تعلیم کے ساتھ عربی
            متون اور اردو ترجمہ۔
          </p>
          <p className="text-xs leading-6 opacity-60">{ACADEMIC_DISCLAIMER}</p>
        </div>

        {FOOTER_SECTIONS.map((section) => (
          <nav key={section.title} aria-label={section.title}>
            <h3 className="mb-3 text-base font-bold text-accent-strong">{section.title}</h3>
            <ul className="space-y-1.5">
              {section.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="text-sm opacity-80 hover:text-accent-strong hover:opacity-100">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs opacity-70">
          <p>© <FooterYear /> درسِ نظامی آن لائن اکیڈمی — جملہ حقوق محفوظ ہیں</p>
          <p className="font-latin">Dars-e-Nizami Online Academy</p>
        </div>
      </div>
    </footer>
  );
}
