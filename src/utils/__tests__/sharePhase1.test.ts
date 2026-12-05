import { describe, expect, it } from 'vitest';
import {
  calculateOvertime,
  calculateTermination,
  calculateThirteenth,
  calculateVacation,
} from '../../services/taxService';
import type {
  ConsignedInput,
  ExtrasInput,
  OvertimeInput,
  TerminationInput,
  ThirteenthInput,
  VacationInput,
} from '../../types';
import { formatCurrency } from '../formatters';
import {
  buildOvertimeShare,
  buildTerminationShare,
  buildThirteenthShare,
  buildVacationShare,
  fgtsFineShareLabel,
  type ShareTexts,
} from '../shareSummaries';

/**
 * Fase 1 — correção dos botões "Copiar Resumo" / "Compartilhar no WhatsApp"
 * (H6, H7, M2) nas views de rescisão, 13º, férias e horas extras.
 *
 * Cada cenário reproduz o cenário auditado em
 * `~/workspace/calc-share-audit/valores.md` com o `taxService` real: primeiro
 * os valores do cálculo são conferidos contra a auditoria e depois os textos
 * montados pelos builders puros (`rows` do WhatsApp genérico/PDF + `summaryText`
 * do Copiar Resumo/WhatsApp in-view).
 *
 * O rótulo do DSR é passado como literal no mesmo formato de
 * `dsrProportionalLabel` (Shared.tsx) para não importar React neste teste.
 */

const BRL = (v: number): string => formatCurrency(v);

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

function rowValue(texts: ShareTexts, label: string): string | undefined {
  return texts.rows.find(([l]) => l === label)?.[1];
}

function rowsText(texts: ShareTexts): string {
  return texts.rows.map(([label, value]) => `${label}: ${value}`).join('\n');
}

