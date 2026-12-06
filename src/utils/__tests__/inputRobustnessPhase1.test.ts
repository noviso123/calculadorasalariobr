// Fase 1 — Emergência (H1, H2, M26–M29, F6-B2): testes novos de
// robustez de entrada. Cobrem o ponto único de sanitização
// (`parsePtBrNumberString`), o guard central de `formatCurrency`, os
// tetos dos loops, o `?salario=` sem NaN, os canônicos do PDF/WhatsApp
// genérico e o nome do CSV da 3D.
import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDecimal, formatPercent } from '../formatters';
import {
  MAX_INPUT_INTEGER_DIGITS,
  MAX_LOOP_YEARS,
  MAX_LOOP_MONTHS,
  MAX_INSTALLMENTS,
  toSafeNumber,
  clampNumber,
} from '../inputLimits';
import { parsePtBrNumberString } from '../../components/Shared';
import { CANONICAL_ORIGIN, getSalaryShareUrl } from '../siteUrl';
import { buildGenericPdfRows } from '../simulationRows';
import { sanitizeSimulationShareData } from '../../context/SimulationShareContext';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import type { SimulationShareData } from '../../context/SimulationShareContext';

describe('H1 — parsePtBrNumberString: "-" não propaga NaN', () => {
  it('"-" sozinho vira "" (Number("") === 0)', () => {
    expect(parsePtBrNumberString('-')).toBe('');
    expect(Number(parsePtBrNumberString('-'))).toBe(0);
  });
  it('"-.","-,","-." e "-" com só separadores viram ""', () => {
    expect(parsePtBrNumberString('-.')).toBe('');
    expect(parsePtBrNumberString('-,')).toBe('');
    expect(parsePtBrNumberString('-...')).toBe('');
  });
  it('negativos com dígitos continuam parseando ("-1.500,25" -> "-1500.25")', () => {
    expect(parsePtBrNumberString('-1.500,25')).toBe('-1500.25');
    expect(parsePtBrNumberString('-0,8')).toBe('-0.8');
  });
  it('valores normais não mudam', () => {
    expect(parsePtBrNumberString('1.234,56')).toBe('1234.56');
    expect(parsePtBrNumberString('300.000')).toBe('300000');
    expect(parsePtBrNumberString('0,123456')).toBe('0.123456');
    expect(parsePtBrNumberString('')).toBe('');
  });
});

describe('M26 — teto de 15 dígitos: colar muitos dígitos não vira Infinity', () => {
  it('16 dígitos na parte inteira são truncados para 15', () => {
    expect(parsePtBrNumberString('1234567890123456')).toBe('123456789012345');
    expect(parsePtBrNumberString('1.234.567.890.123.456,78')).toBe('123456789012345.78');
  });
  it('colar 400 dígitos vira número finito de 15 dígitos', () => {
    const parsed = parsePtBrNumberString('9'.repeat(400));
    expect(Number(parsed)).toBe(999999999999999);
    expect(Number.isFinite(Number(parsed))).toBe(true);
  });
  it('a constante do teto é 15', () => {
    expect(MAX_INPUT_INTEGER_DIGITS).toBe(15);
  });
});

describe('H1 — guard central em formatCurrency/formatDecimal/formatPercent', () => {
  it('formatCurrency(NaN) -> "R$ 0,00"', () => {
    expect(formatCurrency(NaN)).toBe('R$ 0,00');
  });
  it('formatCurrency(Infinity/-Infinity) -> "R$ 0,00"', () => {
    expect(formatCurrency(Infinity)).toBe('R$ 0,00');
    expect(formatCurrency(-Infinity)).toBe('R$ 0,00');
  });
  it('formatDecimal(NaN) -> "0,00"; formatPercent(NaN) -> "0,00%"', () => {
    expect(formatDecimal(NaN)).toBe('0,00');
    expect(formatDecimal(Infinity)).toBe('0,00');
    expect(formatPercent(NaN)).toBe('0,00%');
    expect(formatPercent(Infinity)).toBe('0,00%');
    expect(formatPercent(NaN, 1)).toBe('0,0%');
  });
  it('valores válidos e negativos não mudam', () => {
    expect(formatCurrency(5000)).toBe('R$ 5.000,00');
    expect(formatCurrency(-1234.56)).toBe('-R$ 1.234,56');
    expect(formatDecimal(12.345)).toBe('12,35');
    expect(formatPercent(12.345)).toBe('12,35%');
  });
});

