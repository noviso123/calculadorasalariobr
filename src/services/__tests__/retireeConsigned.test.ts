// Consignado INSS (aposentado/pensionista) — Lei 10.820/2003, art. 6º, § 5º.
// Margem vigente: 45% (35% empréstimo + 5% cartão de crédito + 5% cartão
// benefício). A MP 1.355/2026 unificou em 40% de 19/05 a 31/08/2026 e
// caducou — a regra anterior voltou a valer.
import { describe, it, expect } from 'vitest';
import {
  BENEFIT_CARD_MARGIN_RATE,
  CREDIT_CARD_MARGIN_RATE,
  LOAN_MARGIN_RATE,
  MAX_TERM_MONTHS,
  REFERENCE_MONTHLY_RATE,
  TOTAL_MARGIN_RATE,
  calculateRetireeConsigned,
  priceInstallment,
  pricePresentValue,
} from '../retireeConsigned';

describe('margens oficiais do INSS (Lei 10.820/2003)', () => {
  it('35% empréstimo + 5% cartão + 5% cartão benefício = 45% total', () => {
    expect(LOAN_MARGIN_RATE).toBe(0.35);
    expect(CREDIT_CARD_MARGIN_RATE).toBe(0.05);
    expect(BENEFIT_CARD_MARGIN_RATE).toBe(0.05);
    expect(TOTAL_MARGIN_RATE).toBe(0.45);
  });

  it('prazo máximo de 96 meses (8 anos)', () => {
    expect(MAX_TERM_MONTHS).toBe(96);
  });

  it('taxa de referência é o teto do INSS de 1,68% a.m. (Res. CNPS 1.363)', () => {
    expect(REFERENCE_MONTHLY_RATE).toBe(0.0168);
  });

  it('benefício de R$ 3.000: margens 1.050 / 150 / 150 / 1.350', () => {
    const r = calculateRetireeConsigned({
      netBenefit: 3000,
      desiredAmount: 1000,
      termMonths: 12,
      monthlyRate: REFERENCE_MONTHLY_RATE,
    });
    expect(r.loanMargin).toBe(1050);
    expect(r.creditCardMargin).toBe(150);
    expect(r.benefitCardMargin).toBe(150);
    expect(r.totalMargin).toBe(1350);
    expect(r.availableLoanMargin).toBe(1050);
    expect(r.maxInstallment).toBe(1050);
  });
});

describe('parcela já comprometida', () => {
  it('desconta da margem de empréstimo, sem tocar nas margens dos cartões', () => {
    const r = calculateRetireeConsigned({
      netBenefit: 3000,
      committedInstallment: 400,
      desiredAmount: 1000,
      termMonths: 12,
      monthlyRate: REFERENCE_MONTHLY_RATE,
    });
    expect(r.availableLoanMargin).toBe(650);
    expect(r.creditCardMargin).toBe(150);
    expect(r.benefitCardMargin).toBe(150);
    expect(r.totalMargin).toBe(1350);
  });

  it('parcela comprometida maior que a margem zera a margem livre (nunca negativa)', () => {
    const r = calculateRetireeConsigned({
      netBenefit: 2000,
      committedInstallment: 900,
      desiredAmount: 5000,
      termMonths: 12,
      monthlyRate: REFERENCE_MONTHLY_RATE,
    });
    expect(r.loanMargin).toBe(700);
    expect(r.availableLoanMargin).toBe(0);
    expect(r.releasedAmount).toBe(0);
    expect(r.installment).toBe(0);
  });
});

describe('tabela Price e limites', () => {
  it('Price: parcela de R$ 10.000 em 12x a 1,68% a.m. ≈ R$ 927,11', () => {
    // Valor de referência: 10000 * i*(1+i)^12 / ((1+i)^12 - 1), i = 0,0168.
    expect(priceInstallment(10000, 0.0168, 12)).toBeCloseTo(927.11, 1);
  });

  it('Price: VP e parcela são inversos', () => {
    const pmt = priceInstallment(20000, 0.0168, 48);
    expect(pricePresentValue(pmt, 0.0168, 48)).toBeCloseTo(20000, 0);
  });

  it('taxa zero vira divisão simples, sem divisão por zero', () => {
    expect(priceInstallment(12000, 0, 12)).toBe(1000);
    expect(pricePresentValue(1000, 0, 12)).toBe(12000);
  });

  it('valor desejado acima do que a margem paga é cortado e sinalizado', () => {
    const r = calculateRetireeConsigned({
      netBenefit: 2000,
      desiredAmount: 50000,
      termMonths: 96,
      monthlyRate: REFERENCE_MONTHLY_RATE,
    });
    expect(r.desiredCapped).toBe(true);
    expect(r.releasedAmount).toBeLessThan(50000);
    // A parcela do valor liberado cabe exatamente na margem livre.
    expect(r.installment).toBeLessThanOrEqual(r.maxInstallment + 0.01);
    expect(r.totalPaid).toBeCloseTo(r.installment * 96, 0);
    expect(r.totalInterest).toBeCloseTo(r.totalPaid - r.releasedAmount, 2);
  });

  it('valor desejado dentro da margem é liberado integralmente', () => {
    const r = calculateRetireeConsigned({
      netBenefit: 5000,
      desiredAmount: 10000,
      termMonths: 24,
      monthlyRate: REFERENCE_MONTHLY_RATE,
    });
    expect(r.desiredCapped).toBe(false);
    expect(r.releasedAmount).toBe(10000);
    expect(r.installment).toBeLessThanOrEqual(r.maxInstallment);
  });

  it('prazo acima de 96 meses é travado em 96 e sinalizado', () => {
    const r = calculateRetireeConsigned({
      netBenefit: 3000,
      desiredAmount: 10000,
      termMonths: 120,
      monthlyRate: REFERENCE_MONTHLY_RATE,
    });
    expect(r.termMonths).toBe(96);
    expect(r.termCapped).toBe(true);
  });

  it('entradas inválidas viram zero e nunca produzem NaN/Infinity', () => {
    const r = calculateRetireeConsigned({
      netBenefit: NaN,
      desiredAmount: Infinity,
      termMonths: NaN,
      monthlyRate: NaN,
    });
    expect(Number.isFinite(r.loanMargin)).toBe(true);
    expect(Number.isFinite(r.releasedAmount)).toBe(true);
    expect(r.netBenefit).toBe(0);
    expect(r.releasedAmount).toBe(0);
  });
});
