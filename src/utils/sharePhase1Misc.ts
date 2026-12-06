import { ACTIVE_YEAR } from '../config/taxConstants';
import type { SimulationShareData } from '../context/SimulationShareContext';
import type { CalculationResult, IrpfResult, UnemploymentResult } from '../types';
import { formatCurrency } from './formatters';

// Builders puros dos textos de compartilhamento ("Copiar Resumo" /
// WhatsApp in-view + rows do WhatsApp genérico / PDF) — Fase 1 (H8, H9,
// H10, H12, D18 e M2-financiamentos). As views chamam estes builders e
// os testes cobrem os builders, sem precisar montar componentes.
//
// Regra geral: o texto compartilhado deve refletir o estado atual da
// simulação (valores digitados, elegibilidade, regime aplicado, alertas
// da tela, quantidade e desconto), nunca um valor fixo ou parcial.

// ---------------------------------------------------------------- H8 —
// Salário mínimo: o texto e o registro usavam só o mínimo fixo
// (minWageSim), enquanto os ResultCards usam o salário digitado (sim).
// Aqui o builder recebe o `sim` digitado — quando o digitado é o próprio
// mínimo, o texto é idêntico ao antigo.

export const buildMinimumWageShare = (
  grossSalary: number,
  result: CalculationResult,
): { summaryText: string; simulation: SimulationShareData } => ({
  // Fase 4 (M3): uma informação por linha — antes era frase corrida
  // num bullet único. O ano continua na primeira linha.
  summaryText: [
    `Salário mínimo ${ACTIVE_YEAR}: bruto ${formatCurrency(grossSalary)}`,
    `INSS: ${formatCurrency(result.inss)}`,
    `Líquido: ${formatCurrency(result.finalNetSalary)}`,
  ].join('\n'),
  simulation: {
    title: `Salário Mínimo ${ACTIVE_YEAR}`,
    gross: grossSalary,
    inss: result.inss,
    irrf: result.irpf,
    net: result.finalNetSalary,
    rows: [['FGTS mensal (8%)', formatCurrency(result.fgtsMonthly)]],
  },
});

// ---------------------------------------------------------------- H9 —
// Seguro-desemprego: quando inelegível, NÃO há simulação a registrar —
// a barra genérica cai no fallback neutro ("Confira esta simulação…",
// sem valores), em vez de enviar "0 parcelas de R$ 0,00" /
// "Líquido: R$ 0,00" sem o motivo. O botão "Copiar Resumo" da view já
// só existe quando elegível; o motivo da inelegibilidade continua na
// tela (result.reasonMessage).

export const buildUnemploymentShare = (
  result: UnemploymentResult,
): SimulationShareData | null => {
  if (!result.eligible) return null;
  return {
    title: `Seguro-Desemprego ${ACTIVE_YEAR}`,
    gross: result.averageSalary,
    net: result.totalBenefit,
    rows: [
      ['Média Salarial', formatCurrency(result.averageSalary)],
      ['Parcelas', `${result.parcelsCount} parcelas de ${formatCurrency(result.installmentValue)}`],
      ['Total do Benefício', formatCurrency(result.totalBenefit)],
    ],
  };
};

// --------------------------------------------------------------- H10 —
// IRPF: quando o desconto simplificado vence, o INSS calculado NÃO é
// deduzido da base (vence o desconto padrão de R$ 607,20) — exibir o
// canônico "INSS: R$ 501,51" ao lado de "Base Aplicada: R$ 4.392,80"
// é internamente inconsistente (5.000 − 501,51 = 4.498,49). Por isso,
// no modo simplificado o canônico `inss` é omitido e as rows trazem o
// regime e o desconto efetivamente aplicado. No modo legal o INSS é
// deduzido de fato, então o canônico e a row "Dedução INSS" ficam.
// Nos dois modos a row "Imposto de Renda Final" foi removida: ela
// duplicava o canônico "IRRF" com o mesmo valor.

