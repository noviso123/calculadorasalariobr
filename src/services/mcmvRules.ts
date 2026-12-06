// Regras do Minha Casa, Minha Vida — Portaria MCID nº 333/2026
// (DOU 01/04/2026, vigência 22/04/2026; Conselho Curador do FGTS
// 24/03/2026). Funções puras, testáveis, usadas por
// McmvSimulatorView. Valores conferidos em 06/12/2026 (ver
// ~/workspace/calc-full-audit/VERIFICACAO-VALORES-FASE2.md).
//
// ATENÇÃO — subsídio: a curva exata do subsídio (que considera
// renda, cidade e tamanho do imóvel, além do orçamento do FGTS no
// ano) NÃO foi confirmada em fonte primária. `estimateMcmvSubsidy`
// implementa a aproximação LINEAR instruída na auditoria —
// R$ 50.000 para renda ≤ R$ 1.750 descendo até R$ 1.900 com renda
// de R$ 3.700, zero acima de R$ 4.000, piso de R$ 1.500 — e o
// valor é exibido na tela como ESTIMATIVA, com aviso de que o
// valor exato depende de análise da Caixa. A aproximação
// superestima o subsídio nas rendas mais altas (ex.: renda
// R$ 3.500 → aproximação R$ 6.833, contra ~R$ 2.527 da tabela
// oficial citada na auditoria para imóvel novo em São José dos
// Campos); isso é uma limitação conhecida, não um valor oficial.

export type McmvRegion = 'norte_nordeste' | 'sul_sudeste_co';
export type McmvCityTier = 'capital_rm' | 'media' | 'pequena';
export type McmvPropertyCondition = 'novo' | 'usado';
export type McmvAmortizationSystem = 'price' | 'sac';

export const MCMV_SOURCE = 'Portaria MCID nº 333/2026 (DOU 01/04/2026)';
export const MCMV_SUBSIDY_NOTE =
  'Subsídio estimado — valor aproximado. O valor exato depende de análise da Caixa e do orçamento do FGTS no ano; imóvel usado recebe 50% do subsídio.';

export type McmvFaixaId = 1 | 2 | 3 | 4 | 0;

export interface McmvFaixa {
  id: McmvFaixaId;
  label: string;
  /** Teto do valor do imóvel (R$) para a faixa e o porte do município. */
  maxPropertyCap: number;
}

const FAIXA_LABELS: Record<Exclude<McmvFaixaId, 0>, string> = {
  1: 'Faixa 1 (Até R$ 3.200)',
  2: 'Faixa 2 (R$ 3.200,01 a R$ 5.000)',
  3: 'Faixa 3 (R$ 5.000,01 a R$ 9.600)',
  4: 'Faixa 4 — Classe Média (R$ 9.600,01 a R$ 13.000)',
};

/**
 * Tetos do imóvel (R$) nas Faixas 1 e 2, por porte do município.
 * A tabela da Caixa varia por município (R$ 210 mil a R$ 275 mil);
 * os valores abaixo são o piso conservador de cada porte, conforme
 * a tabela vigente: capital/RM até R$ 275 mil; cidade média
 * R$ 230 mil; cidade pequena R$ 210 mil.
 */
export const MCMV_PROPERTY_CAP_BY_CITY_TIER: Record<McmvCityTier, number> = {
  capital_rm: 275000,
  media: 230000,
  pequena: 210000,
};

/** Fator de subsídio por porte do município (aproximação do site). */
export const MCMV_CITY_FACTOR: Record<McmvCityTier, number> = {
  capital_rm: 1.0,
  media: 0.85,
  pequena: 0.7,
};

export function getMcmvFaixa(
  familyIncome: number,
  cityTier: McmvCityTier,
): McmvFaixa {
  if (familyIncome <= 3200) {
    return { id: 1, label: FAIXA_LABELS[1], maxPropertyCap: MCMV_PROPERTY_CAP_BY_CITY_TIER[cityTier] };
  }
  if (familyIncome <= 5000) {
    return { id: 2, label: FAIXA_LABELS[2], maxPropertyCap: MCMV_PROPERTY_CAP_BY_CITY_TIER[cityTier] };
  }
  if (familyIncome <= 9600) {
    return { id: 3, label: FAIXA_LABELS[3], maxPropertyCap: 400000 };
  }
  if (familyIncome <= 13000) {
    return { id: 4, label: FAIXA_LABELS[4], maxPropertyCap: 600000 };
  }
  return { id: 0, label: 'Fora do MCMV (Acima de R$ 13.000 — SBPE)', maxPropertyCap: 1500000 };
}

interface RateStep {
  /** Limite superior da sub-faixa de renda (R$). */
  upTo: number;
  /** Taxa nominal a.a. (%) para cotista do FGTS — [Norte/Nordeste, Sul/Sudeste/C-O]. */
  cotista: [number, number];
  /** Taxa nominal a.a. (%) para não cotista — [Norte/Nordeste, Sul/Sudeste/C-O]. */
  naoCotista: [number, number];
}

