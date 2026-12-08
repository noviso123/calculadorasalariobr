import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { calculateAnnualClt, calculatePjTax } from '../../services/taxService';
import { FGTS_BIRTHDAY_BRACKETS } from '../../config/taxConstants';
import { ROUTE_GUIDES } from '../../data/routeGuides';
import { COMPARATIVE_2026_2027_ITEMS, getComparativeItems } from '../../data/comparative2026x2027';
import {
  BREAK_EVEN_BANDS,
  buildBreakEvenBands,
  buildCltPjAnnualExample,
  calculatePjBreakEvenMonthly,
} from '../views/CompareView';
import { buildIrpfBandExamples, IRPF_EXAMPLE_BANDS } from '../views/IrpfView';
import {
  buildTerminationComparison,
  TERMINATION_COMPARISON_MOTIVES,
  TERMINATION_COMPARISON_REFERENCE,
  TERMINATION_RIGHTS_MATRIX,
} from '../views/TerminationView';

const read = (p: string) => fs.readFileSync(p, 'utf-8');

describe('Leva 2 — W2 item 3: break-even CLT × PJ por faixa', () => {
  it('tem 6 faixas (R$ 2.000 a R$ 20.000) e o PJ de equilíbrio empata com o total anual CLT', () => {
    expect(BREAK_EVEN_BANDS).toEqual([2000, 3000, 5000, 8000, 12000, 20000]);
    for (const row of buildBreakEvenBands()) {
      const clt = calculateAnnualClt(row.cltGross, 0);
      const cltAnnualTotal = clt.annualNet + clt.annualFgts;
      expect(row.cltAnnualTotal).toBeCloseTo(cltAnnualTotal, 2);
      const pjAtBreakEven = calculatePjTax({
        grossMonthly: row.pjBreakEvenMonthly,
        regime: 'simples_nacional_3',
        accountantCost: 300,
        otherMonthlyExpenses: 0,
        vacationDaysTarget: 30,
        useFactorR: true,
      }).annualNet;
      // Empata (tolerância de R$ 12/ano = erro de arredondamento do R$ 1 mensal).
      expect(pjAtBreakEven).toBeGreaterThanOrEqual(cltAnnualTotal - 12);
      // R$ 100/mês a menos já não empata: o break-even é o menor valor que empata.
      const pjBelow = calculatePjTax({
        grossMonthly: row.pjBreakEvenMonthly - 100,
        regime: 'simples_nacional_3',
        accountantCost: 300,
        otherMonthlyExpenses: 0,
        vacationDaysTarget: 30,
        useFactorR: true,
      }).annualNet;
      expect(pjBelow).toBeLessThan(cltAnnualTotal);
      // Prêmio positivo; maior nas faixas baixas e menor nas altas
      // (o IRRF do CLT pesa mais que o Simples no meio da tabela).
      expect(row.premiumPct).toBeGreaterThan(0);
      expect(row.premiumPct).toBeLessThan(100);
    }
    const premiums = buildBreakEvenBands().map((r) => r.premiumPct);
    expect(premiums[0]).toBeGreaterThan(premiums[premiums.length - 2]);
  });

  it('calculatePjBreakEvenMonthly é monotônico e o prêmio fica entre 10% e 60%', () => {
    const values = BREAK_EVEN_BANDS.map((g) => calculatePjBreakEvenMonthly(g));
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThan(values[i - 1]);
    }
    for (const row of buildBreakEvenBands()) {
      expect(row.premiumPct).toBeGreaterThanOrEqual(10);
      expect(row.premiumPct).toBeLessThanOrEqual(60);
    }
  });

  it('a tabela de break-even está renderizada no CompareView', () => {
    const src = read('src/components/views/CompareView.tsx');
    expect(src).toContain('Quanto pedir de PJ para empatar com o CLT?');
    expect(src).toContain('breakEvenBands.map');
    expect(src).toContain('PJ mensal p/ empatar');
  });
});