export const buildIrpfShare = (
  result: IrpfResult,
): { summaryText: string; simulation: SimulationShareData } => {
  const regimeLabel = result.isSimplifiedBest ? 'Desconto Simplificado' : 'Deduções Legais';
  const rows: [string, string][] = [
    ['Rendimento Tributável Bruto', formatCurrency(result.baseSalary)],
    ['Regime aplicado', regimeLabel],
    ...(result.isSimplifiedBest
      ? [
          ['Desconto aplicado (simplificado)', formatCurrency(result.standardDeduction)] as [string, string],
        ]
      : [['Dedução INSS', formatCurrency(result.inssDeduction)] as [string, string]]),
    ['Base Aplicada', formatCurrency(result.appliedBase)],
    ...(result.redutor2026 > 0
      ? [['Redutor (Lei 15.270)', formatCurrency(result.redutor2026)] as [string, string]]
      : []),
    ['Alíquota Efetiva', `${result.effectiveRate.toFixed(2)}%`],
  ];

  // Fase 4 (M6): o redutor gradual da Lei 15.270 já ia para as rows
  // (Fase 1); agora vai também para o resumo inline, quando aplicado —
  // sem ele, o imposto final parece sair só de base × alíquota. O
  // alerta de IRPF mínimo de alta renda (aviso da tela) vai junto,
  // quando o cenário se aplica.
  return {
    summaryText: [
      `Simulador IRPF ${ACTIVE_YEAR}: Imposto Devido Mensal: ${formatCurrency(result.taxValue)}`,
      `Alíquota Efetiva: ${result.effectiveRate.toFixed(2)}%`,
      `Regime: ${regimeLabel}`,
      ...(result.redutor2026 > 0
        ? [`Redutor (Lei 15.270): ${formatCurrency(result.redutor2026)}`]
        : []),
      ...((result.highIncomeMinimumTaxAnnual ?? 0) > 0
        ? [
            `IRPF Mínimo Alta Renda (Lei 15.270): mínimo de referência ${formatCurrency(result.highIncomeMinimumTaxAnnual ?? 0)}/ano (alíquota mínima ${result.highIncomeEffectiveRate ?? 0}%) — adicional estimado no ajuste anual: ${formatCurrency(result.highIncomeAdditionalTaxAnnual ?? 0)}/ano`,
          ]
        : []),
    ].join('\n'),
    simulation: {
      title: `Simulador IRPF ${ACTIVE_YEAR}`,
      gross: result.baseSalary,
      // Simplificado: o INSS não compõe a base — omitir o canônico evita
      // a conta "bruto − INSS ≠ base" no WhatsApp genérico.
      inss: result.isSimplifiedBest ? undefined : result.inssDeduction,
      irrf: result.taxValue,
      rows,
    },
  };
};

// --------------------------------------------------------------- H12 —
// MCMV: alertas de enquadramento (mesmas condições e mensagens da
// tela) + M2: juros totais e economia SAC × Price nas rows e no resumo.

export interface McmvShareInput {
  faixaLabel: string;
  n: number;
  propertyValue: number;
  estimatedSubsidy: number;
  annualRate: number;
  amortSystem: 'price' | 'sac';
  selectedFirstInstallment: number;
  exceedsPropertyCap: boolean;
  maxPropertyCap: number;
  exceedsLtv: boolean;
  maxLtv: number;
  maxFinanceableByLtv: number;
  minRequiredDownPayment: number;
  exceedsIncomeLimit: boolean;
  incomeCommitmentPct: number;
  maxAllowedInstallment: number;
  financed: number;
  priceTotal: number;
  sacTotal: number;
}

export const buildMcmvAlerts = (input: McmvShareInput): string[] => [
  ...(input.exceedsPropertyCap
    ? [
        `Teto do imóvel ultrapassado (teto ${formatCurrency(input.maxPropertyCap)}; subsídio zerado)`,
      ]
    : []),
  ...(input.exceedsLtv
    ? [
        `Entrada mínima sugerida: ${formatCurrency(input.minRequiredDownPayment)}`,
      ]
    : []),
  ...(input.exceedsIncomeLimit
    ? [
        `Comprometimento de renda ${input.incomeCommitmentPct.toFixed(1)}% (limite de 25% para a parcela; encargos totais limitados a 30% — Lei 8.692/1993)`,
      ]
    : []),
];

