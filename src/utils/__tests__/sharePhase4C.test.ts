import { describe, expect, it } from 'vitest';
import type { SimulationShareData } from '../../context/SimulationShareContext';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../formatters';
import { SHARE_DISCLAIMER, buildShareMessage } from '../shareMessage';
import {
  buildGenericWhatsappMessage,
  GENERIC_WHATSAPP_MAX_CHARS,
  truncateWhatsappMessage,
} from '../whatsappShare';
import { CANONICAL_ORIGIN, getSalaryShareUrl, getShareUrl } from '../siteUrl';
import {
  buildAgeSummaryText,
  buildAirConditionerSummaryText,
  buildAppDriverWhatsappText,
  buildBmiSummaryText,
  buildCashVsInstallmentsSummaryText,
  buildCashbackSummaryText,
  buildCompareSummaryText,
  buildConsignedWhatsappText,
  buildCreditCardsSummaryText,
  buildDaysBetweenSummaryText,
  buildDiscountSummaryText,
  buildEmergencyFundSummaryText,
  buildEmployerCostSummaryText,
  buildEnergyCostSummaryText,
  buildFixedIncomeSummaryText,
  buildFuelCompareSummaryText,
  buildHolidayShareRows,
  buildHourlyRateSummaryText,
  buildInterestRateConverterSummaryText,
  buildIpcaSummaryText,
  buildJobOfferSummaryText,
  buildPercentageSummaryText,
  buildRemoteSummaryText,
  buildRuleOfThreeSummaryText,
  buildSimpleInterestSummaryText,
  buildSellingPriceSummaryText,
  buildWaterBandValue,
  buildWaterLeakRow,
  buildWeekdayCountdownSummaryText,
  buildWorkedHoursSummaryText,
  buildCreatorSummaryText,
  creatorRegimeLabel,
} from '../sharePhase4C';

const YEAR = String(ACTIVE_YEAR);
const PAGE_URL = 'https://calculadorasalariobr.vercel.app/comparar';
const DRIVER_URL = 'https://calculadorasalariobr.vercel.app/lucro-motorista-app';
const CONSIGNED_URL = 'https://calculadorasalariobr.vercel.app/portabilidade-consignado';

function genericMessage(input: {
  simulation?: SimulationShareData | null;
  summaryText?: string | null;
  summaryShareUrl?: string | null;
  pageUrl?: string;
}): string {
  return buildGenericWhatsappMessage({
    simulation: input.simulation ?? null,
    summaryText: input.summaryText,
    summaryShareUrl: input.summaryShareUrl,
    pageUrl: input.pageUrl ?? PAGE_URL,
  });
}

