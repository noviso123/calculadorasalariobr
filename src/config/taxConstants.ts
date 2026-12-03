/**
 * Constantes Tributárias, Previdenciárias e Trabalhistas
 * Derivadas dinamicamente do Registro Central Versionado (taxParametersRegistry + yearTransitionEngine).
 *
 * Até 31/12/2026 às 23h59 (America/Sao_Paulo):
 *   Todas as simulações utilizam exclusivamente a Base Oficial de 2026:
 *   - Decreto nº 12.797/2025 (Salário Mínimo R$ 1.621,00 / DAS-MEI)
 *   - Portaria Interministerial MPS/MF nº 13/2026 (Tabela INSS teto R$ 8.475,55 / Salário-Família R$ 67,54)
 *   - Lei nº 15.270/2025 (Isenção IRRF até R$ 5.000,00, redutor linear até R$ 7.350,00 e IRPFM)
 *   - MTE / CODEFAT (Seguro-Desemprego piso R$ 1.621,00 / teto R$ 2.518,65)
 *   - EC nº 135/2024 + Resolução CODEFAT (PIS/PASEP ano-base 2024: limite R$ 2.766,00)
 *
 * A partir de 01/01/2027 às 00h01 (America/Sao_Paulo):
 *   Parâmetros de 2027 são ativados de forma independente somente após publicação oficial e validação.
 */

import {
  FgtsBirthdayBracket,
  REGISTRY_2026,
  REGISTRY_2027,
  SimplesBracket,
} from './taxParametersRegistry';
import { getActiveTaxRuntime } from './yearTransitionEngine';

export type { FgtsBirthdayBracket, SimplesBracket };

const runtime = getActiveTaxRuntime();
const activeParams = runtime.effectiveParameters;

export const BASE_TABLE_YEAR = runtime.displayBaseYear;
export const ACTIVE_YEAR = runtime.displayBaseYear;
export const TAX_YEAR = ACTIVE_YEAR;
export const PREVIOUS_TAX_YEAR = 2026;
export const COMPARATIVE_YEAR = 2027;

// Parâmetros explícitos de referência histórica (2026 oficial) e comparativo/projeção (2027)
export const MINIMUM_WAGE_2026 = REGISTRY_2026.minimumWage.value;
export const MINIMUM_WAGE_2027 = REGISTRY_2027.minimumWage.value; // PROPOSTA PLOA 2027
export const MINIMUM_WAGE = activeParams.minimumWage;

// Tabela Progressiva de INSS ativa (2026 oficial até virada; depois 2027 se publicado/validado)
export const INSS_BRACKETS = activeParams.inssBrackets;
export const INSS_CEILING = activeParams.inssCeiling;
export const INSS_MAX_CONTRIBUTION = activeParams.inssMaxContribution;

export const DEDUCTION_PER_DEPENDENT = activeParams.deductionPerDependent;
export const FAMILY_SALARY_THRESHOLD = activeParams.familySalaryThreshold;
export const FAMILY_SALARY_VALUE = activeParams.familySalaryValue;

// Tabela Progressiva Mensal do IRPF (Lei nº 15.270/2025)
export const IRPF_BRACKETS = activeParams.irpfBrackets;
export const SIMPLIFIED_DISCOUNT_VALUE = activeParams.simplifiedDiscountValue;

// Redutor Oficial de IRRF + Tributação Alta Renda (Lei nº 15.270/2025)
export const IR_EXEMPTION_LIMIT = activeParams.irExemptionLimit;
export const IR_TRANSITION_FLOOR = activeParams.irTransitionFloor;
export const IR_TRANSITION_CEILING = activeParams.irTransitionCeiling;
export const IR_MAX_REDUTOR = activeParams.irMaxRedutor;
export const IR_REDUTOR_CONSTANT = activeParams.irRedutorConstant;
export const IR_REDUTOR_FACTOR = activeParams.irRedutorFactor;
export const IR_HIGH_INCOME_FLOOR_ANNUAL = activeParams.irHighIncomeFloorAnnual;
export const IR_HIGH_INCOME_CEILING_ANNUAL = activeParams.irHighIncomeCeilingAnnual;
export const IR_HIGH_INCOME_MAX_RATE = activeParams.irHighIncomeMaxRate;
export const DIVIDENDS_WITHHOLDING_MONTHLY_LIMIT = activeParams.dividendsWithholdingMonthlyLimit;
export const DIVIDENDS_WITHHOLDING_RATE = activeParams.dividendsWithholdingRate;

// Seguro-Desemprego ativo (MTE / CODEFAT)
export const UNEMPLOYMENT_MIN_VALUE = activeParams.unemploymentMinValue;
export const UNEMPLOYMENT_BRACKET_1_LIMIT = activeParams.unemploymentBracket1Limit;
export const UNEMPLOYMENT_BRACKET_1_RATE = activeParams.unemploymentBracket1Rate;
export const UNEMPLOYMENT_BRACKET_2_LIMIT = activeParams.unemploymentBracket2Limit;
export const UNEMPLOYMENT_BRACKET_2_BASE = activeParams.unemploymentBracket2Base;
export const UNEMPLOYMENT_BRACKET_2_EXCESS_RATE = activeParams.unemploymentBracket2ExcessRate;
export const UNEMPLOYMENT_MAX_VALUE = activeParams.unemploymentMaxValue;

// PIS/PASEP ativo (EC nº 135/2024)
export const PIS_INCOME_LIMIT = activeParams.pisIncomeLimit;
export const PIS_BASE_YEAR = activeParams.pisBaseYear;
export const PIS_MAX_VALUE = activeParams.pisMaxValue;
export const PIS_PAYMENT_CALENDAR = activeParams.pisCalendar;

