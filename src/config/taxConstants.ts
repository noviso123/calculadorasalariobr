/**
 * Constantes Tributárias, Previdenciárias e Trabalhistas — Exercício 2027
 * Fontes e Referências:
 *  - PLOA 2027 / Projeção INPC (5,40%): Salário Mínimo Projetado R$ 1.741,00 e Teto INSS R$ 8.933,23
 *    (Aguardando Decreto Presidencial de dez/2026 e Portaria Interministerial MPS/MF de jan/2027)
 *  - Lei nº 15.270/2025: Tabela IRRF, Isenção Mensal até R$ 5.000,00, Redutor Linear até R$ 7.350,00 e IRPF Mínimo Alta Renda
 *  - Emenda Constitucional nº 135/2024: Limite de renda do Abono Salarial PIS/PASEP 2027 (ano-base 2025: R$ 2.873,87)
 *  - Lei nº 13.932/2019: Tabela progressiva de alíquotas do FGTS Saque-Aniversário
 *  - CLT (Decreto-lei nº 5.452/1943 — Art. 59, 66, 73, 130, 137, 192, 193, 244, 484-A)
 *  - Lei Complementar nº 123/2006 (Simples Nacional Anexos I, III, IV e V) e Lei nº 14.431/2022 (Consignado)
 */

export const BASE_TABLE_YEAR = 2027;
export const ACTIVE_YEAR = Math.max(BASE_TABLE_YEAR, new Date().getFullYear());
export const TAX_YEAR = ACTIVE_YEAR;
export const PREVIOUS_TAX_YEAR = 2026;

export const MINIMUM_WAGE_2027 = 1741.00;
export const MINIMUM_WAGE_2026 = 1621.00;
export const MINIMUM_WAGE = MINIMUM_WAGE_2027;

// Tabela Progressiva de INSS 2027 (Base PLOA / INPC ~5,40%)
export const INSS_BRACKETS = [
  { limit: 1741.00, rate: 0.075 },
  { limit: 3059.59, rate: 0.09 },
  { limit: 4589.40, rate: 0.12 },
  { limit: 8933.23, rate: 0.14 },
];

export const INSS_CEILING = 8933.23;
export const INSS_MAX_CONTRIBUTION = 1040.96;

export const DEDUCTION_PER_DEPENDENT = 189.59;
export const FAMILY_SALARY_THRESHOLD = 2087.32;
export const FAMILY_SALARY_VALUE = 71.19;

// Tabela Progressiva Mensal do IRPF 2027 (Lei nº 15.270/2025)
export const IRPF_BRACKETS = [
  { limit: 2428.80, rate: 0.00, deduction: 0.00 },
  { limit: 2826.65, rate: 0.075, deduction: 182.16 },
  { limit: 3751.05, rate: 0.15, deduction: 394.16 },
  { limit: 4664.68, rate: 0.225, deduction: 675.49 },
  { limit: Infinity, rate: 0.275, deduction: 908.73 },
];

export const SIMPLIFIED_DISCOUNT_VALUE = 607.20;

// Redutor Oficial de IRRF 2027 (Lei nº 15.270/2025) + Tributação Alta Renda
export const IR_EXEMPTION_LIMIT = 5000.00;
export const IR_TRANSITION_FLOOR = 5000.00;
export const IR_TRANSITION_CEILING = 7350.00;
export const IR_MAX_REDUTOR = 312.89;
export const IR_REDUTOR_CONSTANT = 978.62;
export const IR_REDUTOR_FACTOR = 0.133145;
export const IR_HIGH_INCOME_FLOOR_ANNUAL = 600000.00;
export const IR_HIGH_INCOME_CEILING_ANNUAL = 1200000.00;
export const IR_HIGH_INCOME_MAX_RATE = 0.10;
export const DIVIDENDS_WITHHOLDING_MONTHLY_LIMIT = 50000.00;
export const DIVIDENDS_WITHHOLDING_RATE = 0.10;

// Seguro-Desemprego 2027 (Piso R$ 1.741,00 | Teto Estimado R$ 2.654,66)
export const UNEMPLOYMENT_MIN_VALUE = 1741.00;
export const UNEMPLOYMENT_BRACKET_1_LIMIT = 2342.17;
export const UNEMPLOYMENT_BRACKET_1_RATE = 0.80;
export const UNEMPLOYMENT_BRACKET_2_LIMIT = 3904.01;
export const UNEMPLOYMENT_BRACKET_2_BASE = 1873.74;
export const UNEMPLOYMENT_BRACKET_2_EXCESS_RATE = 0.50;
export const UNEMPLOYMENT_MAX_VALUE = 2654.66;