describe('Fase 1 share — Rescisão (H6, H7, M2)', () => {
  // Cenário auditado (valores.md §4.4): R$ 5.000, 01/03/2022 → 30/11/2026,
  // dispensa sem justa causa, aviso indenizado, 1 dependente, pensão R$ 400,
  // consignado saldo devedor R$ 8.000 com garantia FGTS.
  const terminationInput: TerminationInput = {
    grossSalary: 5000,
    startDate: '2022-03-01',
    endDate: '2026-11-30',
    reason: 'dismissal_no_cause',
    noticeStatus: 'indemnified',
    hasExpiredVacation: false,
    expiredVacationDouble: false,
    thirteenthAdvancePaid: false,
    includeDependents: true,
    dependents: 1,
    includeExtras: false,
    extras: baseExtras,
    includeConsigned: true,
    consigned: { ...baseConsigned, outstandingBalance: 8000, hasFgtsWarranty: true },
    unemploymentRequestNumber: 1,
  };

  it('reproduz os valores do cenário auditado no cálculo real', () => {
    const res = calculateTermination(terminationInput);
    expect(res.noticeWarning).toBe(7000);
    expect(res.fgtsFine).toBe(9120);
    expect(res.fgtsFineRate).toBe(0.4);
    expect(res.estimatedFgtsBalance).toBe(22800);
    expect(res.totalFgts).toBe(31920);
    expect(res.finalFgtsToWithdraw).toBe(31463.39);
    expect(res.consignedDiscount).toBe(7543.39);
    expect(res.warrantyUsed).toBe(456.61);
    expect(res.remainingLoanBalance).toBe(0);
    expect(Math.max(0, res.finalNetTermination - 400)).toBe(13609.15);
    expect(res.unemploymentEstimate?.eligible).toBe(true);
    expect(res.unemploymentEstimate?.estimatedParcels).toBe(5);
    expect(res.unemploymentEstimate?.estimatedInstallment).toBe(2518.65);
  });

  it('H6: renomeia "FGTS + Multa" para "Multa Rescisória (40%)" sem alterar o valor', () => {
    expect(fgtsFineShareLabel(0.4)).toBe('Multa Rescisória (40%)');
    const texts = buildTerminationShare(calculateTermination(terminationInput), 400);
    expect(texts.summaryText).toContain(`Multa Rescisória (40%): ${BRL(9120)}`);
    expect(texts.summaryText).not.toContain('FGTS + Multa');
    expect(rowValue(texts, 'Multa Rescisória (40%)')).toBe(BRL(9120));
    expect(texts.rows.some(([label]) => label.includes('FGTS + Multa'))).toBe(false);
  });

  it('H7 + M2: líquido TRCT, aviso, FGTS a sacar, seguro-desemprego, pensão e consignado/quitação nos dois textos', () => {
    const texts = buildTerminationShare(calculateTermination(terminationInput), 400);
    const rows = rowsText(texts);

    // Headline da tela (H7) — estava ausente do inline.
    expect(texts.summaryText).toContain(`Total Líquido (TRCT) ${BRL(13609.15)}`);
    expect(rowValue(texts, 'Total Líquido (TRCT)')).toBe(BRL(13609.15));
    // M2 — ausentes dos dois textos.
    expect(texts.summaryText).toContain(`Aviso Prévio Indenizado ${BRL(7000)}`);
    expect(rowValue(texts, 'Aviso Prévio Indenizado')).toBe(BRL(7000));
    expect(texts.summaryText).toContain(`FGTS a Sacar ${BRL(31463.39)}`);
    expect(rowValue(texts, 'FGTS a Sacar')).toBe(BRL(31463.39));
    expect(texts.summaryText).toContain(`Seguro-Desemprego: 5 parcelas de ${BRL(2518.65)}`);
    expect(rowValue(texts, 'Seguro-Desemprego (estimativa)')).toBe(`5 parcelas de ${BRL(2518.65)}`);
    // Pensão sumia do inline; consignado + quitação sumiam dos dois textos.
    expect(texts.summaryText).toContain(`Pensão Alimentícia ${BRL(400)}`);
    expect(rowValue(texts, 'Pensão Alimentícia')).toBe(BRL(400));
    expect(texts.summaryText).toContain(`Empréstimo Consignado ${BRL(7543.39)}`);
    expect(rowValue(texts, 'Empréstimo Consignado')).toBe(BRL(7543.39));
    expect(texts.summaryText).toContain(`Uso da Garantia FGTS ${BRL(456.61)}`);
    expect(rowValue(texts, 'Uso da Garantia FGTS')).toBe(BRL(456.61));
    expect(texts.summaryText).toContain(`Saldo Devedor Restante ${BRL(0)}`);
    expect(rowValue(texts, 'Saldo Devedor Restante')).toBe(BRL(0));

    // Nada de literal undefined/NaN e nenhum segmento com ' | ' interno.
    expect(texts.summaryText).not.toMatch(/undefined|NaN/);
    expect(rows).not.toMatch(/undefined|NaN/);
    expect(texts.summaryText.split('\n').length).toBe(12);
  });

  it('omite pensão, consignado/quitação, aviso, FGTS a sacar e seguro-desemprego quando não existem no cenário', () => {
    const texts = buildTerminationShare(
      calculateTermination({
        ...terminationInput,
        reason: 'dismissal_cause',
        noticeStatus: 'worked',
        includeConsigned: false,
        consigned: baseConsigned,
      }),
      0,
    );
    expect(texts.summaryText).not.toContain('Pensão');
    expect(texts.summaryText).not.toContain('Empréstimo Consignado');
    expect(texts.summaryText).not.toContain('Garantia FGTS');
    expect(texts.summaryText).not.toContain('Saldo Devedor Restante');
    expect(texts.summaryText).not.toContain('Aviso Prévio');
    expect(texts.summaryText).not.toContain('FGTS a Sacar');
    expect(texts.summaryText).not.toContain('Seguro-Desemprego');
    expect(texts.summaryText).not.toContain('Multa Rescisória');
    expect(rowsText(texts)).not.toContain('Pensão');
    expect(rowsText(texts)).not.toContain('Empréstimo Consignado');
    expect(rowsText(texts)).not.toContain('Seguro-Desemprego');
  });

  it('omite a estimativa de seguro-desemprego quando inelegível (não inventa parcelas)', () => {
    const texts = buildTerminationShare(
      calculateTermination({
        ...terminationInput,
        startDate: '2026-03-01',
        endDate: '2026-11-30',
        unemploymentRequestNumber: 1,
      }),
      0,
    );
    const res = calculateTermination({
      ...terminationInput,
      startDate: '2026-03-01',
      endDate: '2026-11-30',
      unemploymentRequestNumber: 1,
    });
    expect(res.unemploymentEstimate?.eligible).toBe(false);
    expect(texts.summaryText).not.toContain('Seguro-Desemprego');
    expect(rowsText(texts)).not.toContain('Seguro-Desemprego');
  });
});

