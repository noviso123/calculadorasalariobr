import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  CalculationResult,
  ThirteenthResult,
  TerminationResult,
  VacationResult,
  IrpfResult,
  PjResult,
  UnemploymentResult,
  OvertimeResult,
  FgtsResult,
  EmployerCostDetailedResult,
} from '../types';
import { formatCurrency } from './formatters';
import { ACTIVE_YEAR } from '../config/taxConstants';
import { getShareUrl } from './siteUrl';

interface JsPDFWithAutoTable extends jsPDF {
  lastAutoTable?: {
    finalY: number;
  };
  getNumberOfPages?: () => number;
  internal: jsPDF['internal'] & {
    getNumberOfPages?: () => number;
  };
}

const BRAND_PRIMARY: [number, number, number] = [30, 58, 138];
const BRAND_ACCENT: [number, number, number] = [30, 64, 175];
const TEXT_SLATE: [number, number, number] = [71, 85, 105];

const drawHeader = (doc: jsPDF, title: string) => {
  doc.setFillColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
  doc.rect(0, 0, 210, 35, 'F');

  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 105, 18, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const siteRoot = getShareUrl('/');
  const siteHost = siteRoot.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const headerSub = `${siteHost} | Parâmetros Oficiais ${ACTIVE_YEAR}`;
  const subWidth = doc.getTextWidth(headerSub);
  doc.textWithLink(headerSub, 105 - subWidth / 2, 28, { url: siteRoot });
};

const drawFooter = (doc: jsPDF) => {
  const extended = doc as JsPDFWithAutoTable;
  const pageCount = extended.getNumberOfPages?.() ?? extended.internal.getNumberOfPages?.() ?? 1;
  const siteRoot = getShareUrl('/');
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(120);
    doc.text(
      `Gerado em ${new Date().toLocaleString('pt-BR')} | Base ${ACTIVE_YEAR} vigente (sem valor fiscal ou jurídico oficial).`,
      105,
      281,
      { align: 'center' }
    );
    doc.text(
      'Não substitui RH, contador (CRC), advogado, instituição financeira ou profissional habilitado.',
      105,
      285,
      { align: 'center' }
    );
    const footerLink = `Termos de Uso e Simulador: ${siteRoot}`;
    const linkWidth = doc.getTextWidth(footerLink);
    doc.setTextColor(37, 99, 235);
    doc.textWithLink(footerLink, 105 - linkWidth / 2, 290, { url: `${siteRoot}termos` });
  }
};

const getFinalY = (doc: jsPDF, fallback = 120): number => {
  return (doc as JsPDFWithAutoTable).lastAutoTable?.finalY ?? fallback;
};

const safeSavePdf = (doc: jsPDF, filename: string) => {
  try {
    const blob = doc.output('blob');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  } catch {
    doc.save(filename);
  }
};