describe('Leva 2 — W2 item 8: exemplo anual CLT × PJ no /comparar', () => {
  it('o exemplo CLT R$ 5.000 + R$ 800 × PJ R$ 7.500 é coerente com o motor', () => {
    const ex = buildCltPjAnnualExample();
    expect(ex.cltGross).toBe(5000);
    expect(ex.cltBenefitsMonthly).toBe(800);
    expect(ex.pjGrossMonthly).toBe(7500);
    const clt = calculateAnnualClt(5000, 800);
    expect(ex.cltAnnualTotal).toBeCloseTo(clt.annualNet + clt.annualFgts, 2);
    expect(ex.cltMonthlyAverage).toBeCloseTo(ex.cltAnnualTotal / 12, 2);
    const pj = calculatePjTax({
      grossMonthly: 7500,
      regime: 'simples_nacional_3',
      accountantCost: 300,
      otherMonthlyExpenses: 0,
      vacationDaysTarget: 30,
      useFactorR: true,
    });
    expect(ex.pjAnnualNet).toBeCloseTo(pj.annualNet, 2);
    expect(ex.pjMonthlyAverage).toBeCloseTo(pj.monthlyAverageReal, 2);
    expect(ex.differenceAnnual).toBeCloseTo(ex.pjAnnualNet - ex.cltAnnualTotal, 2);
    expect(ex.cltAnnualTotal).toBeGreaterThan(0);
    expect(ex.pjAnnualNet).toBeGreaterThan(0);
  });

  it('a seção do exemplo anual está renderizada no CompareView', () => {
    const src = read('src/components/views/CompareView.tsx');
    expect(src).toContain('Exemplo anual: CLT de R$ 5.000');
    expect(src).toContain('annualExample.cltAnnualTotal');
    expect(src).toContain('annualExample.pjAnnualNet');
  });
});

describe('Leva 2 — W2 item 5: exemplos por faixa no /irpf-simulador', () => {
  it('tem 7 faixas e os valores batem com o motor (isenção até R$ 5.000, redutor até R$ 7.350)', () => {
    expect(IRPF_EXAMPLE_BANDS).toEqual([3000, 5000, 6000, 7350, 10000, 20000, 60000]);
    const rows = buildIrpfBandExamples();
    expect(rows).toHaveLength(7);
    const byGross = new Map(rows.map((r) => [r.gross, r]));
    // Isento até R$ 5.000 (Lei nº 15.270/2025).
    expect(byGross.get(3000)?.tax).toBe(0);
    expect(byGross.get(5000)?.tax).toBe(0);
    // Redutor ativo na faixa de transição e zerado fora dela.
    expect(byGross.get(6000)?.redutor).toBeGreaterThan(0);
    expect(byGross.get(6000)?.tax).toBeGreaterThanOrEqual(0);
    expect(byGross.get(7350)?.redutor).toBeGreaterThanOrEqual(0);
    expect(byGross.get(10000)?.redutor).toBe(0);
    expect(byGross.get(10000)?.tax).toBeGreaterThan(0);
    // Alíquota efetiva não-decrescente com a renda; líquido = bruto − INSS − IR.
    let prevRate = -1;
    for (const r of rows) {
      expect(r.effectiveRate).toBeGreaterThanOrEqual(prevRate);
      prevRate = r.effectiveRate;
      expect(r.net).toBeCloseTo(r.gross - r.inss - r.tax, 2);
      expect(r.preliminaryTax).toBeGreaterThanOrEqual(r.tax);
    }
    expect(byGross.get(60000)?.tax).toBeGreaterThan(10000);
  });

  it('a tabela de exemplos está renderizada no IrpfView', () => {
    const src = read('src/components/views/IrpfView.tsx');
    expect(src).toContain('Exemplos por faixa: quanto de IR pago em cada rendimento');
    expect(src).toContain('bandExamples.map');
    expect(src).toContain('Redutor Lei 15.270');
  });
});

describe('Leva 2 — W2 item 6: /pensao-alimenticia com 5 FAQs próprias', () => {
  it('ROUTE_GUIDES pensao-alimenticia tem 5 FAQs (eram 2)', () => {
    const faqs = ROUTE_GUIDES['pensao-alimenticia'].faqs;
    expect(faqs).toHaveLength(5);
    for (const faq of faqs) {
      expect(faq.q.trim().length).toBeGreaterThan(10);
      expect(faq.a.trim().length).toBeGreaterThan(40);
    }
    const joined = faqs.map((f) => `${f.q} ${f.a}`).join(' ');
    expect(joined).toContain('13º');
    expect(joined).toContain('dedutível');
    expect(joined).toContain('revisão');
  });
});

