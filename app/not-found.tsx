"use client";

import Link from "next/link";
import { useLocale } from "@/app/hooks/useLocale";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";

export default function NotFound() {
  const { locale, t } = useLocale();
  return <main lang={locale} className="work-theme text-work-ink flex min-h-screen flex-col items-center justify-center gap-6 bg-work-canvas p-6 text-center">
    <p className="text-4xl font-black">404</p>
    <h1 className="text-2xl font-bold">{t("notFoundTitle")}</h1>
    <p>{t("notFoundDescription")}</p>
    <Link href="/" className="touch-target inline-flex items-center justify-center rounded-lg bg-work-ink px-5 py-3 font-bold text-work-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">{t("backHome")}</Link>
    <LanguageSwitcher />
  </main>;
}
