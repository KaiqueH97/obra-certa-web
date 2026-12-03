"use client";

import { useEffect, useId, useSyncExternalStore } from "react";
import { Sun, Moon } from "lucide-react";
import { useLocale } from "@/app/hooks/useLocale";
import { DEFAULT_THEME, getTheme, setTheme, subscribeTheme } from "@/lib/theme-store";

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
  return <div className="space-y-2">
    <p id={id} className="text-sm font-medium text-work-muted">{t("appearance")}</p>
    <div role="group" aria-labelledby={id} className="preference-segments">
      {(["light", "dark"] as const).map(option => <button key={option} type="button"
        aria-label={t(option === "light" ? "themeLight" : "themeDark")}
        title={t(option === "light" ? "themeLight" : "themeDark")}
        aria-pressed={theme === option} onClick={() => setTheme(option)} className="preference-option">
        {option === "light" ? <Sun size={22} aria-hidden="true" /> : <Moon size={22} aria-hidden="true" />}
      </button>)}
    </div>
  </div>;
}
