import { ACTIVE_YEAR } from '../config/taxConstants';
import type { CalculationResult } from '../types';
import { formatCurrency } from './formatters';

// Linhas de resumo compartilhado do holerite (rows do SimulationShareContext
// + summaryText do "Copiar Resumo"/WhatsApp da view) — Fase 1 (H5/M2).
//
// H5: o bruto das rows/summaryText e o ResultCard "Salário Bruto Total"
// excluíam o salário-família, enquanto o holerite na tela e o líquido
// (taxService) o incluem — a conta Bruto − INSS − IRPF ≠ Líquido.
// O bruto aqui é o mesmo `totalGross` do PayslipTable: base + adicionais +
// extras + salário-família.
//
// M2: a pensão alimentícia sumia do resumo inline e o consignado sumia dos
// dois textos. Ambos entram nas rows e no summaryText quando > 0, com os
// mesmos rótulos do holerite/PDF ("Pensão Alimentícia" e
// "Empréstimo Consignado").

export const buildSalaryShareGross = (result: CalculationResult): number =>
  result.grossSalary +
  result.insalubrityValue +
  result.dangerousnessValue +
  result.totalExtras +
  result.familySalary;

export const familySalaryShareLabel = (count: number): string =>
  `Salário-Família (${count} ${count === 1 ? 'filho' : 'filhos'})`;

/**
 * Aviso de IRPF da tela (Fase 4/M6) — mesma condição dos banners da
 * SalaryView, com a fonte legal que a tela já cita (Lei nº 15.270/2025).
 * Devolve o texto do resumo e a linha das rows, ou null quando o cenário
 * não tem aviso: isento quando o IRPF é R$ 0,00 com bruto até R$ 5.000
 * (não basta o "IRPF: R$ 0,00" sozinho); redutor gradual na faixa de
 * transição de R$ 5.000 a R$ 7.350.
 */
function irpfNotice(result: CalculationResult): { text: string; row: [string, string] } | null {
  if (result.irpf === 0 && result.grossSalary <= 5000) {
    return {
      text: `Isento de IRPF ${ACTIVE_YEAR} pela Lei nº 15.270/2025 (faixa de isenção até R$ 5.000,00)`,
      row: ['Isento de IRPF', `Lei nº 15.270/2025 (faixa até R$ 5.000,00)`],
    };
  }
  if (result.grossSalary > 5000 && result.grossSalary <= 7350) {
    return {
      text: `Redutor Gradual IRPF ${ACTIVE_YEAR} aplicado (Lei nº 15.270/2025 — transição de R$ 5.000 a R$ 7.350)`,
      row: ['Redutor Gradual IRPF', `Lei nº 15.270/2025 (transição de R$ 5.000 a R$ 7.350)`],
    };
  }
  return null;
}

export const buildSalaryShareRows = (
  result: CalculationResult,
  familySalaryCount: number,
): [string, string][] => {
  const notice = irpfNotice(result);
  return [
    ['Salário Bruto', formatCurrency(buildSalaryShareGross(result))],
    ...(result.familySalary > 0
      ? [[familySalaryShareLabel(familySalaryCount), formatCurrency(result.familySalary)] as [string, string]]
      : []),
    ['INSS', formatCurrency(result.inss)],
    ['IRRF', formatCurrency(result.irpf)],
    ...(result.alimonyDiscount > 0
      ? [['Pensão Alimentícia', formatCurrency(result.alimonyDiscount)] as [string, string]]
      : []),
    ...(result.consignedDiscount > 0
      ? [['Empréstimo Consignado', formatCurrency(result.consignedDiscount)] as [string, string]]
      : []),
    ['Salário Líquido', formatCurrency(result.finalNetSalary)],
    [`FGTS Mensal (${Math.round((result.fgtsRateApplied ?? 0.08) * 100)}%)`, formatCurrency(result.fgtsMonthly)],
    ...(notice ? [notice.row] : []),
  ];
};

export const buildSalarySummaryText = (
  result: CalculationResult,
  familySalaryCount: number,
): string => {
  const notice = irpfNotice(result);
  return [
    `Salário Bruto: ${formatCurrency(buildSalaryShareGross(result))}`,
    ...(result.familySalary > 0
      ? [`${familySalaryShareLabel(familySalaryCount)}: ${formatCurrency(result.familySalary)}`]
      : []),
    `INSS: ${formatCurrency(result.inss)}`,
    `IRPF: ${formatCurrency(result.irpf)}`,
    ...(result.alimonyDiscount > 0
      ? [`Pensão Alimentícia: ${formatCurrency(result.alimonyDiscount)}`]
      : []),
    ...(result.consignedDiscount > 0
      ? [`Empréstimo Consignado: ${formatCurrency(result.consignedDiscount)}`]
      : []),
    `Salário Líquido (${ACTIVE_YEAR}): ${formatCurrency(result.finalNetSalary)}`,
    ...(notice ? [notice.text] : []),
  ].join('\n');
};
