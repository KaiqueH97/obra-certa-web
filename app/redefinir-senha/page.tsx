"use client";

import { useLocale } from "@/app/hooks/useLocale";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { translateAuthMessage } from "@/lib/i18n";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { createPasswordReset, type PasswordResetState } from "@/lib/password-reset";

export default function RedefinirSenha() {
  const { locale, t } = useLocale();
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [state, setState] = useState<PasswordResetState>({ status: "checking", email: null, error: null });
  const [reset] = useState(() => createPasswordReset({
    initialize: () => supabase.auth.initialize(),
    hasPendingCallback: () => {
      const { search, hash } = window.location;
      const params = [new window.URLSearchParams(search), new window.URLSearchParams(hash.slice(1))];
      // Após a inicialização, códigos/tokens restantes não foram consumidos pelo SDK.
      return params.some(part => ["code", "access_token", "refresh_token", "error", "error_code", "error_description"].some(key => part.has(key)));
    },
    getUser: () => supabase.auth.getUser(),
    updatePassword: password => supabase.auth.updateUser({ password }),
    clearPasswords: () => { setNovaSenha(""); setConfirmarSenha(""); },
    onState: setState,
  }));
  const feedback = useRef<HTMLDivElement>(null);
  const saving = state.status === "saving";
  const terminal = state.status === "invalid" || state.status === "uncertain" || state.status === "success";

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // Callback síncrono: não aguarda outras operações do Auth dentro da notificação.
      if (event !== "INITIAL_SESSION") reset.sessionChanged(session?.user.id ?? null);
    });
    void reset.activate();
    return () => { reset.deactivate(); subscription.unsubscribe(); };
  }, [reset]);

  useEffect(() => {
    if (terminal) feedback.current?.focus();
  }, [terminal, state.status]);

  const errorMessage = translateAuthMessage(locale, state.error ?? "");

  const handleRedefinir = async (event: React.FormEvent) => {
    event.preventDefault();
    await reset.submit(novaSenha, confirmarSenha);
  };

  return <main lang={locale} className="work-theme text-work-ink min-h-screen bg-work-soft flex items-center justify-center p-6">
    <div className="w-full max-w-md bg-work-surface p-8 rounded-2xl shadow-lg border border-gray-200">
      <div className="mb-6 flex justify-end text-work-ink"><LanguageSwitcher /></div>
      <h1 className="text-3xl font-bold text-work-ink mb-6 text-center">{t("newPassword")}</h1>

      {state.status === "checking" ? <p role="status" className="text-work-muted">{t("checkingAccess")}</p> : terminal ? (
        <div ref={feedback} tabIndex={-1} role={state.status === "success" ? "status" : "alert"}
          className="rounded-xl border border-zinc-300 bg-work-soft p-4 text-work-ink">
          {state.status === "success" ? t("passwordChanged") : <span lang={errorMessage.lang}>{errorMessage.text}</span>}
        </div>
      ) : (
        <form onSubmit={handleRedefinir} aria-busy={saving} className="flex flex-col gap-4">
          <p className="text-work-muted wrap-break-word">{t("setPasswordFor")} <strong>{state.email}</strong>.</p>
          <p id="senha-requisitos" className="text-sm text-work-muted">{t("passwordRequirements")}</p>
          {state.error && <p role="alert" className="rounded-lg bg-work-negative-soft p-3 text-work-negative"><span lang={errorMessage.lang}>{errorMessage.text}</span></p>}
          {saving && <p role="status" className="text-work-muted">{t("savingPassword")}</p>}
          <label htmlFor="nova-senha" className="font-bold text-work-ink">{t("newPassword")}</label>
          <input id="nova-senha" type="password" autoComplete="new-password" minLength={6} aria-describedby="senha-requisitos"
            className="w-full p-4 border border-work-muted rounded-lg text-work-ink bg-work-surface placeholder-work-muted text-base focus:ring-2 focus:ring-work-accent outline-none disabled:bg-work-soft"
            value={novaSenha} onChange={event => setNovaSenha(event.target.value)} required disabled={saving} />
          <label htmlFor="confirmar-senha" className="font-bold text-work-ink">{t("confirmPassword")}</label>
          <input id="confirmar-senha" type="password" autoComplete="new-password" minLength={6}
            className="w-full p-4 border border-work-muted rounded-lg text-work-ink bg-work-surface placeholder-work-muted text-base focus:ring-2 focus:ring-work-accent outline-none disabled:bg-work-soft"
            value={confirmarSenha} onChange={event => setConfirmarSenha(event.target.value)} required disabled={saving} />
          <button type="submit" disabled={saving}
            className="bg-work-accent text-work-surface font-bold p-4 rounded-lg hover:bg-work-ink transition disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
            {saving ? t("saving") : t("updatePassword")}
          </button>
        </form>
      )}

      <div className="mt-6 border-t border-gray-100 pt-6 flex flex-col gap-4 text-center">
        {state.status === "success" && <a href="/home" className="text-work-accent font-bold underline">{t("continueDashboard")}</a>}
        {state.status !== "success" && <Link href="/recuperar" className="text-work-accent font-bold underline">{t("requestNewLink")}</Link>}
        <Link href="/login" className="text-work-muted font-bold underline">{t("backToLoginLower")}</Link>
      </div>
    </div>
  </main>;
}
