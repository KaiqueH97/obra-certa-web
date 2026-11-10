import { LoadError } from "./load-data";

export const CASH_PAGE_SIZE = 20;
export type CashTransaction = {
  id: number;
  tipo: "RECEBIMENTO_CLIENTE" | "PAGAMENTO_FUNCIONARIO";
  valor: number;
  data: string;
  descricao: string | null;
  funcionario_id: number | null;
  funcionarios: { nome: string } | null;
};
export type CashPage = {
  projeto_id: number; pagina: number; total: number;
  entradas: number; pagamentos: number; transacoes: CashTransaction[];
};
const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const count = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const amount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER / 100;

// A gravação não retorna a relação funcionarios usada apenas na listagem.
export type SavedCashTransaction = Omit<CashTransaction, "funcionarios"> & { projeto_id: number };
export type CashInsert = {
  projeto_id: string; tipo: string; valor: number; descricao: string; funcionario_id?: number;
};

export function matchesCashInsert(value: unknown, sent: CashInsert): value is SavedCashTransaction {
  if (!object(value) || !count(value.id) || value.id <= 0 ||
    !count(value.projeto_id) || value.projeto_id <= 0 || value.projeto_id !== Number(sent.projeto_id) ||
    (value.tipo !== "RECEBIMENTO_CLIENTE" && value.tipo !== "PAGAMENTO_FUNCIONARIO") ||
    value.tipo !== sent.tipo || !amount(value.valor) || value.valor <= 0 || value.valor !== sent.valor ||
    typeof value.descricao !== "string" || value.descricao !== sent.descricao ||
    (value.funcionario_id !== null && (!count(value.funcionario_id) || value.funcionario_id <= 0)) ||
    value.funcionario_id !== (sent.funcionario_id ?? null) ||
    typeof value.data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.data)) return false;
  const date = new Date(`${value.data}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value.data;
}

// Nunca transforma RPC ausente, parcial ou de outra obra em caixa zerado.
export function parseCashPage(value: unknown, projectId: string, requestedPage: number): CashPage {
  const invalid = () => new LoadError("Não foi possível confirmar o caixa da obra. Tente novamente.");
  if (!object(value) || !count(value.projeto_id) || value.projeto_id <= 0 ||
    value.projeto_id !== Number(projectId) || !count(value.pagina) || !count(value.total) ||
    !amount(value.entradas) || !amount(value.pagamentos) || !Array.isArray(value.transacoes) ||
    value.pagina !== Math.min(requestedPage, Math.max(0, Math.ceil(value.total / CASH_PAGE_SIZE) - 1)) ||
    value.transacoes.length !== Math.min(CASH_PAGE_SIZE, Math.max(0, value.total - value.pagina * CASH_PAGE_SIZE))) throw invalid();
  let previous = Infinity;
  for (const row of value.transacoes) {
    if (!object(row) || !count(row.id) || row.id <= 0 || row.id >= previous ||
      !["RECEBIMENTO_CLIENTE", "PAGAMENTO_FUNCIONARIO"].includes(String(row.tipo)) ||
      !amount(row.valor) || typeof row.data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.data) ||
      (row.descricao !== null && typeof row.descricao !== "string") ||
      (row.funcionario_id !== null && (!count(row.funcionario_id) || row.funcionario_id <= 0)) ||
      (row.funcionarios !== null && (!object(row.funcionarios) || typeof row.funcionarios.nome !== "string"))) throw invalid();
    previous = row.id;
  }
  return value as CashPage;
}
