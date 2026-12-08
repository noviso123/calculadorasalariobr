/**
 * Aposentadoria privada — PGBL / VGBL: acumulação projetada e IR no resgate.
 *
 * ATENÇÃO: a tabela regressiva daqui é a da PREVIDÊNCIA (Lei nº 11.053/2004,
 * art. 1º) — 35% até 2 anos, 30% de 2 a 4, 25% de 4 a 6, 20% de 6 a 8, 15% de
 * 8 a 10 e 10% acima de 10 anos — e NÃO a tabela regressiva de CDB/renda
 * fixa (22,5/20/17,5/15% por meses, `regressiveIncomeTaxRateByMonths` em
 * financingMath.ts). Não reutilizar aquela função aqui.
 *
 * Regras aplicadas:
 * - Acumulação: aportes mensais capitalizados à rentabilidade anual informada
 *   (PROJEÇÃO editável, não garantia). Taxa mensal equivalente:
 *   (1 + anual)^(1/12) − 1. Aportes no fim de cada mês.
 * - Regime regressivo (definitivo, sem ajuste na declaração): alíquota pelo
 *   tempo de acumulação; PGBL tributa o TOTAL resgatado (aportes + rendimento,
 *   porque os aportes foram dedutíveis); VGBL tributa SÓ o rendimento.
 *   Na prática o prazo é contado por aporte (PEPS); a simulação usa o prazo
 *   total informado como aproximação e diz isso na tela.
 * - Regime progressivo compensável: estimativa pela tabela progressiva ANUAL
 *   de 2026 da Receita Federal (exercício 2027, ano-calendário 2026) aplicada
 *   ao valor resgatado de uma só vez, sem o redutor anual da Lei nº 15.270/2025
 *   e sem considerar outras rendas do ano. No resgate real há retenção de 15%
 *   na fonte como antecipação e o ajuste sai na declaração anual.
 * - PGBL: aportes dedutíveis até 12% da renda tributável anual (Lei nº
 *   9.532/1997, art. 11), só para quem contribui ao INSS ou a regime próprio
 *   e declara no modelo completo. A economia fiscal anual estimada usa a
 *   alíquota marginal da tabela anual sobre a renda tributável informada.
 *   O imposto "economizado" na entrada é pago na saída, sobre o total.
 * - VGBL: aportes NÃO são dedutíveis; por isso o IR incide só sobre o rendimento.
 */
import { IRPF_BRACKETS } from '../config/taxConstants';

export type PrivatePensionPlan = 'pgbl' | 'vgbl';

/** Limite de dedução do PGBL: 12% da renda tributável anual. */
export const PGBL_DEDUCTION_LIMIT_RATE = 0.12;
/** Retenção na fonte no resgate do regime progressivo (antecipação). */
export const PROGRESSIVE_WITHHOLDING_RATE = 0.15;

/**
 * Tabela regressiva definitiva da previdência (Lei nº 11.053/2004, art. 1º).
 * `maxYears` é o teto do prazo de acumulação da faixa.
 */
export const REGRESSIVE_PENSION_TAX_TABLE: ReadonlyArray<{ maxYears: number; rate: number }> = [
  { maxYears: 2, rate: 0.35 },
  { maxYears: 4, rate: 0.3 },
  { maxYears: 6, rate: 0.25 },
  { maxYears: 8, rate: 0.2 },
  { maxYears: 10, rate: 0.15 },
  { maxYears: Infinity, rate: 0.1 },
];

/**
 * Alíquota da tabela regressiva definitiva pelo tempo de acumulação (anos).
 * Até 2 anos: 35%; 2–4: 30%; 4–6: 25%; 6–8: 20%; 8–10: 15%; acima de 10: 10%.
 */
export const regressivePensionTaxRate = (years: number): number => {
  const safeYears = typeof years === 'number' && Number.isFinite(years) ? Math.max(0, years) : 0;
  for (const band of REGRESSIVE_PENSION_TAX_TABLE) {
    if (safeYears <= band.maxYears) return band.rate;
  }
  return 0.1;
};

/**
 * Tabela progressiva ANUAL do IRPF 2026 (Receita Federal, "Tributação de
 * 2026" — exercício 2027, ano-calendário 2026). Os valores são os oficiais
 * da tabela anual, não a tabela mensal × 12 (as parcelas a deduzir anuais
 * diferem em centavos: R$ 4.729,91 / R$ 8.105,85 / R$ 10.904,66).
 */
