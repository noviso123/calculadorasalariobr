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

// Logo do site (public/icon-192.png, 192x192, 728 bytes) embutida como base64.
// O PNG tem fundo sólido #1e3a8a — exatamente BRAND_PRIMARY — por isso é
// desenhado direto sobre a faixa do cabeçalho: o quadrado azul some na faixa
// e só aparece o glifo branco da calculadora. Não usar chip branco aqui:
// o glifo branco sumiria no fundo branco.
const LOGO_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAACn0lEQVR42u3asQkFIRBAQSuxkKvGeuzDJi/RCowURXYOXrzgOsn/pvzVLkUtOQQBIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEwyffeBwAAAAAAAAAAAAAAAAAAAAAAAACwD4Cf8uwGANkNALIbAGQ3AMhuAJDdRAZQ2q/NAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACC7AUB2A4DsBgDZDQCyGwBkNwDIbgCQ3QAguwFAdgOAAHDIAsAhCwCHLAACHPLKZx4AAJgHAADmAQCAeQAAYB4AAJgHAADmAQCAeQAAYB4AAAAAAAAAAAAAAAAAAAAAXoN6DQoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHYDgKcQnkIAAAAAALiQAADgQgIAgAsJAAAuJAAAuJAAAOBCAgCACwkAAC4kAAC4kAAA4EICAIALCQAAshsAZDcAyG4AkN0AILsBQHYDgABwyALAIQsAhywAPIXwFAIAAMwDAADzAADAPAAAMA8AAMwDAADzAADAPAAAMA8AAMwDAADzAADAPAAAMA8ALw69BgXAIQMAgEMGAACHDAAAAAAAAAAAAAAAAAAAAAAAAAAAwIl/N313PgAAAAAAAAAAAAAAAAAAAAAAAAAACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkAAeAQFLkBquj3pNCauDwAAAAASUVORK5CYII=';

