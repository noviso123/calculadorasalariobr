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
 *   - EC nº 135/2024 + Resolução CODEFAT (PIS/PASEP ano-base 2024: limite R$ 2.765,93)
 *
 * A partir de 01/01/2027 às 00h01 (America/Sao_Paulo):
 *   Parâmetros de 2027 são ativados de forma independente somente após publicação oficial e validação.
 *
 * Live bindings (P1 — riscos da virada 2026→2027):
 *   As constantes abaixo NÃO são mais congeladas no load do módulo. Elas são
 *   `export let` e refletem o último snapshot resolvido por refreshTaxConstants
 *   (acionado pelo TaxRuntimeContext a cada 60 s e após sincronização com o
 *   servidor). resolveTaxConstants(now) é puro e não muta o módulo;
 *   getTaxConstantsSnapshot() devolve o snapshot vigente; refreshTaxConstants(now)
 *   reaplica as constantes e retorna true somente quando o fingerprint muda.
 *   Nenhum valor legal muda aqui — só a forma de acesso.
 *
 * Anos:
 *   - baseYear: ano-base do calendário em America/Sao_Paulo (2027 pós-virada).
 *   - displayBaseYear / activeYear / ACTIVE_YEAR: ano das tabelas efetivamente
 *     em uso (2026 enquanto houver fallback seguro; rodapé e PDFs usam ACTIVE_YEAR).
 */

import {
  FgtsBirthdayBracket,
  REGISTRY_2026,
  REGISTRY_2027,
  SimplesBracket,
} from './taxParametersRegistry';
import {
  ActiveTaxParameters,
  getActiveTaxRuntime,
  reviveActiveTaxParameters,
} from './yearTransitionEngine';

export type { FgtsBirthdayBracket, SimplesBracket };

/**
 * Snapshot resolvido das constantes ativas em um instante.
 * activeYear = displayBaseYear (ano das tabelas em uso); baseYear é o ano-base
 * do calendário e pode divergir de activeYear enquanto houver fallback 2026.
 */
export interface TaxConstantsSnapshot extends ActiveTaxParameters {
  baseYear: 2026 | 2027;
  displayBaseYear: 2026 | 2027;
  activeYear: 2026 | 2027;
  versionId: string;
  resolvedAt: string;
  fingerprint: string;
}

function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_k, v) => (v === Infinity ? '__INFINITY__' : v)) ?? 'null';
}

function computeTaxConstantsFingerprint(
  snapshot: Omit<TaxConstantsSnapshot, 'resolvedAt' | 'fingerprint'>
): string {
  return stableStringify(snapshot);
}

/**
 * Resolve as constantes ativas para o instante `now` sem mutar o módulo.
 * Puro: pode ser chamado em testes e em SSR sem efeitos colaterais.
 */
export function resolveTaxConstants(now: Date = new Date()): TaxConstantsSnapshot {
  const runtime = getActiveTaxRuntime(now);
  const params = reviveActiveTaxParameters(runtime.effectiveParameters);
  const base: Omit<TaxConstantsSnapshot, 'resolvedAt' | 'fingerprint'> = {
    baseYear: runtime.baseYear,
    displayBaseYear: runtime.displayBaseYear,
    activeYear: runtime.displayBaseYear,
    versionId: runtime.versionId,
    ...params,
  };
  return {
    ...base,
    resolvedAt: now.toISOString(),
    fingerprint: computeTaxConstantsFingerprint(base),
  };
}

let currentSnapshot: TaxConstantsSnapshot = resolveTaxConstants();

export let BASE_TABLE_YEAR: 2026 | 2027 = currentSnapshot.displayBaseYear;
export let ACTIVE_YEAR: 2026 | 2027 = currentSnapshot.activeYear;
export let TAX_YEAR: 2026 | 2027 = currentSnapshot.activeYear;
/** Ano-base do calendário (2027 pós-virada). Distinto do ano exibido (ACTIVE_YEAR). */
export let BASE_YEAR: 2026 | 2027 = currentSnapshot.baseYear;
export const PREVIOUS_TAX_YEAR = 2026;
export const COMPARATIVE_YEAR = 2027;

