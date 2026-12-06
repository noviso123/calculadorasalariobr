// Auditoria Frente 6 — replicação das fórmulas inline das views,
// importada para o repo na Fase 1 (H1/H2): o `sim` vive dentro de
// useMemo e não é importável, então cada fórmula abaixo continua sendo
// cópia literal do arquivo citado — mas as ENTRADAS agora passam pelo
// pipeline real corrigido (`parsePtBrNumberString` + `clampNumber` +
// guard de `formatCurrency`), e as asserções são do comportamento
// CORRIGIDO (nenhum "R$ NaN"/"R$ ∞", nenhum loop sem teto).
// Roda com: npx vitest run src/components/__tests__/edgeAuditViews.test.ts
import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDecimal } from '../../utils/formatters';
import { parsePtBrNumberString } from '../Shared';
import { clampNumber, MAX_LOOP_MONTHS, MAX_LOOP_YEARS, MAX_INSTALLMENTS } from '../../utils/inputLimits';

// Estado que o usuário produz digitando "-" num InputGroup, DEPOIS da
// Fase 1: o parser devolve "" e `Number("")` é 0 (antes: "-" -> NaN).
const STATE_AFTER_DASH = Math.max(0, Number(parsePtBrNumberString('-')));
// Estado ao colar 400 dígitos, DEPOIS da Fase 1: o parser trava a parte
// inteira em 15 dígitos (antes: `Number("9".repeat(400)) === Infinity`).
const STATE_AFTER_400_DIGITS = Number(parsePtBrNumberString('9'.repeat(400)));

describe('pré-condições da entrada (Fase 1 — H1/M26)', () => {
  it('"-" digitado vira estado 0 (nunca NaN)', () => expect(STATE_AFTER_DASH).toBe(0));
  it('colar 400 dígitos vira número finito (teto de 15 dígitos)', () => {
    expect(Number.isFinite(STATE_AFTER_400_DIGITS)).toBe(true);
    expect(STATE_AFTER_400_DIGITS).toBe(999999999999999);
  });
  it('formatCurrency do estado pós-correção nunca é "R$ NaN"/"R$ ∞"', () => {
    expect(formatCurrency(STATE_AFTER_DASH)).toBe('R$ 0,00');
    expect(formatCurrency(STATE_AFTER_400_DIGITS)).not.toContain('NaN');
    expect(formatCurrency(STATE_AFTER_400_DIGITS)).not.toContain('∞');
  });
});

function show(label: string, values: Record<string, number>) {
  const bad = Object.entries(values).filter(([, v]) => !Number.isFinite(v));
  console.log(`${label}: ${bad.length ? 'NÃO-FINITO -> ' + bad.map(([k, v]) => `${k}=${v}`).join(', ') : 'todos finitos'}`);
  return bad;
}

describe('FinancingView.tsx:16-36 (Price/SAC)', () => {
  const sim = (amount: number, annualRate: number, months: number) => {
    const n = Math.max(1, Math.round(months));
    const i = Math.pow(1 + annualRate / 100, 1 / 12) - 1;
    const priceInstallment = i > 0 ? (amount * (i * Math.pow(1 + i, n))) / (Math.pow(1 + i, n) - 1) : amount / n;
    const priceTotal = priceInstallment * n;
    const amortization = amount / n;
    const sacFirst = amortization + amount * i;
    const sacLast = amortization + amortization * i;
    const sacTotal = ((sacFirst + sacLast) / 2) * n;
    return { priceInstallment, priceTotal, sacFirst, sacLast, sacTotal, priceInterest: Math.max(0, priceTotal - amount), sacInterest: Math.max(0, sacTotal - amount), savingsSac: priceTotal - sacTotal };
  };
  it('amount="-" -> 0, tudo finito ("R$ 0,00", nunca "R$ NaN")', () => {
    const r = sim(STATE_AFTER_DASH, 11.5, 48);
    expect(show('Financing amount="-"', r).length).toBe(0);
    expect(formatCurrency(r.priceInstallment)).toBe('R$ 0,00');
  });
  it('annualRate=400 dígitos -> clamp 100% a.a., tudo finito', () => {
    const rate = clampNumber(parsePtBrNumberString('9'.repeat(400)), 0, 100, 11.5);
    expect(rate).toBe(100);
    const r = sim(80000, rate, 48);
    expect(show('Financing rate=100%', r).length).toBe(0);
    expect(formatCurrency(r.priceInstallment)).not.toContain('∞');
  });
  it('amount=999999999.99 -> finito', () => {
    const r = sim(999999999.99, 11.5, 48);
    expect(show('Financing 1bi', r).length).toBe(0);
  });
  it('months="-" -> n=1, tudo finito', () => {
    const r = sim(80000, 11.5, STATE_AFTER_DASH);
    expect(show('Financing months="-"', r).length).toBe(0);
  });
});