// 1. HOLERITE MENSAL
export const generatePayslipPdf = (result: CalculationResult) => {
  const doc = new jsPDF();
  drawHeader(doc, `HOLERITE SIMULADO ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Salário Base', formatCurrency(result.grossSalary), '-'],
    ...(result.insalubrityValue > 0 ? [['Adicional de Insalubridade', formatCurrency(result.insalubrityValue), '-']] : []),
    ...(result.dangerousnessValue > 0 ? [['Adicional de Periculosidade (30%)', formatCurrency(result.dangerousnessValue), '-']] : []),
    ...(result.familySalary > 0 ? [['Salário-Família', formatCurrency(result.familySalary), '-']] : []),
    ...(result.totalExtras > 0 ? [['Horas Extras / Adicionais', formatCurrency(result.totalExtras), '-']] : []),
    ['INSS', '-', formatCurrency(result.inss)],
    ['IRRF (Imposto de Renda)', '-', formatCurrency(result.irpf)],
    ...(result.alimonyDiscount > 0 ? [['Pensão Alimentícia', '-', formatCurrency(result.alimonyDiscount)]] : []),
    ...(result.transportVoucher > 0 ? [['Vale-Transporte', '-', formatCurrency(result.transportVoucher)]] : []),
    ...(result.healthInsurance > 0 ? [['Plano de Saúde', '-', formatCurrency(result.healthInsurance)]] : []),
    ...(result.otherDiscounts > 0 ? [['Outros Descontos', '-', formatCurrency(result.otherDiscounts)]] : []),
    ...(result.consignedDiscount > 0 ? [['Empréstimo Consignado', '-', formatCurrency(result.consignedDiscount)]] : []),
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Descrição', 'Proventos', 'Descontos']],
    body: tableBody,
    theme: 'striped',
    headStyles: { fillColor: BRAND_PRIMARY, halign: 'center' },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
  });

  const finalY = getFinalY(doc) + 15;
  doc.setFontSize(10);
  doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
  doc.text(`FGTS Mensal (8%): ${formatCurrency(result.fgtsMonthly)}`, 14, finalY);
  doc.text(`Margem Consignável Empréstimo (35%): ${formatCurrency(result.totalConsignableMargin)}`, 14, finalY + 6);
  doc.text(`Margem Disponível p/ Novo Crédito: ${formatCurrency(result.availableConsignableMargin)}`, 14, finalY + 12);
  doc.text(`Margem exclusiva para Cartão (5%): ${formatCurrency(result.cardMargin)}`, 14, finalY + 18);

  doc.setFillColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
  doc.rect(135, finalY - 5, 65, 22, 'F');
  doc.setTextColor(255);
  doc.setFontSize(9);
  doc.text('LÍQUIDO:', 140, finalY + 4);
  doc.setFontSize(14);
  doc.text(formatCurrency(result.finalNetSalary), 196, finalY + 11, { align: 'right' });

  drawFooter(doc);
  safeSavePdf(doc, `Holerite_${ACTIVE_YEAR}_Simulado.pdf`);
};

// 2. DÉCIMO TERCEIRO (13º)
export const generateThirteenthPdf = (result: ThirteenthResult) => {
  const doc = new jsPDF();
  drawHeader(doc, `DÉCIMO TERCEIRO ${ACTIVE_YEAR}`);

  const tableBody = [
    ['13º Salário Bruto Total', formatCurrency(result.totalGross), '-'],
    ...(result.totalExtrasAverage > 0 ? [['Médias (HE/Adicionais inclusas na base)', formatCurrency(result.totalExtrasAverage), '-']] : []),
    ['1ª Parcela (Adiantamento sem descontos)', formatCurrency(result.parcel1.value), '-'],
    ['Desconto INSS (na 2ª Parcela)', '-', formatCurrency(result.parcel2.inss)],
    ['Desconto IRRF (na 2ª Parcela)', '-', formatCurrency(result.parcel2.irpf)],
    ['2ª Parcela (Líquida antes do consignado)', formatCurrency(result.parcel2.value), '-'],
    ...(result.parcel2.consignedDiscount > 0 ? [['Empréstimo Consignado', '-', formatCurrency(result.parcel2.consignedDiscount)]] : []),
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Detalhamento 13º', 'Valores', 'Descontos']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: BRAND_ACCENT },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
  });

  const finalY = getFinalY(doc) + 20;
  doc.setFontSize(14);
  doc.setTextColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
  doc.text(`VALOR TOTAL LÍQUIDO (1ª + 2ª PARCELA): ${formatCurrency(result.finalTotalNet)}`, 105, finalY, { align: 'center' });

  drawFooter(doc);
  safeSavePdf(doc, `Decimo_Terceiro_${ACTIVE_YEAR}.pdf`);
};

// 3. FÉRIAS
export const generateVacationPdf = (result: VacationResult) => {
  const doc = new jsPDF();
  drawHeader(doc, `RECIBO DE FÉRIAS ${ACTIVE_YEAR}`);

  const tableBody = [
    [`Férias Brutas (${result.effectiveDaysTaken} dias)`, formatCurrency(result.vacationGross), '-'],
    ['1/3 Constitucional', formatCurrency(result.vacationThird), '-'],
    ...(result.allowanceGross > 0 ? [[`Abono Pecuniário (${result.effectiveDaysSold} dias)`, formatCurrency(result.allowanceGross), '-']] : []),
    ...(result.allowanceThird > 0 ? [['1/3 Abono Pecuniário', formatCurrency(result.allowanceThird), '-']] : []),
    ...(result.advanceThirteenth > 0 ? [['Adiantamento 13º', formatCurrency(result.advanceThirteenth), '-']] : []),
    ['Desconto INSS', '-', formatCurrency(result.discountInss)],
    ['Desconto IRPF', '-', formatCurrency(result.discountIr)],
    ...(result.consignedDiscount > 0 ? [['Empréstimo Consignado', '-', formatCurrency(result.consignedDiscount)]] : []),
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Proventos de Férias', 'Créditos', 'Débitos']],
    body: tableBody,
    theme: 'striped',
    headStyles: { fillColor: [22, 101, 52] },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
  });

  const finalY = getFinalY(doc) + 15;
  doc.setFontSize(14);
  doc.setTextColor(22, 101, 52);
  doc.text(`LÍQUIDO DE FÉRIAS: ${formatCurrency(result.finalNetVacation)}`, 195, finalY, { align: 'right' });

  drawFooter(doc);
  safeSavePdf(doc, `Ferias_${ACTIVE_YEAR}_Simulado.pdf`);
};

// 4. RESCISÃO (TRCT SIMULADO)
export const generateTerminationPdf = (result: TerminationResult) => {
  const doc = new jsPDF();
  drawHeader(doc, `SIMULAÇÃO DE RESCISÃO ${ACTIVE_YEAR}`);

  const finePercent = Math.round(result.fgtsFineRate * 100);
  const tableBody = [
    ['Saldo de Salário', formatCurrency(result.balanceSalary), '-'],
    ...(result.noticeWarning > 0 || result.noticeDeduction > 0
      ? [['Aviso Prévio', result.noticeWarning > 0 ? formatCurrency(result.noticeWarning) : '-', result.noticeDeduction > 0 ? formatCurrency(result.noticeDeduction) : '-']]
      : []),
    ['13º Salário Proporcional', formatCurrency(result.thirteenthProportional), '-'],
    ['Férias Proporcionais', formatCurrency(result.vacationProportional), '-'],
    ...(result.vacationExpired > 0 ? [['Férias Vencidas', formatCurrency(result.vacationExpired), '-']] : []),
    ['1/3 Constitucional (Prop. + Vencidas)', formatCurrency(result.vacationThird), '-'],
    ...(result.fgtsFine > 0 ? [[`Multa FGTS (${finePercent}% - informativo)`, formatCurrency(result.fgtsFine), '-']] : []),
    ['Desconto INSS (Saldo + 13º)', '-', formatCurrency(result.discountInss)],
    ['Desconto IRRF (Saldo + 13º)', '-', formatCurrency(result.discountIr)],
    ...(result.thirteenthAdvanceDeduction > 0 ? [['Desconto 1ª Parcela 13º', '-', formatCurrency(result.thirteenthAdvanceDeduction)]] : []),
    ...(result.consignedDiscount > 0 ? [['Quitação Empréstimo Consignado', '-', formatCurrency(result.consignedDiscount)]] : []),
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Verba Rescisória', 'Créditos', 'Débitos']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: [153, 27, 27] },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
  });

  const finalY = getFinalY(doc) + 12;
  doc.setFontSize(10);
  doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
  const fgtsLabel = result.canWithdrawFgts
    ? `Total FGTS Disponível para Saque (${Math.round(result.fgtsWithdrawRate * 100)}%): ${formatCurrency(result.finalFgtsToWithdraw)}`
    : `Saldo FGTS Estimado (sem direito a saque na modalidade): ${formatCurrency(result.estimatedFgtsBalance)}`;
  doc.text(fgtsLabel, 14, finalY);

  doc.setFontSize(14);
  doc.setTextColor(153, 27, 27);
  doc.text(`TOTAL LÍQUIDO RESCISÃO (TRCT): ${formatCurrency(result.finalNetTermination)}`, 14, finalY + 14);

  drawFooter(doc);
  safeSavePdf(doc, `Rescisao_${ACTIVE_YEAR}_Simulada.pdf`);
};

// 5. SIMULADOR IRPF
export const generateIrpfPdf = (result: IrpfResult) => {
  const doc = new jsPDF();
  drawHeader(doc, `SIMULADOR IRPF ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Rendimento Tributável Bruto', formatCurrency(result.baseSalary)],
    ['Dedução INSS', formatCurrency(result.inssDeduction)],
    ['Dedução Dependentes', formatCurrency(result.dependentsDeduction)],
    ['Outras Deduções (Pensão/Previdência)', formatCurrency(result.otherDeductionsTotal)],
    ['Base Legal (Com Deduções)', formatCurrency(result.legalBase)],
    ['Base Simplificada (Desc. R$ 607,20)', formatCurrency(result.simplifiedBase)],
    ['Base Aplicada (Mais Vantajosa)', formatCurrency(result.appliedBase)],
    ['Imposto Preliminar (Tabela Progressiva)', formatCurrency(result.preliminaryTax)],
    [`Redutor Oficial ${ACTIVE_YEAR} (Lei nº 15.270/2025)`, `- ${formatCurrency(result.redutor2026)}`],
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Descrição do Cálculo', 'Valores']],
    body: tableBody,
    theme: 'striped',
    headStyles: { fillColor: [45, 10, 80] },
    columnStyles: { 1: { halign: 'right' } },
  });

  const finalY = getFinalY(doc) + 15;

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, finalY, 182, 30, 3, 3, 'F');

  doc.setFontSize(11);
  doc.setTextColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
  doc.text(`ALÍQUOTA EFETIVA: ${result.effectiveRate.toFixed(2)}%`, 20, finalY + 10);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`IMPOSTO DE RENDA FINAL: ${formatCurrency(result.taxValue)}`, 20, finalY + 22);

  drawFooter(doc);
  safeSavePdf(doc, `Simulacao_IRPF_${ACTIVE_YEAR}.pdf`);
};

