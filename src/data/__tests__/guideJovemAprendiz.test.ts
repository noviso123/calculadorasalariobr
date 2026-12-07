// Jovem Aprendiz — Parte 3: os números do guia conferidos com o motor.
// Trava os exemplos do artigo 'jovem-aprendiz' (src/data/guideArticles.ts)
// contra calculateSalary / calculateVacation / calculateThirteenth /
// calculateTermination, para o guia nunca divergir das calculadoras.
import { describe, it, expect } from 'vitest';
import { GUIDE_ARTICLES } from '../../data/guideArticles';
import {
  calculateSalary,
  calculateVacation,
  calculateThirteenth,
  calculateTermination,
} from '../../services/taxService';
import type {
  TerminationInput,
  VacationInput,
  ThirteenthInput,
  ExtrasInput,
  ConsignedInput,
} from '../../types';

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
const apprenticeTerminationBase = (
  overrides: Partial<TerminationInput> = {},
): TerminationInput => ({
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

describe('Guia Jovem Aprendiz — exemplos conferidos com o motor', () => {
  it('salário bruto R$ 1.800,00: INSS R$ 137,69, IRRF R$ 0,00, líquido R$ 1.662,31, FGTS 2% R$ 36,00', () => {
    const res = calculateSalary({
      grossSalary: 1800,
      includeDependents: false,
      dependents: 0,
      isApprentice: true,
    } as never) as never as {
      inss: number;
      irpf: number;
      netSalary: number;
      fgtsMonthly: number;
      fgtsRateApplied: number;
    };
    expect(res.inss).toBe(137.69);
    expect(res.irpf).toBe(0);
    expect(res.netSalary).toBe(1662.31);
    expect(res.fgtsMonthly).toBe(36);
    expect(res.fgtsRateApplied).toBe(0.02);
    // O líquido é igual ao do não-aprendiz com o mesmo bruto.
    const plain = calculateSalary({
      grossSalary: 1800,
      includeDependents: false,
      dependents: 0,
    } as never) as never as { netSalary: number; fgtsMonthly: number };
    expect(plain.netSalary).toBe(1662.31);
    expect(plain.fgtsMonthly).toBe(144);
  });

  it('salário de 6h/dia (R$ 972,60): INSS R$ 72,95, líquido R$ 899,65; FGTS 2% R$ 19,45', () => {
    const res = calculateSalary({
      grossSalary: 972.6,
      includeDependents: false,
      dependents: 0,
      isApprentice: true,
    } as never) as never as {
      inss: number;
      netSalary: number;
      fgtsMonthly: number;
    };
    expect(res.inss).toBe(72.95);
    expect(res.netSalary).toBe(899.65);
    expect(res.fgtsMonthly).toBe(19.45);
  });

  it('férias 30 dias, bruto R$ 1.800,00: R$ 1.800,00 + 1/3 R$ 600,00 = R$ 2.400,00; líquido R$ 2.208,31', () => {
    const input: VacationInput = {
      grossSalary: 1800,
      includeDependents: false,
      dependents: 0,
      isApprentice: true,
      daysTaken: 30,
      sellDays: false,
      daysSold: 0,
      advanceThirteenth: false,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    };
    const res = calculateVacation(input);
    expect(res.vacationGross).toBe(1800);
    expect(res.vacationThird).toBe(600);
    expect(res.totalGross).toBe(2400);
    expect(res.discountInss).toBe(191.69);
    expect(res.discountIr).toBe(0);
    expect(res.totalNet).toBe(2208.31);
  });

  it('13º bruto R$ 1.800,00 (12 meses): 1ª R$ 900,00, 2ª R$ 762,31; 6 meses: total R$ 900,00 (1ª R$ 450,00, 2ª R$ 382,50)', () => {
    const base: ThirteenthInput = {
      grossSalary: 1800,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      isApprentice: true,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    };
    const full = calculateThirteenth(base);
    expect(full.totalGross).toBe(1800);
    expect(full.parcel1.value).toBe(900);
    expect(full.parcel2.value).toBe(762.31);
    expect(full.finalTotalNet).toBe(1662.31);
    const half = calculateThirteenth({ ...base, monthsWorked: 6 });
    expect(half.totalGross).toBe(900);
    expect(half.parcel1.value).toBe(450);
    expect(half.parcel2.value).toBe(382.5);
    expect(half.finalTotalNet).toBe(832.5);
  });

  it('rescisão no término (12 meses): TRCT R$ 5.724,62, saque FGTS R$ 432,00, sem multa', () => {
    const res = calculateTermination(
      apprenticeTerminationBase({ apprenticeReason: 'term_end' }),
    );
    expect(res.balanceSalary).toBe(1800);
    expect(res.thirteenthProportional).toBe(1800);
    expect(res.vacationProportional).toBe(1800);
    expect(res.vacationThird).toBe(600);
    expect(res.totalNet).toBe(5724.62);
    expect(res.finalNetTermination).toBe(5724.62);
    expect(res.estimatedFgtsBalance).toBe(432);
    expect(res.finalFgtsToWithdraw).toBe(432);
    expect(res.fgtsFine).toBe(0);
    expect(res.indemnity479).toBe(0);
  });

  it('rescisão na dispensa sem hipótese legal (6 meses restantes): indenização art. 479 R$ 5.400,00, multa R$ 172,80, saque R$ 604,80, TRCT R$ 11.124,62, seguro 4 × R$ 1.621,00', () => {
    const res = calculateTermination(
      apprenticeTerminationBase({
        apprenticeReason: 'dismissal_no_cause',
        monthsRemainingToTerm: 6,
      }),
    );
    expect(res.indemnity479).toBe(5400);
    expect(res.fgtsFine).toBe(172.8);
    expect(res.finalFgtsToWithdraw).toBe(604.8);
    expect(res.totalNet).toBe(11124.62);
    expect(res.unemploymentEstimate?.eligible).toBe(true);
    expect(res.unemploymentEstimate?.estimatedParcels).toBe(4);
    expect(res.unemploymentEstimate?.estimatedInstallment).toBe(1621);
  });
});

describe('Guia Jovem Aprendiz — dados do artigo', () => {
  it('título, descrição e H1 são únicos entre os guias', () => {
    const articles = Object.values(GUIDE_ARTICLES);
    const titles = articles.map((a) => a.title);
    const descriptions = articles.map((a) => a.description);
    const h1s = articles.map((a) => a.h1);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
    expect(new Set(h1s).size).toBe(h1s.length);
    expect(GUIDE_ARTICLES['jovem-aprendiz']).toBeDefined();
  });

  it('o artigo novo tem links internos reais para as 4 calculadoras e as fontes oficiais', () => {
    const article = GUIDE_ARTICLES['jovem-aprendiz'];
    const tos = (article.relatedLinks ?? []).map((l) => l.to);
    // Home é o CTA principal (calculatorTo); relatedLinks traz as 3 calculadoras.
    expect(article.calculatorTo).toBe('/');
    expect(tos).toEqual(expect.arrayContaining(['/ferias', '/decimo-terceiro', '/rescisao']));
    expect(article.sources.length).toBeGreaterThanOrEqual(4);
    for (const src of article.sources) {
      expect(src.url.startsWith('https://www.planalto.gov.br/')).toBe(true);
    }
  });

  it('os 4 guias existentes linkam para o guia novo', () => {
    for (const slug of [
      'salario-liquido-2026',
      'ferias-clt',
      'decimo-terceiro-2026',
      'rescisao-clt',
    ] as const) {
      const article = GUIDE_ARTICLES[slug];
      expect((article.relatedLinks ?? []).map((l) => l.to)).toContain(
        '/guia/jovem-aprendiz',
      );
      expect(article.sections.some((s) => s.heading.includes('Jovem Aprendiz'))).toBe(
        true,
      );
    }
  });
});