export const ANNUAL_IRPF_BRACKETS_2026: ReadonlyArray<{ limit: number; rate: number; deduction: number }> = [
  { limit: 29145.6, rate: 0, deduction: 0 },
  { limit: 33919.8, rate: 0.075, deduction: 2185.92 },
  { limit: 45012.6, rate: 0.15, deduction: 4729.91 },
  { limit: 55976.16, rate: 0.225, deduction: 8105.85 },
  { limit: Infinity, rate: 0.275, deduction: 10904.66 },
];

/** Imposto pela tabela progressiva anual sobre uma base anual. */
export const progressiveAnnualIrpfTax = (
  base: number
): { tax: number; rate: number; deduction: number } => {
  const safeBase = typeof base === 'number' && Number.isFinite(base) ? Math.max(0, base) : 0;
  for (const bracket of ANNUAL_IRPF_BRACKETS_2026) {
    if (safeBase <= bracket.limit) {
      return {
        tax: Math.max(0, safeBase * bracket.rate - bracket.deduction),
        rate: bracket.rate,
        deduction: bracket.deduction,
      };
    }
  }
  const last = ANNUAL_IRPF_BRACKETS_2026[ANNUAL_IRPF_BRACKETS_2026.length - 1];
  return {
    tax: Math.max(0, safeBase * last.rate - last.deduction),
    rate: last.rate,
    deduction: last.deduction,
  };
};

/** Alíquota marginal da tabela anual para uma renda tributável anual. */
export const marginalAnnualRate = (annualIncome: number): number => {
  const safeIncome = typeof annualIncome === 'number' && Number.isFinite(annualIncome) ? Math.max(0, annualIncome) : 0;
  return progressiveAnnualIrpfTax(safeIncome).rate;
};

/** Taxa mensal equivalente a uma taxa anual (juros compostos). */
export const monthlyRateFromAnnual = (annualPct: number): number => {
  const safePct = typeof annualPct === 'number' && Number.isFinite(annualPct) ? Math.max(0, annualPct) : 0;
  return Math.pow(1 + safePct / 100, 1 / 12) - 1;
};

/** Valor futuro de aportes mensais iguais no fim de cada mês. */
export const futureValueMonthlyContributions = (
  monthlyContribution: number,
  months: number,
  monthlyRate: number
): number => {
  const pmt = typeof monthlyContribution === 'number' && Number.isFinite(monthlyContribution)
    ? Math.max(0, monthlyContribution)
    : 0;
  const n = Math.max(0, Math.floor(months));
  if (pmt <= 0 || n <= 0) return 0;
  if (monthlyRate <= 0) return pmt * n;
  return pmt * ((Math.pow(1 + monthlyRate, n) - 1) / monthlyRate);
};

/** Tabela mensal do IRPF (para referência na tela do regime compensável). */
export const MONTHLY_IRPF_TOP_RATE = IRPF_BRACKETS[IRPF_BRACKETS.length - 1].rate;

export interface PrivatePensionInput {
  /** Aporte mensal em R$. */
  monthlyContribution: number;
  /** Anos de acumulação. */
  years: number;
  /** Rentabilidade anual % — PROJEÇÃO editável, não garantia. */
  annualReturnPct: number;
  /** Tipo do plano. */
  planType: PrivatePensionPlan;
  /** Renda tributável anual em R$ (para o limite de dedução do PGBL). */
  annualTaxableIncome: number;
}

