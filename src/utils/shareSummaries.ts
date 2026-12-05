import { ACTIVE_YEAR } from '../config/taxConstants';
import type {
  OvertimeResult,
  TerminationResult,
  ThirteenthResult,
  VacationResult,
} from '../types';
import { formatCurrency } from './formatters';

/**
 * Montagem pura dos textos de compartilhamento ("Copiar Resumo" /
 * "Compartilhar no WhatsApp") das views de rescisão, 13º, férias e horas
 * extras — Fase 1 da correção dos botões de share (H6, H7, M2).
 *
 * Cada builder recebe o resultado do `taxService` + a pensão alimentícia
 * (descontada na view, fora do cálculo) e devolve:
 * - `rows`: linhas do `registerSimulation` (WhatsApp genérico + PDF genérico);
 * - `summaryText`: texto do `ShareResultActions` (Copiar Resumo / WhatsApp
 *   in-view), com um segmento por linha (`'\n'` — o `buildMessage` quebra
 *   por quebra de linha; um `' | '` dentro de um segmento não quebra o
 *   bullet — Fase 2/H11).
 *
 * Regras:
 * - Só entram linhas com valor existente no cenário (`> 0` ou estimativa
 *   elegível); nada é inventado — tudo é lido do resultado da view.
 * - Rótulos evitam as palavras do filtro canônico do WhatsApp genérico
 *   (`bruto|inss|irrf|líquido`) quando o valor NÃO é o canônico, para a
 *   linha não ser descartada (ex.: "2ª Parcela (Dez)" em vez de
 *   "2ª Parcela Líquida").
 */

export type ShareRow = [string, string];

export interface ShareTexts {
  rows: ShareRow[];
  summaryText: string;
}

const nonNegative = (v: number): number => Math.max(0, v);

function condRow(condition: boolean, row: ShareRow): ShareRow[] {
  return condition ? [row] : [];
}

/** Rótulo da multa rescisória com a alíquota do cenário (40% / 20% / —). */
export function fgtsFineShareLabel(fgtsFineRate: number): string {
  return fgtsFineRate > 0
    ? `Multa Rescisória (${Math.round(fgtsFineRate * 100)}%)`
    : 'Multa Rescisória';
}

/**
 * Rescisão — H6 (rótulo "FGTS + Multa" era só a multa), H7 (líquido TRCT
 * ausente do inline) e M2 (aviso prévio, FGTS a sacar, seguro-desemprego,
 * pensão no inline, consignado + quitação).
 */
export function buildTerminationShare(result: TerminationResult, alimony: number): ShareTexts {
  const effectiveAlimony = nonNegative(alimony);
  const finalNet = Math.max(0, result.finalNetTermination - effectiveAlimony);
  const fineLabel = fgtsFineShareLabel(result.fgtsFineRate);
  const unemployment = result.unemploymentEstimate;
  const hasUnemploymentEstimate =
    Boolean(unemployment) && unemployment!.eligible && unemployment!.estimatedParcels > 0;
  const unemploymentValue = hasUnemploymentEstimate
    ? `${unemployment!.estimatedParcels} parcelas de ${formatCurrency(unemployment!.estimatedInstallment)}`
    : '';

  const rows: ShareRow[] = [
    ['Saldo de Salário', formatCurrency(result.balanceSalary)],
    ['Férias Proporcionais', formatCurrency(result.vacationProportional)],
    ['13º Proporcional', formatCurrency(result.thirteenthProportional)],
    ['INSS', formatCurrency(result.discountInss)],
    ['IRRF', formatCurrency(result.discountIr)],
    ...condRow(effectiveAlimony > 0, ['Pensão Alimentícia', formatCurrency(effectiveAlimony)]),
    ['Total Líquido (TRCT)', formatCurrency(finalNet)],
    ...condRow(result.noticeWarning > 0, ['Aviso Prévio Indenizado', formatCurrency(result.noticeWarning)]),
    ...condRow(result.consignedDiscount > 0, ['Empréstimo Consignado', formatCurrency(result.consignedDiscount)]),
    ...condRow(result.warrantyUsed > 0, ['Uso da Garantia FGTS', formatCurrency(result.warrantyUsed)]),
    ...condRow(result.fineUsed > 0, ['Uso da Multa Rescisória', formatCurrency(result.fineUsed)]),
    ...condRow(result.consignedDiscount > 0, ['Saldo Devedor Restante', formatCurrency(result.remainingLoanBalance)]),
    ...condRow(result.fgtsFine > 0, [fineLabel, formatCurrency(result.fgtsFine)]),
    ...condRow(result.finalFgtsToWithdraw > 0, ['FGTS a Sacar', formatCurrency(result.finalFgtsToWithdraw)]),
    ...condRow(hasUnemploymentEstimate, ['Seguro-Desemprego (estimativa)', unemploymentValue]),
  ];

  const segments: string[] = [
    `Rescisão CLT ${ACTIVE_YEAR}: Total Líquido (TRCT) ${formatCurrency(finalNet)}`,
    `Saldo de Salário ${formatCurrency(result.balanceSalary)}`,
    ...(result.noticeWarning > 0
      ? [`Aviso Prévio Indenizado ${formatCurrency(result.noticeWarning)}`]
      : []),
    `Férias Prop. ${formatCurrency(result.vacationProportional)}`,
    `13º Prop. ${formatCurrency(result.thirteenthProportional)}`,
    ...(effectiveAlimony > 0 ? [`Pensão Alimentícia ${formatCurrency(effectiveAlimony)}`] : []),
    ...(result.consignedDiscount > 0
      ? [`Empréstimo Consignado ${formatCurrency(result.consignedDiscount)}`]
      : []),
    ...(result.warrantyUsed > 0
      ? [`Uso da Garantia FGTS ${formatCurrency(result.warrantyUsed)}`]
      : []),
    ...(result.fineUsed > 0 ? [`Uso da Multa Rescisória ${formatCurrency(result.fineUsed)}`] : []),
    ...(result.consignedDiscount > 0
      ? [`Saldo Devedor Restante ${formatCurrency(result.remainingLoanBalance)}`]
      : []),
    ...(result.fgtsFine > 0 ? [`${fineLabel}: ${formatCurrency(result.fgtsFine)}`] : []),
    ...(result.finalFgtsToWithdraw > 0
      ? [`FGTS a Sacar ${formatCurrency(result.finalFgtsToWithdraw)}`]
      : []),
    ...(hasUnemploymentEstimate ? [`Seguro-Desemprego: ${unemploymentValue}`] : []),
  ];

  return { rows, summaryText: segments.join('\n') };
}

