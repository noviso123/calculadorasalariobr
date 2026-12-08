export type GuideArticleSlug =
  | 'salario-liquido-2026'
  | 'ferias-clt'
  | 'decimo-terceiro-2026'
  | 'rescisao-clt'
  | 'horas-extras-dsr'
  | 'jovem-aprendiz';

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
  // Links internos reais (além do CTA da calculadora): renderizados pela
  // GuideArticleView como "Veja também". O corpo das seções é texto puro.
  relatedLinks?: Array<{ to: string; label: string }>;
  // Perguntas frequentes do guia (P1-2 auditoria massiva 08/12): redigidas a
  // partir das seções do próprio guia; alimentam a seção visível de FAQ e o
  // FAQPage JSON-LD da página do guia.
  faqs?: Array<{ q: string; a: string }>;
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
      'O salário líquido é o bruto menos INSS, IRRF e descontos opcionais. Em 2026, quem ganha até R$ 5.000,00 não paga IRRF na fonte; entre R$ 5.000,01 e R$ 7.350,00 há redução gradual pelo redutor da Lei nº 15.270/2025; acima disso vale a tabela cheia. O INSS é progressivo, com teto de R$ 8.475,55 e desconto máximo de R$ 988,09, e o FGTS (8%) é pago pela empresa. Este guia traz a tabela por faixa salarial e exemplos resolvidos com os valores oficiais de 2026.',
    updatedAt: '06/12/2026',
    updatedIso: '2026-12-06',
    calculatorTo: '/',
    calculatorLabel: 'Abrir Calculadora de Salário Líquido 2026',
    relatedLinks: [{ to: '/guia/jovem-aprendiz', label: 'Guia: Jovem Aprendiz' }],
  faqs: [
    {
      q: 'Qual é a ordem certa do cálculo do salário líquido?',
      a: 'Primeiro o INSS progressivo sobre o bruto; depois a base do IRRF (bruto menos INSS e deduções legais); por fim a tabela do IRRF sobre essa base. O líquido é o bruto menos INSS, IRRF e outros descontos, mais acréscimos como o salário-família, quando devido.',
    },
    {
      q: 'Quem ganha até R$ 5.000,00 paga IRRF em 2026?',
      a: 'Não: em 2026 há isenção total de IRRF na fonte para rendimentos tributáveis de até R$ 5.000,00 por mês (Lei nº 15.270/2025). Entre R$ 5.000,01 e R$ 7.350,00 aplica-se o redutor linear gradual.',
    },
    {
      q: 'O FGTS é descontado do salário do trabalhador?',
      a: 'Não. O depósito de 8% do FGTS é obrigação da empresa, pago além do salário bruto, sem nenhum desconto no holerite. Para Jovem Aprendiz, a alíquota é de 2%.',
    },
  ],
    sections: [
      {
        heading: '1. O que é salário líquido e por que o valor do contrato não é o que cai na conta',
        paragraphs: [
          'O salário líquido é o valor que cai na conta depois dos descontos obrigatórios — INSS e IRRF — e dos autorizados, como vale-transporte e plano de saúde. O salário bruto é o valor do contrato, antes de qualquer desconto. A diferença entre os dois não é um percentual fixo: ela muda com o salário, porque INSS e IRRF são progressivos.',
          'Quem ganha o salário mínimo de R$ 1.621,00 perde só R$ 121,58 de INSS e não paga IRRF, ficando com R$ 1.499,42. Quem ganha R$ 10.000,00 perde R$ 988,09 de INSS e R$ 1.569,55 de IRRF, ficando com R$ 7.442,36. Comparar propostas só pelo bruto pode levar a uma decisão errada. Os valores deste guia são os oficiais de 2026: mínimo de R$ 1.621,00 (Decreto nº 12.797/2025), INSS com teto de R$ 8.475,55 (Portaria MPS/MF nº 13/2026) e IRRF da Lei nº 15.270/2025.',
        ],
      },
      {
        heading: '2. A ordem certa da conta: primeiro o INSS, depois o IRRF',
        paragraphs: [
          'O cálculo segue sempre a mesma ordem. Primeiro, o INSS progressivo sobre o bruto, somado a adicionais como horas extras, insalubridade e periculosidade. Depois, a base do IRRF: o bruto menos o INSS e as deduções permitidas. Por fim, a tabela do IRRF sobre essa base, menos o redutor quando aplicável, e os demais descontos da folha.',
          'A ordem importa porque o INSS reduz a base do IRRF: quanto maior o INSS, menor o imposto. Por isso o IRRF nunca deve ser calculado direto sobre o bruto. A fórmula é: líquido = bruto − INSS − IRRF − outros descontos (vale-transporte, plano de saúde, consignado, faltas) + acréscimos (como o salário-família, quando devido).',
        ],
      },
      {
        heading: '3. Tabela do INSS 2026: alíquotas progressivas por faixa',
        paragraphs: [
          'O INSS de 2026 é progressivo: cada alíquota incide só sobre a parte do salário dentro daquela faixa, não sobre o salário inteiro. As faixas são: 7,5% até R$ 1.621,00; 9% de R$ 1.621,01 a R$ 2.902,84; 12% de R$ 2.902,85 a R$ 4.354,27; e 14% de R$ 4.354,28 até o teto de R$ 8.475,55. Acima do teto, o desconto trava em R$ 988,09 por mês.',
          'Ninguém paga 14% sobre o salário inteiro. Quem ganha R$ 3.000,00 paga 7,5% sobre os primeiros R$ 1.621,00, 9% sobre a parte até R$ 2.902,84 e 12% só sobre os R$ 97,16 restantes, totalizando R$ 248,60 — alíquota efetiva de 8,29%. Os acumulados ajudam a conferir: até R$ 1.621,00, R$ 121,58; até R$ 2.902,84, R$ 236,94; até R$ 4.354,27, R$ 411,11; no teto, R$ 988,09. Como o desconto trava, a alíquota efetiva cai nos salários altos: em R$ 20.000,00, é de 4,94%.',
        ],
      },
      {
        heading: '4. Tabela por faixa salarial 2026: quanto sobra do bruto ao líquido',
        paragraphs: [
          'A tabela considera um trabalhador sem dependentes, sem horas extras, sem adicionais e sem descontos opcionais, para isolar o efeito do INSS e do IRRF. Com dependentes, o IRRF cai (seção 11); com extras ou adicionais, o bruto e os descontos sobem juntos.',
          'R$ 1.621,00 (salário mínimo) — INSS R$ 121,58 · IRRF R$ 0,00 · Líquido R$ 1.499,42.',
          'R$ 2.000,00 — INSS R$ 155,69 · IRRF R$ 0,00 · Líquido R$ 1.844,31.',
          'R$ 3.000,00 — INSS R$ 248,60 · IRRF R$ 0,00 · Líquido R$ 2.751,40.',
          'R$ 4.000,00 — INSS R$ 368,60 · IRRF R$ 0,00 · Líquido R$ 3.631,40.',
          'R$ 5.000,00 — INSS R$ 501,51 · IRRF R$ 0,00 · Líquido R$ 4.498,49.',
          'R$ 6.000,00 — INSS R$ 641,51 · IRRF R$ 385,10 · Líquido R$ 4.973,39.',
          'R$ 7.000,00 — INSS R$ 781,51 · IRRF R$ 754,74 · Líquido R$ 5.463,75.',
          'R$ 8.000,00 — INSS R$ 921,51 · IRRF R$ 1.037,85 · Líquido R$ 6.040,64.',
          'R$ 10.000,00 — INSS R$ 988,09 · IRRF R$ 1.569,55 · Líquido R$ 7.442,36.',
          'R$ 15.000,00 — INSS R$ 988,09 · IRRF R$ 2.944,55 · Líquido R$ 11.067,36.',
          'R$ 20.000,00 — INSS R$ 988,09 · IRRF R$ 4.319,55 · Líquido R$ 14.692,36.',
          'Três leituras merecem atenção. O IRRF é zero até R$ 5.000,00, mas entre R$ 5.000,00 e R$ 6.000,00 o líquido cresce só R$ 474,90, porque o IRRF salta de zero para R$ 385,10. Acima de R$ 8.475,55, o INSS trava e todo aumento do bruto é tributado só pelo IRRF. A carga total (INSS + IRRF) é de 8,29% em R$ 3.000,00, 10,03% em R$ 5.000,00, 25,58% em R$ 10.000,00 e 26,54% em R$ 20.000,00.',
        ],
      },
      {
        heading: '5. IRRF 2026: isenção até R$ 5.000,00 e o redutor da Lei nº 15.270/2025',
        paragraphs: [
          'A mudança central do IRRF em 2026 é a isenção total na fonte até R$ 5.000,00 por mês (Lei nº 15.270/2025). Quem ganha até esse valor não tem IRRF no holerite, mesmo que a tabela indicasse imposto: em R$ 4.000,00 o imposto preliminar é R$ 114,76 e em R$ 5.000,00 é R$ 312,89 — o redutor zera os dois. Entre R$ 5.000,01 e R$ 7.350,00 vale o redutor linear: 978,62 − 0,133145 × rendimento. Em R$ 6.000,00 ele é R$ 179,75; em R$ 7.000,00, R$ 46,61; em R$ 7.350,00, praticamente zero. Acima de R$ 7.350,01 vale a tabela cheia. O redutor usa o rendimento bruto, não a base deduzida — confundir os dois é um erro comum.',
          'A tabela progressiva mensal tem estas faixas: isento até R$ 2.428,80; 7,5% até R$ 2.826,65 (dedução de R$ 182,16); 15% até R$ 3.751,05 (R$ 394,16); 22,5% até R$ 4.664,68 (R$ 675,49); e 27,5% acima disso (R$ 908,73). O imposto é a base vezes a alíquota, menos a dedução da faixa. Sem o redutor, quase todos os salários acima de R$ 2.428,80 pagariam imposto; é ele que garante a isenção até R$ 5.000,00 e a transição suave até R$ 7.350,00.',
        ],
      },
      {
        heading: '6. Base de cálculo do IRRF: desconto simplificado ou deduções legais',
        paragraphs: [
          'Há duas formas de calcular a base do IRRF. Pelas deduções legais, subtraem-se do bruto o INSS, R$ 189,59 por dependente e a pensão alimentícia informada na folha. Pelo desconto simplificado, subtrai-se um valor fixo de R$ 607,20. Vale o cálculo que resultar no menor imposto — a maior dedução — e é a empresa que faz essa comparação na folha.',
          'Sem dependentes, quase sempre vence o simplificado: em R$ 5.000,00, o imposto pela base legal seria R$ 336,67 e pelo simplificado, R$ 312,89 — e é sobre esses R$ 312,89 que o redutor atua até zerar o IRRF. Com dois dependentes e R$ 8.000,00 de bruto, a dedução legal é R$ 1.300,69 (INSS de R$ 921,51 + R$ 379,18), maior que os R$ 607,20: vence a base legal, com imposto de R$ 933,58 contra R$ 1.124,29 do simplificado.',
        ],
      },
      {
        heading: '7. Exemplo resolvido 1 — salário bruto de R$ 3.000,00, sem dependentes',
        paragraphs: [
          'INSS: 7,5% sobre R$ 1.621,00, 9% sobre a parte até R$ 2.902,84 e 12% sobre os R$ 97,16 restantes, totalizando R$ 248,60. Base do IRRF: pelas deduções legais, R$ 3.000,00 − R$ 248,60 = R$ 2.751,40, com imposto de R$ 24,20 (R$ 2.751,40 × 7,5% − R$ 182,16); pelo simplificado, a base é R$ 2.392,80 e o imposto é zero.',
          'Como o rendimento está abaixo de R$ 5.000,00, o redutor cobre qualquer imposto da tabela: IRRF = R$ 0,00. Líquido = R$ 3.000,00 − R$ 248,60 − R$ 0,00 = R$ 2.751,40. A empresa ainda deposita R$ 240,00 de FGTS (8%) na conta vinculada, sem descontar nada do salário.',
        ],
      },
      {
        heading: '8. Exemplo resolvido 2 — salário bruto de R$ 5.000,00, sem dependentes',
        paragraphs: [
          'INSS: 7,5% até R$ 1.621,00, 9% até R$ 2.902,84, 12% até R$ 4.354,27 e 14% sobre os R$ 645,73 restantes, totalizando R$ 501,51. Base do IRRF: pelas deduções legais, R$ 4.498,49, com imposto de R$ 336,67; pelo simplificado, R$ 4.392,80, com imposto de R$ 312,89. Vence o simplificado.',
          'O rendimento está exatamente no limite da isenção e o redutor máximo é R$ 312,89 — igual ao imposto preliminar. IRRF = R$ 312,89 − R$ 312,89 = R$ 0,00. Líquido = R$ 5.000,00 − R$ 501,51 = R$ 4.498,49. O FGTS é R$ 400,00. É o maior salário totalmente isento de IRRF em 2026: a partir de R$ 5.000,01 o redutor diminui e o imposto aparece.',
        ],
      },
      {
        heading: '9. Exemplo resolvido 3 — salário bruto de R$ 6.000,00, sem dependentes',
        paragraphs: [
          'INSS: R$ 411,11 acumulados até R$ 4.354,27, mais 14% sobre os R$ 1.645,73 restantes (R$ 230,40), totalizando R$ 641,51. Base do IRRF: pelas deduções legais, R$ 5.358,49, com imposto de R$ 564,85 (× 27,5% − R$ 908,73); pelo simplificado, R$ 5.392,80, com imposto de R$ 574,29. Vence a base legal.',
          'O rendimento está na faixa de transição: redutor = 978,62 − 0,133145 × 6.000,00 = R$ 179,75. IRRF = R$ 564,85 − R$ 179,75 = R$ 385,10. Líquido = R$ 6.000,00 − R$ 641,51 − R$ 385,10 = R$ 4.973,39. Ganhar R$ 1.000,00 a mais de bruto elevou o líquido em só R$ 474,90: o IRRF saiu de zero para R$ 385,10 e o INSS subiu R$ 140,00. FGTS: R$ 480,00.',
        ],
      },
      {
        heading: '10. Exemplo resolvido 4 — salário bruto de R$ 10.000,00, sem dependentes',
        paragraphs: [
          'INSS: o salário passa o teto de R$ 8.475,55, então o desconto trava em R$ 988,09 — não em 14% de R$ 10.000,00, que seriam R$ 1.400,00. Base do IRRF: pelas deduções legais, R$ 9.011,91, com imposto de R$ 1.569,55 (× 27,5% − R$ 908,73); pelo simplificado, R$ 9.392,80, com imposto de R$ 1.674,29. Vence a base legal.',
          'Acima de R$ 7.350,00 não há redutor: IRRF = R$ 1.569,55. Líquido = R$ 10.000,00 − R$ 988,09 − R$ 1.569,55 = R$ 7.442,36. FGTS: R$ 800,00. A carga total (INSS + IRRF) é R$ 2.557,64, ou 25,58% do bruto — e qualquer aumento daqui em diante é tributado só pelo IRRF, a 27,5%, pois o INSS não cresce mais.',
        ],
      },
      {
        heading: '11. Exemplo com dependentes — salário bruto de R$ 8.000,00 com 2 dependentes',
        paragraphs: [
          'INSS: R$ 411,11 até R$ 4.354,27, mais 14% sobre os R$ 3.645,73 restantes (R$ 510,40), totalizando R$ 921,51 — dependentes não mudam o INSS. Base do IRRF: dedução de R$ 189,59 por dependente, R$ 379,18 pelos dois. Base legal: R$ 8.000,00 − R$ 921,51 − R$ 379,18 = R$ 6.699,31, imposto de R$ 933,58. Base simplificada: R$ 7.392,80, imposto de R$ 1.124,29. Vence a legal.',
          'Acima de R$ 7.350,00 não há redutor: IRRF = R$ 933,58. Líquido = R$ 8.000,00 − R$ 921,51 − R$ 933,58 = R$ 6.144,91. Sem dependentes, o IRRF seria R$ 1.037,85 e o líquido, R$ 6.040,64: os dois dependentes economizam R$ 104,27 por mês. Dependentes não declarados são dinheiro deixado na mesa — a correção pode ser pedida ao RH a qualquer momento.',
        ],
      },
      {
        heading: '12. O que não é desconto: FGTS, salário-família e os descontos opcionais',
        paragraphs: [
          'O FGTS não é desconto do trabalhador: a empresa deposita 8% do bruto na conta vinculada — R$ 129,68 sobre o mínimo de R$ 1.621,00, R$ 240,00 sobre R$ 3.000,00 e R$ 800,00 sobre R$ 10.000,00 — e esse valor não aparece como desconto no holerite. Se houver desconto rotulado como FGTS, há erro a questionar. O FGTS só é movimentado nas situações previstas em lei, como demissão sem justa causa, aposentadoria ou compra de imóvel.',
          'O salário-família é um acréscimo: R$ 67,54 por filho elegível em 2026, para remuneração de até R$ 1.980,38. Quem ganha o mínimo e tem um filho elegível recebe R$ 1.499,42 + R$ 67,54 = R$ 1.566,96 no mês. Já os descontos opcionais variam: o vale-transporte pode ser descontado em até 6% do bruto; o plano de saúde segue o valor contratado; o consignado é limitado a uma margem sobre o líquido; faltas e adiantamentos reduzem o mês. Horas extras, adicional noturno, insalubridade e periculosidade fazem o inverso: elevam o bruto — e o INSS e o IRRF do mês.',
        ],
      },
      {
        heading: '13. Erros comuns que fazem você calcular o salário líquido errado',
        paragraphs: [
          'O erro mais frequente é aplicar a alíquota mais alta sobre o salário inteiro — 14% sobre R$ 5.000,00 dariam R$ 700,00 de INSS, quando o correto é R$ 501,51. O segundo é ignorar o teto e descontar 14% de salários acima de R$ 8.475,55, quando o máximo é sempre R$ 988,09. O terceiro é tratar o FGTS como desconto: os 8% são obrigação da empresa e não reduzem o líquido.',
          'No IRRF, os erros comuns são usar a tabela antiga, sem isenção até R$ 5.000,00 e sem o redutor; calcular o imposto sobre o bruto, sem subtrair INSS e deduções; e não comparar o simplificado de R$ 607,20 com as deduções legais. Outro equívoco é achar que a isenção vale para qualquer rendimento: o 13º tem tributação própria, separada do salário mensal. E há os erros de contexto: comparar propostas só pelo bruto, esquecer que faltas e extras mudam o holerite do mês e não declarar os dependentes — o que pode custar mais de R$ 100,00 por mês (seção 11).',
        ],
      },
      {
        heading: '14. Como conferir o seu holerite em 5 minutos',
        paragraphs: [
          'Confira o INSS do holerite pelas faixas da seção 3 — nunca acima de R$ 988,09. Depois, confira a base do IRRF (bruto − INSS − R$ 189,59 por dependente − pensão) e compare com o simplificado de R$ 607,20, ficando com o menor imposto. Aplique a tabela, subtraia o redutor se o rendimento estiver entre R$ 5.000,01 e R$ 7.350,00 e confirme IRRF zero até R$ 5.000,00. Some os demais descontos — vale-transporte, plano de saúde, consignado e faltas — e subtraia tudo do bruto. Se algo não fechar, confira se houve extras, adicional noturno, faltas ou adiantamento no mês; persistindo a diferença, peça o demonstrativo detalhado ao RH ou a ajuda de um contador. Para simulações, use a calculadora do site, que aplica as mesmas tabelas oficiais de 2026.',
        ],
      },
      {
        heading: '15. Jovem Aprendiz: o líquido é o mesmo; o que muda é o FGTS',
        paragraphs: [
          'Se você é jovem aprendiz, o salário líquido é igual ao de qualquer empregado CLT com o mesmo bruto: INSS e IRRF são os mesmos. A diferença é o FGTS, de 2% em vez de 8% (Lei nº 8.036/1990, art. 15): com bruto de R$ 1.800,00, o depósito é R$ 36,00 por mês e o líquido é R$ 1.662,31 — o mesmo de quem não é aprendiz. Na calculadora da página inicial, marque "Sou Jovem Aprendiz" para ver o FGTS de 2%. O guia completo do aprendiz, com férias, 13º e rescisão pelo art. 433 da CLT, está em /guia/jovem-aprendiz.',
        ],
      },
    ],
    sources: [
      { label: 'Decreto nº 12.797/2025 (Salário Mínimo 2026)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/D12797.htm' },
      { label: 'Lei nº 15.270/2025 (IRRF e Redutor)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15270.htm' },
      { label: 'Tabela de Contribuição Mensal INSS', url: 'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal' },
      { label: 'Lei nº 8.036/1990 (FGTS)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm' },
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
    updatedAt: '06/12/2026',
    updatedIso: '2026-12-06',
    calculatorTo: '/ferias',
    calculatorLabel: 'Abrir Calculadora de Férias CLT',
    relatedLinks: [{ to: '/guia/jovem-aprendiz', label: 'Guia: Jovem Aprendiz' }],
  faqs: [
    {
      q: 'Posso vender parte das minhas férias?',
      a: 'Sim. Pelo art. 143 da CLT, o empregado pode converter até 1/3 do período de férias em abono pecuniário, ou seja, vender até 10 dias de um período de 30 dias e descansar o restante.',
    },
    {
      q: 'Faltas injustificadas reduzem minhas férias?',
      a: 'Sim, pela escala do art. 130 da CLT: até 5 faltas mantêm 30 dias; de 6 a 14 faltas, 24 dias; de 15 a 23, 18 dias; de 24 a 32, 12 dias; acima de 32 faltas injustificadas, perde-se o direito às férias.',
    },
    {
      q: 'As férias do Jovem Aprendiz têm regra diferente?',
      a: 'O direito é o mesmo — 30 dias com 1/3 constitucional — mas o período deve coincidir, preferencialmente, com as férias escolares do aprendiz.',
    },
  ],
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
      {
        heading: '3. Abono pecuniário: como calcular a venda de 10 dias',
        paragraphs: [
          'Vender férias é converter parte do descanso em dinheiro, e a lei chama esse valor de abono pecuniário. Pelo art. 143 da CLT, é facultado ao empregado converter em abono até um terço das férias a que tiver direito, no valor da remuneração que lhe seria devida nos dias correspondentes. A escolha é do empregado: a empresa não pode impor a venda, nem converter as férias inteiras em dinheiro. Quem tem 30 dias pode vender no máximo 10 e descansar 20; o limite acompanha a redução por faltas da seção 2: 24 dias permitem vender 8, 18 dias permitem 6 e 12 dias permitem 4. O abono deve ser requerido até 15 dias antes do fim do período aquisitivo, por escrito e com comprovante, e vale só para aquele período. Nas férias coletivas, pelo § 2º do art. 143, a conversão depende de acordo coletivo com o sindicato, e não de requerimento individual.',
          'O valor do abono sai da remuneração da época das férias, e não de um valor fixo. Calcule o valor do dia dividindo a remuneração por 30 e multiplique-o pelos dias vendidos. Sobre o abono também incide o terço: na calculadora, o abono é a remuneração dos dias vendidos e o terço é um terço desse valor, como nos dias de descanso. A base não é só o salário contratual: pelo art. 142, § 5º, da CLT, os adicionais por trabalho extraordinário, noturno, insalubre ou perigoso entram no salário que serve de base às férias, e a calculadora soma a média de horas extras e adicionais à remuneração-base. Quem recebe esses adicionais deve conferir a remuneração-base usada no recibo, em vez de multiplicar só o salário do contrato. O abono é pago junto com as férias, até dois dias antes do início do descanso, conforme o art. 145.',
          'Com o salário de R$ 3.000,00 da seção 1, sem extras e sem dependentes, vendendo 10 dias e descansando 20: O valor do dia é R$ 3.000,00 ÷ 30 = R$ 100,00. As férias dos 20 dias são R$ 100,00 × 20 = R$ 2.000,00, com um terço de R$ 666,67. O abono dos 10 dias é R$ 100,00 × 10 = R$ 1.000,00, com um terço de R$ 333,33. Somadas, o bruto é R$ 2.000,00 + R$ 666,67 + R$ 1.000,00 + R$ 333,33 = R$ 4.000,00, o mesmo bruto das férias integrais da seção 1. Na calculadora, a base de INSS e IRRF é só a parte gozada: R$ 2.000,00 + R$ 666,67 = R$ 2.666,67. O INSS de 2026 é R$ 215,69: 7,5% sobre R$ 1.621,00 (R$ 121,58) mais 9% sobre R$ 1.045,67 (R$ 94,11), e o IRRF é R$ 0,00 (rendimento abaixo da isenção de R$ 5.000,00). O líquido do pagamento das férias é R$ 4.000,00 − R$ 215,69 = R$ 3.784,31, ou R$ 152,91 a mais que os R$ 3.631,40 das férias integrais. Os 10 dias vendidos serão trabalhados e pagos como salário normal na folha do mês.',
          'A tributação do abono exige atenção antes de tratar esse valor como definitivo. Na função calculateVacation, em src/services/taxService.ts, a base tributável é apenas a soma das férias gozadas com o seu terço; o abono e o seu terço entram no total bruto, mas não na base do INSS nem do IRRF da calculadora. O art. 144 da CLT diz que o abono não integra a remuneração para os efeitos da legislação do trabalho, o que é coerente com esse tratamento, mas o repositório não traz fonte tributária específica sobre INSS, IRRF e FGTS sobre o abono e o seu terço. Se no holerite o abono aparecer com desconto de INSS ou IRRF, ou o líquido for diferente de R$ 3.784,31, não assuma erro nem acerto: confira as rubricas no recibo e confirme o tratamento com o RH ou um contador antes de assinar. Confira sozinho a parte gozada: dia de R$ 100,00, terço de R$ 666,67, INSS de R$ 215,69 e IRRF de R$ 0,00.',
        ],
      },
      {
        heading: '4. Férias coletivas, férias vencidas em dobro e o que conferir no recibo',
        paragraphs: [
          'Nas férias coletivas, a empresa para para descansar todos ao mesmo tempo, ou um setor inteiro, em vez de marcar as férias de cada um. O art. 139 permite concedê-las a todos os empregados ou a determinados estabelecimentos ou setores, em até dois períodos por ano, nenhum inferior a 10 dias corridos. A decisão é da empresa, que deve comunicar início e fim ao órgão local do Ministério do Trabalho com 15 dias de antecedência, indicando os estabelecimentos ou setores abrangidos, e, no mesmo prazo, enviar cópia ao sindicato e afixar aviso nos locais de trabalho. Os dias gozados entram na conta das férias individuais, e o pagamento segue a mesma regra: remuneração e terço até dois dias antes do descanso.',
          'Quem ainda não completou 12 meses não fica de fora das coletivas, mas recebe de forma proporcional. Pelo art. 140 da CLT, quem foi contratado há menos de 12 meses goza férias proporcionais, e um novo período aquisitivo começa a partir daí. Cada mês vale um doze avos: quem trabalhou 6 meses tem direito a 15 dias, metade dos 30. Com R$ 3.000,00, esses 15 dias valem R$ 3.000,00 ÷ 30 × 15 = R$ 1.500,00, com um terço de R$ 500,00: R$ 2.000,00 brutos. O INSS de 2026 é R$ 155,69 (7,5% sobre R$ 1.621,00 = R$ 121,58, mais 9% sobre R$ 379,00 = R$ 34,11) e o IRRF é R$ 0,00, abaixo da isenção de R$ 5.000,00: líquido de R$ 1.844,31. Guarde a data de início do novo período aquisitivo, que define quando você adquire as próximas férias.',
          'Férias vencidas são as que a empresa deixou de conceder dentro do prazo. A cada 12 meses, o empregado completa um período aquisitivo; pelo art. 134, a empresa tem os 12 meses seguintes, o período concessivo, para conceder o descanso. Concedidas depois desse prazo, o art. 137 determina o pagamento em dobro da respectiva remuneração. Com R$ 3.000,00, as férias normais são R$ 3.000,00 + R$ 1.000,00 de terço = R$ 4.000,00 brutos; em dobro, R$ 8.000,00 brutos. O dobro é sobre a remuneração com o terço, não só sobre o salário, e vale mesmo que o descanso seja gozado. Se o prazo vencer sem concessão, o empregado pode pedir à Justiça do Trabalho que fixe a época do gozo, com multa diária de 5% do salário mínimo, R$ 81,05 por dia em 2026, até o cumprimento. Os R$ 8.000,00 são o valor bruto: a calculadora não modela o pagamento em dobro, então INSS e IRRF sobre ele não foram calculados aqui e devem ser conferidos no recibo e com o RH.',
          'Outro valor que aparece junto com as férias é o adiantamento da primeira parcela do 13º, mas ele não é parte das férias nem um valor a mais. Pela Lei nº 4.749/1965, art. 2º, § 2º, ele será pago nas férias sempre que o empregado o requerer no mês de janeiro do ano correspondente. É metade do salário: com R$ 3.000,00, são R$ 1.500,00, e a calculadora soma metade da remuneração-base ao pagamento das férias. Quem o recebe ganha R$ 1.500,00 a mais naquele pagamento, mas o valor será descontado na segunda parcela do 13º, em dezembro, quando INSS e IRRF são calculados sobre o total. No recibo, separe as rubricas: férias com terço, abono se houver, e adiantamento do 13º, que é antecipação e não acréscimo.',
          'Antes de assinar, confira o recibo linha por linha, com o aviso em mãos. Primeiro, as datas: período aquisitivo, início e fim do descanso e dias gozados — a concessão deve ser comunicada por escrito com 30 dias de antecedência (art. 135). Segundo, os valores: salário-base usado, férias dos dias gozados, terço, abono discriminado se você vendeu dias e adiantamento do 13º se você o pediu em janeiro. Terceiro, o pagamento: férias e abono até dois dias antes do descanso (art. 145), e a quitação indica início e fim das férias. Quarto, os descontos: confira o INSS pelas faixas de 2026 e o IRRF pela isenção até R$ 5.000,00, e desconfie de desconto sem rubrica. Se algum número não fechar, peça o demonstrativo detalhado ao RH e guarde cópia do recibo e do aviso.',
        ],
      },
      {
        heading: '5. Jovem Aprendiz: férias junto com as férias escolares',
        paragraphs: [
          'As férias do aprendiz valem o mesmo que as dos demais empregados — 30 dias com 1/3 — mas o período tem regra própria: as férias do aprendiz devem coincidir, preferencialmente, com as férias escolares (Decreto nº 9.579/2018, art. 68) e, para o aprendiz menor de 18 anos, a coincidência com um período de férias escolares é obrigatória (IN SIT nº 146/2018, art. 19). Quem tem menos de 18 anos também não pode vender férias (abono pecuniário, CLT art. 143, § 3º) nem fracioná-las (art. 134, § 2º); o aprendiz de 18 a 24 anos pode, como os demais. Na calculadora de férias, marque "Sou Jovem Aprendiz" para ver a nota com essas regras. O guia completo do aprendiz está em /guia/jovem-aprendiz.',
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
    updatedAt: '06/12/2026',
    updatedIso: '2026-12-06',
    calculatorTo: '/decimo-terceiro',
    calculatorLabel: 'Abrir Calculadora de 13º Salário',
    relatedLinks: [{ to: '/guia/jovem-aprendiz', label: 'Guia: Jovem Aprendiz' }],
  faqs: [
    {
      q: 'Quando recebo a 1ª e a 2ª parcela do 13º?',
      a: 'A 1ª parcela é um adiantamento de 50% do bruto, sem descontos, pago entre fevereiro e novembro (até 30 de novembro). A 2ª parcela é paga até 20 de dezembro, com os descontos de INSS e IRRF.',
    },
    {
      q: 'Quem entrou no meio do ano recebe o 13º integral?',
      a: 'Não. O 13º é proporcional: 1/12 da remuneração por mês de serviço, e a fração igual ou superior a 15 dias trabalhados conta como mês integral.',
    },
    {
      q: 'O IRRF do 13º soma com o do salário mensal?',
      a: 'Não. O INSS e o IRRF do 13º são calculados separadamente do salário mensal, sem somar os rendimentos — é a tributação exclusiva do 13º.',
    },
  ],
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
      {
        heading: '3. Calendário completo do 13º em 2026 e o que muda quando o prazo cai no fim de semana',
        paragraphs: [
          'O calendário do 13º em 2026 tem duas datas. A 1ª parcela é um adiantamento: pela Lei nº 4.749/1965 (art. 2º), o empregador paga, entre os meses de fevereiro e novembro, de uma só vez, metade do salário recebido pelo empregado no mês anterior. Como a janela do adiantamento termina em novembro, o limite prático da 1ª parcela em 2026 é 30/11/2026, uma segunda-feira — dia útil, sem necessidade de antecipação. A 2ª parcela, com os descontos de INSS e IRRF, deve ser paga até 20/12 de cada ano (Lei nº 4.749/1965, art. 1º). Em 2026, 20/12 cai em um domingo.',
          'Quando o prazo cai em fim de semana ou feriado, o pagamento não pode simplesmente escorregar para o dia útil seguinte, porque aí já estaria depois da data-limite: ele precisa ser antecipado para o dia útil anterior. É o caso da 2ª parcela de 2026: 20/12 é domingo e 19/12 é sábado, então o pagamento deve ser feito até sexta-feira, 18/12/2026. A antecipação não muda nenhum valor — só a data em que o dinheiro cai na conta. Exemplo com o salário de R$ 5.000,00 da seção 1, para quem trabalhou o ano todo: a 1ª parcela é R$ 2.500,00, paga até 30/11; sobre o total de R$ 5.000,00 incidem INSS de R$ 501,51 e IRRF de R$ 0,00; a 2ª parcela líquida é R$ 5.000,00 − R$ 501,51 − R$ 2.500,00 = R$ 1.998,49, paga até 18/12; o total líquido do ano é R$ 2.500,00 + R$ 1.998,49 = R$ 4.498,49. Se a empresa pagar a 2ª parcela em 18/12 ou antes, está dentro do prazo; se deixar para 21/12, segunda-feira, estará atrasada, mesmo sendo o primeiro dia útil depois do domingo.',
          'Receber por quinzena não muda nada no calendário do 13º: ele continua sendo uma gratificação anual, paga nas mesmas duas parcelas, e não surge uma parcela extra por quinzena. O que muda para quem tem salário variável é a base do cálculo. A gratificação corresponde a 1/12 da remuneração devida em dezembro por mês de serviço (Lei nº 4.090/1962, art. 1º, § 1º), ou seja, a referência é a remuneração — não apenas o salário-base fixo. Horas extras e adicionais habituais integram a remuneração e, portanto, a base do 13º: no cálculo do site, a função do 13º soma ao salário bruto os valores de horas extras e adicionais informados. Já o período da média a usar para as parcelas variáveis não está fixado nas fontes do repositório; antes de aceitar o valor, confira no holerite e na convenção coletiva qual média a empresa aplica.',
          'Há ainda um detalhe de calendário que muita gente desconhece: quem quiser receber o adiantamento junto com as férias precisa requerer isso no mês de janeiro do ano correspondente (Lei nº 4.749/1965, art. 2º, § 2º). Nesse caso, a 1ª parcela vem no pagamento das férias, e em dezembro resta apenas a 2ª parcela, com os descontos. Para conferir se tudo foi pago certo, guarde os comprovantes das duas parcelas e compare as datas com o calendário acima e os valores com o cálculo das seções 1 e 2: 1ª parcela sem desconto, 2ª parcela com INSS e IRRF calculados sobre o total do 13º, separadamente do salário de dezembro.',
        ],
      },
      {
        heading: '4. 13º proporcional: quem entrou no meio do ano e o 13º na rescisão',
        paragraphs: [
          'Quem não trabalhou o ano inteiro recebe o 13º proporcional: 1/12 da remuneração por mês de serviço, e a fração igual ou superior a 15 dias de trabalho conta como mês integral (Lei nº 4.090/1962, art. 1º, §§ 1º e 2º). A contagem é mês a mês, e não por dias corridos no ano: um dia a mais ou a menos em um único mês pode mudar o número de avos. Exemplo: quem foi admitido em 17/03/2026 trabalhou de 17 a 31 de março, 15 dias, e março conta como um mês inteiro; quem foi admitido em 18/03/2026 trabalhou 14 dias em março, e março não conta. As faltas legais e justificadas não são deduzidas para esse cálculo (Lei nº 4.090/1962, art. 2º).',
          'Exemplo resolvido — admitido em 16/03/2026, salário fixo de R$ 5.000,00, sem dependentes e sem extras. De 16 a 31 de março são 16 dias, então março conta; de março a dezembro são 10 avos. Bruto proporcional: R$ 5.000,00 ÷ 12 × 10 = R$ 4.166,67. INSS sobre o total: R$ 236,94 acumulados até R$ 2.902,84, mais 12% sobre os R$ 1.263,83 restantes (R$ 151,66), totalizando R$ 388,60. IRRF: a base legal é R$ 4.166,67 − R$ 388,60 = R$ 3.778,07, com imposto preliminar de R$ 174,58; pelo desconto simplificado, a base é R$ 4.166,67 − R$ 607,20 = R$ 3.559,47, com imposto preliminar de R$ 139,76 — vence o simplificado. Como o rendimento de R$ 4.166,67 está abaixo do limite de isenção de R$ 5.000,00, o redutor cobre os R$ 139,76 e o IRRF é R$ 0,00. A 1ª parcela é metade do bruto, R$ 2.083,33; a 2ª parcela líquida é R$ 4.166,67 − R$ 388,60 − R$ 2.083,33 = R$ 1.694,74; o total líquido é R$ 2.083,33 + R$ 1.694,74 = R$ 3.778,07.',
          'Exemplo resolvido — o mesmo trabalhador, desligado sem justa causa em 30/06/2026, sem ter recebido adiantamento do 13º. De março a junho são 4 avos (março conta, com 16 dias trabalhados). O 13º proporcional é calculado sobre a remuneração do mês da rescisão (Lei nº 4.090/1962, art. 3º): R$ 5.000,00 ÷ 12 × 4 = R$ 1.666,67. INSS: 7,5% sobre R$ 1.621,00 (R$ 121,58) mais 9% sobre os R$ 45,67 restantes (R$ 4,11), totalizando R$ 125,69. IRRF: a base é R$ 1.666,67 − R$ 125,69 = R$ 1.540,98, abaixo da primeira faixa tributável, então o IRRF é R$ 0,00. O valor líquido do 13º proporcional é R$ 1.666,67 − R$ 125,69 = R$ 1.540,98, pago junto com as demais verbas rescisórias. Se o trabalhador já tivesse recebido o adiantamento, esse valor seria compensado com a gratificação devida na rescisão (Lei nº 4.749/1965, art. 3º). O 13º proporcional também é devido no pedido de demissão e no acordo; na dispensa por justa causa, não há 13º proporcional.',
          'Antes de assinar a rescisão, confira três pontos. Primeiro, o número de avos: conte mês a mês, com a regra dos 15 dias, do início do ano — ou da admissão, se ela foi neste ano — até o mês da saída. Segundo, a base: o cálculo usa a remuneração do mês da rescisão, incluindo os adicionais habituais, e não o salário de janeiro. Terceiro, os descontos: INSS e IRRF do 13º proporcional são calculados separadamente do saldo de salário e das demais verbas, sobre o valor do 13º, como no exemplo acima. Um caso que exige atenção é o do aviso prévio indenizado, cuja projeção pode estender a contagem de avos para além da data da saída: como o repositório trata essa projeção com regras próprias no cálculo da rescisão, confira o resultado na calculadora de rescisão do site ou com o RH antes de aceitar o valor.',
        ],
      },
      {
        heading: '5. Jovem Aprendiz: 13º proporcional como os demais',
        paragraphs: [
          'O 13º do aprendiz segue a mesma regra: 1/12 por mês com 15 dias ou mais trabalhados. Com bruto de R$ 1.800,00 e 12 meses, o total é R$ 1.800,00 (1ª parcela de R$ 900,00 e 2ª de R$ 762,31); com 6 meses, R$ 900,00 (1ª de R$ 450,00 e 2ª de R$ 382,50). A única diferença é o FGTS, de 2% em vez de 8%. O 13º proporcional também é devido na rescisão do aprendiz, exceto na dispensa por falta grave (art. 433 da CLT). Na calculadora de 13º, marque "Sou Jovem Aprendiz" para ver a nota. O guia completo do aprendiz está em /guia/jovem-aprendiz.',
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
    updatedAt: '06/12/2026',
    updatedIso: '2026-12-06',
    calculatorTo: '/rescisao',
    calculatorLabel: 'Abrir Calculadora de Rescisão CLT',
    relatedLinks: [{ to: '/guia/jovem-aprendiz', label: 'Guia: Jovem Aprendiz' }],
  faqs: [
    {
      q: 'O que recebo na dispensa sem justa causa?',
      a: 'Saldo de salário, aviso prévio proporcional (30 dias mais 3 dias por ano completo, até 90 dias), férias vencidas e proporcionais com 1/3, 13º proporcional, multa de 40% do FGTS e direito ao seguro-desemprego.',
    },
    {
      q: 'Quem pede demissão tem direito ao quê?',
      a: 'Saldo de salário, férias vencidas e proporcionais com 1/3 e 13º proporcional. Não há multa de 40% do FGTS, não há saque do saldo do FGTS na saída e não há direito ao seguro-desemprego.',
    },
    {
      q: 'Qual o prazo para pagar as verbas rescisórias?',
      a: 'Até 10 dias corridos após o término do contrato (art. 477, §6º, da CLT). É nesse prazo que a empresa deve quitar o valor líquido do termo de rescisão.',
    },
  ],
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
      {
        heading: '3. Passo a passo do cálculo: saldo de salário, aviso prévio, férias e 13º proporcionais',
        paragraphs: [
          'A rescisão é a soma de quatro verbas principais — saldo de salário, aviso prévio, férias e 13º proporcional — menos os descontos de INSS e IRRF. O FGTS e a multa ficam fora dessa conta: são valores a sacar na conta vinculada, não valores pagos no termo de rescisão. Duas regras valem para todas as verbas proporcionais: cada mês conta como um avo quando tem 15 dias ou mais trabalhados, e o aviso prévio indenizado projeta a data de saída para frente — essa projeção conta para os avos de férias e de 13º, como mostra o exemplo abaixo.',
          'Exemplo: dispensa sem justa causa, salário de R$ 3.000,00, admissão em 01/03/2024 e desligamento em 15/06/2026, com aviso prévio indenizado. Considere que as férias vencidas já foram gozadas, não houve adiantamento do 13º, horas extras ou dependentes. Saldo de salário: em junho foram 15 dias trabalhados, então R$ 3.000,00 ÷ 30 × 15 = R$ 1.500,00. Aviso prévio: são 2 anos completos de serviço, então 30 dias + 3 dias por ano = 36 dias, e R$ 3.000,00 ÷ 30 × 36 = R$ 3.600,00. A projeção do aviso leva o fim do contrato de 15/06/2026 para 21/07/2026.',
          'Férias proporcionais: o período aquisitivo atual começou em 01/03/2026 e vai até a data projetada, 21/07/2026 — são 5 avos (março a julho; julho tem 21 dias). Férias: R$ 3.000,00 ÷ 12 × 5 = R$ 1.250,00, mais 1/3 constitucional de R$ 416,67, totalizando R$ 1.666,67. Se houvesse férias vencidas não gozadas, entraria um salário por período — em dobro se o prazo de concessão já tivesse expirado (art. 137 da CLT). 13º proporcional: de janeiro a julho de 2026 são 7 avos, pois julho também tem 21 dias trabalhados na projeção. 13º: R$ 3.000,00 ÷ 12 × 7 = R$ 1.750,00.',
          'O FGTS não entra no total do termo de rescisão, mas é parte do acerto: a empresa depositou 8% do salário por mês, e o saldo estimado é R$ 3.000,00 × 8% × 27 meses = R$ 6.480,00 — os 27 meses vêm dos 836 dias de contrato divididos por 30. Sobre esse saldo incide a multa de 40% da dispensa sem justa causa: R$ 6.480,00 × 40% = R$ 2.592,00. O trabalhador saca, portanto, R$ 9.072,00 de FGTS. Esse saldo é uma estimativa: o valor exato é o do extrato da Caixa, que pode diferir se houve horas extras, adicionais ou depósitos em atraso.',
          'Descontos: o INSS incide sobre o saldo de salário e sobre o 13º proporcional, separadamente. Sobre o saldo de R$ 1.500,00, 7,5% = R$ 112,50. Sobre o 13º de R$ 1.750,00: 7,5% sobre R$ 1.621,00 (R$ 121,58) mais 9% sobre os R$ 129,00 restantes (R$ 11,61), totalizando R$ 133,19. O IRRF é zero nas duas bases (R$ 1.387,50 e R$ 1.616,81), abaixo da faixa de isenção de R$ 2.428,80. O aviso prévio indenizado e as férias indenizadas não sofrem INSS nem IRRF. Total bruto do termo: R$ 1.500,00 + R$ 3.600,00 + R$ 1.666,67 + R$ 1.750,00 = R$ 8.516,67; menos R$ 245,69 de INSS, o líquido é R$ 8.270,98 — fora os R$ 9.072,00 do FGTS. Antes de assinar, confira cada linha no termo de rescisão e, se houve adiantamento do 13º, lembre que metade dele é descontada; a dedução de dependentes na rescisão, quando houver, deve ser conferida no próprio termo.',
          'Dependentes na rescisão: a dedução de R$ 189,59 por dependente vale nas duas bases do IRRF — a do saldo de salário e a do 13º proporcional. Não é um erro nem uma dedução em dobro: o 13º é tributado em separado dos demais rendimentos do mês, e a Receita Federal permite deduzir os dependentes na base do 13º sem prejuízo da mesma dedução usada na base do salário (IN RFB nº 1.500/2014, arts. 13 e 56; RIR/2018, art. 700). É assim que a calculadora do site faz a conta: cada base perde o INSS próprio e os R$ 189,59 por dependente antes de aplicar a tabela do IRRF.',
        ],
      },
      {
        heading: '4. Depois da rescisão: seguro-desemprego, saque do FGTS e prazo de pagamento',
        paragraphs: [
          'O pagamento das verbas rescisórias tem prazo de até 10 dias corridos após o término do contrato (art. 477, §6º, da CLT). É nesse prazo que a empresa deve quitar o valor líquido do termo de rescisão e entregar a documentação da saída. Se o prazo estourar, a lei prevê multa ao empregador (art. 477, §8º) e o trabalhador pode procurar o sindicato da categoria ou um advogado; guarde o termo e os comprovantes, porque são eles que provam as datas e os valores.',
          'O saque do FGTS depende do motivo da saída. Na dispensa sem justa causa, o trabalhador saca o saldo integral da conta vinculada mais a multa de 40% — no exemplo da seção 3, R$ 6.480,00 de saldo + R$ 2.592,00 de multa = R$ 9.072,00. No acordo consensual (art. 484-A), o saque é de até 80% do saldo e a multa é de 20%. No pedido de demissão e na justa causa não há saque imediato: o saldo permanece na conta vinculada e só poderá ser movimentado nas demais hipóteses previstas na Lei nº 8.036/1990, como a compra da casa própria ou a aposentadoria. O saque é feito na Caixa, com os documentos da rescisão; confira o extrato antes, porque o saldo exato é o que está na conta, não a estimativa da calculadora.',
          'O seguro-desemprego só existe na dispensa sem justa causa — não há direito no pedido de demissão, na justa causa nem no acordo (art. 484-A). O número de parcelas depende de quantas vezes o benefício já foi pedido e de quantos meses foram trabalhados: na 1ª solicitação são exigidos pelo menos 12 meses trabalhados nos últimos 18 meses, com 4 parcelas para quem trabalhou de 12 a 23 meses e 5 parcelas a partir de 24 meses; na 2ª solicitação o mínimo cai para 9 meses nos últimos 12 meses; a partir da 3ª, para 6 meses — sempre com 3 a 5 parcelas conforme o tempo trabalhado. O valor da parcela é calculado sobre a média dos 3 últimos salários: em 2026, 80% da média até R$ 2.222,17; R$ 1.777,74 mais 50% do que exceder esse valor, até R$ 3.703,99; acima disso, o teto de R$ 2.518,65 — e nenhuma parcela fica abaixo do piso de R$ 1.621,00.',
          'No exemplo da seção 3, a média dos 3 últimos salários é R$ 3.000,00: a parcela é R$ 1.777,74 + 50% de (R$ 3.000,00 − R$ 2.222,17), ou seja, R$ 1.777,74 + R$ 388,92 = R$ 2.166,66. Como é a 1ª solicitação e foram 27 meses trabalhados, são 5 parcelas, totalizando R$ 10.833,30. O pedido é feito nos canais oficiais do governo (gov.br), e o prazo para dar entrada deve ser conferido nesses mesmos canais, porque ele não está nas tabelas usadas por este guia. Se o pedido for negado ou o valor vier diferente do esperado, o atendimento é feito pelos mesmos canais oficiais, com o termo de rescisão em mãos.',
          'Antes de fechar o assunto, faça três conferências. Primeiro, compare cada linha do termo de rescisão com as contas das seções anteriores — saldo, aviso, férias, 13º, INSS e IRRF — e com o extrato do FGTS. Segundo, confirme se o depósito do FGTS do mês da saída foi feito, porque ele compõe o saldo a sacar. Terceiro, se algum valor divergir, fale primeiro com o RH da empresa; persistindo a diferença, procure o sindicato ou um advogado trabalhista com o termo e os holerites em mãos. A rescisão é o último acerto do contrato: vale a pena conferir com calma, porque depois de assinado fica mais difícil contestar os valores.',
        ],
      },
      {
        heading: '5. Jovem Aprendiz: a rescisão segue o art. 433 da CLT',
        paragraphs: [
          'A rescisão do aprendiz não segue os motivos comuns da CLT: o contrato se extingue no termo, quando o aprendiz completa 24 anos, ou antecipadamente nas hipóteses do art. 433 — desempenho insuficiente, falta grave, ausência injustificada à escola com perda do ano letivo ou pedido do aprendiz. Em regra não há aviso prévio, porque o contrato é por prazo determinado. A multa de 40% e o saque do FGTS só existem na dispensa sem hipótese legal, que ainda gera a indenização do art. 479 (metade da remuneração até o termo) e o seguro-desemprego. O saque é divergente em desempenho insuficiente e ausência escolar, porque depende do código informado no eSocial. Na calculadora de rescisão, marque "Sou Jovem Aprendiz" e escolha a hipótese para simular o seu caso. O guia completo do aprendiz, com a tabela por hipótese e exemplos resolvidos, está em /guia/jovem-aprendiz.',
        ],
      },
    ],
    sources: [
      { label: 'CLT — arts. 477, 483, 484-A e 487 a 491', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm' },
      { label: 'Lei nº 12.506/2011 (Aviso Prévio Proporcional)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12506.htm' },
      { label: 'IN RFB nº 1.500/2014 — normas gerais do IRPF (arts. 13 e 56)', url: 'http://normas.receita.fazenda.gov.br/sijut2consulta/link.action?visao=anotado&idAto=57670' },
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
  faqs: [
    {
      q: 'Quanto vale a hora extra de 50% com salário de R$ 3.000,00?',
      a: 'A hora normal é R$ 3.000,00 dividido por 220, ou seja, R$ 13,64. A hora extra de 50% vale R$ 20,45 e a de 100% (domingos e feriados) vale R$ 27,27.',
    },
    {
      q: 'Como funciona o adicional noturno?',
      a: 'O trabalho urbano entre 22h e 5h tem adicional mínimo de 20% e hora reduzida de 52 minutos e 30 segundos (art. 73 da CLT), o que aumenta a quantidade de horas contadas.',
    },
    {
      q: 'Horas extras refletem em férias, 13º e FGTS?',
      a: 'Sim. Quando as horas extras passam a acontecer todo mês, elas entram na remuneração do trabalhador para outros cálculos — é o chamado reflexo, que alcança férias, 13º, FGTS e rescisão.',
    },
  ],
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
      {
        heading: '3. Banco de horas, compensação e limites por acordo ou convenção',
        paragraphs: [
          'O banco de horas é um acordo para trocar o pagamento da hora extra por folga: em vez de receber o adicional de 50% no mês, o trabalhador acumula as horas excedentes como crédito e depois compensa com saída antecipada, entrada mais tarde ou um dia inteiro de folga. A troca só vale se houver acordo — individual escrito, acordo coletivo ou convenção coletiva — e o limite continua sendo o mesmo da hora extra comum: no máximo 2 horas além da jornada por dia (art. 59 da CLT), sem passar de 10 horas trabalhadas no dia, dentro da jornada normal de 8 horas por dia e 44 horas por semana prevista no art. 7º, XIII, da Constituição. Sem acordo válido, a hora a mais é hora extra e deve ser paga com o adicional, não anotada como crédito. A escala 12x36 é uma exceção prevista no art. 59-A e segue regras próprias, por isso não se mistura com o banco de horas comum.',
          'Os prazos dependem de quem firmou o acordo. Pelo art. 59, § 2º, o banco de horas feito por acordo ou convenção coletiva pode ser compensado em até 1 ano. Pelo § 5º, o banco feito por acordo individual escrito tem prazo máximo de 6 meses. Já a compensação simples, sem banco de horas, pode ser combinada por acordo individual, até tácito, desde que a compensação aconteça dentro do mesmo mês (§ 6º). Na prática, isso significa que o prazo que vale para você está no documento que você assinou ou na convenção da sua categoria — e é ele que deve ser conferido, porque a convenção pode trazer regras próprias, inclusive mais favoráveis que o mínimo da lei.',
          'Exemplo com o salário de R$ 3.000,00 da seção 1 (hora normal de R$ 13,64 e hora extra de 50% de R$ 20,45). Suponha que o trabalhador faça 2 horas extras de segunda a quinta-feira em uma semana: são 8 horas de crédito no banco, que ele pode compensar com uma sexta-feira de folga, sem receber nada a mais naquele mês e sem perder salário. Se, em vez disso, ele acumular 20 horas de crédito no mês e não compensar nenhuma, o valor que deixa de ser folga vira pagamento: 20 × R$ 20,45 = R$ 409,09, mais o DSR de R$ 81,82 (R$ 409,09 ÷ 25 × 5, com os 25 dias úteis e os 5 domingos e feriados da seção 1), totalizando R$ 490,91 brutos. Enquanto a hora está no banco, ela não gera DSR nem adicional: o dinheiro só aparece se a compensação não acontecer dentro do prazo.',
          'Quando o prazo vence sem compensação, o saldo positivo deve ser pago como hora extra, com o adicional correspondente — e, na rescisão, as horas não compensadas também são pagas, calculadas sobre a remuneração da data da rescisão (art. 59, § 3º). Fazer horas extras com frequência não invalida o banco de horas nem o acordo de compensação (art. 59-B, parágrafo único), mas também não transforma a hora compensada em hora paga: folga e pagamento são coisas diferentes, e o trabalhador não pode receber duas vezes pela mesma hora. Para conferir se o seu banco está certo, acompanhe o extrato do ponto mês a mês, guarde o acordo assinado ou a convenção da categoria e confira três pontos: quantas horas entraram, quantas foram compensadas e qual é a data-limite da compensação. Se o saldo positivo vencer sem folga nem pagamento, ou se houver horas além de 2 por dia sem acordo, vale questionar o RH e, se necessário, procurar o sindicato ou um advogado trabalhista.',
        ],
      },
      {
        heading: '4. Reflexos das horas extras em férias, 13º, FGTS e rescisão',
        paragraphs: [
          'Quando a hora extra deixa de ser um mês isolado e passa a acontecer todo mês, ela entra na remuneração do trabalhador para outros cálculos. É o chamado reflexo: a média das horas extras — já somada ao DSR da seção 1 — passa a compor a base das férias, do 13º, dos depósitos do FGTS e das verbas da rescisão. É assim que a calculadora do site trabalha: nas funções de férias, 13º e rescisão, a base de cálculo é o salário mais o total de extras com DSR. Um mês eventual de extras aumenta só o holerite daquele mês; as extras habituais, repetidas mês após mês, aumentam também o valor das férias, do 13º e do FGTS ao longo do ano. Por isso, conferir o reflexo é tão importante quanto conferir o valor da hora extra em si.',
          'Férias com o exemplo da seção 1: salário de R$ 3.000,00 com 40 horas extras de 50% todos os meses, ou seja, R$ 818,18 de extras mais R$ 163,64 de DSR, totalizando R$ 981,82 por mês. A base das férias passa a ser R$ 3.000,00 + R$ 981,82 = R$ 3.981,82. Em 30 dias de férias, o valor é R$ 3.981,82 mais 1/3 constitucional de R$ 1.327,27, totalizando R$ 5.309,09 brutos — contra R$ 4.000,00 sem as extras. O reflexo é de R$ 1.309,09, ou seja, os R$ 981,82 das extras mais R$ 327,27 do terço sobre elas. Sobre os R$ 5.309,09 incidem INSS de R$ 544,79 e IRRF de R$ 112,55 (o redutor da Lei nº 15.270/2025 reduz o imposto preliminar de R$ 384,29 em R$ 271,74), e o líquido das férias fica em R$ 4.651,75 — R$ 1.020,35 a mais que os R$ 3.631,40 das férias sem extras.',
          'No 13º, o reflexo é direto: com as extras habituais, o 13º integral é de R$ 3.981,82 em vez de R$ 3.000,00 — R$ 981,82 a mais no ano. Sobre ele incidem INSS de R$ 366,42 e IRRF de R$ 0,00, porque R$ 3.981,82 está abaixo da isenção de R$ 5.000,00, e o 13º líquido fica em R$ 3.615,40, contra R$ 2.751,40 sem extras: R$ 864,00 a mais. O FGTS acompanha tudo isso mês a mês: o depósito passa de 8% de R$ 3.000,00 (R$ 240,00) para 8% de R$ 3.981,82 (R$ 318,55), um reflexo de R$ 78,55 por mês, ou R$ 942,55 em 12 meses — e incide também sobre o 13º, com mais R$ 78,55 sobre o reflexo de R$ 981,82. Na forma de provisão mensal, a calculadora expressa os mesmos reflexos como R$ 81,82 por mês para o 13º (R$ 981,82 ÷ 12) e R$ 109,09 por mês para as férias com 1/3 (R$ 981,82 ÷ 12 × 4/3).',
          'Na rescisão, a lógica é a mesma: saldo de salário, aviso prévio, férias proporcionais e 13º proporcional são calculados sobre a remuneração com as extras, não sobre o salário seco de R$ 3.000,00. Um aviso prévio indenizado de 30 dias, por exemplo, vale R$ 3.981,82 em vez de R$ 3.000,00 — R$ 981,82 a mais. Cada 1/12 de férias proporcionais vale R$ 331,82 (R$ 3.981,82 ÷ 12), mais R$ 110,61 de 1/3, e cada 1/12 de 13º proporcional vale R$ 331,82. O saldo do FGTS também fica maior, porque os depósitos mensais foram maiores, e a multa de 40% na dispensa sem justa causa incide sobre esse saldo maior. Na prática, quem faz horas extras habituais e não vê o reflexo nas férias, no 13º ou na rescisão está recebendo menos do que deveria: confira no holerite se a base inclui as extras com DSR e, no termo de rescisão, se as verbas foram calculadas sobre a remuneração completa.',
        ],
      },
    ],
    sources: [
      { label: 'Constituição Federal — art. 7º, XIII e XVI', url: 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm' },
      { label: 'Lei nº 605/1949 (DSR)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l0605.htm' },
    ],
  },
  'jovem-aprendiz': {
    slug: 'jovem-aprendiz',
    title: 'Jovem Aprendiz 2026: salário, FGTS 2%, férias e rescisão',
    description:
      'Guia do Jovem Aprendiz 2026: quem pode ser aprendiz, jornada de até 6h, salário, FGTS de 2%, 13º, férias e rescisão pelo art. 433, com exemplos.',
    h1: 'Jovem Aprendiz 2026: salário, FGTS 2%, férias, 13º e rescisão — guia completo',
    summary:
      'O contrato de aprendizagem é para quem tem de 14 a 24 anos e dura no máximo 2 anos, com jornada de até 6 horas por dia. O salário líquido do aprendiz é igual ao de qualquer empregado CLT com o mesmo bruto — INSS e IRRF são os mesmos — e a diferença está no FGTS, que é de 2% em vez de 8%. Este guia explica quem pode ser aprendiz, como o salário é calculado, as regras de férias e 13º e o que acontece em cada hipótese de rescisão do art. 433 da CLT, com exemplos resolvidos.',
    updatedAt: '06/12/2026',
    updatedIso: '2026-12-06',
    calculatorTo: '/',
    calculatorLabel: 'Simular salário líquido como Jovem Aprendiz',
    relatedLinks: [
      { to: '/ferias', label: 'Calculadora de Férias' },
      { to: '/decimo-terceiro', label: 'Calculadora de 13º Salário' },
      { to: '/rescisao', label: 'Calculadora de Rescisão' },
    ],
  faqs: [
    {
      q: 'Qual é o FGTS do Jovem Aprendiz?',
      a: 'O depósito mensal é de 2% da remuneração, em vez dos 8% dos demais empregados (Lei nº 8.036/1990, art. 15). É obrigação da empresa e não desconta do salário do aprendiz.',
    },
    {
      q: 'O INSS e o IRRF do aprendiz são diferentes?',
      a: 'Não. Não há tabela própria para o aprendiz: o INSS é o mesmo progressivo dos demais empregados (7,5% a 14%) e o IRRF segue as mesmas regras, com isenção até R$ 5.000,00 em 2026.',
    },
    {
      q: 'Como funciona a rescisão do aprendiz?',
      a: 'A rescisão do aprendiz não segue os motivos comuns da CLT: o contrato se extingue no termo, quando o aprendiz completa 24 anos, ou antecipadamente nas hipóteses do art. 433 da CLT — o guia detalha o que acontece em cada hipótese.',
    },
  ],
    sections: [
      {
        heading: '1. O que é o contrato de aprendizagem e quem pode ser aprendiz',
        paragraphs: [
          'O contrato de aprendizagem é um contrato de trabalho especial, por prazo determinado, em que o empregador se compromete a dar formação técnico-profissional metódica ao aprendiz, com aulas teóricas em uma entidade formadora e prática na empresa (CLT, art. 428). Pode ser aprendiz quem tem de 14 a 24 anos e está matriculado em um programa de aprendizagem. O contrato dura no máximo 2 anos e a jornada é de, no máximo, 6 horas por dia. A única exceção à idade é o aprendiz com deficiência, que não tem limite máximo de idade (CLT, art. 428, § 5º).',
          'As empresas cujas funções demandam formação profissional são obrigadas a contratar aprendizes em número equivalente a 5%, no mínimo, e 15%, no máximo, dos trabalhadores do estabelecimento (CLT, art. 429). É essa cota que abre as vagas de primeiro emprego em empresas de médio e grande porte. O contrato precisa ser por escrito, com anotação na carteira de trabalho, e o aprendiz tem os mesmos direitos trabalhistas básicos dos demais empregados: salário, FGTS, INSS, 13º, férias e rescisão — com as particularidades deste guia.',
        ],
      },
      {
        heading: '2. Menor aprendiz e jovem aprendiz: o mesmo contrato, proteções diferentes',
        paragraphs: [
          '"Menor aprendiz" e "jovem aprendiz" são o mesmo contrato de aprendizagem — "menor" só indica que o aprendiz tem menos de 18 anos. O que muda são as proteções: para quem tem menos de 18 anos, a lei proíbe o trabalho noturno, em locais insalubres ou perigosos e em serviços prejudiciais à sua formação (CLT, arts. 403 e 405).',
          'Na prática, isso significa que o aprendiz menor de 18 anos não pode ser colocado em condições insalubres ou perigosas — e, por isso, não recebe adicional de insalubridade nem de periculosidade. Outras duas proteções só valem para ele: as férias devem coincidir com as férias escolares (seção 7) e a quitação da rescisão precisa da assistência do responsável legal (CLT, art. 439). O aprendiz de 18 a 24 anos segue as regras comuns de jornada, férias e rescisão, com as particularidades do contrato de aprendizagem deste guia.',
        ],
      },
      {
        heading: '3. Salário do aprendiz: como é calculado e quanto sobra',
        paragraphs: [
          'O salário do aprendiz é proporcional às horas trabalhadas: o valor da hora é o salário mínimo dividido por 220. Em 2026, o mínimo é R$ 1.621,00 e a hora vale R$ 7,37. Com jornada de 4 horas por dia (88 horas no mês), o salário é R$ 648,40; com 6 horas por dia (132 horas no mês), é R$ 972,60. Esses são os pisos: o contrato pode fixar um valor maior, e muitos aprendizes recebem mais que o mínimo proporcional. O vale-transporte segue a mesma regra dos demais empregados: a empresa pode descontar até 6% do salário-base de quem opta pelo benefício.',
          'Exemplo resolvido — aprendiz com salário bruto de R$ 1.800,00. O INSS progressivo é R$ 137,69 (7,5% sobre R$ 1.621,00 e 9% sobre os R$ 179,00 restantes) e o IRRF é R$ 0,00, porque o rendimento está abaixo da isenção de R$ 5.000,00 (Lei nº 15.270/2025). O líquido é R$ 1.662,31 — exatamente o mesmo de qualquer empregado CLT com o mesmo bruto. A empresa ainda deposita R$ 36,00 de FGTS (2%), sem descontar nada do salário.',
        ],
      },
      {
        heading: '4. FGTS do aprendiz: 2% ao mês, pago pela empresa',
        paragraphs: [
          'O depósito mensal do FGTS do aprendiz é de 2% da remuneração, em vez dos 8% dos demais empregados (Lei nº 8.036/1990, art. 15). É obrigação da empresa e não desconta do salário: com bruto de R$ 1.800,00, o depósito é R$ 36,00 por mês; com bruto de R$ 972,60 (6 horas por dia), é R$ 19,45.',
          'Em 12 meses de contrato com bruto de R$ 1.800,00, o saldo estimado é R$ 432,00 (R$ 36,00 × 12) — contra R$ 1.728,00 se a alíquota fosse de 8%. Esse saldo é a base da multa de 40% e do saque na rescisão (seção 8), por isso os valores do FGTS do aprendiz são menores. Na calculadora de salário líquido do site, marque "Sou Jovem Aprendiz" para ver o depósito de 2%; a calculadora de FGTS também tem a opção de contrato de aprendiz.',
        ],
      },
      {
        heading: '5. INSS e IRRF do aprendiz: iguais aos dos demais empregados',
        paragraphs: [
          'Não há tabela própria para o aprendiz: o INSS é o mesmo progressivo dos demais empregados — 7,5% até R$ 1.621,00, 9% até R$ 2.902,84, 12% até R$ 4.354,27 e 14% até o teto de R$ 8.475,55 — e o IRRF segue a mesma tabela, com isenção até R$ 5.000,00 em 2026. É por isso que o salário líquido do aprendiz é igual ao de qualquer empregado CLT com o mesmo bruto: os descontos são os mesmos, e o FGTS não é desconto.',
          'O aprendiz também tem direito à dedução de R$ 189,59 por dependente na base do IRRF, como qualquer empregado, e ao salário-família, quando cumprir as regras (filho elegível e remuneração de até R$ 1.980,38 em 2026). Na prática, quase todo aprendiz tem IRRF zero, porque o salário fica abaixo de R$ 5.000,00 — o único desconto costuma ser o INSS. Com bruto de R$ 972,60 (6 horas por dia), o INSS é R$ 72,95 e o líquido é R$ 899,65.',
        ],
      },
      {
        heading: '6. 13º salário do aprendiz: proporcional, 1/12 por mês',
        paragraphs: [
          'O 13º do aprendiz segue a mesma regra dos demais empregados: 1/12 da remuneração por mês de serviço, e a fração igual ou superior a 15 dias de trabalho conta como mês integral (Lei nº 4.090/1962, art. 1º). Com bruto de R$ 1.800,00 e 12 meses trabalhados, o total é R$ 1.800,00: a 1ª parcela é R$ 900,00, sem descontos, e a 2ª parcela é R$ 762,31, já descontados o INSS de R$ 137,69 e o adiantamento de R$ 900,00. Com 6 meses, o total é R$ 900,00: 1ª parcela de R$ 450,00 e 2ª de R$ 382,50.',
          'O 13º proporcional também é devido na rescisão do aprendiz, exceto na dispensa por falta grave (seção 8). Quem quiser receber o adiantamento da 1ª parcela junto com as férias precisa requerer isso no mês de janeiro do ano correspondente (Lei nº 4.749/1965, art. 2º, § 2º). Na calculadora de 13º do site, marque "Sou Jovem Aprendiz" para ver a nota com essas regras — os valores são os mesmos, com ou sem o modo aprendiz.',
        ],
      },
      {
        heading: '7. Férias do aprendiz: 30 dias, 1/3 e as férias escolares',
        paragraphs: [
          'Após 12 meses de contrato, o aprendiz tem direito a 30 dias de férias com o adicional de 1/3 constitucional, como qualquer empregado. Com bruto de R$ 1.800,00, as férias são R$ 1.800,00 mais R$ 600,00 de 1/3, totalizando R$ 2.400,00 brutos; o INSS é R$ 191,69 e o IRRF é R$ 0,00, e o líquido é R$ 2.208,31.',
          'O período das férias tem regra própria: as férias do aprendiz devem coincidir, preferencialmente, com as férias escolares (Decreto nº 9.579/2018, art. 68). Para o aprendiz menor de 18 anos, a coincidência com um período de férias escolares é obrigatória (IN SIT nº 146/2018, art. 19; CLT, art. 136, § 2º).',
          'Quem tem menos de 18 anos também não pode vender férias nem fracioná-las: o abono pecuniário é vedado (CLT, art. 143, § 3º) e o fracionamento é vedado (CLT, art. 134, § 2º). O aprendiz de 18 a 24 anos pode vender até 10 dias e dividir as férias em até 3 períodos, como os demais empregados. Na calculadora de férias do site, marque "Sou Jovem Aprendiz" para ver a nota com essas regras.',
        ],
      },
      {
        heading: '8. Rescisão do aprendiz: o que acontece em cada hipótese do art. 433',
        paragraphs: [
          'A rescisão do aprendiz não segue os motivos comuns da CLT: o contrato se extingue no termo, quando o aprendiz completa 24 anos, ou antecipadamente nas hipóteses do art. 433 da CLT. Em regra não há aviso prévio, porque o contrato é por prazo determinado — só haveria com cláusula assecuratória (CLT, art. 481), incomum na aprendizagem. O prazo de pagamento das verbas é de 10 dias corridos após o término do contrato (CLT, art. 477, § 6º), e a quitação do menor de 18 anos precisa da assistência do responsável legal (CLT, art. 439).',
          'Término do contrato ou 24 anos: o aprendiz recebe saldo de salário, 13º proporcional e férias (vencidas e proporcionais) com 1/3, e saca 100% do FGTS (Lei nº 8.036/1990, art. 20, IX). Não há multa de 40%, aviso prévio nem seguro-desemprego.',
          'Desempenho insuficiente ou inadaptação (com laudo da entidade formadora): o aprendiz recebe saldo de salário, 13º e férias proporcionais com 1/3. Não há multa de 40% (leitura predominante) e o saque do FGTS é divergente — depende do código informado no eSocial (seção 10). Não há seguro-desemprego, em regra.',
          'Falta disciplinar grave (condutas do art. 482 da CLT): o aprendiz recebe só o saldo de salário e as férias vencidas com 1/3. Não há 13º proporcional, não há férias proporcionais, não há multa de 40%, não há saque do FGTS e não há seguro-desemprego.',
          'Ausência injustificada à escola com perda do ano letivo: o aprendiz recebe saldo de salário, 13º e férias proporcionais com 1/3. Não há multa de 40% (leitura predominante) e o saque do FGTS é divergente — depende do código informado no eSocial (seção 10). Não há seguro-desemprego.',
          'A pedido do aprendiz: o aprendiz recebe saldo de salário, 13º e férias proporcionais com 1/3. Não há multa de 40%, não há saque do FGTS, não há desconto de aviso prévio e não há seguro-desemprego.',
          'Dispensa sem hipótese legal (a empresa dispensa antes do termo, fora das hipóteses do art. 433): é a hipótese mais favorável ao aprendiz. Além do saldo de salário, do 13º e das férias proporcionais com 1/3, há multa de 40% sobre o saldo do FGTS, saque de 100% do saldo, indenização do art. 479 da CLT — metade da remuneração devida até o termo do contrato — e seguro-desemprego, se cumprir os requisitos gerais.',
          'Exemplo resolvido — término do contrato após 12 meses, bruto de R$ 1.800,00. Saldo de salário R$ 1.800,00 + 13º proporcional R$ 1.800,00 + férias proporcionais R$ 1.800,00 + 1/3 R$ 600,00 = R$ 6.000,00 brutos; INSS de R$ 275,38 e IRRF de R$ 0,00; líquido do termo de R$ 5.724,62. O saldo do FGTS é R$ 432,00 e o saque é de R$ 432,00, sem multa. Não há aviso prévio nem seguro-desemprego.',
          'Exemplo resolvido — dispensa sem hipótese legal, mesmo contrato, com 6 meses restantes até o termo. Além das verbas do exemplo anterior (líquido de R$ 5.724,62), há a indenização do art. 479: metade de R$ 1.800,00 × 6 meses = R$ 5.400,00, e o líquido do termo passa a R$ 11.124,62. A multa é de 40% sobre o saldo de R$ 432,00, ou seja, R$ 172,80, e o saque total é de R$ 604,80 (saldo + multa). O seguro-desemprego é estimado em 4 parcelas de R$ 1.621,00 (piso do salário mínimo), na 1ª solicitação.',
        ],
      },
      {
        heading: '9. Hipóteses raras que não estão no simulador do site',
        paragraphs: [
          'Há mais três hipóteses de extinção do contrato de aprendizagem, previstas na Portaria MTE nº 3.872/2023 (art. 71): fechamento do estabelecimento, morte do empregador individual e rescisão indireta (quando o empregador comete falta grave). Só nessas três hipóteses o art. 479 da CLT se aplica além da dispensa sem hipótese legal, e o aprendiz tem direito à multa de 40% do FGTS, ao saque do saldo, à indenização do art. 479 e ao seguro-desemprego, se cumprir os requisitos.',
          'O simulador de rescisão do site não cobre essas três hipóteses, porque são raras. Se o seu caso for um deles, não use o resultado da simulação comum: procure o sindicato da categoria ou um advogado trabalhista com o termo de rescisão e os holerites em mãos.',
        ],
      },
      {
        heading: '10. O saque do FGTS na rescisão: quando a resposta depende do código no eSocial',
        paragraphs: [
          'Em duas hipóteses — desempenho insuficiente e ausência injustificada à escola — o saque do FGTS é divergente: ele depende do código de desligamento que a empresa informa no eSocial, e não há uma resposta única na lei para esses casos. Por isso o simulador do site retém o saldo nessas hipóteses e explica a divergência na tela, em vez de afirmar um saque que pode não acontecer.',
          'Se você está em uma dessas hipóteses, confirme com o RH qual código de desligamento foi informado e confira o extrato do FGTS na Caixa: é o código que define se o saque será liberado. Se o código estiver errado, o acerto é com o RH da empresa — e, persistindo a divergência, com o sindicato ou um advogado trabalhista.',
        ],
      },
      {
        heading: '11. Como simular o seu caso nas calculadoras do site',
        paragraphs: [
          'Na calculadora de salário líquido da página inicial, marque "Sou Jovem Aprendiz" para ver o FGTS de 2% — o líquido é o mesmo, com ou sem o modo aprendiz. Na calculadora de férias e na de 13º, o mesmo checkbox mostra as regras do aprendiz, sem mudar os valores. Na calculadora de rescisão, marque o checkbox e escolha a hipótese do art. 433: o simulador calcula as verbas, a multa, o saque, a indenização do art. 479 e o seguro-desemprego conforme a hipótese. A calculadora de FGTS também tem a opção de contrato de aprendiz, com o depósito de 2%.',
        ],
      },
    ],
    sources: [
      { label: 'CLT — Decreto-Lei nº 5.452/1943 (arts. 403, 405, 428 a 433, 439, 477)', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm' },
      { label: 'Lei nº 10.097/2000 (Lei da Aprendizagem)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l10097.htm' },
      { label: 'Decreto nº 9.579/2018 (férias do aprendiz, art. 68)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/decreto/d9579.htm' },
      { label: 'Lei nº 8.036/1990 (FGTS, arts. 15, 18 e 20)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm' },
      { label: 'Lei nº 4.090/1962 (13º salário)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l4090.htm' },
    ],
  },
};
