import { describe, expect, it } from 'vitest';
import {
  calculateFgts,
  calculateOvertime,
  calculateSalary,
  calculateTermination,
  calculateThirteenth,
  calculateVacation,
} from '../../services/taxService';
import type {
  ConsignedInput,
  ExtrasInput,
  OvertimeInput,
  SalaryInput,
  TerminationInput,
} from '../../types';
import { formatCurrency } from '../formatters';
import { buildSalaryShareRows, buildSalarySummaryText } from '../salaryShareRows';
import {
  buildFgtsShare,
  buildOvertimeShare,
  buildTerminationShare,
  buildThirteenthShare,
  buildVacationShare,
  formatIsoDatePtBr,
  type ShareTexts,
} from '../shareSummaries';

/**
 * Fase 4A — texto dos botões "Copiar Resumo" / "Compartilhar no WhatsApp"
 * (M3, M5, M6, I12 + baixos) nas views de salário/benefícios trabalhistas:
 * holerite, 13º, férias, rescisão, horas extras e FGTS.
 *
 * Cada teste vai contra os builders puros das views (o mesmo texto que
 * alimenta o Copiar Resumo e as rows do WhatsApp genérico/PDF), com o
 * `taxService` real. Cenários reproduzem os valores auditados em
 * `~/workspace/calc-share-audit/valores.md` e `samples/`.
 *
 * Itens do relatório confirmados como falso alarme / já resolvidos neste
 * escopo (sem código — só verificação aqui):
 * - `->`: nenhum resumo/row das 6 views usa `->` (os 6 casos do relatório
 *   são de outras views); verificado em todos os builders abaixo.
 * - Datas ISO: nenhum resumo/row das 6 views traz data em `AAAA-MM-DD`
 *   (os casos do relatório são de outras views); a única data do escopo é
 *   a de desligamento da rescisão, que entra em pt-BR (I12).
 * - Frase corrida sem separador: todos os builders já montam um segmento
 *   por linha (`'\n'`, Fase 2) — nenhum resumo vira bullet único.
 * - Ano: 13º, férias, rescisão, horas extras e FGTS já traziam
 *   `${ACTIVE_YEAR}` no primeiro segmento; o holerite já trazia o ano na
 *   linha do líquido — verificado, sem mudança de rótulo.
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

function salaryRows(
  result: ReturnType<typeof calculateSalary>,
  count = 0,
): ShareTexts {
  const rows = buildSalaryShareRows(result, count);
  return { rows, summaryText: buildSalarySummaryText(result, count) };
}

const makeSalaryInput = (overrides: Partial<SalaryInput> = {}): SalaryInput => ({
  grossSalary: 5000,
  includeDependents: false,
  dependents: 0,
  otherDiscounts: 0,
  healthInsurance: 0,
  transportVoucherPercent: 6,
  includeTransportVoucher: false,
  includeExtras: false,
  extras: baseExtras,
  includeConsigned: false,
  consigned: baseConsigned,
  ...overrides,
});

const ISO_DATE = /\d{4}-\d{2}-\d{2}/;

// Fixtures dos cenários auditados (mesmos de sharePhase1.test.ts).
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

describe('Fase 4A — M3: ano presente e sem datas ISO nem "->" nos resumos', () => {
  it('holerite: resumo traz o ano-base e nenhuma data ISO ou "->"', () => {
    const texts = salaryRows(calculateSalary(makeSalaryInput({ grossSalary: 5000 })));
    expect(texts.summaryText).toContain('2026');
    expect(texts.summaryText).not.toMatch(ISO_DATE);
    expect(texts.summaryText).not.toContain('->');
    expect(rowsText(texts)).not.toMatch(ISO_DATE);
    expect(rowsText(texts)).not.toContain('->');
    // Um segmento por linha — nada de frase corrida virando bullet único.
    expect(texts.summaryText).not.toContain(' | ');
    expect(texts.summaryText.split('\n').length).toBeGreaterThan(1);
  });

  it('13º, férias, rescisão, horas extras e FGTS: ano no resumo, sem ISO nem "->"', () => {
    const thirteenth = buildThirteenthShare(
      calculateThirteenth({
        grossSalary: 5000,
        monthsWorked: 12,
        includeDependents: false,
        dependents: 0,
        includeExtras: true,
        extras: { ...baseExtras, hours50: 10 },
        includeConsigned: true,
        consigned: { ...baseConsigned, monthlyInstallment: 400 },
      }),
      300,
    );
    const vacation = buildVacationShare(
      calculateVacation({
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
      }),
      300,
    );
    const termination = buildTerminationShare(
      calculateTermination(terminationInput),
      400,
      '2026-11-30',
    );
    const overtime = buildOvertimeShare(
      calculateOvertime(overtimeInput),
      200,
      'DSR (Descanso Semanal Remunerado) (5/25 dias)',
    );
    const fgts = buildFgtsShare(
      calculateFgts({ grossSalary: 5000, currentBalance: 5000, months: 24, annualInterestPercent: 3.5 }),
      24,
    );

    for (const texts of [thirteenth, vacation, termination, overtime, fgts]) {
      expect(texts.summaryText).toContain('2026');
      expect(texts.summaryText).not.toMatch(ISO_DATE);
      expect(texts.summaryText).not.toContain('->');
      expect(texts.summaryText).not.toContain(' | ');
      expect(texts.summaryText.split('\n').length).toBeGreaterThan(1);
      expect(rowsText(texts)).not.toMatch(ISO_DATE);
      expect(rowsText(texts)).not.toContain('->');
    }
    expect(thirteenth.summaryText).toContain('13º Salário 2026:');
    expect(vacation.summaryText).toContain('Férias 2026:');
    expect(termination.summaryText).toContain('Rescisão CLT 2026:');
    expect(overtime.summaryText).toContain('Horas Extras 2026:');
    expect(fgts.summaryText).toContain('FGTS 2026:');
  });
});

describe('Fase 4A — M5: rótulos que induziam a erro', () => {
  it('13º: 1ª parcela diz que é sem descontos nos dois textos', () => {
    const texts = buildThirteenthShare(
      calculateThirteenth({
        grossSalary: 5000,
        monthsWorked: 12,
        includeDependents: false,
        dependents: 0,
        includeExtras: true,
        extras: { ...baseExtras, hours50: 10 },
        includeConsigned: true,
        consigned: { ...baseConsigned, monthlyInstallment: 400 },
      }),
      300,
    );
    expect(texts.summaryText).toContain(`1ª Parcela (sem descontos): ${BRL(2704.55)}`);
    expect(rowValue(texts, '1ª Parcela (sem descontos)')).toBe(BRL(2704.55));
    // A 2ª parcela continua com os descontos discriminados.
    expect(rowValue(texts, 'INSS (2ª parcela)')).toBe(BRL(558.79));
    expect(rowValue(texts, 'IRRF (2ª parcela)')).toBe(BRL(153.36));
  });

  it('horas extras: o líquido do resumo inline diz que é só das extras', () => {
    const texts = buildOvertimeShare(
      calculateOvertime(overtimeInput),
      200,
      'DSR (Descanso Semanal Remunerado) (5/25 dias)',
    );
    expect(texts.summaryText).toContain(`Líquido (horas extras): ${BRL(201.57)}`);
    // Alinhado ao canônico do genérico ("Líquido (horas extras)") e à row.
    expect(rowValue(texts, 'Líquido Extra')).toBe(BRL(201.57));
    expect(texts.summaryText).not.toMatch(/^Líquido: /m);
  });

  it('FGTS: valores dizem sobre qual saldo são — atual ou projetado', () => {
    const texts = buildFgtsShare(
      calculateFgts({ grossSalary: 5000, currentBalance: 5000, months: 24, annualInterestPercent: 3.5 }),
      24,
    );
    // Valores do cenário auditado (samples/07-fgts.txt).
    expect(texts.summaryText).toContain(`Saldo Projetado (24 meses): ${BRL(15279.85)}`);
    expect(texts.summaryText).toContain(`Saque-Aniversário (saldo atual): ${BRL(1650)}`);
    expect(texts.summaryText).toContain(`Saque-Aniversário (sobre o saldo projetado): ${BRL(3427.99)}`);
    expect(texts.summaryText).toContain(`Multa Rescisória 40% (saldo atual): ${BRL(2000)}`);
    expect(rowValue(texts, 'Saldo Projetado (24 meses)')).toBe(BRL(15279.85));
    expect(rowValue(texts, 'Saque-Aniversário (saldo atual)')).toBe(BRL(1650));
    expect(rowValue(texts, 'Saque-Aniversário (saldo projetado)')).toBe(BRL(3427.99));
    expect(rowValue(texts, 'Multa Rescisória 40% (saldo atual)')).toBe(BRL(2000));
    // Os rótulos antigos, sem o saldo de referência, somem.
    expect(texts.summaryText).not.toContain('Saque-Aniversário: ');
    expect(texts.summaryText).not.toContain('Multa 40%: ');
    expect(rowsText(texts)).not.toContain('Saque-Aniversário Atual');
  });

  it('FGTS: saque sobre o saldo projetado some quando é R$ 0,00', () => {
    const texts = buildFgtsShare(
      calculateFgts({ grossSalary: 0, currentBalance: 0, months: 24, annualInterestPercent: 3.5 }),
      24,
    );
    expect(texts.summaryText).not.toContain('saldo projetado): R$ 0,00');
    expect(rowValue(texts, 'Saque-Aniversário (saldo projetado)')).toBeUndefined();
  });
});

describe('Fase 4A — M6: avisos da tela no resumo', () => {
  it('holerite isento (R$ 5.000, IRPF R$ 0,00): resumo diz a isenção, com a lei', () => {
    const result = calculateSalary(makeSalaryInput({ grossSalary: 5000 }));
    expect(result.irpf).toBe(0);
    const texts = salaryRows(result);
    expect(texts.summaryText).toContain(
      'Isento de IRPF 2026 pela Lei nº 15.270/2025 (faixa de isenção até R$ 5.000,00)',
    );
    expect(rowValue(texts, 'Isento de IRPF')).toBe('Lei nº 15.270/2025 (faixa até R$ 5.000,00)');
  });

  it('holerite na faixa do redutor (R$ 6.000): resumo traz o redutor, não a isenção', () => {
    const result = calculateSalary(makeSalaryInput({ grossSalary: 6000 }));
    expect(result.irpf).toBeGreaterThan(0);
    const texts = salaryRows(result);
    expect(texts.summaryText).toContain(
      'Redutor Gradual IRPF 2026 aplicado (Lei nº 15.270/2025 — transição de R$ 5.000 a R$ 7.350)',
    );
    expect(texts.summaryText).not.toContain('Isento de IRPF');
    expect(rowValue(texts, 'Redutor Gradual IRPF')).toBe(
      'Lei nº 15.270/2025 (transição de R$ 5.000 a R$ 7.350)',
    );
    expect(rowValue(texts, 'Isento de IRPF')).toBeUndefined();
  });

  it('holerite fora das faixas (R$ 10.000): nenhum aviso de IRPF', () => {
    const texts = salaryRows(calculateSalary(makeSalaryInput({ grossSalary: 10000 })));
    expect(texts.summaryText).not.toContain('Isento de IRPF');
    expect(texts.summaryText).not.toContain('Redutor Gradual');
    expect(rowValue(texts, 'Isento de IRPF')).toBeUndefined();
    expect(rowValue(texts, 'Redutor Gradual IRPF')).toBeUndefined();
  });

  it('FGTS: ressalva do saque-aniversário vai ao resumo e às rows', () => {
    const texts = buildFgtsShare(
      calculateFgts({ grossSalary: 5000, currentBalance: 5000, months: 24, annualInterestPercent: 3.5 }),
      24,
    );
    expect(texts.summaryText).toContain('só a multa de 40% (não o saldo integral)');
    expect(texts.summaryText).toContain('carência de 25 meses');
    expect(texts.summaryText).toContain('Lei nº 13.932/2019');
    expect(rowValue(texts, 'Atenção (Saque-Aniversário)')).toContain('só a multa de 40%');
    expect(rowValue(texts, 'Atenção (Saque-Aniversário)')).toContain('carência de 25 meses');
  });
});

describe('Fase 4A — I12: data da simulação na rescisão', () => {
  it('formatIsoDatePtBr converte ISO em pt-BR sem deslocar o dia', () => {
    expect(formatIsoDatePtBr('2026-11-30')).toBe('30/11/2026');
    expect(formatIsoDatePtBr('2022-03-01')).toBe('01/03/2022');
    expect(formatIsoDatePtBr('')).toBe('');
    expect(formatIsoDatePtBr('30/11/2026')).toBe('');
    expect(formatIsoDatePtBr('2026-13-01')).toBe('');
    expect(formatIsoDatePtBr('2026-11-32')).toBe('');
  });

  it('rescisão com data de saída: resumo e rows trazem o desligamento em pt-BR', () => {
    const texts = buildTerminationShare(calculateTermination(terminationInput), 400, '2026-11-30');
    expect(texts.summaryText).toContain('Desligamento: 30/11/2026');
    expect(rowValue(texts, 'Data do Desligamento')).toBe('30/11/2026');
    expect(texts.summaryText).not.toMatch(ISO_DATE);
    expect(rowsText(texts)).not.toMatch(ISO_DATE);
    // O resto do resumo continua igual (headline + TRCT).
    expect(texts.summaryText).toContain(`Total Líquido (TRCT) ${BRL(13609.15)}`);
  });

  it('rescisão sem data de saída: nenhuma linha de desligamento (forma da Fase 1)', () => {
    const texts = buildTerminationShare(calculateTermination(terminationInput), 400);
    expect(texts.summaryText).not.toContain('Desligamento');
    expect(rowValue(texts, 'Data do Desligamento')).toBeUndefined();
    expect(texts.summaryText.split('\n')).toHaveLength(12);
  });
});
