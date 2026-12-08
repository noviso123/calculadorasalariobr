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
import { buildTerminationComparison } from '../data/terminationComparison';
import { ACTIVE_YEAR, DEDUCTION_PER_DEPENDENT, FAMILY_SALARY_VALUE } from '../config/taxConstants';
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

// ---------------------------------------------------------------------------
// Guard central contra NaN/undefined (A2) — LOCAL ao PDF. `formatCurrency`
// é usado pelo site inteiro (62 views) e o `Intl.NumberFormat` formata NaN
// como "R$ NaN"; por isso o guard vive aqui, não em `formatters.ts`.
// Todo valor monetário do documento passa por `pdfMoney`: não-finito vira
// "R$ 0,00", nunca "NaN". `pdfDecimal` faz o mesmo para os decimais
// exibidos com `toFixed` (alíquota, horas, gramas etc.), no padrão pt-BR.
// ---------------------------------------------------------------------------
const safeNum = (v: number | undefined | null, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;

const pdfMoney = (v: number | undefined | null): string => formatCurrency(safeNum(v));

// Decimal no padrão pt-BR ("93,5"); não-finito vira zero formatado.
const pdfDecimal = (v: number | undefined | null, digits = 2): string =>
  safeNum(v).toFixed(digits).replace('.', ',');

// ---------------------------------------------------------------------------
// Nomes de arquivo centralizados (I9). Um único ponto que aplica
// ACTIVE_YEAR uma única vez (como segmento — se já estiver presente, não
// duplica), arredonda valores numéricos (nunca "5500.5" ou "NaN" no nome) e
// colapsa `_` repetidos / de borda. Quem precisa do ano no MEIO do nome
// (ex.: `Holerite_2026_Simulado`) passa ACTIVE_YEAR como parte; quem quer o
// ano no FIM pode omiti-lo — o helper acrescenta.
// ---------------------------------------------------------------------------
const slugify = (text: string, maxLength = 32): string =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/gi, '_')
    .slice(0, maxLength)
    .replace(/^_+|_+$/g, '');

