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

export const buildSalaryShareRows = (
  result: CalculationResult,
  familySalaryCount: number,
): [string, string][] => [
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
  ['FGTS Mensal (8%)', formatCurrency(result.fgtsMonthly)],
];

export const buildSalarySummaryText = (
  result: CalculationResult,
  familySalaryCount: number,
): string =>
  [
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
  ].join(' | ');
