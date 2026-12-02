"use client";

import { formatBRL } from "@/lib/private-i18n";
import { usePrivateLocale } from "@/app/hooks/usePrivateLocale";

import { useState, useCallback, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useDataLoad } from "@/app/hooks/useDataLoad";
import { LoadFeedback } from "@/app/components/LoadFeedback";
import { DeleteConfirmation } from "@/app/components/DeleteConfirmation";
import { loadPage, lastPage, PAGE_SIZE, type PaginatedRows } from "@/lib/pagination";
import Link from "next/link";
import { MutationGuard } from "@/app/components/MutationGuard";
import { useConfirmedMutation } from "@/app/hooks/useConfirmedMutation";
import { MutationError } from "@/lib/confirmed-mutation";
import { LoadError } from "@/lib/load-data";
import { parseMoney } from "@/lib/money";
import toast from "react-hot-toast";
import { Users, HardHat, DollarSign, Plus, Trash2, Edit2, X, Save, ArrowLeft } from "lucide-react";

interface Funcionario {
  id: number;
  nome: string;
  cargo: string | null;
  valor_diaria: number | null;
}

// Valida a projeção consultada; campos opcionais do banco continuam aceitando null.
function isFuncionario(value: unknown): value is Funcionario {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const row = value as Partial<Funcionario>;
  return typeof row.id === "number" && Number.isSafeInteger(row.id) && row.id > 0 &&
    typeof row.nome === "string" &&
    (row.cargo === null || typeof row.cargo === "string") &&
    (row.valor_diaria === null || (typeof row.valor_diaria === "number" && Number.isFinite(row.valor_diaria)));
}

type TeamPage = PaginatedRows<Funcionario> & { revision: number };