// PIS/PASEP 2027 (EC nº 135/2024 — Ano-base 2025)
export const PIS_INCOME_LIMIT_2027 = 2873.87;
export const PIS_BASE_YEAR = 2025;
export const PIS_MAX_VALUE_2027 = 1741.00;
export const PIS_PAYMENT_CALENDAR_2027: { birthMonths: string; paymentMonth: string }[] = [
  { birthMonths: 'Janeiro', paymentMonth: 'Fevereiro de 2027' },
  { birthMonths: 'Fevereiro', paymentMonth: 'Março de 2027' },
  { birthMonths: 'Março e Abril', paymentMonth: 'Abril de 2027' },
  { birthMonths: 'Maio e Junho', paymentMonth: 'Maio de 2027' },
  { birthMonths: 'Julho e Agosto', paymentMonth: 'Junho de 2027' },
  { birthMonths: 'Setembro e Outubro', paymentMonth: 'Julho de 2027' },
  { birthMonths: 'Novembro e Dezembro', paymentMonth: 'Agosto de 2027' },
];

// FGTS Saque-Aniversário (Lei nº 13.932/2019 — 7 Faixas Oficiais)
export interface FgtsBirthdayBracket {
  min: number;
  limit: number;
  rate: number;
  additionalParcel: number;
  label: string;
}

export const FGTS_BIRTHDAY_BRACKETS: FgtsBirthdayBracket[] = [
  { min: 0, limit: 500.00, rate: 0.50, additionalParcel: 0.00, label: 'Até R$ 500,00' },
  { min: 500.01, limit: 1000.00, rate: 0.40, additionalParcel: 50.00, label: 'De R$ 500,01 até R$ 1.000,00' },
  { min: 1000.01, limit: 5000.00, rate: 0.30, additionalParcel: 150.00, label: 'De R$ 1.000,01 até R$ 5.000,00' },
  { min: 5000.01, limit: 10000.00, rate: 0.20, additionalParcel: 650.00, label: 'De R$ 5.000,01 até R$ 10.000,00' },
  { min: 10000.01, limit: 15000.00, rate: 0.15, additionalParcel: 1150.00, label: 'De R$ 10.000,01 até R$ 15.000,00' },
  { min: 15000.01, limit: 20000.00, rate: 0.10, additionalParcel: 1900.00, label: 'De R$ 15.000,01 até R$ 20.000,00' },
  { min: 20000.01, limit: Infinity, rate: 0.05, additionalParcel: 2900.00, label: 'Acima de R$ 20.000,00' },
];

// Adicionais CLT (Insalubridade, Periculosidade e Hora Noturna Reduzida)
export const INSALUBRITY_RATES = {
  none: 0,
  min: 0.10,
  medium: 0.20,
  max: 0.40,
} as const;

export const DANGEROUSNESS_RATE = 0.30;
export const NIGHT_HOUR_REDUCTION_FACTOR = 60 / 52.5; // Art. 73 §1º CLT

// PJ e MEI 2027 (5% do Salário Mínimo R$ 87,05 + Tributos)
export const MEI_DAS_COMMERCE_2027 = 88.05;     // R$ 87,05 INSS + R$ 1,00 ICMS
export const MEI_DAS_SERVICES_2027 = 92.05;     // R$ 87,05 INSS + R$ 5,00 ISS
export const MEI_DAS_BOTH_2027 = 93.05;         // R$ 87,05 INSS + R$ 1,00 ICMS + R$ 5,00 ISS
export const MEI_DAS_TRUCKER_INSS_2027 = 208.92; // 12% INSS sobre R$ 1.741,00
export const MEI_ANNUAL_LIMIT = 81000.00;

export interface SimplesBracket {
  limit: number;
  rate: number;
  deduction: number;
}

export const SIMPLES_ANEXO_III_BRACKETS: SimplesBracket[] = [
  { limit: 180000.00, rate: 0.06, deduction: 0.00 },
  { limit: 360000.00, rate: 0.112, deduction: 9360.00 },
  { limit: 720000.00, rate: 0.135, deduction: 17640.00 },
  { limit: 1800000.00, rate: 0.16, deduction: 35640.00 },
  { limit: 3600000.00, rate: 0.21, deduction: 125640.00 },
  { limit: 4800000.00, rate: 0.33, deduction: 648000.00 },
];

export const SIMPLES_ANEXO_V_BRACKETS: SimplesBracket[] = [
  { limit: 180000.00, rate: 0.155, deduction: 0.00 },
  { limit: 360000.00, rate: 0.18, deduction: 4500.00 },
  { limit: 720000.00, rate: 0.195, deduction: 9900.00 },
  { limit: 1800000.00, rate: 0.205, deduction: 17100.00 },
  { limit: 3600000.00, rate: 0.23, deduction: 62100.00 },
  { limit: 4800000.00, rate: 0.305, deduction: 540000.00 },
];

// Referência Oficial 2026 para comparativo histórico no Hub de Tabelas
export const REFERENCE_2026 = {
  minimumWage: 1621.00,
  inssCeiling: 8475.55,
  inssMaxContribution: 988.09,
  inssBrackets: [
    { limit: 1621.00, rate: 0.075 },
    { limit: 2902.84, rate: 0.09 },
    { limit: 4354.27, rate: 0.12 },
    { limit: 8475.55, rate: 0.14 },
  ],
  familySalaryThreshold: 1980.38,
  familySalaryValue: 67.54,
  unemploymentMin: 1621.00,
  unemploymentMax: 2518.65,
  meiDasServices: 86.05,
};