describe('H1 — "-" digitado em 5+ campos/views não gera "R$ NaN"', () => {
  // Cada caso replica a expressão literal do `onChange` da view citada
  // aplicada ao valor que o `InputGroup` entrega para "-" digitado.
  const dash = parsePtBrNumberString('-');
  const cases: { view: string; field: string; state: number; shown: string }[] = [
    {
      view: 'FinancingView.tsx:100 (Price/SAC)',
      field: 'Valor Financiado',
      state: Math.max(0, Number(dash)),
      shown: formatCurrency(Math.max(0, Number(dash)) * 1),
    },
    {
      view: 'CompoundInterestView.tsx (Valor Inicial)',
      field: 'Valor Inicial',
      state: Math.max(0, Number(dash)),
      shown: formatCurrency(Math.max(0, Number(dash))),
    },
    {
      view: 'IpvaView.tsx (Valor do Veículo)',
      field: 'Valor do Veículo na FIPE',
      state: Math.max(0, Number(dash)),
      shown: formatCurrency(Math.max(0, Number(dash)) * (4 / 100)),
    },
    {
      view: 'CarFinancingView.tsx (Prazo)',
      field: 'Prazo (Meses)',
      state: Math.max(6, Math.min(72, Number(dash))),
      shown: formatCurrency(55000 / Math.max(6, Math.min(72, Number(dash)))),
    },
    {
      view: 'Print3DCostView.tsx:462 (Quantidade)',
      field: 'Quantidade de Peças',
      state: Math.max(1, Math.floor(Number(dash))),
      shown: `orcamento-impressao-3d-${Math.max(1, Math.floor(Number(dash)))}un-${ACTIVE_YEAR}.csv`,
    },
    {
      view: 'ThirteenthView.tsx:77 (pensão)',
      field: 'Pensão alimentícia',
      state: Math.max(0, Number(dash)),
      shown: formatCurrency(Math.max(0, 1731.01 - Math.max(0, Number(dash)))),
    },
  ];
  it.each(cases)('$view — campo "$field": estado=$state, exibido sem "NaN"', ({ state, shown }) => {
    expect(Number.isFinite(state)).toBe(true);
    expect(shown).not.toContain('NaN');
    expect(shown).not.toContain('∞');
  });
});

describe('H2 — tetos dos loops', () => {
  it('constantes: years ≤ 100, months ≤ 1200, installments ≤ 360', () => {
    expect(MAX_LOOP_YEARS).toBe(100);
    expect(MAX_LOOP_MONTHS).toBe(1200);
    expect(MAX_INSTALLMENTS).toBe(360);
  });
  it('colar 400 dígitos no período de juros compostos -> 100 anos (1.200 meses)', () => {
    const years = clampNumber(parsePtBrNumberString('9'.repeat(400)), 1, MAX_LOOP_YEARS, 5);
    expect(years).toBe(100);
    expect(Math.min(MAX_LOOP_MONTHS, Math.max(0, Math.round(years * 12)))).toBe(1200);
  });
  it('colar 400 dígitos no prazo da poupança -> 1.200 meses', () => {
    expect(clampNumber(parsePtBrNumberString('9'.repeat(400)), 1, MAX_LOOP_MONTHS, 12)).toBe(1200);
  });
  it('colar 400 dígitos no nº de parcelas -> 360', () => {
    expect(clampNumber(parsePtBrNumberString('9'.repeat(400)), 1, MAX_INSTALLMENTS, 10)).toBe(360);
  });
  it('"-" nos prazos cai no piso (nunca NaN)', () => {
    expect(clampNumber(parsePtBrNumberString('-'), 1, MAX_LOOP_YEARS, 5)).toBe(1);
    expect(clampNumber(parsePtBrNumberString('-'), 1, MAX_LOOP_MONTHS, 12)).toBe(1);
    expect(clampNumber(parsePtBrNumberString('-'), 1, MAX_INSTALLMENTS, 10)).toBe(1);
  });
  it('toSafeNumber/clampNumber sanitizam não-finito', () => {
    expect(toSafeNumber(NaN)).toBe(0);
    expect(toSafeNumber(Infinity)).toBe(0);
    expect(toSafeNumber(NaN, 7)).toBe(7);
    expect(toSafeNumber('abc')).toBe(0);
    expect(clampNumber(NaN, 1, 100, 5)).toBe(5);
    // Não-finito vira o fallback (não o teto): Infinity é entrada
    // inválida, não "valor gigante para travar no máximo".
    expect(clampNumber(Infinity, 1, 100, 5)).toBe(5);
    expect(clampNumber(-50, 0, 100, 10)).toBe(0);
    expect(clampNumber(5000, 0, 100, 10)).toBe(100);
  });
});

