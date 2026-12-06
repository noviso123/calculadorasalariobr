// Jovem Aprendiz — Parte 2: extinção do contrato de aprendizagem
// (CLT, art. 433) em férias, 13º e rescisão.
//
// Regras verificadas em fonte oficial antes de codificar (ver
// ~/workspace/calc-aprendiz/RELATORIO-FINAL.md, Parte 2):
// - FGTS do aprendiz: depósito de 2% (Lei nº 8.036/1990, art. 15);
// - término do contrato / 24 anos: saque 100% (art. 20, IX), sem multa;
// - dispensa sem hipótese legal: multa de 40% + saque 100% + indenização
//   do art. 479 CLT (metade até o termo) + seguro-desemprego (se cumprir
//   os requisitos); sem aviso prévio, em regra;
// - desempenho insuficiente e ausência escolar: sem multa (leitura
//   predominante) e saque DIVERGENTE (saldo retido);
// - falta grave: sem 13º proporcional, sem férias proporcionais, sem
//   multa e sem saque; a pedido do aprendiz: sem multa e sem saque.
// - Aviso prévio: não há, em regra, em nenhuma hipótese do aprendiz
//   (contrato por prazo determinado).
import { describe, it, expect } from 'vitest';
import { calculateTermination, calculateVacation, calculateThirteenth } from '../taxService';
import type { TerminationInput, VacationInput, ThirteenthInput, ExtrasInput, ConsignedInput } from '../../types';
import { buildTerminationShare } from '../../utils/shareSummaries';
import { buildTerminationPdf } from '../../utils/pdfGenerator';
import { formatCurrency } from '../../utils/formatters';

const baseExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: true,
  applyNightHourReduction: true,
};
const baseConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

// Contrato de 12 meses: 01/01/2025 a 31/12/2025, bruto R$ 1.800,00.
// Saldo FGTS estimado: 1.800 × 2% × 12 = R$ 432,00 (aprendiz) e
// 1.800 × 8% × 12 = R$ 1.728,00 (demais empregados).
const apprenticeBase = (overrides: Partial<TerminationInput> = {}): TerminationInput => ({
  grossSalary: 1800,
  startDate: '2025-01-01',
  endDate: '2025-12-31',
  reason: 'dismissal_no_cause',
  isApprentice: true,
  apprenticeReason: 'term_end',
  noticeStatus: 'worked',
  hasExpiredVacation: false,
  thirteenthAdvancePaid: false,
  includeDependents: false,
  dependents: 0,
  includeExtras: false,
  extras: baseExtras,
  includeConsigned: false,
  consigned: baseConsigned,
  ...overrides,
});

const pdfText = (doc: { output: (type: 'arraybuffer') => ArrayBuffer }): string =>
  Buffer.from(doc.output('arraybuffer')).toString('latin1').replace(/\u00A0/g, ' ');
const brl = (v: number): string => formatCurrency(v).replace(/\u00A0/g, ' ');

