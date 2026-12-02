export interface RouteDeepContent {
  formula: string;
  deepSections: { heading: string; body: string }[];
  scenarios: { label: string; detail: string }[];
}

export const ROUTE_DEEP_CONTENT: Record<string, RouteDeepContent> = {
  'financiamento-veiculo': {
    formula: 'Parcela (Price) = PV × [i × (1 + i)^n] ÷ [(1 + i)^n - 1] | PV = Valor do Veículo - Entrada',
    deepSections: [
      {
        heading: 'Como a Taxa de Juros e o Prazo Multiplicam o Custo Real do Carro',
        body: 'No financiamento automotivo brasileiro, os bancos utilizam quase sempre a Tabela Price (parcelas fixas mensais). Quando você financia por 48 ou 60 meses com entrada reduzida, grande parte das primeiras prestações serve apenas para pagar juros, enquanto o saldo devedor cai lentamente. Além disso, o veículo sofre depreciação anual na Tabela FIPE — ou seja, você paga juros sobre um bem cujo valor de mercado cai todo ano.',
      },
      {
        heading: 'O que Observar no CET Além da Taxa Anunciada',
        body: 'A taxa nominal anunciada na concessionária raramente reflete o custo completo da operação. Antes de assinar, exija o Custo Efetivo Total (CET), que soma juros + IOF + Tarifa de Cadastro (TC) + Gravame/Registro de Contrato + eventual seguro prestamista. Pelo Código de Defesa do Consumidor, venda casada de seguros é proibida e você tem direito a desconto proporcional dos juros sempre que antecipar parcelas.',
      },
    ],
    scenarios: [
      {
        label: 'Entrada de 20% em 48x (R$ 75 mil)',
        detail: 'Financiando R$ 60 mil a 1,65%/mês: 48x de R$ 1.824 | Total pago: R$ 102,5 mil (+R$ 27,5 mil de juros).',
      },
      {
        label: 'Entrada de 40% em 36x (R$ 75 mil)',
        detail: 'Financiando R$ 45 mil a 1,45%/mês: 36x de R$ 1.613 | Total pago: R$ 88,1 mil (economiza R$ 14,4 mil).',
      },
    ],
  },
  'financiamento-imobiliario': {
    formula: 'SAC: Amortização = PV ÷ n; Juros_k = Saldo_{k-1} × i | Price: Parcela fixa com juros decrescentes',
    deepSections: [
      {
        heading: 'Composição Completa da Prestação Imobiliária (SFH/SFI)',
        body: 'Na prática bancária brasileira, a parcela mensal do imóvel não contém apenas amortização e juros. Ela inclui dois seguros habitacionais obrigatórios — MIP (Morte e Invalidez Permanente, que varia conforme a idade dos compradores) e DFI (Danos Físicos ao Imóvel) — além de uma taxa administrativa mensal (geralmente R$ 25). Também é preciso reservar entre 4% e 6% do valor do imóvel para ITBI municipal e registro em cartório.',
      },
      {
        heading: 'Estratégia de Amortização Antecipada com FGTS e 13º Salário',
        body: 'Ao usar o saldo do FGTS (permitido a cada 2 anos no SFH para amortizar saldo devedor ou abater até 80% de 12 parcelas) ou recursos próprios, prefira reduzir o PRAZO em vez do valor da prestação, desde que a parcela atual caiba no seu orçamento. Reduzir o prazo corta parcelas inteiras do fim do contrato e multiplica a economia de juros.',
      },
    ],
    scenarios: [
      {
        label: 'Imóvel R$ 350 mil (Entrada R$ 70 mil)',
        detail: 'Saldo R$ 280 mil em 360x a 9,9% a.a.: na SAC inicia ~R$ 3.010 e cai até ~R$ 785; na Price fica ~R$ 2.380.',
      },
      {
        label: 'Amortizando R$ 20 mil no 1º Ano',
        detail: 'Pode eliminar mais de 40 parcelas finais e economizar acima de R$ 75 mil em juros compostos ao longo do contrato.',
      },
    ],
  },
  'minha-casa-minha-vida': {
    formula: 'Comprometimento Máximo ≈ 30% da Renda Familiar Bruta | Subsídio inversamente proporcional à renda',
    deepSections: [
      {
        heading: 'Como Funcionam as Faixas de Renda, Juros Reduzidos e Subsídio',
        body: 'O Programa Minha Casa, Minha Vida (MCMV) divide as famílias por faixas de renda bruta mensal e diferencia regiões (Norte/Nordeste vs. Sul/Sudeste/Centro-Oeste) e perfil (cotista do FGTS com pelo menos 36 meses de contribuição vs. não cotista). Quanto menor a faixa de renda familiar, menor a taxa de juros anual (chegando perto de 4% a 5% ao ano para cotistas na Faixa 1) e maior o desconto de subsídio concedido pela União/FGTS.',
      },
      {
        heading: 'Documentos e Critérios Essenciais para Aprovação',
        body: 'Para enquadramento no MCMV, o comprador não pode possuir outro imóvel residencial em seu nome nem ter financiamento ativo no SFH. O saldo do FGTS pode ser utilizado integralmente para compor a entrada ou reduzir o valor financiado diretamente junto ao agente financeiro (Caixa ou Banco do Brasil).',
      },
    ],
    scenarios: [
      {
        label: 'Faixa 1 / 2 (Cotista FGTS)',
        detail: 'Juros reduzidos (~4,25% a 7,0% a.a.) + subsídio direto de até dezenas de milhares de reais abatido na entrada.',
      },
      {
        label: 'Faixa 3 (Renda intermediária)',
        detail: 'Juros abaixo dos bancos privados tradicionais (~7,66% a 8,16% a.a.) com teto maior do valor do imóvel.',
      },
    ],
  },
  'financiamento-price-sac': {
    formula: 'SAC: P_1 = (PV ÷ n) + (PV × i) | Price: PMT = PV × i ÷ [1 - (1 + i)^(-n)]',
    deepSections: [
      {
        heading: 'Anatomia da Amortização: Por que o Saldo Devedor Cai Diferente',
        body: 'Na Tabela SAC, cada parcela paga exatamente 1/n da dívida principal mais os juros sobre o saldo restante; por isso a dívida diminui em ritmo linear desde o mês 1. Na Tabela Price, a parcela é constante, mas nos primeiros anos quase todo o pagamento vai para juros e muito pouco amortiza o principal — fazendo o custo total acumulado em prazos longos ser significativamente superior.',
      },
      {
        heading: 'Quando Escolher Price em vez de SAC Faz Sentido',
        body: 'Embora a SAC custe menos juros no longo prazo, sua primeira parcela costuma ser 20% a 30% mais alta do que a equivalente na Price. Se sua renda atual aprova apenas na Tabela Price (respeitando o teto bancário de 30% da renda) ou se você planeja quitar antecipadamente nos primeiros anos usando FGTS/vendas de ativos, a Price pode viabilizar a aprovação imediata.',
      },
    ],
    scenarios: [
      {
        label: 'Financiamento R$ 200 mil em 240x (0,8%/mês)',
        detail: 'SAC: inicia em R$ 2.433, termina em R$ 840 (Total: R$ 392,8 mil). Price: 240x fixas de R$ 1.878 (Total: R$ 450,7 mil).',
      },
      {
        label: 'Economia Bruta da SAC neste Cenário',
        detail: 'Diferença de R$ 57.900,00 a menos pagos ao banco na Tabela SAC mantendo a mesma taxa e prazo.',
      },
    ],
  },
  'juros-compostos': {
    formula: 'M = C × (1 + i)^n + PMT × [((1 + i)^n - 1) ÷ i]',
    deepSections: [
      {
        heading: 'Os Três Motores do Crescimento Exponencial',
        body: 'Nos juros compostos existem apenas três alavancas matemáticas: capital aportado (C e PMT), taxa de rentabilidade líquida (i) e tempo (n). Em horizontes acima de 10 a 15 anos, o expoente "n" (tempo) supera o efeito do aporte mensal: em determinado ponto de inflexão, apenas os rendimentos mensais do patrimônio acumulado passam a superar tudo o que você deposita do próprio salário.',
      },
      {
        heading: 'Conversão Correta de Taxas e Desconto da Inflação',
        body: 'Um erro frequente ao projetar investimentos é dividir a taxa anual por 12. Em juros compostos, 12% ao ano equivale a aproximadamente 0,9489% ao mês ((1,12)^(1/12) - 1), e não 1,00%. Da mesma forma, se a inflação projetada for 4,5% ao ano, utilize a taxa real pela equação de Fisher: (1 + taxa nominal) ÷ (1 + inflação) - 1.',
      },
    ],
    scenarios: [
      {
        label: 'R$ 10 mil + R$ 500/mês por 10 anos (0,85%/mês)',
        detail: 'Total investido: R$ 70.000 | Juros acumulados: ~R$ 60.800 | Saldo final bruto: ~R$ 130.800.',
      },
      {
        label: 'Mesmo aporte estendido para 20 anos',
        detail: 'Total investido: R$ 130.000 | Saldo final bruto ultrapassa R$ 455.000 (mais de 3,5x em juros).',
      },
    ],
  },
  'simulador-cdb-lci': {
    formula: 'CDB Líquido = Rendimento Bruto × (1 - Alíquota IR) | Equivalência LCI = %CDI_CDB × (1 - Alíquota IR)',
    deepSections: [
      {
        heading: 'Como Descobrir Automaticamente Qual Rende Mais no Seu Prazo',
        body: 'Para comparar um CDB com uma LCI ou LCA, multiplique a taxa do CDB por (1 - IR do seu prazo). Exemplo: em aplicações de até 180 dias (IR de 22,5%), um CDB que paga 100% do CDI equivale exatamente a uma LCI/LCA pagando 77,5% do CDI. Acima de 720 dias (IR de 15%), o mesmo CDB a 100% do CDI só empata com uma LCI/LCA a 85% do CDI.',
      },
      {
        heading: 'Atenção à Carência Legal das LCIs/LCAs e Cobertura FGC',
        body: 'Embora isentas de Imposto de Renda para pessoa física, LCIs e LCAs possuem prazo mínimo obrigatório sem liquidez antes do resgate (conforme resoluções recentes do CMN). Já CDBs de liquidez diária permitem resgate a qualquer momento em casos de emergência. Ambos possuem proteção do FGC até R$ 250 mil por CPF e instituição financeira.',
      },
    ],
    scenarios: [
      {
        label: 'Prazo Curto (1 ano — IR 20%)',
        detail: 'LCI a 86% do CDI rende líquido equivalente a um CDB de ~107,5% do CDI.',
      },
      {
        label: 'Prazo Longo (> 2 anos — IR 15%)',
        detail: 'CDB a 110% do CDI rende líquido equivalente a uma LCI de ~93,5% do CDI.',
      },
    ],
  },
  'rendimento-poupanca': {
    formula: 'Selic > 8,5% a.a.: 0,5% a.m. + TR | Selic ≤ 8,5% a.a.: 70% da Selic + TR',
    deepSections: [
      {
        heading: 'A Armadilha da Data de Aniversário Mensal',
        body: 'Diferente do Tesouro Selic ou de um CDB de liquidez diária (que rendem proporcionalmente a cada dia útil), a caderneta de poupança tradicional só credita juros uma vez por mês na data exata em que o depósito completou 30 dias ("data-base"). Se você sacar o dinheiro no 29º dia, perde 100% do rendimento daquele mês inteiro.',
      },
      {
        heading: 'Comparação Prática Contra Reserva em 100% do CDI',
        body: 'Com a Selic acima de 8,5% ao ano, o teto da poupança fica travado em ~6,17% ao ano + TR. Nesse cenário, mesmo descontando a maior alíquota do IR (22,5%) em prazos curtos, aplicações conservadoras pós-fixadas a 100% do CDI superam a poupança mantendo garantia equivalente e liquidez diária real.',
      },
    ],
    scenarios: [
      {
        label: 'R$ 20.000 por 12 meses na Poupança (~6,5% a.a.)',
        detail: 'Saldo estimado ao final de 1 ano: ~R$ 21.300 (isento de IR, sujeito ao dia de aniversário).',
      },
      {
        label: 'R$ 20.000 em CDB 100% CDI (Selic ~11% — após 17,5% IR)',
        detail: 'Rendimento líquido superior no mesmo prazo de 1 ano e remuneração diária a cada dia útil.',
      },
    ],
  },
  'simulador-ipva': {
    formula: 'IPVA = Valor Venal (Tabela FIPE / SEFAZ) × Alíquota Estadual (%)',
    deepSections: [
      {
        heading: 'Por que a Alíquota e o Desconto Mudam Tanto Entre Estados',
        body: 'O IPVA é um tributo estadual; por isso cada Secretaria da Fazenda (SEFAZ) define sua tabela própria. Automóveis de passeio variam tipicamente de 2% (SC/ES) a 3% (RJ/BA/PR/RS) e 4% (SP/MG). Motocicletas, caminhões, utilitários e veículos movidos exclusivamente a GNV, etanol ou eletricidade podem ter alíquotas reduzidas ou isenção parcial conforme a legislação local.',
      },
      {
        heading: 'Análise Matemática: Pagar Cota Única ou Parcelar?',
        body: 'Compare o percentual de desconto oferecido na cota única contra o rendimento líquido do dinheiro investido caso você parcele. Em estados com desconto de 5% a 10% à vista frente ao parcelamento em 5 meses, pagar em cota única oferece ganho equivalente muito superior a qualquer renda fixa segura.',
      },
    ],
    scenarios: [
      {
        label: 'Carro R$ 80.000 em Estado 4% (ex.: SP)',
        detail: 'IPVA cheio: R$ 3.200 | Com 3% cota única: R$ 3.104 (economia imediata de R$ 96 frente a 5x de R$ 640).',
      },
      {
        label: 'Carro R$ 80.000 em Estado 2% (ex.: SC)',
        detail: 'IPVA cheio: R$ 1.600, metade da carga tributária do mesmo veículo em estados de 4%.',
      },
    ],
  },
  'lucro-motorista-app': {
    formula: 'Lucro Líquido/Dia = Faturamento - Combustível - (Aluguel/Dias ou Manutenção + Seguro/IPVA) - Extras - MEI',
    deepSections: [
      {
        heading: 'Custos Visíveis vs. Custos Invisíveis na Rotina dos Aplicativos',
        body: 'O saldo semanal mostrado no aplicativo da Uber, 99 ou iFood representa apenas o faturamento bruto já descontada a taxa da plataforma, nunca o lucro real. Sem separar aluguel semanal, combustível, troca periódica de pneus, pastilhas, óleo, seguro específico para aplicativo e DAS-MEI, o motorista acaba "trocando carro por dinheiro" sem perceber a descapitalização.',
      },
      {
        heading: 'Métricas de Ouro: R$/km Líquido e Ponto de Equilíbrio Diário',
        body: 'Quem dirige com carro alugado precisa atingir o ponto de equilíbrio logo nas primeiras horas do dia para pagar a diária do veículo + combustível. Acompanhar o ganho líquido por quilômetro rodado (e não apenas o valor da corrida) ajuda a recusar trajetos longos com retorno vazio que destroem a margem líquida.',
      },
    ],
    scenarios: [
      {
        label: 'Carro Alugado (R$ 750/sem, 6d, 220 km/dia)',
        detail: 'Custo diário médio ~R$ 275 (aluguel R$ 125 + combustível R$ 122 + extras/MEI R$ 28). Faturando R$ 420/dia, sobra R$ 145 líquidos.',
      },
      {
        label: 'Carro Próprio Quitado (manut. R$ 0,25/km + seg/IPVA)',
        detail: 'Custo diário menor (~R$ 217 no mesmo perfil), elevando o lucro líquido para ~R$ 203/dia (R$ 5.270/mês em 26d).',
      },
    ],
  },
  'consumo-energia': {
    formula: 'Custo Mensal = [(Potência_W × Horas/dia × Dias) ÷ 1.000] × (Tarifa_kWh + Adicional Bandeira) + Taxa Fixa',
    deepSections: [
      {
        heading: 'Como Ler Sua Conta de Luz (TE + TUSD + Impostos + Bandeiras)',
        body: 'Na fatura de energia residencial, o preço real do kWh não é apenas a tarifa base publicada pela distribuidora: sobre ela incidem TUSD (Tarifa de Uso do Sistema de Distribuição), PIS/COFINS, ICMS estadual, eventual Bandeira Tarifária ANEEL vigente no mês e a Contribuição de Iluminação Pública (COSIP/CIP) definida por cada prefeitura.',
      },
      {
        heading: 'Vilões Silenciosos do Consumo Residencial em kWh',
        body: 'Equipamentos que geram calor ou frio intenso respondem pela maior parte da conta. Um chuveiro elétrico de 5.500 W consome em 1 hora o mesmo que uma TV LED de 100 W ligada por 55 horas. Geladeiras com borracha de vedação ressecada e aparelhos antigos ligados 24h também elevam muito a fatura mensal.',
      },
    ],
    scenarios: [
      {
        label: 'Chuveiro 5.500W — 45 min/dia (30 dias)',
        detail: 'Consumo: 123,75 kWh/mês. A R$ 0,85/kWh (Verde) = R$ 105,19 | Bandeira Vermelha 2 = R$ 114,94/mês.',
      },
      {
        label: 'Ar-Condicionado 9.000 BTUs Inverter (8h/noite)',
        detail: 'Consumo médio efetivo ~140 kWh/mês (~R$ 119 na bandeira verde com modulação do compressor).',
      },
    ],
  },
  'feriados-nacionais': {
    formula: 'Trabalho em Feriado Nacional CLT sem folga compensatória = Hora Normal × 2 (+100%)',
    deepSections: [
      {
        heading: 'Diferença Legal Entre Feriado Nacional, Estadual/Municipal e Ponto Facultativo',
        body: 'Os 10 Feriados Nacionais definidos por Lei Federal (incluindo o Dia da Consciência Negra em 20/11 pela Lei nº 14.759/2023) são obrigatórios em todo o território brasileiro. Cada estado ainda pode decretar sua data magna estadual, e cada município tem até 4 feriados religiosos locais (incluindo Sexta-Feira Santa). Já Carnaval e Corpus Christi são pontos facultativos federais, salvo lei local específica.',
      },
      {
        heading: 'Direitos CLT ao Trabalhar em Feriados e Banco de Horas',
        body: 'Se a empresa convocar o empregado CLT para trabalhar em Feriado Nacional obrigatório e não conceder folga compensatória válida dentro das regras do acordo/banco de horas, a Súmula 146 do TST determina o pagamento das horas trabalhadas em dobro (adicional de 100%) sobre o valor normal.',
      },
    ],
    scenarios: [
      {
        label: 'Jornada 8h em Feriado Nacional (Salário R$ 2.200)',
        detail: 'Hora normal R$ 10,00 × 2 = R$ 20,00/h | Dia extra rende R$ 160,00 brutos (ou folga compensatória).',
      },
      {
        label: 'Carnaval (Terça-feira) na Iniciativa Privada',
        detail: 'Ponto facultativo nacional: expediente normal na maioria dos estados (exceto RJ onde é feriado estadual).',
      },
    ],
  },
  'escala-6x1': {
    formula: 'Capacidade Semanal por Funcionário = Dias Trabalhados × Jornada Líquida | Folga 6x1 = 1 para 6 dias',
    deepSections: [
      {
        heading: 'Impacto Operacional da Transição de 6x1 para 5x2 ou 4x3 nas Empresas',
        body: 'Quando uma empresa que opera 6 ou 7 dias por semana (como comércio, restaurantes, farmácias e atendimento) migra da escala 6x1 para 5x2 ou 4x3 reduzindo a jornada semanal de 44h para 40h ou 36h sem cortar salários, gera-se um déficit semanal de horas por colaborador que precisa ser coberto com remanejamento de turnos, novas contratações ou horas extras.',
      },
      {
        heading: 'Como Funciona a Escala 5x2 Compensada (44h) e a Escala 12x36',
        body: 'Na escala 5x2 compensada, o trabalhador cumpre 8h48 diárias de segunda a sexta (totalizando 44h semanais) e ganha o sábado livre sem contratação adicional nem queda salarial. Já na escala 12x36, trabalha-se 12 horas seguidas com 36 horas ininterruptas de descanso, exigindo atenção especial ao adicional noturno em plantões das 22h às 5h.',
      },
    ],
    scenarios: [
      {
        label: 'Equipe de 10 pessoas (6x1 44h → 5x2 40h)',
        detail: 'Demanda de 440h/sem cai para 400h/sem: déficit de 40h semanais (equivale a 1 contratação adicional de 40h).',
      },
      {
        label: 'Migração para 5x2 Compensada (8h48/dia)',
        detail: 'Mantém exatamente 44h/sem por pessoa sem precisar aumentar a folha, liberando 2 dias de descanso semanais.',
      },
    ],
  },
  'reajuste-salarial': {
    formula: 'Novo Salário = Salário Atual × (1 + Reajuste%) | Ganho Real = [(1 + Reajuste) ÷ (1 + Inflação)] - 1',
    deepSections: [
      {
        heading: 'Reposição da Inflação (Dissídio) vs. Ganho Real do Poder de Compra',
        body: 'Todo ano, na data-base sindical, negocia-se o dissídio coletivo tomando como referência a inflação medida pelo INPC nos últimos 12 meses. Um aumento exatamente igual à inflação apenas preserva seu poder de compra do ano anterior; você só melhora de padrão de vida quando o percentual aplicado supera a inflação acumulada no período.',
      },
      {
        heading: 'Por que o Líquido Pode Subir em Proporção Diferente do Bruto',
        body: 'Como as tabelas de INSS e IRRF têm faixas com alíquotas crescentes, um aumento no salário bruto pode empurrar a nova parcela excedente para uma faixa tributária mais alta — fazendo com que um reajuste de 10% no bruto gere, por exemplo, 8,2% ou 8,9% no salário líquido que cai na conta.',
      },
    ],
    scenarios: [
      {
        label: 'Salário R$ 4.000 com Reajuste de 7% (Inflação 4,5%)',
        detail: 'Bruto sobe para R$ 4.280,00 (+R$ 280), gerando ganho real efetivo de +2,39% acima da inflação.',
      },
      {
        label: 'Salário R$ 4.000 com Reajuste de 4,5% (Inflação 4,5%)',
        detail: 'Bruto vai a R$ 4.180,00 com ganho real 0% — apenas mantém o mesmo poder de compra.',
      },
    ],
  },
  'adicional-noturno-insalubridade': {
    formula: 'Noturno = Hora Diurna × 1,20 × (60 ÷ 52,5) | Insalubridade = Mínimo × 10%/20%/40% | Periculosidade = Base × 30%',
    deepSections: [
      {
        heading: 'Os Dois Multiplicadores do Trabalho Noturno Urbano (22h às 5h)',
        body: 'Muitos trabalhadores desconhecem que o trabalho noturno urbano na CLT possui dois benefícios acumulados: além do adicional mínimo de 20% sobre a hora normal, cada hora noturna no relógio dura apenas 52 minutos e 30 segundos (hora ficta reduzida). Isso faz com que 7 horas no relógio (22h às 5h) correspondam a 8 horas pagas na folha (~14,28% a mais em horas).',
      },
      {
        heading: 'Base de Cálculo de Insalubridade vs. Periculosidade',
        body: 'Enquanto a periculosidade (atividades com inflamáveis, explosivos, energia elétrica, segurança patrimonial ou motocicleta) incide à taxa fixa de 30% sobre o salário-base contratual, a insalubridade (10%, 20% ou 40% conforme laudo PPRA/PGR/LTCAT) é calculada sobre o salário mínimo nacional, salvo piso mais favorável em convenção coletiva.',
      },
    ],
    scenarios: [
      {
        label: '7h Noturnas no Relógio (22h às 5h)',
        detail: 'Equivalem a 8,0 horas fictas com acréscimo de 20% — rendimento efetivo ~37,14% maior que 7h diurnas.',
      },
      {
        label: 'Salário R$ 3.000 + Periculosidade (30%)',
        detail: 'Adicional de R$ 900,00/mês somado à base para férias, 13º salário, FGTS e horas extras.',
      },
    ],
  },
  'inss-autonomo-mei': {
    formula: 'MEI: 5% Salário Mínimo + ISS/ICMS fixo | Autônomo Simplificado: 11% Mínimo | Normal: 20% (Mínimo ao Teto)',
    deepSections: [
      {
        heading: 'Plano Simplificado (11%) vs. Plano Tradicional (20%) para Autônomos',
        body: 'Contribuintes individuais que prestam serviço por conta própria a pessoas físicas podem recolher no código simplificado (11% sobre 1 salário mínimo), pagando muito menos por mês — porém ficam restritos à aposentadoria por idade no valor de 1 salário mínimo. Já quem busca aposentadoria acima do mínimo (até o teto do INSS) ou aproveitamento de tempo de contribuição deve optar pela alíquota de 20% sobre o valor declarado entre o piso e o teto previdenciário.',
      },
      {
        heading: 'Benefícios Previdenciários Inclusos no DAS-MEI em Dia',
        body: 'Mesmo pagando a menor alíquota previdenciária do país (5% do salário mínimo via DAS mensal), o Microempreendedor Individual tem acesso a aposentadoria por idade, auxílio por incapacidade temporária (auxílio-doença), salário-maternidade, auxílio-reclusão e pensão por morte para dependentes, respeitadas as carências legais.',
      },
    ],
    scenarios: [
      {
        label: 'Contribuição Mensal via DAS-MEI (2027)',
        detail: 'Valor reduzido fixo mensal (5% INSS + R$ 1 a R$ 6 ISS/ICMS), garantindo cobertura previdenciária básica.',
      },
      {
        label: 'Autônomo no Teto do INSS (20%)',
        detail: 'Permite contribuir sobre valores maiores para elevar a média salarial da aposentadoria futura.',
      },
    ],
  },
  'pensao-alimenticia': {
    formula: 'Pensão (% sobre Líquido) = % × (Salário Bruto - INSS - IRRF) [com dedução legal do IR]',
    deepSections: [
      {
        heading: 'Por que o Cálculo de Pensão + IRRF Exige Fórmula Iterativa/Circular',
        body: 'Quando o ofício judicial determina pensão alimentícia como percentual dos "rendimentos líquidos" (bruto menos descontos obrigatórios de INSS e IRRF), cria-se uma interdependência matemática: a pensão deduz a base do IRRF, e o IRRF menor altera o líquido sobre o qual a pensão incide. Nossa calculadora resolve esse sistema simultaneamente em precisão contábil.',
      },
      {
        heading: 'Verbas que Costumam Entrar ou Ficar Fora da Base da Pensão',
        body: 'Em regra, quando fixada sobre o salário líquido, a pensão incide também sobre 13º salário, férias e horas extras habituais. Já verbas estritamente indenizatórias — como vale-transporte, vale-alimentação PAT, reembolso de despesas e depósitos mensais de FGTS — ficam fora, salvo determinação expressa na sentença judicial.',
      },
    ],
    scenarios: [
      {
        label: 'Salário R$ 5.000 com Pensão Judicial de 20%',
        detail: 'Desconta INSS e IRRF ajustado pela própria dedução da pensão, gerando desconto mensal próximo de R$ 890–920.',
      },
      {
        label: 'Reflexo no Imposto de Renda do Alimentante',
        detail: '100% da pensão paga por decisão judicial ou escritura pública é dedutível integralmente da base do IRRF.',
      },
    ],
  },
  'vista-ou-parcelado': {
    formula: 'VPL Parcelado = ∑ [Parcela ÷ (1 + i_rendimento)^k] | Vence À Vista se Preço Descontado < VPL',
    deepSections: [
      {
        heading: 'Por que Comparar o Desconto Contra o Valor Presente Líquido (VPL)',
        body: 'Muita gente compara um desconto de 5% à vista contra 10% ao ano na renda fixa e acha que parcelar em 10x ou 12x vence automaticamente. Porém, a cada mês você saca uma parcela da aplicação — portanto o saldo médio aplicado durante o ano é apenas metade do valor inicial! O método exato desconta cada parcela futura pela taxa mensal líquida do seu investimento.',
      },
      {
        heading: 'Risco de Endividamento vs. Cashback/Milhas no Cartão',
        body: 'Além do ganho financeiro do investimento, pagar parcelado "sem juros" no cartão pode ainda gerar ~1% a 2% de retorno em cashback ou milhas, desde que a fatura seja paga integralmente em dia e o limite comprometido não desequilibre seu orçamento mensal.',
      },
    ],
    scenarios: [
      {
        label: 'Compra R$ 3.000 em 10x sem juros vs. 5% à vista (R$ 2.850)',
        detail: 'Com renda fixa líquida de 0,85%/mês, parcelar traz VPL ~R$ 2.864 — desconto de 5% à vista já sai vencendo.',
      },
      {
        label: 'Mesma compra com apenas 2% de desconto à vista (R$ 2.940)',
        detail: 'Parcelar em 10x no cartão (com o dinheiro rendendo 0,85%/mês + cashback) gera vantagem líquida real.',
      },
    ],
  },
  'preco-de-venda': {
    formula: 'Preço de Venda = Custo Total ÷ [1 - (Impostos% + Taxas_Marketplace_Cartão% + Margem_Lucro_Desejada%) ÷ 100]',
    deepSections: [
      {
        heading: 'O Erro Fatal de Multiplicar o Custo pelo Percentual de Margem',
        body: 'Se um produto custa R$ 100,00 e você apenas soma 30% vendendo por R$ 130,00 em um marketplace que cobra 18% de comissão + 6% de Simples Nacional, você pagará R$ 31,20 apenas em taxas e impostos — ficando com R$ 98,80 no caixa e tomando R$ 1,20 de prejuízo a cada venda feita. Por isso a precificação profissional usa o divisor sobre o preço final.',
      },
      {
        heading: 'Margem de Contribuição vs. Custos Fixos do Negócio',
        body: 'A margem calculada por unidade deve primeiro cobrir todos os custos variáveis (mercadoria, embalagem, frete subsídio, comissão, taxa da maquininha e imposto sobre faturamento). O que sobra compõe a Margem de Contribuição que pagará aluguel, energia, pró-labore e lucro líquido da empresa.',
      },
    ],
    scenarios: [
      {
        label: 'Custo R$ 100 | Taxas+Imposto 24% | Margem Desejada 20%',
        detail: 'Divisor: 1 - 0,44 = 0,56 → Preço ideal: R$ 178,57 (sobra exato R$ 35,71 de lucro líquido por unidade).',
      },
      {
        label: 'Venda Direta (Taxa Cartão 4% + MEI 0%) | Margem 25%',
        detail: 'Divisor: 1 - 0,29 = 0,71 → Preço competitivo de R$ 140,85 mantendo 25% limpos.',
      },
    ],
  },
  'calculadora-imc': {
    formula: 'IMC = Peso (kg) ÷ Altura (m)² | Faixa Normal OMS: 18,5 a 24,9 kg/m²',
    deepSections: [
      {
        heading: 'Limitações do IMC e Indicadores Complementares de Saúde',
        body: 'Criado como indicador populacional adotado pela Organização Mundial da Saúde (OMS), o IMC relaciona peso total e estatura, sem distinguir quanto desse peso vem de massa muscular esquelética, água ou tecido adiposo visceral. Por isso, deve ser interpretado junto com circunferência abdominal, relação cintura-estatura e exames laboratoriais.',
      },
      {
        heading: 'Faixas para Adultos vs. Idosos e Atletas',
        body: 'Em adultos entre 18 e 60 anos, a faixa eutrófica (saudável) vai de 18,5 a 24,9 kg/m². Para idosos acima de 60–65 anos, diretrizes geriátricas frequentemente consideram saudável uma faixa ligeiramente maior (22 a 27 kg/m²) para proteção contra sarcopenia e reserva nutricional.',
      },
    ],
    scenarios: [
      {
        label: 'Adulto 1,75m com 72 kg',
        detail: 'IMC = 72 ÷ (1,75 × 1,75) = 23,51 kg/m² (Peso Normal dentro da faixa ideal OMS 56,7 kg a 76,3 kg).',
      },
      {
        label: 'Adulto 1,75m com 86 kg',
        detail: 'IMC = 28,08 kg/m² (Sobrepeso — cerca de 9,7 kg acima do limite superior de 24,9 kg/m²).',
      },
    ],
  },
  'orcamento-pessoal': {
    formula: 'Renda Líquida Mensal = 50% (Necessidades Essenciais) + 30% (Estilo de Vida) + 20% (Quitação & Investimentos)',
    deepSections: [
      {
        heading: 'Adaptando o Método 50-30-20 à Realidade Salarial Brasileira',
        body: 'Em cidades com aluguel caro ou para famílias em fase inicial de carreira, os custos essenciais (moradia, mercado, contas básicas, saúde e transporte) frequentemente ocupam 60% a 65% da renda líquida. Nesses casos, preserve a disciplina reduzindo os desejos pessoais para 20% e mantendo ao menos 15% a 20% direcionados para quitação de dívidas e reserva.',
      },
      {
        heading: 'Regra de Ouro: Pague-se Primeiro Logo no 5º Dia Útil',
        body: 'Esperar sobrar dinheiro no final do mês quase nunca funciona. Transfira a fatia dos 20% para a conta de investimentos logo no dia do pagamento — e ajuste o estilo de vida (30%) automaticamente ao saldo restante.',
      },
    ],
    scenarios: [
      {
        label: 'Salário Líquido R$ 3.500/mês (50-30-20)',
        detail: 'R$ 1.750 Essenciais | R$ 1.050 Estilo de Vida/Lazer | R$ 700/mês Investimentos (R$ 8.400/ano guardados).',
      },
      {
        label: 'Salário Líquido R$ 6.000/mês (50-30-20)',
        detail: 'R$ 3.000 Essenciais | R$ 1.800 Lazer | R$ 1.200/mês Investimentos (R$ 14.400/ano sem contar juros).',
      },
    ],
  },
  'reserva-emergencia': {
    formula: 'Reserva Ideal = Custo de Vida Mensal Essencial × Meses de Proteção (3–6 CLT | 6–12 Autônomo/PJ)',
    deepSections: [
      {
        heading: 'Por que a Base da Reserva é o Gasto Mensal e Não o Salário Total',
        body: 'Em uma emergência — como demissão inesperada, redução de freelas ou problema de saúde — você não precisa manter os gastos supérfluos de lazer do mês normal, mas sim cobrir 100% das despesas essenciais (moradia, alimentação, saúde, energia e internet). Quem mantém um custo fixo enxuto consegue blindar sua família com um valor menor e em menos meses.',
      },
      {
        heading: 'Onde Guardar Para Não Perder Acesso Nem Rentabilidade',
        body: 'A reserva de emergência não existe para ficar rica na bolsa, mas para estar disponível em minutos ou em 1 dia útil sem risco de desvalorização quando você mais precisar. Prefira Tesouro Selic, CDBs de bancos sólidos com liquidez diária pagando 100% do CDI ou fundos DI taxa zero.',
      },
    ],
    scenarios: [
      {
        label: 'CLT com Gasto Essencial de R$ 2.800/mês (6 meses)',
        detail: 'Meta ideal: R$ 16.800 em CDB 100% CDI / Tesouro Selic (juntando R$ 700/mês, atinge 100% em ~22 meses com juros).',
      },
      {
        label: 'Autônomo / MEI com Gasto de R$ 3.500/mês (12 meses)',
        detail: 'Meta ideal: R$ 42.000 para atravessar qualquer oscilação sazonal de faturamento sem entrar no rotativo.',
      },
    ],
  },
  'alcool-ou-gasolina': {
    formula: 'Índice = Preço Etanol ÷ Preço Gasolina | Custo/km = Preço Combustível ÷ Consumo Real (km/L)',
    deepSections: [
      {
        heading: 'Quando a Regra Clássica dos 70% Falha no Seu Carro',
        body: 'O número mágico de 0,70 surgiu décadas atrás com a primeira geração de motores flex. Hoje, motores modernos com alta taxa de compressão e injeção direta chegam a entregar entre 72% e 76% da autonomia da gasolina no etanol, enquanto outros modelos turbo ficam próximos de 66%. Medir uma única vez quantos km/L seu próprio carro faz com cada combustível na sua cidade elimina qualquer chute.',
      },
      {
        heading: 'Impacto Acumulado em 2.000 km Rodados por Mês',
        body: 'Para quem dirige todos os dias — especialmente representantes comerciais e motoristas de aplicativo — uma diferença de apenas R$ 0,04 por quilômetro rodado representa R$ 80,00 por mês ou quase R$ 1.000,00 de economia limpa por ano no orçamento.',
      },
    ],
    scenarios: [
      {
        label: 'Gasolina R$ 6,10 vs. Etanol R$ 4,05',
        detail: 'Razão 66,4% (abaixo de 70%): Etanol é claramente mais econômico em quase todo carro flex.',
      },
      {
        label: 'Gasolina R$ 6,00 (13 km/L) vs. Etanol R$ 4,35 (9,8 km/L)',
        detail: 'Custo/km: Gasolina R$ 0,461/km vs. Etanol R$ 0,444/km — pelo consumo real, Etanol ainda vence mesmo a 72,5%!',
      },
    ],
  },
};