// 6. COMPARATIVO CLT vs PJ
export const generateComparePdf = (params: {
  grossClt: number;
  cltBenefits: number;
  resultClt: CalculationResult;
  grossPj: number;
  resultPj: PjResult;
  cltAnnualTotal: number;
}) => {
  const { grossClt, cltBenefits, resultClt, grossPj, resultPj, cltAnnualTotal } = params;
  const doc = new jsPDF();
  drawHeader(doc, `COMPARATIVO CLT vs PJ ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Bruto Mensal', formatCurrency(grossClt), formatCurrency(grossPj)],
    ['Impostos Mensais', formatCurrency(resultClt.inss + resultClt.irpf), formatCurrency(resultPj.taxValue)],
    ...(resultPj.proLaboreGross > 0
      ? [['Pró-Labore (28% Fator R)', '-', `${formatCurrency(resultPj.proLaboreGross)} (INSS ${formatCurrency(resultPj.proLaboreInss)})`]]
      : []),
    ['Líquido Mensal Base', formatCurrency(resultClt.finalNetSalary), formatCurrency(resultPj.netMonthly)],
    ['Benefícios + FGTS (Mensal)', formatCurrency(resultClt.fgtsMonthly + cltBenefits), formatCurrency(0)],
    ['Média Líquida Mensal Real (c/ 13º e férias)', formatCurrency(cltAnnualTotal / 12), formatCurrency(resultPj.monthlyAverageReal)],
    ['Total Acumulado Anual', formatCurrency(cltAnnualTotal), formatCurrency(resultPj.annualNet)],
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Rubrica', 'CLT', `PJ (${resultPj.regimeLabel})`]],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: BRAND_PRIMARY },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
  });

  const finalY = getFinalY(doc) + 15;
  const pjWins = resultPj.annualNet > cltAnnualTotal;
  const diffAnnual = Math.abs(resultPj.annualNet - cltAnnualTotal);

  doc.setFontSize(13);
  doc.setTextColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `VEREDITO ANUAL: ${pjWins ? 'PJ' : 'CLT'} gera vantagem de ${formatCurrency(diffAnnual)}/ano`,
    105,
    finalY,
    { align: 'center' }
  );

  drawFooter(doc);
  safeSavePdf(doc, `Comparativo_CLT_PJ_${ACTIVE_YEAR}_${grossClt}.pdf`);
};

// 7. SEGURO-DESEMPREGO
export const generateUnemploymentPdf = (result: UnemploymentResult) => {
  const doc = new jsPDF();
  drawHeader(doc, `SEGURO-DESEMPREGO ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Média dos Últimos Salários', formatCurrency(result.averageSalary)],
    ['Situação de Elegibilidade', result.eligible ? 'Elegível' : 'Não Elegível'],
    ['Quantidade de Parcelas', `${result.parcelsCount} parcelas`],
    [`Valor de Cada Parcela (Tabela ${ACTIVE_YEAR})`, formatCurrency(result.installmentValue)],
    ['Total Estimado do Benefício', formatCurrency(result.totalBenefit)],
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Descrição', 'Resultado']],
    body: tableBody,
    theme: 'striped',
    headStyles: { fillColor: BRAND_PRIMARY },
    columnStyles: { 1: { halign: 'right' } },
  });

  const finalY = getFinalY(doc) + 14;
  doc.setFontSize(10);
  doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
  doc.text(result.reasonMessage, 14, finalY, { maxWidth: 182 });

  drawFooter(doc);
  safeSavePdf(doc, `Seguro_Desemprego_${ACTIVE_YEAR}.pdf`);
};

