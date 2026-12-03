"use client";

import { ThemeControl } from "./ThemeControl";
import { TextSizeControl } from "./TextSizeControl";
import { useId } from "react";
import { useLocale } from "@/app/hooks/useLocale";
import { Settings2 } from "lucide-react";

export function LanguageSwitcher({ expanded = false }: { expanded?: boolean }) {
  const { locale, setLocale, t } = useLocale();
  const id = useId();
  const controls = <div lang={locale} className="flex flex-wrap items-start gap-x-6 gap-y-4 text-sm text-work-ink">
    <div className="space-y-2">
      <p id={id} className="text-sm font-medium text-work-muted">{t("language")}</p>
      <div role="group" aria-labelledby={id} className="preference-segments">
        {(["pt-BR", "en"] as const).map(option => <button key={option} type="button"
          lang={option} aria-label={option === "en" ? "EN: English" : "PT: Português"}
          title={option === "en" ? "English" : "Português"}
          aria-pressed={locale === option} onClick={() => setLocale(option)} className="preference-option font-bold">
          <span aria-hidden="true">{option === "en" ? "EN" : "PT"}</span>
        </button>)}
      </div>
    </div>
    <TextSizeControl />
    <ThemeControl />
  </div>;
  if (expanded) return <section aria-labelledby={`${id}-settings`} className="rounded-3xl bg-work-surface shadow-sm p-4 sm:p-6 space-y-4">
    <h2 id={`${id}-settings`} className="text-xl font-bold text-work-ink">{t("settings")}</h2>
    <p className="text-sm text-work-muted">{t("localPreferences")}</p>
    {controls}
  </section>;
  return <details className="max-w-full text-work-ink">
    <summary className="settings-trigger inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-work-soft px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-accent"><Settings2 size={18} aria-hidden="true" />{t("settings")}</summary>
    <div className="mt-3 rounded-3xl bg-work-surface p-4 shadow-sm">{controls}</div>
  </details>;
}