describe('Fase 4C (I12) — ano-base no WhatsApp genérico, sem duplicação', () => {
  it('(a) título sem ano → linha "Ano-base: 2026" junto ao rodapé', () => {
    const message = genericMessage({
      simulation: {
        title: 'Conversor de Moedas',
        rows: [['Conversão', 'US$ 100,00 → R$ 575,00']],
      },
    });
    expect(message).toContain(`Ano-base: ${YEAR}`);
    expect(message).toContain('• Conversão: US$ 100,00 → R$ 575,00');
    expect(message).toContain(`Simule grátis: ${PAGE_URL}`);
    expect(message).toContain(SHARE_DISCLAIMER);
  });

  it('(a) título com ano → sem linha "Ano-base:" (não duplica)', () => {
    const message = genericMessage({
      simulation: {
        title: `CDB vs LCI ${YEAR}`,
        rows: [['CDB', formatCurrency(11000)]],
      },
    });
    expect(message).not.toContain('Ano-base:');
    expect(message).toContain(`*CDB vs LCI ${YEAR}*`);
  });

  it('(a) row "Ano-base" (Seasonal2027) → sem linha extra, mesmo com 2027 no título', () => {
    const message = genericMessage({
      simulation: {
        title: 'Salário Líquido 2027 (Projeção) × Base Oficial 2026 — Bruto R$ 3.000,00',
        gross: 3000,
        inss: 300,
        irrf: 0,
        net: 2700,
        rows: [
          ['Ano-base', '2027 (Projeção)'],
          ['Líquido 2026', formatCurrency(2600)],
          ['Líquido 2027', formatCurrency(2700)],
        ],
      },
    });
    expect(message).not.toContain('Ano-base: 2026');
    expect(message).toContain('• Ano-base: 2027 (Projeção)');
    // "Líquido 2027" tem o mesmo valor do canônico e é deduplicado (Fase 2):
    // o líquido do ano selecionado aparece na linha canônica "Líquido".
    expect(message).toContain(`• Líquido: ${formatCurrency(2700)}`);
    expect(message).toContain(`• Líquido 2026: ${formatCurrency(2600)}`);
  });

  it('(a) fallback neutro também traz o ano, sem chamar a página de "simulação"', () => {
    const message = buildGenericWhatsappMessage({
      simulation: null,
      pageUrl: `${CANONICAL_ORIGIN}/gerador-senhas`,
    });
    expect(message).toContain('Confira esta ferramenta na Calculadora Salário BR:');
    expect(message).toContain(`Ano-base: ${YEAR}`);
    expect(message).toContain(`${CANONICAL_ORIGIN}/gerador-senhas`);
    expect(message).toContain(SHARE_DISCLAIMER);
    expect(message).not.toContain('simulação');
  });

  it('(a) caminho do resumo in-view NÃO ganha linha: genérico continua idêntico ao in-view (H3)', () => {
    const summaryText = `Bruto ${formatCurrency(5000)}\nLíquido ${formatCurrency(4498.49)}`;
    const generic = genericMessage({
      simulation: { title: 'Salário Líquido', rows: [] },
      summaryText,
      summaryShareUrl: PAGE_URL,
    });
    expect(generic).toBe(buildShareMessage(summaryText, PAGE_URL));
    expect(generic).not.toContain('Ano-base:');
  });

  it('(a) "Calculadora" padrão: título com ano + sem row duplicada no genérico', () => {
    const message = genericMessage({
      simulation: {
        title: `Calculadora ${YEAR}`,
        rows: [['Último cálculo', '12 + 30 = 42']],
      },
    });
    expect(message).toContain('• Último cálculo: 12 + 30 = 42');
    expect(message).not.toContain('• Resultado:');
    expect(message).not.toContain('Ano-base:');
  });
});

describe('Fase 4C (I16) — teto explícito de tamanho da mensagem', () => {
  it('(b) mensagens dentro do limite voltam intactas', () => {
    const short = `*Título*\n• Linha: ${formatCurrency(100)}\n\n${SHARE_DISCLAIMER}`;
    expect(truncateWhatsappMessage(short)).toBe(short);
    expect(GENERIC_WHATSAPP_MAX_CHARS).toBe(3000);
  });

  it('(b) mensagem de exatamente 3000 caracteres não é cortada', () => {
    const exact = 'x'.repeat(3000);
    expect(truncateWhatsappMessage(exact)).toBe(exact);
  });

  it('(b) acima do limite: corta com indicador "+ N caracteres no site" e preserva o rodapé', () => {
    const body = `*Feriados ${YEAR}*\n` + `• Linha de feriado com nome longo e data\n`.repeat(120);
    const message = `${body}\nSimule grátis: ${PAGE_URL}\n\n${SHARE_DISCLAIMER}`;
    const cut = truncateWhatsappMessage(message);
    expect(cut.length).toBeLessThanOrEqual(GENERIC_WHATSAPP_MAX_CHARS);
    expect(cut).toContain(`… (+ ${message.length - GENERIC_WHATSAPP_MAX_CHARS} caracteres no site)`);
    expect(cut.endsWith(SHARE_DISCLAIMER)).toBe(true);
    expect(cut).toContain(`Simule grátis: ${PAGE_URL}`);
    expect(cut).not.toBe(message);
  });

  it('(b) o builder genérico aplica o teto (bullets longos)', () => {
    // 14 bullets cabem no teto de linhas, mas cada um é longo o bastante
    // para a mensagem passar de 3000 caracteres mesmo assim.
    const rows: [string, string][] = Array.from({ length: 20 }, (_, i) => [
      `Feriado ${i + 1} com nome extenso`,
      `Descrição longa do feriado número ${i + 1} em ${YEAR} `.repeat(8).trim(),
    ]);
    const message = genericMessage({ simulation: { title: 'Feriados', rows } });
    expect(message.length).toBeLessThanOrEqual(GENERIC_WHATSAPP_MAX_CHARS);
    expect(message).toContain('caracteres no site');
    expect(message.endsWith(SHARE_DISCLAIMER)).toBe(true);
  });
});

