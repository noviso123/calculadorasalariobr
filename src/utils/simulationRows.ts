import type { SimulationShareData } from '../context/SimulationShareContext';
import { formatCurrency } from './formatters';

/**
 * Fase 1 (H1/A4): canônico não-finito (`NaN`/`Infinity` vindo do estado
 * cru da view) não entra nas linhas genéricas — antes era formatado
 * como "R$ NaN" e vazava para o PDF genérico e o WhatsApp genérico. O
 * guard `safeNum` da Fase 2 de PDF só cobre os geradores dedicados.
 */
const safeNum = (v: number | undefined): number | undefined =>
  v !== undefined && Number.isFinite(v) ? v : undefined;

/**
 * Rótulos dos canônicos nas linhas genéricas. O PDF usa os padrões
 * "Salário Bruto"/"Salário Líquido"; o WhatsApp genérico passa os
 * rótulos da simulação (`grossLabel`/`netLabel`, ou "Bruto"/"Líquido").
 */
export interface GenericRowsLabels {
  grossLabel?: string;
  netLabel?: string;
}

/** Compara rótulos ignorando caixa, espaços nas pontas e acentos. */
export function normalizeShareLabel(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Monta as linhas do PDF genérico / WhatsApp genérico a partir da
 * simulação registrada — os MESMOS campos canônicos (bruto / INSS /
 * IRRF / líquido), seguidos das rows da view.
 *
 * Uma row da view é omitida só quando ela duplica um canônico:
 * - o rótulo pertence à família canônica (bruto/INSS/IRRF/líquido) E
 *   o valor é idêntico ao canônico formatado; ou
 * - o rótulo é o mesmo do canônico usado (ignorando caixa/acentos) E
 *   o valor é idêntico — ex.: a row "Valor do aviso" e o canônico
 *   "Valor do Aviso" do aviso prévio, ou "Salário bruto mensal" e o
 *   canônico "Salário Bruto Mensal".
 *
 * O teste duplo importa: 'Líquido antes da pensão' (valor diferente do
 * líquido final), 'Líquido PJ' (lado PJ do comparador) e 'INSS
 * Patronal' (sem canônico de INSS) são mantidos; 'Bruto anual',
 * 'Líquido novo' ou 'Contribuição mensal (INSS)' (mesmo valor do
 * canônico) saem para não duplicar a linha. É essa função que conserta
 * de uma vez os PDFs de 1 linha (tabelas, salário mínimo, faixas) e o
 * WhatsApp genérico das views que registram canônicos.
 */
export function buildGenericPdfRows(
  simulation: SimulationShareData | null,
  labels: GenericRowsLabels = {},
): [string, string][] {
  if (!simulation) return [];
  const rows: [string, string][] = [];
  const canonicalValues = new Set<string>();
  const canonicalByLabel = new Map<string, string>();
  const grossLabel = labels.grossLabel ?? 'Salário Bruto';
  const netLabel = labels.netLabel ?? 'Salário Líquido';
  const gross = safeNum(simulation.gross);
  if (gross !== undefined) {
    const value = formatCurrency(gross);
    canonicalValues.add(value);
    canonicalByLabel.set(normalizeShareLabel(grossLabel), value);
    rows.push([grossLabel, value]);
  }
  const inss = safeNum(simulation.inss);
  if (inss !== undefined) {
    const value = formatCurrency(inss);
    canonicalValues.add(value);
    canonicalByLabel.set(normalizeShareLabel('INSS'), value);
    rows.push(['INSS', value]);
  }
  const irrf = safeNum(simulation.irrf);
  if (irrf !== undefined) {
    const value = formatCurrency(irrf);
    canonicalValues.add(value);
    canonicalByLabel.set(normalizeShareLabel('IRRF'), value);
    rows.push(['IRRF', value]);
  }
  const net = safeNum(simulation.net);
  if (net !== undefined) {
    const value = formatCurrency(net);
    canonicalValues.add(value);
    canonicalByLabel.set(normalizeShareLabel(netLabel), value);
    rows.push([netLabel, value]);
  }
  const coveredByCanonical = /bruto|inss|irrf|l[ií]quido/i;
  for (const [label, value] of simulation.rows) {
    if (coveredByCanonical.test(label) && canonicalValues.has(value)) continue;
    if (canonicalByLabel.get(normalizeShareLabel(label)) === value) continue;
    rows.push([label, value]);
  }
  return rows;
}
