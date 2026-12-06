// Portabilidade de consignado — funções puras e testáveis, usadas
// por ConsignedPortabilityView.
//
// B4 (Fase 4): a margem TOTAL por modalidade — INSS 45% (35%
// empréstimo + 5% cartão de crédito + 5% cartão benefício, Lei
// 10.820/2003 art. 6º §5º); CLT 40% (35% + 5%); servidor federal
// 45% (35% + 5% + 5%, Lei 14.509/2022). A MP 1.355/2026 baixou os
// limites para 40%/35% entre mai–ago/2026, mas caducou em
// 31/08/2026 e os limites anteriores foram restabelecidos.
// B7 (Fase 4): taxa de referência do INSS 1,85% a.m. — teto do
// CNPS, Resolução CNPS/MPS nº 1.368/2025 (DOU 28/03/2025; o teto
// anterior, de 1,66% a.m., era da Resolução 1.365/2024).
// B2 (Fase 4): "juros depois" = total a pagar − valor FINANCIADO
// (saldo + IOF/custos); antes subtraía só o saldo devedor e o
// IOF/custos era contado como juro (+R$ 500,00 no exemplo).
// B3 (Fase 4): a "taxa atual" é usada para estimar o saldo devedor
// implícito (inverso da Price) e conferir o saldo informado.

export type ConsignedModality = 'clt' | 'inss' | 'servidor';

export interface ConsignedModalityInfo {
  label: string;
  /** Margem para empréstimo consignado (% da renda líquida). */
  loanMarginPercent: number;
  /** Margem TOTAL consignável (% da renda líquida). */
  totalMarginPercent: number;
  /** Taxa de referência da modalidade (% a.m.). */
  typicalRate: number;
  badge: string;
  /** Composição da margem total, para exibição. */
  marginBreakdown: string;
}

export const CONSIGNED_PORTABILITY_MODALITIES: Record<ConsignedModality, ConsignedModalityInfo> = {
  clt: {
    label: 'Consignado CLT (e-Consignado)',
    loanMarginPercent: 35,
    totalMarginPercent: 40,
    typicalRate: 2.49,
    badge: 'Carteira Assinada • Margem 40% total',
    marginBreakdown: '35% empréstimo + 5% cartão',
  },
  inss: {
    label: 'Consignado INSS',
    loanMarginPercent: 35,
    totalMarginPercent: 45,
    typicalRate: 1.85,
    badge: 'Aposentado / Pensionista • Teto INSS 1,85% a.m.',
    marginBreakdown: '35% empréstimo + 5% cartão + 5% cartão benefício',
  },
  servidor: {
    label: 'Servidor Público',
    loanMarginPercent: 35,
    totalMarginPercent: 45,
    typicalRate: 1.55,
    badge: 'SIAPE / Estadual / Municipal',
    marginBreakdown: '35% empréstimo + 5% cartão + 5% cartão benefício',
  },
};

/** Parcela da Tabela Price. `monthlyRatePercent` é a taxa mensal em %. */
export function calcPriceInstallment(principal: number, monthlyRatePercent: number, months: number): number {
  // Guarda com `Number.isFinite` — `NaN <= 0` é `false` e o `NaN`
  // passava pelo guarda por comparação (Fase 1 — M28).
  if (!Number.isFinite(principal) || !Number.isFinite(months) || principal <= 0 || months <= 0) return 0;
  const i = Number.isFinite(monthlyRatePercent) ? monthlyRatePercent / 100 : 0;
  if (i <= 0) return principal / months;
  const factor = Math.pow(1 + i, months);
  return (principal * (i * factor)) / (factor - 1);
}

/**
 * Saldo devedor implícito na Price: dada a parcela, a taxa mensal
 * e o prazo restante, qual principal corresponde a essa parcela.
 * Inverso de `calcPriceInstallment`. Retorna 0 quando a taxa ou o
 * prazo não permitem o cálculo.
 */
export function impliedBalanceByPriceInstallment(
  installment: number,
  monthlyRatePercent: number,
  months: number,
): number {
  if (!Number.isFinite(installment) || !Number.isFinite(months) || installment <= 0 || months <= 0) return 0;
  const i = Number.isFinite(monthlyRatePercent) ? monthlyRatePercent / 100 : 0;
  if (i <= 0) return installment * months;
  const factor = Math.pow(1 + i, months);
  return (installment * (factor - 1)) / (i * factor);
}

