export type GuideArticleSlug =
  | 'salario-liquido-2026'
  | 'ferias-clt'
  | 'decimo-terceiro-2026'
  | 'rescisao-clt'
  | 'horas-extras-dsr'
  | 'jovem-aprendiz'
  | 'seguro-desemprego'
  | 'irpf-2026'
  | 'fgts-saque-aniversario'
  | 'pis-pasep-2026'
  | 'consignado-clt'
  | 'aviso-previo'
  | 'plr'
  | 'salario-familia'
  | 'custo-funcionario-clt'
  | 'aposentadoria-2026'
  | 'tipos-aposentadoria'
  | 'aposentadoria-invalidez'
  | 'aposentadoria-pcd'
  | 'loas-bpc';

// Leva 3 (08/12/2026): os 5 guias novos vivem em módulos próprios
// (src/data/guidesLeva3/*) e são registrados aqui; o conteúdo de cada
// artigo é escrito e validado no seu módulo, não inline neste arquivo.
import { ARTICLE as AVISO_PREVIO_ARTICLE } from './guidesLeva3/avisoPrevio';
import { ARTICLE as PLR_ARTICLE } from './guidesLeva3/plr';
import { ARTICLE as SALARIO_FAMILIA_ARTICLE } from './guidesLeva3/salarioFamilia';
import { ARTICLE as CUSTO_FUNCIONARIO_CLT_ARTICLE } from './guidesLeva3/custoFuncionarioClt';
import { ARTICLE as APOSENTADORIA_2026_ARTICLE } from './guidesLeva3/aposentadoria2026';