describe('Fase 4C (baixo) — `?salario=` com encodeURIComponent', () => {
  it('(c) getShareUrl codifica valores de query (números voltam idênticos)', () => {
    expect(getShareUrl('/horas-extras?salario=5000')).toBe(
      `${CANONICAL_ORIGIN}/horas-extras?salario=5000`,
    );
    expect(getShareUrl('/x?salario=R$ 5.000,00')).toBe(
      `${CANONICAL_ORIGIN}/x?salario=R%24%205.000%2C00`,
    );
    expect(getShareUrl('/calculadora-imc')).toBe(`${CANONICAL_ORIGIN}/calculadora-imc`);
  });

  it('(c) getSalaryShareUrl monta o deep link com o valor codificado', () => {
    expect(getSalaryShareUrl('/salario-por-hora', 5000)).toBe(
      `${CANONICAL_ORIGIN}/salario-por-hora?salario=5000`,
    );
    expect(getSalaryShareUrl('salario-por-hora', 'R$ 5.000')).toBe(
      `${CANONICAL_ORIGIN}/salario-por-hora?salario=R%24%205.000`,
    );
  });
});

describe('Fase 4C (M5) — rótulos: regime do criador e PJ líquido', () => {
  it('(d) criador: MEI elegível → "Líquido (MEI)"; inelegível → "Líquido (Simples PJ)"', () => {
    const base = {
      platformLabel: 'YouTube (AdSense)',
      monthlyViews: 500000,
      totalGrossBrl: 5000,
      netMei: 4800,
      netPj: 4200,
      annualNetBest: 57600,
    };
    const mei = buildCreatorSummaryText({ ...base, meiEligible: true });
    expect(mei).toContain(`Líquido (MEI): ${formatCurrency(4800)}/mês`);
    expect(mei).toContain(`Criador YouTube (AdSense) ${YEAR}:`);
    const pj = buildCreatorSummaryText({ ...base, meiEligible: false, annualNetBest: 50400 });
    expect(pj).toContain(`Líquido (Simples PJ): ${formatCurrency(4200)}/mês`);
    expect(creatorRegimeLabel(true)).toBe('MEI');
    expect(creatorRegimeLabel(false)).toBe('Simples PJ');
  });

  it('(d) comparador: PJ é "líquido" e o CLT explicita bruto → líquido', () => {
    const text = buildCompareSummaryText({ grossClt: 5000, netClt: 4498.49, netPj: 6519 });
    expect(text).toContain(`CLT bruto ${formatCurrency(5000)} → líquido ${formatCurrency(4498.49)}/mês`);
    expect(text).toContain(`PJ líquido: ${formatCurrency(6519)}/mês`);
    expect(text).not.toContain('PJ = ');
    expect(text).toContain(`Comparador CLT vs PJ ${YEAR}:`);
  });

  it('(d) preço de venda: "(25%)" vira "margem desejada 25%"', () => {
    const text = buildSellingPriceSummaryText({
      cost: 60,
      sellingPrice: 109.09,
      profitValue: 27.27,
      desiredMarginPercent: 25,
    });
    expect(text).toContain(`Lucro Líquido (margem desejada 25%): ${formatCurrency(27.27)}`);
    expect(text).toContain(`Precificação ${YEAR}:`);
    expect(text).not.toContain('(25%)');
  });
});

