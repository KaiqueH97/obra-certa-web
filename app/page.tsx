"use client";

import { useLocale } from "@/app/hooks/useLocale";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";

import { useState } from "react";
import Link from "next/link";
import { HardHat, Ruler, Smartphone, Calculator, ArrowRight, Lock, Wallet, Users } from "lucide-react";
import toast from "react-hot-toast";
import { formatNumber, translateAreaMessage } from "@/lib/i18n";
import { calculateArea } from "@/lib/material-calculation";

export default function LandingPage() {
  const { locale, t } = useLocale();
  // Estados para a calculadora isca
  const [largura, setLargura] = useState("");
  const [altura, setAltura] = useState("");
  
  // Regra de negócio simples: ~25 tijolos baianos (8 furos) por m² (com margem)
  const simulacao = calculateArea([{ largura, altura }]);
  const areaError = !simulacao.ok ? translateAreaMessage(locale, simulacao.error) : null;
  const quantidadeTijolos = simulacao.ok ? Math.ceil(simulacao.value * 25) : null;

  const handleSalvarSimulacao = () => {
    // Gatilho psicológico para conversão de usuários
    toast(<span lang={locale}>{t("saveSimulationNotice")}</span>, {
      icon: '🔒',
      duration: 5000,
    });
  };

  return (
    <main lang={locale} className="work-theme text-work-ink wrap-anywhere flex min-h-screen flex-col bg-work-canvas font-sans">
      {/* Header */}
      <header className="flex w-full items-center justify-between flex-wrap gap-3 p-4 sm:p-6 bg-work-surface shadow-sm border-b border-zinc-200">
        <div className="flex items-center gap-2 text-work-accent">
          <HardHat size={24} className="sm:w-7 sm:h-7" />
          <span className="text-lg sm:text-xl font-extrabold text-work-ink tracking-tight">Obra Certa</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <LanguageSwitcher />
          <Link 
            href="/login" 
            className="touch-target inline-flex items-center justify-center text-sm font-bold underline underline-offset-4 text-work-muted hover:text-work-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink"
          >
            {t("login")}
          </Link>
          <Link 
            href="/cadastro" 
            className="touch-target inline-flex items-center justify-center bg-work-accent hover:bg-work-ink text-work-surface text-sm font-bold py-2 px-3 sm:px-4 rounded-xl transition-colors shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink"
          >
            {t("createAccount")}
          </Link>
        </div>
      </header>

      {/* Hero Section com Calculadora Interativa */}
      <section className="w-full min-w-0 flex flex-col lg:flex-row items-center justify-center p-6 lg:p-20 gap-12 max-w-7xl mx-auto">
        
        {/* Lado Esquerdo: Copywriting Atualizado */}
        <div className="min-w-0 w-full flex-1 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-work-accent-soft text-work-accent text-xs font-black uppercase tracking-wider mb-6 border border-orange-200">
            <span className="relative flex h-2 w-2">
              <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-work-accent-soft opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-work-accent"></span>
            </span>
            {t("eventProject")}
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-work-ink sm:text-6xl mb-6 leading-tight">
            {t("heroIntro")} <span className="text-work-accent">{t("heroHighlight")}</span>.
          </h1>
          <p className="text-lg text-work-muted mb-8 max-w-xl mx-auto lg:mx-0 font-medium">
            {t("heroDescription")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Link href="/cadastro" className="touch-target inline-flex items-center justify-center gap-2 bg-work-ink hover:bg-work-ink text-work-surface text-lg font-bold py-4 px-8 rounded-xl transition-transform motion-safe:hover:scale-105 shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
              {t("freeAccount")} <ArrowRight size={20} />
            </Link>
          </div>
        </div>

        {/* Lado Direito: A "Calculadora Isca" (Ajustes de contraste nos inputs) */}
        <div className="min-w-0 w-full max-w-md bg-work-surface p-4 sm:p-8 rounded-3xl shadow-xl border border-zinc-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-linear-to-r from-orange-400 to-orange-600"></div>
          
          <div className="flex items-center gap-3 mb-6 mt-2">
            <div className="bg-work-accent-soft p-2.5 rounded-xl text-work-accent">
              <Calculator size={24} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-work-ink">{t("quickCalculator")}</h2>
              <p className="text-sm font-medium text-work-muted">{t("tryBrick")}</p>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label htmlFor="simulacao-largura" className="block text-sm font-bold text-work-muted mb-1.5">{t("wallWidth")}</label>
              <input 
                id="simulacao-largura" type="text" inputMode="decimal"
                value={largura}
                onChange={(e) => setLargura(e.target.value)}
                placeholder={t("widthExample")}
                className="w-full p-3 border border-work-muted rounded-xl focus:ring-2 focus:ring-work-accent outline-none transition-all placeholder-work-muted text-base text-work-ink font-bold bg-work-canvas focus:bg-work-surface"
              />
            </div>
            <div>
              <label htmlFor="simulacao-altura" className="block text-sm font-bold text-work-muted mb-1.5">{t("wallHeight")}</label>
              <input 
                id="simulacao-altura" type="text" inputMode="decimal"
                value={altura}
                onChange={(e) => setAltura(e.target.value)}
                placeholder={t("heightExample")}
                className="w-full p-3 border border-work-muted rounded-xl focus:ring-2 focus:ring-work-accent outline-none transition-all placeholder-work-muted text-base text-work-ink font-bold bg-work-canvas focus:bg-work-surface"
              />
            </div>
          </div>

          <div className="bg-work-soft p-5 rounded-xl border border-zinc-200 mb-6">
            <div className="flex flex-wrap gap-2 justify-between items-center mb-2">
              <span className="text-sm font-bold text-work-muted">{t("totalArea")}</span>
              <span className="font-extrabold text-work-ink">{simulacao.ok ? formatNumber(locale, simulacao.value, 2) : "—"} m²</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between items-center text-lg">
              <span className="font-extrabold text-work-ink">{t("requiredBricks")}</span>
              <span className="font-black text-work-accent">{quantidadeTijolos === null ? "—" : formatNumber(locale, quantidadeTijolos, 0)} {t("unitsShort")}</span>
            </div>
          </div>

          {areaError && largura.trim() && altura.trim() && <p lang={areaError.lang} role="status" className="mb-4 text-sm font-medium text-work-negative">{areaError.text}</p>}

          <button 
            onClick={handleSalvarSimulacao}
            className="w-full flex items-center justify-center gap-2 bg-work-accent-soft hover:bg-work-accent-soft text-work-accent font-bold py-4 rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink"
          >
            <Lock size={18} /> {t("saveProject")}
          </button>
        </div>
      </section>

      {/* Seção de Features - Agora com as Novas Funcionalidades */}
      <section className="bg-work-surface py-24 px-6 border-t border-zinc-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-work-ink mb-4 tracking-tight">{t("featuresTitle")}</h2>
            <p className="text-lg text-work-muted font-medium max-w-2xl mx-auto">{t("featuresDescription")}</p>
          </div>
          
          {/* Novo Grid com 4 colunas em telas grandes */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            
            {/* Feature 1 */}
            <div className="bg-work-canvas p-8 rounded-2xl border border-zinc-200 hover:border-orange-300 hover:shadow-md transition-all">
              <div className="w-14 h-14 bg-work-accent-soft text-work-accent rounded-xl flex items-center justify-center mb-6 border border-orange-200">
                <Ruler size={28} />
              </div>
              <h3 className="text-xl font-extrabold text-work-ink mb-3">{t("accurateEstimates")}</h3>
              <p className="text-work-muted font-medium leading-relaxed text-sm">{t("estimatesDescription")}</p>
            </div>

            {/* Feature 2 (NOVA) */}
            <div className="bg-work-canvas p-8 rounded-2xl border border-zinc-200 hover:border-emerald-300 hover:shadow-md transition-all">
              <div className="w-14 h-14 bg-work-positive-soft text-work-positive rounded-xl flex items-center justify-center mb-6 border border-emerald-200">
                <Wallet size={28} />
              </div>
              <h3 className="text-xl font-extrabold text-work-ink mb-3">{t("cashFlow")}</h3>
              <p className="text-work-muted font-medium leading-relaxed text-sm">{t("cashFlowDescription")}</p>
            </div>

            {/* Feature 3 (NOVA) */}
            <div className="bg-work-canvas p-8 rounded-2xl border border-zinc-200 hover:border-blue-300 hover:shadow-md transition-all">
              <div className="w-14 h-14 bg-work-info-soft text-work-info rounded-xl flex items-center justify-center mb-6 border border-blue-200">
                <Users size={28} />
              </div>
              <h3 className="text-xl font-extrabold text-work-ink mb-3">{t("teamManagement")}</h3>
              <p className="text-work-muted font-medium leading-relaxed text-sm">{t("teamDescription")}</p>
            </div>
            
            {/* Feature 4 */}
            <div className="bg-work-canvas p-8 rounded-2xl border border-zinc-200 hover:border-green-300 hover:shadow-md transition-all">
              <div className="w-14 h-14 bg-work-positive-soft text-work-positive rounded-xl flex items-center justify-center mb-6 border border-green-200">
                <Smartphone size={28} />
              </div>
              <h3 className="text-xl font-extrabold text-work-ink mb-3">{t("whatsapp")}</h3>
              <p className="text-work-muted font-medium leading-relaxed text-sm">{t("whatsappDescription")}</p>
            </div>

          </div>
        </div>
      </section>
    </main>
  );
}