const drawHeader = (doc: jsPDF, title: string) => {
  doc.setFillColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
  doc.rect(0, 0, 210, 35, 'F');

  // Logo à esquerda (22x22 mm, centralizada na faixa de 35 mm). O fundo do
  // ícone é o mesmo azul da faixa, então só o glifo branco aparece.
  try {
    doc.addImage(LOGO_DATA_URL, 'PNG', 10, 6.5, 22, 22);
  } catch {
    // Sem a logo o cabeçalho continua válido — nunca quebrar o PDF por ela.
  }

  // Título com tamanho dinâmico: reduz a fonte até caber (máx. 148 mm, para
  // não colidir com a logo), em vez de cortar o texto.
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  let titleFontSize = 22;
  doc.setFontSize(titleFontSize);
  while (titleFontSize > 10 && doc.getTextWidth(title) > 148) {
    titleFontSize -= 1;
    doc.setFontSize(titleFontSize);
  }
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
    doc.text(`Página ${i} de ${pageCount}`, 196, 277, { align: 'right' });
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

// Garante espaço vertical para um bloco: se não couber na página atual,
// abre uma nova página e retorna o Y inicial dela (abaixo do cabeçalho).
const ensureSpace = (doc: jsPDF, y: number, needed: number): number => {
  if (y + needed > 272) {
    doc.addPage();
    return 45;
  }
  return y;
};

const formatPrintTime = (hours: number, minutes: number): string =>
  `${hours}h${String(minutes).padStart(2, '0')}m`;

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
// A pensão (`result.alimonyDiscount`, informada pela view) é descontada do
// total líquido, como na tela — sem ela o PDF imprimia um total maior que o
// exibido. `buildThirteenthPdf` existe para os testes inspecionarem o
// documento; `generateThirteenthPdf` é o caminho público (download).
export const buildThirteenthPdf = (result: ThirteenthResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `DÉCIMO TERCEIRO ${ACTIVE_YEAR}`);

  const alimony = Math.max(0, result.alimonyDiscount ?? 0);
  const totalNetWithAlimony = Math.max(0, result.finalTotalNet - alimony);

  const tableBody = [
    ['13º Salário Bruto Total', formatCurrency(result.totalGross), '-'],
    ...(result.totalExtrasAverage > 0 ? [['Médias (HE/Adicionais inclusas na base)', formatCurrency(result.totalExtrasAverage), '-']] : []),
    ['1ª Parcela (Adiantamento sem descontos)', formatCurrency(result.parcel1.value), '-'],
    ['Desconto INSS (na 2ª Parcela)', '-', formatCurrency(result.parcel2.inss)],
    ['Desconto IRRF (na 2ª Parcela)', '-', formatCurrency(result.parcel2.irpf)],
    ['2ª Parcela (Líquida antes do consignado)', formatCurrency(result.parcel2.value), '-'],
    ...(result.parcel2.consignedDiscount > 0 ? [['Empréstimo Consignado', '-', formatCurrency(result.parcel2.consignedDiscount)]] : []),
    ...(alimony > 0 ? [['Pensão Alimentícia', '-', formatCurrency(alimony)]] : []),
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
  doc.text(`VALOR TOTAL LÍQUIDO (1ª + 2ª PARCELA): ${formatCurrency(totalNetWithAlimony)}`, 105, finalY, { align: 'center' });

  drawFooter(doc);
  return doc;
};

export const generateThirteenthPdf = (result: ThirteenthResult) => {
  const doc = buildThirteenthPdf(result);
  safeSavePdf(doc, `Decimo_Terceiro_${ACTIVE_YEAR}.pdf`);
};

// 3. FÉRIAS
// A pensão (`result.alimonyDiscount`, informada pela view) é descontada do
// líquido, como na tela. `buildVacationPdf` existe para os testes
// inspecionarem o documento; `generateVacationPdf` é o caminho público.
export const buildVacationPdf = (result: VacationResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `RECIBO DE FÉRIAS ${ACTIVE_YEAR}`);

  const alimony = Math.max(0, result.alimonyDiscount ?? 0);
  const finalNetWithAlimony = Math.max(0, result.finalNetVacation - alimony);

  const tableBody = [
    [`Férias Brutas (${result.effectiveDaysTaken} dias)`, formatCurrency(result.vacationGross), '-'],
    ['1/3 Constitucional', formatCurrency(result.vacationThird), '-'],
    ...(result.allowanceGross > 0 ? [[`Abono Pecuniário (${result.effectiveDaysSold} dias)`, formatCurrency(result.allowanceGross), '-']] : []),
    ...(result.allowanceThird > 0 ? [['1/3 Abono Pecuniário', formatCurrency(result.allowanceThird), '-']] : []),
    ...(result.advanceThirteenth > 0 ? [['Adiantamento 13º', formatCurrency(result.advanceThirteenth), '-']] : []),
    ['Desconto INSS', '-', formatCurrency(result.discountInss)],
    ['Desconto IRPF', '-', formatCurrency(result.discountIr)],
    ...(result.consignedDiscount > 0 ? [['Empréstimo Consignado', '-', formatCurrency(result.consignedDiscount)]] : []),
    ...(alimony > 0 ? [['Pensão Alimentícia', '-', formatCurrency(alimony)]] : []),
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
  doc.text(`LÍQUIDO DE FÉRIAS: ${formatCurrency(finalNetWithAlimony)}`, 195, finalY, { align: 'right' });

  drawFooter(doc);
  return doc;
};

export const generateVacationPdf = (result: VacationResult) => {
  const doc = buildVacationPdf(result);
  safeSavePdf(doc, `Ferias_${ACTIVE_YEAR}_Simulado.pdf`);
};

// 4. RESCISÃO (TRCT SIMULADO)
// A multa do FGTS NÃO entra na tabela do TRCT: ela é depositada na conta
// FGTS, não compõe o líquido rescisório (antes ela ficava na coluna de
// Créditos e a soma da tabela não fechava com o total declarado). Ela aparece
// no bloco separado "Detalhamento FGTS", como na tela. A pensão
// (`result.alimonyDiscount`, informada pela view) é descontada do total
// líquido, como na tela. `buildTerminationPdf` existe para os testes
// inspecionarem o documento; `generateTerminationPdf` é o caminho público.
export const buildTerminationPdf = (result: TerminationResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `SIMULAÇÃO DE RESCISÃO ${ACTIVE_YEAR}`);

  const alimony = Math.max(0, result.alimonyDiscount ?? 0);
  const finalNetWithAlimony = Math.max(0, result.finalNetTermination - alimony);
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
    ['Desconto INSS (Saldo + 13º)', '-', formatCurrency(result.discountInss)],
    ['Desconto IRRF (Saldo + 13º)', '-', formatCurrency(result.discountIr)],
    ...(result.thirteenthAdvanceDeduction > 0 ? [['Desconto 1ª Parcela 13º', '-', formatCurrency(result.thirteenthAdvanceDeduction)]] : []),
    ...(alimony > 0 ? [['Pensão Alimentícia', '-', formatCurrency(alimony)]] : []),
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

  // Detalhamento FGTS (fora do TRCT): saldo, multa e total em conta — o
  // mesmo bloco da tela. A linha de saque só aparece quando há direito a
  // saque; sem ele, o saldo já está no bloco acima.
  let y = ensureSpace(doc, getFinalY(doc) + 12, 55);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(153, 27, 27);
  doc.text('Detalhamento FGTS', 14, y);
  y += 7;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
  doc.text(`Saldo de Depósitos: ${formatCurrency(result.estimatedFgtsBalance)}`, 14, y);
  y += 6;
  if (result.fgtsFine > 0) {
    doc.text(`Multa FGTS (${finePercent}%): ${formatCurrency(result.fgtsFine)}`, 14, y);
    y += 6;
  }
  doc.setFont('helvetica', 'bold');
  doc.text(`Total em Conta FGTS: ${formatCurrency(result.totalFgts)}`, 14, y);
  doc.setFont('helvetica', 'normal');
  y += 6;
  if (result.totalFgtsDeduction > 0) {
    doc.text(`(-) Amortização Empréstimo: - ${formatCurrency(result.totalFgtsDeduction)}`, 14, y);
    y += 6;
  }
  if (result.canWithdrawFgts) {
    doc.text(
      `Total FGTS Disponível para Saque (${Math.round(result.fgtsWithdrawRate * 100)}%): ${formatCurrency(result.finalFgtsToWithdraw)}`,
      14,
      y
    );
    y += 6;
  }

  y += 8;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(153, 27, 27);
  doc.text(`TOTAL LÍQUIDO RESCISÃO (TRCT): ${formatCurrency(finalNetWithAlimony)}`, 14, y);

  drawFooter(doc);
  return doc;
};

