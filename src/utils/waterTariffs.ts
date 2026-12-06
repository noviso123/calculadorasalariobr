// Tarifas de água 2026 — presets oficiais (Fase 5, H5).
//
// A estrutura antiga impunha a mesma forma a todos os presets (mínimo
// de 0–10 m³ + faixas 11–20/21–30/31–50/>50), o que não existe na
// Copasa nem na Sanepar. Cada preset agora traz sua própria taxa fixa
// e suas próprias faixas arbitrárias; `computeWaterBill` soma a taxa
// fixa + o volume de cada faixa, e o esgoto é um percentual sobre o
// custo da água (escolhido na tela; cada preset sugere o seu).
//
// Fontes conferidas em 06/12/2026:
// - Sabesp: Comunicado 01/26, Deliberação Arsesp nº 1.749/2025,
//   Tabela 1 (GT-O — capital e Grande SP), vigente desde 01/01/2026.
//   Água e esgoto têm os mesmos valores (esgoto = 100% da água).
// - Copasa: Resolução Arsae-MG nº 217/2025 (Guia do Cliente Copasa
//   2026), vigência 22/01/2026–21/01/2027. Esgoto dinâmico = 74% da
//   água (a tarifa de esgoto é cobrada à parte, por faixa).
// - Sanepar: Resolução Agepar nº 23/2026, vigente desde 17/05/2026.
//   Mínimo de 5 m³ (R$ 55,09); esgoto de 85% (Curitiba) ou 80%
//   (demais localidades) sobre a água.

export interface WaterBandDef {
  /** Nome exibido na tabela progressiva, ex.: "Faixa 2 (11 a 20 m³)". */
  name: string;
  /** Início da faixa (exclusivo: o volume acima de `from`). */
  from: number;
  /** Fim da faixa (inclusivo); `Infinity` para a última faixa. */
  to: number;
  /** Tarifa por m³ dentro da faixa (R$/m³). */
  rate: number;
}

export interface TariffConfig {
  label: string;
  /** Fonte + vigência, exibidas na tela junto ao seletor. */
  source: string;
  /** Taxa fixa mensal (R$/mês), cobrada mesmo com consumo zero. */
  fixedFee: number;
  /** Nome da linha da taxa fixa na tabela progressiva. */
  fixedName: string;
  /** Volume (m³) coberto pela taxa fixa; 0 quando a fixa não cobre volume. */
  fixedCoversM3: number;
  /** Faixas variáveis (progressivas) da tarifa de água. */
  bands: WaterBandDef[];
  /** Percentual de esgoto sugerido para este preset (% sobre a água). */
  defaultSewagePercent: number;
}

export type TariffPresetKey = 'sabesp_normal' | 'sabesp_social' | 'copasa_mg' | 'sanepar_pr';