// Tabela oficial de taxas nominais a.a. (MCID, atualizada 28/10/2026),
// por sub-faixa de renda, região e cotista do FGTS. A diferença
// cotista/não cotista é sempre 0,50 p.p.; nas sub-faixas acima de
// R$ 3.500 a taxa não varia por região.
const MCMV_RATE_TABLE: RateStep[] = [
  { upTo: 2160, cotista: [4.0, 4.25], naoCotista: [4.5, 4.75] },
  { upTo: 2850, cotista: [4.25, 4.5], naoCotista: [4.75, 5.0] },
  { upTo: 3200, cotista: [4.5, 4.75], naoCotista: [5.0, 5.25] },
  { upTo: 3500, cotista: [4.75, 5.0], naoCotista: [5.25, 5.5] },
  { upTo: 4000, cotista: [5.5, 5.5], naoCotista: [6.0, 6.0] },
  { upTo: 5000, cotista: [6.5, 6.5], naoCotista: [7.0, 7.0] },
  { upTo: 9600, cotista: [7.66, 7.66], naoCotista: [8.16, 8.16] },
  { upTo: 13000, cotista: [10.0, 10.0], naoCotista: [10.0, 10.0] },
];

/** Taxa nominal a.a. (%) do MCMV pela tabela oficial por sub-faixa. */
export function getMcmvAnnualRate(
  familyIncome: number,
  region: McmvRegion,
  isFgtsCotista: boolean,
): number {
  const regionIdx = region === 'norte_nordeste' ? 0 : 1;
  const step =
    MCMV_RATE_TABLE.find((s) => familyIncome <= s.upTo) ??
    MCMV_RATE_TABLE[MCMV_RATE_TABLE.length - 1];
  const pair = isFgtsCotista ? step.cotista : step.naoCotista;
  return pair[regionIdx];
}

// --- Subsídio (ESTIMATIVA — ver o aviso no topo do arquivo) ---

export const MCMV_SUBSIDY_MAX_BASE = 50000; // renda ≤ R$ 1.750
export const MCMV_SUBSIDY_AT_3700 = 1900;
export const MCMV_SUBSIDY_INCOME_CAP = 4000; // só até R$ 4.000
export const MCMV_SUBSIDY_FLOOR = 1500; // abaixo disso não é concedido
export const MCMV_SUBSIDY_CAP = 55000;
export const MCMV_SUBSIDY_CAP_NORTH = 65000;

/** Curva-base linear do subsídio, antes dos fatores (R$). */
export function mcmvSubsidyBaseCurve(familyIncome: number): number {
  if (familyIncome <= 1750) return MCMV_SUBSIDY_MAX_BASE;
  if (familyIncome <= 3700) {
    return (
      MCMV_SUBSIDY_MAX_BASE -
      ((familyIncome - 1750) * (MCMV_SUBSIDY_MAX_BASE - MCMV_SUBSIDY_AT_3700)) / (3700 - 1750)
    );
  }
  if (familyIncome <= MCMV_SUBSIDY_INCOME_CAP) {
    return (
      MCMV_SUBSIDY_AT_3700 *
      ((MCMV_SUBSIDY_INCOME_CAP - familyIncome) / (MCMV_SUBSIDY_INCOME_CAP - 3700))
    );
  }
  return 0;
}

export interface McmvSubsidyInput {
  familyIncome: number;
  region: McmvRegion;
  cityTier: McmvCityTier;
  propertyCondition: McmvPropertyCondition;
  /** Dependente(s) ou mais de 1 comprador; sem eles o fator social é 0,7. */
  hasDependentsOrCoBuyer: boolean;
}

/**
 * Subsídio ESTIMADO (R$): curva-base × fator da cidade × fator
 * social (0,7 para comprador individual sem dependentes) × 50%
 * para imóvel usado, com piso de R$ 1.500 e teto de R$ 55.000
 * (R$ 65.000 na Região Norte). Só para renda até R$ 4.000
 * (Faixas 1 e início da 2); Faixas 3 e 4 não têm subsídio direto.
 */
export function estimateMcmvSubsidy(input: McmvSubsidyInput): number {
  if (input.familyIncome > MCMV_SUBSIDY_INCOME_CAP) return 0;
  const raw = mcmvSubsidyBaseCurve(input.familyIncome);
  if (raw < MCMV_SUBSIDY_FLOOR) return 0;
  const socialFactor = input.hasDependentsOrCoBuyer ? 1.0 : 0.7;
  const usedFactor = input.propertyCondition === 'usado' ? 0.5 : 1.0;
  const cap = input.region === 'norte_nordeste' ? MCMV_SUBSIDY_CAP_NORTH : MCMV_SUBSIDY_CAP;
  return Math.min(
    cap,
    Math.round(raw * MCMV_CITY_FACTOR[input.cityTier] * socialFactor * usedFactor),
  );
}

// --- Limite de comprometimento de renda (M5 / Lei 8.692/1993) ---

/**
 * Os ENCARGOS TOTAIS (parcela + seguros) são limitados a 30% da
 * renda bruta (Lei 8.692/1993). Como o site não modela os seguros,
 * a parcela sozinha é checada contra 25% da renda (critério usado
 * nos exemplos do MCID) — o que deixa margem para os seguros
 * dentro dos 30%.
 */
export const MCMV_INSTALLMENT_INCOME_CAP = 0.25;
export const MCMV_TOTAL_CHARGES_INCOME_CAP = 0.3;

/**
 * Maior valor financiado (R$) cuja 1ª parcela não passa do teto
 * de comprometimento, dado o sistema de amortização. Inverso da
 * fórmula da parcela: Price P = F·i(1+i)^n/((1+i)^n−1);
 * SAC 1ª parcela = F·(1/n + i).
 */
export function maxFinancedByInstallmentCap(
  installmentCap: number,
  monthlyRate: number,
  months: number,
  system: McmvAmortizationSystem,
): number {
  if (installmentCap <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return installmentCap * months;
  if (system === 'sac') return installmentCap / (1 / months + monthlyRate);
  const factor = Math.pow(1 + monthlyRate, months);
  return (installmentCap * (factor - 1)) / (monthlyRate * factor);
}
