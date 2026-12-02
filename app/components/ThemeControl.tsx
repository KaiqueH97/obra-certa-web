"use client";

import { useEffect, useId, useSyncExternalStore } from "react";
import { useLocale } from "@/app/hooks/useLocale";
import { DEFAULT_THEME, getTheme, isTheme, setTheme, subscribeTheme } from "@/lib/theme-store";

const serverTheme = () => DEFAULT_THEME;

export function DocumentTheme() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, serverTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return null;
}

export function ThemeControl() {
  const { t } = useLocale();
  const id = useId();
  const theme = useSyncExternalStore(subscribeTheme, getTheme, serverTheme);
  return <div className="flex max-w-full flex-wrap items-center gap-2">
    <label htmlFor={id} className="font-semibold">{t("appearance")}</label>
    <select id={id} value={theme} onChange={event => {
      if (isTheme(event.target.value)) setTheme(event.target.value);
    }} className="max-w-full rounded-lg border border-work-muted bg-work-surface px-3 py-2 text-work-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-accent">
      <option value="light">{t("themeLight")}</option>
      <option value="dark">{t("themeDark")}</option>
    </select>
  </div>;
}
