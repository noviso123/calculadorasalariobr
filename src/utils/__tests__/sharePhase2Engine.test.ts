import { describe, expect, it } from 'vitest';
import type { SimulationShareData } from '../../context/SimulationShareContext';
import { formatCurrency } from '../formatters';
import { buildGenericWhatsappMessage, GENERIC_WHATSAPP_MAX_LINES } from '../whatsappShare';

const URL = 'https://calculadorasalariobr.vercel.app/comparar';
const DISCLAIMER =
  '_Estimativa informativa sem valor oficial. Confirme com RH, contador ou instituição responsável._';

function buildMessage(simulation: SimulationShareData | null): string {
  return buildGenericWhatsappMessage({ simulation, pageUrl: URL });
}

function countOccurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

describe('buildGenericWhatsappMessage — Fase 2 (H1/H2/M1)', () => {
  // ---------------------------------------------------------- H1 —
  // A row só é descartada quando rótulo E valor duplicam um canônico.
  it('(a) mantém rows com rótulo "líquido"/"bruto" quando o valor difere do canônico', () => {
    const simulation: SimulationShareData = {
      title: 'Comparar CLT × PJ',
      gross: 8000,
      inss: 900,
      irrf: 500,
      net: 6600,
      rows: [
        ['Líquido PJ', formatCurrency(6519)],
        ['Bruto PJ', formatCurrency(9000)],
        ['Líquido CLT (anual)', formatCurrency(79200)],
      ],
    };
    const message = buildMessage(simulation);
    expect(message).toContain(`• Líquido PJ: ${formatCurrency(6519)}`);
    expect(message).toContain(`• Bruto PJ: ${formatCurrency(9000)}`);
    expect(message).toContain(`• Líquido CLT (anual): ${formatCurrency(79200)}`);
    expect(message).toContain(`• Líquido: ${formatCurrency(6600)}`);
  });

  it('(a) mantém o lucro do motorista e o INSS Patronal quando não há canônico correspondente', () => {
    const driver: SimulationShareData = {
      title: 'Lucro Motorista de App',
      rows: [
        ['Lucro Líquido', formatCurrency(2500)],
        ['Combustível', formatCurrency(800)],
      ],
    };
    expect(buildMessage(driver)).toContain(`• Lucro Líquido: ${formatCurrency(2500)}`);

    const employerCost: SimulationShareData = {
      title: 'Custo Funcionário',
      gross: 5000,
      net: 5000,
      rows: [['INSS Patronal', formatCurrency(1400)]],
    };
    const message = buildMessage(employerCost);
    expect(message).toContain(`• INSS Patronal: ${formatCurrency(1400)}`);
    expect(message).not.toContain('• INSS:');
  });

  it('(a) sem nenhum canônico registrado, mantém todas as rows (caso CreatorIncome)', () => {
    const simulation: SimulationShareData = {
      title: 'Ganhos YouTube/TikTok',
      rows: [
        ['Plataforma', 'YouTube'],
        ['Líquido Mensal', formatCurrency(3200)],
        ['Bruto Mensal', formatCurrency(4000)],
      ],
    };
    const message = buildMessage(simulation);
    expect(message).toContain(`• Líquido Mensal: ${formatCurrency(3200)}`);
    expect(message).toContain(`• Bruto Mensal: ${formatCurrency(4000)}`);
  });

  it('(b) descarta a row idêntica ao canônico (mesmo rótulo e valor), sem duplicar', () => {
    const simulation: SimulationShareData = {
      title: 'Salário Anual 2026',
      gross: 60000,
      grossLabel: 'Bruto Anual',
      net: 50000,
      netLabel: 'Líquido Anual',
      rows: [
        ['Bruto anual', formatCurrency(60000)],
        ['Líquido anual', formatCurrency(50000)],
        ['FGTS anual', formatCurrency(4800)],
      ],
    };
    const message = buildMessage(simulation);
    expect(message).toContain(`• Bruto Anual: ${formatCurrency(60000)}`);
    expect(message).toContain(`• Líquido Anual: ${formatCurrency(50000)}`);
    expect(countOccurrences(message, formatCurrency(60000))).toBe(1);
    expect(countOccurrences(message, formatCurrency(50000))).toBe(1);
    expect(message).not.toContain('• Bruto anual:');
    expect(message).not.toContain('• Líquido anual:');
    expect(message).toContain(`• FGTS anual: ${formatCurrency(4800)}`);
  });

  it('(b) descarta a row com o rótulo exato do canônico e o mesmo valor', () => {
    const simulation: SimulationShareData = {
      title: 'Salário Líquido',
      gross: 5000,
      net: 4498.49,
      rows: [
        ['Bruto', formatCurrency(5000)],
        ['Líquido', formatCurrency(4498.49)],
      ],
    };
    const message = buildMessage(simulation);
    expect(countOccurrences(message, formatCurrency(5000))).toBe(1);
    expect(countOccurrences(message, formatCurrency(4498.49))).toBe(1);
  });

  // ---------------------------------------------------------- H2 —
  it('(c) anual: usa "Bruto Anual"/"Líquido Anual" no lugar de "Bruto"/"Líquido"', () => {
    const simulation: SimulationShareData = {
      title: 'Salário Anual 2026',
      gross: 60000,
      grossLabel: 'Bruto Anual',
      net: 50000,
      netLabel: 'Líquido Anual',
      rows: [['Salário mensal', formatCurrency(5000)]],
    };
    const message = buildMessage(simulation);
    expect(message).toContain(`• Bruto Anual: ${formatCurrency(60000)}`);
    expect(message).toContain(`• Líquido Anual: ${formatCurrency(50000)}`);
    expect(message).not.toContain('• Bruto:');
    expect(message).not.toContain('• Líquido:');
  });

  it('(c) horas extras: os canônicos dizem que são só as extras e as rows duplicadas somem', () => {
    const simulation: SimulationShareData = {
      title: 'Horas Extras 2026',
      gross: 744.16,
      grossLabel: 'Bruto (horas extras)',
      inss: 104.19,
      irrf: 238.4,
      net: 201.57,
      netLabel: 'Líquido (horas extras)',
      rows: [
        ['Valor Hora', formatCurrency(22.73)],
        ['Total Bruto Extras', formatCurrency(744.16)],
        ['INSS Marginal', formatCurrency(104.19)],
        ['IRRF Marginal', formatCurrency(238.4)],
        ['Líquido Extra', formatCurrency(201.57)],
      ],
    };
    const message = buildMessage(simulation);
    expect(message).toContain(`• Bruto (horas extras): ${formatCurrency(744.16)}`);
    expect(message).toContain(`• Líquido (horas extras): ${formatCurrency(201.57)}`);
    expect(message).not.toContain('• Bruto:');
    expect(message).not.toContain('• Líquido:');
    expect(message).not.toContain('Total Bruto Extras');
    expect(message).not.toContain('Líquido Extra');
    expect(countOccurrences(message, formatCurrency(744.16))).toBe(1);
    expect(countOccurrences(message, formatCurrency(201.57))).toBe(1);
  });

  it('(c) aviso prévio: "Valor do Aviso" no lugar de "Líquido", sem duplicar a row existente', () => {
    const simulation: SimulationShareData = {
      title: 'Aviso Prévio 2026',
      gross: 3000,
      grossLabel: 'Salário Bruto Mensal',
      net: 6000,
      netLabel: 'Valor do Aviso',
      rows: [
        ['Dias de aviso', '60 dias (2 anos de casa)'],
        ['Valor do aviso', formatCurrency(6000)],
        ['Tipo', 'Indenizado'],
        ['Valor por dia', formatCurrency(100)],
        ['Salário bruto mensal', formatCurrency(3000)],
      ],
    };
    const message = buildMessage(simulation);
    expect(message).toContain(`• Valor do Aviso: ${formatCurrency(6000)}`);
    expect(message).toContain(`• Salário Bruto Mensal: ${formatCurrency(3000)}`);
    expect(message).not.toContain('• Líquido:');
    expect(message).not.toContain('• Bruto:');
    // As rows que repetem os canônicos (mesmo rótulo, mesmo valor) somem.
    expect(message).not.toContain('• Valor do aviso:');
    expect(message).not.toContain('• Salário bruto mensal:');
    expect(countOccurrences(message, formatCurrency(6000))).toBe(1);
    expect(countOccurrences(message, formatCurrency(3000))).toBe(1);
    // As demais rows continuam.
    expect(message).toContain('• Dias de aviso: 60 dias (2 anos de casa)');
    expect(message).toContain(`• Valor por dia: ${formatCurrency(100)}`);
  });

  it('(c) seguro-desemprego: "Média Salarial"/"Total do Benefício" no lugar de "Bruto"/"Líquido"', () => {
    const simulation: SimulationShareData = {
      title: 'Seguro-Desemprego 2026',
      gross: 3500,
      grossLabel: 'Média Salarial',
      net: 9666.64,
      netLabel: 'Total do Benefício',
      rows: [
        ['Média Salarial', formatCurrency(3500)],
        ['Parcelas', `4 parcelas de ${formatCurrency(2416.66)}`],
        ['Total do Benefício', formatCurrency(9666.64)],
      ],
    };
    const message = buildMessage(simulation);
    expect(message).toContain(`• Média Salarial: ${formatCurrency(3500)}`);
    expect(message).toContain(`• Total do Benefício: ${formatCurrency(9666.64)}`);
    expect(message).not.toContain('• Bruto:');
    expect(message).not.toContain('• Líquido:');
    expect(message).toContain('• Parcelas: 4 parcelas de');
    // As rows renomeadas com os mesmos rótulos dos canônicos caem pela
    // dedup (rótulo+valor) — cada valor aparece uma só vez.
    expect(message).not.toContain('• Média dos Últimos Salários:');
    expect(message).not.toContain('• Total Estimado:');
  });

  it('(c) escala 6x1: "Salário Médio" no lugar de "Bruto" e a row duplicada some', () => {
    const simulation: SimulationShareData = {
      title: 'Simulador Escala 6x1 2026',
      gross: 3000,
      grossLabel: 'Salário Médio',
      rows: [
        ['Funcionários na Escala', '10 colaboradores'],
        ['Salário Médio Bruto', formatCurrency(3000)],
        ['Reforço Necessário', '2 vaga(s)'],
      ],
    };
    const message = buildMessage(simulation);
    expect(message).toContain(`• Salário Médio: ${formatCurrency(3000)}`);
    expect(message).not.toContain('• Bruto:');
    expect(message).not.toContain('Salário Médio Bruto');
    expect(countOccurrences(message, formatCurrency(3000))).toBe(1);
  });

  it('(c) sem rótulos customizados, mantém "Bruto"/"Líquido"', () => {
    const simulation: SimulationShareData = {
      title: 'Salário Líquido',
      gross: 5000,
      inss: 501.51,
      irrf: 0,
      net: 4498.49,
      rows: [],
    };
    const message = buildMessage(simulation);
    expect(message).toContain(`• Bruto: ${formatCurrency(5000)}`);
    expect(message).toContain(`• Líquido: ${formatCurrency(4498.49)}`);
  });

  // ---------------------------------------------------------- M1 —
  it('(d) com mais de 9 linhas, indica quantas ficaram de fora', () => {
    const rows: [string, string][] = Array.from({ length: 16 }, (_, i) => [
      `Linha ${i + 1}`,
      formatCurrency((i + 1) * 100),
    ]);
    const simulation: SimulationShareData = {
      title: 'Salário Líquido 2027',
      gross: 5000,
      inss: 500,
      irrf: 100,
      net: 4400,
      rows,
    };
    const message = buildMessage(simulation);
    // 4 canônicos + 16 rows = 20 bullets; cabem 14, ficam 6 de fora.
    expect(message).toContain('• + 6 linhas no site');
    expect(message).toContain('• Linha 1:');
    expect(message).toContain('• Linha 10:');
    expect(message).not.toContain('• Linha 11:');
    expect(message).not.toContain('• Linha 16:');
    // Os canônicos (linhas de resultado) nunca são cortados.
    expect(message).toContain(`• Bruto: ${formatCurrency(5000)}`);
    expect(message).toContain(`• Líquido: ${formatCurrency(4400)}`);
  });

  it('(d) com exatamente 1 linha a mais, indica "+ 1 linha no site"', () => {
    const rows: [string, string][] = Array.from({ length: 11 }, (_, i) => [
      `Linha ${i + 1}`,
      formatCurrency((i + 1) * 100),
    ]);
    const simulation: SimulationShareData = {
      title: 'Salário Líquido 2027',
      gross: 5000,
      inss: 500,
      irrf: 100,
      net: 4400,
      rows,
    };
    // 4 canônicos + 11 rows = 15 bullets; cabem 14, fica 1 de fora.
    expect(buildMessage(simulation)).toContain('• + 1 linha no site');
  });

  it('(d) dentro do limite, não há indicador de corte', () => {
    const rows: [string, string][] = Array.from({ length: 10 }, (_, i) => [
      `Linha ${i + 1}`,
      formatCurrency((i + 1) * 100),
    ]);
    const simulation: SimulationShareData = {
      title: 'Financiamento Imobiliário',
      gross: 280000,
      net: 702269.57,
      rows,
    };
    const message = buildMessage(simulation);
    expect(message).toContain('• Linha 10:');
    expect(message).not.toContain('linhas no site');
    expect(message).not.toContain('linha no site');
  });

  it('(d) o limite de conteúdo é 15 linhas (título + bullets)', () => {
    expect(GENERIC_WHATSAPP_MAX_LINES).toBe(15);
  });

  // ---------------------------------------------------------- M9 —
  // Fase 3: o fallback sem simulação é neutro — ferramentas que não
  // simulam nada (gerador de senhas, calendário...) não são chamadas
  // de "simulação".
  it('(e) sem simulação, o fallback neutro continua funcionando', () => {
    const message = buildMessage(null);
    expect(message).toContain('Confira esta ferramenta na Calculadora Salário BR:');
    expect(message).toContain(URL);
    expect(message).toContain(DISCLAIMER);
    expect(message).not.toContain('simulação');
    expect(message).not.toContain('• Bruto');
    expect(message).not.toContain('• Líquido');
  });

  it('com simulação, preserva o link "Simule grátis" e o aviso legal no fim', () => {
    const simulation: SimulationShareData = {
      title: 'Salário Líquido',
      gross: 5000,
      net: 4498.49,
      rows: [],
    };
    const message = buildMessage(simulation);
    expect(message.startsWith('*Salário Líquido*')).toBe(true);
    expect(message).toContain(`Simule grátis: ${URL}`);
    expect(message.endsWith(DISCLAIMER)).toBe(true);
  });

  it('(b) INSS autônomo: row "INSS" com o mesmo valor do canônico some — sem duplicar a guia', () => {
    const simulation: SimulationShareData = {
      title: 'INSS Autônomo e MEI 2026',
      inss: 81.05,
      rows: [
        ['Plano', 'MEI'],
        ['Base de contribuição', formatCurrency(1621)],
        ['INSS', formatCurrency(81.05)],
        ['Contribuição anual', formatCurrency(972.6)],
      ],
    };
    const message = buildMessage(simulation);
    expect(countOccurrences(message, formatCurrency(81.05))).toBe(1);
    expect(message).toContain(`• INSS: ${formatCurrency(81.05)}`);
    expect(message).not.toContain('Guia mensal');
  });
});