describe('Fase 1 share — 13º Salário (H7, M2)', () => {
  // Cenário auditado (valores.md §4.2): R$ 5.000, 12 meses, média de extras
  // 10h50, pensão R$ 300, consignado parcela R$ 400.
  const thirteenthInput: ThirteenthInput = {
    grossSalary: 5000,
    monthsWorked: 12,
    includeDependents: false,
    dependents: 0,
    includeExtras: true,
    extras: { ...baseExtras, hours50: 10 },
    includeConsigned: true,
    consigned: { ...baseConsigned, monthlyInstallment: 400 },
  };

  it('reproduz os valores do cenário auditado no cálculo real', () => {
    const res = calculateThirteenth(thirteenthInput);
    expect(res.totalGross).toBe(5409.09);
    expect(res.parcel1.value).toBe(2704.55);
    expect(res.parcel2.inss).toBe(558.79);
    expect(res.parcel2.irpf).toBe(153.36);
    expect(res.parcel2.consignedDiscount).toBe(400);
    expect(res.parcel2.finalValue).toBe(1592.39);
    expect(Math.max(0, res.parcel2.finalValue - 300)).toBe(1292.39);
    // Subtração em ponto flutuante: 4296,94 − 300 = 3996,939999…; o texto
    // formatado arredonda corretamente — conferir com tolerância.
    expect(Math.max(0, res.finalTotalNet - 300)).toBeCloseTo(3996.94, 2);
  });

  it('H7 + M2: 2ª parcela líquida, pensão e consignado nos dois textos', () => {
    const texts = buildThirteenthShare(calculateThirteenth(thirteenthInput), 300);
    expect(texts.summaryText).toContain(`2ª Parcela Líquida (Dez): ${BRL(1292.39)}`);
    expect(rowValue(texts, '2ª Parcela (Dez)')).toBe(BRL(1292.39));
    expect(texts.summaryText).toContain(`Pensão Alimentícia: ${BRL(300)}`);
    expect(rowValue(texts, 'Pensão Alimentícia')).toBe(BRL(300));
    expect(texts.summaryText).toContain(`Empréstimo Consignado: ${BRL(400)}`);
    expect(rowValue(texts, 'Empréstimo Consignado')).toBe(BRL(400));
    // Valores que já estavam certos continuam presentes.
    expect(texts.summaryText).toContain(`1ª Parcela (sem descontos): ${BRL(2704.55)}`);
    expect(texts.summaryText).toContain(`Total Líquido: ${BRL(3996.94)}`);
    expect(texts.summaryText).not.toMatch(/undefined|NaN/);
  });

  it('omite pensão e consignado quando não existem no cenário', () => {
    const texts = buildThirteenthShare(
      calculateThirteenth({ ...thirteenthInput, includeConsigned: false, consigned: baseConsigned }),
      0,
    );
    expect(texts.summaryText).not.toContain('Pensão');
    expect(texts.summaryText).not.toContain('Empréstimo Consignado');
    expect(rowsText(texts)).not.toContain('Pensão');
    expect(rowsText(texts)).not.toContain('Empréstimo Consignado');
    // A 2ª parcela líquida continua — sem o consignado de R$ 400, é o valor
    // cheio da parcela (R$ 1.592,39 + R$ 400,00).
    expect(texts.summaryText).toContain(`2ª Parcela Líquida (Dez): ${BRL(1992.39)}`);
    expect(texts.summaryText).toContain(`Total Líquido: ${BRL(4696.94)}`);
  });
});