// Parâmetros explícitos de referência histórica (2026 oficial) e comparativo/projeção (2027)
export const MINIMUM_WAGE_2026 = REGISTRY_2026.minimumWage.value;
export const MINIMUM_WAGE_2027 = REGISTRY_2027.minimumWage.value; // PROPOSTA PLOA 2027
export let MINIMUM_WAGE = currentSnapshot.minimumWage;

// Tabela Progressiva de INSS ativa (2026 oficial até virada; depois 2027 se publicado/validado)
export let INSS_BRACKETS = currentSnapshot.inssBrackets;
export let INSS_CEILING = currentSnapshot.inssCeiling;
export let INSS_MAX_CONTRIBUTION = currentSnapshot.inssMaxContribution;

export let DEDUCTION_PER_DEPENDENT = currentSnapshot.deductionPerDependent;
export let FAMILY_SALARY_THRESHOLD = currentSnapshot.familySalaryThreshold;
export let FAMILY_SALARY_VALUE = currentSnapshot.familySalaryValue;

// Tabela Progressiva Mensal do IRPF (Lei nº 15.270/2025)
export let IRPF_BRACKETS = currentSnapshot.irpfBrackets;
export let SIMPLIFIED_DISCOUNT_VALUE = currentSnapshot.simplifiedDiscountValue;

// Redutor Oficial de IRRF + Tributação Alta Renda (Lei nº 15.270/2025)
export let IR_EXEMPTION_LIMIT = currentSnapshot.irExemptionLimit;
export let IR_TRANSITION_FLOOR = currentSnapshot.irTransitionFloor;
export let IR_TRANSITION_CEILING = currentSnapshot.irTransitionCeiling;
export let IR_MAX_REDUTOR = currentSnapshot.irMaxRedutor;
export let IR_REDUTOR_CONSTANT = currentSnapshot.irRedutorConstant;
export let IR_REDUTOR_FACTOR = currentSnapshot.irRedutorFactor;
export let IR_HIGH_INCOME_FLOOR_ANNUAL = currentSnapshot.irHighIncomeFloorAnnual;
export let IR_HIGH_INCOME_CEILING_ANNUAL = currentSnapshot.irHighIncomeCeilingAnnual;
export let IR_HIGH_INCOME_MAX_RATE = currentSnapshot.irHighIncomeMaxRate;
export let DIVIDENDS_WITHHOLDING_MONTHLY_LIMIT = currentSnapshot.dividendsWithholdingMonthlyLimit;
export let DIVIDENDS_WITHHOLDING_RATE = currentSnapshot.dividendsWithholdingRate;

// Seguro-Desemprego ativo (MTE / CODEFAT)
export let UNEMPLOYMENT_MIN_VALUE = currentSnapshot.unemploymentMinValue;
export let UNEMPLOYMENT_BRACKET_1_LIMIT = currentSnapshot.unemploymentBracket1Limit;
export let UNEMPLOYMENT_BRACKET_1_RATE = currentSnapshot.unemploymentBracket1Rate;
export let UNEMPLOYMENT_BRACKET_2_LIMIT = currentSnapshot.unemploymentBracket2Limit;
export let UNEMPLOYMENT_BRACKET_2_BASE = currentSnapshot.unemploymentBracket2Base;
export let UNEMPLOYMENT_BRACKET_2_EXCESS_RATE = currentSnapshot.unemploymentBracket2ExcessRate;
export let UNEMPLOYMENT_MAX_VALUE = currentSnapshot.unemploymentMaxValue;

// PIS/PASEP ativo (EC nº 135/2024)
export let PIS_INCOME_LIMIT = currentSnapshot.pisIncomeLimit;
export let PIS_BASE_YEAR = currentSnapshot.pisBaseYear;
export let PIS_MAX_VALUE = currentSnapshot.pisMaxValue;
export let PIS_PAYMENT_CALENDAR = currentSnapshot.pisCalendar;

