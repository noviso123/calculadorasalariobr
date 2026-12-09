import { describe, expect, it } from 'vitest';
import { buildShareMessage } from '../../components/Shared';
import { calculateSalary, calculateTermination } from '../../services/taxService';
import type {
  ConsignedInput,
  ExtrasInput,
  SalaryInput,
  TerminationInput,
} from '../../types';
import { formatCurrency } from '../formatters';
import { buildPrint3DShare } from '../sharePhase1Misc';
import { buildSalarySummaryText } from '../salaryShareRows';
import { buildTerminationShare } from '../shareSummaries';

/**
 * Fase 2 (H11) — separador ` | ` → estrutura de linhas (`\n`) no
 * `buildShareMessage` ("Copiar Resumo" / "Compartilhar no WhatsApp"
 * in-view, `src/components/Shared.tsx`).
 *
 * Regra nova: o `summaryText` tem um segmento por linha (`\n`); o
 * `buildShareMessage` quebra por `\n` e só usa `' | '` como fallback
 * para textos legados sem `\n` (ex.: as views do outro worker da Fase 2,
 * ainda não migradas). Um `' | '` DENTRO de um segmento (ex.:
 * "(85g | 4h30m)") não pode mais quebrar o bullet no meio.
 *
 * Os testes ponta-a-ponta usam os builders reais da Fase 1; os valores
 * dos cenários são os mesmos já cobertos em `sharePhase1*.test.ts`.
 */

const BRL = (v: number): string => formatCurrency(v);

const URL = 'https://calculadorasalariobr.vercel.app/impressao-3d';

/** Bullets (`• ...`) da mensagem, na ordem. */
const bullets = (message: string): string[] =>
  message.split('\n').filter((line) => line.startsWith('• '));

const baseExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: false,
  applyNightHourReduction: true,
};

const baseConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

describe('Fase 2 (H11) — buildShareMessage quebra por linha, não por " | "', () => {
  it('(a) " | " interno no segmento NÃO quebra o bullet no meio', () => {
    const summary = [
      `Impressão 3D (85g | 4h30m): Custo ${BRL(37.32)}`,
      `Venda Sugerida: ${BRL(82.93)}`,
      `Lucro Real: ${BRL(29.03)} (35.0%)`,
    ].join('\n');
    expect(bullets(buildShareMessage(summary, URL))).toEqual([
      `• Impressão 3D (85g | 4h30m): Custo ${BRL(37.32)}`,
      `• Venda Sugerida: ${BRL(82.93)}`,
      `• Lucro Real: ${BRL(29.03)} (35.0%)`,
    ]);
  });

  it('(a) modo valor da Porcentagem: segmento normalizado com ";" fica intacto em um bullet só', () => {
    // PercentageView.tsx (modo of_value): o ' | ' interno foi normalizado
    // para '; ' porque o resumo é um segmento único (sem '\n') e cairia
    // no fallback por ' | '.
    const summary = `Porcentagem: 10% de ${BRL(100)} = ${BRL(10)} (+10%: ${BRL(110)}; -10%: ${BRL(90)})`;
    expect(bullets(buildShareMessage(summary, URL))).toEqual([`• ${summary}`]);
    expect(buildShareMessage(summary, URL)).not.toContain(' | ');
  });

  it('(b) resumo com "\\n" gera um bullet por linha, na ordem', () => {
    const message = buildShareMessage(
      `Primeiro ${BRL(1)}\nSegundo ${BRL(2)}\nTerceiro ${BRL(3)}`,
      URL,
    );
    expect(bullets(message)).toEqual([
      `• Primeiro ${BRL(1)}`,
      `• Segundo ${BRL(2)}`,
      `• Terceiro ${BRL(3)}`,
    ]);
  });

  it('(c) resumo legado só com " | " (sem "\\n") continua gerando os bullets certos via fallback', () => {
    const message = buildShareMessage(
      `Bruto ${BRL(5000)} | INSS ${BRL(501.51)} | Líquido ${BRL(4498.49)}`,
      URL,
    );
    expect(bullets(message)).toEqual([
      `• Bruto ${BRL(5000)}`,
      `• INSS ${BRL(501.51)}`,
      `• Líquido ${BRL(4498.49)}`,
    ]);
  });

  it('(c) fallback cobre o formato ainda não migrado (ex.: Salário Anual)', () => {
    const message = buildShareMessage(
      `Salário Anual 2026: Mensal ${BRL(5000)} | Bruto Anual: ${BRL(60000)} | Líquido Anual: ${BRL(53981.88)} | FGTS Anual: ${BRL(4800)}`,
      URL,
    );
    expect(bullets(message)).toHaveLength(4);
    expect(bullets(message)[0]).toContain('Mensal');
    expect(bullets(message)[3]).toContain('FGTS Anual');
  });

  it('(d) resumo vazio não gera bullets vazios nem quebra', () => {
    const message = buildShareMessage('', URL);
    expect(message).not.toContain('•');
    expect(message).toContain('*Calculadora Salário BR*');
    expect(message).toContain(`Simule grátis: ${URL}`);
  });

  it('(d) resumo só com espaços e quebras não gera bullets vazios', () => {
    expect(buildShareMessage('   \n\n  ', URL)).not.toContain('•');
    expect(buildShareMessage('   ', URL)).not.toContain('•');
  });

  it('ignora linhas em branco e apara os segmentos', () => {
    const message = buildShareMessage(`  Primeiro ${BRL(1)}  \n\nSegundo ${BRL(2)}\n`, URL);
    expect(bullets(message)).toEqual([`• Primeiro ${BRL(1)}`, `• Segundo ${BRL(2)}`]);
  });

  it('mantém cabeçalho, aviso legal e link no formato esperado', () => {
    const message = buildShareMessage(`Bruto ${BRL(5000)}\nLíquido ${BRL(4498.49)}`, URL);
    expect(message.startsWith(`*Calculadora Salário BR*\n• Bruto ${BRL(5000)}`)).toBe(true);
    expect(message).toContain(
      '_Estimativa informativa sem valor oficial. Confirme com RH, contador ou instituição responsável._',
    );
    expect(message.endsWith(`Simule grátis: ${URL}`)).toBe(true);
  });
});

