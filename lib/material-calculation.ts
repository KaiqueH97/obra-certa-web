import { calculateMoneyTotal, parseMoney } from "./money";

type Result<T> = { ok: true; value: T } | { ok: false; error: string };
export type Measurement = { altura: string; largura: string };
export type MaterialEstimate = {
  quantidade: string;
  unidade: string;
  area: string;
  impermeabilizacao?: {
    embalagens: number;
    quantidadeCompra: string;
    unidadeCompra: "m²" | "kg" | "L";
    detalhes: string;
  };
  telhado?: {
    unidades: number;
    areaCobertura: string;
    coberturaCompra: string;
    detalhes: string;
  };
  forro?: {
    unidades: number;
    coberturaCompra: string;
    detalhes: string;
  };
  revestimento?: { nome?: string; embalagens: number; pesoCompra: string; detalhes: string };
  laje?: { nome: string; volumeSemPerda: string; detalhes: string };
  epoxi?: { nome: string; kits: number; pesoCompra: string; detalhes: string };
  pisoMineral?: { nome: string; areaCompra?: string; detalhes: string };
  pisoFlexivel?: { areaCompra: string; cortes?: { faixas: number; comprimento: string }[]; detalhes: string };
  chapasParede?: { nome: string; areaChapas: string; areaCompra: string; detalhes: string };
  laminado?: { detalhes: string };
  pastilhas?: { placas?: number; detalhes: string };
  totalPecas?: number;
  totalSacos?: number;
  pesoCompra?: string;
  volumeCamada?: string;
  nomeCamada?: string;
  totalCaixas?: number;
  totalEmbalagens?: number;
  litrosCompra?: string;
  areaCompra?: string;
  precoTotalEstimado: number;
};