// Referências explícitas para o módulo comparativo de 2027 (NÃO usadas nas simulações de 2026)
export const PIS_INCOME_LIMIT_2027 = REGISTRY_2027.pisPasep.value.incomeLimit;
export const PIS_MAX_VALUE_2027 = REGISTRY_2027.pisPasep.value.maxValue;
export const PIS_PAYMENT_CALENDAR_2027 = REGISTRY_2027.pisPasep.value.calendar;

// FGTS Saque-Aniversário (Lei nº 13.932/2019 — 7 Faixas Oficiais)
export let FGTS_BIRTHDAY_BRACKETS: FgtsBirthdayBracket[] = currentSnapshot.fgtsRules.birthdayBrackets;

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
export let MEI_DAS_INSS_5_PERCENT = currentSnapshot.meiDas.inss5Percent;
export let MEI_DAS_COMMERCE = currentSnapshot.meiDas.commerce;
export let MEI_DAS_SERVICES = currentSnapshot.meiDas.services;
export let MEI_DAS_BOTH = currentSnapshot.meiDas.both;
export let MEI_DAS_TRUCKER_INSS = currentSnapshot.meiDas.truckerInss;
export let MEI_ANNUAL_LIMIT = currentSnapshot.meiDas.annualLimit;

// Referência explícita MEI 2027 (PROPOSTA PLOA — apenas para comparativos)
export const MEI_DAS_COMMERCE_2027 = REGISTRY_2027.meiDas.value.commerce;
export const MEI_DAS_SERVICES_2027 = REGISTRY_2027.meiDas.value.services;
export const MEI_DAS_BOTH_2027 = REGISTRY_2027.meiDas.value.both;
export const MEI_DAS_TRUCKER_INSS_2027 = REGISTRY_2027.meiDas.value.truckerInss;

export let SIMPLES_ANEXO_III_BRACKETS: SimplesBracket[] = currentSnapshot.simplesAnexoIII;
export let SIMPLES_ANEXO_V_BRACKETS: SimplesBracket[] = currentSnapshot.simplesAnexoV;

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

