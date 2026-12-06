export interface RouteGuide {
  title: string;
  summary: string;
  bullets: string[];
  faqs: { q: string; a: string }[];
  popularSearches: { to: string; label: string }[];
}

export const ROUTE_GUIDES: Record<string, RouteGuide> = {
  'reajuste-salarial': {
    title: 'Como Funciona o Reajuste Salarial e Dissídio Coletivo',
    summary:
      'O reajuste salarial corrige o salário pela inflação (INPC/IPCA) na data-base da categoria ou por mérito individual.',
    bullets: [
      'Ganho Real: ocorre quando o percentual de aumento supera a inflação acumulada do período.',
      'Impacto no Líquido: mudanças de faixa no INSS e no IRRF podem alterar o ganho líquido final.',
      'Data-base: definida em Convenção Coletiva de Trabalho (CCT) do sindicato da categoria.',
    ],
    faqs: [
      {
        q: 'Qual a diferença entre reajuste salarial e ganho real?',
        a: 'O reajuste apenas repõe a inflação do período (como INPC ou IPCA). Existe ganho real somente quando o percentual de aumento supera a inflação acumulada.',
      },
      {
        q: 'Um aumento salarial pode diminuir ou neutralizar parte do salário líquido?',
        a: 'No INSS e no IRRF progressivos, você só paga alíquota maior sobre a fatia excedente, então o líquido sempre sobe — porém o ganho líquido pode ser menor que o percentual bruto se cruzar uma faixa de imposto.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Calcular Novo Salário Líquido 2026' },
      { to: '/tabela-inss-irrf', label: 'Tabela INSS e IRRF 2026' },
      { to: '/correcao-ipca', label: 'Correção pela Inflação (IPCA)' },
      { to: '/salario-anual', label: 'Simulador de Salário Anual' },
    ],
  },
  'adicional-noturno-insalubridade': {
    title: 'Regras de Adicional Noturno, Insalubridade e Periculosidade',
    summary:
      'Adicionais remuneram condições especiais de trabalho previstas na CLT e integram férias, 13º salário e FGTS.',
    bullets: [
      'Adicional Noturno Urbano: mínimo de 20% sobre a hora diurna (das 22h às 5h) com hora reduzida de 52m30s.',
      'Insalubridade: 10% (mínimo), 20% (médio) ou 40% (máximo) sobre o salário mínimo vigente.',
      'Periculosidade: 30% sobre o salário-base (em regra não acumulável com insalubridade).',
    ],
    faqs: [
      {
        q: 'Como funciona a hora noturna reduzida de 52m30s?',
        a: 'Cada 52 minutos e 30 segundos trabalhados entre 22h e 5h equivalem a 1 hora cheia na CLT, aumentando o número de horas pagas em cerca de 14,28% além do adicional de 20%.',
      },
      {
        q: 'Posso acumular insalubridade e periculosidade?',
        a: 'Pela Súmula e Art. 193 §2º da CLT, o trabalhador deve optar pelo adicional mais vantajoso entre insalubridade e periculosidade.',
      },
    ],
    popularSearches: [
      { to: '/horas-extras', label: 'Calculadora de Horas Extras e DSR' },
      { to: '/', label: 'Holerite Líquido 2026' },
      { to: '/ferias', label: 'Reflexo nas Férias CLT' },
      { to: '/decimo-terceiro', label: 'Reflexo no 13º Salário' },
    ],
  },
  'inss-autonomo-mei': {
    title: 'Contribuição INSS para Autônomo e DAS-MEI (2026)',
    summary:
      'Autônomos contribuem via GPS/Carnê-Leão (11% ou 20%) e o MEI recolhe valor fixo mensal via DAS com acesso à Previdência.',
    bullets: [
      'Plano Simplificado (11% do mínimo): garante aposentadoria por idade no valor de 1 salário mínimo.',
      'Plano Normal (20% até o teto do INSS): permite contar para aposentadoria por tempo de contribuição e valores acima do mínimo.',
      'DAS-MEI: reúne INSS reduzido (5% do salário mínimo) + ISS/ICMS fixo em boleto único mensal.',
    ],
    faqs: [
      {
        q: 'Qual a diferença entre contribuir com 11% e 20% como autônomo?',
        a: 'A alíquota de 11% incide sobre o salário mínimo e dá direito à aposentadoria por idade de 1 salário mínimo. Já a de 20% permite contribuir até o teto do INSS e aproveitar tempo de contribuição.',
      },
      {
        q: 'O MEI tem direito a auxílio-doença e salário-maternidade?',
        a: 'Sim, desde que o pagamento do DAS-MEI esteja em dia e cumprida a carência mínima exigida pelo INSS para cada benefício.',
      },
    ],
    popularSearches: [
      { to: '/comparar', label: 'Comparador CLT vs PJ / MEI' },
      { to: '/tabela-inss-irrf', label: 'Tabela INSS e IRRF 2026' },
      { to: '/lucro-motorista-app', label: 'Lucro Motorista de App + MEI' },
      { to: '/irpf-simulador', label: 'Simulador IRPF 2026' },
    ],
  },
  'calendario-trabalhista': {
    title: 'Calendário Trabalhista e Obrigações CLT',
    summary:
      'Acompanhe datas-limite de pagamento de salário, FGTS, 13º salário, férias e descanso semanal remunerado.',
    bullets: [
      'Salário mensal: deve ser pago até o 5º dia útil do mês seguinte ao trabalhado.',
      '13º Salário: 1ª parcela até 30 de novembro e 2ª parcela até 20 de dezembro.',
      'Férias: pagamento até 2 dias antes do início do período de descanso.',
    ],
    faqs: [
      {
        q: 'Sábado conta como dia útil para pagamento do salário?',
        a: 'Sim, pela Instrução Normativa nº 2 do MTE, o sábado é considerado dia útil para fins de contagem do 5º dia útil, exceto quando cai em feriado.',
      },
      {
        q: 'Qual o prazo de pagamento das verbas rescisórias?',
        a: 'Independentemente de aviso prévio trabalhado ou indenizado, a empresa tem até 10 dias corridos após o término do contrato para quitar a rescisão.',
      },
    ],
    popularSearches: [
      { to: '/feriados-nacionais', label: 'Feriados Nacionais e Facultativos 2026' },
      { to: '/dias-entre-datas', label: 'Contador de Dias Úteis' },
      { to: '/decimo-terceiro', label: 'Calcular 13º Salário' },
      { to: '/ferias', label: 'Calcular Férias CLT' },
    ],
  },
  'trocar-emprego': {
    title: 'Simulador de Troca de Emprego: Salário, Benefícios e Carreira',
    summary:
      'Compare a remuneração líquida real e o pacote de benefícios antes de aceitar uma nova proposta CLT.',
    bullets: [
      'Considere VR/VA, plano de saúde, PLR, previdência privada e custo de deslocamento.',
      'Ao pedir demissão, você abre mão do saque imediato do FGTS e da multa de 40%.',
      'Analise se o novo salário compensa a perda de saldo rescisório acumulado.',
    ],
    faqs: [
      {
        q: 'O que perco ao pedir demissão para trocar de emprego?',
        a: 'No pedido de demissão não há multa de 40% do FGTS nem direito ao seguro-desemprego, além de o saldo do FGTS permanecer retido (exceto modalidades específicas como saque-aniversário).',
      },
      {
        q: 'Como comparar benefícios como VR/VA na proposta?',
        a: 'Some o valor mensal líquido de vale-refeição/alimentação, plano de saúde subsidiado e bônus anual dividido por 12 ao salário líquido para achar a remuneração total.',
      },
    ],
    popularSearches: [
      { to: '/comparar', label: 'Comparar CLT vs PJ' },
      { to: '/rescisao', label: 'Simular Pedido de Demissão' },
      { to: '/salario-anual', label: 'Comparar Remuneração Anual' },
      { to: '/', label: 'Salário Líquido da Nova Proposta' },
    ],
  },
  'escala-6x1': {
    title: 'Escala 6x1, 5x2, 4x3 e 12x36 na CLT e Impacto Empresarial',
    summary:
      'Compare jornadas semanais (44h, 40h, 36h, 30h e plantão 12x36), valor da hora trabalhada e impacto no custo de equipe.',
    bullets: [
      'Escala 6x1: 6 dias trabalhados para 1 folga semanal remunerada (limite padrão de 44h/semana).',
      'Escala 5x2: 40h (8h/dia) ou 44h compensadas (8h48/dia) com sábado livre.',
      'Escala 12x36: 12 horas de plantão por 36 horas de descanso, comum em saúde, portaria e logística.',
    ],
    faqs: [
      {
        q: 'Qual a carga horária máxima mensal considerada na CLT?',
        a: 'Para jornadas de 44 horas semanais, utiliza-se o divisor padrão de 220 horas mensais; para 40 horas semanais, o divisor é de 200 horas mensais.',
      },
      {
        q: 'Reduzir de 6x1 para 5x2 reduz o salário do trabalhador?',
        a: 'Não. A Constituição proíbe irredutibilidade salarial; portanto, se a jornada cair sem redução salarial, o valor da hora trabalhada do funcionário aumenta e a empresa pode precisar ajustar escalas.',
      },
    ],
    popularSearches: [
      { to: '/salario-por-hora', label: 'Calcular Valor da Hora Trabalhada' },
      { to: '/horas-extras', label: 'Simulador de Horas Extras e DSR' },
      { to: '/custo-funcionario', label: 'Custo Total do Funcionário' },
      { to: '/feriados-nacionais', label: 'Feriados Nacionais na CLT' },
    ],
  },
  'juros-compostos': {
    title: 'Como Funcionam os Juros Compostos nos Investimentos',
    summary:
      'Nos juros compostos, o rendimento de cada mês passa a render juros no mês seguinte, gerando crescimento exponencial.',
    bullets: [
      'Fórmula: M = C × (1 + i)^t + aportes mensais capitalizados.',
      'Tempo é o fator mais poderoso: quanto maior o prazo, maior o peso dos juros sobre o total.',
      'Sempre compare a taxa líquida descontando inflação (IPCA) e Imposto de Renda.',
    ],
    faqs: [
      {
        q: 'Qual a diferença entre juros simples e juros compostos?',
        a: 'Nos juros simples a taxa incide apenas sobre o valor inicial. Nos juros compostos ("juros sobre juros"), o rendimento mensal é somado ao saldo e passa a gerar novos rendimentos nos meses seguintes.',
      },
      {
        q: 'Como converter juros anuais para mensais corretamente?',
        a: 'Use a fórmula equivalente: taxa mensal = (1 + taxa anual)^(1/12) - 1, e nunca a divisão simples por 12.',
      },
      {
        q: 'Quanto rende R$ 10.000 em juros compostos a 1% ao mês em 1 ano e em 5 anos?',
        a: 'A 1% ao mês sem novos aportes, R$ 10.000,00 viram R$ 11.268,25 em 12 meses e R$ 18.166,97 em 60 meses (5 anos). Com aportes mensais de R$ 500,00, o montante em 5 anos passa de R$ 59.000,00.',
      },
    ],
    popularSearches: [
      { to: '/simulador-cdb-lci', label: 'Simulador CDB vs LCI/LCA' },
      { to: '/rendimento-poupanca', label: 'Rendimento da Poupança' },
      { to: '/conversor-juros', label: 'Conversor de Taxa Anual/Mensal' },
      { to: '/reserva-emergencia', label: 'Reserva de Emergência' },
    ],
  },
  'custo-impressao-3d': {
    title: 'Como Calcular Custo de Impressão 3D e Lucrar Vendendo Peças na Internet',
    summary:
      'Guia passo a passo para precificar peças em FDM ou Resina SLA sem prejuízo: material com perdas, energia elétrica, depreciação da máquina, taxa de falhas, mão de obra e taxas de marketplace.',
    bullets: [
      '1. Material real: multiplique o peso fatiado (g) pela margem de perda/suportes (5% a 20%) e pelo bônus de purga da impressora (ex: troca de cores AMS/CFS) antes de aplicar o preço do quilo do filamento ou litro de resina.',
      '2. Energia e máquina: considere a potência média contínua (ex: 95W–155W em FDM, 55W–75W em SLA), a depreciação por hora (valor da impressora ÷ vida útil) e a manutenção (bicos, PEI, correias, FEP/ACF, álcool IPA).',
      '3. Velocidade real por impressora: máquinas CoreXY/Klipper (Bambu Lab A1/P1S/X1C, Creality K1, Qidi) reduzem o tempo de impressão em até 35%–45% frente a impressoras cartesianas tradicionais, diminuindo o custo de energia e máquina por peça.',
      '4. Escolha do material certo: PLA (fácil, peças decorativas e action figures), PETG (resistente à umidade e calor moderado, suportes e peças funcionais), ABS/ASA (peças automotivas e externas com resistência térmica), TPU (capas e protetores flexíveis) e Resina SLA (altíssima definição para miniaturas RPG e joalheria).',
      '5. Preço de venda sem prejuízo: divida o Custo Total de Produção por (1 - soma de taxas de marketplace + impostos + margem líquida desejada) — nunca some a porcentagem direto no custo.',
      '6. Simulação de descontos: antes de participar de promoções (10% a 25% OFF) ou aceitar pedidos no atacado, teste o desconto no simulador para garantir que o lucro líquido continue positivo acima do ponto de equilíbrio.',
      '7. Como ganhar dinheiro com Impressão 3D: nichos de maior margem incluem peças sob medida/reposição, organizadores/suportes, miniaturas/colecionáveis em resina, brindes corporativos, letreiros 3D e vendas em Mercado Livre, Shopee, Elo7 e Instagram.',
    ],
    faqs: [
      {
        q: 'Qual margem de lucro usar na impressão 3D?',
        a: 'Para vendas em marketplaces (Mercado Livre, Shopee) ou sob encomenda, o padrão saudável é trabalhar com 30% a 50% de margem líquida real já descontando taxas da plataforma (12%–18%), impostos (MEI/Simples) e reserva de falhas.',
      },
      {
        q: 'Quanto uma impressora 3D gasta de energia por hora?',
        a: 'Uma impressora FDM moderna como Bambu Lab A1 ou Ender-3 V3 consome em média 0,095 a 0,155 kWh por hora após aquecer a mesa — cerca de R$ 0,09 a R$ 0,15 por hora com tarifa de R$ 0,95/kWh. Impressoras de resina SLA gastam ainda menos (0,055 a 0,075 kWh/h).',
      },
      {
        q: 'Qual a diferença de custo entre imprimir em FDM (filamento) e SLA (resina)?',
        a: 'O filamento FDM (PLA/PETG a R$ 100–115/kg) tem custo menor por grama e quase não exige pós-processamento químico, sendo ideal para suportes, vasos, organizadores e peças grandes. A resina SLA (R$ 140–175/L) exige lavagem com álcool isopropílico, cura UV e troca de filme FEP, mas entrega detalhes microscópicos para miniaturas e joias com maior valor agregado.',
      },
      {
        q: 'Impressoras multicoloridas (AMS / CFS / ACE) gastam mais material?',
        a: 'Sim. Sistemas de troca automática de filamento geram purga (poop) e torre de limpeza a cada troca de cor, podendo aumentar o consumo de material em 5% a 20% dependendo do número de trocas por camada.',
      },
      {
        q: 'Por que incluir taxa de falha e depreciação no orçamento?',
        a: 'Mesmo em impressoras calibradas, ocorrem quedas de energia, entupimentos e descolamento de peças. Reservar 5% a 10% para falhas e diluir o valor da máquina em 2.500–4.500 horas garante que o negócio se pague e consiga repor equipamentos.',
      },
      {
        q: 'Vale a pena dar 15% ou 20% de desconto em pedidos no atacado?',
        a: 'Só se a sua margem líquida inicial comportar o desconto sem cruzar o ponto de equilíbrio. Em lotes maiores, você dilui o tempo de acabamento e embalagem, mas taxas de marketplace e impostos continuam incidindo sobre o valor final.',
      },
      {
        q: 'Qual o melhor filamento para peças funcionais ou que ficam no sol?',
        a: 'Para peças externas, automotivas ou expostas ao calor/sol, prefira ASA ou ABS (suportam até ~90–100°C). O PETG é excelente para uso interno resistente e contato com umidade, enquanto o PLA é indicado para decoração e action figures longe do calor.',
      },
      {
        q: 'Como calcular o custo da hora de impressão na depreciação da máquina?',
        a: 'Divida o valor pago na impressora pela vida útil estimada em horas (ex: R$ 2.900 ÷ 3.500h = R$ 0,83/h) e some a manutenção preventiva (bicos, correias, placa PEI). Isso garante caixa para reposição de peças e troca futura da máquina.',
      },
      {
        q: 'Quanto cobrar de mão de obra e pós-processamento na impressão 3D?',
        a: 'Defina o valor da sua hora técnica (ex: R$ 35 a R$ 60/h) e multiplique pelo tempo real gasto removendo suportes, lixando, lavando/curando (no caso de resina), pintando e embalando o pedido.',
      },
      {
        q: 'Onde vender peças 3D na internet com maior lucro?',
        a: 'Marketplaces como Mercado Livre e Shopee trazem tráfego rápido (com taxas de 12% a 18%), enquanto vendas diretas via Instagram, WhatsApp, loja própria e encomendas B2B (brindes e peças de reposição) eliminam a comissão do marketplace e aumentam a margem líquida.',
      },
    ],
    popularSearches: [
      { to: '/preco-de-venda', label: 'Preço de Venda e Markup' },
      { to: '/como-ganhar-dinheiro-na-internet', label: 'Ganhar Dinheiro na Internet' },
      { to: '/como-ganhar-renda-extra', label: 'Ideias de Renda Extra' },
      { to: '/consumo-energia', label: 'Simulador de Consumo de Energia' },
    ],
  },
  'financiamento-price-sac': {
    title: 'Tabela SAC vs. Tabela Price: Qual Escolher?',
    summary:
      'Ambos os sistemas amortizam o saldo devedor mês a mês e permitem amortização extraordinária a qualquer momento — a diferença está no ritmo de amortização, no valor da parcela inicial e na capacidade de aprovação pela renda.',
    bullets: [
      'SAC: amortização constante desde a 1ª parcela, fazendo o saldo devedor cair mais rápido e gerando menos juros totais (porém exige renda maior na aprovação pela parcela inicial mais alta).',
      'Price: parcela fixa com amortização inicial menor que cresce ao longo do tempo — para a mesma renda mensal, costuma aprovar um valor financiado maior do que na SAC.',
      'Amortização extraordinária: tanto na SAC quanto na Price é possível antecipar valores extras (com FGTS ou recursos próprios) para abater diretamente o saldo devedor e eliminar juros futuros.',
    ],
    faqs: [
      {
        q: 'Por que a Tabela SAC paga menos juros no total do financiamento?',
        a: 'Porque na SAC você amortiza o mesmo valor da dívida desde a primeira parcela, fazendo o saldo devedor (base dos juros) cair mais rápido do que na Tabela Price.',
      },
      {
        q: 'Vale a pena amortizar parcelas usando o FGTS ou 13º?',
        a: 'Sim, amortizar reduz diretamente o saldo devedor principal e elimina os juros compostos que seriam cobrados sobre aquele valor até o fim do contrato.',
      },
      {
        q: 'Na amortização extraordinária, é melhor reduzir o prazo ou o valor da parcela?',
        a: 'Financeiramente, reduzir o prazo costuma gerar maior economia total de juros, pois encurta o número de meses em que a taxa incide. Reduzir a parcela ajuda quando a prioridade é aliviar o orçamento mensal.',
      },
    ],
    popularSearches: [
      { to: '/financiamento-imobiliario', label: 'Financiamento Imobiliário' },
      { to: '/minha-casa-minha-vida', label: 'Minha Casa Minha Vida' },
      { to: '/financiamento-veiculo', label: 'Financiamento de Veículo' },
      { to: '/portabilidade-consignado', label: 'Portabilidade de Consignado' },
    ],
  },
  'rendimento-poupanca': {
    title: 'Regra Atual da Poupança (Selic > 8,5% vs. ≤ 8,5%)',
    summary:
      'A caderneta de poupança é isenta de IR para pessoa física, mas seu rendimento segue regra fixa do Banco Central.',
    bullets: [
      'Com Selic acima de 8,5% ao ano: rende 0,5% ao mês + Taxa Referencial (TR).',
      'Com Selic igual ou menor que 8,5% ao ano: rende 70% da Selic + TR.',
      'Aniversário da poupança: o rendimento só é creditado na data de aniversário mensal do depósito.',
    ],
    faqs: [
      {
        q: 'Se eu sacar antes do aniversário da poupança, perco o rendimento do mês?',
        a: 'Sim. Na poupança tradicional, valores sacados antes da data de aniversário mensal não recebem o rendimento daquele ciclo.',
      },
      {
        q: 'Poupança rende mais que CDB 100% do CDI ou Tesouro Selic?',
        a: 'Em cenários de Selic acima de 8,5% ao ano, CDBs a 100% do CDI e Tesouro Selic costumam render mais do que a poupança, mesmo após o desconto do IR.',
      },
    ],
    popularSearches: [
      { to: '/simulador-cdb-lci', label: 'Comparar com CDB e LCI/LCA' },
      { to: '/juros-compostos', label: 'Simulador de Juros Compostos' },
      { to: '/reserva-emergencia', label: 'Calcular Reserva de Emergência' },
      { to: '/correcao-ipca', label: 'Correção pela Inflação (IPCA)' },
    ],
  },
  'simulador-ipva': {
    title: 'Como Calcular o IPVA e Desconto de Cota Única',
    summary:
      'O IPVA é um imposto estadual calculado sobre o valor venal do veículo na tabela FIPE.',
    bullets: [
      'Alíquotas médias: entre 1,5% e 4% para carros de passeio, variando conforme o estado.',
      'Cota única: muitos estados oferecem desconto de 3% a 10% para pagamento à vista em janeiro.',
      'Isenções: veículos antigos (10 a 20+ anos, dependendo da UF) e PCD têm regras próprias.',
    ],
    faqs: [
      {
        q: 'Vale a pena pagar o IPVA à vista com desconto ou parcelar?',
        a: 'Se o desconto da cota única for de 3% ou mais frente ao parcelamento em 3 a 5 vezes, pagar à vista geralmente supera o rendimento líquido de aplicações conservadoras no mesmo curto prazo.',
      },
      {
        q: 'Como é definida a alíquota do IPVA?',
        a: 'Cada estado define sua própria alíquota sobre o valor venal da Tabela FIPE, variando conforme o tipo de veículo (carro, moto, utilitário, elétrico ou frota).',
      },
    ],
    popularSearches: [
      { to: '/financiamento-veiculo', label: 'Simulador Financiamento de Veículo' },
      { to: '/alcool-ou-gasolina', label: 'Álcool ou Gasolina' },
      { to: '/lucro-motorista-app', label: 'Lucro Motorista de App' },
      { to: '/vista-ou-parcelado', label: 'À Vista ou Parcelado' },
    ],
  },
  'dias-entre-datas': {
    title: 'Contagem de Dias Corridos e Dias Úteis',
    summary:
      'Útil para calcular prazos contratuais, aviso prévio, férias, vencimentos e contagem regressiva.',
    bullets: [
      'Dias corridos incluem sábados, domingos e feriados.',
      'Dias úteis consideram apenas segunda a sexta-feira (excluindo finais de semana).',
      'Prazos processuais e trabalhistas costumam excluir o dia do início e incluir o do vencimento.',
    ],
    faqs: [
      {
        q: 'Qual a diferença entre dias úteis e dias corridos?',
        a: 'Dias corridos contabilizam todos os dias do calendário. Dias úteis excluem sábados, domingos e feriados aplicáveis.',
      },
      {
        q: 'Como calcular prazo de aviso prévio ou férias entre datas?',
        a: 'Informe a data inicial e a data final no simulador para ver instantaneamente o total exato em dias corridos, dias úteis, semanas e meses.',
      },
    ],
    popularSearches: [
      { to: '/feriados-nacionais', label: 'Feriados Nacionais 2026' },
      { to: '/dia-da-semana', label: 'Descobrir Dia da Semana' },
      { to: '/calculadora-idade', label: 'Calculadora de Idade Exata' },
      { to: '/calendario-trabalhista', label: 'Calendário Trabalhista CLT' },
    ],
  },
  'salario-anual': {
    title: 'Visão Anual da Remuneração CLT (12 Salários + 13º + 1/3 Férias)',
    summary:
      'Somar todos os ganhos anuais revela sua remuneração real e facilita comparar propostas CLT vs. PJ.',
    bullets: [
      'Inclui 12 salários líquidos mensais + 13º salário líquido + adicional de 1/3 de férias.',
      'O FGTS (8% ao mês) também compõe seu patrimônio anual, embora fique retido na conta vinculada.',
      'Benefícios como VA/VR e plano de saúde aumentam significativamente o pacote anual.',
    ],
    faqs: [
      {
        q: 'Quantos salários um trabalhador CLT ganha por ano na prática?',
        a: 'Considerando 12 meses + 13º salário + 1/3 constitucional de férias (além de 8% mensais de FGTS), o pacote CLT equivale a aproximadamente 13,33 salários diretos mais cerca de 1,07 salário em FGTS.',
      },
      {
        q: 'Por que calcular o salário anual antes de aceitar vaga PJ?',
        a: 'Porque o PJ geralmente não recebe 13º salário, férias remuneradas com 1/3 nem FGTS — comparar no horizonte anual evita prejuízos.',
      },
    ],
    popularSearches: [
      { to: '/comparar', label: 'Comparador CLT vs PJ 2026' },
      { to: '/', label: 'Salário Líquido Mensal' },
      { to: '/decimo-terceiro', label: 'Simulador de 13º Salário' },
      { to: '/ferias', label: 'Simulador de Férias' },
    ],
  },
  porcentagem: {
    title: 'Cálculos de Porcentagem no Dia a Dia',
    summary:
      'Calcule rapidamente X% de um valor, variação percentual entre dois números ou acréscimos/descontos.',
    bullets: [
      'Desconto: Valor × (1 - taxa/100).',
      'Acréscimo: Valor × (1 + taxa/100).',
      'Variação percentual: ((Valor Final - Valor Inicial) / Valor Inicial) × 100.',
    ],
    faqs: [
      {
        q: 'Como calcular quanto um valor subiu ou caiu em porcentagem?',
        a: 'Subtraia o valor inicial do valor final, divida o resultado pelo valor inicial e multiplique por 100.',
      },
      {
        q: 'Aumentar 10% e depois descontar 10% volta ao mesmo valor?',
        a: 'Não! Se você tem 100 e soma 10%, vai para 110. Ao tirar 10% de 110 (que é 11), o resultado final será 99.',
      },
      {
        q: 'Como calcular X% de um valor de cabeça, sem calculadora?',
        a: 'Ache 10% dividindo o valor por 10 e 1% dividindo por 100, depois some as partes. Exemplo: 15% de R$ 800 = 10% (R$ 80) + 5% (metade de 10%, R$ 40) = R$ 120.',
      },
      {
        q: 'Como descobrir o valor original de um produto antes do desconto?',
        a: 'Divida o valor pago por (1 − taxa de desconto). Exemplo: pagou R$ 680 após 15% de desconto → 680 ÷ 0,85 = R$ 800,00 de preço original, com R$ 120,00 de economia.',
      },
      {
        q: 'Por que dois descontos de 10% seguidos não dão 20% de desconto?',
        a: 'Porque o segundo desconto incide sobre o valor já reduzido. Dois descontos de 10% equivalem a 0,90 × 0,90 = 0,81, ou seja, 19% de desconto total — e não 20%.',
      },
      {
        q: 'Como calcular a variação percentual quando o valor cai?',
        a: 'Use a mesma fórmula: ((valor final − valor inicial) ÷ valor inicial) × 100. O resultado sai negativo. Exemplo: de R$ 1.500 para R$ 1.200 → (1.200 − 1.500) ÷ 1.500 × 100 = −20%.',
      },
      {
        q: 'Qual a diferença entre ponto percentual e porcentagem?',
        a: 'Ponto percentual é a diferença simples entre dois percentuais; variação percentual é a mudança relativa. Exemplo: subir de 10% para 12% é +2 pontos percentuais, mas +20% em termos relativos (2 ÷ 10 × 100).',
      },
      {
        q: 'Como calcular quantos por cento um valor representa de outro?',
        a: 'Divida a parte pelo total e multiplique por 100. Exemplo: R$ 30 em R$ 240 → 30 ÷ 240 × 100 = 12,5%.',
      },
      {
        q: 'A calculadora de porcentagem serve para calcular reajuste salarial?',
        a: 'Sim. Multiplique o salário atual por (1 + percentual ÷ 100). Exemplo: salário de R$ 3.200 com reajuste de 7,5% → 3.200 × 1,075 = R$ 3.440,00 (aumento de R$ 240,00). Para simular o líquido após o reajuste, use o Simulador de Aumento Salarial.',
      },
      {
        q: 'Como arredondar o resultado de um cálculo de porcentagem?',
        a: 'Calcule com o valor exato e arredonde só o resultado final para 2 casas decimais (centavos). Exemplo: 12% de R$ 250 = R$ 30,00 exatos; já 10% de R$ 899 = R$ 89,90. Arredondar no meio da conta acumula erro.',
      },
    ],
    popularSearches: [
      { to: '/calculadora-desconto', label: 'Calculadora de Desconto' },
      { to: '/regra-de-tres', label: 'Regra de Três Simples' },
      { to: '/reajuste-salarial', label: 'Simulador de Aumento Salarial' },
      { to: '/preco-de-venda', label: 'Preço de Venda e Margem' },
    ],
  },
  'juros-simples': {
    title: 'Juros Simples: Fórmula e Aplicações',
    summary:
      'Nos juros simples, a taxa incide sempre sobre o capital inicial, sem capitalização sobre juros anteriores.',
    bullets: [
      'Fórmula: J = C × i × t (Juros = Capital × Taxa × Tempo).',
      'Comum em cálculos de atraso de boletos, multas contratuais curtas e operações de curto prazo.',
    ],
    faqs: [
      {
        q: 'Onde os juros simples são mais usados na prática?',
        a: 'Em multas de mora diária em boletos bancários (ex.: 1% ao mês pro-rata), notas promissórias curtas e problemas financeiros básicos.',
      },
      {
        q: 'Juros simples rendem menos que juros compostos?',
        a: 'Para períodos maiores que 1 ciclo (ex.: acima de 1 mês em taxa mensal), os juros compostos sempre crescem mais rápido do que os juros simples.',
      },
    ],
    popularSearches: [
      { to: '/juros-compostos', label: 'Calculadora de Juros Compostos' },
      { to: '/conversor-juros', label: 'Conversor de Taxas de Juros' },
      { to: '/porcentagem', label: 'Calculadora de Porcentagem' },
      { to: '/vista-ou-parcelado', label: 'À Vista ou Parcelado' },
    ],
  },
  'alcool-ou-gasolina': {
    title: 'Regra dos 70%: Álcool (Etanol) ou Gasolina?',
    summary:
      'O etanol tem menor poder calorífico que a gasolina; por isso, em média rende cerca de 70% da autonomia.',
    bullets: [
      'Se Preço do Etanol ÷ Preço da Gasolina ≤ 0,70, o etanol costuma ser mais vantajoso.',
      'Carros flex modernos podem ter eficiência real de etanol entre 68% e 75% conforme o motor.',
    ],
    faqs: [
      {
        q: 'Por que se usa a regra dos 70% entre álcool e gasolina?',
        a: 'Porque um carro flex consome em média cerca de 30% a mais de volume de etanol do que de gasolina para rodar a mesma distância.',
      },
      {
        q: 'E se eu souber o consumo exato do meu carro na cidade/estrada?',
        a: 'Dividindo o preço do combustível pelo consumo em km/L de cada um no seu próprio veículo, você descobre o custo exato por quilômetro rodado.',
      },
      {
        q: 'Se a gasolina custa R$ 6,00, até quanto vale a pena abastecer com etanol?',
        a: 'Pela regra padrão de 70%, se a gasolina estiver a R$ 6,00/L, o etanol compensa quando custar até R$ 4,20/L (6,00 × 0,70). Em carros modernos mais eficientes com etanol, esse limite pode chegar a 73%–75%.',
      },
    ],
    popularSearches: [
      { to: '/lucro-motorista-app', label: 'Lucro Motorista de App' },
      { to: '/simulador-ipva', label: 'Simulador de IPVA' },
      { to: '/financiamento-veiculo', label: 'Financiamento de Veículo' },
      { to: '/orcamento-pessoal', label: 'Orçamento Pessoal' },
    ],
  },
  'regra-de-tres': {
    title: 'Regra de Três Simples: Direta e Inversa',
    summary:
      'Método prático para encontrar um valor desconhecido a partir de três valores proporcionais.',
    bullets: [
      'Diretamente proporcional: quando uma grandeza aumenta, a outra também aumenta.',
      'Inversamente proporcional: quando uma grandeza aumenta, a outra diminui na mesma razão.',
    ],
    faqs: [
      {
        q: 'Quando usar regra de três direta vs. inversa?',
        a: 'Use direta quando mais quantidade gera mais resultado (ex.: mais horas, maior salário). Use inversa quando mais recurso reduz o tempo (ex.: mais trabalhadores concluem uma tarefa em menos dias).',
      },
      {
        q: 'Posso usar regra de três para proporção de receitas e comissões?',
        a: 'Sim, ela é ideal para escalar quantidades em receitas, calcular proporções financeiras e converter escalas.',
      },
    ],
    popularSearches: [
      { to: '/porcentagem', label: 'Calculadora de Porcentagem' },
      { to: '/calculadora-desconto', label: 'Calculadora de Desconto' },
      { to: '/preco-de-venda', label: 'Margem e Preço de Venda' },
      { to: '/horas-trabalhadas', label: 'Calculadora de Horas Trabalhadas' },
    ],
  },
  'consumo-energia': {
    title: 'Cálculo de Consumo de Energia Elétrica (kWh) e Bandeiras ANEEL',
    summary:
      'Estime o gasto mensal na conta de luz considerando potência em Watts, horas de uso, tarifa e bandeira tarifária.',
    bullets: [
      'Fórmula: Consumo (kWh) = (Potência em W × Horas por dia × Dias) ÷ 1.000.',
      'Bandeiras ANEEL: Verde (R$ 0), Amarela (+R$ 0,01885/kWh), Vermelha 1 (+R$ 0,04463/kWh) e Vermelha 2 (+R$ 0,07877/kWh).',
      'Considere também a taxa de iluminação pública (CIP/COSIP) no modo avançado.',
    ],
    faqs: [
      {
        q: 'Quais aparelhos mais pesam na conta de energia residencial?',
        a: 'Chuveiro elétrico, ar-condicionado, secadora de roupas, ferro de passar e geladeira antiga lideram o consumo mensal em kWh.',
      },
      {
        q: 'Como a bandeira tarifária afeta o valor do kWh?',
        a: 'As bandeiras amarela e vermelha adicionam uma taxa extra a cada kWh consumido no mês conforme as condições de geração das usinas no país.',
      },
      {
        q: 'Quanto custa deixar o ar-condicionado ligado 8 horas por noite no mês?',
        a: 'Um split Inverter de 9.000 a 12.000 BTUs consome em média 0,6 a 0,9 kWh por hora. Ligado 8h/dia por 30 dias (cerca de 144 a 216 kWh/mês), custa entre R$ 115 e R$ 173 na conta de luz considerando tarifa média de R$ 0,80/kWh.',
      },
    ],
    popularSearches: [
      { to: '/ar-condicionado', label: 'Cálculo de BTUs Ar-Condicionado' },
      { to: '/orcamento-pessoal', label: 'Planejador de Orçamento Mensal' },
      { to: '/porcentagem', label: 'Calculadora de Porcentagem' },
      { to: '/vista-ou-parcelado', label: 'Eletrodoméstico à Vista ou Parcelado' },
    ],
  },
  cashback: {
    title: 'Simulador de Cashback e Retorno Real nas Compras',
    summary:
      'Calcule quanto volta para sua conta em reais e descubra o preço líquido efetivo após o cashback.',
    bullets: [
      'Compare se um desconto direto à vista vale mais do que comprar pelo preço cheio com cashback.',
      'Verifique se o cashback exige compra no cartão específico ou gera saldo livre para saque.',
    ],
    faqs: [
      {
        q: 'O que vale mais a pena: 10% de desconto à vista ou 10% de cashback?',
        a: 'O desconto à vista reduz imediatamente o valor pago e não fica preso em carteira digital. Se o percentual for igual, o desconto direto quase sempre vence.',
      },
      {
        q: 'Cashback paga Imposto de Renda?',
        a: 'Em geral, programas de fidelidade e cashback sobre compras de consumo próprio são tratados como devolução/desconto comercial, salvo regras específicas de bonificação.',
      },
      {
        q: 'Cashback é dinheiro de verdade ou só desconto na próxima compra?',
        a: 'Depende do programa. O cashback em dinheiro livre pode ser sacado via Pix ou usado como você quiser; já o crédito preso só vale dentro da mesma loja ou carteira digital e pode exigir uma segunda compra. Confira as regras do seu programa antes de comparar percentuais.',
      },
      {
        q: 'O que é o teto de cashback e como ele muda o retorno real?',
        a: 'É o valor máximo em reais que o programa devolve por compra ou por mês. Exemplo: 8% sobre R$ 1.500 daria R$ 120, mas com teto de R$ 100 você recebe só R$ 100 — um retorno real de 6,67%, e não 8%.',
      },
      {
        q: 'O cashback expira se eu não usar?',
        a: 'Pode expirar, dependendo do programa: alguns saldos valem por 30, 90 ou 180 dias, outros não expiram. O prazo, o valor mínimo para resgate e as condições de uso variam de um programa para outro — confira as regras do seu cartão ou aplicativo.',
      },
      {
        q: 'Vale a pena pagar mais caro em uma loja só porque o cashback é maior?',
        a: 'Quase nunca. Compare o preço efetivo (preço − cashback) entre as lojas. Exemplo: pagar R$ 2.000 com 10% de cashback preso sai por R$ 1.800 efetivos, mas se outra loja vende o mesmo produto por R$ 1.840 no Pix, o Pix vence — e o dinheiro fica livre.',
      },
      {
        q: 'Cashback em compra parcelada volta sobre o valor total ou por parcela?',
        a: 'Varia conforme o programa: alguns creditam o cashback sobre o valor total da compra, outros liberam o retorno aos poucos, conforme cada parcela é paga. Confira as regras do seu cartão para saber quando o valor cai e se há teto por fatura.',
      },
      {
        q: 'Quanto rende 1% de cashback por mês no fim de um ano?',
        a: 'Com R$ 3.000 de gastos por mês no cartão, 1% devolve R$ 30 por mês, ou R$ 360 em 12 meses — desde que não haja teto mensal limitando o retorno. Percentuais pequenos só pesam quando o gasto mensal é alto e constante.',
      },
      {
        q: 'Como saber se o desconto à vista vale mais do que o cashback no cartão?',
        a: 'Compare o preço líquido final das duas opções. Exemplo: produto de R$ 2.000 com 8% de desconto no Pix sai por R$ 1.840 na hora; com 10% de cashback preso, o custo efetivo é R$ 1.800, mas o dinheiro fica preso. Se o cashback for livre, ele vence; se for preso, o Pix costuma valer mais.',
      },
      {
        q: 'Por que o cashback demora para cair na conta?',
        a: 'O programa costuma aguardar a confirmação do pagamento e, em compras online, o prazo de entrega ou de troca antes de liberar o retorno — é uma proteção contra cancelamentos e fraudes. O prazo varia por programa e por loja; se passar do prazo informado nas regras, fale com o suporte do programa.',
      },
    ],
    popularSearches: [
      { to: '/melhores-cartoes-credito', label: 'Melhores Cartões de Crédito' },
      { to: '/calculadora-desconto', label: 'Calculadora de Desconto' },
      { to: '/vista-ou-parcelado', label: 'Comprar à Vista ou Parcelado' },
      { to: '/porcentagem', label: 'Calculadora de Porcentagem' },
    ],
  },
  'calculadora-idade': {
    title: 'Calculadora de Idade Exata em Anos, Meses e Dias',
    summary:
      'Descubra sua idade exata hoje ou em qualquer data futura e veja quantos dias faltam para o próximo aniversário.',
    bullets: [
      'Considera anos bissextos e a quantidade exata de dias de cada mês.',
      'Útil para conferir prazos previdenciários, concursos públicos, aposentadoria e documentos.',
    ],
    faqs: [
      {
        q: 'A calculadora considera anos bissextos?',
        a: 'Sim, o cálculo utiliza datas completas do calendário gregoriano, contabilizando automaticamente 29 de fevereiro nos anos bissextos.',
      },
      {
        q: 'Posso calcular a idade em uma data futura específica?',
        a: 'Sim, basta ajustar a data de referência para saber quantos anos, meses e dias você terá em qualquer data futura.',
      },
    ],
    popularSearches: [
      { to: '/dias-entre-datas', label: 'Dias Entre Datas' },
      { to: '/dia-da-semana', label: 'Descobrir Dia da Semana' },
      { to: '/feriados-nacionais', label: 'Feriados Nacionais 2026' },
      { to: '/calculadora-imc', label: 'Calculadora de IMC' },
    ],
  },
  'melhores-cartoes-credito': {
    title: 'Comparativo de Cartões de Crédito: Pontos, Milhas e Cashback',
    summary:
      'Avalie anuidade, exigência de renda/investimento, pontuação por dólar ou cashback de acordo com seu gasto mensal.',
    bullets: [
      'Gastos baixos/médios: cartões sem anuidade com cashback costumam render mais que programas de milhas.',
      'Gastos altos ou viagens frequentes: milhas + salas VIP podem superar a anuidade quando isenta por meta de fatura.',
    ],
    faqs: [
      {
        q: 'Como saber se a anuidade de um cartão vale a pena?',
        a: 'Some o valor em reais das milhas ou cashback gerados por ano e compare com o custo anual da tarifa; muitas instituições isentam a anuidade atingindo meta mensal na fatura.',
      },
      {
        q: 'Cartão consignado tem juros menores que o rotativo comum?',
        a: 'Sim, cartões consignados (INSS, servidor ou CLT autorizado) possuem teto de juros bem inferior ao cartão de crédito tradicional.',
      },
    ],
    popularSearches: [
      { to: '/cashback', label: 'Calculadora de Cashback' },
      { to: '/vista-ou-parcelado', label: 'À Vista ou Parcelado' },
      { to: '/orcamento-pessoal', label: 'Orçamento Pessoal' },
      { to: '/consignado', label: 'Margem Cartão Consignado 5%' },
    ],
  },
  'ar-condicionado': {
    title: 'Cálculo de BTUs para Ar-Condicionado por Ambiente',
    summary:
      'Dimensione corretamente a capacidade em BTUs conforme metragem, número de pessoas, eletrônicos e incidência solar.',
    bullets: [
      'Regra base: cerca de 600 BTUs por m² (ou 800 BTUs/m² se houver sol direto à tarde).',
      'Adicione +600 BTUs para cada pessoa extra e +600 BTUs por equipamento eletrônico relevante.',
      'Aparelhos Inverter reduzem o consumo de energia elétrica mantendo a temperatura estável.',
    ],
    faqs: [
      {
        q: 'O que acontece se eu comprar um ar-condicionado com menos BTUs que o ideal?',
        a: 'O compressor trabalha no máximo o tempo todo sem atingir a temperatura desejada, aumentando muito a conta de luz e reduzindo a vida útil do aparelho.',
      },
      {
        q: 'Quanto um ar-condicionado de 9.000 ou 12.000 BTUs gasta por mês?',
        a: 'Você pode pegar a potência em Watts da etiqueta Procel e simular o custo exato em reais na nossa Calculadora de Consumo de Energia.',
      },
      {
        q: 'Quantos BTUs preciso para um quarto de 15m² ou 20m²?',
        a: 'Para 15m² com 1 ou 2 pessoas e pouca incidência de sol, 9.000 BTUs atendem bem; se bater sol forte à tarde ou houver mais eletrônicos, suba para 12.000 BTUs. Para 20m², recomenda-se de 12.000 a 15.000 BTUs.',
      },
    ],
    popularSearches: [
      { to: '/consumo-energia', label: 'Custo Mensal na Conta de Luz (kWh)' },
      { to: '/vista-ou-parcelado', label: 'Comprar à Vista ou Parcelado' },
      { to: '/calculadora-desconto', label: 'Calculadora de Desconto' },
      { to: '/orcamento-pessoal', label: 'Orçamento Pessoal' },
    ],
  },
  'calculadora-imc': {
    title: 'Índice de Massa Corporal (IMC) — Classificação OMS',
    summary:
      'O IMC relaciona peso e altura (Peso ÷ Altura²) como indicador inicial de estado nutricional.',
    bullets: [
      'Abaixo de 18,5: Abaixo do peso | 18,5 a 24,9: Peso normal.',
      '25,0 a 29,9: Sobrepeso | 30,0 ou mais: Obesidade (Graus I, II e III).',
      'Não substitui avaliação médica ou exame de composição corporal (massa magra vs. gordura).',
    ],
    faqs: [
      {
        q: 'Qual a fórmula usada para calcular o IMC?',
        a: 'Divide-se o peso em quilogramas pela altura em metros elevada ao quadrado: IMC = Peso ÷ (Altura × Altura).',
      },
      {
        q: 'Atletas com muita massa muscular podem ter IMC alto?',
        a: 'Sim. Como o músculo pesa mais que a gordura, o IMC sozinho não diferencia massa magra de gordura corporal.',
      },
      {
        q: 'Qual é o IMC ideal para idosos (acima de 60 anos)?',
        a: 'Pelo critério de Lipschitz adotado para pessoas com 60 anos ou mais, a faixa eutrófica (peso adequado) fica entre 22,0 e 27,0 kg/m² — diferente do padrão adulto de 18,5 a 24,9 kg/m².',
      },
    ],
    popularSearches: [
      { to: '/calculadora-idade', label: 'Calculadora de Idade Exata' },
      { to: '/dias-entre-datas', label: 'Contador de Dias para Metas' },
      { to: '/porcentagem', label: 'Calculadora de Porcentagem' },
      { to: '/orcamento-pessoal', label: 'Orçamento Saúde e Academia' },
    ],
  },
  'simulador-cdb-lci': {
    title: 'CDB vs. LCI/LCA: Como Comparar Rendimentos Líquidos',
    summary:
      'O CDB paga Imposto de Renda regressivo (22,5% a 15%), enquanto LCI e LCA são isentos de IR para pessoa física.',
    bullets: [
      'Tabela regressiva de IR (CDB/Tesouro): 22,5% (até 180d), 20% (181-360d), 17,5% (361-720d) e 15% (acima de 720d).',
      'Uma LCI a 85% do CDI pode render mais líquido que um CDB a 100% do CDI dependendo do prazo.',
    ],
    faqs: [
      {
        q: 'LCI e LCA têm garantia do FGC?',
        a: 'Sim, assim como o CDB e a poupança, LCI e LCA contam com garantia do Fundo Garantidor de Créditos (FGC) até R$ 250 mil por CPF e instituição financeira.',
      },
      {
        q: 'Qual a diferença de liquidez entre CDB e LCI/LCA?',
        a: 'CDBs de liquidez diária permitem resgate a qualquer momento; já LCIs e LCAs possuem prazo mínimo legal de carência (ex.: 9 ou 12 meses conforme regras vigentes) antes do resgate.',
      },
      {
        q: 'Quanto rende R$ 10.000 em um CDB a 100% do CDI por mês e por ano?',
        a: 'Com a Selic/CDI em torno de 11% a 13% ao ano, R$ 10.000,00 em CDB 100% do CDI rendem aproximadamente R$ 85 a R$ 100 brutos por mês (ou cerca de R$ 850 a R$ 1.050 líquidos no primeiro ano após o IR regressivo).',
      },
    ],
    popularSearches: [
      { to: '/rendimento-poupanca', label: 'Comparar com Poupança' },
      { to: '/juros-compostos', label: 'Simulador de Juros Compostos' },
      { to: '/reserva-emergencia', label: 'Onde Deixar Reserva de Emergência' },
      { to: '/correcao-ipca', label: 'Ganho Real Acima do IPCA' },
    ],
  },
  'calculadora-desconto': {
    title: 'Calculadora de Desconto Comercial e Preço Final',
    summary:
      'Descubra rapidamente quanto você economiza em reais e qual o valor final com descontos percentuais ou progressivos.',
    bullets: [
      'Fórmula do preço final: Preço Original × (1 - Desconto% ÷ 100).',
      'Útil para compras à vista, negociação de dívidas, Black Friday e margem comercial.',
    ],
    faqs: [
      {
        q: 'Como aplicar dois descontos sucessivos (ex.: 10% + 10%)?',
        a: 'Descontos sucessivos não se somam diretamente: 10% + 10% equivale a 19% de desconto total sobre o valor original (0,90 × 0,90 = 0,81).',
      },
      {
        q: 'Como saber o percentual de desconto que foi dado na loja?',
        a: 'Divida o valor economizado pelo preço original e multiplique por 100.',
      },
    ],
    popularSearches: [
      { to: '/porcentagem', label: 'Calculadora de Porcentagem' },
      { to: '/vista-ou-parcelado', label: 'Desconto à Vista ou Parcelado' },
      { to: '/cashback', label: 'Calculadora de Cashback' },
      { to: '/preco-de-venda', label: 'Formação de Preço de Venda' },
    ],
  },
  'conversor-juros': {
    title: 'Conversor de Taxa de Juros: Mensal para Anual e Vice-Versa',
    summary:
      'Converta juros compostos usando equivalência exponencial exata, evitando o erro comum de multiplicar por 12.',
    bullets: [
      'Mensal para Anual: (1 + taxa_mensal)^12 - 1.',
      'Anual para Mensal: (1 + taxa_anual)^(1/12) - 1.',
      '1% ao mês em juros compostos equivale a 12,68% ao ano (e não 12%).',
    ],
    faqs: [
      {
        q: 'Por que 2% ao mês não é 24% ao ano?',
        a: 'Porque na capitalização composta os juros acumulam mês a mês: (1 + 0,02)^12 - 1 = 26,82% ao ano.',
      },
      {
        q: 'Posso usar para comparar financiamentos e empréstimos?',
        a: 'Sim! Muitos contratos divulgam a taxa anual e outros a mensal — converter para a mesma base garante comparação justa.',
      },
    ],
    popularSearches: [
      { to: '/portabilidade-consignado', label: 'Portabilidade de Consignado' },
      { to: '/juros-compostos', label: 'Simulador de Juros Compostos' },
      { to: '/financiamento-price-sac', label: 'Tabela Price vs SAC' },
      { to: '/simulador-cdb-lci', label: 'Simulador CDB e LCI' },
    ],
  },
  'minha-casa-minha-vida': {
    title: 'Faixas, Juros e Subsídios do Minha Casa, Minha Vida',
    summary:
      'O programa habitacional oferece prazos de até 420 meses (35 anos), taxas de juros reduzidas e subsídio nas faixas de menor renda conforme a renda familiar bruta mensal.',
    bullets: [
      'Faixas 1 e 2 (até R$ 5.000): menores taxas de juros do programa e possibilidade de subsídio direto do governo + uso do FGTS na entrada.',
      'Faixa 3 (até R$ 9.600) e Faixa 4 — Classe Média (até R$ 13.000): sem subsídio, mas com taxas abaixo do mercado tradicional e imóveis de até R$ 400 mil (Faixa 3) ou R$ 600 mil (Faixa 4).',
      'Comprometimento de renda: os encargos totais (parcela + seguros) são limitados a 30% da renda familiar bruta mensal (Lei 8.692/1993); na prática, a parcela sozinha fica em até cerca de 25% da renda.',
    ],
    faqs: [
      {
        q: 'Posso usar meu FGTS para dar entrada no Minha Casa, Minha Vida?',
        a: 'Sim, atendendo aos requisitos do programa (como ter ao menos 3 anos de trabalho sob regime do FGTS, mesmo em períodos descontínuos, e não possuir outro imóvel residencial na mesma cidade).',
      },
      {
        q: 'O subsídio precisa ser devolvido depois?',
        a: 'Não. O subsídio concedido nas Faixas 1 e 2 reduz diretamente o valor financiado do imóvel e não precisa ser devolvido ao governo.',
      },
      {
        q: 'Qual a renda máxima e o prazo do Minha Casa, Minha Vida?',
        a: 'O programa urbano atende quatro faixas de renda bruta familiar mensal: Faixa 1 até R$ 3.200, Faixa 2 de R$ 3.200,01 a R$ 5.000, Faixa 3 de R$ 5.000,01 a R$ 9.600 e Faixa 4 (Classe Média) de R$ 9.600,01 a R$ 13.000, com prazo de financiamento de até 420 meses (35 anos), conforme regras da Caixa/Ministério das Cidades (Portaria MCID nº 333/2026).',
      },
    ],
    popularSearches: [
      { to: '/financiamento-imobiliario', label: 'Simulador Imobiliário Completo' },
      { to: '/financiamento-price-sac', label: 'Comparar SAC vs Price' },
      { to: '/fgts', label: 'Consultar Projeção de FGTS' },
      { to: '/', label: 'Calcular Salário Líquido' },
    ],
  },
  'financiamento-imobiliario': {
    title: 'Simulador de Financiamento Imobiliário (Entrada, Prazo e Renda)',
    summary:
      'Simule o valor das parcelas iniciais e finais, saldo financiado e comprometimento da renda familiar.',
    bullets: [
      'Entrada padrão: normalmente entre 20% e 30% do valor do imóvel (podendo usar saldo do FGTS).',
      'Prazos longos (até 360 ou 420 meses) reduzem a parcela inicial, mas aumentam os juros totais.',
      'Inclua custos de cartório, ITBI e seguros obrigatórios (MIP e DFI) no planejamento.',
    ],
    faqs: [
      {
        q: 'Qual a renda mínima exigida pelos bancos para aprovar financiamento?',
        a: 'A parcela mensal geralmente não pode ultrapassar 30% da renda bruta comprovada dos compradores.',
      },
      {
        q: 'É possível usar o FGTS para amortizar parcelas a cada 2 anos?',
        a: 'Sim, seguindo as regras da Caixa/SFH, o saldo do FGTS pode ser usado periodicamente para abater o saldo devedor ou parte das prestações.',
      },
    ],
    popularSearches: [
      { to: '/minha-casa-minha-vida', label: 'Simular Minha Casa Minha Vida' },
      { to: '/financiamento-price-sac', label: 'Tabela SAC vs Price' },
      { to: '/fgts', label: 'Simulador de Saldo FGTS' },
      { to: '/juros-compostos', label: 'Investir vs Financiar' },
    ],
  },
  'financiamento-veiculo': {
    title: 'Simulador de Financiamento de Veículo (Parcelas e CET)',
    summary:
      'Calcule o valor da parcela mensal, total de juros pagos no financiamento automotivo e impacto da entrada.',
    bullets: [
      'Entrada maior reduz drasticamente os juros pagos ao banco.',
      'Fique atento a tarifas de cadastro, registro de contrato e seguros embutidos no CET.',
    ],
    faqs: [
      {
        q: 'Quanto devo dar de entrada para financiar um carro com juros menores?',
        a: 'Entradas acima de 30% a 50% reduzem o risco para o banco e costumam liberar taxas mensais menores e prazos mais curtos.',
      },
      {
        q: 'Posso quitar ou antecipar parcelas do financiamento do carro?',
        a: 'Sim, pelo Código de Defesa do Consumidor você tem direito ao abatimento proporcional dos juros na quitação ou antecipação de parcelas.',
      },
      {
        q: 'Qual é o Custo Efetivo Total (CET) no financiamento de veículo?',
        a: 'O CET soma a taxa de juros nominal mais IOF, tarifa de cadastro, registro de contrato e seguros embutidos. Sempre compare o CET anual entre bancos antes de assinar.',
      },
    ],
    popularSearches: [
      { to: '/simulador-ipva', label: 'Calcular IPVA do Veículo' },
      { to: '/alcool-ou-gasolina', label: 'Álcool ou Gasolina' },
      { to: '/lucro-motorista-app', label: 'Lucro Motorista de App' },
      { to: '/financiamento-price-sac', label: 'Simular Tabela Price' },
    ],
  },
  'correcao-ipca': {
    title: 'Correção Monetária pelo IPCA (Inflação Oficial)',
    summary:
      'Veja quanto um valor perdeu de poder de compra ou qual deve ser o valor corrigido pela inflação acumulada.',
    bullets: [
      'O IPCA é o índice oficial usado pelo Banco Central para medir a inflação ao consumidor no Brasil.',
      'Serve para atualizar contratos, aluguéis, metas de aposentadoria e avaliar ganho real de investimentos.',
    ],
    faqs: [
      {
        q: 'O que significa "rendimento real" acima do IPCA?',
        a: 'É a sobra de rentabilidade depois de descontar a inflação do período. Se um CDB rendeu 11% no ano e o IPCA foi 4,5%, o ganho real foi de ~6,22%.',
      },
      {
        q: 'Qual a diferença entre IPCA e INPC?',
        a: 'O IPCA mede a inflação para famílias com renda de 1 a 40 salários mínimos; o INPC foca em famílias de 1 a 5 salários mínimos (muito usado em dissídios).',
      },
      {
        q: 'Como corrigir um valor ou aluguel pelo IPCA acumulado?',
        a: 'Basta multiplicar o valor original pelo fator acumulado do IPCA no período (1 + taxa acumulada). Por exemplo, R$ 2.000,00 corrigidos por 4,5% de IPCA passam para R$ 2.090,00.',
      },
    ],
    popularSearches: [
      { to: '/reajuste-salarial', label: 'Simulador de Reajuste Salarial' },
      { to: '/juros-compostos', label: 'Simulador de Juros Compostos' },
      { to: '/simulador-cdb-lci', label: 'Renda Fixa vs Inflação' },
      { to: '/reserva-emergencia', label: 'Planejar Reserva de Emergência' },
    ],
  },
  'orcamento-pessoal': {
    title: 'Orçamento Pessoal Regra 50-30-20',
    summary:
      'Organize seu salário líquido dividindo entre gastos essenciais (50%), estilo de vida (30%) e metas/investimentos (20%).',
    bullets: [
      '50% Essenciais: moradia, alimentação, transporte, saúde e contas básicas.',
      '30% Desejos Pessoais: lazer, assinaturas, viagens e compras não essenciais.',
      '20% Futuro: quitação de dívidas caras, reserva de emergência e investimentos.',
    ],
    faqs: [
      {
        q: 'A regra 50-30-20 usa o salário bruto ou líquido?',
        a: 'Deve ser aplicada sempre sobre o salário líquido — o dinheiro que efetivamente cai na sua conta após INSS e IRRF.',
      },
      {
        q: 'E se meus custos essenciais passarem de 50% da renda?',
        a: 'Adapte temporariamente (ex.: 60-25-15), priorizando manter pelo menos 10% a 20% para reserva de emergência até equilibrar as despesas fixas.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Descobrir meu Salário Líquido' },
      { to: '/reserva-emergencia', label: 'Calcular Reserva de Emergência' },
      { to: '/consumo-energia', label: 'Reduzir Conta de Energia' },
      { to: '/juros-compostos', label: 'Simular Investimento dos 20%' },
    ],
  },
  'reserva-emergencia': {
    title: 'Calculadora de Reserva de Emergência (6 a 12 Meses)',
    summary:
      'Dimensione o colchão financeiro ideal para cobrir seus custos mensais essenciais em imprevistos.',
    bullets: [
      'CLT / Servidor Público estável: recomenda-se de 3 a 6 meses de gastos essenciais.',
      'Autônomo / MEI / PJ / Empresário: recomenda-se de 6 a 12 meses de despesas essenciais.',
      'Deve ficar em investimentos com liquidez diária e baixo risco (Tesouro Selic ou CDB 100% CDI).',
    ],
    faqs: [
      {
        q: 'A reserva de emergência é calculada sobre o salário ou sobre os gastos mensais?',
        a: 'Sobre o custo de vida mensal essencial (moradia, comida, saúde, contas). Quem gasta menos do que ganha precisa de uma reserva menor para ficar protegido.',
      },
      {
        q: 'Posso deixar a reserva em ações ou imóveis?',
        a: 'Não. Reserva de emergência precisa de liquidez imediata e sem risco de queda no curto prazo.',
      },
      {
        q: 'Quantos meses de gastos devo guardar na reserva de emergência?',
        a: 'Para quem é CLT estável, recomenda-se 6 meses de despesas essenciais; para autônomos, PJs e profissionais com renda variável, o ideal é manter de 9 a 12 meses.',
      },
    ],
    popularSearches: [
      { to: '/orcamento-pessoal', label: 'Orçamento Pessoal 50-30-20' },
      { to: '/simulador-cdb-lci', label: 'Simulador CDB 100% CDI' },
      { to: '/rendimento-poupanca', label: 'Rendimento da Poupança' },
      { to: '/seguro-desemprego', label: 'Simulador Seguro-Desemprego' },
    ],
  },
  'dia-da-semana': {
    title: 'Descobrir o Dia da Semana de Qualquer Data',
    summary:
      'Consulte instantaneamente em qual dia da semana cai uma data passada ou futura (nascimentos, feriados e prazos).',
    bullets: [
      'Ideal para planejar viagens, feriados prolongados, vencimentos e datas comemorativas.',
      'Calculado com exatidão pelo calendário gregoriano completo.',
    ],
    faqs: [
      {
        q: 'Como saber se um feriado de 2026 ou outro ano cai em dia útil?',
        a: 'Digite a data desejada ou acesse nossa página de Feriados Nacionais para ver todos os dias da semana completos.',
      },
      {
        q: 'A ferramenta funciona para datas muito antigas ou futuras?',
        a: 'Sim, funciona para qualquer data válida no calendário gregoriano.',
      },
    ],
    popularSearches: [
      { to: '/feriados-nacionais', label: 'Feriados Nacionais 2026' },
      { to: '/dias-entre-datas', label: 'Contar Dias Entre Datas' },
      { to: '/calculadora-idade', label: 'Calculadora de Idade' },
      { to: '/calendario-trabalhista', label: 'Calendário Trabalhista' },
    ],
  },
  'horas-trabalhadas': {
    title: 'Calculadora de Ponto e Horas Trabalhadas no Dia/Mês',
    summary:
      'Some entradas, saídas e intervalos de almoço para controlar banco de horas, atrasos ou horas extras.',
    bullets: [
      'Subtrai automaticamente o intervalo intrajornada (almoço/descanso).',
      'Converte minutos sexagesimais (ex.: 08h30) corretamente para horas decimais (8,5h) na folha.',
    ],
    faqs: [
      {
        q: 'Qual a tolerância legal para batida de ponto na CLT?',
        a: 'Pelo Art. 58 §1º da CLT, variações de registro de ponto de até 5 minutos por marcação (máximo de 10 minutos diários no total) não são descontadas nem contam como hora extra.',
      },
      {
        q: 'Qual a duração mínima do intervalo de almoço na CLT?',
        a: 'Para jornadas acima de 6 horas diárias, o intervalo mínimo padrão é de 1 hora (podendo ser reduzido para 30 minutos por acordo ou convenção coletiva).',
      },
    ],
    popularSearches: [
      { to: '/horas-extras', label: 'Converter em R$ de Hora Extra' },
      { to: '/salario-por-hora', label: 'Valor da Minha Hora' },
      { to: '/escala-6x1', label: 'Simulador Escala 6x1 / 5x2' },
      { to: '/adicional-noturno-insalubridade', label: 'Hora Noturna (22h às 5h)' },
    ],
  },
  'salario-por-hora': {
    title: 'Quanto Vale a Minha Hora de Trabalho? (CLT e PJ)',
    summary:
      'Descubra o valor exato da sua hora bruta e líquida com base na jornada mensal (220h, 200h, 180h ou personalizada).',
    bullets: [
      'Divisor padrão 44h semanais: 220 horas/mês.',
      'Divisor padrão 40h semanais: 200 horas/mês.',
      'Base indispensável para calcular horas extras (50% e 100%) e precificar serviços freelancers.',
    ],
    faqs: [
      {
        q: 'Por que 44 horas semanais resultam em divisor 220 no mês?',
        a: 'Porque 44 horas divididas por 6 dias úteis dão 7,333h/dia; multiplicado por 30 dias (incluindo o descanso semanal remunerado) chega-se exatamente a 220 horas mensais.',
      },
      {
        q: 'Como calcular quanto cobrar por hora como PJ ou freelancer?',
        a: 'Considere não só o salário desejado, mas também impostos (Simples/MEI), reserva para férias e 13º proporcionais e custos operacionais.',
      },
    ],
    popularSearches: [
      { to: '/horas-extras', label: 'Calcular Horas Extras 50% e 100%' },
      { to: '/horas-trabalhadas', label: 'Somar Horas do Cartão de Ponto' },
      { to: '/escala-6x1', label: 'Simulador Escala 6x1 / 5x2' },
      { to: '/comparar', label: 'Comparar CLT vs PJ' },
    ],
  },
  'vale-refeicao-diario': {
    title: 'Calculadora de Vale-Refeição / Alimentação por Dia Útil',
    summary:
      'Divida seu saldo de VR/VA pelos dias úteis do mês para saber exatamente quanto você pode gastar por refeição.',
    bullets: [
      'Evite gastar todo o saldo nas primeiras semanas calculando a meta diária exata.',
      'Na CLT (PAT), o desconto máximo do empregado no VR/VA é limitado a até 20% do benefício concedido.',
    ],
    faqs: [
      {
        q: 'A empresa pode descontar o Vale-Refeição em faltas ou férias?',
        a: 'O VR/VA destina-se aos dias efetivamente trabalhados; por isso, faltas e períodos de férias normalmente não geram crédito nem recebimento do benefício referente àqueles dias.',
      },
      {
        q: 'O Vale-Refeição incide em INSS ou FGTS?',
        a: 'Quando a empresa é inscrita no PAT ou fornece o benefício via cartão específico sem pagamento em dinheiro, não integra salário nem sofre descontos de INSS/FGTS.',
      },
    ],
    popularSearches: [
      { to: '/dias-entre-datas', label: 'Contar Dias Úteis do Mês' },
      { to: '/feriados-nacionais', label: 'Feriados Nacionais 2026' },
      { to: '/', label: 'Calcular Salário Líquido' },
      { to: '/orcamento-pessoal', label: 'Orçamento Pessoal 50-30-20' },
    ],
  },
  'lucro-motorista-app': {
    title: 'Lucro Real nos Apps (Uber, 99 e iFood): Carro Alugado vs. Próprio',
    summary:
      'Calcule o lucro verdadeiro descontando combustível, aluguel semanal (ou manutenção + seguro/IPVA), alimentação e DAS-MEI.',
    bullets: [
      'Carro alugado exige atingir primeiro o ponto de equilíbrio diário (aluguel + combustível) antes de lucrar.',
      'Carro próprio tem menor custo fixo diário, mas exige reserva para pneus, óleo, freios e depreciação por km.',
      'Analise sempre o lucro líquido por hora e por km rodado para escolher as melhores corridas.',
    ],
    faqs: [
      {
        q: 'Vale mais a pena rodar com carro alugado ou carro próprio?',
        a: 'Para quem roda muitas horas/dia (ex.: 200+ km/dia) sem capital imobilizado, o carro alugado elimina gastos com manutenção corretiva e IPVA; para jornadas parciais, o carro próprio quitado costuma deixar margem maior.',
      },
      {
        q: 'Motorista de aplicativo pode ser MEI?',
        a: 'Sim, motoristas de aplicativo e entregadores podem atuar como MEI (Motorista de aplicativo independente), pagando o DAS mensal com direito à cobertura do INSS.',
      },
    ],
    popularSearches: [
      { to: '/alcool-ou-gasolina', label: 'Álcool ou Gasolina Hoje' },
      { to: '/inss-autonomo-mei', label: 'DAS-MEI e INSS 2026' },
      { to: '/simulador-ipva', label: 'Simulador de IPVA' },
      { to: '/financiamento-veiculo', label: 'Financiamento de Veículo' },
    ],
  },
  'preco-de-venda': {
    title: 'Formação de Preço de Venda, Markup e Margem de Lucro',
    summary:
      'Evite vender no prejuízo calculando corretamente preço sugerido a partir do custo, taxas de marketplace/cartão, impostos e margem.',
    bullets: [
      'Margem de lucro é calculada sobre o preço final de venda (diferente de markup sobre o custo).',
      'Inclua taxas de cartão, comissões de marketplace (Shopee, Mercado Livre, iFood) e impostos (Simples/MEI).',
    ],
    faqs: [
      {
        q: 'Qual a diferença entre Markup e Margem de Lucro?',
        a: 'Se um produto custa R$ 100 e você aplica 50% sobre o custo (R$ 150), seu markup foi 50%, mas sua margem real de lucro sobre a venda foi de apenas 33,3% (R$ 50 ÷ R$ 150).',
      },
      {
        q: 'Por que incluir a taxa da maquininha ou marketplace no divisor?',
        a: 'Porque as taxas de plataforma e impostos incidem sobre o preço cheio cobrado do cliente, e não sobre o custo do produto.',
      },
    ],
    popularSearches: [
      { to: '/calculadora-desconto', label: 'Simulador de Desconto Promocional' },
      { to: '/porcentagem', label: 'Calculadora de Porcentagem' },
      { to: '/inss-autonomo-mei', label: 'Imposto MEI / Autônomo' },
      { to: '/regra-de-tres', label: 'Regra de Três para Custos' },
    ],
  },
  'feriados-nacionais': {
    title: 'Feriados Nacionais e Pontos Facultativos: Direitos CLT',
    summary:
      'Consulte todas as datas nacionais obrigatórias e pontos facultativos, exporte para sua agenda (.ics) ou imprima em PDF.',
    bullets: [
      'Feriado Nacional obrigatório (Lei Federal): garante descanso remunerado ou pagamento em dobro (100%) caso trabalhado sem folga compensatória.',
      'Ponto Facultativo (Carnaval, Corpus Christi, etc.): o funcionamento depende de acordo coletivo, decreto local ou decisão da empresa privada.',
      'Consciência Negra (20/11): feriado nacional unificado pela Lei nº 14.759/2023.',
    ],
    faqs: [
      {
        q: 'Quem trabalha em feriado nacional recebe quanto na CLT?',
        a: 'Pela Lei nº 605/1949 e Súmula 146 do TST, o trabalho em feriado nacional sem folga compensatória deve ser remunerado em dobro (adicional de 100% sobre a hora normal).',
      },
      {
        q: 'Carnaval e Corpus Christi são feriados nacionais obrigatórios?',
        a: 'No âmbito federal, ambos são pontos facultativos — tornando-se feriado obrigatório apenas onde houver lei estadual ou municipal específica (como o Carnaval no estado do RJ).',
      },
    ],
    popularSearches: [
      { to: '/horas-extras', label: 'Calcular Hora Extra 100% (Feriado)' },
      { to: '/calendario-trabalhista', label: 'Calendário Trabalhista 2026' },
      { to: '/dias-entre-datas', label: 'Contar Dias Úteis entre Datas' },
      { to: '/escala-6x1', label: 'Simulador Escala 6x1 / 12x36' },
    ],
  },
  'pensao-alimenticia': {
    title: 'Simulador de Pensão Alimentícia sobre Salário CLT',
    summary:
      'Calcule o desconto da pensão alimentícia conforme percentual judicial e veja o efeito dedutível no Imposto de Renda.',
    bullets: [
      'Percentual sobre salário líquido: normalmente incide sobre bruto menos INSS e IRRF.',
      'Também costuma incidir sobre 13º salário, férias e verbas rescisórias de natureza salarial, se previsto no ofício judicial.',
      'Pensão paga por decisão judicial ou escritura pública é dedutível da base do IRRF.',
    ],
    faqs: [
      {
        q: 'A pensão alimentícia é calculada antes ou depois do INSS e IRRF?',
        a: 'Quando fixada sobre os rendimentos líquidos, desconta-se primeiro o INSS e o IRRF (usando cálculo circular legal quando a própria pensão deduz IRRF).',
      },
      {
        q: 'Pensão alimentícia incide sobre o FGTS?',
        a: 'Em regra não incide sobre depósitos mensais do FGTS, salvo determinação judicial expressa em sentido contrário.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Holerite Completo com Pensão' },
      { to: '/irpf-simulador', label: 'Simulador IRRF 2026' },
      { to: '/decimo-terceiro', label: 'Calcular 13º Salário' },
      { to: '/ferias', label: 'Calcular Férias CLT' },
    ],
  },
  'vista-ou-parcelado': {
    title: 'Vale Mais Pagar à Vista com Desconto ou Parcelar Sem Juros?',
    summary:
      'Compare o desconto à vista contra o rendimento financeiro que o dinheiro teria se permanecesse investido.',
    bullets: [
      'Cada parcela paga ao longo dos meses reduz o saldo que continua rendendo juros.',
      'Quanto maior a taxa Selic/CDI e o número de parcelas sem juros, menor precisa ser o desconto para empatar — e descontos altos à vista costumam vencer.',
    ],
    faqs: [
      {
        q: 'Qual desconto à vista costuma compensar frente a 10x ou 12x sem juros?',
        a: 'Com rendimento líquido em torno de 0,7% a 0,9% ao mês em renda fixa, descontos acima de 4% a 5% à vista normalmente já superam o ganho financeiro de parcelar em 10x sem juros.',
      },
      {
        q: 'Posso usar essa comparação mesmo sem ter o valor aplicado?',
        a: 'Se você não tem o valor à vista e precisaria usar cheque especial ou rotativo, parcelar sem juros é sempre preferível a pagar juros bancários.',
      },
    ],
    popularSearches: [
      { to: '/calculadora-desconto', label: 'Calculadora de Desconto' },
      { to: '/juros-compostos', label: 'Quanto Rende Investido' },
      { to: '/cashback', label: 'Desconto vs Cashback' },
      { to: '/simulador-cdb-lci', label: 'Rendimento Líquido CDB/LCI' },
    ],
  },
  'salario-exterior-home-office': {
    title: 'Como Funciona o Salário Home Office em Dólar, Euro, Libra ou Dólar Canadense',
    summary:
      'Entenda a conversão cambial, taxas de plataforma e a diferença tributária entre PJ Simples Nacional (exportação de serviços) e PF Carnê-Leão.',
    bullets: [
      'Exportação de serviços para o exterior via PJ no Simples Nacional tem isenção de PIS, COFINS e ISS, reduzindo drasticamente o imposto frente à Pessoa Física.',
      'Compare o pró-labore mínimo do Fator R (28% do faturamento) contra a alíquota efetiva do Carnê-Leão (até 27,5%).',
    ],
    faqs: [
      {
        q: 'Qual o melhor regime para receber salário do exterior?',
        a: 'Na maioria dos casos acima de R$ 5.000/mês, abrir CNPJ (Simples Nacional Anexo III com Fator R) paga muito menos imposto do que o Carnê-Leão na Pessoa Física.',
      },
      {
        q: 'MEI pode trabalhar para o exterior?',
        a: 'Sim, desde que a atividade (CNAE) seja permitida no MEI e o faturamento anual respeite o limite de R$ 81.000.',
      },
    ],
    popularSearches: [
      { to: '/comparar', label: 'Comparar CLT vs PJ' },
      { to: '/conversor-moedas', label: 'Conversor de Moedas' },
      { to: '/irpf-simulador', label: 'Simulador IRPF 2026' },
    ],
  },
  'ganhos-youtube-tiktok': {
    title: 'Quanto Pagam YouTube, TikTok, Kwai e Twitch e Como Declarar',
    summary:
      'Simule receitas por RPM em dólar, patrocínios em real, retenção na fonte dos EUA (W-8BEN) e impostos no Brasil.',
    bullets: [
      'Preencher o formulário W-8BEN no AdSense evita a retenção global de 24% e limita o imposto dos EUA a 30% apenas sobre visualizações vindas dos Estados Unidos.',
      'Criadores com receita recorrente podem comparar MEI, Simples Nacional e Carnê-Leão para maximizar o lucro líquido.',
    ],
    faqs: [
      {
        q: 'O que acontece se eu não enviar o formulário W-8BEN?',
        a: 'O Google pode reter até 24% sobre todo o seu faturamento mundial do YouTube, em vez de reter apenas sobre a audiência dos EUA.',
      },
      {
        q: 'Criador de conteúdo precisa emitir nota fiscal?',
        a: 'Para publis com empresas no Brasil e recebimentos recorrentes como PJ, sim; no AdSense do exterior, a nota é emitida como exportação de serviços.',
      },
    ],
    popularSearches: [
      { to: '/salario-exterior-home-office', label: 'Receber em Dólar (Exterior)' },
      { to: '/como-ganhar-dinheiro-na-internet', label: 'Ganhar Dinheiro Online' },
      { to: '/conversor-moedas', label: 'Conversor de Moedas' },
    ],
  },
  'conversor-moedas': {
    title: 'Conversor de Moedas Online: Dólar, Euro, Libra, Iene, Peso e Bitcoin',
    summary:
      'Converta valores entre 15 moedas internacionais com simulação de IOF, spread bancário e cotação personalizada.',
    bullets: [
      'Use a cotação comercial pura para referência de mercado ou adicione o IOF de 3,5% (espécie, cartão, pré-pago, conta global ou remessa), 1,10% (remessa para investimento) ou 0,38% (entrada de recursos no Brasil) — Decretos nº 12.466/2025 e nº 12.499/2025.',
      'A tabela rápida mostra na hora os valores equivalentes para 1, 10, 50, 100, 500, 1.000 e 5.000 unidades.',
    ],
    faqs: [
      {
        q: 'Qual a diferença entre dólar comercial e turismo?',
        a: 'O dólar comercial é a referência de transações financeiras e remessas; o turismo inclui custos operacionais, spread da casa de câmbio e IOF.',
      },
    ],
    popularSearches: [
      { to: '/salario-exterior-home-office', label: 'Salário em Dólar/Euro' },
      { to: '/ganhos-youtube-tiktok', label: 'Ganhos YouTube em USD' },
    ],
  },
  'conversor-medidas': {
    title: 'Conversor de Medidas Completo: Temperatura, Comprimento, Peso, Volume e Dados',
    summary:
      'Converta instantaneamente entre Celsius, Fahrenheit e Kelvin, além de metros, quilômetros, quilos, litros, hectares, velocidade e bytes.',
    bullets: [
      'Na aba Temperatura, converta °C, °F e K com precisão científica.',
      'Veja todas as unidades da categoria convertidas simultaneamente na tabela abaixo do resultado.',
    ],
    faqs: [
      {
        q: 'Como converter Celsius para Fahrenheit rapidamente?',
        a: 'Multiplique a temperatura em °C por 1,8 e some 32. Por exemplo, 25 °C × 1,8 + 32 = 77 °F.',
      },
    ],
    popularSearches: [
      { to: '/calculadora-normal', label: 'Calculadora Normal' },
      { to: '/regra-de-tres', label: 'Regra de Três' },
    ],
  },
  'conversor-texto': {
    title: 'Conversor de Texto: Maiúsculas, Minúsculas, Primeira Letra e Contador',
    summary:
      'Transforme textos colados para TUDO MAIÚSCULO, tudo minúsculo, Primeira letra maiúscula, Título, URL slug e remova acentos ou espaços extras.',
    bullets: [
      'Ideal para corrigir textos digitados com Caps Lock ligado, padronizar títulos ou gerar URLs amigáveis.',
      'Acompanhe em tempo real a contagem de caracteres (com e sem espaço), palavras e linhas.',
    ],
    faqs: [
      {
        q: 'Qual a diferença entre Primeira letra maiúscula e Primeira De Cada Palavra?',
        a: 'Primeira letra maiúscula capitaliza apenas o início de cada frase; Primeira De Cada Palavra capitaliza todas as palavras do texto.',
      },
    ],
    popularSearches: [
      { to: '/calculadora-normal', label: 'Calculadora Normal' },
      { to: '/conversor-medidas', label: 'Conversor de Medidas' },
    ],
  },
  'calculadora-normal': {
    title: 'Calculadora Normal e Científica Online com Memória e Histórico',
    summary:
      'Faça contas rápidas do dia a dia ou cálculos científicos (raiz, potência, log, seno, cosseno, tangente) direto no navegador ou pelo teclado.',
    bullets: [
      'Ative o Modo Científico quando precisar de funções trigonométricas, logaritmos, π e constante e.',
      'Clique em qualquer item do histórico para reutilizar o resultado imediatamente.',
    ],
    faqs: [
      {
        q: 'Posso usar o teclado físico do computador?',
        a: 'Sim! Números, +, -, *, /, Enter (=), Backspace e Esc (C) funcionam automaticamente.',
      },
    ],
    popularSearches: [
      { to: '/porcentagem', label: 'Calculadora de Porcentagem' },
      { to: '/regra-de-tres', label: 'Regra de Três' },
    ],
  },
  'como-ganhar-dinheiro-na-internet': {
    title: 'Como Ganhar Dinheiro na Internet: Guia Completo e Passo a Passo',
    summary:
      'Descubra os caminhos reais para gerar renda online: trabalho remoto em dólar, YouTube/TikTok, afiliados, e-commerce e planejamento tributário.',
    bullets: [
      'Use o planejador de meta mensal para saber exatamente quanto precisa faturar por dia e por hora.',
      'Regularize seus ganhos comparando MEI, Simples Nacional e Carnê-Leão antes de escalar.',
    ],
    faqs: [
      {
        q: 'Qual a forma mais rápida de começar a ganhar dinheiro online?',
        a: 'Prestar serviços como freelancer (edição, design, programação, suporte) costuma gerar os primeiros pagamentos em poucas semanas.',
      },
    ],
    popularSearches: [
      { to: '/como-ganhar-dinheiro-2027', label: 'Ganhar Dinheiro em 2027' },
      { to: '/como-ganhar-renda-extra', label: 'Como Ganhar Renda Extra' },
      { to: '/salario-exterior-home-office', label: 'Salário em Dólar' },
    ],
  },
  'como-ganhar-dinheiro-2027': {
    title: 'Como Ganhar Dinheiro em 2027: Tendências, IA e Estratégias Fiscais',
    summary:
      'Prepare-se para as maiores oportunidades de 2027 combinando Inteligência Artificial, receita em moeda forte, renda passiva e isenção de IRRF até R$ 5.000.',
    bullets: [
      'Serviços potencializados por IA e trabalho remoto internacional (USD/EUR) lideram o ganho por hora em 2027.',
      'Direcionar parte da renda ativa para CDB/LCI e juros compostos constrói patrimônio no médio prazo.',
    ],
    faqs: [
      {
        q: 'O que muda nos impostos no comparativo 2026 × 2027?',
        a: 'A Lei nº 15.270/2025 já garante isenção de IRRF até R$ 5.000/mês na Pessoa Física em 2026 e segue em 2027, tornando essencial comparar CLT, MEI e Simples Nacional.',
      },
    ],
    popularSearches: [
      { to: '/como-ganhar-dinheiro-na-internet', label: 'Ganhar Dinheiro na Internet' },
      { to: '/juros-compostos', label: 'Simulador de Juros Compostos' },
      { to: '/tabela-inss-irrf#comparativo-2026-2027', label: 'Comparativo 2026 × 2027' },
    ],
  },
  'como-ganhar-renda-extra': {
    title: 'Como Ganhar Renda Extra no Tempo Livre ou Fins de Semana',
    summary:
      'Ideias práticas para complementar o salário: aplicativos (Uber/99/iFood), venda de alimentos e revenda, cashback/milhas e horas extras CLT.',
    bullets: [
      'Calcule sua meta diária conforme sua disponibilidade (dias úteis ou apenas fins de semana).',
      'Sempre desconte custos invisíveis (combustível, manutenção, embalagem e taxas) para medir o lucro líquido real.',
    ],
    faqs: [
      {
        q: 'Vale mais a pena fazer hora extra na CLT ou pegar um bico fora?',
        a: 'Compare o valor líquido da sua hora extra CLT (com adicional de 50%/100% e reflexos) contra o lucro líquido por hora do bico externo.',
      },
    ],
    popularSearches: [
      { to: '/lucro-motorista-app', label: 'Lucro Motorista App' },
      { to: '/preco-de-venda', label: 'Preço de Venda' },
      { to: '/horas-extras', label: 'Simulador de Horas Extras' },
    ],
  },
  'calculadora-agua': {
    title: 'Quantos Litros de Água Devo Beber Por Dia?',
    summary:
      'Calcule sua meta diária de hidratação em litros, mililitros e copos de 250 mL ajustada ao seu peso, idade, intensidade de treino e clima.',
    bullets: [
      'A referência prática de 35 mL/kg para adultos (ou 30 mL/kg para 60+ anos e 40 mL/kg em treinos intensos) evita tanto desidratação quanto excesso.',
      'Em dias muito quentes ou durante atividade física, adicione 300 a 750 mL extras ao longo da manhã e tarde.',
    ],
    faqs: [
      {
        q: 'Tomar 2 litros de água por dia serve para todo mundo?',
        a: 'Não. Uma pessoa de 55 kg precisa de cerca de 1,9 L, enquanto alguém de 90 kg que treina pode precisar de mais de 3,5 L por dia.',
      },
      {
        q: 'Café e sucos substituem a água pura?',
        a: 'Líquidos contribuem para a hidratação total, mas água pura sem açúcar ou cafeína em excesso continua sendo a melhor base diária.',
      },
      {
        q: 'Como calcular quantos ml de água devo beber por peso corporal?',
        a: 'A referência prática mais usada é multiplicar seu peso em kg por 35 ml (ou 40 ml em dias quentes/treino). Uma pessoa de 70 kg precisa de cerca de 2.450 ml (2,45 litros) por dia.',
      },
    ],
    popularSearches: [
      { to: '/calculadora-imc', label: 'Calculadora de IMC' },
      { to: '/calculadora-calorias', label: 'Calorias e Macros (TMB)' },
      { to: '/calculadora-idade', label: 'Calculadora de Idade' },
    ],
  },
  'calculadora-calorias': {
    title: 'Calculadora de Calorias Diárias, TMB (Mifflin-St Jeor) e Macronutrientes',
    summary:
      'Descubra quantas calorias seu corpo gasta em repouso (TMB) e no dia a dia (TDEE) para emagrecer, manter peso ou ganhar massa muscular com divisão exata de macros.',
    bullets: [
      'Use a equação de Mifflin-St Jeor multiplicada pelo seu nível semanal de atividade física para estimar o gasto energético total.',
      'Defina proteínas (2 g/kg) e gorduras (0,8 g/kg) primeiro e complete o restante das calorias com carboidratos.',
    ],
    faqs: [
      {
        q: 'Qual déficit calórico é seguro para emagrecer sem perder massa magra?',
        a: 'Um corte moderado de 300 a 500 kcal abaixo do seu TDEE costuma gerar perda de peso sustentável preservando músculo e disposição.',
      },
      {
        q: 'Devo comer abaixo da minha TMB?',
        a: 'Evite dietas abaixo da Taxa Metabólica Basal sem acompanhamento médico ou nutricional, pois podem causar fadiga e redução metabólica.',
      },
      {
        q: 'Quantas gramas de proteína por kg de peso devo consumir por dia?',
        a: 'Para manutenção de saúde em adultos, a referência é de 0,8g a 1,2g/kg. Para ganho de massa muscular (hipertrofia) ou preservação em déficit calórico, costuma-se usar de 1,6g a 2,2g de proteína por kg de peso.',
      },
    ],
    popularSearches: [
      { to: '/calculadora-imc', label: 'Calculadora de IMC' },
      { to: '/calculadora-agua', label: 'Água Diária Ideal' },
      { to: '/conversor-medidas', label: 'Conversor de Medidas' },
    ],
  },
  'gerador-senhas': {
    title: 'Gerador de Senhas Seguras Aleatórias com Entropia (Web Crypto API)',
    summary:
      'Crie senhas fortes e imprevisíveis de 6 a 64 caracteres diretamente no seu navegador, sem enviar nada pela internet.',
    bullets: [
      'Use pelo menos 12 a 16 caracteres combinando letras maiúsculas, minúsculas, números e símbolos para superar 70 bits de entropia.',
      'Evite caracteres ambíguos (l, 1, I, O, 0) quando precisar digitar a senha manualmente em outro dispositivo.',
    ],
    faqs: [
      {
        q: 'As senhas geradas aqui ficam salvas em algum servidor?',
        a: 'Não. Toda a geração acontece 100% localmente no seu dispositivo usando window.crypto.getRandomValues.',
      },
      {
        q: 'O que significa entropia em bits?',
        a: 'Mede a resistência da senha contra ataques de força bruta. Senhas acima de 70 bits levam séculos para serem quebradas por tentativa e erro.',
      },
    ],
    popularSearches: [
      { to: '/conversor-texto', label: 'Conversor de Texto' },
      { to: '/calculadora-normal', label: 'Calculadora Normal' },
      { to: '/conversor-moedas', label: 'Conversor de Moedas' },
    ],
  },
  'consumo-agua': {
    title: 'Como Calcular o Consumo de Água (m³) e o Valor da Conta com Esgoto?',
    summary:
      'Simule sua fatura residencial por hábitos e aparelhos ou pela leitura do hidrômetro, aplicando faixas progressivas (Sabesp, Copasa, Sanepar), taxa de esgoto e impacto de vazamentos.',
    bullets: [
      'A conta residencial é cobrada em blocos progressivos (0–10 m³ tarifa mínima fixa, depois faixas crescentes de 11–20, 21–30, 31–50 e >50 m³) + taxa de esgoto (até 100%).',
      'Um simples filete de 2 mm ou vaso disparando pode adicionar mais de 4,5 a 9,6 m³/mês, empurrando toda a fatura para faixas mais caras.',
    ],
    faqs: [
      {
        q: 'Qual o consumo médio recomendado por pessoa segundo a ONU?',
        a: 'A Organização das Nações Unidas (ONU) estima que 110 litros por pessoa por dia (~3,3 m³/mês por morador) atendem às necessidades básicas de higiene e consumo sem desperdício.',
      },
      {
        q: 'Quanto 1 m³ equivale em litros?',
        a: '1 metro cúbico (1 m³) equivale exatamente a 1.000 litros de água.',
      },
    ],
    popularSearches: [
      { to: '/consumo-energia', label: 'Consumo de Energia (kWh)' },
      { to: '/ar-condicionado', label: 'Cálculo de BTUs' },
      { to: '/orcamento-pessoal', label: 'Orçamento Doméstico' },
      { to: '/calculadora-agua', label: 'Água Corporal Diária' },
    ],
  },
  'salario-bruto-reverso': {
    title: 'Salário Bruto Reverso: Quanto Preciso Ganhar para Receber X Líquido?',
    summary:
      'Informe o líquido desejado e descubra o bruto necessário, já com INSS e IRRF de 2026 (Lei nº 15.270/2025). Útil para negociar propostas e comparar ofertas de emprego.',
    bullets: [
      'O cálculo é reverso: parte do líquido desejado e encontra o bruto cuja simulação (INSS + IRRF) resulta nesse líquido.',
      'O INSS é progressivo (7,5% a 14%, teto de R$ 8.475,55) e o IRRF é zero até R$ 5.000,00, com redução gradual até R$ 7.350,00.',
      'A simulação considera um trabalhador sem dependentes e sem descontos opcionais; com dependentes, o bruto necessário é menor.',
    ],
    faqs: [
      {
        q: 'Como funciona o cálculo do salário bruto reverso?',
        a: 'O simulador testa valores de bruto até encontrar aquele cujo líquido — bruto menos INSS e IRRF, pelas tabelas oficiais de 2026 — é igual ao líquido desejado. Como o líquido cresce sempre com o bruto, a busca converge para um único valor.',
      },
      {
        q: 'Por que o bruto necessário é sempre maior que o líquido desejado?',
        a: 'Porque INSS e IRRF são descontados do bruto. Para receber R$ 5.000,00 líquidos, por exemplo, o bruto precisa cobrir o INSS de R$ 501,51 mais o IRRF da faixa — e a diferença cresce nos salários mais altos, onde a carga chega a 25,58% em R$ 10.000,00.',
      },
      {
        q: 'Dependentes mudam o bruto necessário?',
        a: 'Sim. Cada dependente deduz R$ 189,59 da base do IRRF, reduzindo o imposto — e, portanto, o bruto necessário para o mesmo líquido. A simulação desta página usa zero dependentes; para o seu caso exato, use a calculadora principal de salário líquido.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Calcular do Bruto para o Líquido' },
      { to: '/trocar-emprego', label: 'Comparar Propostas de Emprego' },
      { to: '/salario-liquido/5000', label: 'Líquido de R$ 5.000,00' },
      { to: '/guia/salario-liquido-2026', label: 'Guia: Salário Líquido 2026' },
    ],
  },
  aposentadoria: {
    title: 'Aposentadoria e Salário: Como o INSS do Holerite se Relaciona com o Benefício',
    summary:
      'Entenda como a contribuição mensal ao INSS descontada do salário mantém o vínculo com a Previdência, quanto você contribui por mês em 2026 e onde conferir seu tempo de contribuição.',
    bullets: [
      'A contribuição mensal ao INSS é o vínculo com a Previdência Social: sem contribuição no mês, não há registro daquele período.',
      'O INSS do empregado é progressivo (7,5% a 14%) e trava em R$ 988,09 por mês, no teto de R$ 8.475,55.',
      'Autônomos contribuem com 11% ou 20% e o MEI recolhe o DAS mensal, que inclui 5% do salário mínimo para o INSS.',
    ],
    faqs: [
      {
        q: 'Quanto eu contribuo ao INSS por mês?',
        a: 'Depende do salário: sobre o mínimo de R$ 1.621,00, a contribuição é de R$ 121,58; sobre R$ 3.000,00, de R$ 248,60; sobre R$ 5.000,00, de R$ 501,51. Acima do teto de R$ 8.475,55, a contribuição trava em R$ 988,09 por mês.',
      },
      {
        q: 'O valor da aposentadoria depende do meu salário?',
        a: 'De forma geral, sim: o benefício está ligado aos salários sobre os quais você contribuiu ao longo da vida. Contribuir sempre sobre o mínimo, mesmo ganhando mais, tende a reduzir o valor futuro do benefício.',
      },
      {
        q: 'Onde confiro meu tempo de contribuição e meu extrato?',
        a: 'No Meu INSS (gov.br), no extrato de contribuições (CNIS), que mostra mês a mês o que foi recolhido em seu nome. É lá também que se confere a situação exata para pedir o benefício, pois idade e tempo exigidos variam por caso e por regra de transição.',
      },
    ],
    popularSearches: [
      { to: '/inss-autonomo-mei', label: 'INSS para Autônomo e MEI' },
      { to: '/fgts', label: 'Simulador de FGTS' },
      { to: '/tabela-inss-irrf', label: 'Tabela INSS 2026' },
      { to: '/', label: 'Calculadora de Salário Líquido' },
    ],
  },
  'aviso-previo': {
    title: 'Aviso Prévio: Quantos Dias, Quanto Vale e Trabalhado ou Indenizado',
    summary:
      'Na dispensa sem justa causa, o aviso prévio é de 30 dias mais 3 dias por ano completo de serviço, até 90 dias (Lei nº 12.506/2011). Calcule o valor e entenda a diferença entre trabalhado e indenizado.',
    bullets: [
      'Aviso prévio: 30 dias + 3 dias por ano completo de serviço, até o limite de 90 dias.',
      'O aviso indenizado é pago no termo de rescisão e não sofre desconto de INSS nem de IRRF.',
      'O aviso indenizado projeta a data de saída e conta para os avos de férias e de 13º proporcionais.',
    ],
    faqs: [
      {
        q: 'Quantos dias de aviso prévio eu tenho direito?',
        a: 'Na dispensa sem justa causa, 30 dias mais 3 dias por ano completo de serviço, até o limite de 90 dias (Lei nº 12.506/2011). Com 2 anos de casa, são 36 dias; com 20 anos ou mais, 90 dias.',
      },
      {
        q: 'Qual a diferença entre aviso trabalhado e indenizado?',
        a: 'No trabalhado, o empregado cumpre o período e recebe o salário normal, com os descontos habituais. No indenizado, a empresa paga o valor correspondente no termo de rescisão, sem o empregado trabalhar os dias — e esse valor não sofre INSS nem IRRF.',
      },
      {
        q: 'O aviso prévio muda o valor da rescisão?',
        a: 'Sim. Além do próprio valor do aviso, a projeção da data de saída conta para os avos de férias proporcionais e de 13º proporcional. No acordo consensual (art. 484-A), o aviso indenizado é pago pela metade (50%).',
      },
    ],
    popularSearches: [
      { to: '/rescisao', label: 'Calculadora Completa de Rescisão' },
      { to: '/seguro-desemprego', label: 'Seguro-Desemprego' },
      { to: '/guia/rescisao-clt', label: 'Guia: Rescisão CLT' },
      { to: '/ferias', label: 'Calculadora de Férias CLT' },
    ],
  },
  'salario-minimo': {
    title: 'Salário Mínimo 2026: Valor Oficial, Líquido, Histórico e o que Ele Afeta',
    summary:
      'O salário mínimo nacional de 2026 é R$ 1.621,00 (Decreto nº 12.797/2025). Veja quanto sobra líquido, o histórico validado e tudo o que é calculado sobre o piso.',
    bullets: [
      'Salário mínimo 2026: R$ 1.621,00 — líquido de R$ 1.499,42 após INSS de R$ 121,58, sem IRRF.',
      'O piso é a base da primeira faixa do INSS (7,5%), da insalubridade (10%, 20% ou 40% do mínimo) e do piso do seguro-desemprego.',
      'Para 2027, o valor é apenas uma proposta do PLOA, aguardando Decreto Presidencial.',
    ],
    faqs: [
      {
        q: 'Qual o valor do salário mínimo em 2026?',
        a: 'R$ 1.621,00 por mês, fixado pelo Decreto nº 12.797/2025. Quem ganha o mínimo desconta R$ 121,58 de INSS (7,5%) e não paga IRRF, ficando com R$ 1.499,42 líquidos.',
      },
      {
        q: 'Quanto vale 1 hora de trabalho de quem ganha o mínimo?',
        a: 'Na jornada padrão de 220 horas mensais, 1 hora normal vale R$ 7,37 e 1 hora extra de 50% vale R$ 11,05.',
      },
      {
        q: 'O que muda quando o salário mínimo é reajustado?',
        a: 'Mudam o piso salarial, a primeira faixa do INSS, o valor da insalubridade (10%, 20% ou 40% do mínimo), o salário-família, o piso do seguro-desemprego e o DAS-MEI, que inclui 5% do mínimo para o INSS.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Calculadora de Salário Líquido' },
      { to: '/salario-minimo-2027', label: 'Salário Mínimo 2027 (Projeção)' },
      { to: '/tabela-inss-irrf', label: 'Tabela INSS 2026' },
      { to: '/salario-liquido/2000', label: 'Líquido de R$ 2.000,00' },
    ],
  },
  'salario-liquido-2000': {
    title: 'Salário Líquido de R$ 2.000 em 2026 — Quanto Sobra?',
    summary:
      'Com bruto de R$ 2.000,00, o INSS é de R$ 155,69 e o IRRF é zero em 2026, restando R$ 1.844,31 líquidos — sem dependentes e sem descontos opcionais.',
    bullets: [
      'INSS de R$ 155,69 (alíquota efetiva de 7,78%) e IRRF de R$ 0,00: o rendimento está abaixo da isenção de R$ 5.000,00.',
      'FGTS de R$ 160,00 por mês, depositado pela empresa sem descontar do salário.',
      'Hora normal de R$ 9,09 e hora extra de 50% de R$ 13,64 (divisor 220).',
    ],
    faqs: [
      {
        q: 'Quanto sobra de um salário bruto de R$ 2.000 em 2026?',
        a: 'R$ 1.844,31 líquidos: o desconto é só o INSS de R$ 155,69, pois o IRRF é zero até R$ 5.000,00 de rendimento (Lei nº 15.270/2025). A empresa ainda deposita R$ 160,00 de FGTS.',
      },
      {
        q: 'Quem ganha R$ 2.000 paga Imposto de Renda?',
        a: 'Não. Em 2026, quem ganha até R$ 5.000,00 não paga IRRF na fonte. O imposto só aparece a partir de R$ 5.000,01, com redução gradual até R$ 7.350,00.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Simular Outro Salário' },
      { to: '/salario-liquido/3000', label: 'Líquido de R$ 3.000,00' },
      { to: '/salario-liquido/5000', label: 'Líquido de R$ 5.000,00' },
      { to: '/salario-bruto-reverso', label: 'Bruto Reverso: Quanto Preciso Ganhar?' },
    ],
  },
  'salario-liquido-3000': {
    title: 'Salário Líquido de R$ 3.000 em 2026 — Quanto Sobra?',
    summary:
      'Com bruto de R$ 3.000,00, o INSS é de R$ 248,60 e o IRRF é zero em 2026, restando R$ 2.751,40 líquidos — sem dependentes e sem descontos opcionais.',
    bullets: [
      'INSS de R$ 248,60 (alíquota efetiva de 8,29%) e IRRF de R$ 0,00: o rendimento está abaixo da isenção de R$ 5.000,00.',
      'FGTS de R$ 240,00 por mês, depositado pela empresa sem descontar do salário.',
      'Hora normal de R$ 13,64 e hora extra de 50% de R$ 20,45 (divisor 220).',
    ],
    faqs: [
      {
        q: 'Quanto sobra de um salário bruto de R$ 3.000 em 2026?',
        a: 'R$ 2.751,40 líquidos: o desconto é só o INSS de R$ 248,60, pois o IRRF é zero até R$ 5.000,00 de rendimento (Lei nº 15.270/2025). A empresa ainda deposita R$ 240,00 de FGTS.',
      },
      {
        q: 'Quem ganha R$ 3.000 paga Imposto de Renda?',
        a: 'Não. Em 2026, quem ganha até R$ 5.000,00 não paga IRRF na fonte. O imposto só aparece a partir de R$ 5.000,01, com redução gradual até R$ 7.350,00.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Simular Outro Salário' },
      { to: '/salario-liquido/2000', label: 'Líquido de R$ 2.000,00' },
      { to: '/salario-liquido/5000', label: 'Líquido de R$ 5.000,00' },
      { to: '/guia/salario-liquido-2026', label: 'Guia: Salário Líquido 2026' },
    ],
  },
  'salario-liquido-5000': {
    title: 'Salário Líquido de R$ 5.000 em 2026 — Quanto Sobra?',
    summary:
      'Com bruto de R$ 5.000,00, o INSS é de R$ 501,51 e o IRRF é zero em 2026, restando R$ 4.498,49 líquidos — o maior salário totalmente isento de IRRF, sem dependentes.',
    bullets: [
      'INSS de R$ 501,51 (alíquota efetiva de 10,03%) e IRRF de R$ 0,00: é o limite exato da isenção da Lei nº 15.270/2025.',
      'A partir de R$ 5.000,01 o redutor diminui e o IRRF aparece: em R$ 6.000,00 o imposto já é de R$ 385,10.',
      'FGTS de R$ 400,00 por mês, depositado pela empresa sem descontar do salário.',
    ],
    faqs: [
      {
        q: 'Quanto sobra de um salário bruto de R$ 5.000 em 2026?',
        a: 'R$ 4.498,49 líquidos: o desconto é só o INSS de R$ 501,51. O IRRF é zero porque R$ 5.000,00 é o limite exato da isenção da Lei nº 15.270/2025 — o maior salário totalmente isento de IRRF na fonte em 2026.',
      },
      {
        q: 'O que acontece se o salário passar de R$ 5.000?',
        a: 'Entre R$ 5.000,01 e R$ 7.350,00 vale o redutor linear da Lei nº 15.270/2025, que reduz o imposto gradualmente. Em R$ 6.000,00, por exemplo, o IRRF já é de R$ 385,10 e o líquido é de R$ 4.973,39 — só R$ 474,90 a mais que em R$ 5.000,00.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Simular Outro Salário' },
      { to: '/salario-liquido/3000', label: 'Líquido de R$ 3.000,00' },
      { to: '/salario-liquido/10000', label: 'Líquido de R$ 10.000,00' },
      { to: '/salario-bruto-reverso', label: 'Bruto Reverso: Quanto Preciso Ganhar?' },
    ],
  },
  'salario-liquido-10000': {
    title: 'Salário Líquido de R$ 10.000 em 2026 — Quanto Sobra?',
    summary:
      'Com bruto de R$ 10.000,00, o INSS trava em R$ 988,09 (teto) e o IRRF é de R$ 1.569,55, restando R$ 7.442,36 líquidos — sem dependentes e sem descontos opcionais.',
    bullets: [
      'INSS de R$ 988,09, o máximo permitido (teto de R$ 8.475,55), e IRRF de R$ 1.569,55 — carga total de 25,58% do bruto.',
      'Acima do teto, o INSS não cresce mais: qualquer aumento do bruto é tributado só pelo IRRF, a 27,5%.',
      'FGTS de R$ 800,00 por mês, depositado pela empresa sem descontar do salário.',
    ],
    faqs: [
      {
        q: 'Quanto sobra de um salário bruto de R$ 10.000 em 2026?',
        a: 'R$ 7.442,36 líquidos: INSS de R$ 988,09 (travado no teto) e IRRF de R$ 1.569,55. A carga total (INSS + IRRF) é de R$ 2.557,64, ou 25,58% do bruto.',
      },
      {
        q: 'Por que o INSS de quem ganha R$ 10.000 não é 14% do salário?',
        a: 'Porque o INSS é progressivo por faixas e trava no teto de R$ 8.475,55: o desconto máximo é sempre R$ 988,09 por mês, qualquer que seja o salário acima do teto. A alíquota efetiva em R$ 10.000,00 é de 9,88%.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Simular Outro Salário' },
      { to: '/salario-liquido/5000', label: 'Líquido de R$ 5.000,00' },
      { to: '/salario-liquido/3000', label: 'Líquido de R$ 3.000,00' },
      { to: '/guia/salario-liquido-2026', label: 'Guia: Salário Líquido 2026' },
    ],
  },
  // Fase 6 — M21: as 3 rotas sazonais 2027 não tinham entrada em ROUTE_GUIDES
  // (sem FAQ no SEOContent). Valores de 2027 são PROJEÇÃO (PLOA/INPC 5,40%),
  // conferidos no registro (REGISTRY_2027) e no motor: INSS 2027 sobre
  // R$ 1.741,00 = R$ 130,58; sobre R$ 3.000,00 = R$ 243,89; líquido 2027
  // sobre R$ 3.000,00 = R$ 2.756,11 (IRRF R$ 0,00).
  'salario-minimo-2027': {
    title: 'Salário Mínimo 2027 (Projeção): Valor, Líquido e Comparativo com 2026',
    summary:
      'A projeção do salário mínimo 2027 é R$ 1.741,00 (PLOA, aguardando Decreto Presidencial), contra R$ 1.621,00 oficiais em 2026. Veja o líquido estimado e o que muda no INSS, no MEI e na insalubridade.',
    bullets: [
      'Salário mínimo 2027 (projeção): R$ 1.741,00 — R$ 120,00 acima do oficial de 2026 (R$ 1.621,00), alta de 7,40%.',
      'Líquido estimado do mínimo em 2027: R$ 1.610,42 (INSS de R$ 130,58, sem IRRF); em 2026, o líquido do mínimo é R$ 1.499,42.',
      'O valor de 2027 ainda é uma proposta do PLOA: o oficial só é fixado pelo Decreto Presidencial, publicado em dezembro.',
      'O piso é a base da primeira faixa do INSS (7,5%), do piso do seguro-desemprego, do DAS do MEI (5% do mínimo) e da insalubridade (10%, 20% ou 40% do mínimo).',
    ],
    faqs: [
      {
        q: 'Qual é o valor projetado do salário mínimo 2027?',
        a: 'R$ 1.741,00 por mês, conforme o PLOA 2027 — R$ 120,00 acima do oficial de 2026 (R$ 1.621,00). É uma projeção: o valor oficial só é fixado pelo Decreto Presidencial, publicado em dezembro. Até lá, o valor vigente é o oficial de 2026, R$ 1.621,00.',
      },
      {
        q: 'Quanto sobra líquido de um salário mínimo em 2027 (projeção)?',
        a: 'Pela projeção, o INSS sobre R$ 1.741,00 é de R$ 130,58 (7,5%) e não há IRRF, restando R$ 1.610,42 líquidos. Em 2026, o líquido do mínimo é R$ 1.499,42 (INSS de R$ 121,58).',
      },
      {
        q: 'O salário mínimo 2027 já está valendo?',
        a: 'Não. A projeção só passa a valer em 01/01/2027 e apenas se for confirmada pelo Decreto Presidencial. Enquanto o decreto não sai, todas as calculadoras do portal usam o valor oficial de 2026 (R$ 1.621,00).',
      },
      {
        q: 'O que muda com o novo mínimo além do salário?',
        a: 'A primeira faixa do INSS (7,5% até o mínimo), o piso do seguro-desemprego (nenhuma parcela fica abaixo do mínimo), o DAS do MEI (5% do mínimo) e a base da insalubridade (10%, 20% ou 40% do mínimo) acompanham o piso — todos sobem junto com ele.',
      },
    ],
    popularSearches: [
      { to: '/salario-minimo', label: 'Salário Mínimo 2026 (Oficial)' },
      { to: '/salario-liquido-2027', label: 'Salário Líquido 2027 (Projeção)' },
      { to: '/tabela-inss-2027', label: 'Tabela INSS 2027 (Projeção)' },
      { to: '/guia/salario-liquido-2026', label: 'Guia: Salário Líquido 2026' },
    ],
  },
  'tabela-inss-2027': {
    title: 'Tabela INSS 2027 (Projeção): Faixas, Teto e Desconto por Salário',
    summary:
      'Projeção da tabela INSS 2027 com reajuste pelo INPC estimado (5,40%): teto de R$ 8.933,23 e desconto máximo de R$ 1.040,96 por mês — compare com a tabela oficial de 2026.',
    bullets: [
      'Teto do INSS 2027 (projeção): R$ 8.933,23 — desconto máximo de R$ 1.040,96 por mês (em 2026: teto de R$ 8.475,55 e máximo de R$ 988,09).',
      'Faixas progressivas projetadas: 7,5% até R$ 1.741,00; 9% até R$ 3.059,59; 12% até R$ 4.589,40; 14% até o teto.',
      'Sobre R$ 3.000,00, o INSS projetado de 2027 é R$ 243,89 (em 2026: R$ 248,60).',
      'A tabela de 2027 é projeção e aguarda a Portaria MPS/MF de janeiro de 2027; até a publicação, vale a tabela oficial de 2026.',
    ],
    faqs: [
      {
        q: 'Qual é o teto do INSS em 2027 (projeção)?',
        a: 'R$ 8.933,23, com desconto máximo de R$ 1.040,96 por mês. Em 2026, o teto oficial é R$ 8.475,55 e o desconto máximo é R$ 988,09. Os valores de 2027 são projeção (INPC estimado de 5,40%) e aguardam a Portaria MPS/MF de janeiro de 2027.',
      },
      {
        q: 'Quais são as faixas da tabela INSS 2027 (projeção)?',
        a: '7,5% até R$ 1.741,00; 9% de R$ 1.741,01 a R$ 3.059,59; 12% de R$ 3.059,60 a R$ 4.589,40; e 14% de R$ 4.589,41 até o teto de R$ 8.933,23. Acima do teto, o desconto trava em R$ 1.040,96.',
      },
      {
        q: 'Quanto desconta de INSS quem ganha R$ 3.000 em 2027 (projeção)?',
        a: 'R$ 243,89 por mês: 7,5% sobre R$ 1.741,00 (R$ 130,58) mais 9% sobre os R$ 1.259,00 restantes (R$ 113,31). Na tabela oficial de 2026, o desconto sobre R$ 3.000,00 é R$ 248,60.',
      },
      {
        q: 'A tabela INSS 2027 já é oficial?',
        a: 'Não. É uma projeção com base no INPC estimado (5,40%) e no PLOA 2027. A tabela oficial só é fixada pela Portaria Interministerial MPS/MF, publicada em janeiro de 2027. Até lá, as calculadoras usam a tabela oficial de 2026.',
      },
    ],
    popularSearches: [
      { to: '/tabela-inss-irrf', label: 'Tabela INSS 2026 (Oficial)' },
      { to: '/salario-liquido-2027', label: 'Salário Líquido 2027 (Projeção)' },
      { to: '/salario-minimo-2027', label: 'Salário Mínimo 2027 (Projeção)' },
      { to: '/', label: 'Calculadora de Salário Líquido' },
    ],
  },
  'salario-liquido-2027': {
    title: 'Salário Líquido 2027 (Projeção): Simule o Líquido com as Tabelas Projetadas',
    summary:
      'Simule o salário líquido comparando a base oficial de 2026 com a projeção de 2027 (INSS projetado + IRRF da Lei nº 15.270/2025). Sobre R$ 3.000,00, o líquido estimado de 2027 é R$ 2.756,11, contra R$ 2.751,40 em 2026.',
    bullets: [
      'Sobre R$ 3.000,00: líquido estimado de 2027 é R$ 2.756,11 (INSS de R$ 243,89, IRRF R$ 0,00); em 2026, R$ 2.751,40 (INSS de R$ 248,60).',
      'O IRRF não muda de 2026 para 2027: a Lei nº 15.270/2025 (isenção até R$ 5.000,00 e redutor até R$ 7.350,00) tem vigência contínua.',
      'O líquido de 2027 sobe levemente porque as faixas do INSS são reajustadas — o desconto cai um pouco em salários médios.',
      'Todos os valores de 2027 são projeção (PLOA + INPC estimado de 5,40%) e aguardam decreto e portaria oficiais.',
    ],
    faqs: [
      {
        q: 'Quanto sobra líquido de R$ 3.000 em 2027 (projeção)?',
        a: 'R$ 2.756,11: INSS projetado de R$ 243,89 e IRRF de R$ 0,00 (o redutor da Lei nº 15.270/2025 zera o imposto até R$ 5.000,00). Na base oficial de 2026, o líquido é R$ 2.751,40 — diferença de R$ 4,71 a favor de 2027.',
      },
      {
        q: 'O IRRF muda em 2027?',
        a: 'Não, pela regra vigente: a Lei nº 15.270/2025 tem vigência contínua a partir de 2026 — isenção mensal até R$ 5.000,00, redutor linear até R$ 7.350,00 e tributação mínima de alta renda acima de R$ 600 mil/ano. A diferença entre 2026 e 2027 está no INSS (teto e faixas reajustados).',
      },
      {
        q: 'Por que o líquido de 2027 é maior se o teto do INSS subiu?',
        a: 'Porque as faixas do INSS são reajustadas pelo INPC: a primeira faixa (7,5%) passa a ir até R$ 1.741,00 e a segunda (9%) até R$ 3.059,59. Em salários médios, uma parte maior do salário cai nas faixas de alíquota menor, e o desconto total cai levemente — sobre R$ 3.000,00, de R$ 248,60 para R$ 243,89.',
      },
      {
        q: 'Posso confiar na simulação de 2027 para negociar salário?',
        a: 'Como estimativa, sim — mas com ressalva: os valores de 2027 são projeção (PLOA + INPC estimado de 5,40%) e só se confirmam com o Decreto Presidencial do salário mínimo e a Portaria MPS/MF do INSS. Use a simulação de 2026 para valores oficiais e a de 2027 como cenário provável.',
      },
    ],
    popularSearches: [
      { to: '/', label: 'Salário Líquido 2026 (Oficial)' },
      { to: '/tabela-inss-2027', label: 'Tabela INSS 2027 (Projeção)' },
      { to: '/salario-minimo-2027', label: 'Salário Mínimo 2027 (Projeção)' },
      { to: '/tabela-inss-irrf', label: 'Tabelas INSS e IRRF 2026' },
    ],
  },
};