// 8. HORAS EXTRAS & DSR
export const generateOvertimePdf = (result: OvertimeResult) => {
  const doc = new jsPDF();
  drawHeader(doc, `HORAS EXTRAS E DSR ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Salário-Hora Normal', formatCurrency(result.hourlyRate)],
    ['Horas Extras 50%', formatCurrency(result.value50)],
    ['Horas Extras 100%', formatCurrency(result.value100)],
    [`Adicional Noturno (${result.effectiveNightHours.toFixed(2)}h)`, formatCurrency(result.valueNight)],
    ['Sobreaviso (1/3)', formatCurrency(result.valueStandby)],
    ['Intervalo Interjornada (50%)', formatCurrency(result.valueInterjornada)],
    ['DSR sobre Extras/Adicionais', formatCurrency(result.dsrValue)],
    ['Total Bruto das Extras', formatCurrency(result.totalGrossExtras)],
    ['Desconto Marginal INSS', `- ${formatCurrency(result.additionalInss)}`],
    ['Desconto Marginal IRRF', `- ${formatCurrency(result.additionalIrpf)}`],
    ['Líquido Extra no Bolso', formatCurrency(result.netExtras)],
    ['Reflexo em Férias + 1/3 + 13º + FGTS', formatCurrency(result.fgtsReflection + result.vacationThirdReflection + result.thirteenthReflection)],
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Discriminação', 'Valor']],
    body: tableBody,
    theme: 'striped',
    headStyles: { fillColor: [234, 88, 12] },
    columnStyles: { 1: { halign: 'right' } },
  });

  drawFooter(doc);
  safeSavePdf(doc, `Horas_Extras_${ACTIVE_YEAR}.pdf`);
};

// 9. FGTS & SAQUE-ANIVERSÁRIO
export const generateFgtsPdf = (result: FgtsResult) => {
  const doc = new jsPDF();
  drawHeader(doc, `SIMULADOR FGTS ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Depósito Mensal', formatCurrency(result.monthlyDeposit)],
    ['Total Acumulado de Depósitos', formatCurrency(result.totalDeposited)],
    ['Rendimentos Projetados (TR + Juros)', formatCurrency(result.totalInterestEarned)],
    ['Saldo Projetado Final', formatCurrency(result.projectedBalance)],
    [`Saque-Aniversário Atual (${result.birthdayRatePercent}%)`, formatCurrency(result.birthdayWithdrawalCurrent)],
    ['Saque-Aniversário sobre Saldo Projetado', formatCurrency(result.birthdayWithdrawalProjected)],
    ['Multa 40% (Demissão sem Justa Causa)', formatCurrency(result.fine40Current)],
    ['Total Saque na Rescisão (Saldo + 40%)', formatCurrency(result.terminationTotalWithdraw40)],
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Indicador FGTS', 'Valor']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: [5, 150, 105] },
    columnStyles: { 1: { halign: 'right' } },
  });

  drawFooter(doc);
  safeSavePdf(doc, `Simulacao_FGTS_${ACTIVE_YEAR}.pdf`);
};

