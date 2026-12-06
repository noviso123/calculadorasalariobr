// Taxas de referência do site — FONTE ÚNICA para os defaults das
// ferramentas (Fase 2 da auditoria completa, F3-B1/B2).
//
// Cada valor traz fonte + data de vigência. Quando uma taxa mudar
// (ex.: próxima reunião do Copom), atualize AQUI e as telas que usam
// a constante passam a exibir o valor novo; a data de referência
// exibida na tela vem daqui também.
//
// Valores conferidos em 06/12/2026 (ver
// ~/workspace/calc-full-audit/VERIFICACAO-VALORES-FASE2.md):
// - Selic meta 13,75% a.a. — 282ª reunião do Copom, 04/11/2026 (BCB, SGS 432).
//   Próxima reunião do Copom: 08–09/12/2026 (a meta pode mudar).
// - CDI 13,65% a.a. em 03/12/2026 (BCB, SGS 4389); CDI mensal
//   ≈ 1,07% a.m. = (1,1365)^(1/12) − 1.
// - Dólar PTAX R$ 5,6934 em 04/12/2026 (BCB).
// - Combustíveis: preços médios nacionais ANP, semana 22–28/11/2026.
// - Bandeiras ANEEL 2026 (valores por kWh, já conferidos contra a ANEEL).
// - IOF de câmbio: Decretos nº 12.466/2025 e nº 12.499/2025, com
//   eficácia restabelecida pelo STF em 16/07/2025.

export const REFERENCE_UPDATED_AT = 'dez/2026';

export const SELIC_REFERENCE = {
  /** Meta Selic (% a.a.) — 282ª reunião do Copom, 04/11/2026. */
  annualPct: 13.75,
  /** Selic efetiva (% a.a.) — acompanha a meta de perto. */
  effectiveAnnualPct: 13.65,
  source: 'Banco Central — meta Selic (SGS 432)',
  reference: 'Copom 04/11/2026, ref. dez/2026',
} as const;

export const CDI_REFERENCE = {
  /** CDI (% a.a.) em 03/12/2026. */
  annualPct: 13.65,
  /** Equivalente mensal do CDI anual: (1,1365)^(1/12) − 1 ≈ 1,07% a.m. */
  monthlyPct: 1.07,
  source: 'Banco Central — CDI (SGS 4389)',
  reference: '03/12/2026',
} as const;

export const USD_REFERENCE = {
  /** Dólar comercial PTAX (R$) em 04/12/2026. */
  brlRate: 5.6934,
  source: 'Banco Central — PTAX',
  reference: '04/12/2026',
} as const;

export const FUEL_REFERENCE = {
  /** Gasolina comum (R$/litro) — preço médio nacional. */
  gasolinePerLiter: 6.47,
  /** Etanol hidratado (R$/litro) — preço médio nacional. */
  ethanolPerLiter: 4.32,
  /** Diesel S10 (R$/litro) — preço médio nacional. */
  dieselS10PerLiter: 7.25,
  source: 'ANP — preços médios nacionais',
  reference: 'semana 22–28/11/2026',
} as const;

export const ANEEL_FLAG_REFERENCE = {
  /** Acréscimo por kWh de cada bandeira tarifária (R$/kWh) — ANEEL, 2026. */
  greenPerKwh: 0,
  yellowPerKwh: 0.01885,
  red1PerKwh: 0.04463,
  red2PerKwh: 0.07877,
  /** Bandeira de escassez hídrica (R$ 9,49/100 kWh em 2026). */
  scarcityPerKwh: 0.0949,
  source: 'ANEEL — bandeiras tarifárias',
  reference: '2026',
} as const;

export const IOF_REFERENCE = {
  /**
   * Alíquota única de IOF de câmbio para praticamente todas as
   * operações de pessoa física: espécie, cartão crédito/débito,
   * pré-pago, conta global e remessa sem fim de aplicação.
   */
  standardPct: 3.5,
  /** Remessa ao exterior com natureza de investimento. */
  investmentRemittancePct: 1.1,
  /** Entrada de recursos no Brasil / recebimento do exterior. */
  inboundResourcesPct: 0.38,
  /** Cartão internacional + spread médio de 2% (3,5% IOF + 2% spread). */
  cardWithSpread2Pct: 5.5,
  source: 'Decretos nº 12.466/2025 e nº 12.499/2025',
  reference: 'vigente desde jul/2025 (STF, 16/07/2025)',
} as const;

/** IOF (R$) sobre uma base em reais, arredondado para centavos. */
export function iofAmount(baseBrl: number, ratePct: number): number {
  return Math.round(baseBrl * (ratePct / 100) * 100) / 100;
}

/** Rótulo curto "ref.: <fonte>, <mês/ano>" para exibir junto aos defaults. */
export function referenceLabel(source: string, reference: string): string {
  return `ref.: ${source}, ${reference}`;
}