describe('Fase 1 share — Férias (M2)', () => {
  // Cenário auditado (valores.md §4.3): R$ 5.000, 30 dias, vende 10 dias,
  // adianta 13º, pensão R$ 300, consignado R$ 400.
  const vacationInput: VacationInput = {
    grossSalary: 5000,
    includeDependents: false,
    dependents: 0,
    daysTaken: 20,
    sellDays: true,
    daysSold: 10,
    advanceThirteenth: true,
    unjustifiedAbsences: 0,
    includeExtras: false,
    extras: baseExtras,
    includeConsigned: true,
    consigned: { ...baseConsigned, monthlyInstallment: 400 },
  };

  it('reproduz os valores do cenário auditado no cálculo real', () => {
    const res = calculateVacation(vacationInput);
    expect(res.vacationGross).toBe(3333.33);
    expect(res.vacationThird).toBe(1111.11);
    expect(res.allowanceGross).toBe(1666.67);
    expect(res.allowanceThird).toBe(555.56);
    expect(res.advanceThirteenth).toBe(2500);
    expect(res.totalGross).toBe(9166.67);
    expect(res.discountInss).toBe(423.74);
    expect(res.consignedDiscount).toBe(400);
    expect(Math.max(0, res.finalNetVacation - 300)).toBe(8042.93);
  });

  it('M2: abono + 1/3 do abono + adiantamento do 13º, pensão e consignado nos dois textos', () => {
    const texts = buildVacationShare(calculateVacation(vacationInput), 300);
    // Os componentes agora recompõem o Total Bruto R$ 9.166,67.
    expect(texts.summaryText).toContain(`Férias Brutas ${BRL(3333.33)}`);
    expect(texts.summaryText).toContain(`1/3 Constitucional ${BRL(1111.11)}`);
    expect(texts.summaryText).toContain(`Abono Pecuniário ${BRL(1666.67)}`);
    expect(texts.summaryText).toContain(`1/3 Abono Pecuniário ${BRL(555.56)}`);
    expect(texts.summaryText).toContain(`Adiantamento 13º ${BRL(2500)}`);
    expect(rowValue(texts, 'Abono Pecuniário')).toBe(BRL(1666.67));
    expect(rowValue(texts, '1/3 Abono Pecuniário')).toBe(BRL(555.56));
    expect(rowValue(texts, 'Adiantamento 13º')).toBe(BRL(2500));
    // Pensão sumia do inline; consignado sumia dos dois textos.
    expect(texts.summaryText).toContain(`Pensão Alimentícia ${BRL(300)}`);
    expect(rowValue(texts, 'Pensão Alimentícia')).toBe(BRL(300));
    expect(texts.summaryText).toContain(`Empréstimo Consignado ${BRL(400)}`);
    expect(rowValue(texts, 'Empréstimo Consignado')).toBe(BRL(400));
    expect(texts.summaryText).toContain(`Líquido: ${BRL(8042.93)}`);
    expect(texts.summaryText).not.toMatch(/undefined|NaN/);
  });

  it('omite abono, adiantamento, pensão e consignado quando não existem no cenário', () => {
    const texts = buildVacationShare(
      calculateVacation({
        ...vacationInput,
        daysTaken: 30,
        sellDays: false,
        daysSold: 0,
        advanceThirteenth: false,
        includeConsigned: false,
        consigned: baseConsigned,
      }),
      0,
    );
    expect(texts.summaryText).not.toContain('Abono');
    expect(texts.summaryText).not.toContain('Adiantamento');
    expect(texts.summaryText).not.toContain('Pensão');
    expect(texts.summaryText).not.toContain('Empréstimo Consignado');
    expect(rowsText(texts)).not.toContain('Abono');
    expect(rowsText(texts)).not.toContain('Adiantamento');
    expect(rowsText(texts)).not.toContain('Pensão');
    expect(rowsText(texts)).not.toContain('Empréstimo Consignado');
  });
});