export const buildMcmvShare = (
  input: McmvShareInput,
): { summaryText: string; rows: [string, string][] } => {
  const economySac = Math.max(0, input.priceTotal - input.sacTotal);
  const rows: [string, string][] = [
    ['Faixa', input.faixaLabel],
    ['Valor do imóvel', formatCurrency(input.propertyValue)],
    ['Subsídio estimado', formatCurrency(input.estimatedSubsidy)],
    ['Taxa', `${input.annualRate.toFixed(2)}% a.a.`],
    [
      'Parcela',
      `${formatCurrency(input.selectedFirstInstallment)} (${input.amortSystem.toUpperCase()}, ${input.n}x)`,
    ],
    ...(input.exceedsPropertyCap
      ? [
          [
            'Alerta: teto do imóvel ultrapassado',
            `Teto ${formatCurrency(input.maxPropertyCap)} — subsídio zerado acima do teto`,
          ] as [string, string],
        ]
      : []),
    ...(input.exceedsLtv
      ? [
          [
            'Alerta: entrada mínima',
            `${formatCurrency(input.minRequiredDownPayment)} (cota máxima ${Math.round(input.maxLtv * 100)}% financia até ${formatCurrency(input.maxFinanceableByLtv)})`,
          ] as [string, string],
        ]
      : []),
    ...(input.exceedsIncomeLimit
      ? [
          [
            'Alerta: renda comprometida',
            `${input.incomeCommitmentPct.toFixed(1)}% — parcela supera o limite de 25% da renda (${formatCurrency(input.maxAllowedInstallment)}; encargos totais limitados a 30%)`,
          ] as [string, string],
        ]
      : []),
    ['Juros totais (Price)', formatCurrency(input.priceTotal - input.financed)],
    ['Juros totais (SAC)', formatCurrency(input.sacTotal - input.financed)],
    ['Economia no SAC', formatCurrency(economySac)],
  ];

  const summaryText = [
    `MCMV ${ACTIVE_YEAR} (${input.faixaLabel}, ${input.n}x): Imóvel ${formatCurrency(input.propertyValue)}`,
    // Fase 4 (M5): "Subsídio Est." era ambíguo (estimado? estadual?) —
    // a tela e as rows já dizem "Subsídio Estimado".
    `Subsídio Estimado: ${formatCurrency(input.estimatedSubsidy)}`,
    `Taxa: ${input.annualRate.toFixed(2)}% a.a.`,
    `Parcela (${input.amortSystem.toUpperCase()}): ${formatCurrency(input.selectedFirstInstallment)}`,
    `Economia no SAC: ${formatCurrency(economySac)}`,
    ...buildMcmvAlerts(input),
  ].join('\n');

  return { summaryText, rows };
};

// --------------------------------------------------------------- D18 —
// Impressão 3D: com quantidade > 1, os textos mostravam valores
// UNITÁRIOS enquanto a tela mostra totais. Agora trazem quantidade e
// totais (com o unitário entre parênteses) e o desconto, quando houver.
// Com 1 un. e sem desconto os segmentos são os mesmos do antigo; só o
// separador mudou (`' | '` → `'\n'`, Fase 2/H11).
// H11 (Fase 2): o resumo agora é estruturado por linhas (`'\n'`), então o
// ` | ` dentro de "(85g | 4h30m)" não quebra o bullet.
// Fase 4 (M3): o resumo e a row diziam só "Peça" (vago) e não traziam
// o ano-base. O nome vem do preset escolhido na tela (a view passa o
// rótulo do preset, sem o peso); sem nome, o rótulo é "Impressão 3D".
// A row passa a trazer os minutos também (antes "85g | 4h" perdia os
// 30 min de "4h30m").