export const pdfFilename = (...parts: (string | number | undefined | null)[]): string => {
  const year = String(ACTIVE_YEAR);
  const joined = parts
    .map((part) => {
      if (part === undefined || part === null) return '';
      if (typeof part === 'number') return Number.isFinite(part) ? String(Math.round(part)) : '';
      return part;
    })
    .join('_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  const base = joined || 'Simulacao';
  // O ano entra uma única vez: se já aparece como segmento, não acrescenta.
  const hasYear = new RegExp(`(^|_)${year}(_|$)`).test(base);
  return `${base}${hasYear ? '' : `_${year}`}.pdf`;
};

// ---------------------------------------------------------------------------
// Guarda de rodapé para TODAS as tabelas (A1/M4). A margem inferior (~25 mm)
// impede que a última linha da tabela invada a zona do rodapé (y=277–290);
// `rowPageBreak: 'avoid'` impede que uma linha seja cortada ao meio na
// quebra de página. É o equivalente, na jspdf-autotable v5 instalada, do
// antigo `rowSplit: false` — a v5 não tem mais essa opção (o valor passado
// seria ignorado em silêncio). Espalhar em todo `autoTable` do arquivo —
// não há `autoTable` fora dele.
// ---------------------------------------------------------------------------
const TABLE_PAGE_GUARD = {
  margin: { bottom: 25 },
  rowPageBreak: 'avoid',
} as const;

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

  // Título com tamanho dinâmico: reduz a fonte até caber em até 2 linhas
  // dentro da largura útil. A largura útil é 138 mm — o título é centralizado
  // em x=105 e precisa começar no mínimo em x=36, para não invadir a logo
  // (x=10..32). Só reduzir a fonte (como antes, até 10 pt) não bastava: um
  // título de 76 caracteres ainda media ~174 mm a 10 pt e começava por trás
  // da logo. Se nem a 10 pt couber em 2 linhas, o texto é cortado com "…".
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  const TITLE_MAX_WIDTH = 138;
  const TITLE_MAX_LINES = 2;
  let titleFontSize = 22;
  doc.setFontSize(titleFontSize);
  let titleLines = doc.splitTextToSize(title, TITLE_MAX_WIDTH);
  while (titleFontSize > 10 && titleLines.length > TITLE_MAX_LINES) {
    titleFontSize -= 1;
    doc.setFontSize(titleFontSize);
    titleLines = doc.splitTextToSize(title, TITLE_MAX_WIDTH);
  }
  if (titleLines.length > TITLE_MAX_LINES) {
    let cut = title;
    while (cut.length > 1) {
      cut = cut.slice(0, -1);
      titleLines = doc.splitTextToSize(`${cut}…`, TITLE_MAX_WIDTH);
      if (titleLines.length <= TITLE_MAX_LINES) break;
    }
    titleLines = doc.splitTextToSize(`${cut}…`, TITLE_MAX_WIDTH).slice(0, TITLE_MAX_LINES);
  }
  doc.text(titleLines, 105, titleLines.length > 1 ? 14 : 18, { align: 'center' });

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
  `${safeNum(hours)}h${String(safeNum(minutes)).padStart(2, '0')}m`;

const REVOKE_DELAY_MS = 60000;

// iOS Safari ignora o atributo `download` em blob URL (e webviews in-app
// podem bloquear blob por completo): o download por âncora é fire-and-
// forget e a falha é indetectável. A detecção é por capacidade — o
// `download` não existe no protótipo da âncora nesses ambientes.
const supportsDownloadAttribute = (): boolean => {
  try {
    return 'download' in document.createElement('a');
  } catch {
    return false;
  }
};

// Download por âncora + blob URL. O `revokeObjectURL` alongado (60 s, o
// mesmo do "Imprimir / PDF") dá tempo de o navegador iniciar o download
// mesmo em dispositivos lentos — 1,5 s era curto e arbitrário.
const downloadViaAnchor = (doc: jsPDF, filename: string): void => {
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
};

// Abre o PDF em nova aba para visualização/impressão; se o navegador
// bloquear a aba, baixa o arquivo como fallback. Mesmo padrão usado pelo
// "Imprimir / PDF" das 4 views — extraído para cá para não duplicar o
// `window.open` + fallback em cada handler. Exportado para os testes e
// para o `safeSavePdf` (caminho sem suporte a `download`).
export const openPdfInNewTab = (doc: jsPDF, downloadFallback: () => void): void => {
  const url = URL.createObjectURL(doc.output('blob'));
  const opened = window.open(url, '_blank', 'noopener');
  if (opened) {
    setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
  } else {
    URL.revokeObjectURL(url);
    downloadFallback();
  }
};

// Salva o PDF e informa se a entrega foi iniciada (M8/M9). Retorna `true`
// quando o download foi disparado ou o PDF foi aberto em nova aba, e
// `false` só quando nem o caminho principal nem o fallback `doc.save()`
// conseguiram rodar — nesse caso o chamador (hook genérico) mostra o erro
// ao usuário em vez de falhar em silêncio. O clique na âncora continua
// fire-and-forget por limitação do navegador: não há como confirmar que o
// arquivo chegou ao disco, só que o mecanismo foi acionado sem exceção.
export const safeSavePdf = (doc: jsPDF, filename: string): boolean => {
  try {
    if (!supportsDownloadAttribute()) {
      // iOS Safari / webview: `download` é ignorado em blob URL — abrir o
      // PDF em nova aba deixa o usuário salvar/compartilhar de lá.
      openPdfInNewTab(doc, () => downloadViaAnchor(doc, filename));
      return true;
    }
    downloadViaAnchor(doc, filename);
    return true;
  } catch {
    try {
      doc.save(filename);
      return true;
    } catch {
      return false;
    }
  }
};

// ---------------------------------------------------------------------------
// Separação salário-família × dependentes de IRPF (holerite). A contagem
// elegível do salário-família vem do eco `familySalaryDependents` do
// resultado — o serviço só o preenche quando o teto e o
// `includeFamilySalary` permitem; se o eco vier zerado mas houver valor
// (fixture manual, dado antigo), ela é derivada da cota, pois o valor é
// sempre um múltiplo inteiro da cota vigente. A contagem de IRPF é derivada
// da dedução aplicada (R$ 189,59 por dependente), pois o resultado não
// carrega a contagem de IRPF. Nenhum valor é recalculado aqui: só rótulos.
// ---------------------------------------------------------------------------
const familySalaryEligibleCount = (result: CalculationResult): number => {
  const echoed = Math.floor(safeNum(result.familySalaryDependents));
  if (echoed > 0) return echoed;
  if (safeNum(result.familySalary) > 0 && FAMILY_SALARY_VALUE > 0) {
    return Math.round(safeNum(result.familySalary) / FAMILY_SALARY_VALUE);
  }
  return 0;
};

const irpfDependentsCount = (result: CalculationResult): number =>
  safeNum(result.dependentsDeduction) > 0 && DEDUCTION_PER_DEPENDENT > 0
    ? Math.round(safeNum(result.dependentsDeduction) / DEDUCTION_PER_DEPENDENT)
    : 0;

const countLabel = (count: number, singular: string, plural: string): string =>
  `${count} ${count === 1 ? singular : plural}`;

// 1. HOLERITE MENSAL
// `buildPayslipPdf` existe para os testes inspecionarem o documento;
// `generatePayslipPdf` é o caminho público (download).
export const buildPayslipPdf = (result: CalculationResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `HOLERITE SIMULADO ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Salário Base', pdfMoney(result.grossSalary), '-'],
    ...(result.insalubrityValue > 0 ? [['Adicional de Insalubridade', pdfMoney(result.insalubrityValue), '-']] : []),
    ...(result.dangerousnessValue > 0 ? [['Adicional de Periculosidade (30%)', pdfMoney(result.dangerousnessValue), '-']] : []),
    ...(result.familySalary > 0
      ? [
          [
            `Salário-Família (${countLabel(familySalaryEligibleCount(result), 'filho elegível', 'filhos elegíveis')})`,
            pdfMoney(result.familySalary),
            '-',
          ],
        ]
      : []),
    ...(result.totalExtras > 0 ? [['Horas Extras / Adicionais', pdfMoney(result.totalExtras), '-']] : []),
    ['INSS', '-', pdfMoney(result.inss)],
    ['IRRF (Imposto de Renda)', '-', pdfMoney(result.irpf)],
    ...(result.alimonyDiscount > 0 ? [['Pensão Alimentícia', '-', pdfMoney(result.alimonyDiscount)]] : []),
    ...(result.transportVoucher > 0 ? [['Vale-Transporte', '-', pdfMoney(result.transportVoucher)]] : []),
    ...(result.healthInsurance > 0 ? [['Plano de Saúde', '-', pdfMoney(result.healthInsurance)]] : []),
    ...(result.otherDiscounts > 0 ? [['Outros Descontos', '-', pdfMoney(result.otherDiscounts)]] : []),
    ...(result.consignedDiscount > 0 ? [['Empréstimo Consignado', '-', pdfMoney(result.consignedDiscount)]] : []),
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
  doc.text(`FGTS Mensal (${Math.round((result.fgtsRateApplied ?? 0.08) * 100)}%): ${pdfMoney(result.fgtsMonthly)}`, 14, finalY);
  doc.text(`Margem Consignável Empréstimo (35%): ${pdfMoney(result.totalConsignableMargin)}`, 14, finalY + 6);
  doc.text(`Margem Disponível p/ Novo Crédito: ${pdfMoney(result.availableConsignableMargin)}`, 14, finalY + 12);
  doc.text(`Margem exclusiva para Cartão (5%): ${pdfMoney(result.cardMargin)}`, 14, finalY + 18);

  // A dedução de IRPF não é desconto do líquido (já está embutida na base
  // do IRRF), por isso aparece como linha informativa abaixo da tabela, e
  // não na coluna de Descontos — somá-la ali quebraria o fechamento do
  // holerite. Só aparece quando houve dedução aplicada.
  const dependentsCount = irpfDependentsCount(result);
  if (dependentsCount > 0) {
    doc.text(
      `Dedução por dependente (IRPF): ${pdfMoney(result.dependentsDeduction)} — ${countLabel(dependentsCount, 'dependente', 'dependentes')}`,
      14,
      finalY + 24
    );
  }

  doc.setFillColor(BRAND_PRIMARY[0], BRAND_PRIMARY[1], BRAND_PRIMARY[2]);
  doc.rect(135, finalY - 5, 65, 22, 'F');
  doc.setTextColor(255);
  doc.setFontSize(9);
  doc.text('LÍQUIDO:', 140, finalY + 4);
  doc.setFontSize(14);
  doc.text(pdfMoney(result.finalNetSalary), 196, finalY + 11, { align: 'right' });

  drawFooter(doc);
  return doc;
};

export const generatePayslipPdf = (result: CalculationResult) => {
  const doc = buildPayslipPdf(result);
  return safeSavePdf(doc, pdfFilename('Holerite', ACTIVE_YEAR, 'Simulado'));
};

// 2. DÉCIMO TERCEIRO (13º)
// A pensão (`result.alimonyDiscount`, informada pela view) é descontada do
// total líquido, como na tela — sem ela o PDF imprimia um total maior que o
// exibido. `buildThirteenthPdf` existe para os testes inspecionarem o
// documento; `generateThirteenthPdf` é o caminho público (download).
export const buildThirteenthPdf = (result: ThirteenthResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `DÉCIMO TERCEIRO ${ACTIVE_YEAR}`);

  const alimony = Math.max(0, safeNum(result.alimonyDiscount));
  const totalNetWithAlimony = Math.max(0, safeNum(result.finalTotalNet) - alimony);

  const tableBody = [
    ['13º Salário Bruto Total', pdfMoney(result.totalGross), '-'],
    ...(result.totalExtrasAverage > 0 ? [['Médias (HE/Adicionais inclusas na base)', pdfMoney(result.totalExtrasAverage), '-']] : []),
    ['1ª Parcela (Adiantamento sem descontos)', pdfMoney(result.parcel1.value), '-'],
    ['Desconto INSS (na 2ª Parcela)', '-', pdfMoney(result.parcel2.inss)],
    ['Desconto IRRF (na 2ª Parcela)', '-', pdfMoney(result.parcel2.irpf)],
    ['2ª Parcela (Líquida antes do consignado)', pdfMoney(result.parcel2.value), '-'],
    ...(result.parcel2.consignedDiscount > 0 ? [['Empréstimo Consignado', '-', pdfMoney(result.parcel2.consignedDiscount)]] : []),
    ...(alimony > 0 ? [['Pensão Alimentícia', '-', pdfMoney(alimony)]] : []),
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
  doc.text(`VALOR TOTAL LÍQUIDO (1ª + 2ª PARCELA): ${pdfMoney(totalNetWithAlimony)}`, 105, finalY, { align: 'center' });

  drawFooter(doc);
  return doc;
};

export const generateThirteenthPdf = (result: ThirteenthResult) => {
  const doc = buildThirteenthPdf(result);
  return safeSavePdf(doc, pdfFilename('Decimo_Terceiro', ACTIVE_YEAR));
};

// 3. FÉRIAS
// A pensão (`result.alimonyDiscount`, informada pela view) é descontada do
// líquido, como na tela. `buildVacationPdf` existe para os testes
// inspecionarem o documento; `generateVacationPdf` é o caminho público.
export const buildVacationPdf = (result: VacationResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `RECIBO DE FÉRIAS ${ACTIVE_YEAR}`);

  const alimony = Math.max(0, safeNum(result.alimonyDiscount));
  const finalNetWithAlimony = Math.max(0, safeNum(result.finalNetVacation) - alimony);

  const tableBody = [
    [`Férias Brutas (${safeNum(result.effectiveDaysTaken)} dias)`, pdfMoney(result.vacationGross), '-'],
    ['1/3 Constitucional', pdfMoney(result.vacationThird), '-'],
    ...(result.allowanceGross > 0 ? [[`Abono Pecuniário (${safeNum(result.effectiveDaysSold)} dias)`, pdfMoney(result.allowanceGross), '-']] : []),
    ...(result.allowanceThird > 0 ? [['1/3 Abono Pecuniário', pdfMoney(result.allowanceThird), '-']] : []),
    ...(result.advanceThirteenth > 0 ? [['Adiantamento 13º', pdfMoney(result.advanceThirteenth), '-']] : []),
    ['Desconto INSS', '-', pdfMoney(result.discountInss)],
    ['Desconto IRPF', '-', pdfMoney(result.discountIr)],
    ...(result.consignedDiscount > 0 ? [['Empréstimo Consignado', '-', pdfMoney(result.consignedDiscount)]] : []),
    ...(alimony > 0 ? [['Pensão Alimentícia', '-', pdfMoney(alimony)]] : []),
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
  doc.text(`LÍQUIDO DE FÉRIAS: ${pdfMoney(finalNetWithAlimony)}`, 195, finalY, { align: 'right' });

  drawFooter(doc);
  return doc;
};

export const generateVacationPdf = (result: VacationResult) => {
  const doc = buildVacationPdf(result);
  return safeSavePdf(doc, pdfFilename('Ferias', ACTIVE_YEAR, 'Simulado'));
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

  const alimony = Math.max(0, safeNum(result.alimonyDiscount));
  const finalNetWithAlimony = Math.max(0, safeNum(result.finalNetTermination) - alimony);
  const finePercent = Math.round(safeNum(result.fgtsFineRate) * 100);

  const tableBody = [
    ['Saldo de Salário', pdfMoney(result.balanceSalary), '-'],
    ...(result.noticeWarning > 0 || result.noticeDeduction > 0
      ? [['Aviso Prévio', result.noticeWarning > 0 ? pdfMoney(result.noticeWarning) : '-', result.noticeDeduction > 0 ? pdfMoney(result.noticeDeduction) : '-']]
      : []),
    ...((result.indemnity479 ?? 0) > 0 ? [['Indenização Art. 479 CLT', pdfMoney(result.indemnity479 ?? 0), '-']] : []),
    ['13º Salário Proporcional', pdfMoney(result.thirteenthProportional), '-'],
    ['Férias Proporcionais', pdfMoney(result.vacationProportional), '-'],
    ...(result.vacationExpired > 0 ? [['Férias Vencidas', pdfMoney(result.vacationExpired), '-']] : []),
    ['1/3 Constitucional (Prop. + Vencidas)', pdfMoney(result.vacationThird), '-'],
    ['Desconto INSS (Saldo + 13º)', '-', pdfMoney(result.discountInss)],
    ['Desconto IRRF (Saldo + 13º)', '-', pdfMoney(result.discountIr)],
    ...(result.thirteenthAdvanceDeduction > 0 ? [['Desconto 1ª Parcela 13º', '-', pdfMoney(result.thirteenthAdvanceDeduction)]] : []),
    ...(alimony > 0 ? [['Pensão Alimentícia', '-', pdfMoney(alimony)]] : []),
    ...(result.consignedDiscount > 0 ? [['Quitação Empréstimo Consignado', '-', pdfMoney(result.consignedDiscount)]] : []),
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
  doc.text(`Saldo de Depósitos: ${pdfMoney(result.estimatedFgtsBalance)}`, 14, y);
  y += 6;
  if (result.fgtsFine > 0) {
    doc.text(`Multa FGTS (${finePercent}%): ${pdfMoney(result.fgtsFine)}`, 14, y);
    y += 6;
  }
  doc.setFont('helvetica', 'bold');
  doc.text(`Total em Conta FGTS: ${pdfMoney(result.totalFgts)}`, 14, y);
  doc.setFont('helvetica', 'normal');
  y += 6;
  if (result.totalFgtsDeduction > 0) {
    doc.text(`(-) Amortização Empréstimo: - ${pdfMoney(result.totalFgtsDeduction)}`, 14, y);
    y += 6;
  }
  if (result.canWithdrawFgts) {
    doc.text(
      `Total FGTS Disponível para Saque (${Math.round(safeNum(result.fgtsWithdrawRate) * 100)}%): ${pdfMoney(result.finalFgtsToWithdraw)}`,
      14,
      y
    );
    y += 6;
  }

  // Comparativo por motivo (Leva 2, item 4): os mesmos números da tela e
  // do guia — caso de referência fixo (salário R$ 3.000,00, 27 meses de
  // casa), NÃO os valores da simulação acima. O título e a nota deixam
  // isso claro para não confundir o leitor do PDF.
  const comparison = buildTerminationComparison();
  y = ensureSpace(doc, y + 12, 70);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(153, 27, 27);
  doc.text('Comparativo por motivo (caso de referência)', 14, y);
  y += 6;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
  doc.text('Referência: salário R$ 3.000,00, 27 meses de casa (01/03/2024 a 15/06/2026).', 14, y);
  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
    startY: y + 4,
    head: [['Motivo', 'TRCT líquido', 'FGTS a sacar', 'Multa FGTS', 'Seguro-desemprego']],
    body: comparison.map((row) => [
      row.label,
      pdfMoney(row.trctNet),
      pdfMoney(row.fgtsToWithdraw),
      pdfMoney(row.fgtsFine),
      row.unemployment,
    ]),
    theme: 'grid',
    headStyles: { fillColor: [153, 27, 27] },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
  });
  y = getFinalY(doc);

  y += 8;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(153, 27, 27);
  doc.text(`TOTAL LÍQUIDO RESCISÃO (TRCT): ${pdfMoney(finalNetWithAlimony)}`, 14, y);

  drawFooter(doc);
  return doc;
};

export const generateTerminationPdf = (result: TerminationResult) => {
  const doc = buildTerminationPdf(result);
  return safeSavePdf(doc, pdfFilename('Rescisao', ACTIVE_YEAR, 'Simulada'));
};

// 5. SIMULADOR IRPF
// `buildIrpfPdf` existe para os testes inspecionarem o documento;
// `generateIrpfPdf` é o caminho público (download).
export const buildIrpfPdf = (result: IrpfResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `SIMULADOR IRPF ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Rendimento Tributável Bruto', pdfMoney(result.baseSalary)],
    ['Dedução INSS', pdfMoney(result.inssDeduction)],
    ['Dedução Dependentes', pdfMoney(result.dependentsDeduction)],
    ['Outras Deduções (Pensão/Previdência)', pdfMoney(result.otherDeductionsTotal)],
    ['Base Legal (Com Deduções)', pdfMoney(result.legalBase)],
    ['Base Simplificada (Desc. R$ 607,20)', pdfMoney(result.simplifiedBase)],
    ['Base Aplicada (Mais Vantajosa)', pdfMoney(result.appliedBase)],
    ['Imposto Preliminar (Tabela Progressiva)', pdfMoney(result.preliminaryTax)],
    [`Redutor Oficial ${ACTIVE_YEAR} (Lei nº 15.270/2025)`, `- ${pdfMoney(result.redutor2026)}`],
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
  doc.text(`ALÍQUOTA EFETIVA: ${pdfDecimal(result.effectiveRate, 2)}%`, 20, finalY + 10);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`IMPOSTO DE RENDA FINAL: ${pdfMoney(result.taxValue)}`, 20, finalY + 22);

  drawFooter(doc);
  return doc;
};