// Medidas não usam separador de milhar nem unidades dentro do campo.
export function parseMeasurement(input: string): number | null {
  const text = input.trim();
  if (!/^\d+(?:[.,]\d+)?$/.test(text)) return null;
  const value = Number(text.replace(",", "."));
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function calculateArea(measurements: Measurement[]): Result<number> {
  if (measurements.length === 0) return { ok: false, error: "Adicione pelo menos uma área." };
  let area = 0;
  for (const [index, measurement] of measurements.entries()) {
    const height = parseMeasurement(measurement.altura);
    const width = parseMeasurement(measurement.largura);
    if (height === null || width === null) return {
      ok: false, error: `Área ${index + 1}: informe altura e largura maiores que zero, como 3,50 ou 3.50, sem unidades ou separador de milhar.`,
    };
    area += height * width;
  }
  // Evita infinito, subfluxo e valores sem precisão para apresentação em centésimos.
  if (!Number.isFinite(area) || area > Number.MAX_SAFE_INTEGER / 100) {
    return { ok: false, error: "A área ultrapassa o intervalo calculável. Confira as medidas." };
  }
  if (area < 0.01) return { ok: false, error: "A área total deve ser de pelo menos 0,01 m²." };
  return { ok: true, value: area };
}

export function isCeramicMaterial(superficie: string, material: string): boolean {
  return (superficie === "piso" && ["Porcelanato", "Cerâmica"].includes(material)) ||
    (superficie === "revestimento" && material === "Cerâmica/Azulejo");
}

export function isLaminateMaterial(superficie: string, material: string): boolean {
  return superficie === "piso" && material === "Laminado";
}

export function isMosaicMaterial(superficie: string, material: string): boolean {
  return superficie === "revestimento" && material === "Pastilhas";
}

export function isConfigurableMortar(superficie: string, material: string): boolean {
  return superficie === "reboco" && ["Projetado", "Argamassa Polimérica"].includes(material);
}

export type MortarMode = "" | "produto" | "volume";

export function isBaggedMortar(superficie: string, material: string): boolean {
  return (superficie === "contrapiso" && ["Argamassa niveladora", "Argamassa Autonivelante"].includes(material)) ||
    (superficie === "reboco" && ["Monocapa", "Gesso"].includes(material));
}

export function isMasonryMaterial(superficie: string, material: string): boolean {
  return superficie === "parede" && ["Bloco cerâmico", "Bloco de concreto", "Tijolo ecológico", "Tijolinho maciço"].includes(material);
}

// Remove apenas ruído binário perto de inteiros antes de arredondar para compra.
function purchaseCeil(value: number): number {
  const nearest = Math.round(value);
  return nearest > 0 && Math.abs(value - nearest) <= Number.EPSILON * Math.max(1, Math.abs(value)) * 4
    ? nearest : Math.ceil(value);
}

export function isAppliedCoating(superficie: string, material: string): boolean {
  return superficie === "revestimento" && ["Textura tradicional", "Textura Projetada", "Monocapa", "Massa Corrida"].includes(material);
}

export type CoatingInput = {
  tipo: "consumo_total" | "rendimento_acabado" | "consumo_espessura";
  valor: string;
  pesoEmbalagem: string;
  espessura: string;
  perda: string;
};

export function isWallBoardMaterial(superficie: string, material: string): boolean {
  return superficie === "parede" && ["Drywall", "Placa Cimentícia"].includes(material);
}

export function isFlexibleFloor(superficie: string, material: string): boolean {
  return superficie === "piso" && ["Vinílico", "Emborrachado"].includes(material);
}

export function isMineralFloor(superficie: string, material: string): boolean {
  return superficie === "piso" && ["Cimentício", "Pedras Naturais"].includes(material);
}

export function isEpoxyFloor(superficie: string, material: string): boolean {
  return superficie === "piso" && material === "Epóxi (Porcelanato Líquido)";
}

export type EpoxyInput = {
  tipo: "" | "total" | "espessura";
  consumo: string;
  espessura: string;
  pesoKit: string;
  perda: string;
};

export type MineralFloorInput = {
  formato: "" | "peca" | "embalagem" | "area" | "moldado";
  cobertura: string;
  espessura: string;
  perda: string;
};

export type FlexibleFloorInput = {
  formato: "" | "caixa" | "manta";
  cobertura: string;
  perda: string;
  largura: string;
  larguraUtil: string;
  sobraCm: string;
};

export type WallBoardInput = {
  faces: "" | "1" | "2";
  camadas: string;
  cobertura: string;
  perda: string;
};

export type SlabInput = {
  espessura: string;
  consumo: string;
  unidadeConsumo: "m3" | "L";
  perda: string;
};

export type CeilingInput = {
  unidadeCompra: "peca" | "pacote";
  cobertura: string;
  perda: string;
};

export type RoofInput = {
  medicao: "" | "horizontal" | "inclinada";
  inclinacao: string;
  tipoRendimento: "cobertura" | "consumo";
  rendimento: string;
  unidadeCompra: "peca" | "pacote";
  perda: string;
};

export type WaterproofingInput = {
  coberturaRolo: string;
  consumo: string;
  unidade: "kg" | "L";
  conteudo: string;
  perda: string;
};

export function calculateMaterial(input: {
  modoArgamassa?: MortarMode;
  epoxi?: EpoxyInput;
  pisoMineral?: MineralFloorInput;
  pisoFlexivel?: FlexibleFloorInput;
  chapasParede?: WallBoardInput;
  revestimento?: CoatingInput;
  impermeabilizacao?: WaterproofingInput;
  telhado?: RoofInput;
  forro?: CeilingInput;
  laje?: SlabInput;
  material: string;
  alturaBloco?: string;
  comprimentoBloco?: string;
  juntaMm?: string;
  perdaAlvenaria?: string;
  espessuraCm?: string;
  perdaCamada?: string;
  consumoCamada?: string;
  pesoSaco?: string;
  rendimentoEmbalagem?: string;
  litrosEmbalagem?: string;
  tipoRendimento?: "acabado" | "demao";
  demaos?: string;
  margemPerda?: string;
  coberturaCaixa?: string;
  coberturaPlaca?: string;
  unidadePreco?: "m2" | "caixa";
  superficie: string;
  medidas: Measurement[];
  comprimentoPiso: string;
  larguraPiso: string;
  precoUnitario: string;
}): Result<MaterialEstimate> {
  const area = calculateArea(input.medidas);
  if (!area.ok) return area;
  if (isEpoxyFloor(input.superficie, input.material)) {
    const config = input.epoxi;
    if (!config || !["total", "espessura"].includes(config.tipo)) return { ok: false, error: "Selecione o tipo de consumo da resina epóxi." };
    const consumption = parseMeasurement(config.consumo);
    const kitWeight = parseMeasurement(config.pesoKit);
    if (consumption === null) return { ok: false, error: "Informe o consumo de resina e endurecedor maior que zero." };
    if (kitWeight === null) return { ok: false, error: "Informe o peso total do kit de resina e endurecedor em kg, maior que zero." };
    const thickness = config.tipo === "espessura" ? parseMeasurement(config.espessura) : 1;
    if (thickness === null) return { ok: false, error: "Informe a espessura da camada epóxi em milímetros, maior que zero." };
    const lossText = config.perda.trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    const weight = area.value * consumption * thickness * (1 + loss / 100);
    const kits = purchaseCeil(weight / kitWeight);
    const purchaseWeight = kits * kitWeight;
    if (!Number.isFinite(weight) || weight < 0.01 || weight > Number.MAX_SAFE_INTEGER / 100 || !Number.isSafeInteger(kits) || kits < 1 ||
        !Number.isFinite(purchaseWeight) || purchaseWeight > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "Não foi possível estimar os kits de epóxi. Confira área, consumo, espessura e peso." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `Preço por kit: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, kits);
    if (!cost.ok) return cost;
    const decimal = (value: number) => value.toFixed(2).replace(".", ",");
    const precise = (value: number) => String(value).replace(".", ",");
    const premise = config.tipo === "espessura" ? `${precise(consumption)} kg/m²/mm; espessura: ${precise(thickness)} mm`
      : `${precise(consumption)} kg/m² total para todas as camadas do produto`;
    return { ok: true, value: {
      quantidade: decimal(weight), unidade: "kg estimados", area: decimal(area.value), precoTotalEstimado: cost.value,
      epoxi: { nome: "Resina e endurecedor para piso epóxi", kits, pesoCompra: decimal(purchaseWeight),
        detalhes: `área: ${decimal(area.value)} m²; consumo de resina e endurecedor: ${premise}; perda: ${precise(loss)}%; ${kits} kits de ${precise(kitWeight)} kg; compra: ${decimal(purchaseWeight)} kg` },
    } };
  }
  if (isMineralFloor(input.superficie, input.material)) {
    const config = input.pisoMineral;
    if (!config || !["peca", "embalagem", "area", "moldado"].includes(config.formato) ||
        (config.formato === "moldado" && input.material !== "Cimentício")) {
      return { ok: false, error: "Selecione um formato válido para o piso cimentício ou pedra natural." };
    }
    const lossText = config.perda.trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    const targetArea = area.value * (1 + loss / 100);
    const decimal = (value: number, precision = 2) => value.toFixed(precision).replace(".", ",");
    let quantity = targetArea;
    let purchasedArea: number | undefined = targetArea;
    let unit = "m² estimados";
    let priceLabel = "Preço por m²";
    let premise = "estimativa por m², sem arredondamento por embalagem";
    let precision = 2;
    let name = input.material;
    if (config.formato === "moldado") {
      const thickness = parseMeasurement(config.espessura);
      if (thickness === null) return { ok: false, error: "Informe a espessura do piso moldado em cm, maior que zero." };
      quantity = targetArea * thickness / 100;
      purchasedArea = undefined;
      unit = "m³ de mistura estimados";
      priceLabel = "Preço por m³";
      precision = 3;
      name = "Mistura para piso cimentício moldado";
      premise = `mistura completa; espessura: ${String(thickness).replace(".", ",")} cm`;
    } else if (config.formato !== "area") {
      const coverage = parseMeasurement(config.cobertura);
      if (coverage === null) return { ok: false, error: "Informe a cobertura da peça ou embalagem em m², maior que zero." };
      quantity = purchaseCeil(targetArea / coverage);
      if (!Number.isSafeInteger(quantity)) return { ok: false, error: "Não foi possível estimar a compra do piso. Confira a cobertura." };
      purchasedArea = quantity * coverage;
      unit = config.formato === "peca" ? "peças" : "embalagens";
      priceLabel = config.formato === "peca" ? "Preço por unidade" : "Preço por embalagem";
      precision = 0;
      premise = `compra por ${config.formato === "peca" ? "peça" : "embalagem"}; cobertura: ${String(coverage).replace(".", ",")} m²`;
    }
    if (!Number.isFinite(targetArea) || targetArea > Number.MAX_SAFE_INTEGER / 100 ||
        !Number.isFinite(quantity) || quantity < (precision === 3 ? 0.001 : 0.01) || quantity > Number.MAX_SAFE_INTEGER / 10 ** precision ||
        (purchasedArea !== undefined && (!Number.isFinite(purchasedArea) || purchasedArea > Number.MAX_SAFE_INTEGER / 100))) {
      return { ok: false, error: "Não foi possível estimar a compra do piso. Confira área, espessura e cobertura." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `${priceLabel}: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, quantity);
    if (!cost.ok) return cost;
    return { ok: true, value: {
      quantidade: decimal(quantity, precision), unidade: unit, area: decimal(area.value), precoTotalEstimado: cost.value,
      pisoMineral: { nome: name, areaCompra: purchasedArea === undefined ? undefined : decimal(purchasedArea),
        detalhes: `área: ${decimal(area.value)} m²; perda: ${String(loss).replace(".", ",") }%; ${premise}${purchasedArea === undefined ? "" : `; área para compra: ${decimal(purchasedArea)} m²`}` },
    } };
  }
  if (isFlexibleFloor(input.superficie, input.material)) {
    const config = input.pisoFlexivel;
    if (!config || !["caixa", "manta"].includes(config.formato)) return { ok: false, error: "Selecione o formato de compra do piso." };
    const decimal = (value: number) => value.toFixed(2).replace(".", ",");
    let quantity: number;
    let purchased: number;
    let details: string;
    let cuts: { faixas: number; comprimento: string }[] | undefined;
    if (config.formato === "caixa") {
      const coverage = parseMeasurement(config.cobertura);
      if (coverage === null) return { ok: false, error: "Informe uma cobertura por caixa maior que zero, em m²." };
      const lossText = config.perda.trim();
      const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
      if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
      quantity = purchaseCeil(area.value * (1 + loss / 100) / coverage);
      purchased = quantity * coverage;
      if (!Number.isSafeInteger(quantity)) return { ok: false, error: "Não foi possível estimar as caixas. Confira a cobertura." };
      details = `caixas; cobertura: ${String(coverage).replace(".", ",")} m²/caixa; perda: ${String(loss).replace(".", ",")}%`;
    } else {
      const width = parseMeasurement(config.largura);
      const usefulWidth = parseMeasurement(config.larguraUtil);
      if (width === null || usefulWidth === null || usefulWidth > width) return { ok: false, error: "Informe larguras da manta maiores que zero. A largura útil não pode superar a largura comprada." };
      const trimText = config.sobraCm.trim();
      const trim = /^\d+(?:[.,]\d+)?$/.test(trimText) ? Number(trimText.replace(",", ".")) : NaN;
      if (!Number.isFinite(trim) || trim < 0 || trim > 1000) return { ok: false, error: "Informe a sobra total por faixa entre 0 e 1000 cm." };
      quantity = 0;
      cuts = [];
      for (const measurement of input.medidas) {
        // A área já validou as medidas. Não reutiliza retalhos entre retângulos.
        const strips = purchaseCeil(parseMeasurement(measurement.largura)! / usefulWidth);
        const length = purchaseCeil((parseMeasurement(measurement.altura)! + trim / 100) * 100) / 100;
        if (!Number.isSafeInteger(strips) || strips < 1 || !Number.isFinite(length) || length <= 0) {
          return { ok: false, error: "Não foi possível estimar as faixas. Confira medidas e largura útil." };
        }
        quantity += strips * length;
        cuts.push({ faixas: strips, comprimento: decimal(length) });
      }
      // Compra em centímetros inteiros, evitando subestimar a metragem exibida.
      quantity = purchaseCeil(quantity * 100) / 100;
      purchased = quantity * width;
      details = `manta por metro linear; largura comprada: ${String(width).replace(".", ",")} m; largura útil: ${String(usefulWidth).replace(".", ",")} m; sobra total por faixa: ${String(trim).replace(".", ",")} cm; cortes: ${cuts.map((cut, index) => `área ${index + 1}: ${cut.faixas} faixas de ${cut.comprimento} m`).join(" / ")}`;
    }
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > Number.MAX_SAFE_INTEGER / 100 ||
        !Number.isFinite(purchased) || purchased > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "A compra do piso ultrapassa o intervalo calculável. Confira os dados." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `${config.formato === "caixa" ? "Preço por caixa" : "Preço por metro linear"}: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, quantity);
    if (!cost.ok) return cost;
    return { ok: true, value: {
      quantidade: config.formato === "caixa" ? String(quantity) : decimal(quantity),
      unidade: config.formato === "caixa" ? "caixas" : "m lineares", area: decimal(area.value), precoTotalEstimado: cost.value,
      pisoFlexivel: { areaCompra: decimal(purchased), cortes: cuts, detalhes: `área: ${decimal(area.value)} m²; ${details}; compra: ${decimal(purchased)} m²` },
    } };
  }
  if (isWallBoardMaterial(input.superficie, input.material)) {
    const config = input.chapasParede;
    if (!config || !["1", "2"].includes(config.faces)) return { ok: false, error: "Selecione um ou dois lados da parede para revestir." };
    const layersText = config.camadas.trim();
    const layers = /^\d+$/.test(layersText) ? Number(layersText) : NaN;
    if (!Number.isSafeInteger(layers) || layers < 1 || layers > 10) return { ok: false, error: "Informe de 1 a 10 camadas inteiras de chapas por lado." };
    const coverage = parseMeasurement(config.cobertura);
    if (coverage === null) return { ok: false, error: "Informe a cobertura de uma chapa em m², maior que zero." };
    const lossText = config.perda.trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    const boardArea = area.value * Number(config.faces) * layers * (1 + loss / 100);
    const boards = purchaseCeil(boardArea / coverage);
    const purchased = boards * coverage;
    if (!Number.isFinite(boardArea) || boardArea > Number.MAX_SAFE_INTEGER / 100 || !Number.isSafeInteger(boards) || boards < 1 ||
        !Number.isFinite(purchased) || purchased > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "Não foi possível estimar as chapas da parede. Confira área, camadas e cobertura." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `Preço por chapa: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, boards);
    if (!cost.ok) return cost;
    const decimal = (value: number) => value.toFixed(2).replace(".", ",");
    return { ok: true, value: {
      quantidade: String(boards), unidade: "chapas", area: decimal(area.value), precoTotalEstimado: cost.value,
      chapasParede: { nome: `Chapas para parede — ${input.material}`, areaChapas: decimal(boardArea), areaCompra: decimal(purchased),
        detalhes: `área da parede medida uma vez: ${decimal(area.value)} m²; lados: ${config.faces}; camadas por lado: ${layers}; cobertura por chapa: ${String(coverage).replace(".", ",")} m²; perda: ${String(loss).replace(".", ",") }%; área de chapas com perda: ${decimal(boardArea)} m²; compra: ${decimal(purchased)} m²` },
    } };
  }
  const configurableMortar = isConfigurableMortar(input.superficie, input.material);
  if (configurableMortar && (input.modoArgamassa !== "produto" && input.modoArgamassa !== "volume" ||
      input.modoArgamassa === "volume" && input.material !== "Projetado")) {
    return { ok: false, error: "Selecione um fornecimento válido para a argamassa de reboco." };
  }
  if (isAppliedCoating(input.superficie, input.material) || (configurableMortar && input.modoArgamassa === "produto")) {
    const config = input.revestimento;
    if (!config || !["consumo_total", "rendimento_acabado", "consumo_espessura"].includes(config.tipo)) {
      return { ok: false, error: "Informe o consumo ou rendimento do revestimento." };
    }
    const value = parseMeasurement(config.valor);
    const pack = parseMeasurement(config.pesoEmbalagem);
    if (value === null) return { ok: false, error: "Informe um consumo ou rendimento maior que zero." };
    if (pack === null) return { ok: false, error: "Informe o peso da embalagem em kg, maior que zero." };
    const thickness = config.tipo === "consumo_espessura" ? parseMeasurement(config.espessura) : 1;
    if (thickness === null) return { ok: false, error: "Informe a espessura do revestimento em cm, maior que zero." };
    const lossText = config.perda.trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    const net = config.tipo === "rendimento_acabado" ? area.value / value * pack : area.value * value * thickness;
    const weight = net * (1 + loss / 100);
    const packs = purchaseCeil(weight / pack);
    const purchased = packs * pack;
    if (!Number.isFinite(weight) || weight < 0.01 || weight > Number.MAX_SAFE_INTEGER / 100 ||
        !Number.isSafeInteger(packs) || packs < 1 || !Number.isFinite(purchased) || purchased > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "Não foi possível estimar o revestimento. Confira consumo, área e embalagem." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `Preço por embalagem: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, packs);
    if (!cost.ok) return cost;
    const decimal = (number: number) => number.toFixed(2).replace(".", ",");
    const precise = (number: number) => String(number).replace(".", ",");
    const premise = config.tipo === "rendimento_acabado" ? `rendimento acabado: ${precise(value)} m²/embalagem`
      : config.tipo === "consumo_espessura" ? `consumo: ${precise(value)} kg/m²/cm; espessura: ${precise(thickness)} cm`
      : `consumo total: ${precise(value)} kg/m²`;
    return { ok: true, value: {
      quantidade: decimal(weight), unidade: "kg estimados", area: decimal(area.value), precoTotalEstimado: cost.value,
      revestimento: { nome: configurableMortar ? `Argamassa para reboco — ${input.material}` : undefined, embalagens: packs, pesoCompra: decimal(purchased),
        detalhes: `${packs} embalagens de ${precise(pack)} kg; compra: ${decimal(purchased)} kg; área: ${decimal(area.value)} m²; ${premise}; margem adicional: ${precise(loss)}%` },
    } };
  }
  if (input.superficie === "laje") {
    if (!["Concreto armado", "Lajota cerâmica", "Pré-moldada (treliçada)", "EPS (Isopor)", "Laje Maciça"].includes(input.material)) {
      return { ok: false, error: "Selecione uma superfície e um material válidos." };
    }
    const config = input.laje;
    if (!config) return { ok: false, error: "Informe os dados de concreto definidos para a laje." };
    const solid = input.material === "Laje Maciça";
    const value = parseMeasurement(solid ? config.espessura : config.consumo);
    if (value === null) return { ok: false, error: solid
      ? "Informe a espessura da laje maciça em centímetros, maior que zero."
      : "Informe o consumo de concreto por m² do projeto, maior que zero." };
    if (!solid && !["m3", "L"].includes(config.unidadeConsumo)) return { ok: false, error: "Selecione a unidade do consumo de concreto." };
    const lossText = config.perda.trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    const factor = solid ? value / 100 : config.unidadeConsumo === "L" ? value / 1000 : value;
    const netVolume = area.value * factor;
    const volume = netVolume * (1 + loss / 100);
    if (!Number.isFinite(netVolume) || netVolume < 0.001 || !Number.isFinite(volume) || volume > Number.MAX_SAFE_INTEGER / 1000) {
      return { ok: false, error: "Não foi possível estimar o concreto da laje. Confira área, espessura ou consumo." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `Preço por m³: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, volume);
    if (!cost.ok) return cost;
    const decimal = (number: number, precision = 3) => number.toFixed(precision).replace(".", ",");
    const premise = solid ? `espessura uniforme: ${String(value).replace(".", ",")} cm`
      : `consumo de concreto in loco do projeto: ${String(value).replace(".", ",")} ${config.unidadeConsumo === "L" ? "L" : "m³"}/m²`;
    return { ok: true, value: {
      area: decimal(area.value, 2), quantidade: decimal(volume), unidade: "m³ de concreto estimados", precoTotalEstimado: cost.value,
      laje: { nome: `Concreto para laje — ${input.material}`, volumeSemPerda: decimal(netVolume),
        detalhes: `sistema: ${input.material}; área: ${decimal(area.value, 2)} m²; ${premise}; volume sem perda: ${decimal(netVolume)} m³; margem adicional: ${String(loss).replace(".", ",") }%` },
    } };
  }
  if (input.superficie === "forro") {
    const config = input.forro;
    if (!config || !["peca", "pacote"].includes(config.unidadeCompra)) {
      return { ok: false, error: "Informe a unidade de compra e a cobertura útil do forro." };
    }
    const coverage = parseMeasurement(config.cobertura);
    if (coverage === null) return { ok: false, error: "Informe uma cobertura útil do forro maior que zero, em m² por peça ou pacote." };
    const lossText = config.perda.trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    const quantity = area.value * (1 + loss / 100);
    const units = purchaseCeil(quantity / coverage);
    const purchased = units * coverage;
    if (!Number.isFinite(quantity) || quantity > Number.MAX_SAFE_INTEGER / 100 || !Number.isSafeInteger(units) || units <= 0 ||
        !Number.isFinite(purchased) || purchased > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "Não foi possível estimar o forro. Confira medidas e cobertura útil." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `Preço por unidade de compra: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, units);
    if (!cost.ok) return cost;
    const decimal = (value: number) => value.toFixed(2).replace(".", ",");
    return { ok: true, value: {
      area: decimal(area.value), quantidade: decimal(quantity), unidade: "m² com margem adicional", precoTotalEstimado: cost.value,
      forro: { unidades: units, coberturaCompra: decimal(purchased),
        detalhes: `${units} ${config.unidadeCompra === "peca" ? "peças" : "pacotes"}; área do forro: ${decimal(area.value)} m²; cobertura útil: ${String(coverage).replace(".", ",")} m²/unidade de compra; margem adicional: ${String(loss).replace(".", ",") }%; cobertura útil comprada: ${decimal(purchased)} m²; uma camada` },
    } };
  }
  if (input.superficie === "telhado") {
    const config = input.telhado;
    if (!config || !["horizontal", "inclinada"].includes(config.medicao)) {
      return { ok: false, error: "Informe se as medidas do telhado são horizontais ou inclinadas." };
    }
    let slope = 0;
    if (config.medicao === "horizontal") {
      const text = config.inclinacao.trim();
      slope = /^\d+(?:[.,]\d+)?$/.test(text) ? Number(text.replace(",", ".")) : NaN;
      if (!Number.isFinite(slope) || slope < 0) return { ok: false, error: "Informe a inclinação em porcentagem, maior ou igual a zero." };
    }
    const lossText = config.perda.trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    const yieldValue = parseMeasurement(config.rendimento);
    if (yieldValue === null || !["cobertura", "consumo"].includes(config.tipoRendimento) || !["peca", "pacote"].includes(config.unidadeCompra)) {
      return { ok: false, error: "Informe um rendimento válido e a unidade de compra do telhado." };
    }
    const roofArea = area.value * Math.hypot(1, slope / 100);
    const quantity = roofArea * (1 + loss / 100);
    const coverage = config.tipoRendimento === "cobertura" ? yieldValue : 1 / yieldValue;
    const units = purchaseCeil(quantity / coverage);
    const purchased = units * coverage;
    if (!Number.isFinite(roofArea) || !Number.isFinite(quantity) || quantity > Number.MAX_SAFE_INTEGER / 100 ||
        !Number.isFinite(coverage) || coverage <= 0 || !Number.isSafeInteger(units) || units <= 0 ||
        !Number.isFinite(purchased) || purchased > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "Não foi possível estimar o telhado. Confira medidas, inclinação e rendimento." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `Preço por unidade de compra: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, units);
    if (!cost.ok) return cost;
    const decimal = (value: number) => value.toFixed(2).replace(".", ",");
    const purchaseUnit = config.unidadeCompra === "peca" ? "peças" : "pacotes";
    return { ok: true, value: {
      area: decimal(area.value), quantidade: decimal(quantity), unidade: "m² com margem adicional", precoTotalEstimado: cost.value,
      telhado: { unidades: units, areaCobertura: decimal(roofArea), coberturaCompra: decimal(purchased),
        detalhes: `${units} ${purchaseUnit}; medidas ${config.medicao === "horizontal" ? `horizontais; inclinação: ${String(slope).replace(".", ",")}%` : "inclinadas"}; área informada: ${decimal(area.value)} m²; área da cobertura: ${decimal(roofArea)} m²; rendimento: ${String(yieldValue).replace(".", ",")} ${config.tipoRendimento === "cobertura" ? "m²/unidade de compra" : "unidades de compra/m²"}; margem adicional: ${String(loss).replace(".", ",") }%; cobertura útil comprada: ${decimal(purchased)} m²` },
    } };
  }
  if (input.superficie === "impermeabilizacao") {
    if (!["Manta Asfáltica", "Manta Líquida", "Argamassa Polimérica", "Emulsão Asfáltica"].includes(input.material)) {
      return { ok: false, error: "Selecione uma superfície e um material válidos." };
    }
    const config = input.impermeabilizacao;
    if (!config) return { ok: false, error: "Informe os dados da embalagem de impermeabilizante." };
    const lossText = config.perda.trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    const roll = input.material === "Manta Asfáltica";
    const coverage = parseMeasurement(config.coberturaRolo);
    const consumption = parseMeasurement(config.consumo);
    const content = parseMeasurement(config.conteudo);
    if (roll && coverage === null) return { ok: false, error: "Informe a cobertura útil por rolo em m², maior que zero." };
    if (!roll && (consumption === null || content === null || !["kg", "L"].includes(config.unidade))) {
      return { ok: false, error: "Informe consumo total e conteúdo da embalagem maiores que zero, na mesma unidade (kg ou L)." };
    }
    const quantity = area.value * (1 + loss / 100) * (roll ? 1 : consumption!);
    const packageContent = roll ? coverage! : content!;
    const packages = purchaseCeil(quantity / packageContent);
    const purchased = packages * packageContent;
    if (!Number.isFinite(quantity) || quantity < 0.01 || !Number.isSafeInteger(packages) || packages <= 0 ||
        !Number.isFinite(purchased) || purchased > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "Não foi possível estimar o impermeabilizante. Confira consumo e embalagem." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `${roll ? "Preço por rolo" : "Preço por embalagem"}: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, packages);
    if (!cost.ok) return cost;
    const unit = roll ? "m²" : config.unidade;
    const purchasedText = purchased.toFixed(2).replace(".", ",");
    const details = roll
      ? `${packages} rolos; cobertura útil por rolo: ${String(coverage).replace(".", ",")} m²; cobertura útil comprada: ${purchasedText} m²`
      : `${packages} embalagens de ${String(content).replace(".", ",")} ${unit}; compra: ${purchasedText} ${unit}; consumo total: ${String(consumption).replace(".", ",")} ${unit}/m²`;
    return { ok: true, value: {
      area: area.value.toFixed(2).replace(".", ","), quantidade: quantity.toFixed(2).replace(".", ","),
      unidade: roll ? "m² com margem adicional" : unit === "kg" ? "kg estimados" : "L estimados",
      precoTotalEstimado: cost.value,
      impermeabilizacao: { embalagens: packages, quantidadeCompra: purchasedText, unidadeCompra: unit,
        detalhes: `${details}; área: ${area.value.toFixed(2).replace(".", ",")} m²; margem adicional: ${String(loss).replace(".", ",")}%` },
    } };
  }
  if (isMasonryMaterial(input.superficie, input.material)) {
    const height = parseMeasurement(input.alturaBloco ?? "");
    const length = parseMeasurement(input.comprimentoBloco ?? "");
    if (height === null || length === null) return { ok: false, error: "Informe altura e comprimento da face da peça em centímetros, maiores que zero." };
    const jointText = (input.juntaMm ?? "").trim();
    const joint = /^\d+(?:[.,]\d+)?$/.test(jointText) ? Number(jointText.replace(",", ".")) : NaN;
    if (!Number.isFinite(joint) || joint < 0) return { ok: false, error: "Informe a junta em milímetros, maior ou igual a zero." };
    const lossText = (input.perdaAlvenaria ?? "0").trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    // Área modular da face assentada: junta uniforme horizontal e vertical.
    const moduleArea = (height / 100 + joint / 1000) * (length / 100 + joint / 1000);
    const pieces = purchaseCeil(area.value / moduleArea * (1 + loss / 100));
    if (!Number.isFinite(moduleArea) || moduleArea <= 0 || !Number.isSafeInteger(pieces) || pieces <= 0) {
      return { ok: false, error: "Não foi possível estimar os blocos. Confira dimensões e junta." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `Preço por unidade: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, pieces);
    if (!cost.ok) return cost;
    return { ok: true, value: {
      area: area.value.toFixed(2).replace(".", ","), quantidade: String(pieces),
      unidade: "unidades estimadas", precoTotalEstimado: cost.value,
    } };
  }
  if (input.superficie === "contrapiso" || input.superficie === "reboco") {
    const thickness = parseMeasurement(input.espessuraCm ?? "");
    if (thickness === null) return { ok: false, error: "Informe uma espessura maior que zero, em centímetros." };
    const lossText = (input.perdaCamada ?? "0").trim();
    const loss = /^\d+(?:[.,]\d+)?$/.test(lossText) ? Number(lossText.replace(",", ".")) : NaN;
    if (!Number.isFinite(loss) || loss < 0 || loss > 100) return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    const volume = area.value * (thickness / 100) * (1 + loss / 100);
    if (!Number.isFinite(volume) || volume < 0.001 || volume > Number.MAX_SAFE_INTEGER / 1000) {
      return { ok: false, error: "Não foi possível estimar a camada. Confira as medidas e a espessura." };
    }
    const bagged = isBaggedMortar(input.superficie, input.material);
    let quantity = volume;
    let bags: number | undefined;
    let purchaseWeight: number | undefined;
    if (bagged) {
      const consumption = parseMeasurement(input.consumoCamada ?? "");
      const bagWeight = parseMeasurement(input.pesoSaco ?? "");
      if (consumption === null || bagWeight === null) return { ok: false, error: "Informe consumo em kg/m²/cm e peso do saco em kg, maiores que zero." };
      quantity = area.value * thickness * consumption * (1 + loss / 100);
      bags = purchaseCeil(quantity / bagWeight);
      purchaseWeight = bags * bagWeight;
      if (!Number.isFinite(quantity) || quantity < 0.01 || !Number.isSafeInteger(bags) || bags <= 0 ||
          !Number.isFinite(purchaseWeight) || purchaseWeight > Number.MAX_SAFE_INTEGER / 100) {
        return { ok: false, error: "Não foi possível estimar os sacos. Confira consumo e embalagem." };
      }
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `${bagged ? "Preço por saco" : "Preço por m³"}: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, bags ?? volume);
    if (!cost.ok) return cost;
    return { ok: true, value: {
      area: area.value.toFixed(2).replace(".", ","), quantidade: quantity.toFixed(bagged ? 2 : 3).replace(".", ","),
      unidade: bagged ? "kg estimados" : "m³ estimados", totalSacos: bags,
      pesoCompra: purchaseWeight?.toFixed(2).replace(".", ","),
      nomeCamada: !bagged ? (input.superficie === "contrapiso" && input.material === "Cimento" ? "Mistura para contrapiso"
        : input.superficie === "reboco" ? (input.material === "Projetado" ? "Mistura para reboco projetado" : "Mistura para reboco tradicional") : undefined) : undefined,
      volumeCamada: volume.toFixed(3).replace(".", ","), precoTotalEstimado: cost.value,
    } };
  }
  if (input.superficie === "pintura") {
    const coverage = parseMeasurement(input.rendimentoEmbalagem ?? "");
    const volume = parseMeasurement(input.litrosEmbalagem ?? "");
    if (coverage === null || volume === null) return { ok: false, error: "Informe o rendimento em m² e o volume em litros da mesma embalagem, maiores que zero." };
    if (input.tipoRendimento !== "acabado" && input.tipoRendimento !== "demao") return { ok: false, error: "Selecione o tipo de rendimento da tinta." };
    const coatsText = (input.demaos ?? "").trim();
    const coats = input.tipoRendimento === "acabado" ? 1 : /^\d+$/.test(coatsText) ? Number(coatsText) : NaN;
    if (!Number.isSafeInteger(coats) || coats < 1 || coats > 100) return { ok: false, error: "Informe um número inteiro de demãos entre 1 e 100." };
    const packagesNeeded = (area.value / coverage) * coats;
    const packages = purchaseCeil(packagesNeeded);
    const liters = packagesNeeded * volume;
    const purchaseLiters = packages * volume;
    if (!Number.isSafeInteger(packages) || packages <= 0 || !Number.isFinite(liters) || liters < 0.01 ||
        !Number.isFinite(purchaseLiters) || purchaseLiters > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "Não foi possível estimar a tinta. Confira área, rendimento e volume da embalagem." };
    }
    const price = parseMoney(input.precoUnitario, { allowEmpty: true });
    if (!price.ok) return { ok: false, error: `Preço por embalagem: ${price.error}` };
    const cost = calculateMoneyTotal(price.cents, packages);
    if (!cost.ok) return cost;
    return { ok: true, value: {
      area: area.value.toFixed(2).replace(".", ","), quantidade: liters.toFixed(2).replace(".", ","),
      unidade: "L estimados", totalEmbalagens: packages,
      litrosCompra: purchaseLiters.toFixed(2).replace(".", ","), precoTotalEstimado: cost.value,
    } };
  }
  let quantity = area.value;
  let unit = "m²";
  switch (input.superficie) {
    case "piso":
      quantity *= 1.10;
      unit = "m² (já c/ 10% de quebra)";
      break;
    case "parede": case "revestimento": break;
    default: return { ok: false, error: "Selecione uma superfície válida." };
  }
  const ceramic = isCeramicMaterial(input.superficie, input.material);
  const mosaic = isMosaicMaterial(input.superficie, input.material);
  const laminate = isLaminateMaterial(input.superficie, input.material);
  const boxed = ceramic || mosaic || laminate;
  if (boxed) {
    const text = (input.margemPerda ?? "10").trim();
    const margin = /^\d+(?:[.,]\d+)?$/.test(text) ? Number(text.replace(",", ".")) : NaN;
    if (!Number.isFinite(margin) || margin < 0 || margin > 100) {
      return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    }
    quantity = area.value * (1 + margin / 100);
    unit = margin === 10 && !laminate ? "m² (já c/ 10% de quebra)" : `m² (perda de ${margin}%)`;
  }
  if (!Number.isFinite(quantity) || quantity > Number.MAX_SAFE_INTEGER / 100) {
    return { ok: false, error: "A quantidade ultrapassa o intervalo calculável. Confira as medidas." };
  }

  let pieces: number | undefined;
  if (ceramic && (input.comprimentoPiso.trim() || input.larguraPiso.trim())) {
    const length = parseMeasurement(input.comprimentoPiso);
    const width = parseMeasurement(input.larguraPiso);
    if (length === null || width === null) return {
      ok: false, error: "Informe as duas dimensões da peça em centímetros, maiores que zero, ou deixe ambas vazias.",
    };
    const pieceArea = (length / 100) * (width / 100);
    pieces = purchaseCeil(quantity / pieceArea);
    if (!Number.isFinite(pieceArea) || pieceArea <= 0 || !Number.isSafeInteger(pieces) || pieces <= 0) {
      return { ok: false, error: "Não foi possível estimar as peças. Confira suas dimensões." };
    }
  }

  let sheets: number | undefined;
  let sheetCoverage: number | null = null;
  if (mosaic && input.coberturaPlaca?.trim()) {
    sheetCoverage = parseMeasurement(input.coberturaPlaca);
    if (sheetCoverage === null) return { ok: false, error: "Informe uma cobertura por placa/tela maior que zero, em m²." };
    sheets = purchaseCeil(quantity / sheetCoverage);
    if (!Number.isSafeInteger(sheets) || sheets <= 0) return { ok: false, error: "Não foi possível estimar as placas. Confira a cobertura." };
  }

  let boxes: number | undefined;
  let purchaseArea = quantity;
  if (boxed && input.coberturaCaixa?.trim()) {
    const coverage = parseMeasurement(input.coberturaCaixa);
    if (coverage === null) return { ok: false, error: "Informe uma cobertura por caixa maior que zero, em m²." };
    boxes = purchaseCeil(quantity / coverage);
    purchaseArea = boxes * coverage;
    if (!Number.isSafeInteger(boxes) || boxes <= 0 || !Number.isFinite(purchaseArea) || purchaseArea > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "Não foi possível estimar as caixas. Confira a cobertura." };
    }
  }
  const byBox = boxed && input.unidadePreco === "caixa";
  if (byBox && boxes === undefined) return { ok: false, error: "Informe a cobertura por caixa para calcular o preço por caixa." };
  const price = parseMoney(input.precoUnitario, { allowEmpty: true });
  if (!price.ok) return { ok: false, error: `${byBox ? "Preço por caixa" : "Preço por m²"}: ${price.error}` };
  const cost = calculateMoneyTotal(price.cents, byBox ? boxes! : purchaseArea);
  if (!cost.ok) return cost;
  return { ok: true, value: {
    quantidade: quantity.toFixed(2).replace(".", ","),
    unidade: unit,
    area: area.value.toFixed(2).replace(".", ","),
    laminado: laminate ? {
      detalhes: `área: ${area.value.toFixed(2).replace(".", ",")} m²; perda: ${(input.margemPerda ?? "10").trim().replace(".", ",")}%${boxes === undefined ? "; estimativa por área, sem caixas" : `; cobertura por caixa: ${String(parseMeasurement(input.coberturaCaixa!)).replace(".", ",")} m²`}`,
    } : undefined,
    pastilhas: mosaic ? { placas: sheets,
      detalhes: `área: ${area.value.toFixed(2).replace(".", ",")} m²; perda: ${(input.margemPerda ?? "10").trim().replace(".", ",")}%${sheets === undefined ? "" : `; ~${sheets} placas/telas; cobertura por placa/tela: ${String(sheetCoverage).replace(".", ",")} m²`}${boxes === undefined ? "" : `; cobertura por caixa: ${String(parseMeasurement(input.coberturaCaixa!)).replace(".", ",")} m²`}`,
    } : undefined,
    totalPecas: pieces,
    totalCaixas: boxes,
    areaCompra: boxes === undefined ? undefined : purchaseArea.toFixed(2).replace(".", ","),
    precoTotalEstimado: cost.value,
  } };
}