describe('CompoundInterestView.tsx:16-36 — loop COM teto (Fase 1 — H2)', () => {
  const sim = (initialAmount: number, monthlyContribution: number, annualRate: number, years: number) => {
    const months = Math.min(MAX_LOOP_MONTHS, Math.max(0, Math.round(years * 12)));
    const monthlyRate = Math.pow(1 + Math.max(0, annualRate) / 100, 1 / 12) - 1;
    let balance = Math.max(0, initialAmount);
    for (let i = 0; i < months; i++) balance = balance * (1 + monthlyRate) + Math.max(0, monthlyContribution);
    const totalInvested = Math.max(0, initialAmount) + Math.max(0, monthlyContribution) * months;
    return { months, finalBalance: balance, totalInvested, totalInterest: Math.max(0, balance - totalInvested) };
  };
  it('initialAmount="-" -> 0, "R$ 0,00", nunca "R$ NaN"', () => {
    const r = sim(STATE_AFTER_DASH, 500, 12, 5);
    expect(formatCurrency(r.finalBalance)).not.toBe('R$ NaN');
    expect(show('Compound initial="-"', r).length).toBe(0);
  });
  it('years=400 dígitos -> clamp 100 anos -> loop de no máximo 1.200 iterações', () => {
    const years = clampNumber(parsePtBrNumberString('9'.repeat(400)), 1, MAX_LOOP_YEARS, 5);
    expect(years).toBe(100);
    const r = sim(1000, 500, 12, years);
    expect(r.months).toBe(1200);
    expect(Number.isFinite(r.finalBalance)).toBe(true);
  });
  it('years=1e6 (valor direto, sem passar pelo input) -> o sim trava em 1.200 meses', () => {
    const r = sim(1000, 500, 12, 1e6);
    expect(r.months).toBe(1200);
  });
  it('annualRate=400 dígitos -> clamp 100% a.a., saldo final finito', () => {
    const rate = clampNumber(parsePtBrNumberString('9'.repeat(400)), 0, 100, 12);
    const r = sim(1000, 500, rate, 5);
    expect(formatCurrency(r.finalBalance)).not.toContain('∞');
    expect(Number.isFinite(r.finalBalance)).toBe(true);
  });
});

describe('SavingsYieldView.tsx:16-32 — loop COM teto (Fase 1 — H2)', () => {
  const sim = (initialDeposit: number, monthlyDeposit: number, months: number, selicRate: number) => {
    const monthlyRate = selicRate > 8.5 ? 0.005 + 0.001 : (Math.pow(1 + (selicRate * 0.7) / 100, 1 / 12) - 1) + 0.001;
    const safeMonths = Math.min(MAX_LOOP_MONTHS, Math.max(0, Math.round(months)));
    let balance = initialDeposit;
    for (let i = 0; i < safeMonths; i++) balance = balance * (1 + monthlyRate) + monthlyDeposit;
    const totalInvested = initialDeposit + monthlyDeposit * safeMonths;
    return { finalBalance: balance, totalInvested, totalYield: Math.max(0, balance - totalInvested) };
  };
  it('months=400 dígitos -> clamp 1.200 meses, loop limitado', () => {
    const months = clampNumber(parsePtBrNumberString('9'.repeat(400)), 1, MAX_LOOP_MONTHS, 12);
    expect(months).toBe(1200);
    const r = sim(5000, 300, months, 11.25);
    expect(Number.isFinite(r.finalBalance)).toBe(true);
    expect(Number.isFinite(r.totalInvested)).toBe(true);
  });
  it('months="-" -> clamp 1 mês, totalInvested finito', () => {
    const months = clampNumber(parsePtBrNumberString('-'), 1, MAX_LOOP_MONTHS, 12);
    const r = sim(5000, 300, months, 11.25);
    expect(r.totalInvested).toBe(5300);
    expect(formatCurrency(r.totalInvested)).not.toBe('R$ NaN');
  });
  it('initialDeposit="-" -> 0, saldo final finito', () => {
    const r = sim(STATE_AFTER_DASH, 300, 12, 11.25);
    expect(Number.isFinite(r.finalBalance)).toBe(true);
    expect(formatCurrency(r.finalBalance)).not.toBe('R$ NaN');
  });
});