export interface Print3DShareInput {
  quantity: number;
  partWeightGrams: number;
  printHours: number;
  printMinutes: number;
  discountPercent: number;
  totalProductionCost: number;
  suggestedPrice: number;
  originalSuggestedPrice: number;
  netProfitValue: number;
  realNetMarginPct: number;
  /** Nome da peça/objeto (rótulo do preset da tela); sem ele, "Impressão 3D". */
  itemName?: string;
}

const totalWithUnit = (unitValue: number, quantity: number): string =>
  quantity > 1
    ? `${formatCurrency(unitValue * quantity)} (${formatCurrency(unitValue)}/un.)`
    : formatCurrency(unitValue);

export const buildPrint3DShare = (
  input: Print3DShareInput,
): { summaryText: string; rows: [string, string][] } => {
  const { quantity, discountPercent } = input;
  const displayName = input.itemName?.trim() ? input.itemName.trim() : 'Impressão 3D';
  const specs = `${input.partWeightGrams}g | ${input.printHours}h${input.printMinutes}m`;
  const rows: [string, string][] = [
    [displayName, specs],
    ...(quantity > 1 ? [['Quantidade', `${quantity} un.`] as [string, string]] : []),
    ['Custo de produção', totalWithUnit(input.totalProductionCost, quantity)],
    ['Preço de venda sugerido', totalWithUnit(input.suggestedPrice, quantity)],
    [
      'Lucro real',
      `${totalWithUnit(input.netProfitValue, quantity)} (${input.realNetMarginPct.toFixed(1)}%)`,
    ],
    ...(discountPercent > 0
      ? [
          [
            'Desconto aplicado',
            `${discountPercent}% OFF (sem desconto: ${formatCurrency(input.originalSuggestedPrice)}${quantity > 1 ? '/un.' : ''})`,
          ] as [string, string],
        ]
      : []),
  ];

  const quantitySuffix = quantity > 1 ? ` — ${quantity} un.` : '';
  const summaryText = [
    `${displayName} (${ACTIVE_YEAR}, ${specs})${quantitySuffix}: Custo ${quantity > 1 ? 'Total ' : ''}${totalWithUnit(input.totalProductionCost, quantity)}`,
    `Venda Sugerida${quantity > 1 ? ' Total' : ''}: ${totalWithUnit(input.suggestedPrice, quantity)}`,
    `Lucro Real${quantity > 1 ? ' Total' : ''}: ${totalWithUnit(input.netProfitValue, quantity)} (${input.realNetMarginPct.toFixed(1)}%)`,
    ...(discountPercent > 0
      ? [`Desconto: ${discountPercent}% OFF (sem desconto: ${formatCurrency(input.originalSuggestedPrice)}${quantity > 1 ? '/un.' : ''})`]
      : []),
  ].join('\n');

  return { summaryText, rows };
};

// --------------------------------------------------------- M2 — juros /
// economia SAC × Price nos financiamentos (Price/SAC, imobiliário e
// MCMV — este último já coberto em buildMcmvShare; veículo já tinha
// "Juros totais" nas rows, só faltava no resumo inline).

export interface FinancingShareSim {
  priceInstallment: number;
  priceTotal: number;
  priceInterest: number;
  sacFirst: number;
  sacTotal: number;
  sacInterest: number;
  savingsSac: number;
}

