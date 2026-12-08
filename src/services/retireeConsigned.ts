/**
 * Consignado para aposentado e pensionista do INSS — margem e simulação Price.
 *
 * Base legal (verificada em 08/12/2026):
 * - Lei nº 10.820/2003, art. 6º, § 5º: margem consignável de 45% do valor
 *   líquido do benefício — 35% para empréstimo pessoal consignado, 5% para
 *   cartão de crédito consignado (RMC) e 5% para cartão consignado de
 *   benefício (RCC).
 * - A MP nº 1.355/2026 ("Novo Desenrola") chegou a unificar a margem em 40%
 *   entre 19/05/2026 e 31/08/2026, mas PERDEU A VIGÊNCIA em 31/08/2026 por
 *   falta de votação no Congresso — com isso a regra anterior (45%,
 *   separada por produto) voltou a valer. A página do gov.br sobre
 *   consignação (atualizada em 28/10/2026) ainda exibe o texto dos 40% do
 *   período da MP e está desatualizada nesse ponto.
 * - Prazo máximo: 108 meses (IN PRES/INSS nº 204, de 04/05/2026, que
 *   ampliou de 96 para 108 parcelas). A IN 204 é norma própria do INSS —
 *   não dispositivo da MP 1.355/2026 — e por isso NÃO caducou com a MP:
 *   o prazo de 108 meses segue vigente após 31/08/2026.
 * - Teto de juros (referência): 1,85% a.m. no empréstimo e 2,46% a.m. nos
 *   cartões — Resolução CNPS nº 1.368, de 26/03/2025 (em vigor desde
 *   04/04/2025; nenhuma resolução posterior localizada até nov/2026). A taxa
 *   final é sempre do banco. O teto anterior (1,68% / 2,49%, Res. CNPS
 *   nº 1.363/2024) vigorou só de 06/05/2024 a 04/06/2024 e está superado.
 * - Novas contratações de cartão consignado estão suspensas por decisão do
 *   TCU (a margem dos cartões continua existindo para contratos ativos).
 *
 * NÃO confundir com a margem CLT (35% empréstimo + 5% cartão, Lei
 * 14.431/2022) nem com o BPC/LOAS (35% no total, 30% empréstimo + 5% um
 * único cartão) — regimes diferentes, fora do escopo desta calculadora.
 */

export const LOAN_MARGIN_RATE = 0.35;
export const CREDIT_CARD_MARGIN_RATE = 0.05;
export const BENEFIT_CARD_MARGIN_RATE = 0.05;
export const TOTAL_MARGIN_RATE = 0.45; // literal (0,35 + 0,05 + 0,05 em float dá 0,4499…)
/** Prazo máximo do consignado INSS em meses (108 = 9 anos). */
export const MAX_TERM_MONTHS = 108;
/** Taxa mensal de referência do empréstimo: teto do INSS (Res. CNPS 1.368/2025). A taxa final é do banco. */
export const REFERENCE_MONTHLY_RATE = 0.0185;
/** Taxa mensal de referência dos cartões consignados: teto do INSS (Res. CNPS 1.368/2025). */
export const CARD_REFERENCE_MONTHLY_RATE = 0.0246;

export interface RetireeConsignedInput {
  /** Benefício líquido mensal (R$). */
  netBenefit: number;
  /** Parcela de empréstimo consignado já comprometida (R$, opcional). */
  committedInstallment?: number;
  /** Valor que o beneficiário deseja tomar emprestado (R$). */
  desiredAmount: number;
  /** Prazo em meses (travado em 108). */
  termMonths: number;
  /** Taxa de juros mensal em decimal (ex.: 0,0185 = 1,85% a.m.). */
  monthlyRate: number;
}

