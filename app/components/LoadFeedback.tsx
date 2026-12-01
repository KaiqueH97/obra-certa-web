"use client";

import { usePrivateLocale } from "@/app/hooks/usePrivateLocale";

export function LoadFeedback({ error, retry }: { error: string | null; retry: () => void }) {
  const { locale, p, message } = usePrivateLocale();
  if (!error) return <p lang={locale} role="status" className="p-6 text-center font-medium text-work-muted">{p("Carregando dados...")}</p>;
  return <div lang={locale} role="alert" className="m-4 rounded-xl border border-red-300 bg-work-negative-soft p-4 text-work-negative">
    <p lang={message(error).lang} className="font-semibold">{message(error).text}</p>
    <button type="button" onClick={retry} className="mt-3 rounded-lg bg-work-ink px-4 py-3 font-bold text-work-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
      {p("Tentar novamente")}
    </button>
  </div>;
}