// 10. CUSTO DO FUNCIONÁRIO
export const generateEmployerCostPdf = (result: EmployerCostDetailedResult) => {
  const doc = new jsPDF();
  drawHeader(doc, `CUSTO DO FUNCIONÁRIO CLT ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Salário Bruto Mensal', formatCurrency(result.grossSalary)],
    ['INSS Patronal', formatCurrency(result.inssPatronal)],
    ['RAT / SAT', formatCurrency(result.ratValue)],
    ['Outras Entidades (Terceiros / Sistema S)', formatCurrency(result.terceirosValue)],
    ['FGTS Mensal (8%)', formatCurrency(result.fgtsMonthly)],
    ['Provisão Mensal de 13º Salário', formatCurrency(result.provision13th)],
    ['Provisão Mensal de Férias + 1/3', formatCurrency(result.provisionVacationThird)],
    ['Encargos sobre Provisões (13º/Férias)', formatCurrency(result.chargesOnProvisions)],
    ['Reserva Multa 40% FGTS', formatCurrency(result.fgtsFineReserve)],
    ['Benefícios (VT / VR / Saúde)', formatCurrency(result.benefitsTotal)],
    ['Custo Mensal Total da Empresa', formatCurrency(result.totalMonthlyCost)],
    ['Custo Anual Total (12 meses)', formatCurrency(result.totalAnnualCost)],
  ];

  autoTable(doc, {
    startY: 45,
    head: [['Componente do Custo', 'Valor']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: BRAND_PRIMARY },
    columnStyles: { 1: { halign: 'right' } },
  });

  drawFooter(doc);
  safeSavePdf(doc, `Custo_Funcionario_CLT_${ACTIVE_YEAR}.pdf`);
};

export interface WorkSchedule6x1PdfPayload {
  employees: number;
  avgSalary: number;
  scaleLabel: string;
  suggestedShift: string;
  lunchMinutes: number;
  companyOpenDays: number;
  totalWeeklyDemand: number;
  newWeeklyCapacity: number;
  weeklyGapHours: number;
  extraEmployeesNeeded: number;
  currentTeamMonthlyCost: number;
  extraHiringMonthlyCost: number;
  monthlyOvertimeCost: number;
  unitMonthlyCost: number;
  weeklyRows: { group: string; days: string[] }[];
}

export const generateWorkSchedule6x1Pdf = (data: WorkSchedule6x1PdfPayload) => {
  const doc = new jsPDF();
  drawHeader(doc, `SIMULADOR ESCALA 6x1 (${ACTIVE_YEAR})`);

  autoTable(doc, {
    startY: 45,
    head: [['Indicador da Simulação', 'Valor / Resultado']],
    body: [
      ['Funcionários na Escala', `${data.employees} colaboradores`],
      ['Salário Médio Bruto', formatCurrency(data.avgSalary)],
      ['Nova Escala Simulada', data.scaleLabel],
      ['Jornada Diária Sugerida', `${data.suggestedShift} (Almoço: ${data.lunchMinutes} min)`],
      ['Abertura da Empresa', `${data.companyOpenDays} dias/semana`],
      ['Demanda Semanal Atual (6x1)', `${data.totalWeeklyDemand}h/semana`],
      ['Capacidade na Nova Escala', `${data.newWeeklyCapacity}h/semana`],
      ['Déficit Semanal de Horas', `${data.weeklyGapHours}h/semana`],
      ['Reforço Necessário (Contratação)', `${data.extraEmployeesNeeded} vaga(s) (+${formatCurrency(data.extraHiringMonthlyCost)}/mês)`],
      ['Alternativa: Hora Extra 50%', `+${formatCurrency(data.monthlyOvertimeCost)}/mês`],
      ['Custo Unitário com Encargos', formatCurrency(data.unitMonthlyCost)],
      ['Custo Atual da Equipe / Mês', formatCurrency(data.currentTeamMonthlyCost)],
      ['Novo Custo Total com Reforço / Mês', formatCurrency(data.currentTeamMonthlyCost + data.extraHiringMonthlyCost)],
    ],
    theme: 'grid',
    headStyles: { fillColor: BRAND_PRIMARY },
    columnStyles: { 1: { halign: 'right' } },
  });

  const nextY = getFinalY(doc, 140) + 10;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text('Calendário Semanal Sugerido por Turmas (Seg a Dom)', 14, nextY);

  autoTable(doc, {
    startY: nextY + 4,
    head: [['Turma', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']],
    body: data.weeklyRows.map((r) => [r.group, ...r.days]),
    theme: 'grid',
    headStyles: { fillColor: BRAND_PRIMARY },
    styles: { fontSize: 7.5, cellPadding: 2 },
  });

  drawFooter(doc);
  safeSavePdf(doc, `Simulacao_Escala_6x1_${ACTIVE_YEAR}.pdf`);
};

// 12. EXPORTAÇÃO GENÉRICA PARA QUALQUER SIMULADOR
export const generateGenericSimulationPdf = (
  title: string,
  pageUrl: string,
  rows: [string, string][]
) => {
  const doc = new jsPDF();
  const cleanTitle = (title || `Simulação ${ACTIVE_YEAR}`).trim();
  drawHeader(doc, cleanTitle.slice(0, 42).toUpperCase());

  autoTable(doc, {
    startY: 45,
    head: [['Item / Campo', 'Valor / Resultado']],
    body: rows.length > 0 ? rows : [['Simulador', cleanTitle], ['Link', pageUrl]],
    theme: 'striped',
    headStyles: { fillColor: BRAND_PRIMARY },
    columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
    styles: { fontSize: 9, cellPadding: 3 },
  });

  const finalY = getFinalY(doc, 120) + 10;
  doc.setFontSize(8.5);
  doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
  doc.text(`Simulador: ${cleanTitle}`, 14, Math.min(finalY, 268));
  doc.text(`Link direto: ${pageUrl}`, 14, Math.min(finalY + 5, 273));

  drawFooter(doc);
  const slug = cleanTitle
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 32);
  safeSavePdf(doc, `Simulacao_${slug || 'Resultado'}_${ACTIVE_YEAR}.pdf`);
};
