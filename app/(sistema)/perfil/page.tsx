"use client";

import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { usePrivateLocale } from "@/app/hooks/usePrivateLocale";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuthActions } from "@/app/components/AuthActionsProvider";
import { useDataLoad } from "@/app/hooks/useDataLoad";
import { LoadFeedback } from "@/app/components/LoadFeedback";
import { createProfileSaver, profileInitials, readProfile, type Profile, type ProfileSaveState } from "@/lib/profile";
import { User, Phone, Mail, LogOut, Shield, Save, X, HardHat, Key } from "lucide-react";

export default function Perfil() {
  const { locale, p, message } = usePrivateLocale();
  const router = useRouter();
  const { logout, pending, getPending } = useAuthActions();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editando, setEditando] = useState(false);
  const [novoNome, setNovoNome] = useState("");
  const [novoTelefone, setNovoTelefone] = useState("");
  const [saveState, setSaveState] = useState<ProfileSaveState>({ status: "idle", message: null });
  const [saver] = useState(() => createProfileSaver({
    getUser: () => supabase.auth.getUser(),
    update: data => supabase.auth.updateUser({ data }),
    isAuthBusy: () => getPending() !== null,
    onState: setSaveState,
    onConfirmed: confirmed => { setProfile(confirmed); setEditando(false); },
  }));
  const feedback = useRef<HTMLDivElement>(null);
  const carregarPerfil = useCallback(async () => readProfile(await supabase.auth.getUser()), []);
  const { ready, error, retry } = useDataLoad(carregarPerfil, setProfile);
  const salvando = saveState.status === "saving";
  const bloqueado = saveState.status === "uncertain" || saveState.status === "blocked";
  const ocupado = salvando || pending !== null;

  useEffect(() => {
    saver.activate();
    return () => saver.deactivate();
  }, [saver]);

  useEffect(() => {
    if (saveState.message) feedback.current?.focus();
  }, [saveState]);

  const iniciarEdicao = () => {
    if (!profile || ocupado || bloqueado) return;
    saver.reset();
    setNovoNome(profile.nome);
    setNovoTelefone(profile.telefone);
    setEditando(true);
  };

  const handleSalvarDados = async (event: React.FormEvent) => {
    event.preventDefault();
    if (profile) await saver.save(profile.id, { nome: novoNome, telefone: novoTelefone });
  };

  if (!ready || !profile) return <section lang={locale}>
    <h1 className="text-2xl font-extrabold text-work-ink">{p("Meu Perfil")}</h1>
    <LanguageSwitcher expanded />
    <LoadFeedback error={error} retry={retry} />
  </section>;

  const { nome, telefone, email } = profile;

  return (
    <div lang={locale} className="space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER PRINCIPAL */}
      <div className="bg-work-surface p-6 rounded-2xl border border-zinc-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-work-ink tracking-tight">{p("Meu Perfil")}</h1>
          <p className="text-sm md:text-base text-work-muted mt-1">{p("Gerencie suas informações e preferências do sistema.")}</p>
        </div>
      </div>

      <LanguageSwitcher expanded />

      {/* GRID DE MÓDULOS (1 coluna no mobile, 3 no desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* COLUNA ESQUERDA: CRACHÁ E AÇÕES RÁPIDAS */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-work-surface rounded-2xl border border-zinc-100 shadow-sm p-6 flex flex-col items-center text-center">
            
            {/* Avatar Dinâmico */}
            <div className="w-24 h-24 bg-work-accent-soft text-work-accent rounded-full flex items-center justify-center text-3xl font-black mb-4 ring-4 ring-white shadow-md">
              {profileInitials(nome)}
            </div>
            
            <h2 className="text-xl font-bold text-work-ink mb-1">{nome || p("Usuário")}</h2>
            <p className="text-sm font-medium text-work-muted flex items-center gap-1">
              <HardHat size={16} /> {p("Profissional da Obra")}
            </p>

            <div className="w-full h-px bg-work-soft my-6"></div>

            <button
              onClick={logout}
              disabled={pending !== null || salvando}
              className="w-full flex items-center justify-center gap-2 bg-work-negative-soft text-work-negative hover:bg-work-negative-soft font-bold p-3 rounded-xl transition-colors"
            >
              <LogOut size={20} /> {pending === "logout" ? p("Saindo...") : p("Sair do Sistema")}
            </button>
          </div>
        </div>

        {/* COLUNA DIREITA: FORMULÁRIOS E CONFIGURAÇÕES */}
        <div className="md:col-span-2 space-y-6">
          
          {/* MÓDULO 1: DADOS PESSOAIS */}
          <div className="bg-work-surface rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
            <div className="p-4 md:p-6 border-b border-zinc-100 bg-work-canvas flex items-center gap-2">
              <User size={20} className="text-work-accent" />
              <h3 className="font-bold text-work-ink text-lg">{p("Dados Pessoais")}</h3>
            </div>
            
            <div className="p-4 md:p-6">
              {saveState.message && <div ref={feedback} tabIndex={-1}
                role={saveState.status === "success" ? "status" : "alert"}
                className="mb-4 rounded-xl border border-zinc-300 bg-work-canvas p-4 text-work-ink">
                <p lang={message(saveState.message).lang}>{message(saveState.message).text}</p>
                {bloqueado && <a href="/perfil" className="mt-3 inline-block font-bold underline">{p("Recarregar perfil")}</a>}
              </div>}
              {!editando || bloqueado ? (
                /* MODO VISUALIZAÇÃO */
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-xs font-bold text-work-muted uppercase tracking-wide">{p("Nome Completo")}</label>
                      <p className="text-work-ink font-medium text-lg mt-1">{nome || p("Usuário")}</p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-work-muted uppercase tracking-wide flex items-center gap-1">
                        <Phone size={14} /> WhatsApp
                      </label>
                      <p className="text-work-ink font-medium text-lg mt-1">
                        {telefone || <span className="text-work-muted italic">{p("Não informado")}</span>}
                      </p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-zinc-100 flex justify-end">
                    <button 
                      onClick={iniciarEdicao}
                      disabled={ocupado || bloqueado}
                      className="bg-work-ink text-work-surface px-6 py-2.5 rounded-xl hover:bg-work-ink transition-colors shadow-sm font-medium"
                    >
                      {p("Editar Dados")}
                    </button>
                  </div>
                </div>
              ) : (
                /* MODO EDIÇÃO */
                <form onSubmit={handleSalvarDados} aria-busy={salvando} className="space-y-4 animate-in fade-in">
                  {salvando && <p role="status" className="text-work-muted">{p("Salvando seus dados...")}</p>}
                  <div>
                    <label htmlFor="perfil-nome" className="block text-work-muted text-sm font-bold mb-2">{p("Nome Completo")}</label>
                    <input
                      id="perfil-nome" type="text" autoComplete="name" required
                      className="w-full p-3 border border-zinc-300 rounded-xl text-work-ink focus:ring-2 focus:ring-work-accent outline-none transition-all disabled:bg-work-soft"
                      value={novoNome}
                      onChange={(e) => setNovoNome(e.target.value)}
                      placeholder={p("Ex: João da Silva")}
                      disabled={ocupado}
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="perfil-telefone" className="block text-work-muted text-sm font-bold mb-2">{p("WhatsApp de Contato")}</label>
                    <input
                      id="perfil-telefone" type="tel" autoComplete="tel"
                      className="w-full p-3 border border-zinc-300 rounded-xl text-work-ink focus:ring-2 focus:ring-work-accent outline-none transition-all disabled:bg-work-soft"
                      value={novoTelefone}
                      onChange={(e) => setNovoTelefone(e.target.value)}
                      placeholder="(11) 90000-0000"
                      disabled={ocupado}
                    />
                    <p className="text-xs text-work-muted mt-2">
                      {p("Este número será usado para formatar suas mensagens de orçamento no WhatsApp.")}
                    </p>
                  </div>

                  <div className="pt-4 flex gap-2 justify-end">
                    <button 
                      type="button"
                      onClick={() => {
                        saver.reset();
                        setEditando(false);
                        setNovoNome(nome);
                        setNovoTelefone(telefone);
                      }}
                      disabled={ocupado}
                      className="px-6 py-2.5 bg-work-soft text-work-muted font-bold rounded-xl hover:bg-work-soft transition disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <X size={18} /> {p("Cancelar")}
                    </button>
                    <button 
                      type="submit"
                      disabled={ocupado}
                      className="px-6 py-2.5 bg-work-positive text-work-surface font-bold rounded-xl hover:bg-work-ink transition disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
                    >
                      <Save size={18} /> {salvando ? p("Salvando...") : p("Salvar")}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* MÓDULO 2: SEGURANÇA */}
          <div className="bg-work-surface rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
            <div className="p-4 md:p-6 border-b border-zinc-100 bg-work-canvas flex items-center gap-2">
              <Shield size={20} className="text-work-accent" />
              <h3 className="font-bold text-work-ink text-lg">{p("Segurança de Acesso")}</h3>
            </div>
            
            <div className="p-4 md:p-6 space-y-6">
              <div>
                <label className="text-xs font-bold text-work-muted uppercase tracking-wide flex items-center gap-1">
                  <Mail size={14} /> {p("E-mail da Conta")}
                </label>
                <div className="mt-2 p-3 bg-work-canvas border border-zinc-200 rounded-xl">
                  <p className="text-work-muted font-medium">{email || p("E-mail não informado")}</p>
                </div>
                <p className="text-xs text-work-muted mt-2">
                  {p("O e-mail não pode ser alterado por aqui. Entre em contato com o suporte se precisar atualizar.")}
                </p>
              </div>

              <div className="pt-4 border-t border-zinc-100 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-work-ink text-sm">{p("Senha de Acesso")}</h4>
                  <p className="text-xs text-work-muted mt-1">{p("Use uma senha forte e exclusiva para sua conta.")}</p>
                </div>
                <button 
                  onClick={() => router.push('/redefinir-senha')}
                  disabled={ocupado}
                  className="flex items-center gap-2 bg-work-accent-soft text-work-accent px-4 py-2 rounded-lg hover:bg-work-accent-soft transition-colors font-medium text-sm"
                >
                  <Key size={16} /> {p("Redefinir")}
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
