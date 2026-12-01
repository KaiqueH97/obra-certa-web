"use client";

import { usePrivateLocale } from "@/app/hooks/usePrivateLocale";

import { useEffect, useRef, type ReactNode } from "react";
import { UNCONFIRMED_MESSAGE } from "@/lib/confirmed-mutation";

export function MutationGuard({ blocked, children }: { blocked: boolean; children: ReactNode }) {
  const { locale, p, message } = usePrivateLocale();
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => { if (blocked) feedback.current?.focus(); }, [blocked]);

  return <>
    {blocked && <div lang={locale} ref={feedback} tabIndex={-1} role="alert"
      className="mb-6 rounded-xl border border-orange-300 bg-work-accent-soft p-4 text-work-ink">
      <p className="font-semibold">{message(UNCONFIRMED_MESSAGE).text}</p>
      <p className="mt-2">{p("A edição está bloqueada nesta tela. Ao recarregar, alterações ainda não salvas nos formulários serão descartadas.")}</p>
      <button type="button" onClick={() => window.location.reload()}
        className="mt-3 rounded-lg bg-work-ink px-4 py-3 font-bold text-work-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
        {p("Recarregar dados")}
      </button>
    </div>}
    <fieldset disabled={blocked} className="contents">{children}</fieldset>
  </>;
}
