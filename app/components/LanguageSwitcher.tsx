"use client";

import { ThemeControl } from "./ThemeControl";
import { TextSizeControl } from "./TextSizeControl";
import { useId } from "react";
import { useLocale } from "@/app/hooks/useLocale";
import { isLocale } from "@/lib/i18n";

export function LanguageSwitcher({ expanded = false }: { expanded?: boolean }) {
  const { locale, setLocale, t } = useLocale();
  const id = useId();
  const controls = <div lang={locale} className="flex flex-wrap items-center gap-3 text-sm text-work-ink">
    <label htmlFor={id} className="font-semibold">{t("language")}</label>
    <select id={id} value={locale} onChange={event => {
      if (isLocale(event.target.value)) setLocale(event.target.value);
    }} className="min-h-11 rounded-lg border border-zinc-400 bg-work-surface px-3 py-2 text-work-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-accent">
      <option value="pt-BR" lang="pt-BR">Português</option>
      <option value="en" lang="en">English</option>
    </select>
    <TextSizeControl />
    <ThemeControl />
  </div>;
  if (expanded) return <section aria-labelledby={`${id}-settings`} className="rounded-2xl border border-work-muted bg-work-surface p-4 sm:p-6 space-y-4">
    <h2 id={`${id}-settings`} className="text-xl font-bold text-work-ink">{t("settings")}</h2>
    <p className="text-sm text-work-muted">{t("localPreferences")}</p>
    {controls}
  </section>;
  return <details className="max-w-full rounded-lg border border-work-muted bg-work-surface p-2 text-work-ink">
    <summary className="cursor-pointer content-center font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-accent">{t("settings")}</summary>
    <div className="pt-3">{controls}</div>
  </details>;
}