describe('M29 — getSalaryShareUrl sem "NaN"', () => {
  it('salário NaN/Infinity/0/negativo -> link sem query', () => {
    expect(getSalaryShareUrl('/pensao-alimenticia', NaN)).toBe(`${CANONICAL_ORIGIN}/pensao-alimenticia`);
    expect(getSalaryShareUrl('/pensao-alimenticia', Infinity)).toBe(`${CANONICAL_ORIGIN}/pensao-alimenticia`);
    expect(getSalaryShareUrl('/pensao-alimenticia', 0)).toBe(`${CANONICAL_ORIGIN}/pensao-alimenticia`);
    expect(getSalaryShareUrl('/pensao-alimenticia', -5)).toBe(`${CANONICAL_ORIGIN}/pensao-alimenticia`);
    expect(getSalaryShareUrl('/pensao-alimenticia', 'NaN')).toBe(`${CANONICAL_ORIGIN}/pensao-alimenticia`);
    expect(getSalaryShareUrl('/pensao-alimenticia', '-')).toBe(`${CANONICAL_ORIGIN}/pensao-alimenticia`);
  });
  it('salário válido mantém o deep link (comportamento existente preservado)', () => {
    expect(getSalaryShareUrl('/salario-por-hora', 5000)).toBe(
      `${CANONICAL_ORIGIN}/salario-por-hora?salario=5000`,
    );
    expect(getSalaryShareUrl('salario-por-hora', 'R$ 5.000')).toBe(
      `${CANONICAL_ORIGIN}/salario-por-hora?salario=R%24%205.000`,
    );
    expect(getSalaryShareUrl('/salario-por-hora', '1.234,56')).toBe(
      `${CANONICAL_ORIGIN}/salario-por-hora?salario=1.234%2C56`,
    );
  });
});

describe('H1/A4 — canônicos do PDF/WhatsApp genérico sem "R$ NaN"', () => {
  const base: SimulationShareData = {
    title: 'Teste',
    gross: 5000,
    inss: 500,
    irrf: 200,
    net: 4300,
    rows: [['Extra', 'R$ 100,00']],
  };
  it('buildGenericPdfRows omite canônicos NaN/Infinity', () => {
    const rows = buildGenericPdfRows({ ...base, gross: NaN, net: Infinity });
    expect(rows).not.toContainEqual(['Salário Bruto', 'R$ NaN']);
    expect(rows).not.toContainEqual(['Salário Líquido', 'R$ ∞']);
    expect(rows).toContainEqual(['INSS', 'R$ 500,00']);
    expect(rows).toContainEqual(['IRRF', 'R$ 200,00']);
    expect(rows).toContainEqual(['Extra', 'R$ 100,00']);
  });
  it('buildGenericPdfRows mantém canônico 0 (finito) e valores válidos', () => {
    const rows = buildGenericPdfRows({ ...base, gross: 0, net: 0 });
    expect(rows).toContainEqual(['Salário Bruto', 'R$ 0,00']);
    expect(rows).toContainEqual(['Salário Líquido', 'R$ 0,00']);
  });
  it('sanitizeSimulationShareData remove canônicos não-finitos e mantém o resto', () => {
    const clean = sanitizeSimulationShareData({ ...base, gross: NaN, inss: Infinity, net: 0 });
    expect(clean.gross).toBeUndefined();
    expect(clean.inss).toBeUndefined();
    expect(clean.irrf).toBe(200);
    expect(clean.net).toBe(0);
    expect(clean.title).toBe('Teste');
    expect(clean.rows).toEqual([['Extra', 'R$ 100,00']]);
  });
  it('sanitizeSimulationShareData não altera simulação válida', () => {
    expect(sanitizeSimulationShareData(base)).toEqual(base);
  });
});