function applyTaxConstantsSnapshot(snapshot: TaxConstantsSnapshot): void {
  currentSnapshot = snapshot;
  BASE_TABLE_YEAR = snapshot.displayBaseYear;
  BASE_YEAR = snapshot.baseYear;
  ACTIVE_YEAR = snapshot.activeYear;
  TAX_YEAR = snapshot.activeYear;
  MINIMUM_WAGE = snapshot.minimumWage;
  INSS_BRACKETS = snapshot.inssBrackets;
  INSS_CEILING = snapshot.inssCeiling;
  INSS_MAX_CONTRIBUTION = snapshot.inssMaxContribution;
  DEDUCTION_PER_DEPENDENT = snapshot.deductionPerDependent;
  FAMILY_SALARY_THRESHOLD = snapshot.familySalaryThreshold;
  FAMILY_SALARY_VALUE = snapshot.familySalaryValue;
  IRPF_BRACKETS = snapshot.irpfBrackets;
  SIMPLIFIED_DISCOUNT_VALUE = snapshot.simplifiedDiscountValue;
  IR_EXEMPTION_LIMIT = snapshot.irExemptionLimit;
  IR_TRANSITION_FLOOR = snapshot.irTransitionFloor;
  IR_TRANSITION_CEILING = snapshot.irTransitionCeiling;
  IR_MAX_REDUTOR = snapshot.irMaxRedutor;
  IR_REDUTOR_CONSTANT = snapshot.irRedutorConstant;
  IR_REDUTOR_FACTOR = snapshot.irRedutorFactor;
  IR_HIGH_INCOME_FLOOR_ANNUAL = snapshot.irHighIncomeFloorAnnual;
  IR_HIGH_INCOME_CEILING_ANNUAL = snapshot.irHighIncomeCeilingAnnual;
  IR_HIGH_INCOME_MAX_RATE = snapshot.irHighIncomeMaxRate;
  DIVIDENDS_WITHHOLDING_MONTHLY_LIMIT = snapshot.dividendsWithholdingMonthlyLimit;
  DIVIDENDS_WITHHOLDING_RATE = snapshot.dividendsWithholdingRate;
  UNEMPLOYMENT_MIN_VALUE = snapshot.unemploymentMinValue;
  UNEMPLOYMENT_BRACKET_1_LIMIT = snapshot.unemploymentBracket1Limit;
  UNEMPLOYMENT_BRACKET_1_RATE = snapshot.unemploymentBracket1Rate;
  UNEMPLOYMENT_BRACKET_2_LIMIT = snapshot.unemploymentBracket2Limit;
  UNEMPLOYMENT_BRACKET_2_BASE = snapshot.unemploymentBracket2Base;
  UNEMPLOYMENT_BRACKET_2_EXCESS_RATE = snapshot.unemploymentBracket2ExcessRate;
  UNEMPLOYMENT_MAX_VALUE = snapshot.unemploymentMaxValue;
  PIS_INCOME_LIMIT = snapshot.pisIncomeLimit;
  PIS_BASE_YEAR = snapshot.pisBaseYear;
  PIS_MAX_VALUE = snapshot.pisMaxValue;
  PIS_PAYMENT_CALENDAR = snapshot.pisCalendar;
  FGTS_BIRTHDAY_BRACKETS = snapshot.fgtsRules.birthdayBrackets;
  MEI_DAS_INSS_5_PERCENT = snapshot.meiDas.inss5Percent;
  MEI_DAS_COMMERCE = snapshot.meiDas.commerce;
  MEI_DAS_SERVICES = snapshot.meiDas.services;
  MEI_DAS_BOTH = snapshot.meiDas.both;
  MEI_DAS_TRUCKER_INSS = snapshot.meiDas.truckerInss;
  MEI_ANNUAL_LIMIT = snapshot.meiDas.annualLimit;
  SIMPLES_ANEXO_III_BRACKETS = snapshot.simplesAnexoIII;
  SIMPLES_ANEXO_V_BRACKETS = snapshot.simplesAnexoV;
}

/**
 * Devolve uma cópia do snapshot vigente (o estado atual das live bindings).
 * As tabelas são copiadas para que o chamador não mute o estado do módulo.
 */
export function getTaxConstantsSnapshot(): TaxConstantsSnapshot {
  const snap = currentSnapshot;
  return {
    ...snap,
    inssBrackets: snap.inssBrackets.map((b) => ({ ...b })),
    irpfBrackets: snap.irpfBrackets.map((b) => ({ ...b })),
    pisCalendar: snap.pisCalendar.map((c) => ({ ...c })),
    fgtsRules: {
      ...snap.fgtsRules,
      birthdayBrackets: snap.fgtsRules.birthdayBrackets.map((b) => ({ ...b })),
    },
    meiDas: { ...snap.meiDas },
    simplesAnexoIII: snap.simplesAnexoIII.map((b) => ({ ...b })),
    simplesAnexoV: snap.simplesAnexoV.map((b) => ({ ...b })),
  };
}

/**
 * Re-resolve as constantes para o instante `now` e reaplica as live bindings
 * somente quando algo mudou. Retorna true quando houve mudança — inclusive
 * quando só o baseYear muda (virada com fallback 2026: os valores legais
 * permanecem, mas o fingerprint muda pelo baseYear 2026 → 2027).
 */
export function refreshTaxConstants(now: Date = new Date()): boolean {
  const next = resolveTaxConstants(now);
  if (next.fingerprint === currentSnapshot.fingerprint) {
    return false;
  }
  applyTaxConstantsSnapshot(next);
  return true;
}