// Referências explícitas para o módulo comparativo de 2027 (NÃO usadas nas simulações de 2026)
export const PIS_INCOME_LIMIT_2027 = REGISTRY_2027.pisPasep.value.incomeLimit;
export const PIS_MAX_VALUE_2027 = REGISTRY_2027.pisPasep.value.maxValue;
export const PIS_PAYMENT_CALENDAR_2027 = REGISTRY_2027.pisPasep.value.calendar;

// FGTS Saque-Aniversário (Lei nº 13.932/2019 — 7 Faixas Oficiais)
export const FGTS_BIRTHDAY_BRACKETS: FgtsBirthdayBracket[] = activeParams.fgtsRules.birthdayBrackets;

// Adicionais CLT (Insalubridade, Periculosidade e Hora Noturna Reduzida)
export const INSALUBRITY_RATES = {
  none: 0,
  min: 0.10,
  medium: 0.20,
  max: 0.40,
} as const;

export const DANGEROUSNESS_RATE = 0.30;
export const NIGHT_HOUR_REDUCTION_FACTOR = 60 / 52.5; // Art. 73 §1º CLT

// PJ e MEI ativos (2026 oficial: 5% de R$ 1.621 = R$ 81,05 + Tributos)
export const MEI_DAS_INSS_5_PERCENT = activeParams.meiDas.inss5Percent;
export const MEI_DAS_COMMERCE = activeParams.meiDas.commerce;
export const MEI_DAS_SERVICES = activeParams.meiDas.services;
export const MEI_DAS_BOTH = activeParams.meiDas.both;
export const MEI_DAS_TRUCKER_INSS = activeParams.meiDas.truckerInss;
export const MEI_ANNUAL_LIMIT = activeParams.meiDas.annualLimit;

// Referência explícita MEI 2027 (PROPOSTA PLOA — apenas para comparativos)
export const MEI_DAS_COMMERCE_2027 = REGISTRY_2027.meiDas.value.commerce;
export const MEI_DAS_SERVICES_2027 = REGISTRY_2027.meiDas.value.services;
export const MEI_DAS_BOTH_2027 = REGISTRY_2027.meiDas.value.both;
export const MEI_DAS_TRUCKER_INSS_2027 = REGISTRY_2027.meiDas.value.truckerInss;

export const SIMPLES_ANEXO_III_BRACKETS: SimplesBracket[] = activeParams.simplesAnexoIII;
export const SIMPLES_ANEXO_V_BRACKETS: SimplesBracket[] = activeParams.simplesAnexoV;

// Referência Oficial 2026 (imutável para comparativos históricos)
export const REFERENCE_2026 = {
  minimumWage: REGISTRY_2026.minimumWage.value,
  inssCeiling: REGISTRY_2026.inssTable.value.ceiling,
  inssMaxContribution: REGISTRY_2026.inssTable.value.maxContribution,
  inssBrackets: REGISTRY_2026.inssTable.value.brackets,
  familySalaryThreshold: REGISTRY_2026.familySalary.value.threshold,
  familySalaryValue: REGISTRY_2026.familySalary.value.value,
  unemploymentMin: REGISTRY_2026.unemploymentTable.value.minValue,
  unemploymentBracket1Limit: REGISTRY_2026.unemploymentTable.value.bracket1Limit,
  unemploymentBracket2Limit: REGISTRY_2026.unemploymentTable.value.bracket2Limit,
  unemploymentBracket2Base: REGISTRY_2026.unemploymentTable.value.bracket2Base,
  unemploymentMax: REGISTRY_2026.unemploymentTable.value.maxValue,
  pisIncomeLimit: REGISTRY_2026.pisPasep.value.incomeLimit,
  pisMaxValue: REGISTRY_2026.pisPasep.value.maxValue,
  pisBaseYear: REGISTRY_2026.pisPasep.value.baseYear,
  meiDasCommerce: REGISTRY_2026.meiDas.value.commerce,
  meiDasServices: REGISTRY_2026.meiDas.value.services,
  meiDasBoth: REGISTRY_2026.meiDas.value.both,
  meiDasTruckerInss: REGISTRY_2026.meiDas.value.truckerInss,
};

// Referência 2027 para comparativo 2026 x 2027 (projeções/propostas separadas da base ativa)
export const COMPARATIVE_2027 = {
  minimumWage: REGISTRY_2027.minimumWage.value,
  inssCeiling: REGISTRY_2027.inssTable.value.ceiling,
  inssMaxContribution: REGISTRY_2027.inssTable.value.maxContribution,
  inssBrackets: REGISTRY_2027.inssTable.value.brackets,
  familySalaryThreshold: REGISTRY_2027.familySalary.value.threshold,
  familySalaryValue: REGISTRY_2027.familySalary.value.value,
  unemploymentMin: REGISTRY_2027.unemploymentTable.value.minValue,
  unemploymentMax: REGISTRY_2027.unemploymentTable.value.maxValue,
  pisIncomeLimit: REGISTRY_2027.pisPasep.value.incomeLimit,
  pisMaxValue: REGISTRY_2027.pisPasep.value.maxValue,
  pisBaseYear: REGISTRY_2027.pisPasep.value.baseYear,
  meiDasCommerce: REGISTRY_2027.meiDas.value.commerce,
  meiDasServices: REGISTRY_2027.meiDas.value.services,
  meiDasBoth: REGISTRY_2027.meiDas.value.both,
  meiDasTruckerInss: REGISTRY_2027.meiDas.value.truckerInss,
};
