"use client";

import { isMaterialForProject, type Material } from "@/lib/materials-page";

import { usePrivateLocale } from "@/app/hooks/usePrivateLocale";
import { formatNumber } from "@/lib/i18n";
import { formatBRL } from "@/lib/private-i18n";

import { useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { ProjectPicker, type ProjectOption } from "@/app/components/ProjectPicker";
import toast from "react-hot-toast";
import { MutationGuard } from "@/app/components/MutationGuard";
import { useConfirmedMutation } from "@/app/hooks/useConfirmedMutation";
import { calculateMaterial, type MaterialEstimate } from "@/lib/material-calculation";
import { Calculator, Plus, X, Building2, Save, Ruler, CheckCircle2, DollarSign } from "lucide-react";

const OPCOES_MATERIAIS: Record<string, { nome: string; tipos: string[] }> = {
  piso: {
    nome: "Piso",
    tipos: ["Porcelanato", "Cerâmica", "Laminado", "Cimentício", "Vinílico", "Emborrachado", "Pedras Naturais", "Epóxi (Porcelanato Líquido)"],
  },
  parede: {
    nome: "Parede",
    tipos: ["Bloco cerâmico", "Drywall", "Bloco de concreto", "Tijolo ecológico", "Tijolinho maciço", "Placa Cimentícia"],
  },
  revestimento: {
    nome: "Revestimento",
    tipos: ["Textura tradicional", "Textura Projetada", "Monocapa", "Massa Corrida", "Cerâmica/Azulejo", "Pastilhas"],
  },
  reboco: {
    nome: "Reboco",
    tipos: ["Tradicional (Cimento e Areia)", "Projetado", "Monocapa", "Gesso", "Argamassa Polimérica"],
  },
  contrapiso: {
    nome: "Contrapiso",
    tipos: ["Cimento", "Argamassa niveladora", "Argamassa Autonivelante", "Concreto Usinado"],
  },
  laje: {
    nome: "Laje",
    tipos: ["Concreto armado", "Lajota cerâmica", "Pré-moldada (treliçada)", "EPS (Isopor)", "Laje Maciça"],
  },
  forro: {
    nome: "Forro",
    tipos: ["Gesso acartonado (Drywall)", "Gesso em placas", "PVC", "Madeira", "Metálico", "Fibra Mineral (Acústico)"],
  },
  telhado: {
    nome: "Telhado",
    tipos: ["Telha Cerâmica (Barro)", "Telha de Fibrocimento", "Telha Metálica", "Shingle", "Telha Ecológica (Tetra Pak)", "Policarbonato"],
  },
  pintura: {
    nome: "Pintura",
    tipos: ["Tinta Acrílica", "Tinta Látex (PVA)", "Tinta Epóxi", "Esmalte Sintético", "Selador/Fundo Preparador"],
  },
  impermeabilizacao: {
    nome: "Impermeabilização",
    tipos: ["Manta Asfáltica", "Manta Líquida", "Argamassa Polimérica", "Emulsão Asfáltica"],
  }
};

export default function Calculadora() {
  const { locale, p, message } = usePrivateLocale();
  const notice = (text: string) => locale === "pt-BR" ? text : <span lang={message(text).lang}>{message(text).text}</span>;
  const displayDecimal = (value: string) => formatNumber(locale, Number(value.replace(",", ".")), 2);
  const { run, isBusy: salvando, requiresReload } = useConfirmedMutation();
  const [superficie, setSuperficie] = useState("");
  const [material, setMaterial] = useState("");
  const [medidas, setMedidas] = useState([{ id: 1, altura: "", largura: "" }]);  
  const [comprimentoPiso, setComprimentoPiso] = useState("");
  const [larguraPiso, setLarguraPiso] = useState("");
  const [precoUnitario, setPrecoUnitario] = useState(""); // NOVO ESTADO: Preço do material
  
  const [resultado, setResultado] = useState<(MaterialEstimate & { materialNome: string }) | null>(null);
  const proximaMedidaId = useRef(2);

  const [projetoSelecionado, setProjetoSelecionado] = useState<ProjectOption | null>(null);

  const adicionarMedida = () => {
    setResultado(null);
    const id = proximaMedidaId.current++;
    setMedidas(prev => [...prev, { id, altura: "", largura: "" }]);
  };

  const atualizarMedida = (id: number, campo: "altura" | "largura", valor: string) => {
    setMedidas(prev => prev.map(m => m.id === id ? { ...m, [campo]: valor } : m));
  };

  const removerMedida = (id: number) => {
    setResultado(null);
    setMedidas(prev => prev.filter(m => m.id !== id));
  };

  const realizarCalculo = (e: React.FormEvent) => {
    e.preventDefault();
    setResultado(null);
    if (!Object.hasOwn(OPCOES_MATERIAIS, superficie) || !OPCOES_MATERIAIS[superficie].tipos.includes(material)) {
      toast.error(notice("Selecione uma superfície e um material válidos."));
      return;
    }
    const calculo = calculateMaterial({ superficie, medidas, comprimentoPiso, larguraPiso, precoUnitario });
    if (!calculo.ok) return toast.error(notice(calculo.error));
    setResultado({ ...calculo.value, materialNome: material });

    toast.success(notice("Cálculo realizado com sucesso!"));
  };

  const salvarNoProjeto = async () => {
    if (!projetoSelecionado || !resultado) return;
    const infoPecas = resultado.totalPecas ? ` (~${resultado.totalPecas} peças)` : "";
    const quantidadeSalva = `${resultado.quantidade} ${resultado.unidade}${infoPecas}`;

    const payload = {
      projeto_id: projetoSelecionado.id, nome: resultado.materialNome,
      quantidade: quantidadeSalva, preco_total: resultado.precoTotalEstimado || 0,
    };
    await run({
      key: "material-calculado",
      loading: "Salvando material na obra...",
      success: "Material e preço salvos no projeto!",
      request: () => supabase.from("materiais_projeto").insert([payload])
        .select("id, nome, quantidade, projeto_id, preco_total").single<Material>(),
      validate: saved => isMaterialForProject(saved, String(payload.projeto_id)) &&
        saved.nome === payload.nome && saved.quantidade === payload.quantidade && saved.preco_total === payload.preco_total,
      onConfirmed: () => {
        setResultado(null);
        setSuperficie("");
        setMaterial("");
        setMedidas([{ id: proximaMedidaId.current++, altura: "", largura: "" }]);
        setComprimentoPiso("");
        setLarguraPiso("");
        setPrecoUnitario("");
      },
    });
  };

  return (
    <MutationGuard blocked={requiresReload}>
    <div lang={locale} className="space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER */}
      <div className="bg-work-surface p-6 rounded-2xl border border-zinc-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-work-accent-soft text-work-accent rounded-xl hidden md:block">
          <Calculator size={32} />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-work-ink tracking-tight">{p("Calculadora Inteligente")}</h1>
          <p className="text-sm md:text-base text-work-muted mt-1">{p("Some áreas, adicione quebras e estime materiais e custos em segundos.")}</p>
        </div>
      </div>

      {/* GRID RESPONSIVO: Formulário à esquerda, Resultados à direita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLUNA ESQUERDA: FORMULÁRIO DE CÁLCULO */}
        <div className="lg:col-span-7 bg-work-surface p-4 md:p-8 rounded-2xl border border-zinc-100 shadow-sm">
          <form onSubmit={realizarCalculo} onChange={() => setResultado(null)} className="flex flex-col gap-6">
            <fieldset disabled={salvando} className="contents">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="superficie" className="block text-work-ink text-sm font-bold mb-2">{p("Superfície")}</label>
                <select 
                  id="superficie"
                  className="w-full p-4 md:p-3 border border-zinc-300 rounded-xl text-work-ink bg-work-surface focus:ring-2 focus:ring-work-accent outline-none transition-all"
                  value={superficie}
                  onChange={(e) => {
                    setSuperficie(e.target.value);
                    setMaterial(""); 
                  }}
                  required
                >
                  <option value="" disabled hidden>{p("Selecione...")}</option>
                  {Object.entries(OPCOES_MATERIAIS).map(([chave, obj]) => (
                    <option key={chave} value={chave}>{message(obj.nome).text}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="material" className="block text-work-ink text-sm font-bold mb-2">{p("Tipo de material")}</label>
                <select
                  id="material"
                  className="w-full p-4 md:p-3 border border-zinc-300 rounded-xl text-work-ink bg-work-surface focus:ring-2 focus:ring-work-accent outline-none disabled:bg-work-soft disabled:text-work-muted transition-all"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  required
                  disabled={!superficie}
                >
                  <option value="" disabled hidden>
                    {superficie ? p("Selecione o material") : p("Escolha a superfície...")}
                  </option>
                  {superficie && OPCOES_MATERIAIS[superficie].tipos.map((tipo) => (
                    <option key={tipo} value={tipo}>{message(tipo).text}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Opcional: Tamanho do Piso */}
            {superficie === "piso" && (
              <div className="bg-work-accent-soft p-4 md:p-5 rounded-xl border border-orange-200 animate-in fade-in">
                <p className="text-work-accent font-bold text-sm mb-3 flex items-center gap-2">
                  <Ruler size={16} /> {p("Dimensões da Peça (Opcional)")}
                </p>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label htmlFor="comprimento-peca" className="block text-work-accent text-xs font-bold mb-1">{p("Comprimento (cm)")}</label>
                    <input
                      id="comprimento-peca"
                      type="text"
                      inputMode="decimal"
                      className="w-full p-3 border border-orange-300 rounded-lg bg-work-surface text-work-ink text-sm focus:ring-2 focus:ring-work-accent outline-none"
                      value={comprimentoPiso}
                      onChange={(e) => setComprimentoPiso(e.target.value)}
                      placeholder={p("Ex: 60")}
                    />
                  </div>
                  <div className="flex-1">
                    <label htmlFor="largura-peca" className="block text-work-accent text-xs font-bold mb-1">{p("Largura (cm)")}</label>
                    <input
                      id="largura-peca"
                      type="text"
                      inputMode="decimal"
                      className="w-full p-3 border border-orange-300 rounded-lg bg-work-surface text-work-ink text-sm focus:ring-2 focus:ring-work-accent outline-none"
                      value={larguraPiso}
                      onChange={(e) => setLarguraPiso(e.target.value)}
                      placeholder={p("Ex: 60")}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* O CADERNINHO DIGITAL (Medições) */}
            <div className="pt-2">
              <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
                <label className="block text-work-ink text-lg font-bold">{p("Caderninho de Medições")}</label>
                <button 
                  type="button" 
                  onClick={adicionarMedida}
                  className="flex items-center gap-1 text-sm bg-work-accent-soft text-work-accent px-4 py-2 rounded-full font-bold hover:bg-work-accent-soft transition-colors"
                >
                  <Plus size={16} /> {p("Nova Área")}
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {medidas.map((medida, index) => (
                  <div key={medida.id} className="flex flex-wrap gap-3 items-end bg-work-canvas p-3 md:p-4 rounded-xl border border-zinc-200 animate-in slide-in-from-left-2">
                    
                    <div className="min-w-0 flex-1 basis-40">
                      <label htmlFor={`altura-${medida.id}`} className="block text-work-muted text-xs font-bold mb-1">{p("Altura {index} (m)", { index: index + 1 })}</label>
                      <input
                        id={`altura-${medida.id}`}
                        type="text"
                        inputMode="decimal"
                        className="w-full p-4 md:p-3 border border-zinc-300 rounded-lg text-base md:text-sm text-work-ink outline-none focus:ring-2 focus:ring-work-accent transition-all"
                        value={medida.altura}
                        onChange={(e) => atualizarMedida(medida.id, "altura", e.target.value)}
                        placeholder={p("Ex: 3")}
                        required
                      />
                    </div>
                    
                    <div className="min-w-0 flex-1 basis-40">
                      <label htmlFor={`largura-${medida.id}`} className="block text-work-muted text-xs font-bold mb-1">{p("Largura {index} (m)", { index: index + 1 })}</label>
                      <input
                        id={`largura-${medida.id}`}
                        type="text"
                        inputMode="decimal"
                        className="w-full p-4 md:p-3 border border-zinc-300 rounded-lg text-base md:text-sm text-work-ink outline-none focus:ring-2 focus:ring-work-accent transition-all"
                        value={medida.largura}
                        onChange={(e) => atualizarMedida(medida.id, "largura", e.target.value)}
                        placeholder={p("Ex: 4")}
                        required
                      />
                    </div>
                    
                    <div className="flex flex-wrap gap-3 shrink-0">
                      <button
                        type="button"
                        aria-label={p("Adicionar área")}
                        onClick={adicionarMedida}
                        className="bg-work-soft text-work-muted h-14 w-12 md:h-11 md:w-11 rounded-lg font-black text-xl hover:bg-work-soft transition-colors flex items-center justify-center"
                      >
                        +
                      </button>
                      
                      {medidas.length > 1 && (
                        <button
                          type="button"
                          aria-label={p("Remover área {index}", { index: index + 1 })}
                          onClick={() => removerMedida(medida.id)}
                          className="bg-work-negative-soft text-work-negative h-14 w-12 md:h-11 md:w-11 rounded-lg font-bold hover:bg-work-negative-soft transition-colors flex items-center justify-center"
                        >
                          <X size={20} />
                        </button>
                      )}
                    </div>                  
                  </div>
                ))}
              </div>
            </div>

            {/* NOVO CAMPO: Valor por m2/Unidade */}
            <div className="bg-work-positive-soft p-4 md:p-5 rounded-xl border border-emerald-200 mt-2">
               <label htmlFor="preco-metro" className="block text-work-positive text-sm font-bold mb-2 items-center gap-1">
                 <DollarSign size={16} /> {p("Preço por m² (Opcional)")}
               </label>
               <div className="flex items-center bg-work-surface border border-emerald-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-work-positive transition-all shadow-sm">
                 <span className="text-work-positive font-bold text-sm">R$</span>
                 <input
                   id="preco-metro"
                   type="text"
                   inputMode="decimal"
                   className="w-full p-3 outline-none text-work-ink bg-transparent text-right font-bold"
                   value={precoUnitario}
                   onChange={(e) => setPrecoUnitario(e.target.value)}
                   placeholder={p("0,00")}
                 />
               </div>
               <p className="text-xs text-work-positive mt-2 font-medium">{p("O preço é multiplicado pela área calculada, incluindo a margem quando aplicável. Ao salvar, ele compõe o custo de materiais da obra.")}</p>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-work-ink text-work-surface font-bold p-5 md:p-4 rounded-xl text-xl md:text-lg hover:bg-work-ink transition-colors mt-2 shadow-sm"
            >
              <Calculator size={24} />
              {p("Calcular Total")}
            </button>
            </fieldset>
          </form>
        </div>

        {/* COLUNA DIREITA: RESULTADOS E INTEGRAÇÃO COM PROJETOS */}
        <div className="lg:col-span-5">
          <div className="sticky top-6">
            {!resultado ? (
              <div className="bg-work-canvas border border-zinc-200 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center h-full min-h-75">
                <Calculator size={48} className="text-work-muted mb-4" />
                <h3 className="text-work-muted font-bold text-lg">{p("Aguardando Medições")}</h3>
                <p className="text-work-muted text-sm mt-2 max-w-xs">{p("Preencha o formulário ao lado e clique em calcular para ver o detalhamento de materiais aqui.")}</p>
              </div>
            ) : (
              <div className="bg-work-surface rounded-2xl border border-emerald-200 shadow-lg overflow-hidden animate-in slide-in-from-bottom-4">
                
                <div className="bg-work-positive-soft p-6 border-b border-emerald-100">
                  <div className="flex items-center gap-2 text-work-positive mb-4">
                    <CheckCircle2 size={24} />
                    <h3 className="font-bold text-xl">{p("Resultado Final")}</h3>
                  </div>
                  
                  <p className="text-work-positive text-sm font-semibold mb-1 uppercase tracking-wide">
                    {message(OPCOES_MATERIAIS[superficie].nome).text} • {message(resultado.materialNome).text}
                  </p>
                  <div className="flex items-baseline gap-2 text-work-positive">
                    <span className="text-5xl font-black tracking-tight">{displayDecimal(resultado.quantidade)}</span>
                    <span className="text-xl font-bold">{message(resultado.unidade).text}</span>
                  </div>
                  
                  <p className="text-sm text-work-positive mt-3 font-medium flex items-center gap-1">
                    <Ruler size={14} /> {p("Área total s/ quebra: {area} m²", { area: displayDecimal(resultado.area) })}
                  </p>
                </div>

                {resultado.totalPecas !== undefined && (
                  <div className="bg-work-positive-soft p-4 border-b border-emerald-100">
                    <p className="text-work-positive font-bold text-sm mb-1">{p("Estimativa de Peças:")}</p>
                    <p className="text-2xl font-black text-work-positive">{p("~ {count} unidades", { count: formatNumber(locale, resultado.totalPecas, 0) })}</p>
                    <p className="text-xs text-work-positive italic mt-1">{p("*Considerando peça de {length}x{width}cm", { length: comprimentoPiso, width: larguraPiso })}</p>
                  </div>
                )}

                {/* VISUAL NO RESULTADO: Exibição do Custo Total */}
                {resultado.precoTotalEstimado > 0 && (
                  <div className="bg-work-positive p-4 border-b border-emerald-700 flex justify-between items-center text-work-surface">
                    <p className="font-bold text-sm text-work-positive-soft uppercase tracking-wider">{p("Custo Estimado:")}</p>
                    <p className="text-2xl font-black">{formatBRL(locale, resultado.precoTotalEstimado)}</p>
                  </div>
                )}

                <div className="p-6 bg-work-surface">
                  <label htmlFor="projeto-calculo" className="block text-sm font-bold mb-3 text-work-ink items-center gap-2">
                    <Building2 size={16} className="text-work-accent"/> {p("Vincular a uma Obra Ativa")}
                  </label>
                  
                  <ProjectPicker id="projeto-calculo" selected={projetoSelecionado}
                    onSelect={setProjetoSelecionado} disabled={salvando} />

                  <button
                    onClick={salvarNoProjeto}
                    disabled={!projetoSelecionado || salvando}
                    className="w-full flex items-center justify-center gap-2 bg-work-accent text-work-surface p-4 md:p-3 rounded-xl md:text-lg font-bold hover:bg-work-ink disabled:cursor-not-allowed disabled:bg-work-soft disabled:text-work-muted transition-colors shadow-sm"
                  >
                    <Save size={20} />
                    {salvando ? p("Salvando...") : p("Salvar Material na Obra")}
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>

      </div>
    </div>
    </MutationGuard>
  );
}