describe('CashVsInstallmentsView.tsx:17-33 — loop COM teto (Fase 1 — H2)', () => {
  const sim = (cashPrice: number, installmentsCount: number, installmentPrice: number, cdiMonthlyPct: number) => {
    const safeCount = Number.isFinite(installmentsCount)
      ? Math.min(MAX_INSTALLMENTS, Math.max(1, Math.floor(installmentsCount)))
      : 1;
    const totalInstallments = safeCount * installmentPrice;
    const monthlyRate = cdiMonthlyPct / 100;
    let presentValue = 0;
    for (let k = 1; k <= safeCount; k++) presentValue += installmentPrice / Math.pow(1 + monthlyRate, k);
    return { totalInstallments, presentValue, extraPaid: totalInstallments - cashPrice };
  };
  it('installmentsCount=400 dígitos -> clamp 360 parcelas, loop limitado', () => {
    const count = clampNumber(parsePtBrNumberString('9'.repeat(400)), 1, MAX_INSTALLMENTS, 10);
    expect(count).toBe(360);
    const r = sim(1800, count, 200, 0.85);
    expect(Number.isFinite(r.presentValue)).toBe(true);
    expect(Number.isFinite(r.totalInstallments)).toBe(true);
  });
  it('installmentsCount="-" -> clamp 1 parcela, total finito', () => {
    const count = clampNumber(parsePtBrNumberString('-'), 1, MAX_INSTALLMENTS, 10);
    const r = sim(1800, count, 200, 0.85);
    expect(r.totalInstallments).toBe(200);
    expect(formatCurrency(r.totalInstallments)).not.toBe('R$ NaN');
  });
});

describe('CarFinancingView.tsx:17-30 — months travado 6–72, "-" não fura mais', () => {
  const sim = (vehiclePrice: number, downPayment: number, monthlyRate: number, months: number) => {
    const financed = Math.max(0, vehiclePrice - downPayment);
    const i = monthlyRate / 100;
    const installment = i > 0 ? (financed * (i * Math.pow(1 + i, months))) / (Math.pow(1 + i, months) - 1) : financed / months;
    return { financed, installment, totalPaid: installment * months, totalInterest: Math.max(0, installment * months - financed) };
  };
  it('months="-" -> clamp da view leva a 6, parcela finita', () => {
    // onChange real da view: Math.max(6, Math.min(72, Number(v)))
    const months = Math.max(6, Math.min(72, Number(parsePtBrNumberString('-'))));
    expect(months).toBe(6);
    const r = sim(75000, 20000, 1.65, months);
    expect(Number.isFinite(r.installment)).toBe(true);
    expect(formatCurrency(r.installment)).not.toBe('R$ NaN');
  });
});