describe('Fase 1 share — Horas Extras (M2)', () => {
  // Cenário auditado (valores.md §4.6): R$ 5.000, 10h 50% + 5h 100% + 10h
  // noturnas (hora reduzida), DSR 5/25 dias, 1 dependente, pensão R$ 200.
  const dsrLabel = 'DSR (Descanso Semanal Remunerado) (5/25 dias)';
  const overtimeInput: OvertimeInput = {
    grossSalary: 5000,
    workload: 220,
    hours50: 10,
    hours100: 5,
    hoursNight: 10,
    hoursStandby: 0,
    hoursInterjornada: 0,
    applyNightHourReduction: true,
    businessDays: 25,
    restDays: 5,
    includeDsr: true,
    dependents: 1,
  };

  it('reproduz os valores do cenário auditado no cálculo real', () => {
    const res = calculateOvertime(overtimeInput);
    expect(res.hourlyRate).toBe(22.73);
    expect(res.totalGrossExtras).toBe(744.16);
    expect(res.dsrValue).toBe(124.03);
    expect(res.additionalInss).toBe(104.19);
    expect(res.additionalIrpf).toBe(238.4);
    expect(Math.max(0, res.netExtras - 200)).toBe(201.57);
    expect(res.fgtsReflection).toBe(59.53);
    expect(res.vacationThirdReflection).toBe(82.68);
    expect(res.thirteenthReflection).toBe(62.01);
  });

  it('M2: DSR, pensão e reflexos nos dois textos', () => {
    const texts = buildOvertimeShare(calculateOvertime(overtimeInput), 200, dsrLabel);
    expect(texts.summaryText).toContain(`${dsrLabel}: ${BRL(124.03)}`);
    expect(rowValue(texts, dsrLabel)).toBe(BRL(124.03));
    expect(texts.summaryText).toContain(`Pensão Alimentícia: ${BRL(200)}`);
    expect(rowValue(texts, 'Pensão Alimentícia')).toBe(BRL(200));
    expect(texts.summaryText).toContain(`Reflexo FGTS (8%): ${BRL(59.53)}`);
    expect(texts.summaryText).toContain(`Reflexo Férias + 1/3: ${BRL(82.68)}`);
    expect(texts.summaryText).toContain(`Reflexo 13º: ${BRL(62.01)}`);
    expect(rowValue(texts, 'Reflexo FGTS (8%)')).toBe(BRL(59.53));
    expect(rowValue(texts, 'Reflexo Férias + 1/3')).toBe(BRL(82.68));
    expect(rowValue(texts, 'Reflexo 13º')).toBe(BRL(62.01));
    expect(texts.summaryText).toContain(`Líquido (horas extras): ${BRL(201.57)}`);
    expect(texts.summaryText).not.toMatch(/undefined|NaN/);
  });

  it('omite DSR quando desligado e pensão/reflexos quando não existem no cenário', () => {
    const texts = buildOvertimeShare(
      calculateOvertime({ ...overtimeInput, includeDsr: false }),
      0,
      dsrLabel,
    );
    expect(texts.summaryText).not.toContain('DSR');
    expect(texts.summaryText).not.toContain('Pensão');
    expect(rowsText(texts)).not.toContain('DSR');
    expect(rowsText(texts)).not.toContain('Pensão');

    const noHours = buildOvertimeShare(
      calculateOvertime({
        ...overtimeInput,
        hours50: 0,
        hours100: 0,
        hoursNight: 0,
        includeDsr: false,
      }),
      0,
      dsrLabel,
    );
    expect(noHours.summaryText).not.toContain('Reflexo');
    expect(rowsText(noHours)).not.toContain('Reflexo');
  });
});