/**
 * 13º — H7 (2ª parcela líquida, headline da tela, ausente dos dois textos)
 * e M2 (pensão no inline, consignado ausente dos dois textos).
 */
export function buildThirteenthShare(result: ThirteenthResult, alimony: number): ShareTexts {
  const effectiveAlimony = nonNegative(alimony);
  const parcel2Net = Math.max(0, result.parcel2.finalValue - effectiveAlimony);
  const totalNet = Math.max(0, result.finalTotalNet - effectiveAlimony);

  const rows: ShareRow[] = [
    ['13º Bruto', formatCurrency(result.totalGross)],
    ['1ª Parcela', formatCurrency(result.parcel1.value)],
    ['2ª Parcela (Dez)', formatCurrency(parcel2Net)],
    ['INSS (2ª parcela)', formatCurrency(result.parcel2.inss)],
    ['IRRF (2ª parcela)', formatCurrency(result.parcel2.irpf)],
    ...condRow(effectiveAlimony > 0, ['Pensão Alimentícia', formatCurrency(effectiveAlimony)]),
    ...condRow(result.parcel2.consignedDiscount > 0, [
      'Empréstimo Consignado',
      formatCurrency(result.parcel2.consignedDiscount),
    ]),
    ['Total Líquido', formatCurrency(totalNet)],
  ];

  const segments: string[] = [
    `13º Salário ${ACTIVE_YEAR}: Bruto ${formatCurrency(result.totalGross)}`,
    `1ª Parcela: ${formatCurrency(result.parcel1.value)}`,
    `2ª Parcela Líquida (Dez): ${formatCurrency(parcel2Net)}`,
    ...(effectiveAlimony > 0 ? [`Pensão Alimentícia: ${formatCurrency(effectiveAlimony)}`] : []),
    ...(result.parcel2.consignedDiscount > 0
      ? [`Empréstimo Consignado: ${formatCurrency(result.parcel2.consignedDiscount)}`]
      : []),
    `Total Líquido: ${formatCurrency(totalNet)}`,
  ];

  return { rows, summaryText: segments.join('\n') };
}

/**
 * Férias — M2 (pensão no inline, consignado ausente dos dois textos, e os
 * componentes do inline somavam R$ 4.444,44 vs Total Bruto R$ 9.166,67 por
 * faltarem abono + 1/3 do abono + adiantamento do 13º).
 */
