import { ACTIVE_YEAR } from '../config/taxConstants';
import { formatCurrency } from './formatters';
import { SHARE_DISCLAIMER } from './shareMessage';
import { formatIsoDatePtBr, type ShareRow, type ShareTexts } from './shareSummaries';

/**
 * Montagem pura dos textos de compartilhamento ("Copiar Resumo" /
 * "Compartilhar no WhatsApp") das views restantes — Fase 4, Worker 3
 * (comparadores, criadores, ferramentas e institucionais com share).
 *
 * Cada builder recebe só os valores que a tela já mostra e devolve o
 * texto do `ShareResultActions` (um segmento por linha — `'\n'`, como na
 * Fase 2/H11) ou as rows do `registerSimulation`. Regras:
 * - Ano-base (`ACTIVE_YEAR`) no resumo, para o texto se sustentar fora
 *   da página (M3); o caminho das rows ganha a linha "Ano-base:" no
 *   builder genérico (`whatsappShare.ts`), não aqui.
 * - `→` em vez de `->`; decimais em pt-BR (vírgula) nos valores
 *   exibidos; nenhum valor inventado — índice/período do IPCA, por
 *   exemplo, não existem na tela, então o resumo diz explicitamente que
 *   o índice acumulado foi *informado* pelo usuário.
 * - Avisos da tela entram no resumo quando a tela os exibe (M6):
 *   ponto de equilíbrio do motorista, teto do MEI, intervalo mínimo
 *   da CLT, vazamento de água.
 */

