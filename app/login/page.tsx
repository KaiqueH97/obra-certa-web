"use client";

import { useEffect, useState } from "react";
import { useAuthActions } from "@/app/components/AuthActionsProvider";
import Link from "next/link";
import { useLocale } from "@/app/hooks/useLocale";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import toast from "react-hot-toast";

export default function Home() {
  const { locale, t } = useLocale();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const { login, pending } = useAuthActions();
  const carregando = pending !== null;

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("saida") === "parcial") {
      toast.error(<span lang={locale}>{t("partialLogout")}</span>, {
        id: "logout-parcial", duration: 10000,
      });
    }
  }, [locale, t]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !senha) {
      toast.error(<span lang={locale}>{t("requiredCredentials")}</span>);
      return;
    }

    await login({ email: email.trim(), password: senha });
  };

  return (
    <main lang={locale} className="work-theme text-work-ink flex min-h-screen items-center justify-center bg-work-soft p-4">
      <div className="w-full max-w-md bg-work-surface p-8 rounded-2xl shadow-lg border border-gray-200 animate-fade-in">
        <div className="mb-6 flex justify-end text-work-ink"><LanguageSwitcher /></div>
        <h1 className="text-4xl font-black text-center text-work-accent mb-8">Obra Certa</h1>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="login-email" className="block text-work-ink text-lg font-bold mb-2">{t("email")}</label>
            <input
              id="login-email" type="email" autoComplete="email"
              className="w-full p-4 border border-work-muted rounded-lg text-lg text-work-ink bg-work-surface placeholder-work-muted focus:ring-2 focus:ring-work-accent outline-none disabled:bg-work-soft disabled:text-work-muted transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("emailPlaceholder")}
              required
              disabled={carregando}
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-work-ink text-lg font-bold mb-2">{t("password")}</label>
            <input
              id="login-password" type="password" autoComplete="current-password"
              className="w-full p-4 border border-work-muted rounded-lg text-lg text-work-ink bg-work-surface placeholder-work-muted focus:ring-2 focus:ring-work-accent outline-none disabled:bg-work-soft disabled:text-work-muted transition"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder={t("passwordPlaceholder")}
              required
              disabled={carregando}
            />
          </div>

          <div className="mt-8">
            <button
              type="submit"
              disabled={carregando}
              className="w-full bg-work-accent text-work-surface font-bold p-4 rounded-lg text-xl hover:bg-work-ink transition disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink"
            >
              {carregando ? t("connecting") : t("login")}
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-3 text-center border-t border-gray-100 pt-6">
            <Link href="/recuperar" className="text-work-muted underline underline-offset-4 font-medium hover:text-work-accent transition">
              {t("forgotPassword")}
            </Link>
            <p className="text-work-muted">
              {t("noAccount")}{" "}
              <Link href="/cadastro" className="text-work-accent font-bold underline underline-offset-4">
                {t("signup")}
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}