export interface PrivatePensionResult {
  monthlyContribution: number;
  years: number;
  months: number;
  annualReturnPct: number;
  planType: PrivatePensionPlan;
  /** Total aportado no período. */
  totalContributed: number;
  /** Saldo bruto estimado ao fim da acumulação. */
  grossBalance: number;
  /** Rendimento estimado (saldo bruto − total aportado). */
  earnings: number;
  /** Alíquota da tabela regressiva pelo tempo de acumulação. */
  regressiveRate: number;
  /** Base do IR regressivo: total no PGBL, só o rendimento no VGBL. */
  regressiveTaxBase: number;
  /** IR no regime regressivo (definitivo). */
  regressiveTax: number;
  /** Saldo líquido no regime regressivo. */
  regressiveNet: number;
  /** Base do IR progressivo: total no PGBL, só o rendimento no VGBL. */
  compensatoryTaxBase: number;
  /** IR estimado no regime progressivo compensável (tabela anual 2026). */
  compensatoryTax: number;
  /** Alíquota efetiva do IR progressivo sobre a base. */
  compensatoryEffectiveRate: number;
  /** Saldo líquido no regime progressivo. */
  compensatoryNet: number;
  /** Teto anual de dedução do PGBL (12% da renda tributável). */
  deductionLimitAnnual: number;
  /** Aporte anual efetivamente dedutível (limitado ao teto; 0 no VGBL). */
  deductibleAnnual: number;
  /** Alíquota marginal anual usada na estimativa de economia fiscal. */
  marginalRate: number;
  /** Economia fiscal anual estimada do PGBL (0 no VGBL). */
  annualTaxSavingEstimate: number;
  /** Economia fiscal total estimada ao longo da acumulação (0 no VGBL). */
  totalTaxSavingEstimate: number;
}

const round2 = (value: number): number => Math.round((value + 1e-9) * 100) / 100;
const nonNegative = (value: number | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;

export const calculatePrivatePension = (input: PrivatePensionInput): PrivatePensionResult => {
  const monthlyContribution = nonNegative(input.monthlyContribution);
  const years = Math.min(50, nonNegative(input.years));
  const annualReturnPct = Math.min(30, nonNegative(input.annualReturnPct));
  const annualTaxableIncome = nonNegative(input.annualTaxableIncome);
  const planType: PrivatePensionPlan = input.planType === 'vgbl' ? 'vgbl' : 'pgbl';

  const months = Math.round(years * 12);
  const totalContributed = round2(monthlyContribution * months);
  const monthlyRate = monthlyRateFromAnnual(annualReturnPct);
  const grossBalance = round2(futureValueMonthlyContributions(monthlyContribution, months, monthlyRate));
  const earnings = round2(Math.max(0, grossBalance - totalContributed));

  // Regressivo definitivo (Lei 11.053/2004): PGBL sobre o total, VGBL só sobre o rendimento.
  const regressiveRate = regressivePensionTaxRate(years);
  const regressiveTaxBase = planType === 'pgbl' ? grossBalance : earnings;
  const regressiveTax = round2(regressiveTaxBase * regressiveRate);
  const regressiveNet = round2(Math.max(0, grossBalance - regressiveTax));

  // Progressivo compensável (tabela anual 2026 sobre o resgate de uma só vez).
  const compensatoryTaxBase = regressiveTaxBase;
  const compensatoryTax = round2(progressiveAnnualIrpfTax(compensatoryTaxBase).tax);
  const compensatoryEffectiveRate =
    compensatoryTaxBase > 0 ? round2((compensatoryTax / compensatoryTaxBase) * 100) / 100 : 0;
  const compensatoryNet = round2(Math.max(0, grossBalance - compensatoryTax));

  // Economia fiscal do PGBL (só no PGBL; exige INSS + declaração completa).
  const deductionLimitAnnual = round2(annualTaxableIncome * PGBL_DEDUCTION_LIMIT_RATE);
  const annualContribution = round2(monthlyContribution * 12);
  const deductibleAnnual =
    planType === 'pgbl' ? round2(Math.min(annualContribution, deductionLimitAnnual)) : 0;
  const marginalRate = planType === 'pgbl' ? marginalAnnualRate(annualTaxableIncome) : 0;
  const annualTaxSavingEstimate = round2(deductibleAnnual * marginalRate);
  const totalTaxSavingEstimate = round2(annualTaxSavingEstimate * years);

  return {
    monthlyContribution,
    years,
    months,
    annualReturnPct,
    planType,
    totalContributed,
    grossBalance,
    earnings,
    regressiveRate,
    regressiveTaxBase,
    regressiveTax,
    regressiveNet,
    compensatoryTaxBase,
    compensatoryTax,
    compensatoryEffectiveRate,
    compensatoryNet,
    deductionLimitAnnual,
    deductibleAnnual,
    marginalRate,
    annualTaxSavingEstimate,
    totalTaxSavingEstimate,
  };
};