export const generateIrpfPdf = (result: IrpfResult) => {
  const doc = buildIrpfPdf(result);
  return safeSavePdf(doc, pdfFilename('Simulacao_IRPF', ACTIVE_YEAR));
};

// 6. COMPARATIVO CLT vs PJ
// `buildComparePdf` existe para os testes inspecionarem o documento;
// `generateComparePdf` é o caminho público (download).
export const buildComparePdf = (params: {
  grossClt: number;
  cltBenefits: number;
  resultClt: CalculationResult;
  grossPj: number;
  resultPj: PjResult;
  cltAnnualTotal: number;
}): jsPDF => {
  const { grossClt, cltBenefits, resultClt, grossPj, resultPj, cltAnnualTotal } = params;
  const doc = new jsPDF();
  drawHeader(doc, `COMPARATIVO CLT vs PJ ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Bruto Mensal', pdfMoney(grossClt), pdfMoney(grossPj)],
    ['Impostos Mensais', pdfMoney(resultClt.inss + resultClt.irpf), pdfMoney(resultPj.taxValue)],
    ...(resultPj.proLaboreGross > 0
      ? [['Pró-Labore (28% Fator R)', '-', `${pdfMoney(resultPj.proLaboreGross)} (INSS ${pdfMoney(resultPj.proLaboreInss)})`]]
      : []),
    ['Líquido Mensal Base', pdfMoney(resultClt.finalNetSalary), pdfMoney(resultPj.netMonthly)],
    ['Benefícios + FGTS (Mensal)', pdfMoney(resultClt.fgtsMonthly + cltBenefits), pdfMoney(0)],
    ['Média Líquida Mensal Real (c/ 13º e férias)', pdfMoney(cltAnnualTotal / 12), pdfMoney(resultPj.monthlyAverageReal)],
    ['Total Acumulado Anual', pdfMoney(cltAnnualTotal), pdfMoney(resultPj.annualNet)],
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
    `VEREDITO ANUAL: ${pjWins ? 'PJ' : 'CLT'} gera vantagem de ${pdfMoney(diffAnnual)}/ano`,
    105,
    finalY,
    { align: 'center' }
  );

  drawFooter(doc);
  return doc;
};

export const generateComparePdf = (params: {
  grossClt: number;
  cltBenefits: number;
  resultClt: CalculationResult;
  grossPj: number;
  resultPj: PjResult;
  cltAnnualTotal: number;
}) => {
  const doc = buildComparePdf(params);
  return safeSavePdf(doc, pdfFilename('Comparativo_CLT_PJ', ACTIVE_YEAR, params.grossClt));
};

// 7. SEGURO-DESEMPREGO
// `buildUnemploymentPdf` existe para os testes inspecionarem o documento;
// `generateUnemploymentPdf` é o caminho público (download).
export const buildUnemploymentPdf = (result: UnemploymentResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `SEGURO-DESEMPREGO ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Média dos Últimos Salários', pdfMoney(result.averageSalary)],
    ['Situação de Elegibilidade', result.eligible ? 'Elegível' : 'Não Elegível'],
    ['Quantidade de Parcelas', `${safeNum(result.parcelsCount)} parcelas`],
    [`Valor de Cada Parcela (Tabela ${ACTIVE_YEAR})`, pdfMoney(result.installmentValue)],
    ['Total Estimado do Benefício', pdfMoney(result.totalBenefit)],
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
  return doc;
};

export const generateUnemploymentPdf = (result: UnemploymentResult) => {
  const doc = buildUnemploymentPdf(result);
  return safeSavePdf(doc, pdfFilename('Seguro_Desemprego', ACTIVE_YEAR));
};

// 8. HORAS EXTRAS & DSR
// A pensão (`result.alimonyDiscount`, informada pela view) é descontada do
// líquido de extras, como na tela. `buildOvertimePdf` existe para os testes
// inspecionarem o documento; `generateOvertimePdf` é o caminho público.
export const buildOvertimePdf = (result: OvertimeResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `HORAS EXTRAS E DSR ${ACTIVE_YEAR}`);

  const alimony = Math.max(0, safeNum(result.alimonyDiscount));
  const netExtrasWithAlimony = Math.max(0, safeNum(result.netExtras) - alimony);

  const tableBody = [
    ['Salário-Hora Normal', pdfMoney(result.hourlyRate)],
    ['Horas Extras 50%', pdfMoney(result.value50)],
    ['Horas Extras 100%', pdfMoney(result.value100)],
    [`Adicional Noturno (${pdfDecimal(result.effectiveNightHours, 2)}h)`, pdfMoney(result.valueNight)],
    ['Sobreaviso (1/3)', pdfMoney(result.valueStandby)],
    ['Intervalo Interjornada (50%)', pdfMoney(result.valueInterjornada)],
    ['DSR sobre Extras/Adicionais', pdfMoney(result.dsrValue)],
    ['Total Bruto das Extras', pdfMoney(result.totalGrossExtras)],
    ['Desconto Marginal INSS', `- ${pdfMoney(result.additionalInss)}`],
    ['Desconto Marginal IRRF', `- ${pdfMoney(result.additionalIrpf)}`],
    ...(alimony > 0 ? [['Pensão Alimentícia sobre Extras', `- ${pdfMoney(alimony)}`]] : []),
    ['Líquido Extra no Bolso', pdfMoney(netExtrasWithAlimony)],
    ['Reflexo em Férias + 1/3 + 13º + FGTS', pdfMoney(result.fgtsReflection + result.vacationThirdReflection + result.thirteenthReflection)],
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
  return safeSavePdf(doc, pdfFilename('Horas_Extras', ACTIVE_YEAR));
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
    ['Depósito Mensal', pdfMoney(result.monthlyDeposit)],
    ['Total Acumulado de Depósitos', pdfMoney(result.totalDeposited)],
    ['Rendimentos Projetados (TR + Juros)', pdfMoney(result.totalInterestEarned)],
    ['Saldo Projetado Final', pdfMoney(result.projectedBalance)],
    ['Saque-Aniversário Atual', pdfMoney(result.birthdayWithdrawalCurrent)],
    ['Saque-Aniversário sobre Saldo Projetado', pdfMoney(result.birthdayWithdrawalProjected)],
    ['Multa 40% (Demissão sem Justa Causa)', pdfMoney(result.fine40Current)],
    ['Total Saque na Rescisão (Saldo + 40%)', pdfMoney(result.terminationTotalWithdraw40)],
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
  return safeSavePdf(doc, pdfFilename('Simulacao_FGTS', ACTIVE_YEAR));
};

// 10. CUSTO DO FUNCIONÁRIO
// `buildEmployerCostPdf` existe para os testes inspecionarem o documento;
// `generateEmployerCostPdf` é o caminho público (download).
export const buildEmployerCostPdf = (result: EmployerCostDetailedResult): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `CUSTO DO FUNCIONÁRIO CLT ${ACTIVE_YEAR}`);

  const tableBody = [
    ['Salário Bruto Mensal', pdfMoney(result.grossSalary)],
    ['INSS Patronal', pdfMoney(result.inssPatronal)],
    ['RAT / SAT', pdfMoney(result.ratValue)],
    ['Outras Entidades (Terceiros / Sistema S)', pdfMoney(result.terceirosValue)],
    ['FGTS Mensal (8%)', pdfMoney(result.fgtsMonthly)],
    ['Provisão Mensal de 13º Salário', pdfMoney(result.provision13th)],
    ['Provisão Mensal de Férias + 1/3', pdfMoney(result.provisionVacationThird)],
    ['Encargos sobre Provisões (13º/Férias)', pdfMoney(result.chargesOnProvisions)],
    ['Reserva Multa 40% FGTS', pdfMoney(result.fgtsFineReserve)],
    ['Benefícios (VT / VR / Saúde)', pdfMoney(result.benefitsTotal)],
    ['Custo Mensal Total da Empresa', pdfMoney(result.totalMonthlyCost)],
    ['Custo Anual Total (12 meses)', pdfMoney(result.totalAnnualCost)],
  ];

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
    startY: 45,
    head: [['Componente do Custo', 'Valor']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: BRAND_PRIMARY },
    columnStyles: { 1: { halign: 'right' } },
  });

  drawFooter(doc);
  return doc;
};

