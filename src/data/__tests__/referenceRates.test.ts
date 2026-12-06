// Fase 2 (H4/M13/M18/F3-B1/B2) — módulo central de taxas de referência
// (referenceRates.ts): valores, fontes e as contas que os defaults
// das ferramentas devem reproduzir.
import { describe, expect, it } from 'vitest';
import {
  CDI_REFERENCE,
  FUEL_REFERENCE,
  IOF_REFERENCE,
  SELIC_REFERENCE,
  USD_REFERENCE,
  iofAmount,
  referenceLabel,
} from '../referenceRates';

describe('F3-B1 — módulo central de taxas de referência', () => {
  it('Selic 13,75% a.a. (meta, Copom 04/11/2026) e CDI 13,65% a.a. (03/12/2026)', () => {
    expect(SELIC_REFERENCE.annualPct).toBe(13.75);
    expect(CDI_REFERENCE.annualPct).toBe(13.65);
  });

  it('CDI mensal ~1,07% é o equivalente mensal do CDI anual de 13,65%', () => {
    const monthly = (Math.pow(1 + CDI_REFERENCE.annualPct / 100, 1 / 12) - 1) * 100;
    expect(monthly).toBeCloseTo(1.07, 2);
    expect(CDI_REFERENCE.monthlyPct).toBeCloseTo(monthly, 2);
  });

  it('dólar PTAX R$ 5,6934 (04/12/2026) — o default antigo de R$ 5,75 estava ~1% acima', () => {
    expect(USD_REFERENCE.brlRate).toBe(5.6934);
    expect(5.75 / 5.6934 - 1).toBeCloseTo(0.01, 2);
  });

  it('combustíveis ANP (semana 22–28/11/2026): gasolina R$ 6,47 / etanol R$ 4,32', () => {
    expect(FUEL_REFERENCE.gasolinePerLiter).toBe(6.47);
    expect(FUEL_REFERENCE.ethanolPerLiter).toBe(4.32);
    expect(FUEL_REFERENCE.dieselS10PerLiter).toBe(7.25);
    // Relação etanol/gasolina 66,8% — abaixo dos 70%: etanol compensa.
    expect(FUEL_REFERENCE.ethanolPerLiter / FUEL_REFERENCE.gasolinePerLiter).toBeCloseTo(0.668, 3);
  });

  it('toda taxa traz fonte e data de referência', () => {
    for (const ref of [SELIC_REFERENCE, CDI_REFERENCE, USD_REFERENCE, FUEL_REFERENCE, IOF_REFERENCE]) {
      expect(ref.source.length).toBeGreaterThan(0);
      expect(ref.reference.length).toBeGreaterThan(0);
    }
    expect(referenceLabel('Banco Central', 'dez/2026')).toBe('ref.: Banco Central, dez/2026');
  });
});

describe('H4 — IOF de câmbio (Decretos 12.466/2025 e 12.499/2025)', () => {
  it('alíquotas vigentes: 3,5% único; 1,10% remessa investimento; 0,38% entrada de recursos', () => {
    expect(IOF_REFERENCE.standardPct).toBe(3.5);
    expect(IOF_REFERENCE.investmentRemittancePct).toBe(1.1);
    expect(IOF_REFERENCE.inboundResourcesPct).toBe(0.38);
    expect(IOF_REFERENCE.cardWithSpread2Pct).toBe(5.5);
  });

  it('cenário do relatório: IOF de cartão sobre 100 USD a R$ 5,75 = R$ 20,13 (3,5%)', () => {
    expect(iofAmount(100 * 5.75, 3.5)).toBeCloseTo(20.13, 2);
  });

  it('com a PTAX atual (R$ 5,6934): IOF de cartão sobre 100 USD = R$ 19,93', () => {
    expect(iofAmount(100 * USD_REFERENCE.brlRate, IOF_REFERENCE.standardPct)).toBeCloseTo(19.93, 2);
  });

  it('exemplo do artigo (US$ 200 a R$ 5,75): cartão + spread 5,50% → R$ 1.213,25; conta global 3,5% → R$ 1.190,25; remessa investimento 1,10% → R$ 1.162,65', () => {
    const base = 200 * 5.75;
    expect(base + iofAmount(base, 5.5)).toBeCloseTo(1213.25, 2);
    expect(base + iofAmount(base, 3.5)).toBeCloseTo(1190.25, 2);
    expect(base + iofAmount(base, 1.1)).toBeCloseTo(1162.65, 2);
  });

  it('a remessa antiga a 0,38% (R$ 2,19 em 100 USD) não existe mais para envio — 0,38% é só entrada de recursos', () => {
    expect(iofAmount(100 * 5.75, 0.38)).toBeCloseTo(2.19, 2);
    expect(iofAmount(100 * 5.75, 3.5)).toBeCloseTo(20.13, 2);
  });
});

describe('M13 — defaults de Selic/CDI que as ferramentas devem usar', () => {
  it('CDB 100% CDI, R$ 10.000, 12 meses, CDI 13,65%: bruto R$ 11.365,00; IR 20% → líquido R$ 11.092,00', () => {
    const gross = 10000 * (1 + CDI_REFERENCE.annualPct / 100);
    expect(gross).toBeCloseTo(11365, 2);
    const net = 10000 + (gross - 10000) * (1 - 0.2);
    expect(net).toBeCloseTo(11092, 2);
  });

  it('à vista R$ 1.800 vs 10× R$ 200 com CDI mensal 1,07%: VP R$ 1.887,17 (à vista continua melhor)', () => {
    let pv = 0;
    for (let k = 1; k <= 10; k++) pv += 200 / Math.pow(1 + CDI_REFERENCE.monthlyPct / 100, k);
    expect(pv).toBeCloseTo(1887.17, 2);
    expect(pv).toBeGreaterThan(1800);
  });
});

describe('M18 — preços de combustível que as ferramentas devem usar', () => {
  it('motorista (220 km/dia, 11 km/L): combustível R$ 129,40/dia e lucro R$ 97,29/dia (antes: R$ 121,80 e R$ 104,89 com gasolina a R$ 6,09)', () => {
    const fuelCost = (220 / 11) * FUEL_REFERENCE.gasolinePerLiter;
    expect(fuelCost).toBeCloseTo(129.4, 2);
    const oldFuelCost = (220 / 11) * 6.09;
    expect(oldFuelCost).toBeCloseTo(121.8, 2);
    expect(104.89 - (fuelCost - oldFuelCost)).toBeCloseTo(97.29, 2);
  });

  it('comparador (8,8 e 12,6 km/L; 1.200 km/mês): etanol R$ 0,491/km e R$ 589,09/mês; gasolina R$ 0,513/km e R$ 616,19/mês — etanol compensa', () => {
    const alcKm = FUEL_REFERENCE.ethanolPerLiter / 8.8;
    const gasKm = FUEL_REFERENCE.gasolinePerLiter / 12.6;
    expect(alcKm).toBeCloseTo(0.491, 3);
    expect(gasKm).toBeCloseTo(0.513, 3);
    expect(1200 * alcKm).toBeCloseTo(589.09, 2);
    expect(1200 * gasKm).toBeCloseTo(616.19, 2);
    expect(alcKm).toBeLessThan(gasKm);
  });
});