export const TARIFF_PRESETS: Record<TariffPresetKey, TariffConfig> = {
  sabesp_normal: {
    label: 'Sabesp (SP — Residencial Normal)',
    source:
      'Fonte: Comunicado Sabesp 01/26 / Deliberação Arsesp nº 1.749/2025, Tabela 1 (GT-O — capital e Grande SP), vigente desde 01/01/2026. Água e esgoto com os mesmos valores.',
    fixedFee: 40.42,
    fixedName: 'Tarifa fixa (0 a 10 m³)',
    fixedCoversM3: 10,
    bands: [
      { name: 'Faixa 2 (11 a 20 m³)', from: 10, to: 20, rate: 6.4 },
      { name: 'Faixa 3 (21 a 50 m³)', from: 20, to: 50, rate: 15.95 },
      { name: 'Faixa 4 (acima de 50 m³)', from: 50, to: Infinity, rate: 17.57 },
    ],
    defaultSewagePercent: 100,
  },
  sabesp_social: {
    label: 'Sabesp (SP — Tarifa Social)',
    source:
      'Fonte: Comunicado Sabesp 01/26 / Deliberação Arsesp nº 1.749/2025, Tabela 1 (GT-O — capital e Grande SP), vigente desde 01/01/2026. Água e esgoto com os mesmos valores.',
    fixedFee: 11.46,
    fixedName: 'Tarifa fixa (0 a 10 m³)',
    fixedCoversM3: 10,
    bands: [
      { name: 'Faixa 2 (11 a 20 m³)', from: 10, to: 20, rate: 2.18 },
      { name: 'Faixa 3 (21 a 30 m³)', from: 20, to: 30, rate: 7.79 },
      { name: 'Faixa 4 (31 a 50 m³)', from: 30, to: 50, rate: 11.1 },
      { name: 'Faixa 5 (acima de 50 m³)', from: 50, to: Infinity, rate: 12.26 },
    ],
    defaultSewagePercent: 100,
  },
  copasa_mg: {
    label: 'Copasa (MG — Residencial)',
    source:
      'Fonte: Resolução Arsae-MG nº 217/2025 (Guia do Cliente Copasa 2026), vigência 22/01/2026–21/01/2027. Esgoto dinâmico = 74% da água, cobrado à parte.',
    fixedFee: 25.77,
    fixedName: 'Tarifa fixa mensal',
    fixedCoversM3: 0,
    bands: [
      { name: 'Faixa 1 (0 a 5 m³)', from: 0, to: 5, rate: 2.69 },
      { name: 'Faixa 2 (5 a 10 m³)', from: 5, to: 10, rate: 5.334 },
      { name: 'Faixa 3 (10 a 15 m³)', from: 10, to: 15, rate: 8.056 },
      { name: 'Faixa 4 (15 a 20 m³)', from: 15, to: 20, rate: 10.83 },
      { name: 'Faixa 5 (20 a 40 m³)', from: 20, to: 40, rate: 13.658 },
      { name: 'Faixa 6 (acima de 40 m³)', from: 40, to: Infinity, rate: 16.538 },
    ],
    defaultSewagePercent: 74,
  },
  sanepar_pr: {
    label: 'Sanepar (PR — Residencial)',
    source:
      'Fonte: Resolução Agepar nº 23/2026, vigente desde 17/05/2026. Esgoto: 85% da água em Curitiba e 80% nas demais localidades.',
    fixedFee: 55.09,
    fixedName: 'Tarifa mínima (até 5 m³)',
    fixedCoversM3: 5,
    bands: [
      { name: 'Faixa 2 (6 a 10 m³)', from: 5, to: 10, rate: 1.7 },
      { name: 'Faixa 3 (11 a 15 m³)', from: 10, to: 15, rate: 9.49 },
      { name: 'Faixa 4 (16 a 20 m³)', from: 15, to: 20, rate: 9.54 },
      { name: 'Faixa 5 (21 a 30 m³)', from: 20, to: 30, rate: 9.62 },
      { name: 'Faixa 6 (acima de 30 m³)', from: 30, to: Infinity, rate: 16.28 },
    ],
    defaultSewagePercent: 80,
  },
};

/** Tarifa personalizada: taxa fixa cobrindo 10 m³ + uma única tarifa de excedente. */
export function customTariff(minFixed: number, excessRate: number): TariffConfig {
  return {
    label: 'Tarifa Personalizada',
    source: 'Tarifa informada por você — confira os valores na sua fatura.',
    fixedFee: minFixed,
    fixedName: 'Tarifa fixa (0 a 10 m³)',
    fixedCoversM3: 10,
    bands: [{ name: 'Excedente (acima de 10 m³)', from: 10, to: Infinity, rate: excessRate }],
    defaultSewagePercent: 100,
  };
}

export interface WaterBandResult {
  name: string;
  m3InBand: number;
  unitRate: number;
  subtotal: number;
}

export function computeWaterBill(m3: number, tariff: TariffConfig, sewagePercent: number) {
  const safeM3 = Math.max(0, m3);
  const bands: WaterBandResult[] = [
    {
      name: tariff.fixedName,
      m3InBand: Math.min(safeM3, tariff.fixedCoversM3),
      unitRate: tariff.fixedFee,
      subtotal: tariff.fixedFee,
    },
    ...tariff.bands.map((band) => {
      const qty = Math.max(0, Math.min(safeM3, band.to) - band.from);
      return { name: band.name, m3InBand: qty, unitRate: band.rate, subtotal: qty * band.rate };
    }),
  ];

  const waterCost = bands.reduce((sum, b) => sum + b.subtotal, 0);
  const sewageCost = waterCost * (sewagePercent / 100);
  const totalBill = waterCost + sewageCost;

  return { bands, waterCost, sewageCost, totalBill };
}