export const generateEmployerCostPdf = (result: EmployerCostDetailedResult) => {
  const doc = buildEmployerCostPdf(result);
  return safeSavePdf(doc, pdfFilename('Custo_Funcionario_CLT', ACTIVE_YEAR));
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

// `buildWorkSchedule6x1Pdf` existe para os testes inspecionarem o
// documento; `generateWorkSchedule6x1Pdf` é o caminho público (download).
export const buildWorkSchedule6x1Pdf = (data: WorkSchedule6x1PdfPayload): jsPDF => {
  const doc = new jsPDF();
  drawHeader(doc, `SIMULADOR ESCALA 6x1 (${ACTIVE_YEAR})`);

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
    startY: 45,
    head: [['Indicador da Simulação', 'Valor / Resultado']],
    body: [
      ['Funcionários na Escala', `${safeNum(data.employees)} colaboradores`],
      ['Salário Médio Bruto', pdfMoney(data.avgSalary)],
      ['Nova Escala Simulada', data.scaleLabel],
      ['Jornada Diária Sugerida', `${data.suggestedShift} (Almoço: ${safeNum(data.lunchMinutes)} min)`],
      ['Abertura da Empresa', `${safeNum(data.companyOpenDays)} dias/semana`],
      ['Demanda Semanal Atual (6x1)', `${safeNum(data.totalWeeklyDemand)}h/semana`],
      ['Capacidade na Nova Escala', `${safeNum(data.newWeeklyCapacity)}h/semana`],
      ['Déficit Semanal de Horas', `${safeNum(data.weeklyGapHours)}h/semana`],
      ['Reforço Necessário (Contratação)', `${safeNum(data.extraEmployeesNeeded)} vaga(s) (+${pdfMoney(data.extraHiringMonthlyCost)}/mês)`],
      ['Alternativa: Hora Extra 50%', `+${pdfMoney(data.monthlyOvertimeCost)}/mês`],
      ['Custo Unitário com Encargos', pdfMoney(data.unitMonthlyCost)],
      ['Custo Atual da Equipe / Mês', pdfMoney(data.currentTeamMonthlyCost)],
      ['Novo Custo Total com Reforço / Mês', pdfMoney(data.currentTeamMonthlyCost + data.extraHiringMonthlyCost)],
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
    ...TABLE_PAGE_GUARD,
    startY: nextY + 4,
    head: [['Turma', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']],
    body: data.weeklyRows.map((r) => [r.group, ...r.days]),
    theme: 'grid',
    headStyles: { fillColor: BRAND_PRIMARY },
    styles: { fontSize: 7.5, cellPadding: 2 },
  });

  drawFooter(doc);
  return doc;
};

export const generateWorkSchedule6x1Pdf = (data: WorkSchedule6x1PdfPayload) => {
  const doc = buildWorkSchedule6x1Pdf(data);
  return safeSavePdf(doc, pdfFilename('Simulacao_Escala_6x1', ACTIVE_YEAR));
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
  const money = (v: number) => pdfMoney(v);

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
    ...TABLE_PAGE_GUARD,
    startY: 53,
    head: costHead,
    body: [
      costRow(`Material (Filamento/Resina) — ${pdfDecimal(sim.effectiveGrams, 1)}g c/ perdas`, sim.materialCost),
      costRow(`Energia elétrica — ${pdfDecimal(sim.kwhUsed, 2)} kWh`, sim.energyCost),
      costRow('Depreciação da impressora', sim.depreciationCost),
      costRow('Manutenção e insumos', sim.maintenanceCost),
      costRow(`Mão de obra / pós-processamento (${safeNum(inputs.laborMinutes)} min)`, sim.laborCost),
      costRow('Embalagem / etiqueta', inputs.packagingCost),
      costRow(`Reserva para falhas (${safeNum(inputs.failureRatePercent)}%)`, sim.failureReserve),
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
    ['Material', safeNum(sim.materialCost)],
    ['Energia', safeNum(sim.energyCost)],
    ['Depreciação', safeNum(sim.depreciationCost)],
    ['Manutenção', safeNum(sim.maintenanceCost)],
    ['Mão de obra', safeNum(sim.laborCost)],
    ['Embalagem', safeNum(inputs.packagingCost)],
    ['Reserva p/ falhas', safeNum(sim.failureReserve)],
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
      `Taxa do marketplace / cartão (${safeNum(inputs.marketplaceFeePercent)}%)`,
      money(sim.marketplaceFeeValue),
      money(lot(sim.marketplaceFeeValue))
    ),
    priceRow(`Impostos (${safeNum(inputs.taxPercent)}%)`, money(sim.taxValue), money(lot(sim.taxValue))),
    priceRow(
      `Lucro líquido (${pdfDecimal(sim.realNetMarginPct, 1)}%)`,
      money(sim.netProfitValue),
      money(lot(sim.netProfitValue))
    ),
    priceRow('Preço de equilíbrio (lucro zero)', money(sim.breakEvenPrice), money(lot(sim.breakEvenPrice))),
    priceRow('Markup sobre o custo', `${pdfDecimal(sim.markupMultiplier, 2)}x`, '—'),
  ];
  if (inputs.discountPercent > 0) {
    priceBody.push(
      priceRow('Preço sugerido (sem desconto)', money(sim.originalSuggestedPrice), money(lot(sim.originalSuggestedPrice)))
    );
  }
  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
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
    `LUCRO LÍQUIDO POR PEÇA: ${money(sim.netProfitValue)}  (margem real ${pdfDecimal(sim.realNetMarginPct, 1)}%)`,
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
    ...TABLE_PAGE_GUARD,
    startY: paramsY + 4,
    head: [['Parâmetro', 'Valor informado']],
    body: [
      // M7 — nomes longos iam inteiros para a tabela e esticavam o documento
      // para 3 páginas; truncados como já é feito no cabeçalho do documento.
      ['Impressora', truncateText(inputs.printerName, 60)],
      ['Peça', truncateText(inputs.itemName, 95)],
      ['Quantidade', `${qty} un.`],
      ['Preço do filamento/resina', `${money(inputs.filamentPricePerKg)}/kg`],
      ['Peso da peça', `${safeNum(inputs.partWeightGrams)} g`],
      ['Perda / suportes', `${safeNum(inputs.wastePercent)}%`],
      ['Peso efetivo (c/ perdas)', `${pdfDecimal(sim.effectiveGrams, 1)} g`],
      [
        'Tempo de impressão',
        `${formatPrintTime(inputs.printHours, inputs.printMinutes)} (${pdfDecimal(sim.totalPrintHours, 2)} h)`,
      ],
      ['Potência da impressora', `${safeNum(inputs.printerWatts)} W`],
      ['Consumo de energia', `${pdfDecimal(sim.kwhUsed, 2)} kWh`],
      ['Tarifa de energia', `${money(inputs.kwhPrice)}/kWh`],
      ['Preço da impressora', money(inputs.printerPrice)],
      ['Vida útil da impressora', `${safeNum(inputs.printerLifespanHours)} h`],
      ['Manutenção', `${money(inputs.maintenancePerHour)}/h`],
      ['Taxa de falha', `${safeNum(inputs.failureRatePercent)}%`],
      ['Mão de obra', `${safeNum(inputs.laborMinutes)} min a ${money(inputs.laborHourlyRate)}/h`],
      ['Embalagem / etiqueta', money(inputs.packagingCost)],
      ['Taxa do marketplace / cartão', `${safeNum(inputs.marketplaceFeePercent)}%`],
      ['Impostos', `${safeNum(inputs.taxPercent)}%`],
      ['Margem de lucro desejada', `${safeNum(inputs.desiredProfitPercent)}%`],
      ['Desconto aplicado', `${safeNum(inputs.discountPercent)}%`],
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
  return safeSavePdf(doc, pdfFilename('Custo_Impressao_3D', ACTIVE_YEAR));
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
      ...TABLE_PAGE_GUARD,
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
  const slug = slugify(filenameSuffix || 'nacional');
  return safeSavePdf(doc, pdfFilename('Feriados', slug || 'nacional'));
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

  // Q-12: as linhas chegam prontas (strings das views / scrape do DOM); um
  // valor literal "NaN"/"undefined"/"null" vazaria para o documento.
  const cleanCell = (cell: string): string =>
    cell.replace(/\bNaN\b/g, '—').replace(/\bundefined\b/g, '—').replace(/\bnull\b/g, '—');
  const cleanRows: [string, string][] = rows.map(([label, value]) => [cleanCell(label), cleanCell(value)]);

  autoTable(doc, {
    ...TABLE_PAGE_GUARD,
    startY: 45,
    head: [['Item / Campo', 'Valor / Resultado']],
    body: cleanRows.length > 0 ? cleanRows : [['Simulador', cleanTitle], ['Link', pageUrl]],
    theme: 'striped',
    headStyles: { fillColor: BRAND_PRIMARY },
    columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
    styles: { fontSize: 9, cellPadding: 3 },
  });

  // M5 — "Link direto:" com URL longa saía pela margem direita. A URL é
  // quebrada em linhas de 182 mm (e truncada com "…" acima de ~400 caracteres
  // para não virar um bloco infinito); se o bloco não couber antes do rodapé,
  // abre uma nova página em vez de escrever por cima dele.
  const displayUrl = pageUrl.length > 400 ? `${pageUrl.slice(0, 400)}…` : pageUrl;
  const simLines = doc.splitTextToSize(`Simulador: ${cleanTitle}`, 182);
  const linkLines = doc.splitTextToSize(`Link direto: ${displayUrl}`, 182);
  const blockHeight = simLines.length * 4 + 1 + linkLines.length * 4;
  let infoY = getFinalY(doc, 120) + 10;
  if (infoY + blockHeight > 272) {
    doc.addPage();
    infoY = 45;
  }
  doc.setFontSize(8.5);
  doc.setTextColor(TEXT_SLATE[0], TEXT_SLATE[1], TEXT_SLATE[2]);
  doc.text(simLines, 14, infoY);
  doc.text(linkLines, 14, infoY + simLines.length * 4 + 1);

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
  const slug = slugify(cleanTitle);
  return safeSavePdf(doc, pdfFilename('Simulacao', slug || 'Resultado'));
};