export default function EquipePage() {
  const { locale, p, message } = usePrivateLocale();
  const { run, isBusy, requiresReload } = useConfirmedMutation();
  const [pagina, setPagina] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<TeamPage | null>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const focusAfterLoad = useRef(false);
  const [excluindoId, setExcluindoId] = useState<number | null>(null);
  const exclusaoTrigger = useRef<HTMLButtonElement | null>(null);
  const restoreDeleteFocus = useRef(false);
  
  // Estados do formulário de criação
  const [novoNome, setNovoNome] = useState("");
  const [novoCargo, setNovoCargo] = useState("");
  const [novaDiaria, setNovaDiaria] = useState("");
  const salvando = isBusy;

  // Estados de edição
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [editNome, setEditNome] = useState("");
  const [editCargo, setEditCargo] = useState("");
  const [editDiaria, setEditDiaria] = useState("");

  const carregarEquipe = useCallback(async (signal: AbortSignal): Promise<TeamPage> => {
    const data = await loadPage<Funcionario>(
      (from, to) => supabase.from("funcionarios").select("id, nome, cargo, valor_diaria", { count: "exact" })
        .order("criado_em", { ascending: false }).order("id", { ascending: false }).range(from, to).abortSignal(signal),
      pagina, signal,
    );
    if (data.rows.some(row => !isFuncionario(row))) {
      throw new LoadError("A lista veio incompleta ou inconsistente. Tente novamente.");
    }
    return { ...data, revision };
  }, [pagina, revision]);
  const aplicarPagina = useCallback((value: TeamPage) => {
    setResult(value);
    setPagina(Math.min(value.page, lastPage(value.total)));
  }, []);
  const { loading: carregando, ready: loaded, error, retry } = useDataLoad(carregarEquipe, aplicarPagina);
  // Não permite agir sobre a página anterior antes de o efeito iniciar a nova leitura.
  const ready = loaded && result?.page === pagina && result.revision === revision;
  const funcionarios = result?.rows ?? [];
  const total = result?.total ?? 0;
  const ultimaPagina = lastPage(total);
  const temFormularioAberto = editandoId !== null || excluindoId !== null;

  useEffect(() => {
    if (ready && excluindoId === null && restoreDeleteFocus.current) {
      exclusaoTrigger.current?.focus();
      restoreDeleteFocus.current = false;
    }
    if (ready && focusAfterLoad.current) {
      listHeading.current?.focus();
      focusAfterLoad.current = false;
    }
  }, [ready, excluindoId]);

  const atualizarLista = (page: number) => {
    focusAfterLoad.current = true;
    setPagina(page);
    setRevision(value => value + 1);
  };

  const criarFuncionario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || salvando || temFormularioAberto || requiresReload) return;
    if (!novoNome.trim()) return toast.error(<span lang={locale}>{p("O nome é obrigatório.")}</span>);
    const diaria = parseMoney(novaDiaria, { allowEmpty: true });
    if (!diaria.ok) return toast.error(<span lang={message(diaria.error).lang}>{p("Diária")}: {message(diaria.error).text}</span>);
    await run({
      key: "equipe",
      loading: "Cadastrando profissional...",
      success: "Profissional cadastrado!",
      request: async signal => {
        const { data: { user }, error } = await supabase.auth.getUser();
        signal.throwIfAborted();
        if (error || !user) throw new MutationError("Não foi possível validar sua sessão. Entre novamente.");
        return supabase.from("funcionarios").insert([{
          nome: novoNome, cargo: novoCargo || "Profissional da Obra",
          valor_diaria: diaria.value, user_id: user.id,
        }]).select("id, nome, cargo, valor_diaria").single<Funcionario>();
      },
      validate: isFuncionario,
      onConfirmed: () => {
        setNovoNome("");
        setNovoCargo("");
        setNovaDiaria("");
        atualizarLista(0);
      },
    });
  };

  const iniciarEdicao = (func: Funcionario) => {
    setExcluindoId(null);
    setEditandoId(func.id);
    setEditNome(func.nome);
    setEditCargo(func.cargo || "");
    setEditDiaria(func.valor_diaria ? func.valor_diaria.toString().replace(".", ",") : "");
  };

  const salvarEdicao = async (id: number) => {
    if (!ready || salvando || requiresReload || editandoId !== id) return;
    if (!editNome.trim()) return toast.error(<span lang={locale}>{p("O nome não pode ficar vazio.")}</span>);
    const diaria = parseMoney(editDiaria, { allowEmpty: true });
    if (!diaria.ok) return toast.error(<span lang={message(diaria.error).lang}>{p("Diária")}: {message(diaria.error).text}</span>);
    await run({
      key: "equipe",
      loading: "Salvando alterações...",
      success: "Profissional atualizado!",
      request: () => supabase.from("funcionarios").update({
        nome: editNome, cargo: editCargo, valor_diaria: diaria.value,
      }).eq("id", id).select("id, nome, cargo, valor_diaria").single<Funcionario>(),
      validate: funcionario => isFuncionario(funcionario) && funcionario.id === id,
      onConfirmed: (funcionario) => {
        setResult(prev => prev && ({ ...prev, rows: prev.rows.map(item => item.id === id ? funcionario : item) }));
        setEditandoId(null);
      },
    });
  };

  const cancelarExclusao = () => {
    restoreDeleteFocus.current = true;
    setExcluindoId(null);
  };

  const executarExclusao = async (id: number) => {
    if (!ready || salvando || requiresReload || excluindoId !== id) return;
    await run({
      key: "equipe",
      loading: "Removendo profissional...",
      success: "Profissional removido da equipe.",
      request: () => supabase.from("funcionarios").delete().eq("id", id)
        .select("id").single<{ id: number }>(),
      validate: funcionario => funcionario.id === id,
      onConfirmed: () => {
        setExcluindoId(null);
        exclusaoTrigger.current = null;
        atualizarLista(Math.min(pagina, lastPage(Math.max(0, total - 1))));
      },
    });
  };

  if (!ready) return <section lang={locale}>
    <h1 className="text-2xl font-extrabold text-work-ink">{p("Minha Equipe")}</h1>
    <LoadFeedback error={error} retry={retry} />
  </section>;

  return (
    <MutationGuard blocked={requiresReload}>
    <div lang={locale} className="space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER */}
      <div className="bg-work-surface p-6 rounded-2xl border border-zinc-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link aria-label={p("Voltar ao início")} href="/home" className="touch-target inline-flex shrink-0 items-center justify-center p-2 bg-work-soft text-work-muted rounded-xl hover:bg-work-soft hover:text-work-ink transition-colors">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-work-ink tracking-tight">{p("Minha Equipe")}</h1>
            <p className="text-sm md:text-base text-work-muted mt-1 font-medium">{p("Gerencie os profissionais e o valor das diárias.")}</p>
          </div>
        </div>
      </div>

      {/* GRID RESPONSIVO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLUNA ESQUERDA: FORMULÁRIO */}
        <div className="lg:col-span-4">
          <div className="bg-work-surface p-6 rounded-2xl border border-zinc-200 shadow-sm sticky top-6">
            <div className="flex items-center gap-2 mb-6 text-work-accent">
              <Users size={24} />
              <h2 className="text-xl font-extrabold text-work-ink">{p("Novo Profissional")}</h2>
            </div>

            <form onSubmit={criarFuncionario} className="flex flex-col gap-4">
              <div>
                <label htmlFor="novo-nome" className="block text-work-ink text-sm font-bold mb-1">{p("Nome")}</label>
                <input
                  type="text"
                  className="w-full p-3 border border-zinc-300 rounded-xl text-work-ink font-medium placeholder-work-muted focus:ring-2 focus:ring-work-accent outline-none transition-all bg-work-canvas focus:bg-work-surface"
                  id="novo-nome" placeholder={p("Ex: Carlos Silva")}
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  disabled={salvando || temFormularioAberto}
                  required
                />
              </div>

              <div>
                <label htmlFor="novo-cargo" className="block text-work-ink text-sm font-bold mb-1">{p("Cargo / Especialidade")}</label>
                <input
                  type="text"
                  className="w-full p-3 border border-zinc-300 rounded-xl text-work-ink font-medium placeholder-work-muted focus:ring-2 focus:ring-work-accent outline-none transition-all bg-work-canvas focus:bg-work-surface"
                  id="novo-cargo" placeholder={p("Ex: Pedreiro, Pintor...")}
                  value={novoCargo}
                  onChange={(e) => setNovoCargo(e.target.value)}
                  disabled={salvando || temFormularioAberto}
                />
              </div>

              <div>
                <label htmlFor="nova-diaria" className="block text-work-ink text-sm font-bold mb-1">{p("Valor da Diária (R$)")}</label>
                <div className="flex items-center text-work-ink bg-work-canvas border border-zinc-300 rounded-xl px-3 focus-within:ring-2 focus-within:ring-work-accent focus-within:bg-work-surface transition-all">
                  <span className="text-work-muted font-bold mr-2">R$</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    className="w-full py-3 bg-transparent outline-none font-bold placeholder-work-muted"
                    id="nova-diaria" placeholder={p("150,00")}
                    value={novaDiaria}
                    onChange={(e) => setNovaDiaria(e.target.value)}
                    disabled={salvando || temFormularioAberto}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={carregando || salvando || temFormularioAberto || !novoNome.trim()}
                className="w-full flex items-center justify-center gap-2 bg-work-ink text-work-surface font-bold p-4 rounded-xl mt-2 hover:bg-work-ink disabled:cursor-not-allowed transition shadow-md"
              >
                <Plus size={20} />
                {salvando ? p("Aguarde...") : p("Cadastrar na Equipe")}
              </button>
            </form>
          </div>
        </div>

        {/* COLUNA DIREITA: LISTA DE PROFISSIONAIS */}
        <div className="lg:col-span-8">
          <div className="bg-work-surface rounded-2xl border border-zinc-200 shadow-sm overflow-hidden min-h-100">
            <div className="p-4 border-b border-zinc-200 bg-work-soft flex items-center gap-2">
              <HardHat size={20} className="text-work-muted" />
              <h2 ref={listHeading} tabIndex={-1} className="font-extrabold text-work-ink">
                {p("Profissionais cadastrados ({total}) — página {page} de {pages}", { total, page: pagina + 1, pages: ultimaPagina + 1 })}
              </h2>
            </div>

            {carregando ? (
              <div className="p-12 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div></div>
            ) : funcionarios.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center">
                <Users size={48} className="text-work-muted mb-4" />
                <p className="text-work-muted font-bold text-lg">{p("Nenhum profissional na sua equipe.")}</p>
                <p className="text-work-muted mt-1 font-medium">{p("Use o formulário ao lado para começar.")}</p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-200">
                {funcionarios.map((func) => (
                  <div key={func.id} className="p-4 flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-4 hover:bg-work-canvas transition-colors">
                    
                    {editandoId === func.id ? (
                      /* MODO EDIÇÃO */
                      <div className="w-full flex flex-col md:flex-row md:flex-wrap md:items-end gap-3 bg-work-accent-soft p-3 rounded-xl border border-orange-300 animate-in fade-in shadow-sm">
                        <div className="min-w-0 flex-1 md:min-w-40">
                          <label htmlFor={`editar-nome-${func.id}`} className="block text-sm font-bold text-work-ink mb-1">{p("Nome do profissional")}</label>
                          <input id={`editar-nome-${func.id}`} className="min-h-11 w-full min-w-0 p-2 border border-orange-400 rounded-lg outline-none focus:ring-2 focus:ring-work-accent text-work-ink font-medium placeholder-work-muted bg-work-surface" disabled={salvando} aria-label={p("Nome do profissional")} value={editNome} onChange={(e) => setEditNome(e.target.value)} placeholder={p("Nome")} />
                        </div>
                        <div className="min-w-0 flex-1 md:min-w-40">
                          <label htmlFor={`editar-cargo-${func.id}`} className="block text-sm font-bold text-work-ink mb-1">{p("Cargo do profissional")}</label>
                          <input id={`editar-cargo-${func.id}`} className="min-h-11 w-full min-w-0 p-2 border border-orange-400 rounded-lg outline-none focus:ring-2 focus:ring-work-accent text-work-ink font-medium placeholder-work-muted bg-work-surface" disabled={salvando} aria-label={p("Cargo do profissional")} value={editCargo} onChange={(e) => setEditCargo(e.target.value)} placeholder={p("Cargo")} />
                        </div>
                        <div className="min-w-0 w-full md:w-44">
                          <label htmlFor={`editar-diaria-${func.id}`} className="block text-sm font-bold text-work-ink mb-1">{p("Diária do profissional")}</label>
                          <div className="flex items-center bg-work-surface border border-orange-400 rounded-lg px-2 focus-within:ring-2 focus-within:ring-work-accent">
                            <span className="text-work-muted font-bold text-sm">R$</span>
                            <input id={`editar-diaria-${func.id}`} type="text" inputMode="decimal" className="min-h-11 min-w-0 w-full p-2 outline-none text-right font-bold text-work-ink placeholder-work-muted" disabled={salvando} aria-label={p("Diária do profissional")} value={editDiaria} onChange={(e) => setEditDiaria(e.target.value)} placeholder={p("0,00")} />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button aria-label={p("Cancelar edição")} disabled={salvando} onClick={() => setEditandoId(null)} className="flex-1 md:flex-none p-3 bg-work-soft text-work-ink font-bold rounded-lg hover:bg-work-soft transition flex items-center justify-center"><X size={18}/></button>
                          <button aria-label={p("Salvar profissional")} disabled={salvando} onClick={() => salvarEdicao(func.id)} className="flex-1 md:flex-none p-3 bg-work-positive text-work-surface font-bold rounded-lg hover:bg-work-ink transition flex items-center justify-center shadow-sm"><Save size={18}/></button>
                        </div>
                      </div>
                    ) : (
                      /* MODO VISUALIZAÇÃO */
                      <>
                        <div className="flex items-start gap-3">
                          <div className="mt-1 p-2.5 bg-work-soft text-work-muted rounded-lg hidden md:block border border-zinc-300">
                            <HardHat size={20} />
                          </div>
                          <div>
                            <h4 className="font-extrabold text-work-ink text-lg">{func.nome}</h4>
                            <p className="text-sm font-bold text-work-muted">{func.cargo}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-0 border-zinc-200 pt-3 md:pt-0 mt-2 md:mt-0">
                          <div className="flex flex-col md:items-end">
                            <span className="text-xs font-black text-work-muted uppercase tracking-wider">{p("Diária")}</span>
                            <span className="font-black text-work-positive text-lg flex items-center gap-1">
                              <DollarSign size={16} /> 
                              {func.valor_diaria === null ? p("Não informada") : formatBRL(locale, func.valor_diaria)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button aria-label={p("Editar {name}", { name: func.nome })} disabled={salvando || temFormularioAberto} onClick={() => iniciarEdicao(func)} className="p-2.5 text-work-muted hover:text-work-info rounded-lg hover:bg-work-info-soft transition-colors border border-transparent hover:border-blue-200"><Edit2 size={18} /></button>
                            <button type="button" aria-label={p("Excluir {name}", { name: func.nome })} aria-expanded={excluindoId === func.id} disabled={salvando || temFormularioAberto} onClick={event => {
                              exclusaoTrigger.current = event.currentTarget;
                              setEditandoId(null);
                              setExcluindoId(func.id);
                            }} className="min-h-11 min-w-11 p-2.5 text-work-muted hover:text-work-negative rounded-lg hover:bg-work-negative-soft transition-colors border border-transparent hover:border-red-200 focus-visible:outline-2 focus-visible:outline-work-negative"><Trash2 size={18} /></button>
                          </div>
                        </div>
                      </>
                    )}
                    {excluindoId === func.id && <DeleteConfirmation
                      key={func.id}
                      title={p("Excluir {name}?", { name: func.nome })}
                      description={p("Os lançamentos de pagamentos nas obras serão mantidos, mas deixarão de ter vínculo com este profissional.")}
                      pending={salvando}
                      onCancel={cancelarExclusao}
                      onConfirm={() => { void executarExclusao(func.id); }}
                    />}
                  </div>
                ))}
              </div>
            )}
          </div>
          <nav aria-label={p("Paginação da equipe")} className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-work-surface p-4">
            <p className="text-sm text-work-muted" role="status">
              {total === 0 ? p("0 profissionais") : p("{from}–{to} de {total} profissionais", { from: pagina * PAGE_SIZE + 1, to: pagina * PAGE_SIZE + funcionarios.length, total })}
            </p>
            <div className="flex gap-2">
              <button type="button" disabled={salvando || pagina === 0 || temFormularioAberto}
                onClick={() => { focusAfterLoad.current = true; setPagina(pagina - 1); }}
                className="min-h-11 rounded-lg bg-work-ink px-4 py-3 font-bold text-work-surface disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">{p("Anterior")}</button>
              <button type="button" disabled={salvando || pagina >= ultimaPagina || temFormularioAberto}
                onClick={() => { focusAfterLoad.current = true; setPagina(pagina + 1); }}
                className="min-h-11 rounded-lg bg-work-ink px-4 py-3 font-bold text-work-surface disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">{p("Próxima")}</button>
            </div>
          </nav>
        </div>

      </div>
    </div>
    </MutationGuard>
  );
}
