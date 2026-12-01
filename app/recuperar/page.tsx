"use client";

import { useLocale } from "@/app/hooks/useLocale";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { translateAuthMessage } from "@/lib/i18n";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { createPasswordRecovery, type RecoveryState } from "@/lib/password-recovery";
import Link from "next/link";

export default function RecuperarSenha() {
  const { locale, t } = useLocale();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<RecoveryState>({ status: "idle", error: null });
  const [recovery] = useState(() => createPasswordRecovery({
    request: address => supabase.auth.resetPasswordForEmail(address, {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    }),
    onState: setState,
  }));
  const feedback = useRef<HTMLDivElement>(null);
  const carregando = state.status === "sending";

  useEffect(() => {
    recovery.activate();
    return () => recovery.deactivate();
  }, [recovery]);

  useEffect(() => {
    if (state.status === "accepted" || state.status === "uncertain") feedback.current?.focus();
  }, [state.status]);

  const errorMessage = translateAuthMessage(locale, state.error ?? "");

  const handleRecuperar = async (event: React.FormEvent) => {
    event.preventDefault();
    await recovery.submit(email);
  };

  return <main lang={locale} className="work-theme text-work-ink min-h-screen bg-work-soft flex items-center justify-center p-6">
    <div className="w-full max-w-md bg-work-surface p-8 rounded-2xl shadow-lg animate-fade-in">
      <div className="mb-6 flex justify-end text-work-ink"><LanguageSwitcher /></div>
      <h1 className="text-3xl font-bold text-work-ink mb-6 text-center">{t("recoveryTitle")}</h1>

      {state.status === "accepted" ? (
        <div ref={feedback} tabIndex={-1} role="status" className="rounded-xl border border-green-300 bg-work-positive-soft p-6 text-work-positive">
          <h2 className="text-xl font-bold mb-2">{t("checkEmail")}</h2>
          <p>{t("recoveryEmailHelp")}</p>
        </div>
      ) : state.status === "uncertain" ? (
        <div ref={feedback} tabIndex={-1} role="alert" className="rounded-xl border border-orange-300 bg-work-accent-soft p-4 text-work-ink"><span lang={errorMessage.lang}>{errorMessage.text}</span></div>
      ) : (
        <form onSubmit={handleRecuperar} aria-busy={carregando} className="flex flex-col gap-4">
          <p className="text-work-muted text-center">{t("recoveryInstruction")}</p>
          {state.error && <p role="alert" className="rounded-lg bg-work-negative-soft p-3 text-work-negative"><span lang={errorMessage.lang}>{errorMessage.text}</span></p>}
          {carregando && <p role="status" className="text-work-muted">{t("requestingLink")}</p>}
          <label htmlFor="recuperar-email" className="font-bold text-work-ink">{t("email")}</label>
          <input id="recuperar-email" type="email" autoComplete="email" placeholder={t("yourEmail")}
            className="p-4 border border-work-muted rounded-lg text-work-ink bg-work-surface placeholder-work-muted text-base outline-none focus:ring-2 focus:ring-work-accent disabled:bg-work-soft"
            value={email} onChange={event => setEmail(event.target.value)} required disabled={carregando} />
          <button type="submit" disabled={carregando}
            className="bg-work-ink text-work-surface font-bold p-4 rounded-lg hover:bg-work-ink transition disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
            {carregando ? t("requesting") : t("requestLink")}
          </button>
        </form>
      )}

      <div className="mt-6 text-center border-t border-gray-100 pt-6">
        <Link href="/login" className="text-work-accent font-bold underline underline-offset-4 transition">{t("backToLogin")}</Link>
      </div>
    </div>
  </main>;
}
