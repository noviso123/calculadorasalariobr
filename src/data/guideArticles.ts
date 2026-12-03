export type GuideArticleSlug =
  | 'salario-liquido-2026'
  | 'ferias-clt'
  | 'decimo-terceiro-2026'
  | 'rescisao-clt'
  | 'horas-extras-dsr';

export interface GuideArticleData {
  slug: GuideArticleSlug;
  title: string;
  description: string;
  h1: string;
  summary: string;
  updatedAt: string;
  updatedIso: string;
  calculatorTo: string;
  calculatorLabel: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
  sources: Array<{ label: string; url: string }>;
}

export const GUIDE_ARTICLES: Record<GuideArticleSlug, GuideArticleData> = {
  'salario-liquido-2026': {
    slug: 'salario-liquido-2026',
    title: 'Salário líquido 2026: como calcular INSS e IRRF',
    description:
      'Veja como sair do salário bruto ao líquido em 2026: tabela do INSS, IRRF com isenção até R$ 5.000, redutor e exemplos resolvidos.',
    h1: 'Salário líquido 2026: como calcular INSS e IRRF passo a passo',
    summary:
      'O salário líquido é o bruto menos INSS, IRRF e descontos opcionais. Em 2026, quem ganha até R$ 5.000,00 não paga IRRF na fonte; entre R$ 5.000,01 e R$ 7.350,00 há redução gradual; acima disso vale a tabela cheia. O FGTS (8%) é pago pela empresa e não é descontado.',
    updatedAt: '03/12/2026',
    updatedIso: '2026-12-03',
    calculatorTo: '/',
    calculatorLabel: 'Abrir Calculadora de Salário Líquido 2026',
    sections: [
      {
        heading: '1. Ordem da conta e faixas do INSS 2026',
        paragraphs: [
          'Primeiro calcula-se o INSS progressivo (7,5% até R$ 1.621,00; 9% até R$ 2.902,84; 12% até R$ 4.354,27; 14% até o teto de R$ 8.475,55, com desconto máximo de R$ 988,09).',
          'Em seguida define-se a base do IRRF subtraindo o maior valor entre as deduções legais (INSS + R$ 189,59 por dependente + pensão) e o desconto simplificado mensal de R$ 607,20.',
        ],
      },
      {
        heading: '2. IRRF 2026 e redutor da Lei nº 15.270/2025',
        paragraphs: [
          'Rendimentos tributáveis de até R$ 5.000,00 têm IRRF zerado na fonte. Entre R$ 5.000,01 e R$ 7.350,00 aplica-se o redutor linear (978,62 − 0,133145 × rendimento). A partir de R$ 7.350,01 vale a tabela progressiva cheia.',
          'Exemplo com R$ 6.000,00 brutos (sem dependentes): INSS R$ 641,51, base IRRF R$ 5.358,49, imposto da tabela R$ 564,85 menos redutor R$ 179,75 = IRRF R$ 385,10 e líquido de R$ 4.973,39.',
        ],
      },
      {
        heading: '3. Erros comuns a evitar',
        paragraphs: [
          'Não aplique a alíquota máxima sobre o salário inteiro (o cálculo é progressivo por faixa), não desconte FGTS do salário líquido e lembre que faltas, horas extras, vale-transporte (até 6%) e plano de saúde alteram o holerite final.',
        ],
      },
    ],
    sources: [
      { label: 'Decreto nº 12.797/2025 (Salário Mínimo 2026)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/D12797.htm' },
      { label: 'Lei nº 15.270/2025 (IRRF e Redutor)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15270.htm' },
      { label: 'Tabela de Contribuição Mensal INSS', url: 'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal' },
    ],
  },
  'ferias-clt': {
    slug: 'ferias-clt',
    title: 'Férias CLT 2026: como calcular, vender e dividir',
    description:
      'Aprenda a calcular férias com 1/3, venda de 10 dias, fracionamento e faltas, e veja INSS e IRRF em um exemplo resolvido de R$ 3.000.',
    h1: 'Férias CLT 2026: como calcular, vender, dividir e o que é descontado',
    summary:
      'Após 12 meses de trabalho você tem direito a 30 dias de férias com adicional de 1/3 constitucional. É possível vender até 10 dias (abono pecuniário) e dividir em até 3 períodos. O pagamento ocorre até 2 dias antes do início.',
    updatedAt: '03/12/2026',
    updatedIso: '2026-12-03',
    calculatorTo: '/ferias',
    calculatorLabel: 'Abrir Calculadora de Férias CLT',
    sections: [
      {
        heading: '1. Exemplo resolvido com salário de R$ 3.000,00 (30 dias)',
        paragraphs: [
          'Férias: R$ 3.000,00 + 1/3 constitucional de R$ 1.000,00 = R$ 4.000,00 brutos. Em 2026, o INSS progressivo é de R$ 368,60 e o IRRF é R$ 0,00 (isenção até R$ 5.000,00), resultando em R$ 3.631,40 líquidos.',
        ],
      },
      {
        heading: '2. Faltas, abono pecuniário e fracionamento',
        paragraphs: [
          'Pelo art. 130 da CLT, até 5 faltas injustificadas mantêm 30 dias; de 6 a 14 reduzem para 24; de 15 a 23 para 18; de 24 a 32 para 12; acima de 32 perde-se o direito.',
          'O fracionamento permite até 3 períodos com concordância do empregado (um com mínimo de 14 dias e os demais com mínimo de 5 dias), não podendo iniciar nos 2 dias anteriores a feriado ou DSR (art. 134).',
        ],
      },
    ],
    sources: [
      { label: 'CLT — Decreto-Lei nº 5.452/1943 (arts. 129 a 145)', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm' },
      { label: 'Lei nº 15.270/2025 (IRRF)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15270.htm' },
    ],
  },
  'decimo-terceiro-2026': {
    slug: 'decimo-terceiro-2026',
    title: '13º salário 2026: datas, cálculo e descontos',
    description:
      'Veja os prazos do 13º em 2026, como calcular as duas parcelas e o proporcional, e quanto sobra depois de INSS e IRRF, com exemplo.',
    h1: '13º salário 2026: datas, cálculo e descontos',
    summary:
      'O 13º é pago em duas parcelas: a 1ª (50% sem descontos) até 30/11 e a 2ª (com INSS e IRRF) até 20/12. Em 2026, 20/12 cai em um domingo — a orientação usual é antecipar o pagamento para sexta-feira, 18/12/2026.',
    updatedAt: '03/12/2026',
    updatedIso: '2026-12-03',
    calculatorTo: '/decimo-terceiro',
    calculatorLabel: 'Abrir Calculadora de 13º Salário',
    sections: [
      {
        heading: '1. Exemplo resolvido com salário de R$ 5.000,00 (12 meses)',
        paragraphs: [
          '1ª parcela (sem descontos): R$ 2.500,00. Sobre o total de R$ 5.000,00 incidem INSS de R$ 501,51 e IRRF de R$ 0,00 em 2026. Assim, a 2ª parcela líquida é de R$ 1.998,49 e o total líquido recebido no ano é R$ 4.498,49.',
        ],
      },
      {
        heading: '2. Proporcionalidade e tributação exclusiva',
        paragraphs: [
          'Cada mês com 15 dias ou mais trabalhados garante 1/12 avos. O INSS e o IRRF do 13º são calculados separadamente do salário mensal, sem somar os rendimentos.',
        ],
      },
    ],
    sources: [
      { label: 'Lei nº 4.090/1962 (Gratificação de Natal)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l4090.htm' },
      { label: 'Lei nº 4.749/1965 (Pagamento em duas parcelas)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l4749.htm' },
    ],
  },
  'rescisao-clt': {
    slug: 'rescisao-clt',
    title: 'Rescisão CLT: o que recebo em cada tipo de demissão',
    description:
      'Compare as verbas da rescisão: sem justa causa, justa causa, pedido de demissão e acordo, com aviso prévio, FGTS, multa e prazo de pagamento.',
    h1: 'Rescisão CLT: o que você recebe em cada tipo de desligamento',
    summary:
      'As verbas rescisórias dependem do motivo da saída (sem justa causa, justa causa, pedido de demissão ou acordo art. 484-A). O prazo legal de pagamento é de até 10 dias corridos após o término do contrato (art. 477, §6º da CLT).',
    updatedAt: '03/12/2026',
    updatedIso: '2026-12-03',
    calculatorTo: '/rescisao',
    calculatorLabel: 'Abrir Calculadora de Rescisão CLT',
    sections: [
      {
        heading: '1. Aviso prévio proporcional e multa do FGTS',
        paragraphs: [
          'Na dispensa sem justa causa, o aviso prévio é de 30 dias mais 3 dias por ano completo de serviço, até o limite de 90 dias (Lei nº 12.506/2011). A multa de 40% incide sobre todo o saldo do FGTS depositado no contrato.',
          'No acordo consensual (art. 484-A), o aviso indenizado é pago pela metade (50%), a multa do FGTS é de 20% e o saque é de até 80%, sem direito ao seguro-desemprego.',
        ],
      },
      {
        heading: '2. Pedido de demissão e justa causa',
        paragraphs: [
          'Quem pede demissão recebe saldo de salário, férias vencidas/proporcionais + 1/3 e 13º proporcional, mas não saca o FGTS na saída (o saldo permanece na conta) e não tem multa de 40% nem seguro-desemprego.',
          'Na justa causa são devidos apenas saldo de salário e férias vencidas + 1/3.',
        ],
      },
    ],
    sources: [
      { label: 'CLT — arts. 477, 483, 484-A e 487 a 491', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm' },
      { label: 'Lei nº 12.506/2011 (Aviso Prévio Proporcional)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12506.htm' },
    ],
  },
  'horas-extras-dsr': {
    slug: 'horas-extras-dsr',
    title: 'Horas extras e DSR 2026: como calcular passo a passo',
    description:
      'Calcule hora extra de 50% e 100%, adicional noturno e DSR com exemplo de R$ 3.000. Veja limites, banco de horas e reflexos no 13º e nas férias.',
    h1: 'Horas extras e DSR em 2026: como calcular passo a passo',
    summary:
      'A hora extra vale no mínimo 50% a mais que a hora normal (e 100% em domingos e feriados sem folga compensatória). O DSR sobre horas extras é calculado à parte e extras habituais refletem em férias, 13º e FGTS.',
    updatedAt: '03/12/2026',
    updatedIso: '2026-12-03',
    calculatorTo: '/horas-extras',
    calculatorLabel: 'Abrir Calculadora de Horas Extras e DSR',
    sections: [
      {
        heading: '1. Exemplo resolvido com salário de R$ 3.000,00 (divisor 220)',
        paragraphs: [
          'Hora normal: R$ 3.000,00 ÷ 220 = R$ 13,64. Hora extra 50%: R$ 20,45. Hora extra 100%: R$ 27,27.',
          'Com 40 horas extras de 50% (R$ 818,18) em um mês com 25 dias úteis e 5 domingos/feriados: DSR = 818,18 ÷ 25 × 5 = R$ 163,64, totalizando R$ 981,82 brutos em extras + DSR.',
        ],
      },
      {
        heading: '2. Adicional noturno e banco de horas',
        paragraphs: [
          'O trabalho urbano entre 22h e 5h tem adicional mínimo de 20% e hora reduzida de 52min30s (art. 73 da CLT). O limite ordinário é de 2 horas extras por dia (art. 59).',
        ],
      },
    ],
    sources: [
      { label: 'Constituição Federal — art. 7º, XIII e XVI', url: 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm' },
      { label: 'Lei nº 605/1949 (DSR)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l0605.htm' },
    ],
  },
};