export const generateTerminationPdf = (result: TerminationResult) => {
  const doc = buildTerminationPdf(result);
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
// A pensão (`result.alimonyDiscount`, informada pela view) é descontada do
// líquido de extras, como na tela. `buildOvertimePdf` existe para os testes
// inspecionarem o documento; `generateOvertimePdf` é o caminho público.
export const buildOvertimePdf = (result: OvertimeResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `HORAS EXTRAS E DSR ${ACTIVE_YEAR}`);

  const alimony = Math.max(0, result.alimonyDiscount ?? 0);
  const netExtrasWithAlimony = Math.max(0, result.netExtras - alimony);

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
    ...(alimony > 0 ? [['Pensão Alimentícia sobre Extras', `- ${formatCurrency(alimony)}`]] : []),
    ['Líquido Extra no Bolso', formatCurrency(netExtrasWithAlimony)],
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
  return doc;
};

export const generateOvertimePdf = (result: OvertimeResult) => {
  const doc = buildOvertimePdf(result);
  safeSavePdf(doc, `Horas_Extras_${ACTIVE_YEAR}.pdf`);
};

// 9. FGTS & SAQUE-ANIVERSÁRIO
// O rótulo do saque-aniversário atual NÃO traz alíquota: `birthdayRatePercent`
// é a alíquota da faixa do saldo projetado, enquanto o valor ao lado
// (`birthdayWithdrawalCurrent`) foi calculado na faixa do saldo atual —
// quando os saldos caem em faixas diferentes o rótulo mentia (ex.: "(15%)"
// ao lado de um valor calculado a 30%). A tela mostra o valor sem %; o PDF
// faz o mesmo. `buildFgtsPdf` existe para os testes inspecionarem o
// documento; `generateFgtsPdf` é o caminho público.
export const buildFgtsPdf = (result: FgtsResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `SIMULADOR FGTS ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Depósito Mensal', formatCurrency(result.monthlyDeposit)],
    ['Total Acumulado de Depósitos', formatCurrency(result.totalDeposited)],
    ['Rendimentos Projetados (TR + Juros)', formatCurrency(result.totalInterestEarned)],
    ['Saldo Projetado Final', formatCurrency(result.projectedBalance)],
    ['Saque-Aniversário Atual', formatCurrency(result.birthdayWithdrawalCurrent)],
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
  return doc;
};

export const generateFgtsPdf = (result: FgtsResult) => {
  const doc = buildFgtsPdf(result);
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

// 11. CUSTO DE IMPRESSÃO 3D (ORÇAMENTO)
// Os números vêm prontos do `sim` da view — nada é recalculado aqui.
// `suggestedPrice` já é o preço final (com desconto aplicado, se houver);
// `originalSuggestedPrice` é o preço sugerido antes do desconto.
export interface Print3DSimulationData {
  totalPrintHours: number;
  effectiveGrams: number;
  materialCost: number;
  kwhUsed: number;
  energyCost: number;
  depreciationCost: number;
  maintenanceCost: number;
  laborCost: number;
  failureReserve: number;
  totalProductionCost: number;
  suggestedPrice: number;
  originalSuggestedPrice: number;
  marketplaceFeeValue: number;
  taxValue: number;
  netProfitValue: number;
  realNetMarginPct: number;
  markupMultiplier: number;
  breakEvenPrice: number;
}

export interface Print3DInputsData {
  printerName: string;
  itemName: string;
  quantity: number;
  filamentPricePerKg: number;
  partWeightGrams: number;
  wastePercent: number;
  printHours: number;
  printMinutes: number;
  printerWatts: number;
  kwhPrice: number;
  printerPrice: number;
  printerLifespanHours: number;
  maintenancePerHour: number;
  failureRatePercent: number;
  laborMinutes: number;
  laborHourlyRate: number;
  packagingCost: number;
  marketplaceFeePercent: number;
  taxPercent: number;
  desiredProfitPercent: number;
  discountPercent: number;
}

const truncateText = (text: string, maxLength: number): string =>
  text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;

export const buildPrint3DPdf = (sim: Print3DSimulationData, inputs: Print3DInputsData): jsPDF => {
  const doc = new jsPDF();
  const qty = Math.max(1, Math.floor(inputs.quantity) || 1);
  const hasLot = qty > 1;
  const lot = (v: number) => v * qty;
  const money = (v: number) => formatCurrency(v);

  drawHeader(doc, `CUSTO DE IMPRESSÃO 3D ${ACTIVE_YEAR}`);

  // Identificação da peça / impressora / quantidade / tempo.
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
  doc.text(`Peça: ${truncateText(inputs.itemName, 95)}`, 14, 42, { maxWidth: 182 });
  doc.text(
    `Impressora: ${truncateText(inputs.printerName, 60)}  ·  Quantidade: ${qty} un.  ·  Tempo estimado: ${formatPrintTime(inputs.printHours, inputs.printMinutes)} por unidade`,
    14,
    47,
    { maxWidth: 182 }
  );

  // (a) Composição do custo — unitário e, quando há lote, total do lote.
  const costHead = hasLot
    ? [['Composição do custo', 'Unitário', `Total do lote (${qty} un.)`]]
    : [['Composição do custo', 'Valor']];
  const costRow = (label: string, value: number): string[] =>
    hasLot ? [label, money(value), money(lot(value))] : [label, money(value)];
  autoTable(doc, {
    startY: 53,
    head: costHead,
    body: [
      costRow(`Material (Filamento/Resina) — ${sim.effectiveGrams.toFixed(1)}g c/ perdas`, sim.materialCost),
      costRow(`Energia elétrica — ${sim.kwhUsed.toFixed(2).replace('.', ',')} kWh`, sim.energyCost),
      costRow('Depreciação da impressora', sim.depreciationCost),
      costRow('Manutenção e insumos', sim.maintenanceCost),
      costRow(`Mão de obra / pós-processamento (${inputs.laborMinutes} min)`, sim.laborCost),
      costRow('Embalagem / etiqueta', inputs.packagingCost),
      costRow(`Reserva para falhas (${inputs.failureRatePercent}%)`, sim.failureReserve),
    ],
    foot: [
      hasLot
        ? ['Custo total de produção', money(sim.totalProductionCost), money(lot(sim.totalProductionCost))]
        : ['Custo total de produção', money(sim.totalProductionCost)],
    ],
    theme: 'grid',
    headStyles: { fillColor: BRAND_PRIMARY },
    footStyles: { fillColor: BRAND_PRIMARY, textColor: 255, fontStyle: 'bold' },
    columnStyles: hasLot ? { 1: { halign: 'right' }, 2: { halign: 'right' } } : { 1: { halign: 'right' } },
  });

  // (f) Gráfico de barras da composição do custo (retângulos nativos).
  let y = getFinalY(doc) + 8;
  const chartItems: [string, number][] = [
    ['Material', sim.materialCost],
    ['Energia', sim.energyCost],
    ['Depreciação', sim.depreciationCost],
    ['Manutenção', sim.maintenanceCost],
    ['Mão de obra', sim.laborCost],
    ['Embalagem', inputs.packagingCost],
    ['Reserva p/ falhas', sim.failureReserve],
  ];
  const maxCost = Math.max(...chartItems.map(([, v]) => v), 0);
  if (maxCost > 0) {
    y = ensureSpace(doc, y, 14 + chartItems.length * 7.5);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
    doc.text('Composição do custo por peça', 14, y);
    y += 7;
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    for (const [label, value] of chartItems) {
      doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
      doc.text(label, 14, y + 3.5);
      const barWidth = (value / maxCost) * 100;
      if (barWidth > 0) {
        doc.setFillColor(BRAND_ACCENT[0], BRAND_ACCENT[1], BRAND_ACCENT[2]);
        doc.rect(72, y, Math.max(barWidth, 0.8), 5, 'F');
      }
      doc.setTextColor(15, 23, 42);
      doc.text(money(value), 196, y + 3.5, { align: 'right' });
      y += 7.5;
    }
    y += 2;
  }

  // (b) Formação do preço de venda.
  y = ensureSpace(doc, y, 30);
  const priceHead = hasLot
    ? [['Formação do preço de venda', 'Unitário', `Total do lote (${qty} un.)`]]
    : [['Formação do preço de venda', 'Valor']];
  const priceRow = (label: string, value: string, lotValue?: string): string[] =>
    hasLot ? [label, value, lotValue ?? value] : [label, value];
  const priceBody: string[][] = [
    priceRow('Custo total de produção', money(sim.totalProductionCost), money(lot(sim.totalProductionCost))),
    priceRow(
      `Taxa do marketplace / cartão (${inputs.marketplaceFeePercent}%)`,
      money(sim.marketplaceFeeValue),
      money(lot(sim.marketplaceFeeValue))
    ),
    priceRow(`Impostos (${inputs.taxPercent}%)`, money(sim.taxValue), money(lot(sim.taxValue))),
    priceRow(
      `Lucro líquido (${sim.realNetMarginPct.toFixed(1).replace('.', ',')}%)`,
      money(sim.netProfitValue),
      money(lot(sim.netProfitValue))
    ),
    priceRow('Preço de equilíbrio (lucro zero)', money(sim.breakEvenPrice), money(lot(sim.breakEvenPrice))),
    priceRow('Markup sobre o custo', `${sim.markupMultiplier.toFixed(2).replace('.', ',')}x`, '—'),
  ];
  if (inputs.discountPercent > 0) {
    priceBody.push(
      priceRow('Preço sugerido (sem desconto)', money(sim.originalSuggestedPrice), money(lot(sim.originalSuggestedPrice)))
    );
  }
  autoTable(doc, {
    startY: y,
    head: priceHead,
    body: priceBody,
    foot: [
      hasLot
        ? [
            inputs.discountPercent > 0 ? `Preço final sugerido (com ${inputs.discountPercent}% OFF)` : 'Preço de venda sugerido',
            money(sim.suggestedPrice),
            money(lot(sim.suggestedPrice)),
          ]
        : [
            inputs.discountPercent > 0 ? `Preço final sugerido (com ${inputs.discountPercent}% OFF)` : 'Preço de venda sugerido',
            money(sim.suggestedPrice),
          ],
    ],
    theme: 'grid',
    headStyles: { fillColor: BRAND_PRIMARY },
    footStyles: { fillColor: BRAND_PRIMARY, textColor: 255, fontStyle: 'bold' },
    columnStyles: hasLot ? { 1: { halign: 'right' }, 2: { halign: 'right' } } : { 1: { halign: 'right' } },
  });

  // (c) Caixa de destaque — lucro líquido e margem real.
  let boxY = getFinalY(doc) + 12;
  boxY = ensureSpace(doc, boxY, 32);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, boxY, 182, 30, 3, 3, 'F');
  doc.setFontSize(11);
  doc.setTextColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `LUCRO LÍQUIDO POR PEÇA: ${money(sim.netProfitValue)}  (margem real ${sim.realNetMarginPct.toFixed(1).replace('.', ',')}%)`,
    20,
    boxY + 11
  );
  doc.setFontSize(13);
  if (hasLot) {
    doc.text(`LUCRO LÍQUIDO DO LOTE (${qty} un.): ${money(lot(sim.netProfitValue))}`, 20, boxY + 22);
  } else {
    doc.text(`PREÇO DE VENDA SUGERIDO: ${money(sim.suggestedPrice)}`, 20, boxY + 22);
  }

  // (d) Parâmetros da simulação — os dados digitados, para o PDF ser
  // reproduzível como orçamento.
  let paramsY = boxY + 30 + 10;
  paramsY = ensureSpace(doc, paramsY, 20);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
  doc.text('Parâmetros da simulação', 14, paramsY);
  autoTable(doc, {
    startY: paramsY + 4,
    head: [['Parâmetro', 'Valor informado']],
    body: [
      ['Impressora', inputs.printerName],
      ['Peça', inputs.itemName],
      ['Quantidade', `${qty} un.`],
      ['Preço do filamento/resina', `${money(inputs.filamentPricePerKg)}/kg`],
      ['Peso da peça', `${inputs.partWeightGrams} g`],
      ['Perda / suportes', `${inputs.wastePercent}%`],
      ['Peso efetivo (c/ perdas)', `${sim.effectiveGrams.toFixed(1).replace('.', ',')} g`],
      [
        'Tempo de impressão',
        `${formatPrintTime(inputs.printHours, inputs.printMinutes)} (${sim.totalPrintHours.toFixed(2).replace('.', ',')} h)`,
      ],
      ['Potência da impressora', `${inputs.printerWatts} W`],
      ['Consumo de energia', `${sim.kwhUsed.toFixed(2).replace('.', ',')} kWh`],
      ['Tarifa de energia', `${money(inputs.kwhPrice)}/kWh`],
      ['Preço da impressora', money(inputs.printerPrice)],
      ['Vida útil da impressora', `${inputs.printerLifespanHours} h`],
      ['Manutenção', `${money(inputs.maintenancePerHour)}/h`],
      ['Taxa de falha', `${inputs.failureRatePercent}%`],
      ['Mão de obra', `${inputs.laborMinutes} min a ${money(inputs.laborHourlyRate)}/h`],
      ['Embalagem / etiqueta', money(inputs.packagingCost)],
      ['Taxa do marketplace / cartão', `${inputs.marketplaceFeePercent}%`],
      ['Impostos', `${inputs.taxPercent}%`],
      ['Margem de lucro desejada', `${inputs.desiredProfitPercent}%`],
      ['Desconto aplicado', `${inputs.discountPercent}%`],
    ],
    theme: 'striped',
    headStyles: { fillColor: BRAND_PRIMARY },
    columnStyles: { 1: { halign: 'right' } },
    styles: { fontSize: 9 },
  });

  drawFooter(doc);
  return doc;
};

export const generatePrint3DPdf = (sim: Print3DSimulationData, inputs: Print3DInputsData) => {
  const doc = buildPrint3DPdf(sim, inputs);
  safeSavePdf(doc, `Custo_Impressao_3D_${ACTIVE_YEAR}.pdf`);
};

// 11. FERIADOS NACIONAIS, ESTADUAIS E MUNICIPAIS
export interface HolidayPdfItem {
  date: string;
  weekday: string;
  name: string;
  type: string;
  cltRule: string;
}

export const buildHolidaysPdf = (holidays: HolidayPdfItem[], scopeLabel: string): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `FERIADOS ${ACTIVE_YEAR}`);

  // Escopo exato da lista (UF/cidade + categoria + busca), para o documento
  // dizer o que a tela mostrava — o escopo sumia na impressão antiga.
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
  const scopeLines = doc.splitTextToSize(`Escopo: ${scopeLabel}`, 182);
  doc.text(scopeLines, 14, 42);
  const countY = 42 + scopeLines.length * 5 + 2;
  doc.text(
    holidays.length === 1 ? '1 feriado listado' : `${holidays.length} feriados listados`,
    14,
    countY
  );

  if (holidays.length === 0) {
    doc.setFontSize(10);
    doc.text('Nenhum feriado encontrado para esse filtro.', 14, countY + 12);
  } else {
    autoTable(doc, {
      startY: countY + 6,
      head: [['Data', 'Dia', 'Feriado', 'Tipo', 'Regra CLT']],
      body: holidays.map((h) => [h.date, h.weekday, h.name, h.type, h.cltRule]),
      theme: 'striped',
      headStyles: { fillColor: BRAND_PRIMARY },
      styles: { fontSize: 8.5, cellPadding: 3 },
      columnStyles: {
        // Data e Dia com largura fixa para a data nunca partir no meio
        // ("01/01/202" + "6" em duas linhas); Feriado e Regra CLT dividem
        // o restante — nomes e regras longas quebram entre palavras, o que
        // é legível numa célula de tabela.
        0: { cellWidth: 24 },
        1: { cellWidth: 26 },
        2: { cellWidth: 52 },
        3: { cellWidth: 30 },
      },
    });
  }

  drawFooter(doc);
  return doc;
};

export const generateHolidaysPdf = (
  holidays: HolidayPdfItem[],
  scopeLabel: string,
  filenameSuffix = 'nacional'
) => {
  const doc = buildHolidaysPdf(holidays, scopeLabel);
  const slug = (filenameSuffix || 'nacional')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 32);
  safeSavePdf(doc, `Feriados_${slug || 'nacional'}_${ACTIVE_YEAR}.pdf`);
};

// 12. EXPORTAÇÃO GENÉRICA PARA QUALQUER SIMULADOR
export const buildGenericSimulationPdf = (
  title: string,
  pageUrl: string,
  rows: [string, string][]
): jsPDF => {
  const doc = new jsPDF();
  const cleanTitle = (title || `Simulação ${ACTIVE_YEAR}`).trim();
  drawHeader(doc, cleanTitle.toUpperCase());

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
  return doc;
};

export const generateGenericSimulationPdf = (
  title: string,
  pageUrl: string,
  rows: [string, string][]
) => {
  const doc = buildGenericSimulationPdf(title, pageUrl, rows);
  const cleanTitle = (title || `Simulação ${ACTIVE_YEAR}`).trim();
  const slug = cleanTitle
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 32);
  safeSavePdf(doc, `Simulacao_${slug || 'Resultado'}_${ACTIVE_YEAR}.pdf`);
};
