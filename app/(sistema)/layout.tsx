"use client";

import Link from "next/link";
import { useRef } from "react";
import { useLocale } from "@/app/hooks/useLocale";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { usePathname } from "next/navigation";
import { useAuthActions } from "@/app/components/AuthActionsProvider";
import { PrivateSessionBoundary } from "@/app/components/PrivateSessionBoundary";
import { HardHat, LayoutDashboard, Calculator, FolderKanban, Settings, LogOut, Users } from "lucide-react";

export default function SistemaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PrivateSessionBoundary><SistemaShell>{children}</SistemaShell></PrivateSessionBoundary>;
}

function SistemaShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const contentRef = useRef<HTMLElement>(null);
  const { locale, t } = useLocale();

  const { logout, pending } = useAuthActions();

  const isActive = (path: string) => pathname === path || pathname?.startsWith(`${path}/`);

  return (
    <div className="flex h-screen bg-zinc-50 overflow-hidden font-sans">
      <a href="#conteudo-principal" lang={locale}
        onClick={event => {
          event.preventDefault();
          contentRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-white focus:p-3 focus:font-bold focus:text-zinc-900 focus:outline-2 focus:outline-offset-2 focus:outline-blue-700">
        {t("skipToContent")}
      </a>

      {/* 1. SIDEBAR DESKTOP (Aparece apenas em telas médias para cima: md:flex) */}
      <aside lang={locale} className="hidden md:flex flex-col w-64 bg-zinc-900 text-zinc-300 border-r border-zinc-800 transition-all">
        <div className="p-6 flex items-center gap-3 text-orange-500 font-bold text-xl border-b border-zinc-800">
          <HardHat size={28} />
          <span className="text-white">Obra Certa</span>
        </div>
        
        <nav lang={locale} aria-label={t("mainNavigation")} className="flex-1 p-4 space-y-2">
          <Link 
            href="/home" aria-current={isActive('/home') ? "page" : undefined}
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/home') ? 'bg-orange-600/10 text-orange-500 font-medium' : 'hover:bg-zinc-800 hover:text-white'}`}
          >
            <LayoutDashboard size={20} /> {t("home")}
          </Link>
          <Link 
            href="/projetos" aria-current={isActive('/projetos') ? "page" : undefined}
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/projetos') ? 'bg-orange-600/10 text-orange-500 font-medium' : 'hover:bg-zinc-800 hover:text-white'}`}
          >
            <FolderKanban size={20} /> {t("projects")}
          </Link>
          <Link 
            href="/calcular" aria-current={isActive('/calcular') ? "page" : undefined}
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/calcular') ? 'bg-orange-600/10 text-orange-500 font-medium' : 'hover:bg-zinc-800 hover:text-white'}`}
          >
            <Calculator size={20} /> {t("calculator")}
          </Link>
          <Link 
            href="/equipe" aria-current={isActive('/equipe') ? "page" : undefined}
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/equipe') ? 'bg-orange-600/10 text-orange-500 font-medium' : 'hover:bg-zinc-800 hover:text-white'}`}
          >
            <Users size={20} /> {t("team")}
          </Link>
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <div className="mb-3"><LanguageSwitcher /></div>
          <Link 
            href="/perfil" aria-current={isActive('/perfil') ? "page" : undefined}
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors mb-2 ${isActive('/perfil') ? 'bg-orange-600/10 text-orange-500 font-medium' : 'hover:bg-zinc-800 hover:text-white'}`}
          >
            <Settings size={20} /> {t("profile")}
          </Link>
          <button 
            onClick={logout}
            disabled={pending !== null}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-500/10 hover:text-red-400 transition-colors text-left"
          >
            <LogOut size={20} /> {pending === "logout" ? t("loggingOut") : t("logout")}
          </button>
        </div>
      </aside>

      {/* 2. ÁREA PRINCIPAL (Desktop e Mobile) */}
      <div className="flex-1 min-w-0 flex flex-col h-full relative">
        
        {/* HEADER MOBILE (Aparece apenas em telas pequenas: md:hidden) */}
        <header lang={locale} className="md:hidden flex items-center justify-between flex-wrap gap-3 p-4 bg-zinc-900 text-white shadow-sm z-10 relative">
          <div className="flex items-center gap-2 text-orange-500 font-bold">
            <HardHat size={24} />
            <span className="text-white">Obra Certa</span>
          </div>
          <LanguageSwitcher />
        </header>

        {/* CONTEÚDO DINÂMICO (As páginas em si) 
            Nota: pb-24 no mobile para o conteúdo não ficar escondido atrás da Bottom Nav
        */}
        <main id="conteudo-principal" ref={contentRef} tabIndex={-1}
          className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700">
          {children}
        </main>

        {/* 3. BOTTOM NAV MOBILE (Fixo no rodapé apenas em telas pequenas) */}
        <nav lang={locale} aria-label={t("mainNavigation")} className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-zinc-200 flex justify-around items-center p-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
          <Link href="/home" aria-current={isActive('/home') ? "page" : undefined} className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-800 ${isActive('/home') ? 'bg-orange-50 text-orange-800 underline decoration-2 underline-offset-4' : 'text-zinc-700 hover:text-zinc-900'}`}>
            <LayoutDashboard size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("home")}</span>
          </Link>
          <Link href="/projetos" aria-current={isActive('/projetos') ? "page" : undefined} className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-800 ${isActive('/projetos') ? 'bg-orange-50 text-orange-800 underline decoration-2 underline-offset-4' : 'text-zinc-700 hover:text-zinc-900'}`}>
            <FolderKanban size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("projects")}</span>
          </Link>
          <Link href="/calcular" aria-current={isActive('/calcular') ? "page" : undefined} className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-800 ${isActive('/calcular') ? 'bg-orange-50 text-orange-800 underline decoration-2 underline-offset-4' : 'text-zinc-700 hover:text-zinc-900'}`}>
            <Calculator size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("calculate")}</span>
          </Link>
          <Link href="/equipe" aria-current={isActive('/equipe') ? "page" : undefined} className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-800 ${isActive('/equipe') ? 'bg-orange-50 text-orange-800 underline decoration-2 underline-offset-4' : 'text-zinc-700 hover:text-zinc-900'}`}>
            <Users size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("team")}</span>
          </Link>
          <Link href="/perfil" aria-current={isActive('/perfil') ? "page" : undefined} className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-800 ${isActive('/perfil') ? 'bg-orange-50 text-orange-800 underline decoration-2 underline-offset-4' : 'text-zinc-700 hover:text-zinc-900'}`}>
            <Settings size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("profile")}</span>
          </Link>
        </nav>

      </div>
    </div>
  );
}
