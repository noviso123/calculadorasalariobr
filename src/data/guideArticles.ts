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
      'O salário líquido é o bruto menos INSS, IRRF e descontos opcionais. Em 2026, quem ganha até R$ 5.000,00 não paga IRRF na fonte; entre R$ 5.000,01 e R$ 7.350,00 há redução gradual pelo redutor da Lei nº 15.270/2025; acima disso vale a tabela cheia. O INSS é progressivo, com teto de R$ 8.475,55 e desconto máximo de R$ 988,09, e o FGTS (8%) é pago pela empresa. Este guia traz a tabela por faixa salarial e exemplos resolvidos com os valores oficiais de 2026.',
    updatedAt: '03/12/2026',
    updatedIso: '2026-12-03',
    calculatorTo: '/',
    calculatorLabel: 'Abrir Calculadora de Salário Líquido 2026',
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
          'O salário-família é um acréscimo: R$ 67,54 por dependente em 2026, para remuneração de até R$ 1.980,38. Quem ganha o mínimo e tem um filho elegível recebe R$ 1.499,42 + R$ 67,54 = R$ 1.566,96 no mês. Já os descontos opcionais variam: o vale-transporte pode ser descontado em até 6% do bruto; o plano de saúde segue o valor contratado; o consignado é limitado a uma margem sobre o líquido; faltas e adiantamentos reduzem o mês. Horas extras, adicional noturno, insalubridade e periculosidade fazem o inverso: elevam o bruto — e o INSS e o IRRF do mês.',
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
      {
        heading: '3. [Em elaboração] Abono pecuniário: como calcular a venda de 10 dias',
        paragraphs: [
          'Seção planejada, ainda sem redação final. Aqui será explicado, passo a passo, como calcular o valor da venda de até 10 dias de férias (abono pecuniário) a partir do salário e do adicional de 1/3, o que entra na base do cálculo, como ficam o INSS e o IRRF sobre o abono e qual é o prazo para o empregado requerer a venda.',
          'A redação desta seção usará apenas os valores já conferidos no repositório (tabelas do INSS e do IRRF 2026, adicional de 1/3 e o exemplo resolvido de R$ 3.000,00 da seção 1) e a CLT (arts. 129 a 145). Nenhum valor novo será publicado sem conferência prévia nas fontes oficiais listadas neste guia.',
        ],
      },
      {
        heading: '4. [Em elaboração] Férias coletivas, férias vencidas em dobro e o que conferir no recibo',
        paragraphs: [
          'Seção planejada, ainda sem redação final. Aqui serão tratados as férias coletivas, o pagamento em dobro das férias vencidas não concedidas no prazo, o adiantamento do 13º junto com as férias e um checklist do que conferir no recibo de férias antes de assinar.',
          'A redação desta seção usará a CLT (arts. 129 a 145) e as tabelas oficiais de 2026 já validadas no repositório. Nenhum prazo ou valor novo será publicado sem conferência prévia nas fontes oficiais listadas neste guia.',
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
      {
        heading: '3. [Em elaboração] Calendário completo do 13º em 2026 e o que muda quando o prazo cai no fim de semana',
        paragraphs: [
          'Seção planejada, ainda sem redação final. Aqui serão detalhados os prazos das duas parcelas em 2026, o que acontece quando a data-limite cai em fim de semana ou feriado — como ocorre com a 2ª parcela, cujo vencimento de 20/12/2026 cai em um domingo — e como fica o pagamento para quem recebe por quinzena ou tem salário variável.',
          'A redação desta seção usará as Leis nº 4.090/1962 e nº 4.749/1965, já citadas nas fontes deste guia, e as tabelas oficiais de 2026. Nenhum prazo ou valor novo será publicado sem conferência prévia nas fontes oficiais listadas neste guia.',
        ],
      },
      {
        heading: '4. [Em elaboração] 13º proporcional: quem entrou no meio do ano e o 13º na rescisão',
        paragraphs: [
          'Seção planejada, ainda sem redação final. Aqui serão explicados o cálculo do 13º proporcional para quem foi admitido durante o ano, com a regra dos 15 dias por mês já apresentada na seção 2, e como o 13º proporcional entra nas verbas rescisórias em cada tipo de desligamento.',
          'A redação desta seção usará as Leis nº 4.090/1962 e nº 4.749/1965 e as tabelas oficiais de 2026 já validadas no repositório, com exemplos resolvidos conferidos antes da publicação. Nenhum valor novo será publicado sem conferência prévia.',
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
      {
        heading: '3. [Em elaboração] Passo a passo do cálculo: saldo de salário, aviso prévio, férias e 13º proporcionais',
        paragraphs: [
          'Seção planejada, ainda sem redação final. Aqui será apresentado um exemplo resolvido completo de rescisão, com salário, datas de admissão e desligamento e o cálculo de cada verba — saldo de salário, aviso prévio, férias proporcionais e vencidas com 1/3, 13º proporcional — e dos descontos de INSS e IRRF sobre cada uma.',
          'A redação desta seção usará a CLT (arts. 477, 483, 484-A e 487 a 491), a Lei nº 12.506/2011 e as tabelas oficiais de 2026 já validadas no repositório. Nenhum valor novo será publicado sem conferência prévia nas fontes oficiais listadas neste guia.',
        ],
      },
      {
        heading: '4. [Em elaboração] Depois da rescisão: seguro-desemprego, saque do FGTS e prazo de pagamento',
        paragraphs: [
          'Seção planejada, ainda sem redação final. Aqui serão explicados os passos após o desligamento: o prazo de pagamento das verbas, como e quando sacar o FGTS e a multa, os requisitos e o número de parcelas do seguro-desemprego conforme o tipo de desligamento, e o que fazer em caso de atraso no pagamento.',
          'A redação desta seção usará a CLT (art. 477, §6º), a Lei nº 8.036/1990 (FGTS) e as regras do seguro-desemprego já validadas no repositório. Nenhum prazo ou valor novo será publicado sem conferência prévia nas fontes oficiais listadas neste guia.',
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
      {
        heading: '3. [Em elaboração] Banco de horas, compensação e limites por acordo ou convenção',
        paragraphs: [
          'Seção planejada, ainda sem redação final. Aqui serão explicados o banco de horas e a compensação de jornada, os prazos de compensação, os limites diários e semanais, a diferença entre compensação e pagamento das horas extras e o que acontece com o saldo de horas na rescisão.',
          'A redação desta seção usará a CLT (arts. 59 e 73) e a Constituição Federal (art. 7º, XIII e XVI), já citadas nas fontes deste guia. Nenhum prazo ou valor novo será publicado sem conferência prévia nas fontes oficiais listadas neste guia.',
        ],
      },
      {
        heading: '4. [Em elaboração] Reflexos das horas extras em férias, 13º, FGTS e rescisão',
        paragraphs: [
          'Seção planejada, ainda sem redação final. Aqui será mostrado, com exemplo resolvido, como as horas extras habituais refletem no cálculo das férias com 1/3, do 13º salário, dos depósitos do FGTS e das verbas rescisórias, e como esses reflexos aparecem no holerite.',
          'A redação desta seção usará as tabelas oficiais de 2026 e os exemplos já validados no repositório (divisor 220 e DSR da seção 1). Nenhum valor novo será publicado sem conferência prévia nas fontes oficiais listadas neste guia.',
        ],
      },
    ],
    sources: [
      { label: 'Constituição Federal — art. 7º, XIII e XVI', url: 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm' },
      { label: 'Lei nº 605/1949 (DSR)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l0605.htm' },
    ],
  },
};
