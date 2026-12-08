/**
 * Salário de aposentado — IRRF mensal sobre o benefício (tabelas 2026).
 *
 * Regras aplicadas (valores oficiais 2026, Receita Federal — página
 * "Tributação de 2026"):
 * - Lei nº 7.713/1988, art. 6º, XV: quem tem 65 anos ou mais tem uma
 *   parcela isenta adicional de R$ 1.903,98/mês (R$ 24.751,74/ano, com o
 *   13º) sobre rendimentos de aposentadoria, reserva remunerada, reforma
 *   e pensão, a partir do mês em que completa 65 anos. A parcela isenta
 *   reduz o rendimento tributável — não é uma segunda faixa da tabela.
 * - Lei nº 15.270/2025: imposto zero para rendimentos tributáveis de até
 *   R$ 5.000,00/mês e redutor linear até R$ 7.350,00/mês. O redutor é
 *   aplicado por `calculateIrpfBreakdown` sobre o rendimento tributável
 *   (já sem a parcela isenta dos 65+) — a isenção de R$ 5.000,00 NÃO é
 *   somada de novo: ela entra uma única vez, via redutor.
 * - Dedução por dependente: R$ 189,59/mês (Lei nº 15.191/2025).
 * - Desconto simplificado mensal de R$ 607,20, aplicado quando mais
 *   vantajoso que as deduções legais (dentro de `calculateIrpfBreakdown`).
 * - NÃO há desconto de INSS sobre o benefício: o aposentado não contribui
 *   sobre a aposentadoria/pensão que recebe (a contribuição foi feita
 *   durante a vida laboral). Por isso o cálculo usa só o IRRF.
 */
import {
  DEDUCTION_PER_DEPENDENT,
  IRPF_BRACKETS,
  SIMPLIFIED_DISCOUNT_VALUE,
} from '../config/taxConstants';
import { calculateIrpfBreakdown } from './taxService';

/** Parcela isenta mensal para 65 anos ou mais (Lei 7.713/1988, art. 6º, XV). */
export const SENIOR_EXEMPTION_MONTHLY = 1903.98;
/** Parcela isenta anual para 65 anos ou mais (12 meses + 13º). */
export const SENIOR_EXEMPTION_ANNUAL = 24751.74;
/** Idade a partir da qual vale a parcela isenta adicional. */
export const SENIOR_MIN_AGE = 65;

const round2 = (value: number): number => Math.round((value + 1e-9) * 100) / 100;
const nonNegative = (value: number | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;

/** Imposto progressivo mensal puro (sem redutor), para identificar a base efetiva. */
const progressiveMonthlyTax = (base: number): number => {
  const safeBase = nonNegative(base);
  for (const bracket of IRPF_BRACKETS) {
    if (safeBase <= bracket.limit) {
      return Math.max(0, safeBase * bracket.rate - bracket.deduction);
    }
  }
  const last = IRPF_BRACKETS[IRPF_BRACKETS.length - 1];
  return Math.max(0, safeBase * last.rate - last.deduction);
};

export interface RetireeIncomeInput {
  /** Benefício bruto mensal (aposentadoria ou pensão) em R$. */
  grossBenefit: number;
  /** Tem 65 anos ou mais (parcela isenta adicional). */
  is65OrOlder: boolean;
  /** Dependentes para dedução no IRRF. */
  dependents: number;
}

export interface RetireeIncomeResult {
  grossBenefit: number;
  /** Parcela isenta dos 65+ efetivamente aplicada (limitada ao benefício). */
  exemptAmount65: number;
  /** Rendimento tributável mensal (bruto − parcela isenta 65+). */
  taxableGross: number;
  /** Dedução por dependentes (R$ 189,59 cada). */
  dependentsDeduction: number;
  /** Base de cálculo pelas deduções legais. */
  legalBase: number;
  /** Base com o desconto simplificado (R$ 607,20). */
  simplifiedBase: number;
  /** True quando o desconto simplificado foi mais vantajoso que as deduções legais. */
  usedSimplified: boolean;
  /** Base de cálculo efetivamente usada no imposto preliminar. */
  calculationBase: number;
  /** Imposto preliminar (tabela progressiva, antes do redutor). */
  preliminaryTax: number;
  /** Redutor da Lei nº 15.270/2025 (isenção até R$ 5.000,00 / transição até R$ 7.350,00). */
  redutor: number;
  /** IRRF mensal devido. */
  irpf: number;
  /** Benefício líquido mensal (bruto − IRRF; sem INSS sobre o benefício). */
  netMonthly: number;
  /** Comparativo sem a isenção 65+: IRRF que seria devido. */
  irpfWithoutExemption: number;
  /** Comparativo sem a isenção 65+: líquido mensal. */
  netWithoutExemption: number;
  /** Economia mensal de IRRF gerada pela isenção 65+. */
  exemptionSavings: number;
}

const emptyResult = (grossBenefit: number, exemptAmount65: number): RetireeIncomeResult => ({
  grossBenefit,
  exemptAmount65,
  taxableGross: Math.max(0, round2(grossBenefit - exemptAmount65)),
  dependentsDeduction: 0,
  legalBase: 0,
  simplifiedBase: 0,
  usedSimplified: false,
  calculationBase: 0,
  preliminaryTax: 0,
  redutor: 0,
  irpf: 0,
  netMonthly: grossBenefit,
  irpfWithoutExemption: 0,
  netWithoutExemption: grossBenefit,
  exemptionSavings: 0,
});

export const calculateRetireeIncome = (input: RetireeIncomeInput): RetireeIncomeResult => {
  const grossBenefit = nonNegative(input.grossBenefit);
  const dependents = Math.floor(nonNegative(input.dependents));
  const exemptAmount65 = input.is65OrOlder ? Math.min(grossBenefit, SENIOR_EXEMPTION_MONTHLY) : 0;

  if (grossBenefit <= 0) {
    return emptyResult(0, 0);
  }

  const taxableGross = round2(grossBenefit - exemptAmount65);
  const dependentsDeduction = round2(dependents * DEDUCTION_PER_DEPENDENT);
  const legalBase = Math.max(0, round2(taxableGross - dependentsDeduction));
  const simplifiedBase = Math.max(0, round2(taxableGross - SIMPLIFIED_DISCOUNT_VALUE));

  const { preliminaryTax, redutor, tax: irpf } = calculateIrpfBreakdown(legalBase, taxableGross);
  // A base efetiva é a que produziu o menor imposto preliminar.
  const usedSimplified = progressiveMonthlyTax(simplifiedBase) < progressiveMonthlyTax(legalBase);
  const calculationBase = usedSimplified ? simplifiedBase : legalBase;

  // Comparativo sem a isenção 65+: mesmo benefício, sem a parcela isenta.
  const without = calculateIrpfBreakdown(
    Math.max(0, round2(grossBenefit - dependentsDeduction)),
    grossBenefit
  );
  const irpfWithoutExemption = without.tax;

  return {
    grossBenefit,
    exemptAmount65: round2(exemptAmount65),
    taxableGross,
    dependentsDeduction,
    legalBase,
    simplifiedBase,
    usedSimplified,
    calculationBase,
    preliminaryTax,
    redutor,
    irpf,
    netMonthly: Math.max(0, round2(grossBenefit - irpf)),
    irpfWithoutExemption,
    netWithoutExemption: Math.max(0, round2(grossBenefit - irpfWithoutExemption)),
    exemptionSavings: round2(Math.max(0, irpfWithoutExemption - irpf)),
  };
};