export interface ConsignedPortabilityInput {
  modality: ConsignedModality;
  outstandingBalance: number;
  currentInstallment: number;
  remainingMonths: number;
  /** Taxa atual do contrato (% a.m.) — usada para conferir o saldo devedor (B3). */
  currentRate: number;
  newRate: number;
  newMonths: number;
  extraCosts: number;
  netSalary: number;
}

export interface ConsignedPortabilityAnalysis {
  financedPrincipal: number;
  newInstallment: number;
  currentTotalRemaining: number;
  newTotalPayable: number;
  monthlySavings: number;
  totalSavings: number;
  currentInterestTotal: number;
  /** Juros da nova proposta, sem o IOF/custos (B2). */
  newInterestTotal: number;
  extraCosts: number;
  /** Saldo devedor estimado pela taxa atual (B3); 0 quando a taxa não foi informada. */
  impliedBalanceByRate: number;
  maxLoanMargin: number;
  /** % da renda líquida comprometida com a parcela atual / nova. */
  currentMarginUsed: number;
  newMarginUsed: number;
  freedMargin: number;
  isWorthIt: boolean;
  isTrapLongerTerm: boolean;
}

/** Análise da portabilidade; `null` quando os dados de entrada são inválidos. */
export function analyzeConsignedPortability(
  input: ConsignedPortabilityInput,
): ConsignedPortabilityAnalysis | null {
  const { modality, outstandingBalance, currentInstallment, remainingMonths, currentRate, newRate, newMonths, extraCosts, netSalary } = input;
  if (
    !Number.isFinite(outstandingBalance) || outstandingBalance <= 0 ||
    !Number.isFinite(currentInstallment) || currentInstallment <= 0 ||
    !Number.isFinite(remainingMonths) || remainingMonths <= 0 ||
    !Number.isFinite(newMonths) || newMonths <= 0
  ) {
    return null;
  }

  const safeExtraCosts = Math.max(0, Number.isFinite(extraCosts) ? extraCosts : 0);
  const financedPrincipal = outstandingBalance + safeExtraCosts;
  const newInstallment = calcPriceInstallment(financedPrincipal, newRate, newMonths);

  const currentTotalRemaining = currentInstallment * remainingMonths;
  const newTotalPayable = newInstallment * newMonths;

  const monthlySavings = currentInstallment - newInstallment;
  const totalSavings = currentTotalRemaining - newTotalPayable;

  const currentInterestTotal = Math.max(0, currentTotalRemaining - outstandingBalance);
  // B2: os juros da nova proposta são sobre o valor FINANCIADO
  // (saldo + IOF/custos) — o IOF/custos não é juro.
  const newInterestTotal = Math.max(0, newTotalPayable - financedPrincipal);

  // B3: saldo devedor implícito na taxa atual (Price inversa).
  const impliedBalanceByRate =
    Number.isFinite(currentRate) && currentRate > 0
      ? impliedBalanceByPriceInstallment(currentInstallment, currentRate, remainingMonths)
      : 0;

  const info = CONSIGNED_PORTABILITY_MODALITIES[modality];
  const maxLoanMargin = netSalary > 0 ? (netSalary * info.loanMarginPercent) / 100 : 0;
  const currentMarginUsed = netSalary > 0 ? (currentInstallment / netSalary) * 100 : 0;
  const newMarginUsed = netSalary > 0 ? (newInstallment / netSalary) * 100 : 0;
  const freedMargin = Math.max(0, currentInstallment - newInstallment);

  const isWorthIt = totalSavings > 0 && newInstallment <= currentInstallment;
  const isTrapLongerTerm = newInstallment < currentInstallment && totalSavings < 0;

  return {
    financedPrincipal,
    newInstallment,
    currentTotalRemaining,
    newTotalPayable,
    monthlySavings,
    totalSavings,
    currentInterestTotal,
    newInterestTotal,
    extraCosts: safeExtraCosts,
    impliedBalanceByRate,
    maxLoanMargin,
    currentMarginUsed,
    newMarginUsed,
    freedMargin,
    isWorthIt,
    isTrapLongerTerm,
  };
}