describe('Fase 4C (M6) — avisos da tela no resumo', () => {
  it('(e) motorista: com lucro, sem ponto de equilíbrio; sem lucro, com ponto de equilíbrio', () => {
    const ok = buildAppDriverWhatsappText({
      vehicleMode: 'rented',
      netProfit: 180,
      monthlyProjected: 4680,
      breakEvenDaily: 200,
      pageUrl: DRIVER_URL,
    });
    expect(ok).toContain(`Meu lucro real como motorista de app ${YEAR} (Carro Alugado):`);
    expect(ok).toContain(SHARE_DISCLAIMER);
    expect(ok).not.toContain('ponto de equilíbrio');

    const noProfit = buildAppDriverWhatsappText({
      vehicleMode: 'owned',
      netProfit: -20,
      monthlyProjected: -520,
      breakEvenDaily: 200,
      pageUrl: DRIVER_URL,
    });
    expect(noProfit).toContain('(Carro Próprio)');
    expect(noProfit).toContain(
      `ponto de equilíbrio em ${formatCurrency(200)}/dia`,
    );
    expect(noProfit).toContain(SHARE_DISCLAIMER);
  });

  it('(e) comparador: teto do MEI e simplificação do Lucro Presumido só quando a tela os exibe', () => {
    const plain = buildCompareSummaryText({ grossClt: 5000, netClt: 4498.49, netPj: 6519 });
    expect(plain).not.toContain('teto anual do MEI');
    expect(plain).not.toContain('Lucro Presumido');
    const mei = buildCompareSummaryText({
      grossClt: 8000,
      netClt: 7000,
      netPj: 9000,
      meiLimitExceeded: true,
    });
    expect(mei).toContain('teto anual do MEI (R$ 81.000,00/ano)');
    const lp = buildCompareSummaryText({
      grossClt: 8000,
      netClt: 7000,
      netPj: 9000,
      lucroPresumido: true,
    });
    expect(lp).toContain('Lucro Presumido usa alíquota efetiva fixa de 14,33%');
  });

  it('(e) salário no exterior: nota do teto do MEI vai para o resumo', () => {
    const eligible = buildRemoteSummaryText({
      currencySymbol: 'US$',
      foreignAmount: 4000,
      netReceivedBrl: 22000,
      netPj: 18000,
      annualBrl: 216000,
      netPf: 15000,
      meiEligible: false,
    });
    expect(eligible).toContain('acima de R$ 81.000/ano — não pode ser MEI');
    const inMei = buildRemoteSummaryText({
      currencySymbol: 'US$',
      foreignAmount: 1000,
      netReceivedBrl: 5500,
      netPj: 5000,
      annualBrl: 60000,
      netPf: 4200,
      meiEligible: true,
    });
    expect(inMei).toContain('dentro do teto do MEI (R$ 81.000/ano)');
  });

  it('(e) ponto/banco de horas: intervalo mínimo (CLT Art. 71) e tolerância de 10 min', () => {
    const base = {
      todayLabel: '05/12/2026',
      totalFormatted: '08h48',
      balanceFormatted: '+00h48',
      accumulatedFormatted: '+02h00',
      estimatedValue: 150,
      lunchFormatted: '00h45',
      rawDiffFormatted: '+00h05',
    };
    const plain = buildWorkedHoursSummaryText({
      ...base,
      shortLunchWarning: false,
      toleranceApplied: false,
    });
    expect(plain).toContain(`Ponto & Banco de Horas ${YEAR} (hoje, 05/12/2026)`);
    expect(plain).not.toContain('CLT Art. 71');
    expect(plain).not.toContain('Tolerância CLT');
    const warned = buildWorkedHoursSummaryText({
      ...base,
      shortLunchWarning: true,
      toleranceApplied: true,
    });
    expect(warned).toContain('intervalo de 00h45 abaixo do mínimo legal de 1h00 (CLT Art. 71)');
    expect(warned).toContain('Tolerância CLT aplicada: diferença do dia (+00h05) dentro de 10 min');
  });

  it('(e) conta de água: vazamento vira row; sem vazamento não há row', () => {
    expect(buildWaterLeakRow('Sem vazamentos visíveis', 0)).toBeNull();
    const row = buildWaterLeakRow('Torneira pingando (~46 L/dia)', 46);
    expect(row).toEqual(['Vazamento', 'Torneira pingando (~46 L/dia) — desperdiça 1,4 m³/mês']);
  });
});

