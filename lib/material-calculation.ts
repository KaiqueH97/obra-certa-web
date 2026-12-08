import { calculateMoneyTotal, parseMoney } from "./money";

type Result<T> = { ok: true; value: T } | { ok: false; error: string };
export type Measurement = { altura: string; largura: string };
export type MaterialEstimate = {
  quantidade: string;
  unidade: string;
  area: string;
  totalPecas?: number;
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

// Remove apenas ruído binário perto de inteiros antes de arredondar para compra.
function purchaseCeil(value: number): number {
  const nearest = Math.round(value);
  return nearest > 0 && Math.abs(value - nearest) <= Number.EPSILON * Math.max(1, Math.abs(value)) * 4
    ? nearest : Math.ceil(value);
}

export function calculateMaterial(input: {
  material: string;
  rendimentoEmbalagem?: string;
  litrosEmbalagem?: string;
  tipoRendimento?: "acabado" | "demao";
  demaos?: string;
  margemPerda?: string;
  coberturaCaixa?: string;
  unidadePreco?: "m2" | "caixa";
  superficie: string;
  medidas: Measurement[];
  comprimentoPiso: string;
  larguraPiso: string;
  precoUnitario: string;
}): Result<MaterialEstimate> {
  const area = calculateArea(input.medidas);
  if (!area.ok) return area;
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
    case "piso": case "contrapiso": case "laje": case "telhado": case "impermeabilizacao":
      quantity *= 1.10;
      unit = "m² (já c/ 10% de quebra)";
      break;
    case "parede": case "reboco": case "revestimento": break;
    case "forro": unit = "m² de forro"; break;
    default: return { ok: false, error: "Selecione uma superfície válida." };
  }
  const ceramic = isCeramicMaterial(input.superficie, input.material);
  if (ceramic) {
    const text = (input.margemPerda ?? "10").trim();
    const margin = /^\d+(?:[.,]\d+)?$/.test(text) ? Number(text.replace(",", ".")) : NaN;
    if (!Number.isFinite(margin) || margin < 0 || margin > 100) {
      return { ok: false, error: "Informe uma margem de perda entre 0 e 100%." };
    }
    quantity = area.value * (1 + margin / 100);
    unit = margin === 10 ? "m² (já c/ 10% de quebra)" : `m² (perda de ${margin}%)`;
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

  let boxes: number | undefined;
  let purchaseArea = quantity;
  if (ceramic && input.coberturaCaixa?.trim()) {
    const coverage = parseMeasurement(input.coberturaCaixa);
    if (coverage === null) return { ok: false, error: "Informe uma cobertura por caixa maior que zero, em m²." };
    boxes = purchaseCeil(quantity / coverage);
    purchaseArea = boxes * coverage;
    if (!Number.isSafeInteger(boxes) || boxes <= 0 || !Number.isFinite(purchaseArea) || purchaseArea > Number.MAX_SAFE_INTEGER / 100) {
      return { ok: false, error: "Não foi possível estimar as caixas. Confira a cobertura." };
    }
  }
  const byBox = ceramic && input.unidadePreco === "caixa";
  if (byBox && boxes === undefined) return { ok: false, error: "Informe a cobertura por caixa para calcular o preço por caixa." };
  const price = parseMoney(input.precoUnitario, { allowEmpty: true });
  if (!price.ok) return { ok: false, error: `${byBox ? "Preço por caixa" : "Preço por m²"}: ${price.error}` };
  const cost = calculateMoneyTotal(price.cents, byBox ? boxes! : purchaseArea);
  if (!cost.ok) return cost;
  return { ok: true, value: {
    quantidade: quantity.toFixed(2).replace(".", ","),
    unidade: unit,
    area: area.value.toFixed(2).replace(".", ","),
    totalPecas: pieces,
    totalCaixas: boxes,
    areaCompra: boxes === undefined ? undefined : purchaseArea.toFixed(2).replace(".", ","),
    precoTotalEstimado: cost.value,
  } };
}