describe('Leva 2 — W2 item 4: rescisão no padrão calculadoria', () => {
  it('o comparativo tem os 5 motivos, com o caso de referência R$ 3.000 / 27 meses', () => {
    expect(TERMINATION_COMPARISON_REFERENCE).toEqual({
      grossSalary: 3000,
      startDate: '2024-03-01',
      endDate: '2026-06-15',
      monthsWorked: 27,
    });
    const rows = buildTerminationComparison();
    expect(rows.map((r) => r.label)).toEqual(TERMINATION_COMPARISON_MOTIVES);
    const byKey = new Map(rows.map((r) => [r.key, r]));
    // Sem justa causa é o melhor cenário; justa causa, o pior.
    expect(byKey.get('dismissal_no_cause')?.trctNet).toBeGreaterThan(byKey.get('resignation')?.trctNet ?? 0);
    expect(byKey.get('dismissal_cause')?.trctNet).toBeLessThan(byKey.get('resignation')?.trctNet ?? 0);
    expect(byKey.get('dismissal_cause')?.trctNet).toBeGreaterThan(0);
    // FGTS: só sem justa causa (100% + 40%) e acordo (80% + 20%).
    expect(byKey.get('dismissal_no_cause')?.fgtsFine).toBeGreaterThan(0);
    expect(byKey.get('dismissal_no_cause')?.fgtsToWithdraw).toBeGreaterThan(
      byKey.get('agreement')?.fgtsToWithdraw ?? 0,
    );
    expect(byKey.get('agreement')?.fgtsFine).toBeGreaterThan(0);
    expect(byKey.get('resignation')?.fgtsToWithdraw).toBe(0);
    expect(byKey.get('dismissal_cause')?.fgtsToWithdraw).toBe(0);
    expect(byKey.get('term_end')?.fgtsToWithdraw).toBe(0);
    // Término de contrato gera as mesmas verbas do pedido de demissão.
    expect(byKey.get('term_end')?.trctNet).toBe(byKey.get('resignation')?.trctNet);
    expect(byKey.get('term_end')?.fgtsFine).toBe(0);
    // Seguro-desemprego só na dispensa sem justa causa.
    expect(byKey.get('dismissal_no_cause')?.unemployment).not.toBe('Não');
    expect(byKey.get('resignation')?.unemployment).toBe('Não');
    expect(byKey.get('agreement')?.unemployment).toBe('Não');
    expect(byKey.get('dismissal_cause')?.unemployment).toBe('Não');
    expect(byKey.get('term_end')?.unemployment).toBe('Não');
  });

  it('a matriz qualitativa tem 7 verbas × 5 motivos e bate com a lei', () => {
    expect(TERMINATION_RIGHTS_MATRIX).toHaveLength(7);
    for (const line of TERMINATION_RIGHTS_MATRIX) {
      expect(line.values).toHaveLength(5);
    }
    const byVerba = new Map(TERMINATION_RIGHTS_MATRIX.map((l) => [l.verba, l.values]));
    expect(byVerba.get('Saldo de salário')).toEqual(['Sim', 'Sim', 'Sim', 'Sim', 'Sim']);
    expect(byVerba.get('Multa do FGTS')).toEqual(['40%', 'Não', '20%', 'Não', 'Não']);
    expect(byVerba.get('Saque do FGTS')).toEqual(['100%', 'Não', '80%', 'Não', 'Não']);
    expect(byVerba.get('Seguro-desemprego')).toEqual(['Sim', 'Não', 'Não', 'Não', 'Não']);
    expect(byVerba.get('13º proporcional')?.[3]).toBe('Não');
  });

  it('as tabelas estão renderizadas no TerminationView com as fontes citadas', () => {
    const src = read('src/components/views/TerminationView.tsx');
    expect(src).toContain('O que recebo em cada motivo de desligamento?');
    expect(src).toContain('terminationComparison.map');
    expect(src).toContain('Quais verbas cada motivo gera?');
    expect(src).toContain('TERMINATION_RIGHTS_MATRIX.map');
    expect(src).toContain('Lei nº 12.506/2011');
    expect(src).toContain('Lei nº 8.036/1990');
    expect(src).toContain('art. 477, §6º');
  });

  it('o PDF da rescisão (buildTerminationPdf) INCLUI o comparativo por motivo (caso de referência)', () => {
    // Coordenador (pós-merge): o comparativo foi extraído para
    // src/data/terminationComparison.ts e o PDF passou a incluí-lo com os
    // mesmos números da tela — este teste substitui a trava de pendência.
    const src = read('src/utils/pdfGenerator.ts');
    expect(src).toContain('Comparativo por motivo');
    expect(src).toContain('buildTerminationComparison');
  });
});