describe('HomeFinancingView.tsx:17-36 / McmvSimulatorView.tsx:32-108', () => {
  const homeSim = (propertyValue: number, downPayment: number, annualRate: number, months: number) => {
    const financed = Math.max(0, propertyValue - downPayment);
    const n = Math.min(420, Math.max(12, Math.round(months)));
    const i = Math.pow(1 + annualRate / 100, 1 / 12) - 1;
    const amort = financed / n;
    const sacFirst = amort + financed * i;
    const priceInstallment = i > 0 ? (financed * (i * Math.pow(1 + i, n))) / (Math.pow(1 + i, n) - 1) : financed / n;
    return { financed, n, sacFirst, priceInstallment };
  };
  it('months="-" -> clamp da view leva a 12, valores finitos', () => {
    const months = Number(parsePtBrNumberString('-'));
    const r = homeSim(300000, 60000, 10.5, months);
    expect(r.n).toBe(12);
    expect(Number.isFinite(r.priceInstallment)).toBe(true);
    expect(formatCurrency(r.priceInstallment)).not.toBe('R$ NaN');
  });
  it('annualRate=400 dígitos -> teto de 15 dígitos do parser, sem "R$ ∞"', () => {
    const rate = STATE_AFTER_400_DIGITS;
    const r = homeSim(300000, 60000, rate, 360);
    expect(Number.isFinite(r.sacFirst)).toBe(true);
    expect(formatCurrency(r.sacFirst)).not.toContain('∞');
  });
});

describe('outras views inline — "-" no estado vira 0', () => {
  it('SimpleInterest: principal="-" -> juros "R$ 0,00"', () => {
    const interest = STATE_AFTER_DASH * (1 / 100) * 12;
    expect(formatCurrency(interest)).toBe('R$ 0,00');
    expect(formatCurrency(STATE_AFTER_DASH + interest)).toBe('R$ 0,00');
  });
  it('FixedIncome: amount="-" -> "R$ 0,00"; months=400 dígitos -> clamp 1.200, finito', () => {
    const months = clampNumber(parsePtBrNumberString('9'.repeat(400)), 1, MAX_LOOP_MONTHS, 12);
    const years = months / 12;
    const cdbGrossFinal = 10000 * Math.pow(1 + 0.1115, years);
    expect(Number.isFinite(cdbGrossFinal)).toBe(true);
    const nanFinal = STATE_AFTER_DASH * Math.pow(1 + 0.1115, 1);
    expect(formatCurrency(nanFinal)).toBe('R$ 0,00');
  });
  it('Ipva: fipeValue="-" -> "R$ 0,00"', () => {
    expect(formatCurrency(STATE_AFTER_DASH * (4 / 100))).toBe('R$ 0,00');
  });
  it('Cashback: purchaseValue="-" -> "R$ 0,00"', () => {
    expect(formatCurrency((STATE_AFTER_DASH * 5) / 100)).toBe('R$ 0,00');
  });
  it('IpcaCorrection: amount="-" -> "R$ 0,00"', () => {
    const adjustment = (STATE_AFTER_DASH * 5) / 100;
    expect(formatCurrency(STATE_AFTER_DASH + adjustment)).toBe('R$ 0,00');
  });
  it('Bmi: weight="-" -> toFixed "0.0", nunca "NaN"', () => {
    const h = 175 / 100;
    const bmi = h > 0 ? STATE_AFTER_DASH / (h * h) : 0;
    expect(bmi.toFixed(1)).toBe('0.0');
  });
  it('Bmi: height="-" -> bmi=0 e faixa saudável "0.0"', () => {
    const h = STATE_AFTER_DASH / 100;
    const bmi = h > 0 ? 72 / (h * h) : 0;
    expect(bmi).toBe(0);
    expect((18.5 * h * h).toFixed(1)).toBe('0.0');
  });
  it('WaterBill: residents="-" -> safeResidents=1 -> total finito', () => {
    const safeResidents = Math.max(1, STATE_AFTER_DASH);
    const totalM3 = (safeResidents * 2 * 8 * 8 * 30) / 1000;
    const band1 = Math.min(totalM3, 10);
    expect(Number.isFinite(band1)).toBe(true);
    expect(formatCurrency(band1)).not.toBe('R$ NaN');
  });
  it('NightHazard: baseSalary="-" -> hora-base "R$ 0,00"', () => {
    const hourlyRate = STATE_AFTER_DASH / 220;
    expect(formatCurrency(hourlyRate)).toBe('R$ 0,00');
  });
  it('AppDriverProfit: daysPerWeek="-" -> lucro finito', () => {
    const workingDaysMonth = Math.max(1, STATE_AFTER_DASH * 4.33);
    const dailyMei = 70 / workingDaysMonth;
    expect(Number.isFinite(300 - dailyMei)).toBe(true);
    expect(formatCurrency(300 - dailyMei)).not.toBe('R$ NaN');
  });
  it('MealVoucherDaily: balance="-" -> limite "R$ 0,00"', () => {
    // Réplica com o guarda da view aplicado (dias > 0): o ponto é o
    // saldo 0, não o guarda.
    const dailyLimit = STATE_AFTER_DASH / 20;
    expect(formatCurrency(dailyLimit)).toBe('R$ 0,00');
  });
  it('CreatorIncome: monthlyViews="-" -> "R$ 0,00"', () => {
    const grossUsd = (STATE_AFTER_DASH / 1000) * 2;
    expect(formatCurrency(grossUsd * 5.4)).toBe('R$ 0,00');
  });
  it('EmergencyFund: monthlySavings="-" -> meta "R$ 0,00"', () => {
    const targetAmount = 3000 * STATE_AFTER_DASH;
    const monthsToGoal = STATE_AFTER_DASH > 0 ? Math.ceil(targetAmount / STATE_AFTER_DASH) : 0;
    expect(monthsToGoal).toBe(0);
    expect(formatCurrency(targetAmount)).toBe('R$ 0,00');
  });
  it('EnergyCost: watts="-" -> custo "R$ 0,00"', () => {
    const monthlyKwh = (STATE_AFTER_DASH * 8 * 30) / 1000;
    expect(formatCurrency(monthlyKwh * 0.9)).toBe('R$ 0,00');
  });
  it('InterestRateConverter: inputRate="-" -> toFixed "0.000"', () => {
    const r = Math.max(0, STATE_AFTER_DASH) / 100;
    const monthlyCompound = Math.pow(1 + r, 1 / 12) - 1;
    expect((monthlyCompound * 100).toFixed(3)).toBe('0.000');
  });
  it('CurrencyConverter: amount="-" -> toLocaleString "0"', () => {
    const converted = STATE_AFTER_DASH * 5.4;
    expect(converted.toLocaleString('pt-BR', { maximumFractionDigits: 2 })).toBe('0');
  });
  it('formatDecimal(0) -> "0,00"', () => {
    expect(formatDecimal(STATE_AFTER_DASH)).toBe('0,00');
  });
});

