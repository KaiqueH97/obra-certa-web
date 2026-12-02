"use client";

import { usePrivateLocale } from "@/app/hooks/usePrivateLocale";

import { useState, useCallback, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase"; // Ajustado para o atalho correto da raiz
import { useDataLoad } from "@/app/hooks/useDataLoad";
import { LoadFeedback } from "@/app/components/LoadFeedback";
import { isProjeto, loadProjectPage, lastProjectPage, PROJECT_PAGE_SIZE, type Projeto, type ProjectPage } from "@/lib/project-pagination";
import Link from "next/link";
import { MutationGuard } from "@/app/components/MutationGuard";
import { useConfirmedMutation } from "@/app/hooks/useConfirmedMutation";
import { MutationError } from "@/lib/confirmed-mutation";
import toast from "react-hot-toast";
import { Building2, Calendar, ArrowRight, Edit2, Trash2, Plus, X, Save } from "lucide-react";

export default function Projetos() {
  const { locale, p } = usePrivateLocale();
  const { run, isBusy, requiresReload } = useConfirmedMutation();
  const [pagina, setPagina] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<(ProjectPage & { revision: number }) | null>(null);
  const [novoProjeto, setNovoProjeto] = useState("");
  const listHeading = useRef<HTMLHeadingElement>(null);
  const focusAfterLoad = useRef(false);
  const [projetoEditando, setProjetoEditando] = useState<number | null>(null);
  const [tituloEditado, setTituloEditado] = useState("");
  
  const [projetoConfirmarExclusao, setProjetoConfirmarExclusao] = useState<number | null>(null);
  const botoesEditar = useRef<Record<number, HTMLButtonElement | null>>({});
  const botoesExcluir = useRef<Record<number, HTMLButtonElement | null>>({});
  const restaurarAcao = useRef<{ id: number; tipo: "editar" | "excluir" } | null>(null);
  const cancelarExclusaoButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (projetoConfirmarExclusao !== null) cancelarExclusaoButton.current?.focus();
  }, [projetoConfirmarExclusao]);

  const buscarProjetos = useCallback(async (signal: AbortSignal) => ({
    ...await loadProjectPage(
      (from, to) => supabase.from("projetos").select("id, titulo, user_id, criado_em", { count: "exact" })
        .order("criado_em", { ascending: false }).order("id", { ascending: false }).range(from, to).abortSignal(signal),
      pagina, signal,
    ),
    revision,
  }), [pagina, revision]);
  const aplicarPagina = useCallback((value: ProjectPage & { revision: number }) => {
    setResult(value);
    setPagina(Math.min(value.page, lastProjectPage(value.total)));
  }, []);
  const { loading, ready: loaded, error, retry } = useDataLoad(buscarProjetos, aplicarPagina);
  // Bloqueia dados antigos já no render da troca, antes de o efeito iniciar a leitura.
  const ready = loaded && result?.page === pagina && result.revision === revision;
  const projetos = result?.rows ?? [];
  const total = result?.total ?? 0;
  const carregando = loading || isBusy;
  const ultimaPagina = lastProjectPage(total);
  const temFormularioAberto = projetoEditando !== null || projetoConfirmarExclusao !== null;

  useEffect(() => {
    if (ready && focusAfterLoad.current) {
      listHeading.current?.focus();
      focusAfterLoad.current = false;
    }
    if (ready && !carregando && !requiresReload && !temFormularioAberto && restaurarAcao.current) {
      const { id, tipo } = restaurarAcao.current;
      const button = tipo === "editar" ? botoesEditar.current[id] : botoesExcluir.current[id];
      button?.focus();
      restaurarAcao.current = null;
    }
  }, [ready, carregando, requiresReload, temFormularioAberto]);

  const atualizarLista = (page: number) => {
    focusAfterLoad.current = true;
    setPagina(page);
    setRevision(value => value + 1);
  };

  const criarProjeto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || carregando || temFormularioAberto || requiresReload || !novoProjeto.trim()) return;
    let usuarioId: string | null = null;
    await run({
      key: "projetos",
      loading: "Criando obra...",
      success: "Obra criada com sucesso!",
      request: async signal => {
        const { data: { user }, error } = await supabase.auth.getUser();
        signal.throwIfAborted();
        if (error || !user) throw new MutationError("Não foi possível validar sua sessão. Entre novamente.");
        usuarioId = user.id;
        return supabase.from("projetos").insert([{ titulo: novoProjeto, user_id: user.id }])
          .select("id, titulo, user_id, criado_em").single<Projeto>();
      },
      validate: projeto => isProjeto(projeto) && projeto.user_id === usuarioId,
      onConfirmed: () => {
        setNovoProjeto("");
        atualizarLista(0);
      },
    });
  };

  const iniciarEdicao = (projeto: Projeto) => {
    setProjetoEditando(projeto.id);
    setTituloEditado(projeto.titulo);
    setProjetoConfirmarExclusao(null); 
  };

  const cancelarFormulario = () => {
    if (carregando || requiresReload) return;
    if (projetoEditando !== null) restaurarAcao.current = { id: projetoEditando, tipo: "editar" };
    else if (projetoConfirmarExclusao !== null) restaurarAcao.current = { id: projetoConfirmarExclusao, tipo: "excluir" };
    setProjetoEditando(null);
    setProjetoConfirmarExclusao(null);
  };

  const salvarEdicao = async (id: number) => {
    if (!ready || carregando || requiresReload || projetoEditando !== id) return;
    const original = projetos.find(projeto => projeto.id === id);
    if (!original) return;
    if (!tituloEditado.trim()) return toast.error(<span lang={locale}>{p("O nome da obra não pode ficar vazio.")}</span>);
    await run({
      key: "projetos",
      loading: "Salvando alterações...",
      success: "Nome atualizado!",
      request: () => supabase.from("projetos").update({ titulo: tituloEditado }).eq("id", id)
        .select("id, titulo, user_id, criado_em").single<Projeto>(),
      validate: projeto => isProjeto(projeto) && projeto.id === id && projeto.user_id === original.user_id,
      onConfirmed: (projeto) => {
        setResult(prev => prev && ({ ...prev, rows: prev.rows.map(p => p.id === id ? projeto : p) }));
        restaurarAcao.current = { id, tipo: "editar" };
        setProjetoEditando(null);
      },
    });
  };

  const confirmarExclusaoProjeto = async (id: number) => {
    if (!ready || carregando || requiresReload || projetoConfirmarExclusao !== id) return;
    await run({
      key: "projetos",
      loading: "Excluindo obra...",
      success: "Obra excluída com sucesso!",
      request: () => supabase.from("projetos").delete().eq("id", id)
        .select("id").single<{ id: number }>(),
      validate: projeto => projeto.id === id,
      onConfirmed: () => {
        setProjetoConfirmarExclusao(null);
        atualizarLista(Math.min(pagina, lastProjectPage(Math.max(0, total - 1))));
      },
    });
  };

  // Função auxiliar para formatar a data que vem do banco
  const formatarData = (dataIso: string) => {
    const data = new Date(dataIso);
    return data.toLocaleDateString(locale === "en" ? "en-US" : "pt-BR", { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (!ready) return <section lang={locale}>
    <h1 className="text-2xl font-extrabold text-work-ink">{p("Meus Projetos")}</h1>
    <LoadFeedback error={error} retry={retry} />
  </section>;

  return (
    <MutationGuard blocked={requiresReload}>
    <div lang={locale} className="space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER E FORMULÁRIO DE CRIAÇÃO */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-work-surface p-6 rounded-2xl border border-zinc-100 shadow-sm">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-work-ink tracking-tight">{p("Meus Projetos")}</h1>
          <p className="text-sm md:text-base text-work-muted mt-1">{p("Gerencie e crie novas obras no sistema.")}</p>
        </div>
        
        <form onSubmit={criarProjeto} className="flex flex-wrap w-full md:w-auto gap-3">
          <label htmlFor="nova-obra" className="sr-only">{p("Nome da nova obra")}</label>
          <input
            id="nova-obra"
            type="text"
            className="min-w-0 flex-1 basis-40 md:w-72 p-3 border border-zinc-300 rounded-xl text-work-ink outline-none focus:ring-2 focus:ring-work-accent placeholder-work-muted transition-all disabled:cursor-not-allowed"
            placeholder={p("Ex: Reforma da Cozinha...")}
            value={novoProjeto}
            onChange={(e) => setNovoProjeto(e.target.value)}
            disabled={carregando || temFormularioAberto}
          />
          <button
            type="submit"
            aria-label={p("Criar obra")}
            disabled={carregando || temFormularioAberto || !novoProjeto.trim()}
            className="bg-work-ink text-work-surface px-5 py-3 rounded-xl hover:bg-work-ink transition-colors shadow-sm font-bold disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">{p("Criar")}</span>
          </button>
        </form>
      </div>

      {/* ÁREA DE DADOS RESPONSIVA */}
      <div className="bg-work-surface rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
        <h2 ref={listHeading} tabIndex={-1} className="p-4 font-bold text-work-ink">
          {p("Obras cadastradas — página {page} de {pages}", { page: pagina + 1, pages: ultimaPagina + 1 })}
        </h2>
        
        {/* CABEÇALHO DA TABELA (Exclusivo Desktop) */}
        <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-work-canvas border-b border-zinc-100 text-xs uppercase font-semibold text-work-muted">
          <div className="col-span-7">{p("Detalhes da Obra")}</div>
          <div className="col-span-3">{p("Criação")}</div>
          <div className="col-span-2 text-right">{p("Ações")}</div>
        </div>

        {/* ESTADOS DE CARREGAMENTO E VAZIO */}
        {carregando && projetos.length === 0 ? (
          <div className="p-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        ) : projetos.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-work-soft text-work-muted rounded-full flex items-center justify-center mb-4">
              <Building2 size={32} />
            </div>
            <p className="text-work-muted text-lg">{p("Nenhuma obra cadastrada ainda.")}</p>
            <p className="text-work-muted text-sm mt-1">{p("Use o campo acima para criar seu primeiro projeto.")}</p>
          </div>
        ) : (
          /* LISTA DE PROJETOS VINDOS DO SUPABASE */
          <div className="divide-y divide-zinc-100">
            {projetos.map((projeto) => (
              <div key={projeto.id} className={`flex flex-col md:grid md:grid-cols-12 gap-4 p-4 md:items-center transition-colors ${projetoConfirmarExclusao === projeto.id ? "bg-work-negative-soft" : "hover:bg-work-canvas"}`}>
                
                {/* LÓGICA DE INTERFACE: MODO EDIÇÃO, MODO EXCLUSÃO OU VISUALIZAÇÃO PADRÃO */}
                {projetoEditando === projeto.id ? (
                  /* --- MODO EDIÇÃO --- */
                  <form className="col-span-12 flex flex-col gap-3" aria-label={p("Editar {name}", { name: projeto.titulo })}
                    aria-busy={carregando} onSubmit={event => { event.preventDefault(); void salvarEdicao(projeto.id); }}
                    onKeyDown={event => {
                      if (event.key === "Escape" && !carregando && !requiresReload) {
                        event.preventDefault(); event.stopPropagation(); cancelarFormulario();
                      }
                    }}>
                    <label htmlFor={`titulo-obra-${projeto.id}`} className="text-sm font-bold text-work-ink">{p("Nome da Obra")}</label>
                    <input
                      id={`titulo-obra-${projeto.id}`} type="text"
                      className="flex-1 p-3 border border-orange-300 rounded-xl text-work-ink outline-none focus:ring-2 focus:ring-work-accent bg-work-accent-soft disabled:cursor-not-allowed"
                      aria-label={p("Nome da Obra")}
                      value={tituloEditado}
                      onChange={(e) => setTituloEditado(e.target.value)}
                      disabled={carregando}
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button type="button" onClick={cancelarFormulario} disabled={carregando} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-work-soft text-work-muted font-bold rounded-xl hover:bg-work-soft transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
                        <X size={18} /> {p("Cancelar")}
                      </button>
                      <button type="submit" disabled={carregando} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-work-positive text-work-surface font-bold rounded-xl hover:bg-work-ink transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
                        <Save size={18} /> {p("Salvar")}
                      </button>
                    </div>
                  </form>
                ) : projetoConfirmarExclusao === projeto.id ? (
                  /* --- MODO EXCLUSÃO --- */
                  <div role="group" aria-labelledby={`excluir-obra-${projeto.id}`} aria-describedby={`impacto-obra-${projeto.id}`}
                    aria-busy={carregando}
                    onKeyDown={event => {
                      if (event.key === "Escape" && !carregando && !requiresReload) {
                        event.preventDefault(); event.stopPropagation(); cancelarFormulario();
                      }
                    }} className="col-span-12 space-y-3 rounded-xl border border-red-300 bg-work-negative-soft p-4">
                    <p id={`excluir-obra-${projeto.id}`} className="font-bold text-work-ink">{p("Excluir {name}?", { name: projeto.titulo })}</p>
                    <p id={`impacto-obra-${projeto.id}`} className="text-sm text-work-muted">
                      {p('Todos os dados de "{name}" serão perdidos. Confirmar exclusão?', { name: projeto.titulo })}
                    </p>
                    <div className="flex w-full sm:w-auto gap-2">
                      <button ref={cancelarExclusaoButton} type="button" onClick={cancelarFormulario} disabled={carregando} className="flex-1 sm:flex-none min-h-11 px-4 py-2 bg-work-soft text-work-ink font-bold rounded-xl hover:bg-work-soft transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
                        {p("Cancelar")}
                      </button>
                      <button type="button" onClick={() => confirmarExclusaoProjeto(projeto.id)} disabled={carregando} className="flex-1 sm:flex-none min-h-11 px-4 py-2 bg-work-negative text-work-surface font-bold rounded-xl hover:bg-work-ink transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
                        {p("Sim, Excluir")}
                      </button>
                    </div>
                  </div>
                ) : (
                  /* --- MODO VISUALIZAÇÃO NORMAL --- */
                  <>
                    {/* Coluna 1: Informações Principais */}
                    <div className="md:col-span-7 flex items-start gap-3">
                      <div className="mt-1 p-2 bg-work-accent-soft text-work-accent rounded-lg shrink-0">
                        <Building2 size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-work-ink text-lg md:text-base wrap-break-word line-clamp-2">{projeto.titulo}</h3>
                      </div>
                    </div>

                    {/* Coluna 2: Data de Criação real do BD */}
                    <div className="flex md:col-span-3 items-center gap-2 text-sm text-work-muted">
                      <Calendar size={16} className="text-work-muted" />
                      <span className="md:hidden">{p("Criação")}:</span>
                      <time dateTime={projeto.criado_em}>{formatarData(projeto.criado_em)}</time>
                    </div>

                    {/* Coluna 3: Ações (Abrir, Editar, Excluir) */}
                    <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2 mt-2 md:mt-0 pt-3 md:pt-0 border-t border-zinc-100 md:border-0">
                      
                      {/* Botões visíveis no mobile e desktop */}
                      <div className="flex flex-wrap items-center justify-end gap-2 w-full">
                        <button 
                          disabled={carregando || temFormularioAberto} onClick={() => iniciarEdicao(projeto)}
                          className="min-h-11 min-w-11 p-2 text-work-muted hover:text-work-info rounded-lg hover:bg-work-info-soft transition-colors focus-visible:outline-2 focus-visible:outline-work-info"
                          ref={node => { botoesEditar.current[projeto.id] = node; }} type="button" aria-label={p("Editar {name}", { name: projeto.titulo })} title={p("Editar")}
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          disabled={carregando || temFormularioAberto} onClick={() => setProjetoConfirmarExclusao(projeto.id)}
                          className="min-h-11 min-w-11 p-2 text-work-muted hover:text-work-negative rounded-lg hover:bg-work-negative-soft transition-colors focus-visible:outline-2 focus-visible:outline-work-negative"
                          ref={node => { botoesExcluir.current[projeto.id] = node; }} type="button" aria-label={p("Excluir {name}", { name: projeto.titulo })} title={p("Excluir")}
                        >
                          <Trash2 size={18} />
                        </button>
                        
                        <Link 
                          href={`/projetos/${projeto.id}`}
                          className="touch-target flex flex-1 md:flex-none items-center justify-center gap-1 text-sm font-semibold text-work-accent hover:text-work-accent bg-work-accent-soft hover:bg-work-accent-soft px-3 py-2 rounded-lg transition-colors ml-auto"
                        >
                          {p("Abrir")} <ArrowRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <nav aria-label={p("Paginação das obras")} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-work-surface p-4">
        <p className="text-sm text-work-muted" role="status">
          {total === 0 ? p("0 obras") : p("{from}–{to} de {total} obras", { from: pagina * PROJECT_PAGE_SIZE + 1, to: pagina * PROJECT_PAGE_SIZE + projetos.length, total })}
        </p>
        <div className="flex gap-2">
          <button type="button" disabled={carregando || pagina === 0 || temFormularioAberto}
            onClick={() => { focusAfterLoad.current = true; setPagina(pagina - 1); }}
            className="rounded-lg bg-work-ink px-4 py-3 font-bold text-work-surface disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">{p("Anterior")}</button>
          <button type="button" disabled={carregando || pagina >= ultimaPagina || temFormularioAberto}
            onClick={() => { focusAfterLoad.current = true; setPagina(pagina + 1); }}
            className="rounded-lg bg-work-ink px-4 py-3 font-bold text-work-surface disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">{p("Próxima")}</button>
        </div>
      </nav>
    </div>
    </MutationGuard>
  );
}