export const buildFinancingShare = (
  amount: number,
  annualRate: number,
  months: number,
  sim: FinancingShareSim,
): { summaryText: string; rows: [string, string][] } => ({
  summaryText: [
    // Fase 4 (M3): o resumo não trazia o ano-base.
    `Financiamento ${ACTIVE_YEAR}: ${formatCurrency(amount)} em ${months}x (${annualRate}% a.a.): Price = ${formatCurrency(sim.priceInstallment)}/mês (Total ${formatCurrency(sim.priceTotal)})`,
    `SAC = 1ª de ${formatCurrency(sim.sacFirst)} (Total ${formatCurrency(sim.sacTotal)})`,
    `Juros Totais Price: ${formatCurrency(sim.priceInterest)}`,
    `Juros Totais SAC: ${formatCurrency(sim.sacInterest)}`,
    `Economia no SAC: ${formatCurrency(sim.savingsSac)}`,
  ].join('\n'),
  rows: [
    ['Valor financiado', formatCurrency(amount)],
    ['Prazo', `${months}x (${annualRate}% a.a.)`],
    ['Price', `${formatCurrency(sim.priceInstallment)}/mês (Total ${formatCurrency(sim.priceTotal)})`],
    ['SAC', `1ª de ${formatCurrency(sim.sacFirst)} (Total ${formatCurrency(sim.sacTotal)})`],
    ['Juros totais (Price)', formatCurrency(sim.priceInterest)],
    ['Juros totais (SAC)', formatCurrency(sim.sacInterest)],
    ['Economia escolhendo SAC', formatCurrency(sim.savingsSac)],
  ],
});

export interface HomeFinancingShareSim {
  n: number;
  financed: number;
  sacFirst: number;
  sacLast: number;
  priceInstallment: number;
  sacTotal: number;
  priceTotal: number;
}

export const buildHomeFinancingShare = (
  propertyValue: number,
  downPayment: number,
  sim: HomeFinancingShareSim,
): { summaryText: string; rows: [string, string][] } => {
  const interestSac = sim.sacTotal - sim.financed;
  const interestPrice = sim.priceTotal - sim.financed;
  const economySac = sim.priceTotal - sim.sacTotal;
  return {
    summaryText: [
      // Fase 4 (M3): o resumo não trazia o ano-base.
      `Financiamento Imobiliário ${ACTIVE_YEAR} (${sim.n} meses): Imóvel ${formatCurrency(propertyValue)}`,
      `Entrada ${formatCurrency(downPayment)}`,
      `SAC 1ª: ${formatCurrency(sim.sacFirst)}`,
      `Price: ${formatCurrency(sim.priceInstallment)}`,
      `Juros Totais SAC: ${formatCurrency(interestSac)}`,
      `Juros Totais Price: ${formatCurrency(interestPrice)}`,
      `Economia no SAC: ${formatCurrency(economySac)}`,
    ].join('\n'),
    rows: [
      ['Valor do imóvel', formatCurrency(propertyValue)],
      ['Entrada', formatCurrency(downPayment)],
      ['Prazo', `${sim.n} meses`],
      ['SAC (1ª parcela)', formatCurrency(sim.sacFirst)],
      ['Price (parcela)', formatCurrency(sim.priceInstallment)],
      ['Última parcela (SAC)', formatCurrency(sim.sacLast)],
      ['Total pago (SAC)', formatCurrency(sim.sacTotal)],
      ['Total pago (Price)', formatCurrency(sim.priceTotal)],
      ['Juros totais (SAC)', formatCurrency(interestSac)],
      ['Juros totais (Price)', formatCurrency(interestPrice)],
      ['Economia no SAC', formatCurrency(economySac)],
    ],
  };
};

export const buildCarFinancingSummaryText = (
  vehiclePrice: number,
  downPayment: number,
  months: number,
  installment: number,
  totalPaid: number,
  totalInterest: number,
): string =>
  [
    // Fase 4 (M3): o resumo não trazia o ano-base.
    `Financiamento Veículo ${ACTIVE_YEAR}: ${formatCurrency(vehiclePrice)} (Entrada ${formatCurrency(downPayment)}): ${months}x de ${formatCurrency(installment)}`,
    // Fase 4 (M5): "Total Financiado" era ambíguo — o valor é o total
    // das parcelas (a tela usa "Total das Parcelas"), não o valor
    // financiado (que é veículo − entrada).
    `Total das Parcelas: ${formatCurrency(totalPaid)}`,
    `Juros Totais: ${formatCurrency(totalInterest)}`,
  ].join('\n');