function ptBrDecimal(value: number, fractionDigits: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/** Regime do líquido do criador: MEI (elegível) ou Simples PJ (M5). */
export function creatorRegimeLabel(meiEligible: boolean): string {
  return meiEligible ? 'MEI' : 'Simples PJ';
}

/**
 * Ganhos de criador (M5): o "Líquido" não dizia se era MEI ou PJ — o
 * valor muda conforme a elegibilidade e o destinatário não sabia qual
 * regime foi aplicado.
 */
export function buildCreatorSummaryText(input: {
  platformLabel: string;
  monthlyViews: number;
  totalGrossBrl: number;
  meiEligible: boolean;
  netMei: number;
  netPj: number;
  annualNetBest: number;
}): string {
  const regime = creatorRegimeLabel(input.meiEligible);
  const net = input.meiEligible ? input.netMei : input.netPj;
  return [
    `Criador ${input.platformLabel} ${ACTIVE_YEAR}: ${input.monthlyViews.toLocaleString('pt-BR')} views`,
    `Bruto Total: ${formatCurrency(input.totalGrossBrl)}/mês`,
    `Líquido (${regime}): ${formatCurrency(net)}/mês (${formatCurrency(input.annualNetBest)}/ano).`,
  ].join('\n');
}

/**
 * Salário no exterior (M6): a nota sobre o teto do MEI que a tela exibe
 * ("dentro do teto" / "ultrapassa R$ 81.000/ano") não ia para o resumo.
 */
export function buildRemoteSummaryText(input: {
  currencySymbol: string;
  foreignAmount: number;
  netReceivedBrl: number;
  netPj: number;
  annualBrl: number;
  netPf: number;
  meiEligible: boolean;
}): string {
  return [
    `Home Office Exterior ${ACTIVE_YEAR}: ${input.currencySymbol} ${input.foreignAmount.toLocaleString('pt-BR')} (${formatCurrency(input.netReceivedBrl)} pós-câmbio)`,
    `Líquido PJ: ${formatCurrency(input.netPj)}/mês (${formatCurrency(input.annualBrl)}/ano) vs PF: ${formatCurrency(input.netPf)}/mês.`,
    input.meiEligible
      ? 'Nota: faturamento anual dentro do teto do MEI (R$ 81.000/ano); verifique se sua atividade é permitida no MEI.'
      : 'Nota: faturamento anual acima de R$ 81.000/ano — não pode ser MEI; o regime mais vantajoso costuma ser ME (Simples Nacional).',
  ].join('\n');
}

/**
 * Comparador CLT vs PJ (M5 + M6): o "PJ = …" não dizia "líquido", e o
 * CLT ("bruto = líquido") era ambíguo. Os avisos da tela — faturamento
 * acima do teto do MEI e a simplificação do Lucro Presumido (alíquota
 * efetiva fixa de 14,33%) — também entram, só quando a tela os exibe.
 */
export function buildCompareSummaryText(input: {
  grossClt: number;
  netClt: number;
  netPj: number;
  meiLimitExceeded?: boolean;
  lucroPresumido?: boolean;
}): string {
  const segments = [
    `Comparador CLT vs PJ ${ACTIVE_YEAR}: CLT bruto ${formatCurrency(input.grossClt)} → líquido ${formatCurrency(input.netClt)}/mês`,
    `PJ líquido: ${formatCurrency(input.netPj)}/mês`,
  ];
  if (input.meiLimitExceeded) {
    segments.push(
      'Atenção: faturamento acima do teto anual do MEI (R$ 81.000,00/ano) — considere o Simples Nacional.',
    );
  }
  if (input.lucroPresumido) {
    segments.push(
      'Aviso: Lucro Presumido usa alíquota efetiva fixa de 14,33% (simplificação); confirme com seu contador.',
    );
  }
  return segments.join('\n');
}

/** Comparador de empregos: `->` → `→` e ano-base (M3 + baixo).
 * F3-B12: dinheiro na mão separado da remuneração total (com FGTS). */
export function buildJobOfferSummaryText(input: {
  netCurrent: number;
  netNew: number;
  benefitsCurrent: number;
  benefitsNew: number;
  diffMonthlyTotal: number;
  diffMonthlyCash?: number;
}): string {
  const lines = [
    `Comparador de Empregos ${ACTIVE_YEAR}: Salário Líquido Atual ${formatCurrency(input.netCurrent)} vs Novo Líquido ${formatCurrency(input.netNew)}`,
    `Benefícios: ${formatCurrency(input.benefitsCurrent)} → ${formatCurrency(input.benefitsNew)}`,
  ];
  if (typeof input.diffMonthlyCash === 'number') {
    lines.push(`Diferença em dinheiro na mão: ${formatCurrency(input.diffMonthlyCash)}/mês`);
  }
  lines.push(`Diferença na remuneração total (com FGTS): ${formatCurrency(input.diffMonthlyTotal)}/mês`);
  return lines.join('\n');
}

/**
 * Custo de funcionário CLT (M3 + M5): o resumo não dizia que o custo
 * mensal total já inclui as provisões de 13º e férias — inclui
 * (`calculateEmployerCostDetailed`: `totalMonthlyCost` soma
 * `provision13th` + `provisionVacationThird` + encargos sobre elas).
 */
export function buildEmployerCostSummaryText(input: {
  grossSalary: number;
  chargesAndProvisions: number;
  benefitsTotal: number;
  totalMonthlyCost: number;
}): string {
  return [
    `Custo de Funcionário CLT ${ACTIVE_YEAR}: Salário Base ${formatCurrency(input.grossSalary)}`,
    `Encargos + Provisões: ${formatCurrency(input.chargesAndProvisions)}`,
    `Benefícios: ${formatCurrency(input.benefitsTotal)}`,
    `Custo Mensal Total (com provisões de 13º e férias): ${formatCurrency(input.totalMonthlyCost)}`,
  ].join('\n');
}

/**
 * Preço de venda (M3 + M5): sem ano-base, e o "(25%)" após o lucro
 * era a margem *desejada* informada, não a margem obtida — o rótulo
 * agora diz isso (na row também).
 */
export function buildSellingPriceSummaryText(input: {
  cost: number;
  sellingPrice: number;
  profitValue: number;
  desiredMarginPercent: number;
}): string {
  return [
    `Precificação ${ACTIVE_YEAR}: Custo ${formatCurrency(input.cost)}`,
    `Preço de Venda Ideal: ${formatCurrency(input.sellingPrice)}`,
    `Lucro Líquido (margem desejada ${input.desiredMarginPercent}%): ${formatCurrency(input.profitValue)}`,
  ].join('\n');
}

/** CDB vs LCI (M3): o resumo não trazia o ano-base. */
export function buildFixedIncomeSummaryText(input: {
  amount: number;
  months: number;
  cdbPctCdi: number;
  cdbNetFinal: number;
  lciPctCdi: number;
  lciNetFinal: number;
}): string {
  return [
    `CDB vs LCI ${ACTIVE_YEAR} (${formatCurrency(input.amount)} em ${input.months} meses): CDB ${input.cdbPctCdi}% CDI = ${formatCurrency(input.cdbNetFinal)}`,
    `LCI ${input.lciPctCdi}% CDI = ${formatCurrency(input.lciNetFinal)}`,
  ].join('\n');
}

/**
 * Link avulso do WhatsApp do motorista de app (M6 + baixo): o texto
 * montado à mão não tinha aviso legal nem ano-base, e o ponto de
 * equilíbrio que a tela mostra (quando o lucro do dia é ≤ 0) não ia
 * para a mensagem. O aviso legal é o mesmo dos demais canais
 * (`SHARE_DISCLAIMER`).
 */
export function buildAppDriverWhatsappText(input: {
  vehicleMode: 'rented' | 'owned';
  netProfit: number;
  monthlyProjected: number;
  breakEvenDaily: number;
  pageUrl: string;
}): string {
  const vehicleLabel = input.vehicleMode === 'rented' ? 'Carro Alugado' : 'Carro Próprio';
  const lines = [
    `Meu lucro real como motorista de app ${ACTIVE_YEAR} (${vehicleLabel}): ${formatCurrency(input.netProfit)}/dia (${formatCurrency(input.monthlyProjected)}/mês).`,
  ];
  if (input.netProfit <= 0) {
    lines.push(
      `Atenção: o faturamento diário não cobre os custos totais (ponto de equilíbrio em ${formatCurrency(input.breakEvenDaily)}/dia).`,
    );
  }
  lines.push(`Simule em ${input.pageUrl}`, SHARE_DISCLAIMER);
  return lines.join('\n');
}

/**
 * Link avulso do WhatsApp da portabilidade de consignado (baixo + M6):
 * sem aviso legal e sem ano-base. Inclui a base legal que a própria
 * tela cita (direito garantido pelo Banco Central, Res. CMN 4.292/2013).
 */
export function buildConsignedWhatsappText(input: {
  modalityLabel: string;
  currentInstallment: number;
  newInstallment: number;
  totalSavings: number;
  pageUrl: string;
}): string {
  return [
    `Portabilidade de Consignado ${ACTIVE_YEAR} (${input.modalityLabel}): Parcela cai de ${formatCurrency(input.currentInstallment)} para ${formatCurrency(input.newInstallment)} (economia total de ${formatCurrency(input.totalSavings)}). Direito garantido pelo Banco Central (Res. CMN 4.292/2013). Simule em ${input.pageUrl}`,
    SHARE_DISCLAIMER,
  ].join('\n');
}

export interface CreditCardShareItem {
  name: string;
  reward: string;
}

/**
 * Cartões de crédito (M3 + baixo): o resumo não citava nenhum cartão e
 * terminava com CTA de marketing ("Compare perfis sem anuidade,
 * cashback e milhas!"). Agora lista os perfis filtrados que a tela
 * mostra (nome + benefício) e o CTA sai; `->` vira `→`.
 */
export function buildCreditCardsSummaryText(input: {
  dueDay: number;
  bestBuyDay: number;
  cards: CreditCardShareItem[];
}): string {
  const lines = [
    `Cartões ${ACTIVE_YEAR}: Vencimento dia ${input.dueDay} → melhor dia de compra: dia ${input.bestBuyDay}`,
    ...input.cards.map((card) => `${card.name}: ${card.reward}`),
  ];
  return lines.join('\n');
}

export interface HolidayShareItem {
  dateLabel: string;
  weekday: string;
  name: string;
  category: string;
}

/**
 * Feriados (M3): o genérico só registrava escopo + contagem ("12
 * feriados") — nenhum nome/data ia para o WhatsApp, embora a lista seja
 * o conteúdo da página. Cada feriado filtrado vira uma row
 * (`DD/MM/AAAA (dia da semana): nome`). Os nacionais vão primeiro (são
 * os principais e cabem no teto de 15 linhas do genérico); os demais
 * seguem em ordem de data, e o corte é indicado ("+ N linhas no site").
 */
export function buildHolidayShareRows(
  holidays: HolidayShareItem[],
  scopeLabel: string,
): ShareRow[] {
  const toRow = (h: HolidayShareItem): ShareRow => [`${h.dateLabel} (${h.weekday})`, h.name];
  const nationals = holidays.filter((h) => h.category === 'national');
  const others = holidays.filter((h) => h.category !== 'national');
  return [
    ['Escopo', scopeLabel],
    ['Feriados listados', `${holidays.length}`],
    ...nationals.map(toRow),
    ...others.map(toRow),
  ];
}

/**
 * Correção IPCA/IGP-M (M3 + baixo): o resumo não dizia qual índice nem
 * o período — e a tela não tem seletor de índice nem campo de período:
 * só o "% acumulado" digitado à mão. Sem inventar dados, o resumo diz
 * que o índice acumulado foi *informado* pelo usuário (e não um IPCA
 * oficial), traz o ano-base e `->` vira `→`. O período não pode ser
 * incluído sem inventar — a tela não o tem (ver relatório).
 */
export function buildIpcaSummaryText(input: {
  amount: number;
  accumulatedIndex: number;
  corrected: number;
  adjustment: number;
}): string {
  return [
    `Correção IPCA/IGP-M ${ACTIVE_YEAR}: ${formatCurrency(input.amount)} → ${formatCurrency(input.corrected)}`,
    `Índice acumulado informado: ${ptBrDecimal(input.accumulatedIndex, 1)}%`,
    `Reajuste: +${formatCurrency(input.adjustment)}`,
  ].join('\n');
}

export interface WaterBandShare {
  m3InBand: number;
  unitRate: number;
  subtotal: number;
}

/**
 * Valor de uma faixa da tarifa progressiva da conta de água (baixo/B3):
 * as rows montavam `R$ 45.90` com `toFixed(2)` (ponto) em vez de
 * `formatCurrency` (vírgula, padrão pt-BR do resto do site). O volume
 * também vai em pt-BR (`10,0 m³`).
 */
export function buildWaterBandValue(band: WaterBandShare, isFirst: boolean): string {
  const volume = ptBrDecimal(band.m3InBand, 1);
  return isFirst
    ? `${volume} m³ · fixa ${formatCurrency(band.unitRate)} = ${formatCurrency(band.subtotal)}`
    : `${volume} m³ · ${formatCurrency(band.unitRate)}/m³ = ${formatCurrency(band.subtotal)}`;
}

/**
 * Alerta de vazamento da conta de água (M6): a tela avisa que o
 * vazamento desperdiça X m³/mês e pode jogar a conta para faixas mais
 * caras; o resumo omitia. Sem vazamento (`litersPerDay` 0) não há row.
 */
export function buildWaterLeakRow(
  leakLabel: string,
  litersPerDay: number,
): ShareRow | null {
  if (litersPerDay <= 0) return null;
  const wastedM3 = (litersPerDay * 30) / 1000;
  return ['Vazamento', `${leakLabel} — desperdiça ${ptBrDecimal(wastedM3, 1)} m³/mês`];
}

/**
 * Idade exata (M2/M3): o resumo trazia idade e dias vividos, mas não a
 * data de nascimento nem o ano-base. A data vai em pt-BR (a ISO
 * `AAAA-MM-DD` do input não se sustenta fora da página).
 */
export function buildAgeSummaryText(input: {
  birthDateIso: string;
  years: number;
  months: number;
  days: number;
  totalDays: number;
}): ShareTexts {
  const birth = formatIsoDatePtBr(input.birthDateIso) || input.birthDateIso;
  return {
    rows: [
      ['Data de nascimento', birth],
      ['Idade', `${input.years} anos, ${input.months} meses e ${input.days} dias`],
      ['Dias vividos', `${input.totalDays.toLocaleString('pt-BR')} dias`],
    ],
    summaryText: `Idade Exata ${ACTIVE_YEAR} (nascimento em ${birth}): ${input.years} anos, ${input.months} meses e ${input.days} dias (${input.totalDays.toLocaleString('pt-BR')} dias vividos)`,
  };
}

/** Ar-condicionado (M3): o resumo não trazia o ano-base. */
export function buildAirConditionerSummaryText(input: {
  equipmentLabel: string;
  monthlyKwh: number;
  costPerHour: number;
  monthlyCost: number;
}): string {
  return [
    `Ar-Condicionado ${input.equipmentLabel} ${ACTIVE_YEAR}: ${ptBrDecimal(input.monthlyKwh, 1)} kWh/mês`,
    `Custo/hora: ${formatCurrency(input.costPerHour)}`,
    `Custo Mensal: ${formatCurrency(input.monthlyCost)}`,
  ].join('\n');
}

/**
 * IMC (M2/M3): o resumo trazia IMC, faixa e TDEE, mas não o peso e a
 * altura informados — sem eles o número não pode ser conferido. A
 * faixa de peso saudável já era a referência; o ano-base entra junto.
 */
export function buildBmiSummaryText(input: {
  weight: number;
  heightCm: number;
  bmi: number;
  classification: string;
  minHealthyWeight: number;
  maxHealthyWeight: number;
  tdee: number;
}): ShareTexts {
  return {
    rows: [
      ['Peso / altura', `${input.weight} kg / ${input.heightCm} cm`],
      ['IMC', `${ptBrDecimal(input.bmi, 1)} kg/m² (${input.classification})`],
      [
        'Faixa de peso saudável',
        `${ptBrDecimal(input.minHealthyWeight, 1)}–${ptBrDecimal(input.maxHealthyWeight, 1)} kg`,
      ],
      ['Gasto diário estimado', `${Math.round(input.tdee)} kcal`],
    ],
    summaryText: [
      `Meu IMC ${ACTIVE_YEAR} (${input.weight} kg, ${input.heightCm} cm): ${ptBrDecimal(input.bmi, 1)} kg/m² (${input.classification})`,
      `Faixa ref.: ${ptBrDecimal(input.minHealthyWeight, 1)}–${ptBrDecimal(input.maxHealthyWeight, 1)} kg`,
      `Gasto diário estimado: ${Math.round(input.tdee)} kcal.`,
    ].join('\n'),
  };
}

/** À vista ou parcelado (M3 + baixo): ano-base e `->` → `→`. */
export function buildCashVsInstallmentsSummaryText(input: {
  cashPrice: number;
  installmentsCount: number;
  installmentPrice: number;
  totalInstallments: number;
  bestLabel: string;
}): string {
  return `À Vista ${ACTIVE_YEAR} (${formatCurrency(input.cashPrice)}) vs ${input.installmentsCount}x de ${formatCurrency(input.installmentPrice)} (${formatCurrency(input.totalInstallments)}): Melhor opção → ${input.bestLabel}`;
}

/** Cashback (M3): o resumo não trazia o ano-base. */
export function buildCashbackSummaryText(input: {
  cashbackPercent: number;
  purchaseValue: number;
  cashbackAmount: number;
  effectiveCost: number;
}): string {
  return [
    `Cashback ${ACTIVE_YEAR} de ${input.cashbackPercent}% em compra de ${formatCurrency(input.purchaseValue)}: Volta ${formatCurrency(input.cashbackAmount)}`,
    `Custo Final: ${formatCurrency(input.effectiveCost)}`,
  ].join('\n');
}

/**
 * Dias entre datas (M2/M3): as datas iam em ISO (`2026-01-01`), confuso
 * para o leitor pt-BR — vão em `DD/MM/AAAA` no resumo e nas rows.
 */
export function buildDaysBetweenSummaryText(input: {
  startDateIso: string;
  endDateIso: string;
  totalDays: number;
  businessDays: number;
  weekends: number;
}): ShareTexts {
  const start = formatIsoDatePtBr(input.startDateIso) || input.startDateIso;
  const end = formatIsoDatePtBr(input.endDateIso) || input.endDateIso;
  return {
    rows: [
      ['Período', `${start} a ${end}`],
      ['Dias corridos', `${input.totalDays} dias`],
      ['Dias úteis', `${input.businessDays} dias`],
      ['Sábados e domingos', `${input.weekends} dias`],
    ],
    summaryText: [
      `Dias entre ${start} e ${end}: ${input.totalDays} dias corridos`,
      `${input.businessDays} dias úteis`,
      `${input.weekends} sábados/domingos`,
    ].join('\n'),
  };
}

/** Desconto (M3): o resumo não trazia o ano-base. */
export function buildDiscountSummaryText(input: {
  discountPercent: number;
  originalPrice: number;
  finalPrice: number;
  saved: number;
}): string {
  return `Desconto ${ACTIVE_YEAR} de ${input.discountPercent}% sobre ${formatCurrency(input.originalPrice)}: Preço Final ${formatCurrency(input.finalPrice)} (Economia de ${formatCurrency(input.saved)})`;
}

/** Reserva de emergência (M3 + baixo): ano-base e `->` → `→`. */
export function buildEmergencyFundSummaryText(input: {
  targetMonths: number;
  targetAmount: number;
  monthlySavings: number;
  monthsToGoal: number;
}): string {
  return [
    `Reserva de Emergência ${ACTIVE_YEAR} (${input.targetMonths} meses): Meta ${formatCurrency(input.targetAmount)}`,
    `Guardando ${formatCurrency(input.monthlySavings)}/mês → ${input.monthsToGoal} meses`,
  ].join('\n');
}

/** Consumo de energia (M3): o resumo não trazia o ano-base. */
export function buildEnergyCostSummaryText(input: {
  watts: number;
  hoursPerDay: number;
  flagLabel: string;
  monthlyKwh: number;
  monthlyCost: number;
  annualCost: number;
}): string {
  return [
    `Consumo de Energia ${ACTIVE_YEAR} (${input.watts}W, ${input.hoursPerDay}h/dia, ${input.flagLabel}): ${ptBrDecimal(input.monthlyKwh, 1)} kWh/mês`,
    `Custo Mensal: ${formatCurrency(input.monthlyCost)}`,
    `Anual: ${formatCurrency(input.annualCost)}`,
  ].join('\n');
}

/** Álcool ou gasolina (M3): o resumo não trazia o ano-base. */
export function buildFuelCompareSummaryText(input: {
  alcoholPrice: number;
  gasolinePrice: number;
  ratioPct: number;
  best: string;
  annualSavings: number;
  monthlyKm: number;
}): string {
  return `Álcool ou Gasolina ${ACTIVE_YEAR} (${formatCurrency(input.alcoholPrice)} vs ${formatCurrency(input.gasolinePrice)}): Relação ${ptBrDecimal(input.ratioPct, 1)}% → Melhor ${input.best} (economia de ${formatCurrency(input.annualSavings)}/ano rodando ${input.monthlyKm} km/mês).`;
}

/** Valor da hora trabalhada (M3): o resumo não trazia o ano-base. */
export function buildHourlyRateSummaryText(input: {
  monthlySalary: number;
  monthlyHours: number;
  hourly: number;
  daily: number;
  extra50: number;
  extra100: number;
}): string {
  return [
    `Salário ${ACTIVE_YEAR} ${formatCurrency(input.monthlySalary)} (${input.monthlyHours}h): Hora Normal ${formatCurrency(input.hourly)}`,
    `Diária ${formatCurrency(input.daily)}`,
    `Extra 50% ${formatCurrency(input.extra50)}`,
    `Extra 100% ${formatCurrency(input.extra100)}`,
  ].join('\n');
}

/** Conversor de juros (M3): o resumo não trazia o ano-base. */
export function buildInterestRateConverterSummaryText(input: {
  monthlyCompoundPct: number;
  annualCompoundPct: number;
  capital: number;
  m12: number;
}): string {
  return `Conversor de Juros ${ACTIVE_YEAR}: ${ptBrDecimal(input.monthlyCompoundPct, 2)}% a.m. equivale a ${ptBrDecimal(input.annualCompoundPct, 2)}% a.a. (${formatCurrency(input.capital)} → ${formatCurrency(input.m12)} em 12 meses).`;
}

export type PercentageShareMode = 'of_value' | 'variation' | 'proportion' | 'reverse';

/**
 * Porcentagem (M3): nenhum dos 4 modos trazia o ano-base no resumo.
 * Os valores vêm do `sim` da view; só o modo usado é formatado.
 */
export function buildPercentageSummaryText(input: {
  mode: PercentageShareMode;
  percent: number;
  baseValue?: number;
  part?: number;
  increased?: number;
  decreased?: number;
  valueA?: number;
  valueB?: number;
  variationPct?: number;
  proportionPct?: number;
  finalValue?: number;
  reverseType?: 'discount' | 'increase';
  originalPrice?: number;
}): string {
  if (input.mode === 'of_value') {
    return `Porcentagem ${ACTIVE_YEAR}: ${input.percent}% de ${formatCurrency(input.baseValue ?? 0)} = ${formatCurrency(input.part ?? 0)} (+${input.percent}%: ${formatCurrency(input.increased ?? 0)}; -${input.percent}%: ${formatCurrency(input.decreased ?? 0)})`;
  }
  if (input.mode === 'variation') {
    const variation = input.variationPct ?? 0;
    return `Variação % ${ACTIVE_YEAR}: de ${formatCurrency(input.valueA ?? 0)} para ${formatCurrency(input.valueB ?? 0)} = ${variation >= 0 ? '+' : ''}${ptBrDecimal(variation, 2)}%`;
  }
  if (input.mode === 'proportion') {
    return `Proporção ${ACTIVE_YEAR}: ${input.valueA} em ${input.valueB} representa ${ptBrDecimal(input.proportionPct ?? 0, 2)}%`;
  }
  return `Valor Original ${ACTIVE_YEAR}: preço final ${formatCurrency(input.finalValue ?? 0)} com ${input.reverseType === 'discount' ? 'desconto' : 'aumento'} de ${input.percent}% → original era ${formatCurrency(input.originalPrice ?? 0)}`;
}

/** Regra de três (M3): o resumo não trazia o ano-base. */
export function buildRuleOfThreeSummaryText(input: {
  mode: 'direct' | 'inverse';
  a: number;
  b: number;
  c: number;
  x: number;
}): string {
  return [
    `Regra de Três ${ACTIVE_YEAR} (${input.mode === 'direct' ? 'Direta' : 'Inversa'}): ${input.a} → ${input.b}`,
    `${input.c} → X = ${input.x.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}`,
  ].join('\n');
}

/** Juros simples (M3): o resumo não trazia o ano-base. */
export function buildSimpleInterestSummaryText(input: {
  principal: number;
  monthlyRate: number;
  months: number;
  interest: number;
  total: number;
}): string {
  return [
    `Juros Simples ${ACTIVE_YEAR}: Capital ${formatCurrency(input.principal)}`,
    `Juros (${input.monthlyRate}% a.m. em ${input.months} meses): ${formatCurrency(input.interest)}`,
    `Total: ${formatCurrency(input.total)}`,
  ].join('\n');
}

/**
 * Dia da semana (M2/M3): a data ia em ISO (`2026-12-25`) — vai em
 * `DD/MM/AAAA` no resumo e nas rows (o ano já está na data).
 */
export function buildWeekdayCountdownSummaryText(input: {
  targetDateIso: string;
  weekday: string;
  diffDays: number;
}): ShareTexts {
  const date = formatIsoDatePtBr(input.targetDateIso) || input.targetDateIso;
  const count =
    input.diffDays >= 0 ? `Faltam ${input.diffDays} dias` : `Passaram ${Math.abs(input.diffDays)} dias`;
  return {
    rows: [
      ['Data', date],
      ['Dia da semana', input.weekday],
      ['Contagem', count],
    ],
    summaryText: `Data ${date}: ${input.weekday} (${count})`,
  };
}

/**
 * Ponto e banco de horas (M2/M3/M6): o resumo não dizia de qual dia
 * eram as horas ("hoje", sem data) nem o ano-base, e omitia os dois
 * avisos que a tela exibe quando aplicáveis — intervalo abaixo do
 * mínimo legal de 1h (CLT Art. 71) e tolerância CLT de 10 min aplicada.
 */
export function buildWorkedHoursSummaryText(input: {
  todayLabel: string;
  totalFormatted: string;
  balanceFormatted: string;
  accumulatedFormatted: string;
  estimatedValue: number;
  shortLunchWarning: boolean;
  lunchFormatted: string;
  toleranceApplied: boolean;
  rawDiffFormatted: string;
}): string {
  const segments = [
    `Ponto & Banco de Horas ${ACTIVE_YEAR} (hoje, ${input.todayLabel}): Trabalhado ${input.totalFormatted}`,
    `Saldo do dia: ${input.balanceFormatted}`,
    `Saldo Acumulado: ${input.accumulatedFormatted} (${formatCurrency(input.estimatedValue)})`,
  ];
  if (input.shortLunchWarning) {
    segments.push(
      `Atenção: intervalo de ${input.lunchFormatted} abaixo do mínimo legal de 1h00 (CLT Art. 71) para jornadas acima de 6h.`,
    );
  }
  if (input.toleranceApplied) {
    segments.push(
      `Tolerância CLT aplicada: diferença do dia (${input.rawDiffFormatted}) dentro de 10 min, zerada no banco de horas.`,
    );
  }
  return segments.join('\n');
}
