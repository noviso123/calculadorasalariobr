export interface CategoryBlogArticle {
  headline: string;
  readTime: string;
  intro: string;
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
  'clt' | 'financiamento' | 'investimentos' | 'veiculos' | 'tempo' | 'utilidades',
  CategoryBlogArticle
> = {
  clt: {
    headline: 'Entendendo Seu Holerite e Direitos Trabalhistas CLT em Detalhes',
    readTime: '4 min de leitura',
    intro:
      'Saber exatamente como cada verba é calculada no regime CLT evita surpresas no dia do pagamento e permite conferir férias, 13º salário, horas extras e rescisões com segurança jurídica.',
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
        body: 'Ao comparar uma vaga CLT com uma proposta PJ, o erro mais comum é comparar apenas o líquido mensal. Somando 12 salários, 13º, 1/3 de férias e FGTS mensal, o trabalhador CLT recebe o equivalente a mais de 14 remunerações brutas por ano além de seguro-desemprego e multa rescisória de 40%.',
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
        ['FGTS (8% + Multa 40%)', 'Depositado pela empresa', 'Inexistente'],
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
    readTime: '4 min de leitura',
    intro:
      'Financiamentos imobiliários, empréstimos consignados e créditos de longo prazo exigem atenção não apenas ao valor da parcela mensal, mas principalmente à taxa efetiva, ao sistema de amortização e ao total pago até a quitação.',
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
    readTime: '4 min de leitura',
    intro:
      'Construir patrimônio exige entender o efeito exponencial do tempo sobre os juros compostos, comparar ativos pela rentabilidade líquida (descontando IR e inflação) e manter proteção contra imprevistos.',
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
    readTime: '4 min de leitura',
    intro:
      'Seja para comprar seu próximo carro ou rodar como motorista de aplicativo (Uber, 99 e iFood), calcular apenas a parcela ou o faturamento bruto mascara despesas invisíveis que definem se a operação dá lucro ou prejuízo.',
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
    readTime: '3 min de leitura',
    intro:
      'Controlar com precisão dias úteis, feriados nacionais vs. pontos facultativos e banco de horas evita erros em prazos contratuais, agendamentos de pagamento e fechamento da folha mensal.',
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
      'Selecione as datas exatas de início e fim ou filtre entre feriados nacionais e pontos facultativos.',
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
    readTime: '3 min de leitura',
    intro:
      'Pequenos cálculos cotidianos — como descobrir quantos kWh um aparelho consome com bandeira tarifária, dimensionar BTUs de ar-condicionado ou formar preço de venda sem prejuízo — trazem economia direta imediata.',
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
      { name: 'Organização Mundial da Saúde (OMS)', note: 'Faixas padrão internacionais de classificação do Índice de Massa Corporal (IMC).' },
    ],
  },
};