describe('Fase 4C (M3) — contexto: ano, IPCA, feriados, cartões', () => {
  it('(f) IPCA: índice acumulado informado (com vírgula), ano-base e seta; sem inventar período', () => {
    const text = buildIpcaSummaryText({
      amount: 2000,
      accumulatedIndex: 4.8,
      corrected: 2096,
      adjustment: 96,
    });
    expect(text).toContain(`Correção IPCA/IGP-M ${YEAR}:`);
    expect(text).toContain('Índice acumulado informado: 4,8%');
    expect(text).toContain(`→ ${formatCurrency(2096)}`);
    expect(text).not.toContain('->');
    expect(text).not.toContain('4.8%');
  });

  it('(f) feriados: nomes e datas nas rows, nacionais primeiro', () => {
    const rows = buildHolidayShareRows(
      [
        { dateLabel: '03/04/2026', weekday: 'sexta-feira', name: 'Sexta-Feira Santa (Paixão de Cristo)', category: 'national' },
        { dateLabel: '25/12/2026', weekday: 'sexta-feira', name: 'Natal', category: 'national' },
        { dateLabel: '10/02/2026', weekday: 'terça-feira', name: 'Carnaval (Terça-feira)', category: 'optional' },
        { dateLabel: '20/01/2026', weekday: 'terça-feira', name: 'São Sebastião', category: 'state' },
      ],
      'Somente Nacionais e Facultativos',
    );
    expect(rows[0]).toEqual(['Escopo', 'Somente Nacionais e Facultativos']);
    expect(rows[1]).toEqual(['Feriados listados', '4']);
    expect(rows[2]).toEqual(['03/04/2026 (sexta-feira)', 'Sexta-Feira Santa (Paixão de Cristo)']);
    expect(rows[3]).toEqual(['25/12/2026 (sexta-feira)', 'Natal']);
    // Nacionais antes dos demais, mesmo fora da ordem de data.
    expect(rows[4][1]).toBe('Carnaval (Terça-feira)');
    expect(rows[5][1]).toBe('São Sebastião');
    const message = genericMessage({
      simulation: { title: `Feriados ${YEAR}`, rows },
    });
    expect(message).toContain('• 25/12/2026 (sexta-feira): Natal');
    // Nacionais primeiro: 03/04 e 25/12 vêm antes de Carnaval e São Sebastião.
    expect(message.indexOf('03/04/2026')).toBeLessThan(message.indexOf('25/12/2026'));
    expect(message.indexOf('25/12/2026')).toBeLessThan(message.indexOf('Carnaval'));
    expect(message.indexOf('Carnaval')).toBeLessThan(message.indexOf('São Sebastião'));
  });

  it('(f) cartões: cita os cartões simulados, sem CTA de marketing e sem "->"', () => {
    const text = buildCreditCardsSummaryText({
      dueDay: 10,
      bestBuyDay: 2,
      cards: [
        { name: 'Cartão Digital Zero Anuidade', reward: 'Sem anuidade + cartão virtual' },
        { name: 'Cartão Cashback 1% a 2%', reward: '1% a 2% de volta na fatura' },
      ],
    });
    expect(text).toContain(`Cartões ${YEAR}: Vencimento dia 10 → melhor dia de compra: dia 2`);
    expect(text).toContain('Cartão Digital Zero Anuidade: Sem anuidade + cartão virtual');
    expect(text).toContain('Cartão Cashback 1% a 2%: 1% a 2% de volta na fatura');
    expect(text).not.toContain('Compare perfis');
    expect(text).not.toContain('->');
    expect(text).not.toContain('milhas!');
  });

  it('(f) "Calculadora" padrão vago: o genérico agora diz o que foi calculado', () => {
    const message = genericMessage({
      simulation: {
        title: `Calculadora ${YEAR}`,
        rows: [['Último cálculo', '12 + 30 = 42']],
      },
    });
    expect(message).toContain('*Calculadora 2026*');
    expect(message).toContain('• Último cálculo: 12 + 30 = 42');
  });

  it('(f) ano-base presente nos demais resumos (amostra das ferramentas)', () => {
    expect(buildCashbackSummaryText({ cashbackPercent: 5, purchaseValue: 500, cashbackAmount: 25, effectiveCost: 475 })).toContain(`Cashback ${YEAR}`);
    expect(buildDiscountSummaryText({ discountPercent: 20, originalPrice: 300, finalPrice: 240, saved: 60 })).toContain(`Desconto ${YEAR}`);
    expect(buildFixedIncomeSummaryText({ amount: 10000, months: 12, cdbPctCdi: 100, cdbNetFinal: 10946, lciPctCdi: 90, lciNetFinal: 10840 })).toContain(`CDB vs LCI ${YEAR}`);
    expect(buildSimpleInterestSummaryText({ principal: 1000, monthlyRate: 1, months: 12, interest: 120, total: 1120 })).toContain(`Juros Simples ${YEAR}`);
    expect(buildRuleOfThreeSummaryText({ mode: 'direct', a: 2, b: 4, c: 3, x: 6 })).toContain(`Regra de Três ${YEAR}`);
    expect(buildHourlyRateSummaryText({ monthlySalary: 5000, monthlyHours: 220, hourly: 22.73, daily: 181.82, extra50: 34.09, extra100: 45.45 })).toContain(`Salário ${YEAR}`);
    expect(buildEnergyCostSummaryText({ watts: 1500, hoursPerDay: 8, flagLabel: 'Verde', monthlyKwh: 360, monthlyCost: 300, annualCost: 3600 })).toContain(`Consumo de Energia ${YEAR}`);
    expect(buildFuelCompareSummaryText({ alcoholPrice: 3.99, gasolinePrice: 5.99, ratioPct: 66.6, best: 'Álcool', annualSavings: 1200, monthlyKm: 1000 })).toContain(`Álcool ou Gasolina ${YEAR}`);
    expect(buildInterestRateConverterSummaryText({ monthlyCompoundPct: 1, annualCompoundPct: 12.68, capital: 1000, m12: 1126.83 })).toContain(`Conversor de Juros ${YEAR}`);
    expect(buildEmployerCostSummaryText({ grossSalary: 3500, chargesAndProvisions: 1500, benefitsTotal: 820, totalMonthlyCost: 5820 })).toContain(`Custo de Funcionário CLT ${YEAR}`);
    expect(buildJobOfferSummaryText({ netCurrent: 3000, netNew: 4000, benefitsCurrent: 600, benefitsNew: 800, diffMonthlyTotal: 1200 })).toContain(`Comparador de Empregos ${YEAR}`);
    expect(buildAirConditionerSummaryText({ equipmentLabel: '12000 BTU', monthlyKwh: 150.5, costPerHour: 1.2, monthlyCost: 120 })).toContain(`Ar-Condicionado 12000 BTU ${YEAR}`);
  });

  it('(f) porcentagem: os 4 modos trazem o ano-base', () => {
    expect(buildPercentageSummaryText({ mode: 'of_value', percent: 10, baseValue: 100, part: 10, increased: 110, decreased: 90 })).toContain(`Porcentagem ${YEAR}:`);
    expect(buildPercentageSummaryText({ mode: 'variation', percent: 10, valueA: 100, valueB: 110, variationPct: 10 })).toContain(`Variação % ${YEAR}:`);
    expect(buildPercentageSummaryText({ mode: 'proportion', percent: 10, valueA: 25, valueB: 100, proportionPct: 25 })).toContain(`Proporção ${YEAR}:`);
    expect(buildPercentageSummaryText({ mode: 'reverse', percent: 20, finalValue: 80, reverseType: 'discount', originalPrice: 100 })).toContain(`Valor Original ${YEAR}:`);
  });

  it('(f) idade: data de nascimento em pt-BR no resumo e nas rows', () => {
    const share = buildAgeSummaryText({ birthDateIso: '1995-05-15', years: 31, months: 6, days: 20, totalDays: 11500 });
    expect(share.rows).toContainEqual(['Data de nascimento', '15/05/1995']);
    expect(share.summaryText).toContain(`Idade Exata ${YEAR} (nascimento em 15/05/1995):`);
    expect(share.summaryText).not.toContain('1995-05-15');
  });

  it('(f) IMC: peso e altura informados no resumo e nas rows', () => {
    const share = buildBmiSummaryText({ weight: 72, heightCm: 175, bmi: 23.5, classification: 'Peso normal', minHealthyWeight: 60, maxHealthyWeight: 70, tdee: 2200 });
    expect(share.rows).toContainEqual(['Peso / altura', '72 kg / 175 cm']);
    expect(share.summaryText).toContain(`Meu IMC ${YEAR} (72 kg, 175 cm):`);
  });

  it('(f) datas em ISO viram pt-BR (dias entre datas e dia da semana)', () => {
    const days = buildDaysBetweenSummaryText({ startDateIso: '2026-01-01', endDateIso: '2026-12-31', totalDays: 364, businessDays: 260, weekends: 104 });
    expect(days.rows).toContainEqual(['Período', '01/01/2026 a 31/12/2026']);
    expect(days.summaryText).toContain('Dias entre 01/01/2026 e 31/12/2026:');
    expect(days.summaryText).not.toContain('2026-01-01');
    const weekday = buildWeekdayCountdownSummaryText({ targetDateIso: '2026-12-25', weekday: 'sexta-feira', diffDays: 20 });
    expect(weekday.rows).toContainEqual(['Data', '25/12/2026']);
    expect(weekday.summaryText).toBe('Data 25/12/2026: sexta-feira (Faltam 20 dias)');
    expect(weekday.summaryText).not.toContain('2026-12-25');
  });

  it('(f) à vista/parcelado e reserva: seta "→" no lugar de "->"', () => {
    const cash = buildCashVsInstallmentsSummaryText({ cashPrice: 1000, installmentsCount: 10, installmentPrice: 110, totalInstallments: 1100, bestLabel: 'À vista' });
    expect(cash).toContain('Melhor opção → À vista');
    expect(cash).not.toContain('->');
    const fund = buildEmergencyFundSummaryText({ targetMonths: 6, targetAmount: 18000, monthlySavings: 500, monthsToGoal: 36 });
    expect(fund).toContain(`Guardando ${formatCurrency(500)}/mês → 36 meses`);
    expect(fund).not.toContain('->');
  });
});