describe('Leva 2 — W2 item 7: faixa 2026 × 2027 em férias, 13º e rescisão', () => {
  it('os itens do comparativo usados existem; os de 2027 são projeção ou regra mantida', () => {
    for (const id of ['salario-minimo', 'inss', 'seguro-desemprego']) {
      const item = COMPARATIVE_2026_2027_ITEMS.find((i) => i.id === id);
      expect(item, id).toBeDefined();
      // Valores de 2027 ainda não oficiais: status de proposta/projeção,
      // nunca OFICIAL_E_VIGENTE.
      expect(item?.status).not.toBe('OFICIAL_E_VIGENTE');
      expect(item?.statusLabel.length).toBeGreaterThan(0);
    }
    // Férias/13º/rescisão: as regras da CLT não mudam — só os descontos
    // de INSS variam após a portaria de jan/2027.
    const ferias = COMPARATIVE_2026_2027_ITEMS.find((i) => i.id === 'ferias-13-rescisao');
    expect(ferias).toBeDefined();
    expect(ferias?.param2027).toContain('jan/2027');
    expect(ferias?.whatChanged).toMatch(/Nenhuma mudança estrutural/);
    expect(getComparativeItems(['ferias-13-rescisao', 'salario-minimo', 'inss'])).toHaveLength(3);
    expect(getComparativeItems(['id-inexistente'])).toHaveLength(0);
    expect(getComparativeItems(['ferias-13-rescisao'])[0]?.comparativeExample).toContain('R$ 3.000,00');
  });

  it.each([
    ['VacationView', 'src/components/views/VacationView.tsx', 'Férias em 2026 × 2027'],
    ['ThirteenthView', 'src/components/views/ThirteenthView.tsx', '13º salário em 2026 × 2027'],
    ['TerminationView', 'src/components/views/TerminationView.tsx', 'Rescisão em 2026 × 2027'],
  ])('%s exibe a faixa 2026 × 2027 a partir de comparative2026x2027.ts', (_name, path, heading) => {
    const src = read(path);
    expect(src).toContain('getComparativeItems');
    expect(src).toContain(heading);
    expect(src).toContain('2027 (projeção)');
    expect(src).toContain('2026 (oficial)');
  });

  it('a rescisão inclui o teto do seguro-desemprego 2027 (R$ 2.654,66, projeção)', () => {
    const item = COMPARATIVE_2026_2027_ITEMS.find((i) => i.id === 'seguro-desemprego');
    expect(item?.param2027).toContain('R$ 2.654,66');
    expect(read('src/components/views/TerminationView.tsx')).toContain("'seguro-desemprego'");
  });
});

describe('Leva 2 — W2 item 9: FGTS dedicado + saque-aniversário', () => {
  it('as 7 faixas do saque-aniversário conferem com a tabela oficial (fgts.gov.br, Lei nº 13.932/2019)', () => {
    // Verificado em 08/12/2026 em fgts.gov.br/Paginas/trabalhador/saque/saque-aniversario.aspx
    // e reproduzido por Caixa/Serasa/UOL: 50%/0; 40%/50; 30%/150; 20%/650; 15%/1150; 10%/1900; 5%/2900.
    expect(FGTS_BIRTHDAY_BRACKETS).toHaveLength(7);
    expect(FGTS_BIRTHDAY_BRACKETS.map((b) => [b.rate, b.additionalParcel])).toEqual([
      [0.5, 0],
      [0.4, 50],
      [0.3, 150],
      [0.2, 650],
      [0.15, 1150],
      [0.1, 1900],
      [0.05, 2900],
    ]);
    expect(FGTS_BIRTHDAY_BRACKETS.map((b) => b.limit)).toEqual([
      500, 1000, 5000, 10000, 15000, 20000, Infinity,
    ]);
  });

  it('o FgtsView explica como aderir, cita a fonte oficial e traz a faixa 2026 × 2027', () => {
    const src = read('src/components/views/FgtsView.tsx');
    expect(src).toContain('Como aderir ao saque-aniversário?');
    expect(src).toContain('aplicativo FGTS');
    expect(src).toContain('fgts.gov.br');
    expect(src).toContain('mês de aniversário e nos 2 meses seguintes');
    expect(src).toContain('FGTS em 2026 × 2027');
    expect(src).toContain("getComparativeItems(['fgts'])");
    expect(src).toContain('conferida em fgts.gov.br em 08/12/2026');
  });

  it('o guia de rescisão traz o comparativo por motivo com fontes', async () => {
    const { GUIDE_ARTICLES } = await import('../../data/guideArticles');
    const guide = GUIDE_ARTICLES['rescisao-clt'];
    expect(guide).toBeDefined();
    const text = [guide.summary, ...guide.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`)].join(' ');
    expect(text).toContain('Comparativo por motivo de desligamento');
    const lower = text.toLowerCase();
    for (const motive of TERMINATION_COMPARISON_MOTIVES) {
      expect(lower).toContain(motive.toLowerCase());
    }
    expect(guide.sources?.map((s) => s.label).join(' ')).toContain('CLT');
    expect(guide.sources?.map((s) => s.label).join(' ')).toContain('12.506/2011');
    // Os números do guia são os do motor para o caso de referência
    // (o FGTS zero é descrito como "sem saque", não como "R$ 0,00").
    const rows = buildTerminationComparison();
    // toLocaleString usa espaço inquebrável após "R$"; o guia usa espaço comum.
    const brl = (v: number) =>
      v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00A0/g, ' ');
    for (const row of rows) {
      expect(text).toContain(brl(row.trctNet));
      if (row.fgtsToWithdraw > 0) expect(text).toContain(brl(row.fgtsToWithdraw));
    }
  });
});