describe('Jovem Aprendiz — rescisão (CLT, art. 433)', () => {
  it('término do contrato: FGTS 2%/mês, saque 100%, sem multa, sem aviso, sem seguro-desemprego', () => {
    const res = calculateTermination(apprenticeBase({ apprenticeReason: 'term_end' }));

    expect(res.fgtsRateApplied).toBe(0.02);
    expect(res.estimatedFgtsBalance).toBe(432);
    expect(res.fgtsFineRate).toBe(0);
    expect(res.fgtsFine).toBe(0);
    expect(res.canWithdrawFgts).toBe(true);
    expect(res.fgtsWithdrawRate).toBe(1);
    expect(res.finalFgtsToWithdraw).toBe(432);
    expect(res.noticeWarning).toBe(0);
    expect(res.noticeDeduction).toBe(0);
    expect(res.indemnity479).toBe(0);
    expect(res.thirteenthProportional).toBe(1800);
    expect(res.vacationProportional).toBe(1800);
    expect(res.unemploymentEstimate).toBeUndefined();
  });

  it('dispensa sem hipótese legal: multa 40%, saque 100%, art. 479 e seguro-desemprego', () => {
    const res = calculateTermination(
      apprenticeBase({ apprenticeReason: 'dismissal_no_cause', monthsRemainingToTerm: 6, noticeStatus: 'indemnified' }),
    );

    // A indenização é metade da remuneração pelos 6 meses restantes.
    expect(res.indemnity479).toBe(5400);
    expect(res.estimatedFgtsBalance).toBe(432);
    expect(res.fgtsFineRate).toBe(0.4);
    expect(res.fgtsFine).toBe(172.8);
    expect(res.totalFgts).toBe(604.8);
    expect(res.finalFgtsToWithdraw).toBe(604.8);
    // Sem aviso prévio mesmo com noticeStatus 'indemnified' (guarda do serviço).
    expect(res.noticeWarning).toBe(0);
    expect(res.noticeDeduction).toBe(0);
    expect(res.thirteenthProportional).toBe(1800);
    expect(res.vacationProportional).toBe(1800);
    expect(res.unemploymentEstimate?.eligible).toBe(true);
    expect(res.unemploymentEstimate?.estimatedParcels).toBe(4);
    // 80% de R$ 1.800,00 = R$ 1.440,00, abaixo do piso do salário mínimo.
    expect(res.unemploymentEstimate?.estimatedInstallment).toBe(1621);
  });

  it('dispensa sem hipótese legal e sem meses restantes: art. 479 é zero', () => {
    const res = calculateTermination(apprenticeBase({ apprenticeReason: 'dismissal_no_cause' }));
    expect(res.indemnity479).toBe(0);
    expect(res.fgtsFineRate).toBe(0.4);
  });

  it('falta grave: sem 13º e sem férias proporcionais, sem multa e sem saque', () => {
    const res = calculateTermination(apprenticeBase({ apprenticeReason: 'serious_offense' }));

    expect(res.thirteenthProportional).toBe(0);
    expect(res.thirteenthPeriodLabel).toBe('Não devido (Justa Causa)');
    expect(res.vacationProportional).toBe(0);
    expect(res.balanceSalary).toBe(1800);
    expect(res.fgtsFineRate).toBe(0);
    expect(res.canWithdrawFgts).toBe(false);
    expect(res.fgtsWithdrawRate).toBe(0);
    expect(res.finalFgtsToWithdraw).toBe(0);
    expect(res.noticeWarning).toBe(0);
    expect(res.indemnity479).toBe(0);
    expect(res.unemploymentEstimate).toBeUndefined();
  });

  it('desempenho insuficiente: 13º e férias devidos, sem multa, saque retido (divergente)', () => {
    const res = calculateTermination(apprenticeBase({ apprenticeReason: 'poor_performance' }));

    expect(res.thirteenthProportional).toBe(1800);
    expect(res.vacationProportional).toBe(1800);
    expect(res.fgtsFineRate).toBe(0);
    expect(res.canWithdrawFgts).toBe(false);
    expect(res.fgtsWithdrawRate).toBe(0);
    expect(res.finalFgtsToWithdraw).toBe(0);
    expect(res.indemnity479).toBe(0);
    expect(res.unemploymentEstimate).toBeUndefined();
  });

  it('ausência escolar: mesmas verbas do desempenho insuficiente', () => {
    const res = calculateTermination(apprenticeBase({ apprenticeReason: 'school_absence' }));

    expect(res.thirteenthProportional).toBe(1800);
    expect(res.vacationProportional).toBe(1800);
    expect(res.fgtsFineRate).toBe(0);
    expect(res.canWithdrawFgts).toBe(false);
    expect(res.indemnity479).toBe(0);
    expect(res.unemploymentEstimate).toBeUndefined();
  });

  it('a pedido do aprendiz: sem multa, sem saque e sem desconto de aviso', () => {
    const res = calculateTermination(
      apprenticeBase({ apprenticeReason: 'apprentice_request', noticeStatus: 'not_fulfilled' }),
    );

    expect(res.thirteenthProportional).toBe(1800);
    expect(res.vacationProportional).toBe(1800);
    expect(res.fgtsFineRate).toBe(0);
    expect(res.canWithdrawFgts).toBe(false);
    expect(res.noticeDeduction).toBe(0);
    expect(res.indemnity479).toBe(0);
    expect(res.unemploymentEstimate).toBeUndefined();
  });

  it('controle não-aprendiz: saldo a 8%/mês, multa 40% de R$ 1.728,00, sem art. 479', () => {
    const res = calculateTermination({
      ...apprenticeBase(),
      isApprentice: undefined,
      apprenticeReason: undefined,
      reason: 'dismissal_no_cause',
      noticeStatus: 'worked',
    });

    expect(res.fgtsRateApplied).toBe(0.08);
    expect(res.estimatedFgtsBalance).toBe(1728);
    expect(res.fgtsFine).toBe(691.2);
    expect(res.finalFgtsToWithdraw).toBe(2419.2);
    expect(res.indemnity479).toBe(0);
  });
});

describe('Jovem Aprendiz — WhatsApp e PDF da rescisão', () => {
  it('rescisão com art. 479 traz a linha no resumo e no texto do WhatsApp', () => {
    const res = calculateTermination(
      apprenticeBase({ apprenticeReason: 'dismissal_no_cause', monthsRemainingToTerm: 6 }),
    );
    const share = buildTerminationShare(res, 0, '2025-12-31');

    // As rows e o texto do WhatsApp usam formatCurrency direto (com NBSP
    // entre "R$" e o número) — sem normalização, ao contrário do PDF.
    expect(share.rows).toContainEqual(['Indenização Art. 479 CLT', formatCurrency(5400)]);
    expect(share.summaryText).toContain(`Indenização Art. 479 CLT ${formatCurrency(5400)}`);
  });

  it('rescisão sem art. 479 não traz a linha no resumo', () => {
    const res = calculateTermination(apprenticeBase({ apprenticeReason: 'term_end' }));
    const share = buildTerminationShare(res, 0, '2025-12-31');

    expect(share.rows.some((row) => row[0].includes('479'))).toBe(false);
    expect(share.summaryText).not.toContain('479');
  });

  it('PDF da rescisão com art. 479 traz a linha com o valor', () => {
    const res = calculateTermination(
      apprenticeBase({ apprenticeReason: 'dismissal_no_cause', monthsRemainingToTerm: 6 }),
    );
    const text = pdfText(buildTerminationPdf(res));

    expect(text).toContain('Indenização Art. 479 CLT');
    expect(text).toContain(brl(5400));
  });
});

describe('Jovem Aprendiz — férias e 13º não mudam os valores', () => {
  it('férias do aprendiz: mesmo resultado do não-aprendiz', () => {
    const base: VacationInput = {
      grossSalary: 3000,
      includeDependents: false,
      dependents: 0,
      daysTaken: 30,
      sellDays: false,
      daysSold: 0,
      advanceThirteenth: false,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    };

    expect(calculateVacation({ ...base, isApprentice: true })).toEqual(calculateVacation(base));
  });

  it('13º do aprendiz: mesmo resultado do não-aprendiz', () => {
    const base: ThirteenthInput = {
      grossSalary: 3000,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    };

    expect(calculateThirteenth({ ...base, isApprentice: true })).toEqual(calculateThirteenth(base));
  });
});