describe('alimony nas 4 views (Thirteenth/Vacation/Termination/Overtime)', () => {
  it('effectiveAlimony com "-" = 0 -> líquido com pensão finito', () => {
    const effectiveAlimony = Math.max(0, STATE_AFTER_DASH);
    const totalNetWithAlimony = Math.max(0, 1731.01 - effectiveAlimony);
    expect(totalNetWithAlimony).toBe(1731.01);
    expect(formatCurrency(totalNetWithAlimony)).not.toBe('R$ NaN');
  });
});

describe('views com padrão seguro (controle)', () => {
  it('Number(v) || 0 sanitiza "-" (UnitConverter, WaterIntake, MakeMoney, Seasonal2027)', () => {
    expect(Number(parsePtBrNumberString('-')) || 0).toBe(0);
  });
  it('Number.isFinite(x) ? x : 0 sanitiza (Retirement, MinimumWage, NoticePeriod, ReverseSalary)', () => {
    const safe = (x: number) => (Number.isFinite(x) ? x : 0);
    expect(safe(STATE_AFTER_DASH)).toBe(0);
    expect(safe(STATE_AFTER_400_DIGITS)).toBe(999999999999999);
    expect(Math.max(0, safe(STATE_AFTER_DASH))).toBe(0);
  });
  it('RuleOfThree/Percentage/HourlyRate/SellingPrice/StandardCalculator guardam divisão por zero', () => {
    const guardedDivide = (num: number, den: number) => (den !== 0 ? num / den : 0);
    expect(guardedDivide(10 * 5, 0)).toBe(0);
    expect(100 / 0).toBe(Infinity); // sem guarda seria Infinity — as views guardam
  });
});