export interface RetireeConsignedResult {
  netBenefit: number;
  /** Margem para empréstimo pessoal consignado (35%). */
  loanMargin: number;
  /** Margem para cartão de crédito consignado (5%). */
  creditCardMargin: number;
  /** Margem para cartão consignado de benefício (5%). */
  benefitCardMargin: number;
  /** Margem total (45%). */
  totalMargin: number;
  /** Parcela de empréstimo já comprometida informada. */
  committedInstallment: number;
  /** Margem de empréstimo ainda livre (35% menos parcela comprometida). */
  availableLoanMargin: number;
  /** Parcela máxima que cabe na margem livre. */
  maxInstallment: number;
  /** Valor liberado estimado (tabela Price, limitado pela margem). */
  releasedAmount: number;
  /** Parcela mensal do valor liberado. */
  installment: number;
  /** Total pago ao fim do prazo. */
  totalPaid: number;
  /** Juros totais estimados. */
  totalInterest: number;
  termMonths: number;
  monthlyRate: number;
  /** O valor desejado foi cortado pela margem? */
  desiredCapped: boolean;
  /** O prazo informado foi cortado para o máximo de 108 meses? */
  termCapped: boolean;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Valor presente (Price) de `n` parcelas de `pmt` à taxa `i` por mês. */
export function pricePresentValue(pmt: number, i: number, n: number): number {
  if (n <= 0 || pmt <= 0) return 0;
  if (i <= 0) return pmt * n;
  return pmt * ((1 - Math.pow(1 + i, -n)) / i);
}

/** Parcela Price de um principal `pv` à taxa `i` por mês em `n` meses. */
export function priceInstallment(pv: number, i: number, n: number): number {
  if (n <= 0 || pv <= 0) return 0;
  if (i <= 0) return pv / n;
  const factor = Math.pow(1 + i, n);
  return (pv * (i * factor)) / (factor - 1);
}

export function calculateRetireeConsigned(input: RetireeConsignedInput): RetireeConsignedResult {
  const netBenefit = Math.max(0, Number.isFinite(input.netBenefit) ? input.netBenefit : 0);
  const committedInstallment = Math.max(
    0,
    Number.isFinite(input.committedInstallment ?? 0) ? (input.committedInstallment ?? 0) : 0,
  );
  const desiredAmount = Math.max(0, Number.isFinite(input.desiredAmount) ? input.desiredAmount : 0);
  const termMonths = Math.min(
    MAX_TERM_MONTHS,
    Math.max(1, Math.floor(Number.isFinite(input.termMonths) ? input.termMonths : 12)),
  );
  const monthlyRate = Math.min(
    1,
    Math.max(0, Number.isFinite(input.monthlyRate) ? input.monthlyRate : REFERENCE_MONTHLY_RATE),
  );

  const loanMargin = netBenefit * LOAN_MARGIN_RATE;
  const creditCardMargin = netBenefit * CREDIT_CARD_MARGIN_RATE;
  const benefitCardMargin = netBenefit * BENEFIT_CARD_MARGIN_RATE;
  const totalMargin = netBenefit * TOTAL_MARGIN_RATE;
  const availableLoanMargin = Math.max(0, loanMargin - committedInstallment);
  const maxInstallment = availableLoanMargin;

  // O valor liberado é o menor entre o desejado e o que a parcela máxima
  // (margem livre) consegue pagar no prazo e na taxa informados.
  const maxReleasable = pricePresentValue(maxInstallment, monthlyRate, termMonths);
  const releasedAmount = Math.min(desiredAmount, maxReleasable);
  const installment = priceInstallment(releasedAmount, monthlyRate, termMonths);
  const totalPaid = installment * termMonths;

  return {
    netBenefit: round2(netBenefit),
    loanMargin: round2(loanMargin),
    creditCardMargin: round2(creditCardMargin),
    benefitCardMargin: round2(benefitCardMargin),
    totalMargin: round2(totalMargin),
    committedInstallment: round2(committedInstallment),
    availableLoanMargin: round2(availableLoanMargin),
    maxInstallment: round2(maxInstallment),
    releasedAmount: round2(releasedAmount),
    installment: round2(installment),
    totalPaid: round2(totalPaid),
    totalInterest: round2(Math.max(0, totalPaid - releasedAmount)),
    termMonths,
    monthlyRate,
    desiredCapped: desiredAmount > maxReleasable,
    termCapped: Math.floor(Number.isFinite(input.termMonths) ? input.termMonths : 12) > MAX_TERM_MONTHS,
  };
}
