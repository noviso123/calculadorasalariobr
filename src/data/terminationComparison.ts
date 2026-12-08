// Comparativo por motivo de desligamento da rescisão (Leva 2, item 4).
// Extraído de TerminationView para que o PDF (pdfGenerator.ts) possa
// reutilizar exatamente os mesmos números da tela, sem ciclo de importação
// (a view importa o gerador de PDF; o gerador importa daqui).
// Os valores são calculados pelo motor (calculateTermination) sobre um caso
// de referência — salário de R$ 3.000,00, 27 meses de casa (admissão
// 01/03/2024, saída 15/06/2026 — o mesmo caso do exemplo resolvido do
// guia de rescisão), sem férias vencidas, sem adiantamento do 13º, sem
// extras, sem dependentes e sem consignado.
import { calculateTermination } from '../services/taxService';
import { formatCurrency } from '../utils/formatters';
import type { TerminationInput, NoticeStatus, ExtrasInput, ConsignedInput } from '../types';

export const TERMINATION_COMPARISON_REFERENCE = {
  grossSalary: 3000,
  startDate: '2024-03-01',
  endDate: '2026-06-15',
  monthsWorked: 27,
};

export interface TerminationComparisonRow {
  key: string;
  label: string;
  legalBasis: string;
  trctNet: number;
  fgtsToWithdraw: number;
  fgtsFine: number;
  unemployment: string;
}

// Mesmos valores-padrão de extras/consignado usados no formulário da
// rescisão (sem horas extras, sem consignado).
const COMPARISON_EXTRAS: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: true,
  applyNightHourReduction: true,
};
const COMPARISON_CONSIGNED: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

const TERMINATION_COMPARISON_BASE: Omit<TerminationInput, 'reason' | 'noticeStatus'> = {
  grossSalary: TERMINATION_COMPARISON_REFERENCE.grossSalary,
  startDate: TERMINATION_COMPARISON_REFERENCE.startDate,
  endDate: TERMINATION_COMPARISON_REFERENCE.endDate,
  hasExpiredVacation: false,
  expiredVacationDouble: false,
  thirteenthAdvancePaid: false,
  includeDependents: false,
  dependents: 0,
  includeExtras: false,
  extras: COMPARISON_EXTRAS,
  includeConsigned: false,
  consigned: COMPARISON_CONSIGNED,
  unemploymentRequestNumber: 1,
};

export function buildTerminationComparison(): TerminationComparisonRow[] {
  // O término de contrato por prazo determinado não é um `reason` do
  // serviço: ele gera exatamente as mesmas verbas do pedido de demissão
  // (saldo + férias proporcionais + 1/3 + 13º proporcional, sem aviso,
  // sem multa, sem saque e sem seguro-desemprego) — por isso é calculado
  // com `resignation` + aviso trabalhado e rotulado com a sua base legal
  // própria (CLT, arts. 443 e 445).
  const cases: { key: string; label: string; legalBasis: string; reason: TerminationInput['reason']; noticeStatus: NoticeStatus }[] = [
    { key: 'dismissal_no_cause', label: 'Sem justa causa', legalBasis: 'CLT, arts. 477 e 487; Lei nº 12.506/2011', reason: 'dismissal_no_cause', noticeStatus: 'indemnified' },
    { key: 'resignation', label: 'Pedido de demissão', legalBasis: 'CLT, art. 487, §2º', reason: 'resignation', noticeStatus: 'worked' },
    { key: 'agreement', label: 'Acordo comum', legalBasis: 'CLT, art. 484-A', reason: 'agreement', noticeStatus: 'indemnified' },
    { key: 'dismissal_cause', label: 'Justa causa', legalBasis: 'CLT, art. 482', reason: 'dismissal_cause', noticeStatus: 'worked' },
    { key: 'term_end', label: 'Término de contrato', legalBasis: 'CLT, arts. 443 e 445 (prazo determinado)', reason: 'resignation', noticeStatus: 'worked' },
  ];
  return cases.map((c) => {
    const r = calculateTermination({ ...TERMINATION_COMPARISON_BASE, reason: c.reason, noticeStatus: c.noticeStatus });
    return {
      key: c.key,
      label: c.label,
      legalBasis: c.legalBasis,
      trctNet: r.finalNetTermination,
      fgtsToWithdraw: r.finalFgtsToWithdraw,
      fgtsFine: r.fgtsFine,
      unemployment:
        r.unemploymentEstimate?.eligible
          ? `${r.unemploymentEstimate.estimatedParcels} × ${formatCurrency(r.unemploymentEstimate.estimatedInstallment)}`
          : 'Não',
    };
  });
}

// Matriz qualitativa por motivo — o que cada desligamento gera (o
// "Sim" do aviso no pedido de demissão é o aviso trabalhado pelo
// empregado; na justa causa só há saldo de salário e férias vencidas
// + 1/3, se houver).
export const TERMINATION_RIGHTS_MATRIX: { verba: string; values: string[] }[] = [
  { verba: 'Saldo de salário', values: ['Sim', 'Sim', 'Sim', 'Sim', 'Sim'] },
  { verba: 'Aviso prévio', values: ['Sim (30–90 dias)', 'Trabalhado', 'Metade (50%)', 'Não', 'Não'] },
  { verba: 'Férias proporcionais + 1/3', values: ['Sim', 'Sim', 'Sim', 'Não', 'Sim'] },
  { verba: '13º proporcional', values: ['Sim', 'Sim', 'Sim', 'Não', 'Sim'] },
  { verba: 'Multa do FGTS', values: ['40%', 'Não', '20%', 'Não', 'Não'] },
  { verba: 'Saque do FGTS', values: ['100%', 'Não', '80%', 'Não', 'Não'] },
  { verba: 'Seguro-desemprego', values: ['Sim', 'Não', 'Não', 'Não', 'Não'] },
];

export const TERMINATION_COMPARISON_MOTIVES = [
  'Sem justa causa',
  'Pedido de demissão',
  'Acordo comum',
  'Justa causa',
  'Término de contrato',
];
