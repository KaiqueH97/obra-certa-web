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
    <div className="work-theme text-work-ink flex min-h-dvh md:h-dvh bg-work-canvas md:overflow-hidden font-sans">
      <a href="#conteudo-principal" lang={locale}
        onClick={event => {
          event.preventDefault();
          contentRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-work-surface focus:p-3 focus:font-bold focus:text-work-ink focus:outline-2 focus:outline-offset-2 focus:outline-work-info">
        {t("skipToContent")}
      </a>

      {/* 1. SIDEBAR DESKTOP (Aparece apenas em telas médias para cima: md:flex) */}
      <aside lang={locale} className="hidden md:flex flex-col w-64 shrink-0 overflow-y-auto bg-work-navigation text-work-navigation-ink border-r border-zinc-800 transition-all">
        <div className="p-6 flex items-center gap-3 text-work-navigation-ink font-bold text-xl border-b border-zinc-800">
          <HardHat size={28} />
          <span className="text-work-navigation-ink">Obra Certa</span>
        </div>
        
        <nav lang={locale} aria-label={t("mainNavigation")} className="flex-1 p-4 space-y-2">
          <Link 
            href="/home" aria-current={isActive('/home') ? "page" : undefined}
            className={`touch-target flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/home') ? 'bg-work-accent-soft text-work-accent font-medium' : 'hover:bg-work-soft hover:text-work-ink'}`}
          >
            <LayoutDashboard size={20} /> {t("home")}
          </Link>
          <Link 
            href="/projetos" aria-current={isActive('/projetos') ? "page" : undefined}
            className={`touch-target flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/projetos') ? 'bg-work-accent-soft text-work-accent font-medium' : 'hover:bg-work-soft hover:text-work-ink'}`}
          >
            <FolderKanban size={20} /> {t("projects")}
          </Link>
          <Link 
            href="/calcular" aria-current={isActive('/calcular') ? "page" : undefined}
            className={`touch-target flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/calcular') ? 'bg-work-accent-soft text-work-accent font-medium' : 'hover:bg-work-soft hover:text-work-ink'}`}
          >
            <Calculator size={20} /> {t("calculator")}
          </Link>
          <Link 
            href="/equipe" aria-current={isActive('/equipe') ? "page" : undefined}
            className={`touch-target flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/equipe') ? 'bg-work-accent-soft text-work-accent font-medium' : 'hover:bg-work-soft hover:text-work-ink'}`}
          >
            <Users size={20} /> {t("team")}
          </Link>
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <div className="mb-3"><LanguageSwitcher /></div>
          <Link 
            href="/perfil" aria-current={isActive('/perfil') ? "page" : undefined}
            className={`touch-target flex items-center gap-3 p-3 rounded-lg transition-colors mb-2 ${isActive('/perfil') ? 'bg-work-accent-soft text-work-accent font-medium' : 'hover:bg-work-soft hover:text-work-ink'}`}
          >
            <Settings size={20} /> {t("profile")}
          </Link>
          <button 
            onClick={logout}
            disabled={pending !== null}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-work-negative-soft hover:text-work-negative transition-colors text-left"
          >
            <LogOut size={20} /> {pending === "logout" ? t("loggingOut") : t("logout")}
          </button>
        </div>
      </aside>

      {/* 2. ÁREA PRINCIPAL (Desktop e Mobile) */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col md:h-full relative">
        
        {/* HEADER MOBILE (Aparece apenas em telas pequenas: md:hidden) */}
        <header lang={locale} className="md:hidden flex items-center justify-between flex-wrap gap-3 p-4 bg-work-navigation text-work-navigation-ink shadow-sm z-10 relative">
          <div className="flex items-center gap-2 text-work-navigation-ink font-bold">
            <HardHat size={24} />
            <span className="text-work-navigation-ink">Obra Certa</span>
          </div>
          <LanguageSwitcher />
        </header>

        {/* CONTEÚDO DINÂMICO (As páginas em si) 
            O menu ocupa espaço próprio para não cobrir o conteúdo quando o texto aumenta.
        */}
        <main id="conteudo-principal" ref={contentRef} tabIndex={-1}
          className="flex-1 min-h-0 md:overflow-y-auto p-4 md:p-8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-work-info">
          {children}
        </main>

        {/* 3. BOTTOM NAV MOBILE (Fixo no rodapé apenas em telas pequenas) */}
        <nav lang={locale} aria-label={t("mainNavigation")} className="md:hidden sticky bottom-0 shrink-0 w-full bg-work-surface border-t border-zinc-200 grid grid-cols-3 min-[480px]:grid-cols-5 gap-2 items-stretch p-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
          <Link href="/home" aria-current={isActive('/home') ? "page" : undefined} className={`touch-target flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-work-info ${isActive('/home') ? 'bg-work-accent-soft text-work-accent underline decoration-2 underline-offset-4' : 'text-work-muted hover:text-work-ink'}`}>
            <LayoutDashboard size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("home")}</span>
          </Link>
          <Link href="/projetos" aria-current={isActive('/projetos') ? "page" : undefined} className={`touch-target flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-work-info ${isActive('/projetos') ? 'bg-work-accent-soft text-work-accent underline decoration-2 underline-offset-4' : 'text-work-muted hover:text-work-ink'}`}>
            <FolderKanban size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("projects")}</span>
          </Link>
          <Link href="/calcular" aria-current={isActive('/calcular') ? "page" : undefined} className={`touch-target flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-work-info ${isActive('/calcular') ? 'bg-work-accent-soft text-work-accent underline decoration-2 underline-offset-4' : 'text-work-muted hover:text-work-ink'}`}>
            <Calculator size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("calculate")}</span>
          </Link>
          <Link href="/equipe" aria-current={isActive('/equipe') ? "page" : undefined} className={`touch-target flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-work-info ${isActive('/equipe') ? 'bg-work-accent-soft text-work-accent underline decoration-2 underline-offset-4' : 'text-work-muted hover:text-work-ink'}`}>
            <Users size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("team")}</span>
          </Link>
          <Link href="/perfil" aria-current={isActive('/perfil') ? "page" : undefined} className={`touch-target flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center px-1 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-work-info ${isActive('/perfil') ? 'bg-work-accent-soft text-work-accent underline decoration-2 underline-offset-4' : 'text-work-muted hover:text-work-ink'}`}>
            <Settings size={24} />
            <span className="max-w-full break-words text-xs font-medium mt-1">{t("profile")}</span>
          </Link>
        </nav>

      </div>
    </div>
  );
}