describe('Fase 4C (baixo) — aviso legal nos links avulsos e decimais da água', () => {
  it('(g) avulsos do WhatsApp trazem o aviso legal', () => {
    const driver = buildAppDriverWhatsappText({
      vehicleMode: 'rented',
      netProfit: 180,
      monthlyProjected: 4680,
      breakEvenDaily: 200,
      pageUrl: DRIVER_URL,
    });
    expect(driver).toContain(SHARE_DISCLAIMER);
    expect(driver).toContain(`Simule em ${DRIVER_URL}`);
    const consigned = buildConsignedWhatsappText({
      modalityLabel: 'Consignado CLT (e-Consignado)',
      currentInstallment: 690,
      newInstallment: 620,
      totalSavings: 2940,
      pageUrl: CONSIGNED_URL,
    });
    expect(consigned).toContain(SHARE_DISCLAIMER);
    expect(consigned).toContain('Res. CMN 4.292/2013');
    expect(consigned).toContain(`Portabilidade de Consignado ${YEAR}`);
  });

  it('(g) tarifas da conta de água com vírgula, não ponto', () => {
    expect(buildWaterBandValue({ m3InBand: 10, unitRate: 41.28, subtotal: 41.28 }, true)).toBe(
      `10,0 m³ · fixa ${formatCurrency(41.28)} = ${formatCurrency(41.28)}`,
    );
    expect(buildWaterBandValue({ m3InBand: 10, unitRate: 6.46, subtotal: 64.6 }, false)).toBe(
      `10,0 m³ · ${formatCurrency(6.46)}/m³ = ${formatCurrency(64.6)}`,
    );
    expect(buildWaterBandValue({ m3InBand: 0, unitRate: 45.9, subtotal: 45.9 }, true)).not.toContain('45.90');
  });
});