// ------------------------------------------------------- Fase 4 (M3) —
// Resumos de frase corrida viram uma informação por linha: as 5 views
// de bullet único (MinimumWage já estava neste arquivo; as demais
// tinham o `summaryText` inline na view) + a 6x1 (que também não
// trazia o ano e usava `->`). As views chamam estes builders e os
// testes cobrem os builders, sem montar componentes.

export const buildNetSalaryBandSummaryText = (
  gross: number,
  inss: number,
  irrf: number,
  net: number,
): string =>
  [
    `Salário bruto de ${formatCurrency(gross)} em ${ACTIVE_YEAR}`,
    `INSS: ${formatCurrency(inss)}`,
    `IRRF: ${formatCurrency(irrf)}`,
    `Líquido: ${formatCurrency(net)}`,
  ].join('\n');

export const buildNoticePeriodSummaryText = (
  days: number,
  safeYears: number,
  safeGross: number,
  value: number,
  noticeType: 'indenizado' | 'trabalhado',
  // Fase 3 — B10: no pedido de demissão o aviso é de 30 dias fixos
  // (art. 487 CLT); a proporcionalidade (30 + 3/ano até 90) vale só
  // na dispensa (Lei nº 12.506/2011).
  reason: 'dismissal' | 'resignation' = 'dismissal',
): string =>
  [
    // A base legal da regra 30 + 3 dias por ano (tela) vai na primeira
    // linha — é ela que produz o número de dias.
    `Aviso prévio ${ACTIVE_YEAR} (Lei nº 12.506/2011): ${days} dias (${safeYears} ${safeYears === 1 ? 'ano' : 'anos'} de casa)${reason === 'resignation' ? ' — pedido de demissão (30 dias fixos, art. 487 CLT)' : ''}`,
    `Salário: ${formatCurrency(safeGross)}`,
    `Valor do aviso: ${formatCurrency(value)} (${noticeType})`,
  ].join('\n');

export const buildRetirementSummaryText = (safeGross: number, inss: number): string =>
  [
    `Contribuição mensal ao INSS em ${ACTIVE_YEAR}: ${formatCurrency(inss)}`,
    `Salário bruto: ${formatCurrency(safeGross)}`,
    `Contribuição em 12 meses: ${formatCurrency(inss * 12)}`,
  ].join('\n');

export const buildReverseSalarySummaryText = (
  desiredNet: number,
  gross: number,
  inss: number,
  irrf: number,
): string =>
  [
    `Salário bruto necessário em ${ACTIVE_YEAR}: ${formatCurrency(gross)}`,
    `Líquido desejado: ${formatCurrency(desiredNet)}`,
    `INSS: ${formatCurrency(inss)}`,
    `IRRF: ${formatCurrency(irrf)}`,
  ].join('\n');

export const buildWorkSchedule6x1SummaryText = (
  scaleLabel: string,
  employees: number,
  avgSalary: number,
  weeklyGapHours: number,
  extraEmployeesNeeded: number,
  extraHiringMonthlyCost: number,
  monthlyOvertimeCost: number,
): string =>
  [
    // Fase 4 (M3 + baixo): o resumo não trazia o ano-base e usava `->`
    // ("Simulação Escala 6x1 -> 5x2...").
    `Simulação Escala 6x1 → ${scaleLabel} em ${ACTIVE_YEAR}: ${employees} func. (média ${formatCurrency(avgSalary)})`,
    `Déficit: ${weeklyGapHours}h/sem`,
    `Reforço: +${extraEmployeesNeeded} vaga(s) (+${formatCurrency(extraHiringMonthlyCost)}/mês) ou Horas Extras (+${formatCurrency(monthlyOvertimeCost)}/mês)`,
    // Fase 4 (M6): a ressalva jurídica da tela (fonte legal citada) vai
    // para o resumo — sem ela, os custos parecem uma decisão fechada.
    `Ressalva: validade da escala depende da CLT e de convenção/acordo coletivo (CF/88, art. 7º, VI e XIII).`,
  ].join('\n');