export function buildVacationShare(result: VacationResult, alimony: number): ShareTexts {
  const effectiveAlimony = nonNegative(alimony);
  const finalNet = Math.max(0, result.finalNetVacation - effectiveAlimony);

  const rows: ShareRow[] = [
    ['Férias Brutas', formatCurrency(result.vacationGross)],
    ['1/3 Constitucional', formatCurrency(result.vacationThird)],
    ...condRow(result.allowanceGross > 0, ['Abono Pecuniário', formatCurrency(result.allowanceGross)]),
    ...condRow(result.allowanceThird > 0, ['1/3 Abono Pecuniário', formatCurrency(result.allowanceThird)]),
    ...condRow(result.advanceThirteenth > 0, ['Adiantamento 13º', formatCurrency(result.advanceThirteenth)]),
    ['INSS', formatCurrency(result.discountInss)],
    ['IRRF', formatCurrency(result.discountIr)],
    ...condRow(effectiveAlimony > 0, ['Pensão Alimentícia', formatCurrency(effectiveAlimony)]),
    ...condRow(result.consignedDiscount > 0, ['Empréstimo Consignado', formatCurrency(result.consignedDiscount)]),
    ['Líquido de Férias', formatCurrency(finalNet)],
  ];

  const segments: string[] = [
    `Férias ${ACTIVE_YEAR}: Férias Brutas ${formatCurrency(result.vacationGross)}`,
    `1/3 Constitucional ${formatCurrency(result.vacationThird)}`,
    ...(result.allowanceGross > 0 ? [`Abono Pecuniário ${formatCurrency(result.allowanceGross)}`] : []),
    ...(result.allowanceThird > 0 ? [`1/3 Abono Pecuniário ${formatCurrency(result.allowanceThird)}`] : []),
    ...(result.advanceThirteenth > 0 ? [`Adiantamento 13º ${formatCurrency(result.advanceThirteenth)}`] : []),
    ...(effectiveAlimony > 0 ? [`Pensão Alimentícia ${formatCurrency(effectiveAlimony)}`] : []),
    ...(result.consignedDiscount > 0
      ? [`Empréstimo Consignado ${formatCurrency(result.consignedDiscount)}`]
      : []),
    `Líquido: ${formatCurrency(finalNet)}`,
  ];

  return { rows, summaryText: segments.join('\n') };
}

/**
 * Horas extras — M2 (pensão no inline; DSR e reflexos ausentes dos textos).
 * `dsrLabel` é o rótulo da tela (`dsrProportionalLabel`, ex.:
 * "DSR (Descanso Semanal Remunerado) (5/25 dias)").
 */
export function buildOvertimeShare(
  result: OvertimeResult,
  alimony: number,
  dsrLabel: string,
): ShareTexts {
  const effectiveAlimony = nonNegative(alimony);
  const net = Math.max(0, result.netExtras - effectiveAlimony);

  const rows: ShareRow[] = [
    ['Valor Hora', formatCurrency(result.hourlyRate)],
    ['Total Bruto Extras', formatCurrency(result.totalGrossExtras)],
    ...condRow(result.dsrValue > 0, [dsrLabel, formatCurrency(result.dsrValue)]),
    ['INSS Marginal', formatCurrency(result.additionalInss)],
    ['IRRF Marginal', formatCurrency(result.additionalIrpf)],
    ...condRow(effectiveAlimony > 0, ['Pensão Alimentícia', formatCurrency(effectiveAlimony)]),
    ...condRow(result.fgtsReflection > 0, ['Reflexo FGTS (8%)', formatCurrency(result.fgtsReflection)]),
    ...condRow(result.vacationThirdReflection > 0, [
      'Reflexo Férias + 1/3',
      formatCurrency(result.vacationThirdReflection),
    ]),
    ...condRow(result.thirteenthReflection > 0, [
      'Reflexo 13º',
      formatCurrency(result.thirteenthReflection),
    ]),
    ['Líquido Extra', formatCurrency(net)],
  ];

  const segments: string[] = [
    `Horas Extras ${ACTIVE_YEAR}: Valor Hora ${formatCurrency(result.hourlyRate)}`,
    `Total Bruto Extras: ${formatCurrency(result.totalGrossExtras)}`,
    ...(result.dsrValue > 0 ? [`${dsrLabel}: ${formatCurrency(result.dsrValue)}`] : []),
    ...(effectiveAlimony > 0 ? [`Pensão Alimentícia: ${formatCurrency(effectiveAlimony)}`] : []),
    ...(result.fgtsReflection > 0 ? [`Reflexo FGTS (8%): ${formatCurrency(result.fgtsReflection)}`] : []),
    ...(result.vacationThirdReflection > 0
      ? [`Reflexo Férias + 1/3: ${formatCurrency(result.vacationThirdReflection)}`]
      : []),
    ...(result.thirteenthReflection > 0
      ? [`Reflexo 13º: ${formatCurrency(result.thirteenthReflection)}`]
      : []),
    `Líquido: ${formatCurrency(net)}`,
  ];

  return { rows, summaryText: segments.join('\n') };
}
