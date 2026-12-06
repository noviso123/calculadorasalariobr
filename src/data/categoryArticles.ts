export interface FoundationLevelItem {
  level: 'Básico' | 'Intermediário' | 'Avançado';
  question: string;
  answer: string;
}

export interface CategoryBlogArticle {
  headline: string;
  readTime: string;
  intro: string;
  foundations: {
    whatIsTitle: string;
    whatIsBody: string;
    whoHasRightOrUses: string;
    levels: FoundationLevelItem[];
  };
  sections: { heading: string; body: string }[];
  practicalExample: {
    title: string;
    scenario: string;
    takeaway: string;
  };
  comparisonTable: {
    title: string;
    columns: [string, string, string];
    rows: [string, string, string][];
  };
  glossary: { term: string; meaning: string }[];
  stepByStep: string[];
  officialSources: { name: string; note: string }[];
}

export const CATEGORY_BLOG_ARTICLES: Record<
  'clt' | 'financiamento' | 'investimentos' | 'veiculos' | 'tempo' | 'utilidades' | 'saude' | 'renda_digital' | 'conversores',
  CategoryBlogArticle
> = {
  clt: {
    headline: 'Entendendo Seu Holerite e Direitos Trabalhistas CLT em Detalhes',
    readTime: '5 min de leitura',
    intro:
      'Saber exatamente como cada verba é calculada no regime CLT evita surpresas no dia do pagamento e permite conferir férias, 13º salário, horas extras e rescisões com segurança jurídica.',
    foundations: {
      whatIsTitle: 'O que é CLT (Consolidação das Leis do Trabalho)?',
      whatIsBody:
        'A CLT (Decreto-Lei nº 5.452/1943) é o conjunto de leis que regula o trabalho formal com carteira assinada no Brasil. Ela garante ao trabalhador direitos mínimos obrigatórios como salário mínimo, jornada máxima de 44h semanais, descanso semanal remunerado (DSR), férias anuais de 30 dias com 1/3 a mais, 13º salário, FGTS (8% depositados pela empresa), proteção previdenciária pelo INSS, seguro-desemprego e multa de 40% em demissão sem justa causa.',
      whoHasRightOrUses:
        'Aplica-se a todo trabalhador contratado com vínculo empregatício (subordinação, habitualidade, pessoalidade e salário), seja presencial, híbrido ou em teletrabalho (home office).',
      levels: [
        {
          level: 'Básico',
          question: 'Qual a diferença entre salário bruto e salário líquido na CLT?',
          answer:
            'Salário bruto é o valor combinado no contrato antes de qualquer desconto. Salário líquido é o dinheiro que efetivamente cai na sua conta bancária após o desconto de INSS, Imposto de Renda (IRRF) e eventuais benefícios coparticipados (como vale-transporte de até 6% ou plano de saúde).',
        },
        {
          level: 'Intermediário',
          question: 'O FGTS de 8% e o vale-refeição descontam do salário do trabalhador?',
          answer:
            'O FGTS (8% ao mês) é obrigação 100% paga pela empresa e nunca é descontado do seu salário. Já o vale-alimentação/refeição pode ter desconto simbólico ou limitado a até 20% do valor do benefício concedido dentro das regras do PAT.',
        },
        {
          level: 'Avançado',
          question: 'Como horas extras e adicionais mudam o cálculo de férias, 13º e redutor de IRRF?',
          answer:
            'Adicionais habituais (horas extras 50%/100%, noturno com hora reduzida de 52m30s, insalubridade e periculosidade) integram a remuneração média paga nas férias + 1/3, no 13º salário, no DSR e na multa de 40% do FGTS, além de elevar a base de incidência progressiva de INSS e IRRF com o redutor da Lei nº 15.270.',
        },
      ],
    },
    sections: [
      {
        heading: 'Alíquota Nominal vs. Alíquota Efetiva no INSS e IRRF',
        body: 'No Brasil, o desconto previdenciário e o Imposto de Renda Retido na Fonte são progressivos por faixa. Isso significa que um reajuste que coloca seu salário na faixa seguinte nunca reduz o valor líquido — a alíquota maior incide apenas sobre a parcela excedente, reduzida pela parcela a deduzir oficial ou pelo desconto simplificado mensal.',
      },
      {
        heading: 'Reflexo das Horas Extras e Adicionais nas Verbas Trabalhistas',
        body: 'Horas extras habituais, adicional noturno (com hora reduzida de 52m30s), insalubridade e periculosidade não pagam apenas o mês corrente: eles integram a média do 13º salário, das férias acrescidas de 1/3, do Descanso Semanal Remunerado (DSR) e da base mensal de 8% do FGTS.',
      },
      {
        heading: 'Pacote Anual Real e Comparação CLT vs. PJ',
        body: 'Ao comparar uma vaga CLT com uma proposta PJ, o erro mais comum é olhar apenas o líquido mensal. Na remuneração regular anual entram 12 salários, 13º salário e 1/3 constitucional de férias. Além disso, a empresa deposita 8% mensais no FGTS (fundo vinculado com regras específicas de saque). Já a multa rescisória de 40% e o Seguro-Desemprego não são ganhos anuais garantidos: funcionam como proteções condicionais, devidas apenas em caso de dispensa sem justa causa e cumpridos os requisitos legais.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Como 10% de Horas Extras Impactam o Ano Todo',
      scenario:
        'Um profissional com salário-base de R$ 3.500,00 que realiza R$ 350,00 mensais médios em horas extras + DSR passa a acumular reflexo adicional proporcional no 13º (+R$ 350,00/ano), nas férias com 1/3 (+R$ 466,67/ano) e no FGTS (+R$ 336,00/ano).',
      takeaway:
        'Conferir médias e reflexos garante que nenhum valor devido deixe de entrar na folha, nas férias ou na rescisão.',
    },
    comparisonTable: {
      title: 'Resumo de Encargos e Benefícios CLT vs. PJ',
      columns: ['Item / Verba', 'Regime CLT', 'Regime PJ / MEI'],
      rows: [
        ['13º Salário e Férias + 1/3', 'Obrigatórios por lei', 'Precisa incluir no preço/hora'],
        ['FGTS (8%) e Multa 40%', '8% em conta vinculada; multa de 40% só na dispensa sem justa causa', 'Inexistente'],
        ['INSS / Previdência', '7,5% a 14% progressivo em folha', 'DAS-MEI ou pró-labore 11%'],
        ['IRRF / Imposto', 'Tabela progressiva com redutor', 'DAS fixo (MEI) ou Simples Nacional'],
      ],
    },
    glossary: [
      { term: 'DSR', meaning: 'Descanso Semanal Remunerado: reflexo obrigatório das horas extras nos dias de folga.' },
      { term: 'Base de Cálculo', meaning: 'Valor bruto ajustado por deduções legais sobre o qual incide INSS ou IRRF.' },
      { term: 'Divisor 220h', meaning: 'Total padrão mensal de horas usado para jornada de 44h semanais na CLT.' },
    ],
    stepByStep: [
      'Informe seu salário bruto e adicionais habituais (extras, noturno, insalubridade ou periculosidade).',
      'Adicione dependentes, vale-transporte e pensão alimentícia para apurar a base real de INSS e IRRF.',
      'Compare o desconto legal contra o desconto simplificado mensal para confirmar o menor imposto devido.',
      'Baixe o PDF do resultado para conferir linha a linha com seu contracheque oficial.',
    ],
    officialSources: [
      { name: 'Consolidação das Leis do Trabalho (CLT)', note: 'Decreto-Lei nº 5.452/1943 — férias, 13º, jornada e rescisão.' },
      { name: 'Receita Federal do Brasil', note: 'Tabela progressiva mensal e redutor do IRRF (Lei nº 15.270/2025).' },
      { name: 'Ministério do Trabalho e Previdência / Caixa', note: 'Faixas do INSS, FGTS (8%), Seguro-Desemprego e PIS/PASEP.' },
    ],
  },
  financiamento: {
    headline: 'Como Funcionam Juros, Amortização, Portabilidade e Custo Efetivo Total (CET)',
    readTime: '5 min de leitura',
    intro:
      'Financiamentos imobiliários, empréstimos consignados e créditos de longo prazo exigem atenção não apenas ao valor da parcela mensal, mas principalmente à taxa efetiva, ao sistema de amortização e ao total pago até a quitação.',
    foundations: {
      whatIsTitle: 'O que é Financiamento, Empréstimo Consignado e Portabilidade de Crédito?',
      whatIsBody:
        'No financiamento ou empréstimo, uma instituição financeira antecipa o valor para compra de um imóvel, veículo ou uso pessoal e cobra prestações mensais compostas por amortização (devolução do valor emprestado) + juros + seguros/tarifas. Já a portabilidade é o direito garantido pelo Banco Central de levar essa dívida restante para outro banco que ofereça juros menores sem pagar multa rescisória.',
      whoHasRightOrUses:
        'Qualquer pessoa física ou trabalhador CLT/INSS/Servidor público pode simular financiamentos e solicitar portabilidade de crédito sempre que encontrar taxas de juros mais baixas no mercado.',
      levels: [
        {
          level: 'Básico',
          question: 'Por que o valor total pago no financiamento é tão maior que o valor do bem?',
          answer:
            'Porque os juros compostos incidem mês após mês sobre todo o saldo devedor que ainda não foi quitado. Em prazos de 48 meses (veículos) a 360 meses (imóveis), juros aparentemente baixos ao mês acumulam valores expressivos.',
        },
        {
          level: 'Intermediário',
          question: 'O que muda na prática entre Tabela SAC, Tabela Price e Consignado CLT?',
          answer:
            'Na SAC as parcelas começam maiores e caem todo mês, gerando menor custo total. Na Price e no Consignado a parcela é fixa; porém no Consignado CLT o desconto ocorre direto em folha (margem até 35%), permitindo taxas muito menores que o crédito pessoal comum.',
        },
        {
          level: 'Avançado',
          question: 'Como avaliar se vale a pena amortizar prazo ou fazer portabilidade com IOF?',
          answer:
            'Na portabilidade pura pelo mesmo prazo e saldo, não há cobrança de TAC e o ganho vem direto da queda na taxa efetiva (CET). Na amortização extra (como usando FGTS ou 13º), reduzir o prazo elimina parcelas inteiras do final do contrato onde os juros compostos pesam mais.',
        },
      ],
    },
    sections: [
      {
        heading: 'Sistema SAC vs. Tabela Price na Prática',
        body: 'Na Tabela SAC, a amortização da dívida é constante todos os meses, fazendo o saldo devedor cair mais rápido e gerando parcelas decrescentes ao longo do tempo. Na Tabela Price, todas as parcelas são iguais, facilitando o orçamento inicial, mas o saldo devedor cai mais devagar e o total de juros pagos ao final costuma ser maior.',
      },
      {
        heading: 'Portabilidade de Crédito e Consignado CLT (e-Consignado)',
        body: 'Pela Resolução CMN/BACEN nº 4.292/2013, o cliente pode transferir seu empréstimo consignado para outro banco que cobre juros menores sem pagar multa nem taxa de abertura (TAC). No consignado CLT, a margem legal para empréstimo é de 35% da remuneração líquida disponível, podendo usar saldo do FGTS como garantia para reduzir ainda mais a taxa.',
      },
      {
        heading: 'O Poder da Amortização Antecipada com Prazo Reduzido',
        body: 'Sempre que você antecipa parcelas usando FGTS, 13º salário ou reserva extra, o valor abatido incide direto no principal da dívida, eliminando integralmente os juros compostos que incidiriam sobre aquelas prestações nos meses restantes.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Reduzindo Juros na Portabilidade ou Amortização',
      scenario:
        'Em um saldo devedor de R$ 18.000,00 em 42 meses, reduzir a taxa de 2,65% a.m. para 1,79% a.m. mantendo o prazo diminui a parcela de ~R$ 715 para ~R$ 612, gerando uma economia superior a R$ 4.300,00 sem desembolsar nada na troca.',
      takeaway:
        'Compare sempre mantendo o mesmo prazo restante para ter certeza de que a nova proposta gera economia total real.',
    },
    comparisonTable: {
      title: 'Comparativo Técnico: Tabela SAC vs. Tabela Price',
      columns: ['Característica', 'Sistema SAC', 'Tabela Price'],
      rows: [
        ['Valor das Parcelas', 'Começam maiores e diminuem', 'Fixas do início ao fim'],
        ['Amortização do Saldo', 'Constante todo mês', 'Crescente (menor no início)'],
        ['Total de Juros Pagos', 'Menor ao final do contrato', 'Maior ao final do contrato'],
        ['Indicação Principal', 'Imóveis e longos prazos', 'Parcela fixa previsível'],
      ],
    },
    glossary: [
      { term: 'CET', meaning: 'Custo Efetivo Total: reúne juros, seguros, IOF e tarifas em uma única taxa anual.' },
      { term: 'DED', meaning: 'Demonstrativo de Evolução da Dívida: documento oficial para solicitar portabilidade.' },
      { term: 'Amortização', meaning: 'Parte da parcela que efetivamente reduz o saldo devedor principal.' },
    ],
    stepByStep: [
      'Reúna o saldo devedor atualizado, a taxa mensal efetiva (ou CET) e o número exato de parcelas restantes.',
      'Simule mantendo exatamente o mesmo prazo na nova proposta para enxergar a economia real sem alongar a dívida.',
      'Verifique se a parcela cabe confortavelmente dentro de 30% a 35% da sua renda líquida mensal.',
      'Exija o Demonstrativo de Evolução da Dívida (DED) ao banco atual ou simule amortizações extras periódicas.',
    ],
    officialSources: [
      { name: 'Banco Central do Brasil (BACEN)', note: 'Resolução CMN nº 4.292/2013 sobre portabilidade de crédito e transparência do CET.' },
      { name: 'Lei nº 14.431/2022 e e-Consignado', note: 'Regras de margem consignável de 35% + 5% para CLT, INSS e servidores.' },
      { name: 'Caixa / Sistema Financeiro da Habitação (SFH)', note: 'Diretrizes de amortização SAC/Price, uso de FGTS e faixas habitacionais.' },
    ],
  },
  investimentos: {
    headline: 'Guia Completo de Juros Compostos, Renda Fixa e Planejamento Patrimonial',
    readTime: '5 min de leitura',
    intro:
      'Construir patrimônio exige entender o efeito exponencial do tempo sobre os juros compostos, comparar ativos pela rentabilidade líquida (descontando IR e inflação) e manter proteção contra imprevistos.',
    foundations: {
      whatIsTitle: 'O que são Juros Compostos, CDI, Renda Fixa e Reserva de Emergência?',
      whatIsBody:
        'Investir em Renda Fixa significa emprestar dinheiro para o Governo (Tesouro Direto) ou bancos (CDB, LCI, LCA, Poupança) em troca de juros. Nos juros compostos, os rendimentos gerados em cada mês permanecem aplicados e passam a render novos juros no mês seguinte — criando uma curva exponencial que multiplica o patrimônio no longo prazo.',
      whoHasRightOrUses:
        'Indicado para qualquer pessoa que queira sair das dívidas, montar sua reserva de emergência segura, proteger seu poder de compra contra a inflação (IPCA) ou comparar opções de investimento.',
      levels: [
        {
          level: 'Básico',
          question: 'Por onde começar antes de investir em qualquer aplicação mais complexa?',
          answer:
            'Pelo orçamento 50-30-20 e pela Reserva de Emergência: guarde o equivalente a 3 a 12 meses dos seus gastos essenciais mensais em uma aplicação de liquidez diária e baixo risco (como Tesouro Selic ou CDB 100% do CDI).',
        },
        {
          level: 'Intermediário',
          question: 'Por que a Poupança quase sempre perde para CDB 100% CDI e LCI/LCA?',
          answer:
            'Quando a Selic passa de 8,5% ao ano, a poupança fica travada em 0,5% ao mês + TR (cerca de 6,17% a.a.) e só paga no aniversário mensal. Já CDBs e LCIs acompanham o CDI próximo da Selic e rendem bem mais mesmo após o IR.',
        },
        {
          level: 'Avançado',
          question: 'Como calcular ganho real acima da inflação (Equação de Fisher) e IR regressivo?',
          answer:
            'Desconte primeiro o IR conforme o prazo (22,5% a 15% no CDB; 0% na LCI/LCA) para achar o rendimento líquido nominal e depois divida por (1 + IPCA) para obter o ganho real de poder de compra.',
        },
      ],
    },
    sections: [
      {
        heading: 'Regra de Ouro: Rentabilidade Bruta vs. Líquida (IR Regressivo)',
        body: 'Títulos tributados como CDB e Tesouro Direto seguem a tabela regressiva do Imposto de Renda: 22,5% até 180 dias, 20% de 181 a 360 dias, 17,5% de 361 a 720 dias e 15% acima de 720 dias. Já LCI, LCA e Poupança são isentas de IR para pessoa física, o que muda o vencedor dependendo do prazo.',
      },
      {
        heading: 'Inflação (IPCA) e Poder de Compra ao Longo dos Anos',
        body: 'Ganhar 10% no ano quando a inflação foi de 4,5% significa um ganho real aproximado de 5,26%, e não de 10%. Sempre acompanhe a correção pelo IPCA para saber se seu dinheiro está realmente aumentando de poder de compra ou apenas acompanhando os preços.',
      },
      {
        heading: 'Orçamento 50-30-20 e Reserva de Emergência Antes de Arriscar',
        body: 'Antes de buscar ativos voláteis, separe 50% do líquido para custos essenciais, 30% para estilo de vida e 20% para investir. Os primeiros aportes devem formar de 6 a 12 meses de despesas essenciais em aplicações com liquidez diária e garantia FGC ou Tesouro Selic.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Consistência Mensal com Juros Compostos',
      scenario:
        'Aportando R$ 500,00 por mês a uma taxa líquida equivalente de 0,85% ao mês, em 10 anos você terá investido R$ 60.000,00 do próprio bolso e acumulado mais de R$ 103.500,00 — sendo mais de R$ 43.500,00 apenas em rendimentos.',
      takeaway:
        'Tempo e regularidade de aportes pesam mais no resultado final do que tentar acertar grandes saltos de curto prazo.',
    },
    comparisonTable: {
      title: 'Tabela Regressiva de IR e Isenção na Renda Fixa',
      columns: ['Prazo da Aplicação', 'CDB / Tesouro Direto', 'LCI / LCA / Poupança'],
      rows: [
        ['Até 180 dias', '22,5% de IR sobre lucro', 'Isento de IR (respeitar carência)'],
        ['181 a 360 dias', '20,0% de IR sobre lucro', 'Isento de IR'],
        ['361 a 720 dias', '17,5% de IR sobre lucro', 'Isento de IR'],
        ['Acima de 720 dias', '15,0% de IR sobre lucro', 'Isento de IR'],
      ],
    },
    glossary: [
      { term: 'CDI', meaning: 'Taxa de referência interbancária que anda muito próxima à taxa básica Selic.' },
      { term: 'Ganho Real', meaning: 'Rentabilidade líquida obtida acima da inflação (IPCA) no mesmo período.' },
      { term: 'Liquidez Diária', meaning: 'Capacidade de resgatar o investimento no mesmo dia útil ou em D+1 sem perda.' },
    ],
    stepByStep: [
      'Defina primeiro seu objetivo e prazo (curto prazo para reserva vs. longo prazo para patrimônio).',
      'Converta sempre as taxas para a mesma base mensal ou anual equivalente e desconte o IR regressivo.',
      'Compare o rendimento líquido final contra a inflação (IPCA) para garantir ganho real positivo.',
      'Automatize aportes mensais alinhados à regra 50-30-20 para aproveitar os juros compostos.',
    ],
    officialSources: [
      { name: 'Banco Central do Brasil (Selic / Poupança)', note: 'Regra de rendimento da poupança (0,5% + TR ou 70% da Selic) e taxa básica.' },
      { name: 'Receita Federal — Tributação Renda Fixa', note: 'Alíquotas regressivas de Imposto de Renda e isenção para LCI/LCA.' },
      { name: 'IBGE (Índice IPCA)', note: 'Indicador oficial de inflação ao consumidor para cálculo de correção monetária.' },
    ],
  },
  veiculos: {
    headline: 'Custos Reais de Ter, Financiar ou Trabalhar com Carro no Brasil',
    readTime: '5 min de leitura',
    intro:
      'Seja para comprar seu próximo carro ou rodar como motorista de aplicativo (Uber, 99 e iFood), calcular apenas a parcela ou o faturamento bruto mascara despesas invisíveis que definem se a operação dá lucro ou prejuízo.',
    foundations: {
      whatIsTitle: 'O que Entra na Conta Real de um Veículo (Compra, IPVA e Aplicativos)?',
      whatIsBody:
        'Ter ou trabalhar com um automóvel envolve dois grupos de custo: os fixos (financiamento/depreciação, IPVA anual, licenciamento e seguro — ou o aluguel semanal no caso de carro alugado) e os variáveis por km rodado (combustível etanol vs. gasolina, troca de óleo, pneus e revisões). Ignorar qualquer um deles distorce completamente a decisão financeira.',
      whoHasRightOrUses:
        'Essencial para compradores de veículos novos ou seminovos, motoristas de Uber/99/entregadores iFood (com carro próprio ou alugado) e proprietários que planejam o IPVA anual.',
      levels: [
        {
          level: 'Básico',
          question: 'Como saber rápido se abasteço com Álcool ou Gasolina no posto?',
          answer:
            'Divida o preço do etanol pelo da gasolina: se der até 0,70 (70%), o etanol costuma ser mais econômico; acima de 0,70, a gasolina normalmente rende mais dinheiro por quilômetro.',
        },
        {
          level: 'Intermediário',
          question: 'Como motoristas de app devem calcular se o carro alugado vale a pena?',
          answer:
            'Divida o valor do aluguel semanal pelos dias que você realmente trabalha na semana e some o gasto diário de combustível e alimentação. Só depois de faturar acima dessa soma diária ("ponto de equilíbrio") começa seu lucro líquido real.',
        },
        {
          level: 'Avançado',
          question: 'Como avaliar o Custo Efetivo Total (CET) e amortização ao financiar um carro?',
          answer:
            'Compare a taxa efetiva mensal somando IOF + Tarifa de Cadastro + Gravame, simule entradas entre 30% e 50% para reduzir os juros compostos e lembre que o Art. 52 §2º do CDC garante abatimento proporcional de juros na quitação antecipada.',
        },
      ],
    },
    sections: [
      {
        heading: 'Financiamento Automotivo: Entrada, Prazo e CET',
        body: 'Veículos sofrem depreciação natural todos os anos. Financiar 100% do carro em 60 meses faz você pagar juros elevados sobre um bem que perde valor de mercado. Dar uma entrada maior (30% a 50%) e escolher prazos menores reduz drasticamente o Custo Efetivo Total.',
      },
      {
        heading: 'Motorista de App: Carro Alugado vs. Carro Próprio',
        body: 'No carro alugado, o motorista evita IPVA, seguro e oficina, mas começa todo dia com um custo fixo alto (aluguel semanal dividido pelos dias trabalhados) e precisa bater o ponto de equilíbrio antes de lucrar. No carro próprio, o fixo diário cai, porém é obrigatório reservar entre R$ 0,20 e R$ 0,35 por km para pneus, revisões e depreciação.',
      },
      {
        heading: 'Combustível e Impostos Anuais (Regra dos 70% e IPVA)',
        body: 'No etanol vs. gasolina, o limite tradicional de 70% serve como referência rápida, mas medir o consumo real em km/L na sua rota urbana revela exatamente qual combustível entrega o menor custo por quilômetro rodado.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Ponto de Equilíbrio Diário no Aplicativo',
      scenario:
        'Com aluguel semanal de R$ 750,00 rodando 6 dias/semana (R$ 125/dia) e R$ 120/dia de combustível + R$ 25 de extras, os primeiros R$ 270,00 faturados no dia apenas pagam os custos. Faturando R$ 420,00, o lucro líquido real no bolso é de R$ 150,00/dia.',
      takeaway:
        'Acompanhe sempre o lucro líquido por km e por hora trabalhada, nunca apenas o valor bruto exibido no aplicativo.',
    },
    comparisonTable: {
      title: 'Comparativo: Carro Próprio vs. Carro Alugado',
      columns: ['Critério', 'Carro Próprio', 'Carro Alugado (Locadora)'],
      rows: [
        ['IPVA e Seguro App', 'Por conta do proprietário', 'Inclusos na mensalidade/semana'],
        ['Manutenção / Pneus', 'Reserva média R$ 0,25/km', 'Coberta pela locadora'],
        ['Capital Imobilizado', 'Alto (compra/entrada)', 'Baixo (apenas caução inicial)'],
        ['Custo Fixo Diário', 'Menor (se quitado)', 'Alto (aluguel semanal fixo)'],
      ],
    },
    glossary: [
      { term: 'Ponto de Equilíbrio', meaning: 'Faturamento mínimo diário necessário apenas para empatar custos fixos e combustível.' },
      { term: 'Depreciação', meaning: 'Perda anual de valor de mercado do veículo na Tabela FIPE pelo uso e idade.' },
      { term: 'Cota Única IPVA', meaning: 'Pagamento integral antecipado do IPVA que costuma oferecer 3% a 10% de desconto.' },
    ],
    stepByStep: [
      'Informe o valor real na Tabela FIPE, entrada disponível, alíquota estadual de IPVA ou aluguel semanal.',
      'Inclua consumo médio (km/L), preço atualizado do combustível e manutenção/seguro por mês ou km.',
      'Avalie o custo total do contrato no financiamento ou o ponto de equilíbrio diário nos aplicativos.',
      'Exporte o resumo em PDF ou envie no WhatsApp para comparar locadoras, bancos e modelos antes de fechar.',
    ],
    officialSources: [
      { name: 'Tabela FIPE (Fundação Instituto de Pesquisas Econômicas)', note: 'Referência nacional para valor venal de veículos usados e cálculo de IPVA.' },
      { name: 'Secretarias Estaduais de Fazenda (SEFAZ)', note: 'Alíquotas de IPVA por estado e descontos para cota única antecipada.' },
      { name: 'Código de Defesa do Consumidor (Art. 52 §2º)', note: 'Direito à redução proporcional de juros na antecipação ou quitação de parcelas.' },
    ],
  },
  tempo: {
    headline: 'Planejamento de Datas, Feriados Nacionais, Dias Úteis e Controle de Jornada',
    readTime: '4 min de leitura',
    intro:
      'Controlar com precisão dias úteis, feriados nacionais vs. pontos facultativos e banco de horas evita erros em prazos contratuais, agendamentos de pagamento e fechamento da folha mensal.',
    foundations: {
      whatIsTitle: 'Como Funcionam Feriados (Nacionais, Estaduais, Municipais) e Dias Úteis no Brasil?',
      whatIsBody:
        'O calendário oficial brasileiro divide as datas em três níveis obrigatórios por lei (Feriados Nacionais definidos pela União, Datas Magnas Estaduais de cada uma das 27 UFs e até 4 feriados religiosos municipais) além dos Pontos Facultativos (como Carnaval e Corpus Christi em nível federal). Entender essa hierarquia evita faltas injustificadas, erros de prazo bancário e cálculos errados de hora extra 100%.',
      whoHasRightOrUses:
        'Indispensável para trabalhadores CLT, departamentos de RH, contadores, advogados (prazos processuais), autônomos e quem planeja viagens, pagamentos e escalas.',
      levels: [
        {
          level: 'Básico',
          question: 'Todo feriado no calendário obriga a empresa privada a dispensar o funcionário?',
          answer:
            'Somente Feriados Nacionais, Estaduais e Municipais instituídos por lei garantem folga obrigatória (ou pagamento em dobro se trabalhado). Já Pontos Facultativos dependem de decreto local ou decisão/acordo da empresa.',
        },
        {
          level: 'Intermediário',
          question: 'Por que o sábado conta para o pagamento do 5º dia útil se eu só trabalho até sexta?',
          answer:
            'Porque a Instrução Normativa MTE nº 2 considera o sábado dia útil na contagem trabalhista salarial (exceto se cair em feriado). Já boletos e bancos seguem apenas segunda a sexta-feira.',
        },
        {
          level: 'Avançado',
          question: 'Como converter horas do ponto para calcular horas extras e sincronizar feriados em .ics?',
          answer:
            'Sempre divida os minutos por 60 (ex.: 8h45 = 8,75h decimais, nunca 8,45h) antes de multiplicar pelo valor da hora. E use o botão .ics em Feriados para importar todas as datas do seu estado e município direto para o Google Agenda ou Outlook.',
        },
      ],
    },
    sections: [
      {
        heading: 'Feriado Nacional Obrigatório vs. Ponto Facultativo',
        body: 'Feriados instituídos por Lei Federal (como 1º de Janeiro, Sexta-Feira Santa, Tiradentes, 1º de Maio, 7 de Setembro, 12 de Outubro, Finados, Proclamação da República, Consciência Negra em 20/11 e Natal) garantem descanso remunerado ou pagamento em dobro (100%) na CLT. Já Carnaval e Corpus Christi são pontos facultativos na esfera federal.',
      },
      {
        heading: 'Dias Úteis para Salários, Boletos e Vale-Refeição',
        body: 'Na legislação trabalhista brasileira (IN MTE nº 2), o pagamento salarial até o 5º dia útil inclui o sábado como dia útil (salvo se for feriado). Para vale-refeição e prazos bancários, consideram-se os dias efetivamente trabalhados ou úteis bancários de segunda a sexta.',
      },
      {
        heading: 'Horas Trabalhadas e Conversão Decimal na Folha',
        body: 'Um erro clássico no controle de ponto é somar horas como decimais comuns. Trabalhar 8 horas e 30 minutos corresponde a 8,50 horas decimais (e não 8,30) na hora de multiplicar pelo valor da sua hora contratual.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Hora Trabalhada em Feriado Nacional',
      scenario:
        'Um funcionário que ganha R$ 2.640,00/mês (R$ 12,00/hora na jornada de 220h) e trabalha 8 horas em um Feriado Nacional sem folga compensatória recebe R$ 24,00 por hora trabalhada (R$ 192,00 adicionais pelo dia em dobro).',
      takeaway:
        'Sincronize os feriados no seu calendário (.ics) para planejar folgas, viagens e escalas sem surpresas.',
    },
    comparisonTable: {
      title: 'Regras de Feriados e Contagem de Dias na Prática',
      columns: ['Tipo de Data', 'Trabalho Obrigatório CLT?', 'Remuneração se Trabalhar'],
      rows: [
        ['Feriado Nacional (Lei Federal)', 'Não (folga remunerada)', 'Hora em dobro (+100%) ou folga'],
        ['Ponto Facultativo (ex.: Carnaval)', 'Sim, salvo acordo/decreto', 'Hora normal (salvo CCT/estado)'],
        ['Domingo Trabalhado sem Folga', 'Exige autorização/escala', 'Pagamento em dobro (+100%)'],
        ['Sábado (para 5º dia útil)', 'Conta como dia útil CLT', 'Exceto se cair em feriado'],
      ],
    },
    glossary: [
      { term: 'Arquivo .ICS', meaning: 'Formato universal iCalendar compatível com Google Agenda, Outlook e Apple Calendar.' },
      { term: 'Hora Sexagesimal', meaning: 'Sistema de 60 minutos (ex.: 01h30) diferente da hora decimal (1,50h).' },
      { term: 'Ano Bissexto', meaning: 'Ano com 366 dias (29 de fevereiro), considerado em idades e prazos exatos.' },
    ],
    stepByStep: [
      'Selecione as datas exatas de início e fim ou filtre por Estado (27 UFs), Município e categoria de feriado.',
      'Verifique a contagem separada de dias corridos, dias úteis e horários com desconto de intervalo.',
      'Exporte o calendário em formato .ics para sua agenda ou gere o relatório em PDF para impressão.',
      'Cruze feriados trabalhados com a calculadora de Hora Extra 100% quando não houver folga compensatória.',
    ],
    officialSources: [
      { name: 'Leis Federais nº 662/1949, 9.093/1995 e 14.759/2023', note: 'Instituem os feriados nacionais obrigatórios em todo o território brasileiro.' },
      { name: 'Instrução Normativa MTE nº 2 e CLT (Art. 58 / Art. 70)', note: 'Critérios de contagem de dias úteis, tolerância de ponto e repouso em feriados.' },
      { name: 'Súmula 146 do Tribunal Superior do Trabalho (TST)', note: 'Confirma o pagamento em dobro para domingos e feriados trabalhados sem folga.' },
    ],
  },
  utilidades: {
    headline: 'Eficiência no Dia a Dia: Energia Elétrica, Saúde, Descontos e Precificação',
    readTime: '4 min de leitura',
    intro:
      'Pequenos cálculos cotidianos — como descobrir quantos kWh um aparelho consome com bandeira tarifária, dimensionar BTUs de ar-condicionado ou formar preço de venda sem prejuízo — trazem economia direta imediata.',
    foundations: {
      whatIsTitle: 'Como Dominar os Cálculos Práticos de Casa, Comércio e Saúde no Dia a Dia?',
      whatIsBody:
        'Decisões cotidianas — quanto um aparelho elétrico custa em reais na fatura de luz sob bandeira tarifária ANEEL, quantos BTUs escolher para climatizar um ambiente, qual o preço certo de venda para não ter prejuízo em marketplaces ou como interpretar o IMC — usam matemática aplicada simples, mas cheia de armadilhas quando feita "de cabeça".',
      whoHasRightOrUses:
        'Útil para consumidores que querem reduzir a conta de energia e negociar descontos, lojistas/MEIs que precisam formar preço com margem real e qualquer pessoa acompanhando metas de saúde.',
      levels: [
        {
          level: 'Básico',
          question: 'Como descobrir o gasto mensal de um eletrodoméstico na conta de luz?',
          answer:
            'Multiplique a potência em Watts pelas horas de uso por dia e pelos dias do mês, divida por 1.000 para achar os kWh e multiplique pelo valor do kWh da sua distribuidora (somado à bandeira tarifária).',
        },
        {
          level: 'Intermediário',
          question: 'Qual a diferença entre somar 30% no custo e ter 30% de margem de lucro na venda?',
          answer:
            'Somar 30% sobre um custo de R$ 100 dá preço de R$ 130 (markup). Mas se você vende por R$ 130 com R$ 30 de lucro, sua margem sobre a venda é R$ 30 ÷ R$ 130 = 23%, e ainda cai se houver comissão de marketplace ou taxa de cartão.',
        },
        {
          level: 'Avançado',
          question: 'Como dimensionar BTUs com carga térmica solar e aplicar descontos sucessivos reais?',
          answer:
            'Em locais com sol da tarde use 800 BTUs/m² mais 600 BTUs por pessoa extra e eletrônico, preferindo tecnologia Inverter. Em descontos sucessivos (D1 e D2), calcule o fator combinado 1 - (1 - D1) × (1 - D2) em vez de somar os percentuais.',
        },
      ],
    },
    sections: [
      {
        heading: 'Conta de Luz: Como kWh e Bandeiras ANEEL Pesam na Fatura',
        body: 'Todo aparelho elétrico consome energia proporcional à sua potência em Watts e ao tempo ligado: (Watts × Horas/dia × Dias) ÷ 1.000 = kWh. Em meses de bandeira Amarela ou Vermelha, cada kWh recebe um acréscimo extra definido pela ANEEL, somado à contribuição de iluminação pública municipal.',
      },
      {
        heading: 'Precificação Comercial: Markup vs. Margem de Lucro Real',
        body: 'Em vendas online, marketplaces e maquininhas de cartão cobram taxas percentuais sobre o preço final pago pelo cliente, não sobre o seu custo de compra. Usar markup simples sem embutir taxas e impostos no divisor pode zerar ou negativar seu lucro real.',
      },
      {
        heading: 'Compras Inteligentes: Descontos Sucessivos, Porcentagem e Saúde',
        body: 'Na hora de negociar preços, descontos aplicados em sequência incidem sobre o novo saldo (10% + 10% resulta em 19% no total). Já indicadores como o IMC servem como triagem inicial de peso saudável segundo a Organização Mundial da Saúde.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Impacto de 1 Hora a Mais no Chuveiro Elétrico',
      scenario:
        'Um chuveiro de 5.500 W ligado 1h por dia durante 30 dias consome 165 kWh/mês. Com tarifa de R$ 0,85/kWh na bandeira verde, são R$ 140,25/mês — subindo para R$ 153,25/mês sob Bandeira Vermelha Patamar 2 (+R$ 0,07877/kWh).',
      takeaway:
        'Simular cenários reais antes de comprar aparelhos ou definir preços evita desperdícios mensais invisíveis.',
    },
    comparisonTable: {
      title: 'Referência Rápida: Bandeiras Tarifárias ANEEL',
      columns: ['Bandeira ANEEL', 'Adicional por kWh', 'Impacto em 200 kWh/mês'],
      rows: [
        ['Verde (Favorável)', 'R$ 0,00', 'Sem cobrança adicional'],
        ['Amarela (Atenção)', '+R$ 0,01885 / kWh', '+R$ 3,77 na conta'],
        ['Vermelha Patamar 1', '+R$ 0,04463 / kWh', '+R$ 8,93 na conta'],
        ['Vermelha Patamar 2', '+R$ 0,07877 / kWh', '+R$ 15,75 na conta'],
      ],
    },
    glossary: [
      { term: 'kWh', meaning: 'Quilowatt-hora: unidade padrão cobrada na conta de energia elétrica (1.000 W por 1h).' },
      { term: 'BTU', meaning: 'Unidade térmica que mede a capacidade de refrigeração do ar-condicionado.' },
      { term: 'Markup vs. Margem', meaning: 'Markup multiplica o custo; Margem mede o lucro percentual sobre o preço final.' },
    ],
    stepByStep: [
      'Confira os dados reais na etiqueta do equipamento, fatura de energia ou tabela de taxas da plataforma.',
      'Ative o modo avançado quando disponível para incluir bandeira tarifária, taxas fixas ou impostos.',
      'Compare diferentes cenários (ex.: potência Inverter, desconto à vista vs. parcelado, margem líquida).',
      'Salve a simulação em PDF ou compartilhe no WhatsApp para decidir com base em números exatos.',
    ],
    officialSources: [
      { name: 'ANEEL (Agência Nacional de Energia Elétrica)', note: 'Valores vigentes dos adicionais das Bandeiras Tarifárias e faturamento em kWh.' },
      { name: 'INMETRO / Programa Procel', note: 'Etiquetagem de eficiência energética e dimensionamento térmico em BTUs.' },
      { name: 'Receita Federal / Legislação Comercial', note: 'Tributação sobre vendas, margem real e formação de preço em marketplaces.' },
    ],
  },
  saude: {
    headline: 'Saúde, IMC por Idade, Metabolismo Basal (TMB) e Gasto Calórico Diário',
    readTime: '4 min de leitura',
    intro:
      'Entender como o Índice de Massa Corporal (IMC), os critérios diferenciados para idosos (60+ anos) e a Taxa Metabólica Basal funcionam ajuda a acompanhar metas de saúde com base científica.',
    foundations: {
      whatIsTitle: 'O que é o IMC (OMS vs. Lipschitz 60+) e a Taxa Metabólica Basal (TMB)?',
      whatIsBody:
        'O IMC (Peso ÷ Altura²) é a triagem nutricional adotada pela Organização Mundial da Saúde (OMS) para adultos de 18 a 59 anos. Para idosos (60+ anos), o critério de Lipschitz/OPAS ajusta a faixa adequada para 22 a 27 kg/m². Já a TMB (Mifflin-St Jeor) estima quantas calorias seu corpo gasta em repouso absoluto por dia.',
      whoHasRightOrUses:
        'Adultos, idosos (60+) e praticantes de atividade física acompanhando faixa de peso saudável, déficit ou superávit calórico (TDEE).',
      levels: [
        {
          level: 'Básico',
          question: 'Qual a faixa de IMC saudável para adultos e para idosos (60+)?',
          answer:
            'Para adultos (18–59 anos), a OMS considera adequado o IMC entre 18,5 e 24,9 kg/m². Para idosos (60+ anos), a classificação de Lipschitz/OPAS considera eutrófico/adequado o IMC entre 22,0 e 27,0 kg/m².',
        },
        {
          level: 'Intermediário',
          question: 'Como calcular o gasto calórico diário total (TDEE)?',
          answer:
            'Multiplica-se a Taxa Metabólica Basal (equação de Mifflin-St Jeor: 10×peso + 6,25×altura_cm − 5×idade +5 para homens ou −161 para mulheres) pelo fator de atividade física (1,2 sedentário a 1,725 intenso).',
        },
        {
          level: 'Avançado',
          question: 'Por que atletas e pessoas com alta massa muscular têm IMC elevado?',
          answer:
            'O IMC não diferencia músculo de gordura nem avalia gordura visceral. Pessoas muito musculosas podem marcar sobrepeso no IMC mesmo com baixo percentual de gordura, exigindo bioimpedância ou dobras cutâneas.',
        },
      ],
    },
    sections: [
      {
        heading: 'Critério OMS (Adultos) vs. Critério Lipschitz/OPAS (Idosos 60+)',
        body: 'Com o envelhecimento, há redução natural de massa muscular e maior importância da reserva energética protetora. Por isso, a Organização Pan-Americana da Saúde (OPAS) adota os pontos de corte de Lipschitz a partir dos 60 anos: abaixo de 22 indica baixo peso, entre 22 e 27 é adequado, e acima de 27 indica sobrepeso.',
      },
      {
        heading: 'Crianças e Adolescentes (< 18 anos)',
        body: 'Antes dos 18 anos, o crescimento em estatura e composição corporal varia por mês de vida e sexo. Nessa faixa, pediatras e nutricionistas utilizam curvas de percentil/escore-Z da OMS em vez das faixas fixas de adultos.',
      },
      {
        heading: 'TMB e Gasto Energético Diário (Mifflin-St Jeor)',
        body: 'Para emagrecer com saúde sem perda excessiva de massa magra, recomenda-se déficit moderado de 300 a 500 kcal/dia abaixo do TDEE, priorizando proteínas adequadas e acompanhamento profissional.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Adulto 30 anos vs. Idoso 65 anos com IMC 25,5',
      scenario:
        'Uma pessoa com 1,70 m e 73,7 kg tem IMC = 25,5 kg/m². Aos 30 anos (critério OMS adulto), entra na faixa de Sobrepeso (25,0 a 29,9). Aos 65 anos (critério Lipschitz/OPAS), o mesmo IMC de 25,5 está dentro da faixa adequada/eutrófica (22 a 27).',
      takeaway:
        'A idade altera os parâmetros saudáveis: sempre selecione sua idade exata e combine o IMC com circunferência abdominal e avaliação médica.',
    },
    comparisonTable: {
      title: 'Classificação IMC: Adultos (OMS) vs. Idosos 60+ (Lipschitz)',
      columns: ['Classificação', 'Adultos (18–59 anos OMS)', 'Idosos (60+ anos Lipschitz)'],
      rows: [
        ['Baixo peso', 'Abaixo de 18,5', 'Abaixo de 22,0'],
        ['Peso adequado / Eutrófico', '18,5 a 24,9', '22,0 a 27,0'],
        ['Sobrepeso', '25,0 a 29,9', 'Acima de 27,0'],
        ['Obesidade (Graus I, II, III)', '30,0 ou mais', 'Avaliação clínica complementar'],
      ],
    },
    glossary: [
      { term: 'IMC', meaning: 'Índice de Massa Corporal: Peso (kg) dividido pela Altura ao quadrado (m²).' },
      { term: 'TMB', meaning: 'Taxa Metabólica Basal: calorias gastas em repouso absoluto em 24 horas.' },
      { term: 'TDEE', meaning: 'Gasto Energético Diário Total: TMB multiplicada pelo fator de atividade física.' },
    ],
    stepByStep: [
      'Informe peso (kg), altura (cm), idade exata e sexo biológico.',
      'Selecione seu nível semanal de atividade física para calcular o gasto calórico diário (TDEE).',
      'Compare sua faixa de peso saudável (OMS para adultos ou Lipschitz para 60+ anos).',
      'Use os resultados como triagem informativa e consulte médico ou nutricionista para plano individual.',
    ],
    officialSources: [
      { name: 'Organização Mundial da Saúde (OMS / WHO)', note: 'Faixas de referência internacional de IMC adulto e curvas pediátricas.' },
      { name: 'OPAS / Lipschitz (1994)', note: 'Pontos de corte específicos de IMC para avaliação nutricional de idosos (60+ anos).' },
      { name: 'Equação de Mifflin-St Jeor', note: 'Fórmula clínica validada para estimativa de Taxa Metabólica Basal.' },
    ],
  },
  renda_digital: {
    headline: 'Renda Digital, Trabalho em Dólar, Criadores e Monetização (Base 2026)',
    readTime: '5 min de leitura',
    intro:
      'Ganhar em dólar trabalhando remoto do Brasil, monetizar YouTube/TikTok/Kwai ou construir renda extra exige dominar três pilares: geração de receita, taxas de recebimento/retenção (W-8BEN) e eficiência tributária.',
    foundations: {
      whatIsTitle: 'Como Funcionam a Tributação Digital, Exportação de Serviços e W-8BEN?',
      whatIsBody:
        'Ao receber do exterior como Pessoa Física (Carnê-Leão), o imposto segue a tabela progressiva do IRPF até 27,5% + INSS. Já como PJ no Simples Nacional (exportação de serviços), há isenção legal de PIS, COFINS e ISS, reduzindo a carga total para perto de 6% a 10% com Fator R (28% de pró-labore).',
      whoHasRightOrUses:
        'Desenvolvedores, designers, freelancers em dólar/euro, YouTubers, TikTokers, afiliados e profissionais buscando renda extra.',
      levels: [
        {
          level: 'Básico',
          question: 'Posso começar como Pessoa Física ou MEI?',
          answer:
            'Sim. Valores baixos no início podem ser apurados no Carnê-Leão (com isenção até R$ 5.000/mês pela Lei nº 15.270/2025) ou no MEI até R$ 81.000/ano quando o CNAE da atividade for permitido.',
        },
        {
          level: 'Intermediário',
          question: 'O que é o formulário W-8BEN no YouTube/AdSense?',
          answer:
            'É a declaração fiscal dos EUA que evita a retenção padrão de 24% sobre todo o ganho global do canal. Com ele enviado, os EUA retêm 30% apenas sobre a parcela de visualizações vindas de espectadores americanos.',
        },
        {
          level: 'Avançado',
          question: 'Como funciona o Fator R na exportação de serviços (Simples Nacional)?',
          answer:
            'Mantendo pró-labore (folha de salários) igual ou superior a 28% do faturamento bruto, empresas de TI, engenharia, marketing e criação enquadradas no Anexo V passam ao Anexo III (alíquota inicial de 6%, ainda menor com isenção de PIS/COFINS/ISS na exportação).',
        },
      ],
    },
    sections: [
      {
        heading: 'Home Office Internacional: Spread Cambial e Impostos no Brasil',
        body: 'Ao fechar um contrato de US$ 3.000 ou € 3.000, o primeiro desconto acontece no câmbio (spread da plataforma entre 0,4% e 2%). O segundo é o imposto brasileiro: na Pessoa Física, o Carnê-Leão exige recolhimento mensal obrigatório até o último dia útil do mês seguinte; na PJ exportadora, a nota fiscal de exportação gera economia substancial.',
      },
      {
        heading: 'YouTube, TikTok, Kwai e Twitch: RPM, Publis e Retenção Americana',
        body: 'No YouTube, vídeos longos de finanças, software e educação pagam RPM bem superior a vídeos curtos (Shorts/TikTok). Além do AdSense, publis e links de afiliados costumam dobrar a receita do criador. Não esqueça de preencher o W-8BEN no painel de pagamentos.',
      },
      {
        heading: 'Renda Extra Prática: Apps, Revenda e Serviços com IA',
        body: 'Para quem busca caixa rápido após o expediente ou nos fins de semana, entregas/aplicativos, revenda com margem correta e serviços digitais potencializados por IA geram retorno imediato sem exigir alto capital inicial.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Contrato Remoto de US$ 3.000/mês (PF vs. PJ Simples Nacional)',
      scenario:
        'Com dólar a R$ 5,75 e spread de 1%, US$ 3.000 geram R$ 17.077,50 líquidos recebidos. Como PJ Simples Nacional Anexo III (exportação com Fator R 28%), o imposto total (DAS + INSS/IRRF do pró-labore) fica muito abaixo dos ~20%+ efetivos do Carnê-Leão na Pessoa Física.',
      takeaway:
        'Antes de aceitar proposta em moeda estrangeira ou escalar receita de canal, simule o líquido nos três regimes (MEI, Simples Nacional e Carnê-Leão).',
    },
    comparisonTable: {
      title: 'Regimes Tributários para Renda Digital e Exterior',
      columns: ['Regime', 'Limite / Aplicação', 'Carga Tributária Estimada'],
      rows: [
        ['PF Carnê-Leão', 'Qualquer valor (sem CNPJ)', 'IRPF progressivo até 27,5% + INSS'],
        ['MEI (Base 2026)', 'Até R$ 81.000/ano (CNAEs permitidos)', 'Guia mensal fixa (~R$ 86/mês)'],
        ['Simples Nacional (Exportação)', 'Serviços para fora + Fator R', 'Aprox. 3,05% DAS + encargos pró-labore'],
      ],
    },
    glossary: [
      { term: 'W-8BEN', meaning: 'Formulário do IRS (EUA) que comprova residência fiscal fora dos EUA e reduz retenções no AdSense.' },
      { term: 'RPM', meaning: 'Receita Por Mil visualizações monetizadas (valor efetivo pago ao criador).' },
      { term: 'Fator R', meaning: 'Razão entre folha/pró-labore e faturamento (≥ 28%) para pagar menos imposto no Simples Nacional.' },
    ],
    stepByStep: [
      'Informe sua receita estimada em moeda estrangeira ou visualizações + RPM.',
      'Configure o percentual de taxa/spread da plataforma ou audiência dos EUA (W-8BEN).',
      'Compare o lucro líquido em MEI, Simples Nacional (com Fator R) e PF Carnê-Leão.',
      'Consulte um contador especializado em negócios digitais/exportação para formalizar seu CNPJ.',
    ],
    officialSources: [
      { name: 'Receita Federal do Brasil', note: 'Regras de Carnê-Leão (PF), tributação de rendimentos do exterior e Simples Nacional.' },
      { name: 'LC nº 116/2003 e Leis 10.637/10.833', note: 'Isenção de ISS, PIS e COFINS sobre exportação de serviços com ingresso de divisas.' },
      { name: 'Google AdSense / IRS Form W-8BEN', note: 'Diretrizes de retenção tributária na fonte para criadores fora dos Estados Unidos.' },
    ],
  },
  conversores: {
    headline: 'Guia Completo de Conversores: Moedas, Medidas, Temperatura, Texto e Cálculos',
    readTime: '4 min de leitura',
    intro:
      'Ferramentas de conversão precisas economizam tempo em viagens, compras internacionais, estudos, receitas, obras e formatação de textos — tudo calculado instantaneamente no navegador.',
    foundations: {
      whatIsTitle: 'Como Funcionam Conversões Cambiais (IOF), Unidades e Formatação de Texto?',
      whatIsBody:
        'Na conversão de moedas, além da cotação comercial, operações reais incluem IOF (3,5% em praticamente todas as operações de câmbio de pessoa física — espécie, cartão, pré-pago, conta global ou remessa; 1,10% na remessa para investimento; 0,38% na entrada de recursos no Brasil — Decretos nº 12.466/2025 e nº 12.499/2025) e spread bancário. Já nas medidas físicas (temperatura, comprimento, massa, volume e dados), aplicam-se fatores exatos do Sistema Internacional (SI) e escalas termométricas (°C, °F, K).',
      whoHasRightOrUses:
        'Viajantes, compradores internacionais, estudantes, engenheiros, redatores, programadores e profissionais de escritório.',
      levels: [
        {
          level: 'Básico',
          question: 'Como converter Celsius (°C) para Fahrenheit (°F) e Kelvin (K)?',
          answer:
            'De °C para °F: multiplique por 1,8 e some 32 (ex.: 25 °C = 77 °F). De °C para K: some 273,15 (ex.: 25 °C = 298,15 K).',
        },
        {
          level: 'Intermediário',
          question: 'Qual a diferença entre 1 KB/MB/GB em dados digitais (base binária 1.024)?',
          answer:
            'Em computação e sistemas operacionais, cada múltiplo equivale a 1.024 unidades anteriores (1 GB = 1.024 MB; 1 TB = 1.024 GB).',
        },
        {
          level: 'Avançado',
          question: 'Quando usar Sentence Case, Title Case ou URL Slug no conversor de texto?',
          answer:
            'Sentence Case (Primeira letra maiúscula) corrige parágrafos digitados com Caps Lock ativo; Title Case destaca títulos; Slug remove acentos e substitui espaços por hífen para links de sites e SEO.',
        },
      ],
    },
    sections: [
      {
        heading: 'Câmbio Real: Cotação Comercial vs. Cartão Internacional e Spread',
        body: 'Muitos compradores olham apenas a cotação do dólar comercial no Google e se surpreendem com a fatura do cartão. Além do IOF vigente, bancos tradicionais costumam cobrar spread de 2% a 5% sobre a cotação PTAX. Nossa ferramenta permite simular exatamente esse custo total.',
      },
      {
        heading: 'Medidas Métricas, Imperiais e Agrárias (Alqueire, Hectare, Polegada)',
        body: 'Manuais técnicos, receitas americanas e anúncios de imóveis usam unidades diferentes do padrão brasileiro (polegadas, pés, milhas, onças, libras, xícaras, galões ou alqueire paulista de 24.200 m²). O conversor exibe todas as equivalências da categoria ao mesmo tempo.',
      },
      {
        heading: 'Produtividade com Texto e Calculadora Científica no Teclado',
        body: 'No Conversor de Texto você limpa espaços duplicados, remove acentos, conta caracteres com/sem espaço e ajusta maiúsculas com 1 clique. Na Calculadora Normal & Científica, o teclado físico funciona diretamente com histórico clicável e memória (MC/MR/M+/M-).',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Compra de US$ 200 no Cartão vs. Conta Global',
      scenario:
        'Com dólar a R$ 5,75, US$ 200 equivalem a R$ 1.150,00 na cotação pura. No cartão com IOF de 3,5% + spread de 2% (total de 5,50%), sobe para R$ 1.213,25; já com conta global, que também paga IOF de 3,5%, fica em R$ 1.190,25. A remessa para investimento, com IOF de 1,10%, ficaria em R$ 1.162,65.',
      takeaway:
        'Simular câmbio com IOF/spread ou converter medidas exatas antes de comprar evita erros caros de orçamento e dimensionamento.',
    },
    comparisonTable: {
      title: 'Referência Rápida de Conversões Comuns',
      columns: ['Grandeza', 'Fator / Fórmula Principal', 'Exemplo Prático'],
      rows: [
        ['Temperatura (°C → °F)', '(°C × 1,8) + 32', '100 °C = 212 °F (ebulição da água)'],
        ['Comprimento (pol → cm)', '1 polegada = 2,54 cm', '55 pol (TV) = 139,7 cm diagonal'],
        ['Área (Alqueire SP → m²)', '1 alqueire paulista = 24.200 m²', '1 alqueire = 2,42 hectares'],
      ],
    },
    glossary: [
      { term: 'IOF', meaning: 'Imposto sobre Operações Financeiras incidente sobre compra de moeda estrangeira e câmbio.' },
      { term: 'Spread Cambial', meaning: 'Diferença cobrada pelo banco ou plataforma acima da taxa comercial de referência.' },
      { term: 'Slug', meaning: 'Texto em minúsculas, sem acentos e separado por hífens, padrão para URLs amigáveis.' },
    ],
    stepByStep: [
      'Escolha o conversor desejado (Moedas, Medidas/Temperatura, Texto ou Calculadora Normal).',
      'Digite o valor ou cole o texto na área principal para ver a transformação em tempo real.',
      'Para câmbio, ajuste opcionalmente a cotação personalizada e selecione o percentual de IOF/spread.',
      'Copie o resultado ou confira toda a tabela de equivalências abaixo do painel.',
    ],
    officialSources: [
      { name: 'INMETRO / BIPM (Sistema Internacional SI)', note: 'Definições oficiais de metro, quilograma, litro, kelvin e fatores de conversão.' },
      { name: 'Banco Central do Brasil (PTAX)', note: 'Metodologia de referência cambial e alíquotas vigentes de IOF sobre câmbio.' },
    ],
  },
};