// Leva 4 (08/12/2026): os 4 guias novos vivem em módulos próprios
// (src/data/guidesLeva4/*) e são registrados aqui, como na Leva 3.
import { ARTICLE as TIPOS_APOSENTADORIA_ARTICLE } from './guidesLeva4/tiposAposentadoria';
import { ARTICLE as APOSENTADORIA_INVALIDEZ_ARTICLE } from './guidesLeva4/aposentadoriaInvalidez';
import { ARTICLE as APOSENTADORIA_PCD_ARTICLE } from './guidesLeva4/aposentadoriaPcd';
import { ARTICLE as LOAS_BPC_ARTICLE } from './guidesLeva4/loasBpc';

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
    relatedLinks: [
      { to: '/guia/jovem-aprendiz', label: 'Guia: Jovem Aprendiz' },
      // W7 F5-2 (revisão 09/12/2026): /guia/consignado-clt, /guia/pis-pasep-2026
      // e /guia/salario-familia só tinham o índice /guias como link de conteúdo.
      { to: '/guia/consignado-clt', label: 'Guia: Consignado CLT 2026' },
      { to: '/guia/pis-pasep-2026', label: 'Guia: PIS/PASEP 2026' },
      { to: '/guia/salario-familia', label: 'Guia: Salário-Família 2026' },
    ],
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
    relatedLinks: [
      { to: '/guia/jovem-aprendiz', label: 'Guia: Jovem Aprendiz' },
      // W7 F5-1/F5-2 (revisão 09/12/2026): /pensao-alimenticia só tinha o
      // chrome como link de conteúdo; /guia/aviso-previo só tinha o índice
      // /guias; /aviso-previo só tinha o CTA do próprio guia.
      { to: '/pensao-alimenticia', label: 'Pensão Alimentícia' },
      { to: '/guia/aviso-previo', label: 'Guia: Aviso Prévio 2026' },
      { to: '/aviso-previo', label: 'Aviso Prévio' },
    ],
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
      {
        heading: '6. Comparativo por motivo de desligamento: o que muda no bolso',
        paragraphs: [
          'No mesmo caso da seção 3 (salário de R$ 3.000,00, 27 meses de casa, admissão em 01/03/2024 e saída em 15/06/2026, sem férias vencidas, sem adiantamento do 13º, sem extras e sem dependentes), o resultado muda completamente conforme o motivo. Na dispensa sem justa causa, o TRCT líquido é de R$ 8.270,98 e o trabalhador ainda saca R$ 9.072,00 de FGTS (saldo estimado de R$ 6.480,00 + multa de 40% de R$ 2.592,00), além de 5 parcelas de R$ 2.166,66 de seguro-desemprego. No pedido de demissão, o TRCT cai para R$ 4.108,33, sem multa, sem saque do FGTS e sem seguro-desemprego. No acordo comum (art. 484-A), o TRCT é de R$ 6.470,98 e o saque do FGTS é de R$ 6.220,80 — 80% do total em conta (saldo de R$ 6.480,00 + multa de 20% de R$ 1.296,00 = R$ 7.776,00) — sem seguro-desemprego. Na justa causa, restam só R$ 1.387,50 de saldo de salário (15 dias de junho, já com o INSS de R$ 112,50), sem nenhuma outra verba. No término de contrato por prazo determinado, as verbas são as mesmas do pedido de demissão: TRCT de R$ 4.108,33, sem multa, sem saque e sem seguro-desemprego.',
          'A diferença entre os motivos não está no salário — está nas verbas. Saldo de salário existe em todos os motivos. Aviso prévio existe na dispensa sem justa causa (30 a 90 dias), é trabalhado no pedido de demissão e cai pela metade no acordo; não existe na justa causa nem no término de contrato. Férias proporcionais com 1/3 e 13º proporcional existem em todos os motivos, exceto na justa causa. A multa do FGTS é de 40% na dispensa sem justa causa, de 20% no acordo e zero nos demais. O saque do FGTS é integral na dispensa sem justa causa, de até 80% no acordo e inexistente na saída nos demais motivos — o saldo continua na conta vinculada. O seguro-desemprego só existe na dispensa sem justa causa. A calculadora de rescisão do portal traz esse mesmo comparativo por motivo na página da ferramenta, calculado sobre o caso de referência acima; simule o seu caso informando o seu salário e as suas datas.',
        ],
      },
    ],
    sources: [
      { label: 'CLT — arts. 477, 483, 484-A e 487 a 491', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm' },
      { label: 'Lei nº 12.506/2011 (Aviso Prévio Proporcional)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12506.htm' },
      { label: 'Lei nº 8.036/1990 (FGTS — multa de 40%/20% e saque, arts. 18 e 20)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm' },
      { label: 'Ministério do Trabalho e Emprego (Seguro-Desemprego)', url: 'https://www.gov.br/trabalho-e-emprego/pt-br' },
      { label: 'IN RFB nº 1.500/2014 — normas gerais do IRPF (arts. 13 e 56)', url: 'https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?visao=anotado&idAto=57670' },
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
  'seguro-desemprego': {
    slug: 'seguro-desemprego',
    title: 'Seguro-desemprego 2026: valor, parcelas e quem tem direito',
    description:
      'Guia do seguro-desemprego 2026: quem tem direito, como calcular a parcela pela média dos 3 salários, quantas parcelas e o valor de 2027 (projeção).',
    h1: 'Seguro-desemprego 2026: valor, parcelas e quem tem direito — guia completo',
    summary:
      'O seguro-desemprego é o benefício pago ao trabalhador dispensado sem justa causa enquanto ele procura recolocação. Em 2026, a parcela vai de R$ 1.621,00 (piso) a R$ 2.518,65 (teto), calculada sobre a média dos 3 últimos salários, em 3 a 5 parcelas conforme o tempo trabalhado e o número da solicitação. O pedido é feito do 7º ao 120º dia após a dispensa, pelo aplicativo Carteira de Trabalho Digital ou pelo portal gov.br. Este guia explica quem tem direito, a carência de cada solicitação, o cálculo passo a passo com exemplos resolvidos e a projeção de 2027.',
    updatedAt: '08/12/2026',
    updatedIso: '2026-12-08',
    calculatorTo: '/seguro-desemprego',
    calculatorLabel: 'Abrir Calculadora de Seguro-Desemprego',
    relatedLinks: [
      { to: '/guia/rescisao-clt', label: 'Guia: Rescisão CLT' },
      { to: '/rescisao', label: 'Calculadora de Rescisão' },
      { to: '/fgts', label: 'Calculadora de FGTS' },
    ],
    faqs: [
      {
        q: 'Quem pede demissão tem direito ao seguro-desemprego?',
        a: 'Não. O seguro-desemprego só existe na dispensa sem justa causa, incluindo a rescisão indireta reconhecida. Quem pede demissão, é dispensado por justa causa ou sai por acordo (art. 484-A da CLT) não tem direito ao benefício.',
      },
      {
        q: 'Qual o valor do seguro-desemprego em 2027?',
        a: 'É uma projeção: piso de R$ 1.741,00 e teto de R$ 2.654,66, corrigidos pelo INPC estimado de 5,40%. Os valores oficiais de 2027 dependem da tabela que o MTE publica em janeiro de 2027, e as calculadoras do site seguem em 2026 até lá.',
      },
      {
        q: 'Quantos meses preciso ter trabalhado para ter direito?',
        a: 'Na 1ª solicitação, pelo menos 12 meses com salário nos últimos 18 meses; na 2ª, pelo menos 9 meses nos últimos 12 meses; a partir da 3ª, vínculo nos 6 meses imediatamente anteriores à dispensa. O número de parcelas (3 a 5) depende dos meses trabalhados nos últimos 36 meses.',
      },
      {
        q: 'Em quanto tempo recebo a primeira parcela do seguro-desemprego?',
        a: 'A primeira parcela é liberada 30 dias após a data do requerimento, e as demais em intervalos de 30 dias. O pedido deve ser feito do 7º ao 120º dia após a dispensa (trabalhador formal) ou do 7º ao 90º dia (empregado doméstico).',
      },
    ],
    sections: [
      {
        heading: '1. O que é o seguro-desemprego e quem tem direito',
        paragraphs: [
          'O seguro-desemprego é um benefício temporário, pago pelo Fundo de Amparo ao Trabalhador (FAT), para garantir uma renda ao trabalhador dispensado sem justa causa enquanto ele procura um novo emprego. Ele está previsto no art. 7º, II, da Constituição Federal e é regulamentado pela Lei nº 7.998/1990. Não é um valor automático da rescisão: o trabalhador precisa requerer o benefício dentro do prazo, e o pagamento depende do cumprimento dos requisitos.',
          'Tem direito o trabalhador formal com carteira assinada dispensado sem justa causa, incluindo a rescisão indireta — quando o empregado pede a rescisão porque o empregador cometeu falta grave (CLT, art. 483). Também têm direito o empregado doméstico dispensado sem justa causa, o pescador artesanal no período do defeso e o trabalhador resgatado de trabalho em condição análoga à de escravo, cada um com regras próprias. Quem pede demissão, é dispensado por justa causa ou sai por acordo consensual (art. 484-A da CLT) não tem direito ao benefício.',
          'Além do motivo da dispensa, a lei exige outros requisitos (Lei nº 7.998/1990, art. 3º): ter recebido salários no período mínimo exigido para aquela solicitação (seção 2); não possuir renda própria de qualquer natureza suficiente para o seu sustento e o da família; e não estar em gozo de qualquer benefício previdenciário de prestação continuada, com exceção do auxílio-acidente e da pensão por morte. Quem já está empregado novamente não pode receber o benefício: o pagamento é suspenso quando o trabalhador é admitido em novo emprego.',
        ],
      },
      {
        heading: '2. Carência: quantos meses de trabalho cada solicitação exige',
        paragraphs: [
          'A carência é o tempo mínimo de trabalho com salário recebido antes da dispensa, e ela muda conforme o número da solicitação na vida do trabalhador. Na 1ª solicitação, são exigidos pelo menos 12 meses trabalhados nos últimos 18 meses antes da dispensa. Na 2ª solicitação, pelo menos 9 meses trabalhados nos últimos 12 meses. A partir da 3ª solicitação, é preciso ter vínculo empregatício em cada um dos 6 meses imediatamente anteriores à dispensa.',
          'Atenção a um detalhe que confunde muita gente: a carência usa a janela recente (18 ou 12 meses, ou os 6 meses imediatamente anteriores), mas o número de parcelas usa os meses trabalhados nos últimos 36 meses (seção 3). São duas contagens diferentes. Por isso, quem trabalhou 12 meses seguidos antes da primeira dispensa cumpre a carência da 1ª solicitação e ainda tem direito a 4 parcelas; quem trabalhou 6 meses e pede o benefício pela primeira vez não cumpre a carência — 6 meses só bastam a partir da 3ª solicitação.',
          'Exemplo: um trabalhador dispensado pela primeira vez depois de 10 meses de carteira assinada não tem direito ao benefício, porque faltam 2 meses para a carência de 12 meses. Se o mesmo trabalhador for dispensado pela terceira vez depois de 8 meses de trabalho, ele cumpre a carência (6 meses imediatamente anteriores) e recebe 3 parcelas. O histórico de solicitações anteriores conta: cada pedido novo é classificado como 1ª, 2ª ou 3ª solicitação em diante, e a regra aplicada é a daquela solicitação.',
        ],
      },
      {
        heading: '3. Quantas parcelas: de 3 a 5, conforme a solicitação e o tempo trabalhado',
        paragraphs: [
          'O número de parcelas varia de 3 a 5 e depende de duas coisas: quantas vezes o trabalhador já pediu o benefício e quantos meses ele trabalhou nos últimos 36 meses antes da dispensa. Na 1ª solicitação, são 4 parcelas para quem trabalhou de 12 a 23 meses e 5 parcelas para quem trabalhou 24 meses ou mais. Na 2ª solicitação, são 3 parcelas para 9 a 11 meses, 4 parcelas para 12 a 23 meses e 5 parcelas para 24 meses ou mais. A partir da 3ª solicitação, são 3 parcelas para 6 a 11 meses, 4 parcelas para 12 a 23 meses e 5 parcelas para 24 meses ou mais.',
          'Na prática, quase todo trabalhador com mais de 2 anos de carteira assinada recebe 5 parcelas, seja qual for a solicitação. Quem tem entre 1 e 2 anos recebe 4 parcelas. As 3 parcelas só aparecem na 2ª solicitação em diante, para quem trabalhou menos de 12 meses no período de referência. Na 1ª solicitação não existe a hipótese de 3 parcelas: abaixo de 12 meses, não há direito ao benefício.',
          'Exemplo: um trabalhador com 27 meses de carteira assinada, dispensado sem justa causa pela primeira vez, recebe 5 parcelas. O mesmo trabalhador, se fosse a segunda solicitação com os mesmos 27 meses, também receberia 5 parcelas. Já um trabalhador com 10 meses de carteira, na segunda solicitação, recebe 3 parcelas; na primeira solicitação, com os mesmos 10 meses, não teria direito. O valor da parcela é o mesmo em todas as parcelas do benefício: não há parcela maior no início nem menor no fim.',
        ],
      },
      {
        heading: '4. Como calcular o valor da parcela: média dos 3 últimos salários e as faixas de 2026',
        paragraphs: [
          'O valor da parcela é calculado sobre a média simples dos 3 últimos salários brutos recebidos antes da dispensa. Sobre essa média aplicam-se as faixas da tabela do MTE, vigente desde 11 de janeiro de 2026: até R$ 2.222,17, a parcela é 80% da média; de R$ 2.222,18 a R$ 3.703,99, a parcela é R$ 1.777,74 mais 50% do que exceder R$ 2.222,17; acima de R$ 3.703,99, a parcela é o teto de R$ 2.518,65. Nenhuma parcela fica abaixo do piso de R$ 1.621,00, que é o salário mínimo de 2026.',
          'A primeira faixa tem um detalhe importante: 80% de uma média baixa pode ficar abaixo do piso, e aí vale o piso. Com média de R$ 1.800,00, 80% seriam R$ 1.440,00, mas a parcela é R$ 1.621,00. Com média de R$ 2.000,00, 80% seriam R$ 1.600,00, e a parcela também é R$ 1.621,00. Só a partir da média de R$ 2.026,25 é que 80% da média passa do piso: 80% de R$ 2.026,25 são R$ 1.621,00. A média usada é a dos salários brutos, sem descontar INSS ou IRRF, e o benefício não sofre desconto de INSS nem de IRRF: o valor calculado é o valor líquido da parcela.',
          'Os três salários usados na média são os três últimos meses de trabalho antes da dispensa, com os valores brutos registrados na carteira. Horas extras e adicionais habituais entram no salário do mês e, portanto, na média. Se um dos três meses teve salário menor — por faltas, por exemplo — a média cai e a parcela cai junto. Por isso, conferir os três salários no requerimento é tão importante quanto conferir o número de parcelas: um salário errado na média muda o valor de todas as parcelas.',
        ],
      },
      {
        heading: '5. Exemplos resolvidos: da média ao total do benefício',
        paragraphs: [
          'Exemplo 1 — média de R$ 1.800,00, 1ª solicitação, 27 meses trabalhados. A média está na primeira faixa: 80% de R$ 1.800,00 são R$ 1.440,00, abaixo do piso, então a parcela é R$ 1.621,00. Com 27 meses na 1ª solicitação, são 5 parcelas. Total do benefício: 5 × R$ 1.621,00 = R$ 8.105,00.',
          'Exemplo 2 — média de R$ 2.500,00, 1ª solicitação, 15 meses trabalhados. A média está na segunda faixa: R$ 1.777,74 mais 50% de (R$ 2.500,00 − R$ 2.222,17), ou seja, R$ 1.777,74 + R$ 138,92 = R$ 1.916,66 por parcela. Com 15 meses na 1ª solicitação, são 4 parcelas. Total: 4 × R$ 1.916,66 = R$ 7.666,64.',
          'Exemplo 3 — média de R$ 3.000,00, 1ª solicitação, 27 meses trabalhados. Segunda faixa: R$ 1.777,74 mais 50% de (R$ 3.000,00 − R$ 2.222,17), ou seja, R$ 1.777,74 + R$ 388,92 = R$ 2.166,66 por parcela. Com 27 meses, são 5 parcelas. Total: 5 × R$ 2.166,66 = R$ 10.833,30. Este é o exemplo usado também no guia de rescisão, porque o seguro-desemprego faz parte do acerto da dispensa sem justa causa.',
          'Exemplo 4 — média de R$ 4.000,00, 2ª solicitação, 20 meses trabalhados. A média passa do limite da segunda faixa (R$ 3.703,99), então a parcela é o teto de R$ 2.518,65. Com 20 meses na 2ª solicitação, são 4 parcelas. Total: 4 × R$ 2.518,65 = R$ 10.074,60. Quem ganha R$ 4.000,00 e quem ganha R$ 10.000,00 recebem a mesma parcela de R$ 2.518,65: acima de R$ 3.703,99 de média, o valor trava no teto.',
        ],
      },
      {
        heading: '6. Como pedir: prazo, canais e documentos',
        paragraphs: [
          'O pedido deve ser feito do 7º ao 120º dia após a data da dispensa, contados a partir do dia seguinte à dispensa. Os 7 primeiros dias existem para dar tempo de a empresa registrar a dispensa no sistema. Depois do 120º dia, o direito ao benefício daquele período é perdido: não há prorrogação do prazo para o trabalhador formal. Para o empregado doméstico, o prazo é do 7º ao 90º dia após a dispensa. Quem entrou com processo trabalhista para reconhecer o vínculo, reverter a justa causa ou pedir a rescisão indireta tem prazo próprio, contado da decisão.',
          'O pedido é feito pelos canais digitais: aplicativo Carteira de Trabalho Digital (Android ou iOS) ou portal gov.br, no serviço Solicitar o Seguro-Desemprego, com login gov.br. Também é possível pedir presencialmente nas unidades do SINE ou nas Superintendências Regionais do Trabalho. No pedido digital, é preciso informar o número do requerimento do seguro-desemprego, que está no documento entregue pela empresa na dispensa, e o CPF. A primeira parcela é liberada 30 dias após a data do requerimento, e as demais em intervalos de 30 dias, na conta indicada pelo trabalhador.',
          'Antes de pedir, confira três coisas. Primeiro, o prazo: conte do dia seguinte à dispensa e não deixe para a última semana, porque qualquer problema no sistema ou no documento pode empurrar o pedido para fora da janela. Segundo, o número do requerimento: sem ele, o pedido digital não anda — ele está no documento que a empresa entrega junto com o termo de rescisão. Terceiro, os dados da conta: o pagamento cai na conta indicada, e uma conta com impedimento atrasa o recebimento. O andamento, o valor e as datas de cada parcela podem ser acompanhados no gov.br ou no aplicativo Carteira de Trabalho Digital.',
        ],
      },
      {
        heading: '7. Empregado doméstico: 3 parcelas de 1 salário mínimo',
        paragraphs: [
          'O empregado doméstico dispensado sem justa causa também tem direito ao seguro-desemprego, mas com regras próprias. São exigidos pelo menos 15 meses de trabalho com carteira assinada nos últimos 24 meses antes da dispensa, e o empregador precisa ter feito os depósitos do FGTS. Cumpridos os requisitos, o benefício é de 3 parcelas no valor de 1 salário mínimo cada: em 2026, 3 parcelas de R$ 1.621,00, totalizando R$ 4.863,00.',
          'O prazo do pedido para o doméstico é do 7º ao 90º dia após a dispensa, mais curto que o do trabalhador formal. Diferente do trabalhador formal, o doméstico não pode pedir o benefício pelos canais digitais: o pedido é feito nas unidades das Superintendências Regionais do Trabalho, com a carteira de trabalho e os documentos da dispensa. O valor não depende da média salarial: é sempre 1 salário mínimo por parcela, mesmo que o salário do doméstico fosse maior.',
        ],
      },
      {
        heading: '8. O que suspende ou cancela o benefício, e o que fazer se o pedido for negado',
        paragraphs: [
          'O benefício é suspenso quando o trabalhador é admitido em novo emprego: as parcelas param a partir da admissão, e não há pagamento retroativo do período em que ele já estava empregado. Também suspende o pagamento o recebimento de benefício previdenciário de prestação continuada, com as exceções do auxílio-acidente e da pensão por morte. O cancelamento acontece em caso de fraude no requerimento, de morte do segurado ou de recebimento indevido.',
          'Se o pedido for negado ou o valor vier diferente do esperado, cabe recurso administrativo, que deve ser apresentado em até 120 dias contados da notificação da decisão. O recurso é feito nos mesmos canais do pedido, com o termo de rescisão em mãos. Os motivos mais comuns de negativa são carência não cumprida, dados divergentes entre o requerimento e o sistema e pedido fora do prazo. Antes de recorrer, confira no gov.br qual foi o motivo registrado: muitas negativas se resolvem com a correção de um dado, como o número do requerimento ou um salário informado errado pela empresa.',
          'Um erro comum é confundir o seguro-desemprego com as verbas da rescisão. O seguro-desemprego não faz parte do termo de rescisão e não é pago pela empresa: ele é pago pelo FAT, em parcelas mensais, depois do requerimento. O que a empresa paga na rescisão é o saldo de salário, o aviso prévio, as férias e o 13º proporcionais, além da multa de 40% do FGTS. O seguro-desemprego é um direito à parte, com prazo próprio — e perder o prazo de 120 dias significa perder o benefício, mesmo com a rescisão paga corretamente.',
        ],
      },
      {
        heading: '9. Seguro-desemprego 2027: projeção com piso de R$ 1.741,00 e teto de R$ 2.654,66',
        paragraphs: [
          'Os valores de 2027 ainda são uma projeção. O piso projetado é R$ 1.741,00, que é o salário mínimo projetado para 2027 (PLOA), e o teto projetado é R$ 2.654,66 — o teto de 2026 (R$ 2.518,65) corrigido pelo INPC estimado de 5,40%. A tabela oficial de 2027, com as faixas intermediárias, é publicada pelo MTE em janeiro de 2027, e as calculadoras do site seguem na base oficial de 2026 até a transição. Nada nesta seção é valor oficial: é a melhor estimativa disponível em dezembro de 2026, com a premissa explícita.',
          'Se as faixas intermediárias forem corrigidas pelo mesmo INPC de 5,40%, a primeira faixa iria até R$ 2.342,17 (R$ 2.222,17 × 1,0540), a base da segunda faixa iria a R$ 1.873,74 (R$ 1.777,74 × 1,0540) e o limite da segunda faixa iria a R$ 3.904,01 (R$ 3.703,99 × 1,0540). Essa é uma simulação da hipótese de correção uniforme, não uma tabela oficial: o MTE pode publicar valores diferentes, e o que valerá é a tabela de janeiro de 2027.',
          'Exemplos na projeção de 2027. Com média de R$ 4.000,00, a parcela seria o teto projetado de R$ 2.654,66; com 5 parcelas, o total seria 5 × R$ 2.654,66 = R$ 13.273,30, contra R$ 12.593,25 em 2026 (5 × R$ 2.518,65). Com média de R$ 1.800,00, 80% seriam R$ 1.440,00, abaixo do piso projetado, então a parcela seria R$ 1.741,00; com 5 parcelas, o total seria 5 × R$ 1.741,00 = R$ 8.705,00, contra R$ 8.105,00 em 2026. As regras de carência e de número de parcelas não dependem dos valores e não mudam com a virada do ano: o que muda é só a tabela.',
        ],
      },
      {
        heading: '10. Erros comuns que fazem o trabalhador perder o seguro-desemprego',
        paragraphs: [
          'O erro mais caro é perder o prazo: depois do 120º dia após a dispensa, não há como pedir o benefício daquele período. O segundo erro é achar que o pedido de demissão ou o acordo dão direito ao benefício: não dão — só a dispensa sem justa causa e a rescisão indireta. O terceiro é não conferir a média: os três últimos salários brutos definem a parcela, e um salário informado errado pela empresa reduz o valor de todas as parcelas.',
          'Outros erros frequentes: pedir o benefício já empregado em outro lugar, o que suspende o pagamento; confundir a carência com o número de parcelas, achando que 6 meses bastam na primeira solicitação; e não guardar o número do requerimento entregue pela empresa, sem o qual o pedido digital não é concluído. Para conferir o seu caso, simule na calculadora do site com os três últimos salários, os meses trabalhados e o número da solicitação — e, se o resultado divergir do que o gov.br informou, compare cada dado do requerimento antes de recorrer.',
        ],
      },
    ],
    sources: [
      { label: 'Lei nº 7.998/1990 (Seguro-Desemprego)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l7998.htm' },
      { label: 'Resolução CODEFAT nº 957/2022', url: 'https://www.gov.br/trabalho-e-emprego/pt-br' },
      { label: 'Perguntas frequentes — Seguro-Desemprego (gov.br)', url: 'https://www.gov.br/pt-br/temas/perguntas-frequentes-seguro-desemprego' },
      { label: 'CLT — Decreto-Lei nº 5.452/1943 (arts. 477, 483 e 484-A)', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm' },
    ],
  },
  'irpf-2026': {
    slug: 'irpf-2026',
    title: 'IRPF 2026: isenção de R$ 5.000, tabela e declaração',
    description:
      'IRPF 2026: isenção até R$ 5.000 e redutor até R$ 7.350 (Lei 15.270/2025), tabela mensal e anual, deduções e a declaração, com exemplos resolvidos.',
    h1: 'IRPF 2026: isenção de R$ 5.000, tabela mensal e anual e a declaração — guia completo',
    summary:
      'Em 2026, quem ganha até R$ 5.000,00 por mês não paga IRRF na fonte (Lei nº 15.270/2025), e quem ganha de R$ 5.000,01 a R$ 7.350,00 paga menos, pelo redutor. Mas isenção do imposto não é dispensa de declarar: a declaração entregue em 2026 (ano-base 2025) seguiu as regras antigas, e a isenção só aparece no ajuste anual da declaração de 2027. Este guia explica a retenção mensal com exemplos resolvidos, a tabela anual de 2027, as deduções e quem precisa declarar.',
    updatedAt: '08/12/2026',
    updatedIso: '2026-12-08',
    calculatorTo: '/irpf-simulador',
    calculatorLabel: 'Abrir Simulador de IRPF 2026',
    relatedLinks: [
      { to: '/guia/salario-liquido-2026', label: 'Guia: Salário Líquido 2026' },
      { to: '/tabela-inss-irrf', label: 'Tabelas INSS e IRRF 2026' },
      // W7 F5-2 (revisão 09/12/2026): /guia/plr só tinha o índice /guias
      // como link de conteúdo — a tributação da PLR é tema do IRPF.
      { to: '/guia/plr', label: 'Guia: PLR 2026' },
    ],
    faqs: [
      {
        q: 'Quem ganha até R$ 5.000,00 precisa declarar o IRPF?',
        a: 'Isenção do imposto não é dispensa de declarar. Se você se enquadrar em qualquer critério de obrigatoriedade — por exemplo, rendimentos tributáveis acima de R$ 35.584,00 em 2025 — precisa entregar a declaração mesmo sem ter pago IRRF no mês.',
      },
      {
        q: 'A isenção de R$ 5.000,00 vale para a declaração de 2026?',
        a: 'Não. A isenção vale para a retenção mensal a partir de janeiro de 2026. A declaração entregue em 2026, referente aos rendimentos de 2025, seguiu as regras antigas. A isenção e o redutor aparecem no ajuste anual da declaração de 2027, referente a 2026.',
      },
      {
        q: 'O que é o redutor do IRRF e até quando ele vale?',
        a: 'É a redução criada pela Lei nº 15.270/2025: para rendimentos de R$ 5.000,01 a R$ 7.350,00 por mês, o imposto é reduzido em R$ 978,62 menos 0,133145 vezes o rendimento, zerando em R$ 7.350,00. Acima disso, vale a tabela cheia.',
      },
      {
        q: 'Declaração simplificada ou completa: qual escolher?',
        a: 'A simplificada aplica 20% de desconto sobre os rendimentos tributáveis, limitado a R$ 17.640,00 na declaração de 2027 (R$ 16.754,34 na de 2026). A completa permite deduzir as despesas reais: saúde sem limite, educação até R$ 3.561,50 e R$ 2.275,08 por dependente. Vale a que resultar no menor imposto.',
      },
    ],
    sections: [
      {
        heading: '1. O que é o IRPF: retenção mensal na folha e ajuste anual na declaração',
        paragraphs: [
          'O Imposto de Renda da Pessoa Física (IRPF) é cobrado de duas formas que se completam. Todo mês, a empresa retém o IRRF na folha de pagamento, descontando o imposto do salário antes de ele cair na conta. Uma vez por ano, o contribuinte entrega a Declaração de Ajuste Anual (DIRPF), que soma todos os rendimentos do ano anterior, aplica as deduções e compara o imposto devido com o que já foi retido: quem pagou a mais recebe restituição; quem pagou a menos paga a diferença.',
          'As duas etapas usam tabelas diferentes, e confundir as duas é o erro mais comum. A tabela mensal vale para a retenção na folha, mês a mês. A tabela anual vale para o ajuste na declaração, sobre a soma do ano. Em 2026, as duas mudaram: a Lei nº 15.270/2025 criou a isenção mensal até R$ 5.000,00 e o redutor até R$ 7.350,00, e a Receita Federal publicou a tabela anual do exercício de 2027 (ano-calendário 2026) com o redutor anual correspondente. As seções 2 a 7 tratam da retenção mensal; as seções 8 a 10, da declaração.',
          'Um ponto vale para as duas etapas: o 13º salário tem tributação própria e separada. O INSS e o IRRF do 13º são calculados sobre o valor do 13º, sem somar com o salário do mês, e na declaração anual o 13º é informado como rendimento tributado exclusivamente na fonte — ele não entra na base do ajuste anual. O mesmo vale para a PLR e para outros rendimentos tributados exclusivamente: eles não se somam aos salários na base anual.',
        ],
      },
      {
        heading: '2. A mudança de 2026: Lei nº 15.270/2025, isenção até R$ 5.000,00 e redutor até R$ 7.350,00',
        paragraphs: [
          'A mudança central do IRPF em 2026 é a isenção total de IRRF na fonte para rendimentos tributáveis de até R$ 5.000,00 por mês (Lei nº 15.270/2025, de 26 de novembro de 2025). Quem ganha até esse valor não tem IRRF no holerite, mesmo que a tabela indicasse imposto: em R$ 5.000,00, o imposto preliminar é R$ 312,89, e o redutor zera os R$ 312,89. Entre R$ 5.000,01 e R$ 7.350,00 vale o redutor linear: R$ 978,62 menos 0,133145 vezes o rendimento. Em R$ 6.000,00, o redutor é R$ 179,75; em R$ 7.000,00, R$ 46,61; em R$ 7.350,00, praticamente zero. Acima de R$ 7.350,01, vale a tabela cheia, sem redução.',
          'O redutor usa o rendimento tributável mensal, não a base deduzida — confundir os dois é um erro comum. O rendimento é o valor bruto do mês (salário mais extras e adicionais, antes de qualquer desconto). A base é o rendimento menos o INSS e as deduções (seção 4). Em R$ 6.000,00, o redutor é calculado sobre os R$ 6.000,00 de rendimento, não sobre a base de R$ 5.358,49: 978,62 − 0,133145 × 6.000,00 = R$ 179,75. É esse valor que é subtraído do imposto preliminar.',
          'A isenção vale para o rendimento mensal, não para a soma do ano. Quem ganha R$ 5.000,00 por mês tem R$ 60.000,00 de rendimentos no ano, e o ajuste anual é feito pela tabela anual com o redutor anual (seção 10), que zera o imposto nesse caso pelo desconto simplificado. Quem tem duas fontes de renda — dois empregos, ou salário mais aluguel — soma os rendimentos: a isenção de R$ 5.000,00 é por mês de rendimento total, não por fonte.',
        ],
      },
      {
        heading: '3. Tabela mensal do IRRF 2026: faixas, alíquotas e parcelas a deduzir',
        paragraphs: [
          'A tabela progressiva mensal de 2026 (Lei nº 15.191/2025) tem estas faixas: isento até R$ 2.428,80; 7,5% de R$ 2.428,81 a R$ 2.826,65, com dedução de R$ 182,16; 15% de R$ 2.826,66 a R$ 3.751,05, com dedução de R$ 394,16; 22,5% de R$ 3.751,06 a R$ 4.664,68, com dedução de R$ 675,49; e 27,5% acima de R$ 4.664,68, com dedução de R$ 908,73. O imposto é a base vezes a alíquota, menos a dedução da faixa — e, depois, menos o redutor, quando aplicável.',
          'A tabela é progressiva: cada alíquota incide só sobre a parte da base dentro daquela faixa, e a dedução da faixa faz o acerto. Na prática, o cálculo é direto: aplica-se a alíquota da faixa em que a base cai sobre a base inteira e subtrai-se a dedução. Sem o redutor, quase todos os salários acima de R$ 2.428,80 pagariam imposto; é o redutor que garante a isenção até R$ 5.000,00 e a transição suave até R$ 7.350,00. A tabela mensal vale a partir de janeiro de 2026, e a Receita Federal publicou as tabelas de incidência e deduções para 2026 no portal gov.br.',
          'Para maiores de 65 anos, há uma parcela isenta adicional de R$ 1.903,98 por mês sobre rendimentos de aposentadoria e pensão. Essa isenção é só para os rendimentos previdenciários de quem tem 65 anos ou mais: não se aplica ao salário de quem continua trabalhando, nem a aluguéis ou outros rendimentos.',
        ],
      },
      {
        heading: '4. Base de cálculo: deduções legais ou desconto simplificado de R$ 607,20',
        paragraphs: [
          'Há duas formas de calcular a base do IRRF. Pelas deduções legais, subtraem-se do rendimento o INSS do mês, R$ 189,59 por dependente e a pensão alimentícia informada na folha. Pelo desconto simplificado, subtrai-se um valor fixo de R$ 607,20 por mês. Vale o cálculo que resultar no menor imposto — a maior dedução — e é a empresa que faz essa comparação na folha.',
          'Sem dependentes, quase sempre vence o simplificado. Em R$ 5.000,00, o imposto pela base legal seria R$ 336,67 e pelo simplificado, R$ 312,89 — e é sobre esses R$ 312,89 que o redutor atua até zerar o IRRF. Com dois dependentes e R$ 8.000,00 de rendimento, a dedução legal é R$ 1.300,69 (INSS de R$ 921,51 mais R$ 379,18), maior que os R$ 607,20: vence a base legal, com imposto de R$ 933,58 contra R$ 1.124,29 do simplificado. Dependentes não declarados são dinheiro deixado na mesa: a correção pode ser pedida ao RH a qualquer momento.',
          'O desconto simplificado mensal de R$ 607,20 não é o mesmo que o desconto simplificado da declaração anual. Na declaração, o desconto é de 20% sobre os rendimentos tributáveis, limitado a R$ 17.640,00 no exercício de 2027 (R$ 16.754,34 no exercício de 2026). São dois descontos diferentes, com valores diferentes, um para cada etapa — não some os dois nem use um no lugar do outro.',
        ],
      },
      {
        heading: '5. Quanto sobra do bruto ao líquido: veja a tabela no guia de salário líquido',
        paragraphs: [
          'A retenção mensal do IRRF só faz sentido junto com o INSS: o líquido é o bruto menos os dois descontos, e a tabela por faixa salarial mostra os três valores lado a lado para cada salário — de R$ 1.621,00 a R$ 10.000,00 — com um trabalhador sem dependentes, sem horas extras, sem adicionais e sem descontos opcionais. A tabela completa, com a leitura de cada faixa (o salto do IRRF entre R$ 5.000,00 e R$ 6.000,00, o travamento do INSS no teto de R$ 8.475,55 e a carga total por salário), está no guia /guia/salario-liquido-2026, seção 4. Um número para guardar: com R$ 5.000,00 de bruto, o líquido é R$ 4.498,49 — INSS de R$ 501,51 e IRRF de R$ 0,00, porque o redutor zera o imposto exatamente no limite da isenção.',
          'Aqui, o que importa para o IRPF é o mecanismo: até R$ 5.000,00 de rendimento mensal não há IRRF na folha; entre R$ 5.000,01 e R$ 7.350,00 o redutor reduz o imposto gradualmente; acima de R$ 7.350,00 vale a tabela cheia. As seções 6 e 7 mostram esse mecanismo funcionando em dois exemplos resolvidos — R$ 6.000,00 sem dependentes e R$ 8.000,00 com 2 dependentes.',
        ],
      },
      {
        heading: '6. Exemplo resolvido — salário de R$ 6.000,00, sem dependentes',
        paragraphs: [
          'INSS: R$ 411,11 acumulados até R$ 4.354,27, mais 14% sobre os R$ 1.645,73 restantes (R$ 230,40), totalizando R$ 641,51. Base do IRRF: pelas deduções legais, R$ 6.000,00 − R$ 641,51 = R$ 5.358,49, com imposto preliminar de R$ 564,85 (R$ 5.358,49 × 27,5% − R$ 908,73); pelo simplificado, a base é R$ 5.392,80, com imposto preliminar de R$ 574,29. Vence a base legal.',
          'O rendimento está na faixa de transição: redutor = 978,62 − 0,133145 × 6.000,00 = R$ 179,75. IRRF = R$ 564,85 − R$ 179,75 = R$ 385,10. Líquido = R$ 6.000,00 − R$ 641,51 − R$ 385,10 = R$ 4.973,39. Sem o redutor, o IRRF seria R$ 564,85: a Lei nº 15.270/2025 economiza R$ 179,75 por mês neste salário. Ganhar R$ 1.000,00 a mais de rendimento elevou o líquido em só R$ 474,90 em relação aos R$ 5.000,00: o IRRF saiu de zero para R$ 385,10 e o INSS subiu R$ 140,00.',
        ],
      },
      {
        heading: '7. Exemplo com dependentes — salário de R$ 8.000,00 com 2 dependentes',
        paragraphs: [
          'INSS: R$ 411,11 até R$ 4.354,27, mais 14% sobre os R$ 3.645,73 restantes (R$ 510,40), totalizando R$ 921,51 — dependentes não mudam o INSS. Base do IRRF: dedução de R$ 189,59 por dependente, R$ 379,18 pelos dois. Base legal: R$ 8.000,00 − R$ 921,51 − R$ 379,18 = R$ 6.699,31, imposto de R$ 933,58. Base simplificada: R$ 7.392,80, imposto de R$ 1.124,29. Vence a legal.',
          'Acima de R$ 7.350,00 não há redutor: IRRF = R$ 933,58. Líquido = R$ 8.000,00 − R$ 921,51 − R$ 933,58 = R$ 6.144,91. Sem dependentes, o IRRF seria R$ 1.037,85 e o líquido, R$ 6.040,64: os dois dependentes economizam R$ 104,27 por mês, ou R$ 1.251,24 por ano. Na declaração anual, cada dependente deduz R$ 2.275,08 por ano (R$ 189,59 × 12). Dependente é quem depende economicamente de você e se enquadra nas regras da Receita: filhos até 21 anos (ou até 24, se universitários), cônjuge ou companheiro, pais e avós sem rendimentos próprios, entre outros.',
        ],
      },
      {
        heading: '8. Quem precisa declarar: os critérios de obrigatoriedade',
        paragraphs: [
          'A Receita Federal define a cada ano os critérios de obrigatoriedade da declaração. Basta se enquadrar em um deles para ser obrigado a declarar — e isenção do imposto não é dispensa de declarar. Na declaração entregue em 2026, referente aos rendimentos de 2025, estava obrigado quem, no ano anterior: recebeu rendimentos tributáveis acima de R$ 35.584,00 (salários, aposentadorias, aluguéis e outros); recebeu rendimentos isentos, não tributáveis ou tributados exclusivamente na fonte acima de R$ 200.000,00 (FGTS, 13º, indenização trabalhista, poupança); ou tinha bens e direitos acima de R$ 800.000,00 em 31/12/2025.',
          'Há outros critérios além dos três principais: quem teve receita bruta de atividade rural acima do limite, quem obteve ganho de capital na venda de bens, quem operou em bolsa de valores, quem passou a residir no Brasil em 2025 e quem recebeu rendimentos do exterior, entre outros. O prazo de entrega em 2026 foi de 23 de março a 29 de maio, e a multa por atraso é de 1% ao mês sobre o imposto devido, até 20%, com valor mínimo de R$ 165,74. Quem não é obrigado pode declarar mesmo assim, se tiver imposto a restituir.',
          'O caso mais comum de confusão é o de quem ganha R$ 5.000,00 por mês e acha que não precisa declarar. Em 2025, esse trabalhador teve R$ 60.000,00 de rendimentos tributáveis no ano — acima dos R$ 35.584,00 — e era obrigado a declarar em 2026, mesmo sem ter pago IRRF em nenhum mês de 2026. A isenção mensal zera o imposto da folha; a obrigatoriedade de declarar depende dos limites anuais, que são outros. Quem não declarou e era obrigado deve regularizar a situação, porque a multa por atraso corre desde o fim do prazo.',
        ],
      },
      {
        heading: '9. A declaração entregue em 2026 (ano-base 2025): tabela anual antiga e deduções',
        paragraphs: [
          'A declaração entregue em 2026 usou a tabela anual do ano-calendário 2025, sem a isenção de R$ 5.000,00 e sem o redutor: isento até R$ 28.467,20; 7,5% de R$ 28.467,21 a R$ 33.919,80, com dedução de R$ 2.135,04; 15% de R$ 33.919,81 a R$ 45.012,60, com dedução de R$ 4.679,03; 22,5% de R$ 45.012,61 a R$ 55.976,16, com dedução de R$ 8.054,97; e 27,5% acima de R$ 55.976,16, com dedução de R$ 10.853,78. As deduções anuais eram: R$ 2.275,08 por dependente, R$ 3.561,50 por pessoa com despesas de instrução, despesas médicas sem limite (com comprovação) e o desconto simplificado de 20% limitado a R$ 16.754,34.',
          'Exemplo com a tabela de 2026: base de cálculo anual de R$ 40.000,00. A base cai na faixa de 15%: imposto = R$ 40.000,00 × 15% − R$ 4.679,03 = R$ 6.000,00 − R$ 4.679,03 = R$ 1.320,97. Esse é o imposto devido no ajuste anual, antes de descontar o que já foi retido na fonte durante o ano. Se o trabalhador já tinha pago R$ 1.320,97 ou mais de IRRF ao longo de 2025, não havia nada a pagar; se tinha pago menos, pagava a diferença; se tinha pago mais, recebia a restituição.',
          'Na declaração, o contribuinte escolhe entre o modelo completo e o simplificado. No completo, informam-se todas as despesas dedutíveis, e o programa aplica os tetos de cada categoria. No simplificado, aplica-se o desconto de 20% sobre os rendimentos tributáveis, limitado a R$ 16.754,34, sem precisar comprovar gastos. A escolha pode ser refeita a cada ano, e o próprio programa mostra qual modelo resulta no menor imposto — não é uma decisão definitiva.',
        ],
      },
      {
        heading: '10. A declaração de 2027 (ano-base 2026): tabela anual nova, redutor anual e exemplos resolvidos',
        paragraphs: [
          'A declaração entregue em 2027, referente aos rendimentos de 2026, usa a tabela anual nova (Receita Federal, tabelas de 2026): isento até R$ 29.145,60; 7,5% de R$ 29.145,61 a R$ 33.919,80, com dedução de R$ 2.185,92; 15% de R$ 33.919,81 a R$ 45.012,60, com dedução de R$ 4.729,91; 22,5% de R$ 45.012,61 a R$ 55.976,16, com dedução de R$ 8.105,85; e 27,5% acima de R$ 55.976,16, com dedução de R$ 10.904,66. A dedução anual por dependente continua R$ 2.275,08, o limite de instrução continua R$ 3.561,50, e o desconto simplificado anual passa a ser de 20% limitado a R$ 17.640,00.',
          'O redutor anual funciona como o mensal, em escala anual: para rendimentos tributáveis de até R$ 60.000,00, a redução é de até R$ 2.694,15, de modo que o imposto devido seja zero; para rendimentos de R$ 60.000,01 a R$ 88.200,00, a redução é R$ 8.429,73 menos 0,095575 vezes os rendimentos tributáveis, decrescendo até zerar em R$ 88.200,00. Acima de R$ 88.200,00 não há redução. O 13º não entra nos rendimentos tributáveis do ajuste anual, porque é tributado exclusivamente na fonte.',
          'Exemplo 1 — salário de R$ 5.000,00 por mês em 2026, sem dependentes. Rendimentos tributáveis do ano: 12 × R$ 5.000,00 = R$ 60.000,00 (o 13º fica fora da base). Pelo desconto simplificado, a base é R$ 60.000,00 − R$ 17.640,00 = R$ 42.360,00, e o imposto é R$ 42.360,00 × 15% − R$ 4.729,91 = R$ 1.624,09. A redução anual cobre os R$ 1.624,09 integralmente (o limite é R$ 2.694,15), e o imposto devido é R$ 0,00. Como a retenção mensal também foi zero o ano todo, não há nada a pagar nem a restituir: a isenção mensal se confirma no ajuste anual.',
          'Exemplo 2 — salário de R$ 6.000,00 por mês em 2026, sem dependentes. Rendimentos tributáveis: 12 × R$ 6.000,00 = R$ 72.000,00. Pelo desconto simplificado, a base é R$ 72.000,00 − R$ 17.640,00 = R$ 54.360,00, e o imposto é R$ 54.360,00 × 22,5% − R$ 8.105,85 = R$ 4.125,15. A redução anual é R$ 8.429,73 − 0,095575 × 72.000,00 = R$ 1.548,33, e o imposto devido é R$ 4.125,15 − R$ 1.548,33 = R$ 2.576,82. A retenção mensal foi de R$ 385,10 × 12 = R$ 4.621,20 — maior que o devido — então há restituição de R$ 4.621,20 − R$ 2.576,82 = R$ 2.044,38. É por isso que o ajuste anual importa mesmo para quem já teve imposto retido: a conta anual pode devolver parte do que foi retido.',
        ],
      },
      {
        heading: '11. Restituição, malha fina e a declaração pré-preenchida',
        paragraphs: [
          'Quem pagou mais imposto do que devia recebe a restituição em lotes, pagos ao longo do ano seguinte à entrega, com prioridade para idosos, pessoas com deficiência e professores, e depois pela ordem de entrega. A restituição é corrigida pela Selic acumulada desde o mês seguinte ao prazo final de entrega. Quem pagou menos precisa pagar a diferença, em quota única ou parcelada, com os acréscimos legais.',
          'A malha fina é a retenção da declaração para verificação: acontece quando os dados informados divergem dos dados que a Receita já tem — informes de rendimentos da empresa e dos bancos, despesas médicas informadas pelos prestadores, dependentes declarados por mais de uma pessoa. A declaração pré-preenchida, que importa os dados que a Receita já possui, reduz os erros de digitação, mas precisa ser conferida: um rendimento esquecido ou um dependente duplicado cai na malha do mesmo jeito. Se a declaração cair na malha, o contribuinte pode retificar os dados e acompanhar o processamento no portal e-CAC.',
          'Antes de entregar, confira três coisas: se todos os rendimentos do ano estão informados (salários, 13º como tributação exclusiva, aluguéis, autônomos); se os dependentes estão declarados só por você; e se o modelo escolhido (completo ou simplificado) é o que resulta no menor imposto. Guarde os comprovantes de todas as deduções por 5 anos: a Receita pode pedir a comprovação, e despesa sem comprovante é glosada, com multa e juros sobre a diferença.',
        ],
      },
      {
        heading: '12. Erros comuns no IRPF 2026',
        paragraphs: [
          'O erro mais frequente é achar que a isenção de R$ 5.000,00 dispensa a declaração: não dispensa — a obrigatoriedade depende dos limites anuais (seção 8). O segundo é aplicar a isenção à declaração de 2026: ela vale para a retenção mensal de 2026 e para a declaração de 2027, não para a declaração entregue em 2026. O terceiro é calcular o redutor sobre a base deduzida, em vez de sobre o rendimento: o redutor usa o rendimento tributável mensal.',
          'Outros erros comuns: somar o 13º à base anual, quando ele é tributado exclusivamente na fonte; esquecer de comparar o desconto simplificado com as deduções legais, pagando mais imposto do que deveria; não declarar os dependentes, perdendo R$ 189,59 por mês na folha e R$ 2.275,08 por ano na declaração; e usar a tabela antiga, sem isenção e sem redutor, na retenção de 2026. Para simular o seu caso mês a mês, use o simulador de IRPF do site, que aplica as tabelas oficiais de 2026 com o redutor da Lei nº 15.270/2025.',
        ],
      },
    ],
    sources: [
      { label: 'Lei nº 15.270/2025 (Isenção e Redutor do IRRF)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15270.htm' },
      { label: 'Lei nº 15.191/2025 (Tabela mensal do IRRF)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15191.htm' },
      { label: 'Tabelas de incidência e deduções 2026 (Receita Federal)', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026' },
      { label: 'Lei nº 9.250/1995 (Declaração de Ajuste Anual)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l9250.htm' },
    ],
  },
  'fgts-saque-aniversario': {
    slug: 'fgts-saque-aniversario',
    title: 'FGTS saque-aniversário 2026: tabela, valor e como sacar',
    description:
      'FGTS saque-aniversário 2026: tabela das 7 faixas com alíquota e parcela adicional, exemplos por saldo, antecipação e o que muda na demissão.',
    h1: 'FGTS saque-aniversário 2026: tabela, valor e como sacar — guia completo',
    summary:
      'O saque-aniversário permite retirar, uma vez por ano, uma parte do saldo do FGTS no mês do aniversário. Em 2026, o valor é uma alíquota de 5% a 50% sobre o saldo total, mais uma parcela adicional fixa, conforme a faixa de saldo — valores confirmados na tabela da Caixa e no registro oficial do site. Quem adere abre mão de sacar o saldo na demissão sem justa causa (só a multa de 40% continua sacável). Este guia traz a tabela completa, exemplos resolvidos por saldo, o calendário de 2026, a antecipação e o retorno ao saque-rescisão.',
    updatedAt: '08/12/2026',
    updatedIso: '2026-12-08',
    calculatorTo: '/fgts',
    calculatorLabel: 'Abrir Calculadora de FGTS',
    relatedLinks: [
      { to: '/guia/rescisao-clt', label: 'Guia: Rescisão CLT' },
      { to: '/guia/seguro-desemprego', label: 'Guia: Seguro-Desemprego' },
    ],
    faqs: [
      {
        q: 'Quem está no saque-aniversário saca o FGTS na demissão sem justa causa?',
        a: 'Só a multa de 40% sobre o saldo. O saldo principal fica retido na conta vinculada e só pode ser movimentado nas demais hipóteses da lei, como aposentadoria ou compra de imóvel. No saque-rescisão, o trabalhador saca o saldo integral mais a multa.',
      },
      {
        q: 'Quanto posso sacar de saque-aniversário por ano?',
        a: 'Depende do saldo total: uma alíquota de 5% a 50% sobre o saldo, mais uma parcela adicional fixa. Com saldo de R$ 8.000,00, por exemplo, o saque é de 20% (R$ 1.600,00) mais R$ 650,00, totalizando R$ 2.250,00 por ano.',
      },
      {
        q: 'Posso antecipar o saque-aniversário?',
        a: 'Sim, é uma operação de crédito com os saques futuros como garantia. Até 31 de março de 2027, é possível antecipar até 5 saques; a partir de 1º de abril de 2027, o limite previsto é de até 3 saques — a Resolução CCFGTS nº 1.165/2026 adiou o corte, que estava previsto para 01/11/2026. Cada parcela fica entre R$ 100,00 e R$ 500,00 e só é permitida uma contratação por ano. Os juros são do banco e variam.',
      },
      {
        q: 'Como volto para o saque-rescisão?',
        a: 'O pedido é feito no aplicativo FGTS. O retorno só produz efeito a partir do 1º dia do 25º mês após o pedido: quem pede em dezembro de 2026 só recupera o direito ao saque integral em janeiro de 2029. Nesse intervalo, continua valendo o saque-aniversário.',
      },
    ],
    sections: [
      {
        heading: '1. O que é o FGTS e o que é o saque-aniversário',
        paragraphs: [
          'O FGTS (Fundo de Garantia do Tempo de Serviço) é uma conta vinculada em nome do trabalhador, administrada pela Caixa Econômica Federal, na qual a empresa deposita todo mês 8% da remuneração — 2% no caso do Jovem Aprendiz. O dinheiro não é desconto do salário: é uma obrigação da empresa, paga além do salário, e rende TR mais 3% ao ano. O saldo só pode ser movimentado nas hipóteses previstas na Lei nº 8.036/1990, como a demissão sem justa causa, a aposentadoria, a compra da casa própria e doenças graves.',
          'O saque-aniversário é uma modalidade opcional de saque, criada pela Lei nº 13.932/2019. Quem adere passa a retirar, uma vez por ano, uma parte do saldo no mês do seu aniversário — em vez de só poder sacar o saldo na demissão sem justa causa. Quem não adere permanece no modelo padrão, o saque-rescisão, no qual o saldo integral é sacado na dispensa sem justa causa. A adesão é voluntária, gratuita e feita no aplicativo FGTS, e pode ser desfeita — mas o retorno tem carência de 25 meses (seção 8).',
          'A troca central é esta: o saque-aniversário dá liquidez anual, mas tira o acesso ao saldo na demissão. Quem é dispensado sem justa causa estando no saque-aniversário saca a multa de 40% sobre o saldo, mas o saldo principal fica retido. Por isso, a decisão de aderir depende de quanto o trabalhador valoriza o dinheiro anual em comparação com a proteção do saldo na demissão — a seção 10 compara os dois modelos.',
        ],
      },
      {
        heading: '2. A tabela das 7 faixas: alíquota e parcela adicional',
        paragraphs: [
          'O valor anual do saque-aniversário é calculado sobre a soma dos saldos de todas as contas do FGTS do trabalhador (ativas e inativas). Aplica-se uma alíquota sobre o saldo total, conforme a faixa, e soma-se uma parcela adicional fixa. A tabela é a prevista no anexo da Lei nº 8.036/1990 e reproduzida pela Caixa, e foi conferida em dezembro de 2026 em quatro fontes independentes, além do registro oficial de parâmetros do site: até R$ 500,00, 50% sem adicional; de R$ 500,01 a R$ 1.000,00, 40% mais R$ 50,00; de R$ 1.000,01 a R$ 5.000,00, 30% mais R$ 150,00; de R$ 5.000,01 a R$ 10.000,00, 20% mais R$ 650,00; de R$ 10.000,01 a R$ 15.000,00, 15% mais R$ 1.150,00; de R$ 15.000,01 a R$ 20.000,00, 10% mais R$ 1.900,00; acima de R$ 20.000,00, 5% mais R$ 2.900,00.',
          'A alíquota cai conforme o saldo cresce, mas a parcela adicional compensa parte da queda — e é ela que faz o valor absoluto crescer com o saldo. Quem tem saldo pequeno saca uma proporção maior: com R$ 400,00, saca 50%, ou R$ 200,00. Quem tem saldo grande saca uma proporção menor, mas um valor maior em reais: com R$ 30.000,00, saca 5% mais R$ 2.900,00, ou R$ 4.400,00 — 14,67% do saldo. O percentual efetivo sobre o saldo cai de 50% na primeira faixa para menos de 15% nos saldos altos.',
          'A tabela mudou em 2026 com a Lei nº 15.155/2025: a primeira faixa, que antes permitia sacar o valor integral de saldos até R$ 500,00, passou a ter alíquota de 50%. Quem já estava no saque-aniversário antes da mudança passou a seguir a tabela nova a partir de fevereiro de 2026. Os valores desta seção são os vigentes em 2026; a tabela é a mesma para 2027, salvo nova lei.',
        ],
      },
      {
        heading: '3. Exemplos resolvidos: quanto sai por ano em cada faixa de saldo',
        paragraphs: [
          'Saldo de R$ 400,00 — primeira faixa, 50% sem adicional: 50% de R$ 400,00 = R$ 200,00 por ano.',
          'Saldo de R$ 900,00 — segunda faixa, 40% mais R$ 50,00: 40% de R$ 900,00 (R$ 360,00) mais R$ 50,00 = R$ 410,00 por ano.',
          'Saldo de R$ 4.000,00 — terceira faixa, 30% mais R$ 150,00: 30% de R$ 4.000,00 (R$ 1.200,00) mais R$ 150,00 = R$ 1.350,00 por ano.',
          'Saldo de R$ 8.000,00 — quarta faixa, 20% mais R$ 650,00: 20% de R$ 8.000,00 (R$ 1.600,00) mais R$ 650,00 = R$ 2.250,00 por ano.',
          'Saldo de R$ 12.000,00 — quinta faixa, 15% mais R$ 1.150,00: 15% de R$ 12.000,00 (R$ 1.800,00) mais R$ 1.150,00 = R$ 2.950,00 por ano.',
          'Saldo de R$ 18.000,00 — sexta faixa, 10% mais R$ 1.900,00: 10% de R$ 18.000,00 (R$ 1.800,00) mais R$ 1.900,00 = R$ 3.700,00 por ano.',
          'Saldo de R$ 30.000,00 — sétima faixa, 5% mais R$ 2.900,00: 5% de R$ 30.000,00 (R$ 1.500,00) mais R$ 2.900,00 = R$ 4.400,00 por ano.',
          'Repare que o valor do saque anual cresce com o saldo, mas cada vez mais devagar: de R$ 4.000,00 para R$ 8.000,00 de saldo, o saque sobe de R$ 1.350,00 para R$ 2.250,00; de R$ 18.000,00 para R$ 30.000,00, sobe só de R$ 3.700,00 para R$ 4.400,00. E o saldo continua crescendo todo mês com os depósitos da empresa: com salário de R$ 3.000,00, o depósito é de R$ 240,00 por mês, ou R$ 2.880,00 em 12 meses — sem contar os rendimentos de TR mais 3% ao ano. Por isso, o saque do ano seguinte tende a ser maior que o do ano anterior, se o trabalhador continuar empregado.',
        ],
      },
      {
        heading: '4. Calendário 2026: a janela de saque por mês de nascimento',
        paragraphs: [
          'O valor fica disponível a partir do 1º dia útil do mês de aniversário do trabalhador e pode ser sacado até o último dia útil do segundo mês seguinte — uma janela de cerca de 3 meses. Se o trabalhador não sacar dentro da janela, o valor volta para a conta vinculada: não é perdido, mas só poderá ser sacado no próximo aniversário ou nas demais hipóteses da lei.',
          'Em 2026, as janelas são: nascidos em janeiro, de 2 de janeiro a 31 de março; em fevereiro, de 2 de fevereiro a 30 de abril; em março, de 2 de março a 29 de maio; em abril, de 1º de abril a 30 de junho; em maio, de 4 de maio a 31 de julho; em novembro, de 3 de novembro de 2026 a 29 de janeiro de 2027; em dezembro, de 1º de dezembro de 2026 a 26 de fevereiro de 2027. Para os nascidos de junho a outubro, vale a mesma regra — do 1º dia útil do mês de aniversário até o último dia útil do segundo mês seguinte — e a janela exata deve ser conferida no aplicativo FGTS, que mostra as datas do seu caso.',
          'Se a adesão for feita até o último dia do mês de aniversário, o dinheiro é liberado no mesmo ano. Quem adere depois do mês de aniversário recebe o primeiro saque só no aniversário do ano seguinte. A Caixa já divulgou o calendário de 2027: para os nascidos em janeiro, a janela vai de 4 de janeiro a 31 de março de 2027, seguindo até fevereiro de 2028 para os nascidos em dezembro.',
        ],
      },
      {
        heading: '5. Como aderir e como sacar: passo a passo no aplicativo FGTS',
        paragraphs: [
          'A adesão é feita no aplicativo FGTS (Android ou iOS), sem custo e sem precisar de autorização da empresa. O passo a passo é: abrir o aplicativo e entrar com o CPF; tocar em Sistemática de saque do seu FGTS; ler os termos e condições da modalidade; e tocar em Optar pelo Saque-Aniversário. Também é possível aderir em uma agência da Caixa. A consulta do saldo, da janela e do valor do saque é feita no mesmo aplicativo, assim como a indicação da conta para o crédito.',
          'O saque é creditado na conta indicada pelo trabalhador no aplicativo — pode ser uma conta da Caixa ou de outro banco. Não há desconto de imposto sobre o saque-aniversário: o valor é pago integralmente, sem IRRF. O trabalhador pode acompanhar o extrato do FGTS no aplicativo, que mostra os depósitos mensais da empresa, os rendimentos e os saques já feitos.',
          'Antes de aderir, confira o saldo total somando todas as contas — ativas e inativas — porque o cálculo usa a soma de todas. Quem trabalhou em várias empresas pode ter saldo em contas inativas que nem lembrava, e esse saldo entra no cálculo da faixa. O valor exato do saque do ano é mostrado no aplicativo FGTS, com a simulação por faixa.',
        ],
      },
      {
        heading: '6. Antecipação do saque-aniversário: o empréstimo com os saques futuros como garantia',
        paragraphs: [
          'A antecipação é uma operação de crédito: o trabalhador contrata um empréstimo no banco usando como garantia o direito de receber os saques-aniversário dos próximos anos. O banco antecipa os valores e desconta os saques futuros quando eles forem liberados. É uma forma de transformar os saques dos próximos anos em dinheiro agora — pagando juros por isso.',
          'As regras de 2026, definidas pela Resolução CCFGTS nº 1.130/2025 e operadas pela Caixa, são: até 31 de março de 2027, é possível antecipar até 5 saques-aniversário; a partir de 1º de abril de 2027, o limite previsto é de até 3 saques — a Resolução CCFGTS nº 1.165/2026 (29/10/2026) adiou o corte, que estava previsto para 1º de novembro de 2026. Cada parcela antecipada deve ficar entre R$ 100,00 e R$ 500,00, e só é permitida uma contratação por ano, condicionada à quitação da antecipação vigente. Os juros são definidos por cada banco e variam — não há uma taxa única — por isso vale comparar antes de contratar.',
          'Exemplo: com saldo de R$ 12.000,00, o saque anual é de R$ 2.950,00. Antecipar 3 saques daria, em tese, R$ 8.850,00 brutos — mas cada parcela antecipada é limitada a R$ 500,00, então o valor máximo efetivo é de 3 × R$ 500,00 = R$ 1.500,00 (e de 5 × R$ 500,00 = R$ 2.500,00 até 31 de março de 2027, enquanto o limite for de 5 saques). O valor que chega na conta é o valor antecipado menos os juros e encargos do empréstimo. Como a garantia são os saques futuros, o trabalhador que antecipa fica sem os saques anuais até quitar a operação.',
        ],
      },
      {
        heading: '7. O que muda na demissão: a multa de 40% continua, o saldo fica retido',
        paragraphs: [
          'Na demissão sem justa causa, quem está no saque-aniversário saca a multa rescisória de 40% sobre o saldo do FGTS, mas não saca o saldo principal. O saldo fica retido na conta vinculada e só pode ser movimentado nas demais hipóteses da Lei nº 8.036/1990, como a aposentadoria, a compra da casa própria ou doença grave. No modelo padrão (saque-rescisão), o trabalhador saca o saldo integral mais a multa de 40%.',
          'Exemplo: saldo de R$ 12.000,00 na demissão sem justa causa. No saque-rescisão, o trabalhador sacaria R$ 12.000,00 de saldo mais R$ 4.800,00 de multa, totalizando R$ 16.800,00. No saque-aniversário, sacaria só a multa de R$ 4.800,00, e os R$ 12.000,00 ficariam retidos. A diferença é de R$ 12.000,00 no momento em que o trabalhador mais precisa do dinheiro — por isso, quem tem risco de demissão no curto prazo deve ponderar bem antes de aderir.',
          'No acordo consensual (art. 484-A da CLT), a multa é de 20% e o saque é de até 80% do saldo — mas, no saque-aniversário, a regra do saldo retido também se aplica: o trabalhador saca a multa de 20% e fica com o saldo retido. No pedido de demissão e na justa causa, não há saque imediato em nenhum dos dois modelos: o saldo permanece na conta vinculada.',
        ],
      },
      {
        heading: '8. Como voltar ao saque-rescisão: o pedido e a carência de 25 meses',
        paragraphs: [
          'O retorno ao saque-rescisão é pedido no aplicativo FGTS, no mesmo lugar da adesão. Mas o retorno não é imediato: ele só produz efeito a partir do 1º dia do 25º mês após o pedido. Quem pede a volta em dezembro de 2026 só recupera o direito ao saque integral em janeiro de 2029. Nesse intervalo de 25 meses, continua valendo o saque-aniversário — e uma demissão sem justa causa nesse período segue a regra da seção 7: só a multa é sacável.',
          'Por isso, a adesão ao saque-aniversário deve ser pensada como uma decisão de longo prazo, não como um teste de um ano. Se o trabalhador aderir, sacar um ano e pedir a volta, ele ficará mais de 2 anos ainda no saque-aniversário antes de recuperar o saque integral. A carência existe justamente para evitar que o trabalhador use o saque-aniversário como um saque antecipado do saldo e volte ao modelo antigo só na véspera da demissão.',
          'Se você já está no saque-aniversário e foi dispensado sem justa causa, não adianta pedir a volta para sacar o saldo: o pedido feito depois da dispensa só produz efeito 25 meses depois, e o saldo daquela rescisão continua retido. A única saída, nesse caso, é aguardar as demais hipóteses de saque da lei ou o prazo do retorno.',
        ],
      },
      {
        heading: '9. O FGTS além do saque-aniversário: depósito, multa e outras hipóteses de saque',
        paragraphs: [
          'O depósito mensal é de 8% da remuneração, pago pela empresa — R$ 129,68 sobre o mínimo de R$ 1.621,00, R$ 240,00 sobre R$ 3.000,00 e R$ 800,00 sobre R$ 10.000,00. Para o Jovem Aprendiz, a alíquota é de 2%. O saldo rende TR mais 3% ao ano, e a Caixa divulga o extrato no aplicativo. Na demissão sem justa causa, a multa é de 40% sobre todo o saldo depositado no contrato; no acordo consensual, é de 20%.',
          'Além da demissão sem justa causa, o saldo pode ser sacado na aposentadoria, na compra da casa própria, em caso de doenças graves (como câncer e HIV), no falecimento do trabalhador (pelos dependentes), após 3 anos sem carteira assinada e em outras hipóteses da Lei nº 8.036/1990. O saque-aniversário não interfere nessas hipóteses: quem está no saque-aniversário e se aposenta, por exemplo, saca o saldo integral normalmente.',
          'Na rescisão, o saldo do FGTS é estimado pela calculadora do site com os depósitos mensais, mas o valor exato é o do extrato da Caixa, que inclui os rendimentos e pode diferir se houve horas extras, adicionais ou depósitos em atraso. Confira o extrato antes de assinar o termo de rescisão: é ele que define o valor da multa de 40% e do saque.',
        ],
      },
      {
        heading: '10. Vale a pena aderir? A comparação entre saque-aniversário e saque-rescisão',
        paragraphs: [
          'O saque-aniversário vale a pena para quem tem emprego estável, não vê risco de demissão no curto prazo e prefere receber uma parte do saldo todo ano — por exemplo, para complementar a renda no mês do aniversário ou para quitar uma dívida pequena. Com saldo de R$ 8.000,00, são R$ 2.250,00 por ano; com saldo de R$ 12.000,00, são R$ 2.950,00 por ano. É dinheiro que, no saque-rescisão, ficaria parado na conta até a demissão, a aposentadoria ou a compra do imóvel.',
          'O saque-rescisão vale mais para quem tem risco de demissão, está em empresa instável ou prefere manter o saldo como reserva para o momento da saída. Com saldo de R$ 12.000,00, a diferença na demissão é de R$ 12.000,00 sacáveis a mais — um valor que pode ser decisivo nos primeiros meses sem salário, junto com o seguro-desemprego. Quem está no saque-aniversário e é dispensado recebe só a multa de R$ 4.800,00, além das verbas da rescisão e do seguro-desemprego.',
          'A antecipação muda a conta: antecipar os saques é um empréstimo, com juros, e o trabalhador abre mão dos saques futuros. Antes de antecipar, compare a taxa com outras linhas de crédito — o consignado CLT, por exemplo, tem desconto em folha e costuma ter juros menores — e confira se o valor antecipado vale o custo. E lembre que a adesão ao saque-aniversário é uma decisão de longo prazo por causa da carência de 25 meses do retorno: avalie o seu risco de demissão nos próximos 2 anos antes de optar.',
        ],
      },
      {
        heading: '11. Erros comuns no saque-aniversário',
        paragraphs: [
          'O erro mais comum é achar que o saque-aniversário esvazia a conta: não esvazia — a cada ano sai só uma fatia (de 5% a 50% do saldo, mais o adicional), e o saldo continua crescendo com os depósitos. O segundo erro é achar que se perde a multa de 40% na demissão: não se perde — a multa continua sacável; o que se perde é o acesso ao saldo principal. O terceiro é perder a janela de 3 meses: o valor não sacado volta para a conta e só sai no próximo aniversário.',
          'Outros erros: antecipar os saques sem comparar os juros do empréstimo; aderir sem saber da carência de 25 meses para voltar; e calcular o saque sobre o salário, em vez de sobre o saldo total de todas as contas. Para simular o seu saldo e o valor do saque, use a calculadora de FGTS do site, que projeta o saldo com os depósitos mensais e aplica a tabela das 7 faixas.',
        ],
      },
    ],
    sources: [
      { label: 'Lei nº 8.036/1990 (FGTS)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm' },
      { label: 'Caixa Econômica Federal — FGTS', url: 'https://www.caixa.gov.br/beneficios-trabalhador/fgts/Paginas/default.aspx' },
      { label: 'Lei nº 13.932/2019 (criou o saque-aniversário)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/lei/l13932.htm' },
    ],
  },
  'pis-pasep-2026': {
    slug: 'pis-pasep-2026',
    title: 'PIS/PASEP 2026: quem tem direito, valor e calendário',
    description:
      'Abono salarial PIS/PASEP 2026: quem tem direito, valor proporcional por meses trabalhados em 2024, calendário por mês de nascimento e projeção 2027.',
    h1: 'PIS/PASEP 2026: quem tem direito, valor e calendário — guia completo',
    summary:
      'O abono salarial PIS/PASEP paga até 1 salário mínimo por ano a quem trabalhou com carteira assinada no ano-base. Em 2026, o ano-base é 2024: quem trabalhou os 12 meses de 2024 com média mensal de até R$ 2.765,93 recebe R$ 1.621,00; quem trabalhou menos meses recebe o valor proporcional. O pagamento segue o calendário por mês de nascimento, de fevereiro a agosto de 2026, com prazo final em 28 de dezembro de 2026. Este guia explica os 5 requisitos, o cálculo proporcional com exemplos, o calendário completo e a projeção de 2027.',
    updatedAt: '08/12/2026',
    updatedIso: '2026-12-08',
    calculatorTo: '/pis-pasep',
    calculatorLabel: 'Abrir Calculadora de PIS/PASEP',
    relatedLinks: [
      { to: '/guia/seguro-desemprego', label: 'Guia: Seguro-Desemprego' },
      { to: '/salario-minimo', label: 'Salário Mínimo 2026' },
    ],
    faqs: [
      {
        q: 'Quem tem direito ao PIS/PASEP 2026?',
        a: 'Quem está cadastrado no PIS/PASEP há pelo menos 5 anos, trabalhou com carteira assinada por ao menos 30 dias em 2024, recebeu em média até R$ 2.765,93 por mês em 2024 e teve os dados informados pelo empregador no RAIS ou no eSocial. Faltando qualquer um dos requisitos, não há direito ao abono.',
      },
      {
        q: 'Quanto vou receber de PIS em 2026?',
        a: 'O valor é proporcional aos meses trabalhados em 2024: 12 meses dão R$ 1.621,00; 6 meses dão R$ 811,00; 1 mês dá R$ 136,00. A tabela oficial é em reais inteiros, e o valor máximo é 1 salário mínimo.',
      },
      {
        q: 'Quando recebo o PIS/PASEP 2026?',
        a: 'Pelo calendário por mês de nascimento: nascidos em janeiro recebem em fevereiro de 2026; em fevereiro, em março; em março e abril, em abril; em maio e junho, em maio; em julho e agosto, em junho; em setembro e outubro, em julho; em novembro e dezembro, em agosto. O prazo final de saque é 28 de dezembro de 2026.',
      },
      {
        q: 'O que é o ano-base do PIS/PASEP?',
        a: 'É o ano cujos meses de trabalho contam para o abono. No calendário de 2026, o ano-base é 2024: só contam os meses trabalhados com carteira assinada em 2024. O ano-base do calendário de 2027 será 2025.',
      },
    ],
    sections: [
      {
        heading: '1. O que é o abono salarial PIS/PASEP',
        paragraphs: [
          'O abono salarial é um benefício anual de até 1 salário mínimo, pago a trabalhadores com carteira assinada que cumprem os requisitos da Lei nº 7.998/1990. O PIS é pago aos trabalhadores da iniciativa privada, pela Caixa Econômica Federal; o PASEP é pago aos servidores públicos, pelo Banco do Brasil. As regras de direito e de valor são as mesmas para os dois — o que muda é o banco pagador.',
          'O abono não é um 14º salário nem um benefício mensal: é um pagamento único por ano, proporcional aos meses trabalhados no ano-base. Em 2026, o ano-base é 2024, e o valor máximo é o salário mínimo de 2026, R$ 1.621,00. Quem trabalhou os 12 meses de 2024 recebe o valor integral; quem trabalhou menos meses recebe a fração correspondente (seção 3).',
          'O abono é diferente do seguro-desemprego e do FGTS, e não se confunde com eles: o seguro-desemprego é pago na dispensa sem justa causa, em 3 a 5 parcelas; o FGTS é o depósito mensal da empresa, sacável nas hipóteses da lei; o abono é um pagamento anual por ter trabalhado no ano-base, mesmo que o trabalhador continue empregado. É possível receber o abono e continuar trabalhando normalmente.',
        ],
      },
      {
        heading: '2. Quem tem direito: os 5 requisitos do abono 2026',
        paragraphs: [
          'São 5 requisitos, e basta faltar um para não haver direito ao abono. Primeiro, estar cadastrado no PIS/PASEP há pelo menos 5 anos. Segundo, ter trabalhado com carteira assinada por ao menos 30 dias no ano-base — 2024, para o calendário de 2026. Terceiro, ter recebido remuneração média mensal de até R$ 2.765,93 em 2024. Quarto, ter os dados informados pelo empregador na RAIS ou no eSocial. Quinto, ter vínculo de emprego no ano-base — o que já está implícito nos 30 dias.',
          'O limite de renda de R$ 2.765,93 é a média mensal de 2024, não o salário de um mês isolado. Quem ganhou R$ 3.000,00 em um mês e R$ 2.000,00 nos demais pode estar dentro do limite, porque o que conta é a média dos meses trabalhados no ano-base. O teto foi fixado pela Emenda Constitucional nº 135/2024, que passou a corrigir o limite pelo INPC em vez do salário mínimo: o valor-base de R$ 2.640,00 corrigido pelo INPC resultou nos R$ 2.765,93 de 2026.',
          'O requisito dos dados no RAIS ou no eSocial é o que mais gera abono não recebido: se o empregador não informou os dados, ou informou com erro, o trabalhador não aparece como elegível, mesmo cumprindo todos os outros requisitos. Nesse caso, o acerto é com o empregador, que precisa corrigir a informação. O tempo de cadastro também confunde: são 5 anos desde o primeiro cadastro no PIS/PASEP, não 5 anos no emprego atual.',
        ],
      },
      {
        heading: '3. Quanto você recebe: a tabela proporcional por meses trabalhados em 2024',
        paragraphs: [
          'O valor é proporcional aos meses trabalhados com carteira assinada em 2024, na base de 1/12 do salário mínimo por mês. A tabela oficial de 2026, em reais inteiros, é: 1 mês, R$ 136,00; 2 meses, R$ 271,00; 3 meses, R$ 406,00; 4 meses, R$ 541,00; 5 meses, R$ 675,00; 6 meses, R$ 811,00; 7 meses, R$ 946,00; 8 meses, R$ 1.081,00; 9 meses, R$ 1.216,00; 10 meses, R$ 1.351,00; 11 meses, R$ 1.486,00; 12 meses, R$ 1.621,00.',
          'A tabela é em reais inteiros, sem centavos: 6 meses dão R$ 811,00, e não R$ 810,50, que seria a fração exata de R$ 1.621,00 dividido por 2. É a tabela oficial que vale, e é ela que a calculadora do site aplica. O valor é por mês inteiro trabalhado no ano-base, e a calculadora do site pede o número de meses trabalhados em 2024.',
          'O valor do abono não sofre desconto de INSS nem de IRRF: é pago integralmente. E não interfere nos outros benefícios: receber o abono não reduz o seguro-desemprego, não muda o FGTS e não conta como renda para o limite de outros programas.',
        ],
      },
      {
        heading: '4. Exemplos resolvidos: do direito ao valor',
        paragraphs: [
          'Exemplo 1 — trabalhador cadastrado há 8 anos, 12 meses trabalhados em 2024, média de R$ 2.500,00, dados informados pelo empregador. Cumpre todos os requisitos: recebe R$ 1.621,00, o valor integral.',
          'Exemplo 2 — trabalhadora cadastrada há 6 anos, 6 meses trabalhados em 2024, média de R$ 2.000,00, dados informados. Cumpre os requisitos: recebe R$ 811,00, a metade do valor integral, pelos 6/12 avos.',
          'Exemplo 3 — trabalhador cadastrado há 7 anos, 1 mês trabalhado em 2024, média de R$ 1.800,00, dados informados. Cumpre o mínimo de 30 dias: recebe R$ 136,00, por 1/12 avos.',
          'Exemplo 4 — trabalhadora cadastrada há 10 anos, 12 meses trabalhados em 2024, média de R$ 2.800,00. Não tem direito: a média de R$ 2.800,00 passa do limite de R$ 2.765,93 por R$ 34,07 — e o limite é rígido, sem arredondamento a favor.',
          'Exemplo 5 — trabalhador cadastrado há 4 anos, 12 meses trabalhados em 2024, média de R$ 2.200,00. Não tem direito: faltam 12 meses para completar os 5 anos de cadastro. Ele terá direito no próximo calendário, se mantiver os demais requisitos.',
          'Exemplo 6 — trabalhadora cadastrada há 9 anos, 9 meses trabalhados em 2024, média de R$ 2.400,00, mas o empregador não informou os dados no eSocial. Não aparece como elegível: o direito existe, mas o pagamento depende da correção dos dados pelo empregador.',
        ],
      },
      {
        heading: '5. Calendário 2026: quando o dinheiro cai, por mês de nascimento',
        paragraphs: [
          'O pagamento segue o mês de nascimento do trabalhador. Em 2026: nascidos em janeiro recebem em fevereiro de 2026; nascidos em fevereiro, em março de 2026; nascidos em março e abril, em abril de 2026; nascidos em maio e junho, em maio de 2026; nascidos em julho e agosto, em junho de 2026; nascidos em setembro e outubro, em julho de 2026; nascidos em novembro e dezembro, em agosto de 2026. O prazo final de saque do calendário de 2026 é 28 de dezembro de 2026.',
          'O mês de pagamento é o mês em que o valor é liberado, não o mês em que ele precisa ser sacado: depois de liberado, o valor fica disponível até o prazo final de 28 de dezembro de 2026. Quem não sacar até essa data perde o abono daquele ano — o valor volta ao FAT e não pode ser sacado depois. Por isso, mesmo quem recebe em fevereiro deve conferir o saque: o dinheiro não fica disponível para sempre.',
          'Para o PASEP (servidores públicos), o calendário é o mesmo, e o pagamento é feito pelo Banco do Brasil. A consulta do direito e do valor é feita na Carteira de Trabalho Digital ou no portal gov.br, que mostram se o trabalhador tem abono a receber, o valor e a data.',
        ],
      },
      {
        heading: '6. Como consultar e sacar o abono',
        paragraphs: [
          'A consulta é feita no aplicativo Carteira de Trabalho Digital ou no portal gov.br, com login gov.br: o sistema mostra se há abono a receber, o valor e o mês de pagamento. O PIS é pago pela Caixa, em conta indicada pelo trabalhador ou pelo aplicativo Caixa Tem; o PASEP é pago pelo Banco do Brasil, em conta indicada ou nas agências. Não é preciso ir a uma agência para consultar: a consulta digital mostra tudo.',
          'Para sacar, basta ter o valor liberado no mês do calendário e uma conta indicada para o crédito. Quem não tem conta indicada pode sacar nas agências da Caixa (PIS) ou do Banco do Brasil (PASEP), com documento de identificação. O saque não tem custo e não exige nenhum pagamento: qualquer cobrança para liberar o abono é golpe.',
          'O crédito costuma cair na conta que o trabalhador já usa para outros benefícios: no caso do PIS, o valor pode ser creditado em conta da Caixa ou no Caixa Tem, o aplicativo de pagamentos da Caixa; no caso do PASEP, o crédito vai para a conta indicada no Banco do Brasil. Se o trabalhador não tiver conta em nenhum dos dois bancos, o saque é feito presencialmente, com documento com foto. Em qualquer canal, o valor é o mesmo da tabela proporcional — o banco não cobra nada pelo saque.',
          'Se a consulta mostrar que você não tem direito e você acha que tem, confira os 5 requisitos da seção 2, um por um. O mais comum é o dado do empregador: peça ao RH a confirmação de que os dados de 2024 foram informados na RAIS ou no eSocial, com os meses e a remuneração corretos. Se o dado estiver errado, só o empregador pode corrigir.',
        ],
      },
      {
        heading: '7. PIS/PASEP 2027: projeção com ano-base 2025',
        paragraphs: [
          'Os valores de 2027 ainda são uma projeção. O ano-base do calendário de 2027 é 2025, o limite de renda projetado é de R$ 2.873,87 de média mensal em 2025, e o valor máximo projetado é o salário mínimo projetado de R$ 1.741,00. O calendário projetado segue o mesmo padrão de 2026: nascidos em janeiro recebem em fevereiro de 2027; em fevereiro, em março; em março e abril, em abril; em maio e junho, em maio; em julho e agosto, em junho; em setembro e outubro, em julho; em novembro e dezembro, em agosto.',
          'A projeção usa a regra da EC nº 135/2024 (limite corrigido pelo INPC) e o salário mínimo projetado de 2027 (PLOA). Os valores oficiais de 2027 dependem da Resolução do CODEFAT, publicada após o fechamento do INPC. As calculadoras do site seguem na base oficial de 2026 até a transição. Quem trabalhou em 2025 deve guardar os holerites do ano: são eles que definem a média e os meses do abono de 2027.',
        ],
      },
      {
        heading: '8. O que mudou com a EC nº 135/2024: o teto de renda deixou de seguir o salário mínimo',
        paragraphs: [
          'Até o calendário de 2025, o teto de renda do abono era de 2 salários mínimos. A Emenda Constitucional nº 135/2024 mudou a regra: o teto passou a ser de R$ 2.640,00, corrigido anualmente pela variação do INPC, e não mais pelo salário mínimo. Com o INPC de 2024 (4,77%), o teto de 2026 ficou em R$ 2.640,00 × 1,0477 = R$ 2.765,93. É esse o limite de média mensal de 2024 que vale para o calendário de 2026.',
          'A mudança importa porque o salário mínimo e o INPC nem sempre andam juntos. Quando o mínimo sobe mais que a inflação — como em 2026, quando o piso foi a R$ 1.621,00 — o teto do abono não acompanha: ele segue só o INPC. Na prática, o teto de 2 salários mínimos em 2024 seria de R$ 2.824,00; com a regra nova, ficou em R$ 2.765,93. Quem tinha média entre R$ 2.765,93 e R$ 2.824,00 em 2024 perdeu o direito ao abono de 2026 por causa da mudança.',
          'Para 2027, o teto projetado é de R$ 2.873,87, seguindo a mesma regra de correção pelo INPC — é uma projeção, e o valor oficial depende da Resolução do CODEFAT. A lição é conferir o teto todo ano: ele não é mais 2 salários mínimos, e o valor do ano-base anterior é o que define o direito.',
        ],
      },
      {
        heading: '9. PIS x PASEP: qual é a diferença',
        paragraphs: [
          'PIS (Programa de Integração Social) é para os trabalhadores da iniciativa privada, com carteira assinada em empresa privada. PASEP (Programa de Formação do Patrimônio do Servidor Público) é para os servidores públicos. As regras de direito, o valor e o calendário são os mesmos: o que muda é o banco pagador — Caixa para o PIS, Banco do Brasil para o PASEP — e o cadastro: o PIS é o número da carteira de trabalho, e o PASEP é o número do servidor.',
          'Quem já foi empregado privado e depois virou servidor público (ou o contrário) pode ter saldo nos dois programas, mas o abono anual é um só por ano-base, conforme o vínculo daquele ano. O cadastro de 5 anos conta desde o primeiro cadastro em qualquer um dos dois programas.',
        ],
      },
      {
        heading: '10. Erros comuns no PIS/PASEP',
        paragraphs: [
          'O erro mais comum é achar que o abono é automático para quem tem carteira assinada: não é — são 5 requisitos, e o limite de renda e os 5 anos de cadastro eliminam muita gente. O segundo erro é confundir o ano-base: o abono de 2026 usa os meses de 2024, não os de 2026 — quem começou a trabalhar em 2026 não recebe o abono de 2026. O terceiro é perder o prazo final de 28 de dezembro de 2026: depois dessa data, o abono do ano é perdido.',
          'Outros erros: achar que o valor é sempre 1 salário mínimo (é proporcional aos meses); calcular o valor pela fração exata (R$ 810,50 para 6 meses) em vez da tabela oficial em reais inteiros (R$ 811,00); e não conferir os dados do empregador no eSocial. Para simular o seu caso, use a calculadora de PIS/PASEP do site, que aplica os 5 requisitos, a tabela proporcional oficial e o calendário de 2026.',
        ],
      },
    ],
    sources: [
      { label: 'Lei nº 7.998/1990 (Abono Salarial, art. 9º)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l7998.htm' },
      { label: 'Ministério do Trabalho e Emprego — Abono Salarial', url: 'https://www.gov.br/trabalho-e-emprego/pt-br' },
    ],
  },
  'consignado-clt': {
    slug: 'consignado-clt',
    title: 'Consignado CLT 2026: margem, FGTS e como contratar',
    description:
      'Crédito do Trabalhador 2026: margem de 35% + 5% do salário líquido, FGTS como garantia, juros, portabilidade e exemplos de parcela.',
    h1: 'Consignado CLT 2026: margem, FGTS como garantia e como contratar — guia completo',
    summary:
      'O consignado CLT, chamado oficialmente de Crédito do Trabalhador, é o empréstimo com desconto direto na folha de pagamento, criado pela Medida Provisória nº 1.292/2025 e convertido na Lei nº 15.179/2025. A margem é de 35% do salário líquido para o empréstimo, mais 5% para o cartão consignado, e o trabalhador pode oferecer até 10% do saldo do FGTS e 100% da multa rescisória como garantia — com juros limitados a 1,99% ao mês nessa modalidade. Este guia explica a margem com exemplos, o custo do empréstimo, a garantia do FGTS, a portabilidade e o que acontece na demissão.',
    updatedAt: '08/12/2026',
    updatedIso: '2026-12-08',
    calculatorTo: '/consignado',
    calculatorLabel: 'Abrir Calculadora de Consignado CLT',
    relatedLinks: [
      { to: '/guia/salario-liquido-2026', label: 'Guia: Salário Líquido 2026' },
      { to: '/fgts', label: 'Calculadora de FGTS' },
      { to: '/portabilidade-consignado', label: 'Portabilidade de Consignado' },
    ],
    faqs: [
      {
        q: 'Qual é a margem do consignado CLT?',
        a: 'A margem é de 35% da remuneração disponível (o salário líquido, após INSS e IRRF) para as prestações do empréstimo, mais 5% para o cartão consignado — 40% no total. A calculadora do site usa essa mesma regra: 35% para o empréstimo e 5% para o cartão.',
      },
      {
        q: 'Preciso usar o FGTS como garantia no consignado CLT?',
        a: 'Não, a garantia é facultativa. Quem oferece até 10% do saldo do FGTS e até 100% da multa rescisória como garantia tem os juros limitados a 1,99% ao mês, segundo o MTE. Sem a garantia, a taxa é a do banco, sem esse teto.',
      },
      {
        q: 'O que acontece com o consignado se eu for demitido?',
        a: 'Na demissão, o desconto pode incidir sobre até 35% das verbas rescisórias (40% no total, com os 5% do cartão), e a garantia do FGTS é acionada. Se houver novo emprego, o desconto migra automaticamente para o novo vínculo. Sem novo emprego, a dívida continua e deve ser renegociada ou paga diretamente.',
      },
      {
        q: 'Posso trocar meu consignado para outro banco?',
        a: 'Sim. A portabilidade permite transferir o empréstimo para outra instituição a qualquer tempo, desde que a nova operação tenha juro menor que a original. É o caminho para reduzir a parcela sem contratar um empréstimo novo.',
      },
    ],
    sections: [
      {
        heading: '1. O que é o consignado CLT (Crédito do Trabalhador)',
        paragraphs: [
          'O consignado CLT, chamado oficialmente de Crédito do Trabalhador, é o empréstimo pessoal em que a parcela é descontada direto da folha de pagamento, antes de o salário cair na conta. O programa foi criado pela Medida Provisória nº 1.292, de 12 de março de 2025, convertida na Lei nº 15.179, de 24 de julho de 2025, que alterou a Lei nº 10.820/2003. A contratação passa pela Carteira de Trabalho Digital ou pelos bancos, com as propostas de várias instituições habilitadas.',
          'O desconto em folha é a razão de o consignado ter juros menores que o empréstimo pessoal comum: o banco tem a garantia de receber todo mês, direto da folha, e o risco de inadimplência é menor. A autorização do desconto é irrevogável e irretratável (Lei nº 10.820/2003, art. 1º): depois de contratado, o trabalhador não pode simplesmente pedir para o desconto parar — o que existe é a portabilidade, a quitação antecipada e o direito de desistência de 7 dias (seções 6 e 7).',
          'O consignado CLT não é um benefício nem um direito automático: é um empréstimo, com juros, e precisa ser contratado com uma instituição financeira habilitada. O trabalhador pode pedir o bloqueio de novos descontos a qualquer tempo (Lei nº 10.820/2003, art. 1º, § 3º), mas o bloqueio não cancela os descontos já autorizados.',
        ],
      },
      {
        heading: '2. Quem pode contratar o consignado CLT',
        paragraphs: [
          'Podem contratar os empregados com carteira assinada regidos pela CLT, incluindo os empregados domésticos, os trabalhadores rurais e os diretores não empregados que recebem FGTS (Lei nº 10.820/2003, art. 1º, § 11). Também podem contratar os empregados de MEI, conforme as orientações do Ministério do Trabalho e Emprego. O requisito é ter vínculo formal ativo e margem disponível: sem margem, não há contratação.',
          'A contratação é feita pela Carteira de Trabalho Digital, onde o trabalhador simula o valor, recebe as propostas dos bancos e escolhe a melhor, ou diretamente nos bancos habilitados. Não é preciso ir a uma agência nem pagar nada para simular: a simulação é gratuita, e o trabalhador só contrata se aceitar uma proposta.',
        ],
      },
      {
        heading: '3. A margem consignável: 35% para o empréstimo e 5% para o cartão',
        paragraphs: [
          'A margem consignável é o limite do salário que pode ser comprometido com a parcela. A lei diz que a soma dos descontos não passa de 40% da remuneração disponível — o salário depois dos descontos obrigatórios, como INSS e imposto de renda — sendo 35% destinados ao empréstimo e 5% ao cartão de crédito consignado (Lei nº 10.820/2003, art. 1º, § 1º, e art. 2º, § 2º). O Ministério do Trabalho resume a regra como margem de 35% do salário para as prestações do empréstimo. A calculadora do site usa 35% para o empréstimo e 5% para o cartão, sobre o salário líquido.',
          'A base é o salário líquido, não o bruto: primeiro descontam-se o INSS e o IRRF, e a margem é calculada sobre o que sobra. Com salário bruto de R$ 2.000,00, o líquido é R$ 1.844,31 (INSS de R$ 155,69, sem IRRF), e a margem do empréstimo é R$ 645,51, mais R$ 92,22 de cartão. Com bruto de R$ 3.000,00, o líquido é R$ 2.751,40 (INSS de R$ 248,60), e a margem é R$ 962,99, mais R$ 137,57 de cartão. Com bruto de R$ 5.000,00, o líquido é R$ 4.498,49 (INSS de R$ 501,51), e a margem é R$ 1.574,47, mais R$ 224,92 de cartão.',
          'A margem disponível cai quando já há um consignado ativo: a parcela atual ocupa parte da margem. Com líquido de R$ 2.751,40 e parcela atual de R$ 300,00, a margem total é R$ 962,99 e a disponível é R$ 962,99 − R$ 300,00 = R$ 662,99. É essa margem disponível que define o valor do novo empréstimo. Outros descontos — vale-transporte, plano de saúde, pensão — não entram na margem: a margem é calculada sobre o líquido após INSS e IRRF, antes dos descontos opcionais.',
        ],
      },
      {
        heading: '4. Exemplo resolvido: quanto dá para pegar com a margem de R$ 962,99',
        paragraphs: [
          'Com salário bruto de R$ 3.000,00 e líquido de R$ 2.751,40, a margem do empréstimo é de R$ 962,99 por mês. Em 12 parcelas, o valor liberado depende da taxa de juros: quanto maior a taxa, menor o valor liberado para a mesma parcela. Com a taxa média do consignado privado em agosto de 2026, de 3,79% ao mês segundo o Banco Central, o valor liberado é de R$ 9.148,86: o trabalhador pagaria 12 parcelas de R$ 962,99, totalizando R$ 11.555,88, com R$ 2.407,02 de juros.',
          'Com a garantia do FGTS, os juros são limitados a 1,99% ao mês (seção 5). Na mesma margem de R$ 962,99 em 12 parcelas, o valor liberado sobe para R$ 10.190,21: o total pago continua R$ 11.555,88, mas os juros caem para R$ 1.365,67. A diferença é de R$ 1.041,35 a mais liberados e R$ 1.041,35 a menos de juros — é o efeito da garantia na taxa.',
          'O prazo muda tudo: em 24 parcelas de R$ 962,99, o valor liberado seria maior, mas os juros totais também — e o trabalhador ficaria 2 anos com 35% do líquido comprometido. Antes de contratar, simule o prazo e a taxa na calculadora do site e compare o custo total (a soma das parcelas), não só o valor liberado. O Custo Efetivo Total (CET), que inclui juros e encargos, é o número que vale para comparar propostas de bancos diferentes.',
        ],
      },
      {
        heading: '5. O FGTS como garantia: até 10% do saldo e 100% da multa, com juros limitados a 1,99% ao mês',
        paragraphs: [
          'O trabalhador pode oferecer como garantia, de forma facultativa, até 10% do saldo da conta vinculada do FGTS e até 100% do valor da multa rescisória (Lei nº 10.820/2003, art. 1º, § 5º). A garantia só pode ser acionada na demissão sem justa causa, incluindo a indireta, ou na dispensa por culpa recíproca ou força maior (§ 6º). A funcionalidade entrou em operação em 26 de junho de 2026, e, com a garantia, os juros ficam limitados a 1,99% ao mês, segundo o MTE.',
          'Exemplo: saldo do FGTS de R$ 12.000,00. A garantia pode ser de até R$ 1.200,00 do saldo, mais até R$ 4.800,00 da multa de 40% — R$ 6.000,00 no total. Se o trabalhador for dispensado sem justa causa, o banco recebe esses valores para amortizar a dívida. Se houver saldo devedor após a amortização, a obrigação continua: o trabalhador pode renegociar, pagar diretamente ou ter o desconto retomado em um novo emprego.',
          'A garantia não é dinheiro novo nem seguro: o empréstimo é concedido pelo banco, e comprometer o FGTS não transforma a reserva em renda. A garantia contratada é irrevogável e irretratável dentro das condições contratadas, e o valor destinado à garantia pode ser reservado ou bloqueado na conta do FGTS. Antes de oferecer a garantia, avalie o risco: se você for dispensado, o saldo do FGTS que iria para o seu bolso vai para o banco.',
        ],
      },
      {
        heading: '6. Como contratar: simulação, propostas e o direito de desistir em 7 dias',
        paragraphs: [
          'O caminho mais comum é a Carteira de Trabalho Digital: o trabalhador informa o valor desejado, recebe as propostas das instituições habilitadas com taxa, prazo e parcela, e escolhe a melhor. Também é possível contratar direto no banco, que consulta a margem no sistema. Em qualquer caso, o contrato deve mostrar o valor liberado, a taxa mensal, o CET, o número de parcelas, o valor da parcela e o custo total.',
          'O trabalhador tem 7 dias corridos, a partir do recebimento do dinheiro, para desistir do Crédito do Trabalhador, devolvendo o valor integral. É um direito de arrependimento: se o empréstimo foi contratado por impulso ou com uma taxa pior do que a combinada, há uma semana para voltar atrás sem custo além da devolução. Passados os 7 dias, a saída é a quitação antecipada — com desconto proporcional dos juros — ou a portabilidade.',
          'A Resolução nº 2 do Comitê Gestor das Operações de Crédito Consignado (CGCONSIG), de 23 de abril de 2026, proíbe tarifas de abertura e de cadastro e limita o Custo Efetivo Total a, no máximo, 1 ponto percentual acima da taxa mensal. Se o contrato trouxer tarifa de abertura, cadastro ou qualquer cobrança fora do CET informado, questione o banco: a cobrança é vedada pela resolução.',
        ],
      },
      {
        heading: '7. Portabilidade: trocar de banco para pagar menos juros',
        paragraphs: [
          'A portabilidade permite transferir o empréstimo consignado para outra instituição financeira a qualquer tempo, desde que a nova operação tenha juro menor que a original (Lei nº 10.820/2003, art. 2º-F). O banco novo quita a dívida no banco antigo e assume o contrato, com a taxa menor. A parcela cai, ou o prazo encurta, sem que o trabalhador precise contratar um empréstimo novo.',
          'Quem já tinha empréstimo pessoal antes do Crédito do Trabalhador pode migrar o contrato para o consignado, com desconto em folha e taxa menor. A migração não é automática: é preciso solicitar. Antes de portar, compare o CET das duas operações — taxa menor com prazo maior pode custar mais no total — e confira se não há tarifa embutida na operação nova.',
          'A portabilidade também vale para o cartão consignado: a margem de 5% pode ser portada para outra instituição. O site tem uma calculadora própria de portabilidade de consignado, que compara a parcela atual com a parcela na taxa nova.',
        ],
      },
      {
        heading: '8. O que acontece na demissão e no novo emprego',
        paragraphs: [
          'Na demissão, o desconto do consignado pode incidir sobre as verbas rescisórias devidas pelo empregador, até o limite de 40% no total — 35% para empréstimos e 5% para o cartão (Lei nº 10.820/2003, art. 1º, § 1º). É a mesma lógica da margem mensal, aplicada ao acerto da saída. Se as verbas rescisórias não cobrirem o saldo devedor, a dívida continua.',
          'Se o trabalhador conseguir um novo emprego, o desconto é redirecionado automaticamente para o novo vínculo, sem necessidade de novo consentimento (Lei nº 10.820/2003, art. 1º, § 9º, redação da Lei nº 15.179/2025). A consignação vale para todos os vínculos ativos no momento da contratação e para os vínculos que surgirem depois. Na prática, trocar de emprego não livra o trabalhador da parcela: ela reaparece na folha do novo emprego.',
          'Sem novo emprego, o desconto em folha para — não há folha para descontar — mas a dívida não some: o trabalhador precisa renegociar com o banco ou pagar as parcelas diretamente. É por isso que o consignado deve ser contratado com uma reserva para os meses sem salário: a parcela continua existindo mesmo quando a folha some.',
        ],
      },
      {
        heading: '9. O cartão consignado: a margem de 5%',
        paragraphs: [
          'Além do empréstimo, há o cartão de crédito consignado, com margem própria de 5% da remuneração disponível. Com líquido de R$ 2.751,40, a margem do cartão é de R$ 137,57 por mês; com líquido de R$ 4.498,49, é de R$ 224,92. O desconto mínimo da fatura é feito em folha, e o restante da fatura deve ser pago pelo trabalhador — o que não for pago entra no rotativo do cartão, com juros próprios.',
          'O cartão consignado tem juros menores que o cartão comum, porque o desconto mínimo é garantido em folha. Mas é um cartão de crédito: se o trabalhador pagar só o mínimo descontado em folha, o saldo restante acumula juros. A margem de 5% é separada da de 35%: usar o cartão não reduz a margem do empréstimo, e vice-versa — mas as duas juntas comprometem 40% do líquido.',
        ],
      },
      {
        heading: '10. Vale a pena? Quando o consignado ajuda e quando atrapalha',
        paragraphs: [
          'O consignado ajuda quando substitui uma dívida mais cara: trocar o rotativo do cartão ou o cheque especial, com juros muito maiores, por um consignado com desconto em folha reduz o custo da dívida. Também ajuda para uma necessidade pontual — uma reforma, um tratamento, um investimento — quando o trabalhador tem margem e renda estável para pagar as parcelas até o fim.',
          'O consignado atrapalha quando compromete a margem toda por um prazo longo, sem reserva para imprevistos. Com 35% do líquido comprometido, qualquer queda de renda — horas extras que somem, adicional que acaba, demissão — aperta o orçamento, e a parcela continua. O limite de 35% é um teto legal, não uma recomendação de comprometimento: contratar o máximo da margem porque o banco oferece é o erro mais comum.',
          'Antes de contratar, faça três contas: o custo total (a soma das parcelas) e o CET, comparados entre pelo menos dois bancos; a parcela como fração do líquido depois de todos os descontos, não só do bruto; e o que acontece se a renda cair — quanto tempo você aguenta pagar a parcela sem o salário atual. Se a resposta for menos de 3 meses, o empréstimo é grande demais para o seu momento.',
        ],
      },
      {
        heading: '11. Erros comuns no consignado CLT',
        paragraphs: [
          'O erro mais caro é contratar o máximo da margem sem comparar o CET entre bancos: a diferença de taxa entre instituições pode passar de R$ 1.000,00 no custo total de um empréstimo de 12 parcelas. O segundo erro é não saber que o desconto migra automaticamente para o novo emprego — trocar de emprego não cancela a parcela. O terceiro é achar que a garantia do FGTS é obrigatória: ela é facultativa, e só vale a pena quando a redução dos juros compensa o risco de perder o saldo na demissão.',
          'Outros erros frequentes: não usar os 7 dias de desistência quando a taxa veio diferente da simulada; não conferir se há tarifa de abertura ou cadastro no contrato (vedada pela Resolução CGCONSIG nº 2/2026); e contratar o cartão consignado achando que é empréstimo, pagando só o mínimo e deixando o resto no rotativo. Para simular a sua margem e a parcela, use a calculadora de consignado do site, que aplica a regra de 35% mais 5% sobre o salário líquido de 2026.',
        ],
      },
    ],
    sources: [
      { label: 'Lei nº 10.820/2003 (Empréstimo Consignado)', url: 'https://www.planalto.gov.br/ccivil_03/leis/2003/l10.820.htm' },
      { label: 'Lei nº 15.179/2025 (Crédito do Trabalhador)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15179.htm' },
      { label: 'Ministério do Trabalho e Emprego — Crédito do Trabalhador', url: 'https://www.gov.br/trabalho-e-emprego/pt-br' },
    ],
  },
  // Leva 3 (08/12/2026) — artigos em módulos próprios (src/data/guidesLeva3/*).
  'aviso-previo': AVISO_PREVIO_ARTICLE,
  'plr': PLR_ARTICLE,
  'salario-familia': SALARIO_FAMILIA_ARTICLE,
  'custo-funcionario-clt': CUSTO_FUNCIONARIO_CLT_ARTICLE,
  'aposentadoria-2026': APOSENTADORIA_2026_ARTICLE,
  // Leva 4 (08/12/2026) — artigos em módulos próprios (src/data/guidesLeva4/*).
  'tipos-aposentadoria': TIPOS_APOSENTADORIA_ARTICLE,
  'aposentadoria-invalidez': APOSENTADORIA_INVALIDEZ_ARTICLE,
  'aposentadoria-pcd': APOSENTADORIA_PCD_ARTICLE,
  'loas-bpc': LOAS_BPC_ARTICLE,
};
