/**
 * Constantes Tributárias e Previdenciárias Oficiais — Exercício 2026
 * Fontes:
 *  - Portaria Interministerial MPS/MF nº 13, de 9 de janeiro de 2026 (INSS, Teto e Salário-Família)
 *  - Decreto nº 12.797/2025 (Salário Mínimo Nacional 2026: R$ 1.621,00)
 *  - Lei nº 15.270/2025 (Tabela IRRF 2026, Isenção até R$ 5.000 e Redutor Linear até R$ 7.350)
 *  - MTE 2026 / INPC 3,90% (Tabela Oficial do Seguro-Desemprego 2026)
 *  - CLT (Decreto-lei nº 5.452/1943 — Art. 73, 130, 137, 192, 193)
 *  - Lei Complementar nº 123/2006 (Simples Nacional Anexos III e V)
 */

export const MINIMUM_WAGE_2026 = 1621.00;

export const INSS_BRACKETS = [
  { limit: 1621.00, rate: 0.075 },
  { limit: 2902.84, rate: 0.09 },
  { limit: 4354.27, rate: 0.12 },
  { limit: 8475.55, rate: 0.14 },
];

export const INSS_CEILING = 8475.55;

export const DEDUCTION_PER_DEPENDENT = 189.59;
export const FAMILY_SALARY_THRESHOLD = 1980.38;
export const FAMILY_SALARY_VALUE = 67.54;

// Tabela Progressiva Mensal do IRPF 2026
export const IRPF_BRACKETS = [
  { limit: 2428.80, rate: 0.00, deduction: 0.00 },
  { limit: 2826.65, rate: 0.075, deduction: 182.16 },
  { limit: 3751.05, rate: 0.15, deduction: 394.16 },
  { limit: 4664.68, rate: 0.225, deduction: 675.49 },
  { limit: Infinity, rate: 0.275, deduction: 908.73 },
];

export const SIMPLIFIED_DISCOUNT_VALUE = 607.20;

// Redutor Oficial de IRRF 2026 (Lei nº 15.270/2025)
export const IR_EXEMPTION_LIMIT = 5000.00;
export const IR_TRANSITION_FLOOR = 5000.00;
export const IR_TRANSITION_CEILING = 7350.00;
export const IR_MAX_REDUTOR = 312.89;
export const IR_REDUTOR_CONSTANT = 978.62;
export const IR_REDUTOR_FACTOR = 0.133145;

// Seguro-Desemprego 2026 (MTE — Piso R$ 1.621,00 | Teto R$ 2.518,65)
export const UNEMPLOYMENT_MIN_VALUE = 1621.00;
export const UNEMPLOYMENT_BRACKET_1_LIMIT = 2222.17;
export const UNEMPLOYMENT_BRACKET_1_RATE = 0.80;
export const UNEMPLOYMENT_BRACKET_2_LIMIT = 3703.99;
export const UNEMPLOYMENT_BRACKET_2_BASE = 1777.74;
export const UNEMPLOYMENT_BRACKET_2_EXCESS_RATE = 0.50;
export const UNEMPLOYMENT_MAX_VALUE = 2518.65;

// Adicionais CLT (Insalubridade, Periculosidade e Hora Noturna Reduzida)
export const INSALUBRITY_RATES = {
  none: 0,
  min: 0.10,
  medium: 0.20,
  max: 0.40,
} as const;

export const DANGEROUSNESS_RATE = 0.30;
export const NIGHT_HOUR_REDUCTION_FACTOR = 60 / 52.5; // Art. 73 §1º CLT

// PJ 2026
export const MEI_DAS_SERVICES_2026 = 86.05; // 5% de R$ 1.621,00 (R$ 81,05 INSS) + R$ 5,00 ISS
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