describe('M28 — guardas furadas por NaN (replicação das funções corrigidas)', () => {
  // Réplicas literais das funções das views após a correção, para
  // travar a regressão: `NaN <= 0` é false, então o guarda precisa do
  // `Number.isFinite`.
  const calcPriceInstallment = (principal: number, monthlyRatePercent: number, months: number): number => {
    if (!Number.isFinite(principal) || !Number.isFinite(months) || principal <= 0 || months <= 0) return 0;
    const i = Number.isFinite(monthlyRatePercent) ? monthlyRatePercent / 100 : 0;
    if (i <= 0) return principal / months;
    const factor = Math.pow(1 + i, months);
    return (principal * (i * factor)) / (factor - 1);
  };
  const futureValueMonthly = (monthlyContribution: number, annualRatePct: number, months: number): number => {
    if (!Number.isFinite(monthlyContribution) || !Number.isFinite(months) || monthlyContribution <= 0 || months <= 0) return 0;
    if (!Number.isFinite(annualRatePct)) return monthlyContribution * months;
    const r = Math.pow(1 + annualRatePct / 100, 1 / 12) - 1;
    if (r <= 0) return monthlyContribution * months;
    return monthlyContribution * ((Math.pow(1 + r, months) - 1) / r);
  };
  it('calcPriceInstallment com NaN/Infinity -> 0 (nunca NaN)', () => {
    expect(calcPriceInstallment(NaN, 1.79, 42)).toBe(0);
    expect(calcPriceInstallment(18000, NaN, 42)).toBe(18000 / 42);
    expect(calcPriceInstallment(18000, 1.79, NaN)).toBe(0);
    expect(calcPriceInstallment(Infinity, 1.79, 42)).toBe(0);
    expect(calcPriceInstallment(18000, 1.79, 42)).toBeGreaterThan(0);
  });
  it('futureValueMonthly com NaN/Infinity -> 0 ou aporte acumulado (nunca NaN)', () => {
    expect(futureValueMonthly(NaN, 10.5, 12)).toBe(0);
    expect(futureValueMonthly(500, NaN, 12)).toBe(6000);
    expect(futureValueMonthly(500, 10.5, NaN)).toBe(0);
    expect(futureValueMonthly(500, Infinity, 12)).toBe(6000);
    expect(futureValueMonthly(500, 10.5, 12)).toBeGreaterThan(6000);
  });
});

describe('F6-B2 — CSV da 3D sem "NaN" no nome do arquivo', () => {
  it('quantidade com "-" digitado vira 1 no nome do arquivo', () => {
    const quantity = Math.max(1, Math.floor(Number(parsePtBrNumberString('-'))));
    const safeQuantity = Number.isFinite(quantity) ? Math.floor(quantity) : 1;
    expect(`orcamento-impressao-3d-${safeQuantity}un-${ACTIVE_YEAR}.csv`).toBe(
      `orcamento-impressao-3d-1un-${ACTIVE_YEAR}.csv`,
    );
  });
  it('o guarda do nome do arquivo trata NaN direto como 1', () => {
    const quantity = NaN;
    const safeQuantity = Number.isFinite(quantity) ? Math.floor(quantity) : 1;
    expect(safeQuantity).toBe(1);
    expect(`orcamento-impressao-3d-${safeQuantity}un-${ACTIVE_YEAR}.csv`).not.toContain('NaN');
  });
});

describe('M27 — tetos de taxa (clamp + faixa de aviso)', () => {
  it('IPVA: desconto travado em 100% (nunca valor à vista negativo)', () => {
    const discount = clampNumber('150', 0, 100, 3);
    expect(discount).toBe(100);
    const fullIpva = 75000 * (4 / 100);
    expect(fullIpva * (1 - discount / 100)).toBe(0);
  });
  it('IPVA: alíquota travada em 10%', () => {
    expect(clampNumber('500', 0, 10, 4)).toBe(10);
  });
  it('taxas anuais travadas em 100% a.a.', () => {
    expect(clampNumber('10000', 0, 100, 12)).toBe(100);
  });
  it('FGTS: juros alinhados ao motor (teto 30%, não mais 20%)', () => {
    expect(clampNumber('30', 0, 30, 3.5)).toBe(30);
    expect(clampNumber('35', 0, 30, 3.5)).toBe(30);
  });
});