describe('Fase 2 (H11) — builders migrados, ponta a ponta', () => {
  it('buildPrint3DShare: "(85g | 4h30m)" vira um bullet único (cenário auditado)', () => {
    const { summaryText } = buildPrint3DShare({
      quantity: 1,
      partWeightGrams: 85,
      printHours: 4,
      printMinutes: 30,
      discountPercent: 0,
      totalProductionCost: 37.32,
      suggestedPrice: 82.93,
      originalSuggestedPrice: 82.93,
      netProfitValue: 29.03,
      realNetMarginPct: 35,
    });
    // O resumo é estruturado por linhas; o ' | ' só existe DENTRO do
    // primeiro segmento e não pode separá-lo.
    expect(summaryText.split('\n')).toHaveLength(3);
    expect(bullets(buildShareMessage(summaryText, URL))).toEqual([
      `• Impressão 3D (2026, 85g | 4h30m): Custo ${BRL(37.32)}`,
      `• Venda Sugerida: ${BRL(82.93)}`,
      `• Lucro Real: ${BRL(29.03)} (35.0%)`,
    ]);
  });

  it('buildSalarySummaryText: holerite com salário-família vira 5 bullets, sem " | " como separador', () => {
    const input: SalaryInput = {
      grossSalary: 1800,
      includeDependents: false,
      dependents: 0,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
      includeFamilySalary: true,
      familySalaryDependents: 1,
    };
    const result = calculateSalary(input);
    expect(result.finalNetSalary).toBe(1729.85);
    const summaryText = buildSalarySummaryText(result, result.familySalaryDependents ?? 0);
    expect(summaryText).not.toContain(' | ');
    expect(summaryText.split('\n')).toHaveLength(6);
    expect(bullets(buildShareMessage(summaryText, URL))).toEqual([
      `• Salário Bruto: ${BRL(1867.54)}`,
      `• Salário-Família (1 filho): ${BRL(67.54)}`,
      `• INSS: ${BRL(137.69)}`,
      `• IRPF: ${BRL(0)}`,
      `• Salário Líquido (2026): ${BRL(1729.85)}`,
      `• Isento de IRPF 2026 pela Lei nº 15.270/2025 (faixa de isenção até R$ 5.000,00)`,
    ]);
  });

  it('buildTerminationShare: rescisão auditada vira 12 bullets, mesmos segmentos da Fase 1', () => {
    const terminationInput: TerminationInput = {
      grossSalary: 5000,
      startDate: '2022-03-01',
      endDate: '2026-11-30',
      reason: 'dismissal_no_cause',
      noticeStatus: 'indemnified',
      hasExpiredVacation: false,
      expiredVacationDouble: false,
      thirteenthAdvancePaid: false,
      includeDependents: true,
      dependents: 1,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: true,
      consigned: { ...baseConsigned, outstandingBalance: 8000, hasFgtsWarranty: true },
      unemploymentRequestNumber: 1,
    };
    const texts = buildTerminationShare(calculateTermination(terminationInput), 400);
    expect(texts.summaryText).not.toContain(' | ');
    const messageBullets = bullets(buildShareMessage(texts.summaryText, URL));
    expect(messageBullets).toHaveLength(12);
    expect(messageBullets[0]).toBe(`• Rescisão CLT 2026: Total Líquido (TRCT) ${BRL(13609.15)}`);
    expect(messageBullets).toContain(`• Multa Rescisória (40%): ${BRL(9120)}`);
    expect(messageBullets).toContain(`• FGTS a Sacar ${BRL(31463.39)}`);
    expect(messageBullets).toContain(`• Seguro-Desemprego: 5 parcelas de ${BRL(2518.65)}`);
  });
});
