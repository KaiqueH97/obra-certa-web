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
import { calculateMaterial, isConfigurableMortar, type MortarMode, isEpoxyFloor, type EpoxyInput, isMineralFloor, type MineralFloorInput, isFlexibleFloor, type FlexibleFloorInput, isWallBoardMaterial, type WallBoardInput, isAppliedCoating, type CoatingInput, isCeramicMaterial, isLaminateMaterial, isMosaicMaterial, isBaggedMortar, isMasonryMaterial, type SlabInput, type CeilingInput, type RoofInput, type WaterproofingInput, type MaterialEstimate } from "@/lib/material-calculation";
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
  const displayDecimal = (value: string, decimals = 2) => formatNumber(locale, Number(value.replace(",", ".")), decimals);
  const { run, isBusy: salvando, requiresReload } = useConfirmedMutation();
  const [superficie, setSuperficie] = useState("");
  const [material, setMaterial] = useState("");
  const [medidas, setMedidas] = useState([{ id: 1, altura: "", largura: "" }]);  
  const [comprimentoPiso, setComprimentoPiso] = useState("");
  const [larguraPiso, setLarguraPiso] = useState("");
  const [margemPerda, setMargemPerda] = useState("10");
  const [coberturaCaixa, setCoberturaCaixa] = useState("");
  const [unidadePreco, setUnidadePreco] = useState<"m2" | "caixa">("m2");
  const [precoUnitario, setPrecoUnitario] = useState("");
  const [rendimentoEmbalagem, setRendimentoEmbalagem] = useState("");
  const [litrosEmbalagem, setLitrosEmbalagem] = useState("");
  const [tipoRendimento, setTipoRendimento] = useState<"acabado" | "demao">("acabado");
  const [demaos, setDemaos] = useState("");
  const [espessuraCm, setEspessuraCm] = useState("");
  const [perdaCamada, setPerdaCamada] = useState("0");
  const [consumoCamada, setConsumoCamada] = useState("");
  const [pesoSaco, setPesoSaco] = useState("");
  const [alturaBloco, setAlturaBloco] = useState("");
  const [comprimentoBloco, setComprimentoBloco] = useState("");
  const [juntaMm, setJuntaMm] = useState("");
  const [perdaAlvenaria, setPerdaAlvenaria] = useState("0");
  const [impermeabilizacao, setImpermeabilizacao] = useState<WaterproofingInput>({
    coberturaRolo: "", consumo: "", unidade: "kg", conteudo: "", perda: "0",
  });
  const [telhado, setTelhado] = useState<RoofInput>({
    medicao: "", inclinacao: "", tipoRendimento: "cobertura", rendimento: "", unidadeCompra: "peca", perda: "0",
  });
  const [forro, setForro] = useState<CeilingInput>({ unidadeCompra: "peca", cobertura: "", perda: "0" });
  const [laje, setLaje] = useState<SlabInput>({ espessura: "", consumo: "", unidadeConsumo: "m3", perda: "0" });
  const [revestimento, setRevestimento] = useState<CoatingInput>({ tipo: "consumo_total", valor: "", pesoEmbalagem: "", espessura: "", perda: "0" });
  const [chapasParede, setChapasParede] = useState<WallBoardInput>({ faces: "", camadas: "", cobertura: "", perda: "0" });
  const [pisoFlexivel, setPisoFlexivel] = useState<FlexibleFloorInput>({ formato: "", cobertura: "", perda: "0", largura: "", larguraUtil: "", sobraCm: "" });
  const [pisoMineral, setPisoMineral] = useState<MineralFloorInput>({ formato: "", cobertura: "", espessura: "", perda: "0" });
  const [epoxi, setEpoxi] = useState<EpoxyInput>({ tipo: "", consumo: "", espessura: "", pesoKit: "", perda: "0" });
  const epoxyFloor = isEpoxyFloor(superficie, material);
  const mineralFloor = isMineralFloor(superficie, material);
  const mineralVolume = mineralFloor && pisoMineral.formato === "moldado";
  const mineralUnits = mineralFloor && ["peca", "embalagem"].includes(pisoMineral.formato);
  const flexibleFloor = isFlexibleFloor(superficie, material);
  const wallBoard = isWallBoardMaterial(superficie, material);
  const [modoArgamassa, setModoArgamassa] = useState<MortarMode>("");
  const configurableMortar = isConfigurableMortar(superficie, material);
  const coating = isAppliedCoating(superficie, material) || (configurableMortar && modoArgamassa === "produto");
  const slab = superficie === "laje";
  const solidSlab = slab && material === "Laje Maciça";
  const ceiling = superficie === "forro";
  const roof = superficie === "telhado";
  const waterproof = superficie === "impermeabilizacao";
  const roll = waterproof && material === "Manta Asfáltica";
  const masonry = isMasonryMaterial(superficie, material);
  const layer = (superficie === "contrapiso" || superficie === "reboco") && (!configurableMortar || modoArgamassa === "volume");
  const bagged = isBaggedMortar(superficie, material);
  const painting = superficie === "pintura";
  const [coberturaPlaca, setCoberturaPlaca] = useState("");
  const mosaic = isMosaicMaterial(superficie, material);
  const ceramic = isCeramicMaterial(superficie, material);
  const laminate = isLaminateMaterial(superficie, material);
  const boxed = ceramic || mosaic || laminate;
  const resetPurchase = () => {
    setModoArgamassa("");
    setEpoxi({ tipo: "", consumo: "", espessura: "", pesoKit: "", perda: "0" });
    setPisoMineral({ formato: "", cobertura: "", espessura: "", perda: "0" });
    setPisoFlexivel({ formato: "", cobertura: "", perda: "0", largura: "", larguraUtil: "", sobraCm: "" });
    setChapasParede({ faces: "", camadas: "", cobertura: "", perda: "0" });
    setCoberturaPlaca("");
    setRevestimento({ tipo: "consumo_total", valor: "", pesoEmbalagem: "", espessura: "", perda: "0" });
    setLaje({ espessura: "", consumo: "", unidadeConsumo: "m3", perda: "0" });
    setForro({ unidadeCompra: "peca", cobertura: "", perda: "0" });
    setTelhado({ medicao: "", inclinacao: "", tipoRendimento: "cobertura", rendimento: "", unidadeCompra: "peca", perda: "0" });
    setImpermeabilizacao({ coberturaRolo: "", consumo: "", unidade: "kg", conteudo: "", perda: "0" });
    setAlturaBloco(""); setComprimentoBloco(""); setJuntaMm(""); setPerdaAlvenaria("0");
    setEspessuraCm(""); setPerdaCamada("0"); setConsumoCamada(""); setPesoSaco("");
    setRendimentoEmbalagem(""); setLitrosEmbalagem(""); setTipoRendimento("acabado"); setDemaos("");
    setComprimentoPiso(""); setLarguraPiso(""); setMargemPerda("10");
    setCoberturaCaixa(""); setUnidadePreco("m2"); setPrecoUnitario("");
  };
  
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
    const calculo = calculateMaterial({ superficie, material, medidas, comprimentoPiso, larguraPiso, precoUnitario, margemPerda, coberturaCaixa, coberturaPlaca, unidadePreco, rendimentoEmbalagem, litrosEmbalagem, tipoRendimento, demaos, espessuraCm, perdaCamada, consumoCamada, pesoSaco, alturaBloco, comprimentoBloco, juntaMm, perdaAlvenaria, impermeabilizacao, telhado, forro, laje, revestimento, chapasParede, pisoFlexivel, pisoMineral, epoxi, modoArgamassa });
    if (!calculo.ok) return toast.error(notice(calculo.error));
    setResultado({ ...calculo.value, materialNome: calculo.value.revestimento?.nome ?? calculo.value.nomeCamada ?? calculo.value.epoxi?.nome ?? calculo.value.pisoMineral?.nome ?? calculo.value.chapasParede?.nome ?? calculo.value.laje?.nome ?? material });

    toast.success(notice("Cálculo realizado com sucesso!"));
  };

  const salvarNoProjeto = async () => {
    if (!projetoSelecionado || !resultado) return;
    const infoPecas = resultado.totalPecas ? ` (~${resultado.totalPecas} peças)` : "";
    const infoCaixas = resultado.totalCaixas === undefined ? "" : ` (${resultado.totalCaixas} caixas; compra: ${resultado.areaCompra} m²)`;
    const infoTinta = resultado.totalEmbalagens === undefined ? "" : ` (${resultado.totalEmbalagens} embalagens de ${litrosEmbalagem.replace(".", ",")} L; compra: ${resultado.litrosCompra} L; área: ${resultado.area} m²; rendimento: ${rendimentoEmbalagem.replace(".", ",")} m²/embalagem ${tipoRendimento === "acabado" ? "acabado" : `por demão; ${demaos} demãos`})`;
    const infoCamada = resultado.volumeCamada === undefined ? "" : ` (área: ${resultado.area} m²; espessura: ${espessuraCm.replace(".", ",")} cm; perda: ${perdaCamada.replace(".", ",") }%; volume com perda: ${resultado.volumeCamada} m³${resultado.totalSacos === undefined ? "" : `; ${resultado.totalSacos} sacos de ${pesoSaco.replace(".", ",")} kg; compra: ${resultado.pesoCompra} kg; consumo: ${consumoCamada.replace(".", ",")} kg/m²/cm`})`;
    const infoAlvenaria = !masonry ? "" : ` (área: ${resultado.area} m²; face: ${comprimentoBloco.replace(".", ",")} × ${alturaBloco.replace(".", ",")} cm; junta horizontal e vertical: ${juntaMm.replace(".", ",")} mm; perda: ${perdaAlvenaria.replace(".", ",") }%)`;
    const infoImpermeabilizacao = resultado.impermeabilizacao ? ` (${resultado.impermeabilizacao.detalhes})` : "";
    const infoTelhado = resultado.telhado ? ` (${resultado.telhado.detalhes})` : "";
    const infoForro = resultado.forro ? ` (${resultado.forro.detalhes})` : "";
    const infoRevestimento = resultado.revestimento ? ` (${resultado.revestimento.detalhes})` : "";
    const infoEpoxi = resultado.epoxi ? ` (${resultado.epoxi.detalhes})` : "";
    const infoPisoMineral = resultado.pisoMineral ? ` (${resultado.pisoMineral.detalhes})` : "";
    const infoPisoFlexivel = resultado.pisoFlexivel ? ` (${resultado.pisoFlexivel.detalhes})` : "";
    const infoChapasParede = resultado.chapasParede ? ` (${resultado.chapasParede.detalhes})` : "";
    const infoLaminado = resultado.laminado ? ` (${resultado.laminado.detalhes})` : "";
    const infoPastilhas = resultado.pastilhas ? ` (${resultado.pastilhas.detalhes})` : "";
    const infoLaje = resultado.laje ? ` (${resultado.laje.detalhes})` : "";
    const quantidadeSalva = `${resultado.quantidade} ${resultado.unidade}${infoPecas}${infoCaixas}${infoTinta}${infoCamada}${infoAlvenaria}${infoImpermeabilizacao}${infoTelhado}${infoForro}${infoLaje}${infoRevestimento}${infoPastilhas}${infoLaminado}${infoChapasParede}${infoPisoFlexivel}${infoPisoMineral}${infoEpoxi}`;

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
        resetPurchase();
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
                    resetPurchase();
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
                  onChange={(e) => { setMaterial(e.target.value); resetPurchase(); }}
                  required
                  disabled={!superficie}
                >
                  <option value="" disabled hidden>
                    {superficie ? p("Selecione o material") : p("Escolha a superfície...")}
                  </option>
                  {superficie && OPCOES_MATERIAIS[superficie].tipos.map((tipo) => (
                    <option key={tipo} value={tipo}>{message(superficie === "contrapiso" && tipo === "Cimento" ? "Mistura para contrapiso" : tipo).text}</option>
                  ))}
                </select>
              </div>
            </div>

            {epoxyFloor && (
              <div className="space-y-3 rounded-xl border border-zinc-300 bg-work-surface p-4">
                <p className="font-bold text-work-ink">{p("Compra de resina e endurecedor para piso epóxi")}</p>
                <label htmlFor="tipo-epoxi" className="block font-bold text-work-ink">{p("Consumo indicado na ficha técnica")}</label>
                <select id="tipo-epoxi" value={epoxi.tipo}
                  onChange={e => setEpoxi(prev => ({ ...prev, tipo: e.target.value as EpoxyInput["tipo"], consumo: "", espessura: "" }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="">{p("Selecione...")}</option>
                  <option value="total">{p("Consumo total (kg/m²)")}</option>
                  <option value="espessura">{p("Consumo por milímetro (kg/m²/mm)")}</option>
                </select>
                {epoxi.tipo && <>
                  <label htmlFor="consumo-epoxi" className="block font-bold text-work-ink">{p(epoxi.tipo === "espessura" ? "Consumo por milímetro (kg/m²/mm)" : "Consumo total (kg/m²)")}</label>
                  <input id="consumo-epoxi" type="text" inputMode="decimal" value={epoxi.consumo}
                    onChange={e => setEpoxi(prev => ({ ...prev, consumo: e.target.value }))}
                    aria-describedby="ajuda-epoxi" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                </>}
                {epoxi.tipo === "espessura" && <>
                  <label htmlFor="espessura-epoxi" className="block font-bold text-work-ink">{p("Espessura total da camada epóxi (mm)")}</label>
                  <input id="espessura-epoxi" type="text" inputMode="decimal" value={epoxi.espessura}
                    onChange={e => setEpoxi(prev => ({ ...prev, espessura: e.target.value }))}
                    aria-describedby="ajuda-epoxi" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                </>}
                <p id="ajuda-epoxi" className="text-sm text-work-muted">{p("Use o consumo da resina e endurecedor juntos (A+B) para a aplicação escolhida. Não use consumo da mistura com areia ou cargas. No consumo total, inclua todas as camadas do mesmo produto; no consumo por mm, use a espessura total prevista na ficha técnica e no projeto.")}</p>
                <label htmlFor="peso-kit-epoxi" className="block font-bold text-work-ink">{p("Peso do kit completo de resina + endurecedor (kg)")}</label>
                <input id="peso-kit-epoxi" type="text" inputMode="decimal" value={epoxi.pesoKit}
                  onChange={e => setEpoxi(prev => ({ ...prev, pesoKit: e.target.value }))}
                  aria-describedby="ajuda-kit-epoxi" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-kit-epoxi" className="text-sm text-work-muted">{p("Some os pesos líquidos de A e B do mesmo kit. Não inclua areia, cargas, água ou solventes. Não converta litros em kg sem a densidade. A calculadora não define a proporção de mistura.")}</p>
                <label htmlFor="perda-epoxi" className="block font-bold text-work-ink">{p("Margem adicional de perda (%)")}</label>
                <input id="perda-epoxi" type="text" inputMode="decimal" value={epoxi.perda}
                  onChange={e => setEpoxi(prev => ({ ...prev, perda: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p className="text-sm text-work-muted">{p("Aplique apenas perdas ainda não incluídas no consumo. Primer, cargas, acabamento, preparo da base e mão de obra ficam separados. Use um cálculo para cada produto e configuração de aplicação.")}</p>
              </div>
            )}

            {mineralFloor && (
              <div className="space-y-3 rounded-xl border border-zinc-300 bg-work-surface p-4">
                <label htmlFor="formato-mineral" className="block font-bold text-work-ink">{p("Fornecimento do piso cimentício ou pedra")}</label>
                <select id="formato-mineral" value={pisoMineral.formato}
                  onChange={e => { setPisoMineral({ formato: e.target.value as MineralFloorInput["formato"], cobertura: "", espessura: "", perda: "0" }); setPrecoUnitario(""); }}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="">{p("Selecione...")}</option>
                  <option value="peca">{p("Peça ou placa avulsa")}</option>
                  <option value="embalagem">{p("Embalagem fechada (caixa ou pallet)")}</option>
                  <option value="area">{p("Por m² (estimativa sem embalagem)")}</option>
                  {material === "Cimentício" && <option value="moldado">{p("Moldado no local (volume da mistura)")}</option>}
                </select>
                {mineralUnits && <>
                  <label htmlFor="cobertura-mineral" className="block font-bold text-work-ink">{p("Cobertura da peça ou embalagem (m²)")}</label>
                  <input id="cobertura-mineral" type="text" inputMode="decimal" value={pisoMineral.cobertura}
                    onChange={e => setPisoMineral(prev => ({ ...prev, cobertura: e.target.value }))}
                    aria-describedby="ajuda-mineral" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                </>}
                {mineralVolume && <>
                  <label htmlFor="espessura-mineral" className="block font-bold text-work-ink">{p("Espessura do piso moldado (cm)")}</label>
                  <input id="espessura-mineral" type="text" inputMode="decimal" value={pisoMineral.espessura}
                    onChange={e => setPisoMineral(prev => ({ ...prev, espessura: e.target.value }))}
                    aria-describedby="ajuda-mineral" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                </>}
                <p id="ajuda-mineral" className="text-sm text-work-muted">{p(mineralVolume
                  ? "Use a espessura uniforme definida no projeto. O resultado é volume da mistura completa; não define traço nem estima sacos de cimento. Para espessuras diferentes, faça cálculos separados."
                  : "Use a cobertura de uma peça ou de uma embalagem inteira informada pelo fornecedor. Se usar dimensões, multiplique comprimento e largura em metros apenas para peças retangulares. Para pedras irregulares, use o rendimento do fornecedor. Não presume juntas nem aproveitamento de recortes.")}</p>
                <label htmlFor="perda-mineral" className="block font-bold text-work-ink">{p("Margem adicional de perda (%)")}</label>
                <input id="perda-mineral" type="text" inputMode="decimal" value={pisoMineral.perda}
                  onChange={e => setPisoMineral(prev => ({ ...prev, perda: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p className="text-sm text-work-muted">{p("Ajuste a perda conforme paginação e execução. Por m², a estimativa não arredonda peças ou embalagens. Assentamento, base, rejunte, proteção superficial e mão de obra são calculados separadamente.")}</p>
              </div>
            )}

            {flexibleFloor && (
              <div className="space-y-3 rounded-xl border border-zinc-300 bg-work-surface p-4">
                <label htmlFor="formato-piso" className="block font-bold text-work-ink">{p("Formato de compra do piso")}</label>
                <select id="formato-piso" value={pisoFlexivel.formato}
                  onChange={e => { setPisoFlexivel({ formato: e.target.value as FlexibleFloorInput["formato"], cobertura: "", perda: "0", largura: "", larguraUtil: "", sobraCm: "" }); setPrecoUnitario(""); }}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="">{p("Selecione...")}</option>
                  <option value="caixa">{p("Réguas ou placas por caixa")}</option>
                  <option value="manta">{p("Manta por metro linear")}</option>
                </select>
                {pisoFlexivel.formato === "caixa" && <>
                  <label htmlFor="cobertura-piso" className="block font-bold text-work-ink">{p("Cobertura por caixa (m²)")}</label>
                  <input id="cobertura-piso" type="text" inputMode="decimal" value={pisoFlexivel.cobertura}
                    onChange={e => setPisoFlexivel(prev => ({ ...prev, cobertura: e.target.value }))}
                    className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <label htmlFor="perda-piso" className="block font-bold text-work-ink">{p("Margem adicional de perda (%)")}</label>
                  <input id="perda-piso" type="text" inputMode="decimal" value={pisoFlexivel.perda}
                    onChange={e => setPisoFlexivel(prev => ({ ...prev, perda: e.target.value }))}
                    aria-describedby="ajuda-piso-caixa" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <p id="ajuda-piso-caixa" className="text-sm text-work-muted">{p("Use a cobertura da embalagem e ajuste a perda conforme os recortes e a paginação. A compra considera caixas inteiras.")}</p>
                </>}
                {pisoFlexivel.formato === "manta" && <>
                  <label htmlFor="largura-manta" className="block font-bold text-work-ink">{p("Largura comprada da manta (m)")}</label>
                  <input id="largura-manta" type="text" inputMode="decimal" value={pisoFlexivel.largura}
                    onChange={e => setPisoFlexivel(prev => ({ ...prev, largura: e.target.value }))}
                    aria-describedby="ajuda-manta" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <label htmlFor="largura-util-manta" className="block font-bold text-work-ink">{p("Largura útil por faixa (m)")}</label>
                  <input id="largura-util-manta" type="text" inputMode="decimal" value={pisoFlexivel.larguraUtil}
                    onChange={e => setPisoFlexivel(prev => ({ ...prev, larguraUtil: e.target.value }))}
                    aria-describedby="ajuda-manta" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <label htmlFor="sobra-manta" className="block font-bold text-work-ink">{p("Sobra total no comprimento de cada faixa (cm)")}</label>
                  <input id="sobra-manta" type="text" inputMode="decimal" value={pisoFlexivel.sobraCm}
                    onChange={e => setPisoFlexivel(prev => ({ ...prev, sobraCm: e.target.value }))}
                    aria-describedby="ajuda-manta" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <p id="ajuda-manta" className="text-sm text-work-muted">{p("Informe retângulos completos. Comprimento segue o sentido das faixas; largura atravessa as faixas. A largura útil deve descontar refiles e sobreposições do plano de instalação. A sobra em cm é o total das duas pontas de cada faixa. Informe zero se não houver sobra.")}</p>
                  <p className="text-sm text-work-muted">{p("Estimativa sem reaproveitar retalhos entre áreas. Cada faixa é arredondada para cima ao centímetro. Confirme sentido, estampas, emendas e comprimentos disponíveis com o instalador e o fornecedor. Não calcula rolos fechados nem mínimos de venda.")}</p>
                </>}
                <p className="text-sm text-work-muted">{p("Adesivos, preparação da base, solda, rodapés e mão de obra não estão incluídos.")}</p>
              </div>
            )}

            {wallBoard && (
              <div className="space-y-3 rounded-xl border border-zinc-300 bg-work-surface p-4">
                <p className="font-bold text-work-ink">{p("Compra de chapas para parede")}</p>
                <label htmlFor="lados-chapas" className="block font-bold text-work-ink">{p("Lados da parede a revestir")}</label>
                <select id="lados-chapas" value={chapasParede.faces}
                  onChange={e => setChapasParede(prev => ({ ...prev, faces: e.target.value as WallBoardInput["faces"] }))}
                  aria-describedby="ajuda-chapas" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="">{p("Selecione...")}</option>
                  <option value="1">{p("Um lado")}</option>
                  <option value="2">{p("Dois lados")}</option>
                </select>
                <label htmlFor="camadas-chapas" className="block font-bold text-work-ink">{p("Camadas de chapas por lado")}</label>
                <input id="camadas-chapas" type="text" inputMode="numeric" value={chapasParede.camadas}
                  onChange={e => setChapasParede(prev => ({ ...prev, camadas: e.target.value }))}
                  aria-describedby="ajuda-chapas" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-chapas" className="text-sm text-work-muted">{p("Meça cada parede uma única vez, descontando aberturas. O cálculo multiplica pelos lados e camadas informados. Use a configuração do projeto. Para lados com materiais ou camadas diferentes, calcule cada lado separadamente.")}</p>
                <label htmlFor="cobertura-chapas" className="block font-bold text-work-ink">{p("Cobertura de uma chapa (m²)")}</label>
                <input id="cobertura-chapas" type="text" inputMode="decimal" value={chapasParede.cobertura}
                  onChange={e => setChapasParede(prev => ({ ...prev, cobertura: e.target.value }))}
                  aria-describedby="ajuda-cobertura-chapas" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-cobertura-chapas" className="text-sm text-work-muted">{p("Informe a área de uma chapa do produto escolhido, em m². A estimativa por área não define a paginação nem garante o aproveitamento dos recortes.")}</p>
                <label htmlFor="perda-chapas" className="block font-bold text-work-ink">{p("Margem adicional de perda (%)")}</label>
                <input id="perda-chapas" type="text" inputMode="decimal" value={chapasParede.perda}
                  onChange={e => setChapasParede(prev => ({ ...prev, perda: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p className="text-sm text-work-muted">{p("Inclui somente chapas. Perfis, parafusos, fitas, massas, isolamento, impermeabilização e mão de obra devem ser calculados separadamente.")}</p>
              </div>
            )}

            {configurableMortar && (
              <div className="space-y-3">
                <label htmlFor="modo-argamassa" className="block font-bold text-work-ink">{p("Fornecimento da argamassa de reboco")}</label>
                <select id="modo-argamassa" value={modoArgamassa}
                  onChange={e => {
                    setModoArgamassa(e.target.value as MortarMode);
                    setRevestimento({ tipo: "consumo_total", valor: "", pesoEmbalagem: "", espessura: "", perda: "0" });
                    setEspessuraCm(""); setPerdaCamada("0"); setConsumoCamada(""); setPesoSaco(""); setPrecoUnitario("");
                  }} aria-describedby="ajuda-argamassa" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="">{p("Selecione...")}</option>
                  <option value="produto">{p("Produto industrializado (consumo e embalagem)")}</option>
                  {material === "Projetado" && <option value="volume">{p("Mistura completa (volume em m³)")}</option>}
                </select>
                <p id="ajuda-argamassa" className="text-sm text-work-muted">{p("Projetado descreve a aplicação, não um consumo universal. Use a ficha do produto para revestimento, não para assentamento ou impermeabilização. Consumo por mm deve ser multiplicado por 10 para usar kg/m²/cm. Consumo total deve incluir todas as camadas, sem multiplicar pela espessura.")}</p>
              </div>
            )}

            {coating && (
              <div className="space-y-3 rounded-xl border border-zinc-300 bg-work-surface p-4">
                <p className="font-bold text-work-ink">{p(configurableMortar ? "Compra de argamassa para reboco" : "Compra de massas e texturas")}</p>
                <label htmlFor="tipo-revestimento" className="block font-bold text-work-ink">{p("Dado informado pelo fabricante")}</label>
                <select id="tipo-revestimento" value={revestimento.tipo}
                  onChange={e => setRevestimento(prev => ({ ...prev, tipo: e.target.value as CoatingInput["tipo"], valor: "", espessura: "" }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="consumo_total">{p("Consumo total (kg/m²)")}</option>
                  <option value="rendimento_acabado">{p("Rendimento acabado (m²/embalagem)")}</option>
                  <option value="consumo_espessura">{p("Consumo por espessura (kg/m²/cm)")}</option>
                </select>
                <label htmlFor="valor-revestimento" className="block font-bold text-work-ink">{p(revestimento.tipo === "consumo_total" ? "Consumo total (kg/m²)" : revestimento.tipo === "rendimento_acabado" ? "Rendimento acabado (m²/embalagem)" : "Consumo por espessura (kg/m²/cm)")}</label>
                <input id="valor-revestimento" type="text" inputMode="decimal" value={revestimento.valor}
                  onChange={e => setRevestimento(prev => ({ ...prev, valor: e.target.value }))}
                  aria-describedby="ajuda-revestimento" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                {revestimento.tipo === "consumo_espessura" && <>
                  <label htmlFor="espessura-revestimento" className="block font-bold text-work-ink">{p("Espessura do revestimento (cm)")}</label>
                  <input id="espessura-revestimento" type="text" inputMode="decimal" value={revestimento.espessura}
                    onChange={e => setRevestimento(prev => ({ ...prev, espessura: e.target.value }))}
                    aria-describedby="ajuda-revestimento" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                </>}
                <p id="ajuda-revestimento" className="text-sm text-work-muted">{p("Use os dados da ficha do produto para o acabamento escolhido. Consumo total e rendimento acabado devem incluir todas as demãos. No consumo por espessura, informe a espessura total em cm, respeitando os limites do fabricante.")}</p>
                <label htmlFor="peso-revestimento" className="block font-bold text-work-ink">{p("Peso da embalagem (kg)")}</label>
                <input id="peso-revestimento" type="text" inputMode="decimal" value={revestimento.pesoEmbalagem}
                  onChange={e => setRevestimento(prev => ({ ...prev, pesoEmbalagem: e.target.value }))}
                  aria-describedby="ajuda-peso-revestimento" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-peso-revestimento" className="text-sm text-work-muted">{p("Use o peso líquido do produto comprado, sem adicionar a água de mistura. Não converta litros em kg sem a densidade do produto.")}</p>
                <label htmlFor="perda-revestimento" className="block font-bold text-work-ink">{p("Margem adicional de perda (%)")}</label>
                <input id="perda-revestimento" type="text" inputMode="decimal" value={revestimento.perda}
                  onChange={e => setRevestimento(prev => ({ ...prev, perda: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p className="text-sm text-work-muted">{p("Desconte aberturas da área e não repita perdas já incluídas no consumo. Selador, fundo e mão de obra não estão incluídos.")}</p>
              </div>
            )}

            {slab && material && (
              <div className="space-y-3">
                <p className="font-bold text-work-ink">{p("Estimativa de concreto para a laje")}</p>
                {solidSlab ? <>
                  <label htmlFor="espessura-laje" className="block font-bold text-work-ink">{p("Espessura da laje maciça (cm)")}</label>
                  <input id="espessura-laje" type="text" inputMode="decimal" value={laje.espessura}
                    onChange={e => setLaje(prev => ({ ...prev, espessura: e.target.value }))}
                    aria-describedby="ajuda-laje" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                </> : <>
                  <label htmlFor="unidade-consumo-laje" className="block font-bold text-work-ink">{p("Unidade do consumo de concreto")}</label>
                  <select id="unidade-consumo-laje" value={laje.unidadeConsumo}
                    onChange={e => setLaje(prev => ({ ...prev, unidadeConsumo: e.target.value as SlabInput["unidadeConsumo"], consumo: "" }))}
                    className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                    <option value="m3">m³/m²</option><option value="L">L/m²</option>
                  </select>
                  <label htmlFor="consumo-laje" className="block font-bold text-work-ink">{p("Consumo de concreto in loco do projeto ({unit}/m²)", { unit: laje.unidadeConsumo === "L" ? "L" : "m³" })}</label>
                  <input id="consumo-laje" type="text" inputMode="decimal" value={laje.consumo}
                    onChange={e => setLaje(prev => ({ ...prev, consumo: e.target.value }))}
                    aria-describedby="ajuda-laje" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                </>}
                <p id="ajuda-laje" className="text-sm text-work-muted">{p(solidSlab
                  ? "Use a espessura definida no projeto para uma laje maciça uniforme. Não aplique esta conta a lajes com vazios. Para espessuras diferentes, faça cálculos separados."
                  : "Copie o consumo de concreto lançado na obra definido para o sistema no projeto ou pelo fornecedor. Não use a altura total da laje nem apenas a capa como consumo. 1 m³ equivale a 1.000 litros.")}</p>
                <label htmlFor="perda-laje" className="block font-bold text-work-ink">{p("Margem adicional de perda (%)")}</label>
                <input id="perda-laje" type="text" inputMode="decimal" value={laje.perda}
                  onChange={e => setLaje(prev => ({ ...prev, perda: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p className="text-sm text-work-muted">{p("Este resultado estima somente concreto, não EPS, lajotas, vigotas ou aço. Não dimensiona espessura, resistência, armaduras ou escoramento. Use os dados do projeto estrutural e registre separadamente volumes de vigas e outros elementos que ainda não estejam incluídos.")}</p>
                <p className="text-sm text-work-muted">{p("Meça a área líquida da laje, descontando aberturas. Não repita perdas já incluídas no consumo. Frete, bombeamento e condições mínimas de fornecimento não estão incluídos.")}</p>
              </div>
            )}
            {ceiling && material && (
              <div className="space-y-3">
                <label htmlFor="unidade-forro" className="block font-bold text-work-ink">{p("Unidade de compra")}</label>
                <select id="unidade-forro" value={forro.unidadeCompra}
                  onChange={e => { setForro(prev => ({ ...prev, unidadeCompra: e.target.value as CeilingInput["unidadeCompra"], cobertura: "" })); setPrecoUnitario(""); }}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="peca">{p("Peça (placa ou régua)")}</option><option value="pacote">{p("Pacote")}</option>
                </select>
                <label htmlFor="cobertura-forro" className="block font-bold text-work-ink">{p("Cobertura útil (m² por unidade de compra)")}</label>
                <input id="cobertura-forro" type="text" inputMode="decimal" value={forro.cobertura}
                  onChange={e => setForro(prev => ({ ...prev, cobertura: e.target.value }))}
                  aria-describedby="ajuda-cobertura-forro" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-cobertura-forro" className="text-sm text-work-muted">{p("Use a cobertura útil informada pelo fabricante. Para uma placa ou régua retangular, use largura útil × comprimento, ambos em metros. Para pacotes, informe a cobertura do pacote completo. Não conte encaixes como área útil.")}</p>
                <label htmlFor="perda-forro" className="block font-bold text-work-ink">{p("Margem adicional de perda (%)")}</label>
                <input id="perda-forro" type="text" inputMode="decimal" value={forro.perda}
                  onChange={e => setForro(prev => ({ ...prev, perda: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p className="text-sm text-work-muted">{p("Meça a superfície real do forro, incluindo trechos inclinados ou verticais quando existirem. O cálculo considera uma camada; para outras camadas, faça lançamentos separados.")}</p>
                <p className="text-sm text-work-muted">{p("Estimativa por área, sem plano de cortes ou direção das réguas. Ajuste a margem aos recortes. Perfis, pendurais, fixadores, acabamentos e tratamento de juntas não estão incluídos.")}</p>
              </div>
            )}
            {roof && material && (
              <div className="space-y-3">
                <label htmlFor="medicao-telhado" className="block font-bold text-work-ink">{p("Como o telhado foi medido?")}</label>
                <select id="medicao-telhado" value={telhado.medicao}
                  onChange={e => setTelhado(prev => ({ ...prev, medicao: e.target.value as RoofInput["medicao"], inclinacao: "" }))}
                  aria-describedby="ajuda-medicao-telhado" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="">{p("Selecione...")}</option>
                  <option value="horizontal">{p("Na horizontal (planta)")}</option>
                  <option value="inclinada">{p("Na própria superfície inclinada")}</option>
                </select>
                <p id="ajuda-medicao-telhado" className="text-sm text-work-muted">{p("Informe comprimento e largura de cada pano retangular, incluindo beirais. Todas as áreas deste cálculo devem ter a mesma inclinação. Para inclinações diferentes, faça cálculos separados.")}</p>
                {telhado.medicao === "horizontal" && <>
                  <label htmlFor="inclinacao-telhado" className="block font-bold text-work-ink">{p("Inclinação (%)")}</label>
                  <input id="inclinacao-telhado" type="text" inputMode="decimal" value={telhado.inclinacao}
                    onChange={e => setTelhado(prev => ({ ...prev, inclinacao: e.target.value }))}
                    aria-describedby="ajuda-inclinacao" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <p id="ajuda-inclinacao" className="text-sm text-work-muted">{p("Use porcentagem, não graus: 30% significa subir 30 cm a cada 100 cm na horizontal. Confira a inclinação permitida para o produto; o cálculo não verifica esse limite.")}</p>
                </>}
                <label htmlFor="unidade-telhado" className="block font-bold text-work-ink">{p("Unidade de compra")}</label>
                <select id="unidade-telhado" value={telhado.unidadeCompra}
                  onChange={e => { setTelhado(prev => ({ ...prev, unidadeCompra: e.target.value as RoofInput["unidadeCompra"], rendimento: "" })); setPrecoUnitario(""); }}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="peca">{p("Peça (telha ou chapa)")}</option><option value="pacote">{p("Pacote")}</option>
                </select>
                <label htmlFor="tipo-rendimento-telhado" className="block font-bold text-work-ink">{p("Rendimento informado pelo fabricante")}</label>
                <select id="tipo-rendimento-telhado" value={telhado.tipoRendimento}
                  onChange={e => setTelhado(prev => ({ ...prev, tipoRendimento: e.target.value as RoofInput["tipoRendimento"], rendimento: "" }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="cobertura">{p("Cobertura útil (m² por unidade de compra)")}</option>
                  <option value="consumo">{p("Consumo (unidades de compra por m²)")}</option>
                </select>
                <label htmlFor="rendimento-telhado" className="block font-bold text-work-ink">{p(telhado.tipoRendimento === "cobertura" ? "Cobertura útil (m² por unidade de compra)" : "Consumo (unidades de compra por m²)")}</label>
                <input id="rendimento-telhado" type="text" inputMode="decimal" value={telhado.rendimento}
                  onChange={e => setTelhado(prev => ({ ...prev, rendimento: e.target.value }))}
                  aria-describedby="ajuda-rendimento-telhado" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-rendimento-telhado" className="text-sm text-work-muted">{p("Use a cobertura útil ou o consumo que já considera sobreposições na inclinação escolhida. Não use dimensões brutas. Para pacotes, informe rendimento do pacote completo, não de uma telha.")}</p>
                <label htmlFor="perda-telhado" className="block font-bold text-work-ink">{p("Margem adicional de perda (%)")}</label>
                <input id="perda-telhado" type="text" inputMode="decimal" value={telhado.perda}
                  onChange={e => setTelhado(prev => ({ ...prev, perda: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p className="text-sm text-work-muted">{p("Estimativa por área, sem plano de cortes ou distribuição de telhas. Não inclui estrutura, fixadores, cumeeiras, rufos ou calhas. Não repita perdas já incluídas no rendimento.")}</p>
              </div>
            )}
            {waterproof && material && (
              <div className="space-y-3">
                {roll ? <>
                  <label htmlFor="cobertura-rolo" className="block font-bold text-work-ink">{p("Cobertura útil por rolo (m²)")}</label>
                  <input id="cobertura-rolo" type="text" inputMode="decimal" value={impermeabilizacao.coberturaRolo}
                    onChange={e => setImpermeabilizacao(prev => ({ ...prev, coberturaRolo: e.target.value }))}
                    aria-describedby="ajuda-rolo" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <p id="ajuda-rolo" className="text-sm text-work-muted">{p("Informe a cobertura útil já descontando sobreposições e recortes previstos. Não use a área bruta do rolo. Se já considerou as perdas na cobertura, não as acrescente novamente na margem.")}</p>
                </> : <>
                  <label htmlFor="unidade-impermeabilizante" className="block font-bold text-work-ink">{p("Unidade do impermeabilizante")}</label>
                  <select id="unidade-impermeabilizante" value={impermeabilizacao.unidade}
                    onChange={e => { setImpermeabilizacao(prev => ({ ...prev, unidade: e.target.value as "kg" | "L", consumo: "", conteudo: "" })); setPrecoUnitario(""); }}
                    className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                    <option value="kg">kg</option><option value="L">L</option>
                  </select>
                  <label htmlFor="consumo-impermeabilizante" className="block font-bold text-work-ink">{p("Consumo total ({unit}/m²)", { unit: impermeabilizacao.unidade })}</label>
                  <input id="consumo-impermeabilizante" type="text" inputMode="decimal" value={impermeabilizacao.consumo}
                    onChange={e => setImpermeabilizacao(prev => ({ ...prev, consumo: e.target.value }))}
                    aria-describedby="ajuda-impermeabilizante" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <label htmlFor="conteudo-impermeabilizante" className="block font-bold text-work-ink">{p("Conteúdo da embalagem ({unit})", { unit: impermeabilizacao.unidade })}</label>
                  <input id="conteudo-impermeabilizante" type="text" inputMode="decimal" value={impermeabilizacao.conteudo}
                    onChange={e => setImpermeabilizacao(prev => ({ ...prev, conteudo: e.target.value }))}
                    aria-describedby="ajuda-impermeabilizante" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <p id="ajuda-impermeabilizante" className="text-sm text-work-muted">{p("Use o consumo total para todas as demãos, conforme a aplicação na ficha técnica. Não informe rendimento em m² por embalagem nem consumo de uma única demão. Consumo e embalagem devem usar a mesma unidade; kg e litros não são convertidos. Para kits, use o conteúdo total correspondente ao consumo indicado.")}</p>
                </>}
                <label htmlFor="perda-impermeabilizante" className="block font-bold text-work-ink">{p("Margem adicional de perda (%)")}</label>
                <input id="perda-impermeabilizante" type="text" inputMode="decimal" value={impermeabilizacao.perda}
                  onChange={e => setImpermeabilizacao(prev => ({ ...prev, perda: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p className="text-sm text-work-muted">{p("Inclua as áreas de rodapés e subidas nas medições. Primer, telas, reforços e proteção mecânica não estão incluídos. A compra usa um único tamanho de embalagem.")}</p>
              </div>
            )}
            {masonry && (
              <div className="space-y-3">
                <p id="ajuda-bloco" className="text-sm text-work-muted">{p("Informe altura e comprimento reais da face da peça na posição de assentamento, não a espessura da parede. Use as medidas do fabricante.")}</p>
                <label htmlFor="altura-bloco" className="block font-bold text-work-ink">{p("Altura da face da peça (cm)")}</label>
                <input id="altura-bloco" type="text" inputMode="decimal" value={alturaBloco} onChange={e => setAlturaBloco(e.target.value)}
                  aria-describedby="ajuda-bloco" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <label htmlFor="comprimento-bloco" className="block font-bold text-work-ink">{p("Comprimento da face da peça (cm)")}</label>
                <input id="comprimento-bloco" type="text" inputMode="decimal" value={comprimentoBloco} onChange={e => setComprimentoBloco(e.target.value)}
                  aria-describedby="ajuda-bloco" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <label htmlFor="junta-bloco" className="block font-bold text-work-ink">{p("Junta horizontal e vertical (mm)")}</label>
                <input id="junta-bloco" type="text" inputMode="decimal" value={juntaMm} onChange={e => setJuntaMm(e.target.value)}
                  aria-describedby="ajuda-junta" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-junta" className="text-sm text-work-muted">{p("Este cálculo usa a mesma junta nas duas direções. Informe 0 quando a junta já estiver incluída na medida modular ou quando o sistema dispensar junta. Confira a especificação do produto.")}</p>
                <label htmlFor="perda-alvenaria" className="block font-bold text-work-ink">{p("Margem de perda (%)")}</label>
                <input id="perda-alvenaria" type="text" inputMode="decimal" value={perdaAlvenaria} onChange={e => setPerdaAlvenaria(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p className="text-sm text-work-muted">{p("Informe somente as áreas de alvenaria, sem portas e janelas. Estimativa para uma camada de peças; não inclui argamassa, peças especiais, amarrações ou projeto estrutural.")}</p>
              </div>
            )}
            {layer && material && (
              <div className="space-y-3">
                <label htmlFor="espessura-camada" className="block font-bold text-work-ink">{p("Espessura da camada (cm)")}</label>
                <input id="espessura-camada" type="text" inputMode="decimal" value={espessuraCm} onChange={e => setEspessuraCm(e.target.value)}
                  aria-describedby="ajuda-camada" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-camada" className="text-sm text-work-muted">{p("Use a mesma espessura em todas as áreas deste cálculo. Para espessuras diferentes, faça cálculos separados. Respeite os limites de aplicação do produto; 1 cm equivale a 10 mm.")}</p>
                <label htmlFor="perda-camada" className="block font-bold text-work-ink">{p("Margem de perda (%)")}</label>
                <input id="perda-camada" type="text" inputMode="decimal" value={perdaCamada} onChange={e => setPerdaCamada(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                {bagged ? <>
                  <label htmlFor="consumo-camada" className="block font-bold text-work-ink">{p("Consumo do produto (kg/m²/cm)")}</label>
                  <input id="consumo-camada" type="text" inputMode="decimal" value={consumoCamada} onChange={e => setConsumoCamada(e.target.value)}
                    aria-describedby="ajuda-consumo" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                  <p id="ajuda-consumo" className="text-sm text-work-muted">{p("Use o consumo por centímetro de espessura da ficha técnica. Se estiver em kg/m²/mm, multiplique o valor por 10. Não use consumo por demão neste campo.")}</p>
                  <label htmlFor="peso-saco" className="block font-bold text-work-ink">{p("Peso do saco (kg)")}</label>
                  <input id="peso-saco" type="text" inputMode="decimal" value={pesoSaco} onChange={e => setPesoSaco(e.target.value)}
                    className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                </> : <p className="text-sm text-work-muted">{p("Resultado em volume da camada, não em sacos de cimento. O traço e os insumos da mistura não são calculados. Informe preço por m³ da mistura completa, se disponível.")}</p>}
              </div>
            )}
            {painting && material && (
              <div className="space-y-3">
                <label htmlFor="tipo-rendimento" className="block font-bold text-work-ink">{p("Tipo de rendimento")}</label>
                <select id="tipo-rendimento" value={tipoRendimento} onChange={e => setTipoRendimento(e.target.value as "acabado" | "demao")}
                  aria-describedby="ajuda-tinta" className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink">
                  <option value="acabado">{p("Acabado (pintura completa)")}</option>
                  <option value="demao">{p("Por demão")}</option>
                </select>
                <p id="ajuda-tinta" className="text-sm text-work-muted">{p("Copie o rendimento e o volume da mesma embalagem. Rendimento acabado já inclui as demãos; não multiplique novamente. Não inclua água de diluição no volume.")}</p>
                <label htmlFor="rendimento-tinta" className="block font-bold text-work-ink">{p("Rendimento da embalagem (m²)")}</label>
                <input id="rendimento-tinta" type="text" inputMode="decimal" value={rendimentoEmbalagem} onChange={e => setRendimentoEmbalagem(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <label htmlFor="volume-tinta" className="block font-bold text-work-ink">{p("Volume da embalagem (L)")}</label>
                <input id="volume-tinta" type="text" inputMode="decimal" value={litrosEmbalagem} onChange={e => setLitrosEmbalagem(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                {tipoRendimento === "demao" && <>
                  <label htmlFor="demaos" className="block font-bold text-work-ink">{p("Número de demãos")}</label>
                  <input id="demaos" type="text" inputMode="numeric" value={demaos} onChange={e => setDemaos(e.target.value)}
                    className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                </>}
                <p className="text-sm text-work-muted">{p("Estimativa para um único tamanho de embalagem, sem margem adicional. O consumo varia conforme a superfície; use a ficha técnica do produto. Preparação e outros produtos são calculados separadamente.")}</p>
              </div>
            )}
            {boxed ? (
              <div className="space-y-3">
                <label htmlFor="margem-perda" className="block font-bold text-work-ink">{p("Margem de perda (%)")}</label>
                <input id="margem-perda" type="text" inputMode="decimal" value={margemPerda}
                  onChange={e => setMargemPerda(e.target.value)} aria-describedby="ajuda-perda"
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-perda" className="text-sm text-work-muted">{p(laminate ? "10% é uma sugestão inicial. Ajuste conforme o sentido de instalação, recortes e orientação do fabricante. Manta, rodapés, perfis, adesivos e mão de obra não estão incluídos." : "10% é uma sugestão inicial. Ajuste conforme recortes e paginação. Argamassa e rejunte não estão incluídos.")}</p>
                <label htmlFor="cobertura-caixa" className="block font-bold text-work-ink">{p("Cobertura por caixa (m², opcional)")}</label>
                <input id="cobertura-caixa" type="text" inputMode="decimal" value={coberturaCaixa}
                  onChange={e => setCoberturaCaixa(e.target.value)} aria-describedby="ajuda-caixa"
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-caixa" className="text-sm text-work-muted">{p("Use a cobertura da embalagem. A compra será arredondada para caixas inteiras; sem cobertura, o resultado é apenas uma estimativa por área.")}</p>
              </div>
            ) : material && !painting && !layer && !masonry && !waterproof && !roof && !ceiling && !slab && !coating && !wallBoard && !flexibleFloor && !mineralFloor && !epoxyFloor && !configurableMortar && (
              <p className="text-sm text-work-muted">{p("Para este material, o cálculo estima somente a área. Consulte o consumo e a embalagem do fabricante para planejar a compra.")}</p>
            )}

            {mosaic && (
              <div className="space-y-3">
                <label htmlFor="cobertura-placa" className="block font-bold text-work-ink">{p("Cobertura por placa/tela (m², opcional)")}</label>
                <input id="cobertura-placa" type="text" inputMode="decimal" value={coberturaPlaca}
                  onChange={e => setCoberturaPlaca(e.target.value)} aria-describedby="ajuda-placa"
                  className="w-full p-3 rounded-xl border border-zinc-300 bg-work-surface text-work-ink" />
                <p id="ajuda-placa" className="text-sm text-work-muted">{p("Copie a cobertura útil da placa/tela completa indicada pelo fabricante, não as dimensões de cada pastilha. A cobertura por caixa determina a compra; placas são uma estimativa separada.")}</p>
              </div>
            )}

            {/* Opcional: Tamanho do Piso */}
            {ceramic && (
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
                      <label htmlFor={`altura-${medida.id}`} className="block text-work-muted text-xs font-bold mb-1">{p(roof || ceiling || slab || flexibleFloor || mineralFloor || epoxyFloor ? "Comprimento {index} (m)" : "Altura {index} (m)", { index: index + 1 })}</label>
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
               {boxed && <div className="mb-3">
                 <label htmlFor="unidade-preco" className="block font-bold mb-2">{p("Unidade do preço")}</label>
                 <select id="unidade-preco" value={unidadePreco}
                   onChange={e => { setUnidadePreco(e.target.value as "m2" | "caixa"); setPrecoUnitario(""); }}
                   className="w-full p-3 rounded-lg bg-work-surface text-work-ink border border-emerald-300">
                   <option value="m2">{p("Por m²")}</option><option value="caixa">{p("Por caixa")}</option>
                 </select>
               </div>}
               <label htmlFor="preco-metro" className="block text-work-positive text-sm font-bold mb-2 items-center gap-1">
                 <DollarSign size={16} /> {p(epoxyFloor ? "Preço por kit (Opcional)" : mineralFloor ? (mineralVolume ? "Preço por m³ (Opcional)" : pisoMineral.formato === "peca" ? "Preço por unidade (Opcional)" : pisoMineral.formato === "embalagem" ? "Preço por embalagem (Opcional)" : "Preço por m² (Opcional)") : flexibleFloor ? (pisoFlexivel.formato === "manta" ? "Preço por metro linear (Opcional)" : "Preço por caixa (Opcional)") : wallBoard ? "Preço por chapa (Opcional)" : coating ? "Preço por embalagem (Opcional)" : slab ? "Preço por m³ (Opcional)" : roof || ceiling ? "Preço por unidade de compra (Opcional)" : waterproof ? (roll ? "Preço por rolo (Opcional)" : "Preço por embalagem (Opcional)") : masonry ? "Preço por unidade (Opcional)" : layer ? (bagged ? "Preço por saco (Opcional)" : "Preço por m³ (Opcional)") : painting ? "Preço por embalagem (Opcional)" : boxed && unidadePreco === "caixa" ? "Preço por caixa (Opcional)" : "Preço por m² (Opcional)")}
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
               <p className="text-xs text-work-positive mt-2 font-medium">{p(epoxyFloor ? "Informe o preço do kit completo de resina e endurecedor. O custo considera kits inteiros." : mineralFloor ? "Informe o preço da unidade escolhida. No piso moldado, use o preço por m³ da mistura completa, não do cimento puro." : flexibleFloor ? "O preço deve corresponder à unidade selecionada: uma caixa ou um metro linear da manta na largura comprada." : wallBoard ? "O custo considera chapas inteiras. Informe o preço de uma chapa do tamanho escolhido." : coating ? "O custo considera embalagens inteiras, pelo preço da embalagem informada." : slab ? "O custo considera o volume estimado com a margem informada, multiplicado pelo preço do concreto por m³." : roof || ceiling ? "O custo considera peças ou pacotes inteiros. Informe o preço da unidade de compra selecionada." : waterproof ? "O custo considera rolos ou embalagens inteiras, pelo preço de cada embalagem." : masonry ? "O custo considera a quantidade de peças inteiras. Informe o preço de uma peça, não do milheiro." : layer ? "O custo considera sacos inteiros ou o volume com perda, conforme o material selecionado." : painting ? "O custo considera embalagens inteiras, pelo preço da embalagem informada." : boxed ? "Com caixas informadas, o custo considera as caixas inteiras ou a área comprada, conforme a unidade do preço." : "O preço é multiplicado pela área calculada, incluindo a margem quando aplicável. Ao salvar, ele compõe o custo de materiais da obra.")}</p>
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
                <h2 className="text-work-muted font-bold text-lg">{p("Aguardando Medições")}</h2>
                <p className="text-work-muted text-sm mt-2 max-w-xs">{p("Preencha o formulário ao lado e clique em calcular para ver o detalhamento de materiais aqui.")}</p>
              </div>
            ) : (
              <div className="bg-work-surface rounded-2xl border border-emerald-200 shadow-lg overflow-hidden animate-in slide-in-from-bottom-4">
                
                <div className="bg-work-positive-soft p-6 border-b border-emerald-100">
                  <div className="flex items-center gap-2 text-work-positive mb-4">
                    <CheckCircle2 size={24} />
                    <h2 className="font-bold text-xl">{p("Resultado Final")}</h2>
                  </div>
                  
                  <p className="text-work-positive text-sm font-semibold mb-1 uppercase tracking-wide">
                    {message(OPCOES_MATERIAIS[superficie].nome).text} • {message(resultado.materialNome).text}
                  </p>
                  <div className="flex items-baseline gap-2 text-work-positive">
                    <span className="text-5xl font-black tracking-tight">{displayDecimal(resultado.quantidade, mineralUnits || masonry || wallBoard || (flexibleFloor && pisoFlexivel.formato === "caixa") ? 0 : mineralVolume || slab || (layer && !bagged) ? 3 : 2)}</span>
                    <span className="text-xl font-bold">{message(resultado.unidade).text}</span>
                  </div>
                  
                  <p className="text-sm text-work-positive mt-3 font-medium flex items-center gap-1">
                    <Ruler size={14} /> {p(flexibleFloor || mineralFloor || epoxyFloor ? "Área informada: {area} m²" : wallBoard ? "Área da parede, medida uma vez: {area} m²" : coating ? "Área a revestir: {area} m²" : slab ? "Área da laje: {area} m²" : ceiling ? "Área do forro: {area} m²" : roof ? "Área informada: {area} m²" : waterproof ? "Área a impermeabilizar: {area} m²" : masonry ? "Área de alvenaria: {area} m²" : layer ? "Área da camada: {area} m²" : painting ? "Área a pintar: {area} m²" : "Área total s/ quebra: {area} m²", { area: displayDecimal(resultado.area) })}
                  </p>
                </div>

                {resultado.epoxi && (
                  <div className="bg-work-positive-soft p-4 text-work-positive space-y-2">
                    <p>{p("Compra: {count} kits", { count: formatNumber(locale, resultado.epoxi.kits, 0) })}</p>
                    <p>{p("Quantidade comprada: {quantity} {unit}", { quantity: displayDecimal(resultado.epoxi.pesoCompra), unit: "kg" })}</p>
                  </div>
                )}
                {resultado.pisoMineral?.areaCompra && (
                  <div className="bg-work-positive-soft p-4 text-work-positive">
                    <p>{p("Área para compra: {area} m²", { area: displayDecimal(resultado.pisoMineral.areaCompra) })}</p>
                  </div>
                )}
                {resultado.pisoFlexivel && (
                  <div className="bg-work-positive-soft p-4 text-work-positive space-y-2">
                    <p>{p("Área comprada: {area} m²", { area: displayDecimal(resultado.pisoFlexivel.areaCompra) })}</p>
                    {resultado.pisoFlexivel.cortes?.map((cut, index) => (
                      <p key={index}>{p("Área {index}: {count} faixas de {length} m", { index: index + 1, count: formatNumber(locale, cut.faixas, 0), length: displayDecimal(cut.comprimento) })}</p>
                    ))}
                  </div>
                )}
                {resultado.chapasParede && (
                  <div className="bg-work-positive-soft p-4 text-work-positive space-y-2">
                    <p>{p("Área de chapas com perda: {area} m²", { area: displayDecimal(resultado.chapasParede.areaChapas) })}</p>
                    <p>{p("Área comprada: {area} m²", { area: displayDecimal(resultado.chapasParede.areaCompra) })}</p>
                    <p className="text-sm">{p("Estimativa somente das chapas, não da parede completa.")}</p>
                  </div>
                )}
                {resultado.revestimento && (
                  <div className="mt-4 rounded-xl bg-work-surface p-4 text-work-ink space-y-2">
                    <p>{p("Compra: {count} embalagens", { count: formatNumber(locale, resultado.revestimento.embalagens, 0) })}</p>
                    <p>{p("Quantidade comprada: {quantity} {unit}", { quantity: displayDecimal(resultado.revestimento.pesoCompra), unit: "kg" })}</p>
                  </div>
                )}
                {resultado.laje && (
                  <div className="p-4 bg-work-positive-soft text-work-positive">
                    <p>{p("Concreto sem perda: {volume} m³", { volume: displayDecimal(resultado.laje.volumeSemPerda, 3) })}</p>
                  </div>
                )}
                {resultado.forro && (
                  <div className="p-4 bg-work-positive-soft text-work-positive space-y-2">
                    <p className="font-bold">{p(forro.unidadeCompra === "peca" ? "Compra: {count} peças" : "Compra: {count} pacotes", { count: formatNumber(locale, resultado.forro.unidades, 0) })}</p>
                    <p>{p("Cobertura útil comprada: {quantity} {unit}", { quantity: displayDecimal(resultado.forro.coberturaCompra), unit: "m²" })}</p>
                  </div>
                )}
                {resultado.telhado && (
                  <div className="p-4 bg-work-positive-soft text-work-positive space-y-2">
                    <p>{p("Área da cobertura sem perda: {area} m²", { area: displayDecimal(resultado.telhado.areaCobertura) })}</p>
                    <p className="font-bold">{p(telhado.unidadeCompra === "peca" ? "Compra: {count} peças" : "Compra: {count} pacotes", { count: formatNumber(locale, resultado.telhado.unidades, 0) })}</p>
                    <p>{p("Cobertura útil comprada: {quantity} {unit}", { quantity: displayDecimal(resultado.telhado.coberturaCompra), unit: "m²" })}</p>
                  </div>
                )}
                {resultado.impermeabilizacao && (
                  <div className="p-4 bg-work-positive-soft text-work-positive space-y-2">
                    <p className="font-bold">{p(roll ? "Compra: {count} rolos" : "Compra: {count} embalagens", { count: formatNumber(locale, resultado.impermeabilizacao.embalagens, 0) })}</p>
                    <p>{p(roll ? "Cobertura útil comprada: {quantity} {unit}" : "Quantidade comprada: {quantity} {unit}", {
                      quantity: displayDecimal(resultado.impermeabilizacao.quantidadeCompra), unit: resultado.impermeabilizacao.unidadeCompra,
                    })}</p>
                  </div>
                )}
                {resultado.volumeCamada !== undefined && (
                  <div className="p-4 bg-work-positive-soft text-work-positive space-y-2">
                    <p>{p("Volume com perda: {volume} m³", { volume: displayDecimal(resultado.volumeCamada, 3) })}</p>
                    {resultado.totalSacos !== undefined && resultado.pesoCompra && <>
                      <p className="font-bold">{p("Compra: {count} sacos", { count: formatNumber(locale, resultado.totalSacos, 0) })}</p>
                      <p>{p("Peso comprado: {weight} kg", { weight: displayDecimal(resultado.pesoCompra) })}</p>
                    </>}
                  </div>
                )}
                {resultado.totalEmbalagens !== undefined && resultado.litrosCompra && (
                  <div className="p-4 bg-work-positive-soft text-work-positive space-y-2">
                    <p className="font-bold">{p("Compra: {count} embalagens", { count: formatNumber(locale, resultado.totalEmbalagens, 0) })}</p>
                    <p>{p("Volume comprado: {volume} L", { volume: displayDecimal(resultado.litrosCompra) })}</p>
                  </div>
                )}
                {resultado.totalCaixas !== undefined && resultado.areaCompra && (
                  <div className="p-4 bg-work-positive-soft text-work-positive space-y-2">
                    <p className="font-bold">{p("Compra: {count} caixas", { count: formatNumber(locale, resultado.totalCaixas, 0) })}</p>
                    <p>{p("Área comprada: {area} m²", { area: displayDecimal(resultado.areaCompra) })}</p>
                    {resultado.totalPecas !== undefined && <p className="text-sm">{p("As peças abaixo estimam a necessidade da área com perdas, não o conteúdo das caixas.")}</p>}
                  </div>
                )}
                {resultado.pastilhas?.placas !== undefined && (
                  <div className="bg-work-positive-soft p-4 text-work-positive space-y-2">
                    <p className="font-bold">{p("Estimativa: {count} placas/telas", { count: formatNumber(locale, resultado.pastilhas.placas, 0) })}</p>
                    <p className="text-sm">{p("As placas estimam a necessidade da área com perdas, não o conteúdo das caixas. Argamassa e rejunte não estão incluídos.")}</p>
                  </div>
                )}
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
