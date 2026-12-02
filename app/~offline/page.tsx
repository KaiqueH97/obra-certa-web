"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- Recuperação offline usa navegação completa, sem reutilizar o cache do roteador. */

import { useLocale } from "@/app/hooks/useLocale";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  const { locale, t } = useLocale();
  return (
    <main lang={locale} className="work-theme text-work-ink flex min-h-screen flex-col items-center justify-center p-6 bg-work-canvas text-center">
      <div className="bg-work-surface p-8 rounded-2xl shadow-sm border border-zinc-100 flex flex-col items-center max-w-md w-full">
        <div className="w-16 h-16 bg-work-negative-soft text-work-negative rounded-full flex items-center justify-center mb-6">
          <WifiOff size={32} />
        </div>
        <h1 className="text-2xl font-bold text-work-ink mb-2">
          {t("offlineTitle")}
        </h1>
        <p className="text-work-muted mb-8">
          {t("offlineDescription")}
        </p>
        <a
          href="/"
          className="touch-target inline-flex items-center justify-center w-full bg-work-info hover:bg-work-ink text-work-surface font-medium py-3 px-4 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink"
        >
          {t("retryConnection")}
        </a>
        <div className="mt-6"><LanguageSwitcher /></div>
      </div>
    </main>
  );
}
