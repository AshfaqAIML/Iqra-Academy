"use client";

import { useTranslations } from "next-intl";
import type { NavItem, FooterSection } from "@/data/site";

/**
 * Typed label lookups for the navigation structure (data/site.ts carries
 * keys + hrefs only — every label comes from the dictionaries, §5).
 */

export function useNavLabel(item: NavItem): string {
  const t = useTranslations("navigation.items");
  const labels: Record<string, string> = {
    home: t("home"),
    about: t("about"),
    curricula: t("curricula"),
    subjects: t("subjects"),
    library: t("library"),
    teachers: t("teachers"),
    resources: t("resources"),
    contact: t("contact"),
  };
  return labels[item.key] ?? item.key;
}

export function useFooterLabels(section: FooterSection): { title: string; link: (key: string) => string } {
  const t = useTranslations("navigation.footer.items");
  const tSection = useTranslations("navigation.footer");
  const titles: Record<FooterSection["titleKey"], string> = {
    education: tSection("education"),
    students: tSection("students"),
    institution: tSection("institution"),
    legal: tSection("legal"),
  };
  const items: Record<string, string> = {
    programmes: t("programmes"),
    subjects: t("subjects"),
    library: t("library"),
    faq: t("faq"),
    search: t("search"),
    studentDashboard: t("studentDashboard"),
    myStudyLibrary: t("myStudyLibrary"),
    myNotes: t("myNotes"),
    myVocabulary: t("myVocabulary"),
    loginRegister: t("loginRegister"),
    about: t("about"),
    teachers: t("teachers"),
    resources: t("resources"),
    contact: t("contact"),
    privacy: t("privacy"),
    terms: t("terms"),
    academicDisclaimer: t("academicDisclaimer"),
  };
  const title = titles[section.titleKey];
  return { title, link: (key: string) => items[key] ?? key };
}
