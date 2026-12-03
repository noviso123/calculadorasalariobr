import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ViewType } from '../types';
import {
  ACTIVE_YEAR,
  COMPARATIVE_YEAR,
  INSS_CEILING,
  INSS_MAX_CONTRIBUTION,
  MEI_DAS_BOTH,
  MEI_DAS_COMMERCE,
  MEI_DAS_INSS_5_PERCENT,
  MEI_DAS_SERVICES,
  MINIMUM_WAGE,
  PIS_BASE_YEAR,
  PIS_INCOME_LIMIT,
  PIS_MAX_VALUE,
  UNEMPLOYMENT_MAX_VALUE,
  UNEMPLOYMENT_MIN_VALUE,
} from '../config/taxConstants';
import { calculateSalary, calculateThirteenth, calculateVacation } from '../services/taxService';
import { formatCurrency } from '../utils/formatters';
import { ShieldCheck, ChevronRight, FileText, HelpCircle, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import Schema from './Schema';
import AdUnit from './AdUnit';
import { ADSENSE_SLOTS } from '../config/adSlots';
import { ROUTE_GUIDES } from '../data/routeGuides';
import { CATEGORY_BLOG_ARTICLES } from '../data/categoryArticles';
import { ROUTE_DEEP_CONTENT } from '../data/routeDeepContent';
import { ROUTE_FOUNDATIONS } from '../data/routeFoundations';

const InternalLink = ({ to, label }: { to: string; label: string }) => (
  <Link
    to={to}
    className="text-blue-600 font-bold hover:underline cursor-pointer inline-flex items-center gap-1"
  >
    {label}
    <ChevronRight size={12} strokeWidth={3} />
  </Link>
);

const FaqDetails = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <details className="group border-t border-slate-100 py-4">
    <summary className="flex items-center justify-between cursor-pointer list-none font-bold text-slate-700 hover:text-blue-700 transition-colors gap-3">
      <span className="flex items-center gap-2.5 text-sm md:text-base">
        <HelpCircle size={18} className="text-blue-500 shrink-0" />
        {title}
      </span>
      <span className="text-slate-400 text-xs font-black group-open:rotate-180 transition-transform shrink-0">▼</span>
    </summary>
    <div className="mt-3 pl-7 text-sm text-slate-600 leading-relaxed space-y-2">{children}</div>
  </details>
);

const SALARY_REFERENCE_POINTS = [
  MINIMUM_WAGE, 2000, 2500, 3000, 3500, 4000, 5000, 6000, 7350, INSS_CEILING, 10000, 15000,
];

const RELATED_TOOLS: { view: ViewType; to: string; title: string; desc: string }[] = [
  { view: 'salary', to: '/', title: `Salário Líquido ${ACTIVE_YEAR}`, desc: 'INSS, IRRF e FGTS mensais' },
  { view: 'tables', to: '/tabela-inss-irrf', title: `Tabelas INSS e IRRF ${ACTIVE_YEAR}`, desc: `Base ${ACTIVE_YEAR} e comparativo ${COMPARATIVE_YEAR}` },
  { view: 'vacation', to: '/ferias', title: 'Férias CLT', desc: '1/3 constitucional, abono e faltas' },
  { view: 'thirteenth', to: '/decimo-terceiro', title: '13º Salário', desc: '1ª e 2ª parcelas com descontos' },
  { view: 'termination', to: '/rescisao', title: 'Rescisão (TRCT)', desc: 'Aviso, multa 40% FGTS e acordo' },
  { view: 'overtime', to: '/horas-extras', title: 'Horas Extras & DSR', desc: '50%, 100% e noturno 52m30s' },
  { view: 'unemployment', to: '/seguro-desemprego', title: 'Seguro-Desemprego', desc: `Valor e parcelas MTE ${ACTIVE_YEAR}` },
  { view: 'fgts', to: '/fgts', title: 'FGTS & Aniversário', desc: 'Projeção de saldo e 7 faixas' },
  { view: 'pis', to: '/pis-pasep', title: `PIS / PASEP ${ACTIVE_YEAR}`, desc: `Limite de renda ${formatCurrency(PIS_INCOME_LIMIT)} (EC 135)` },
  { view: 'irpf', to: '/irpf-simulador', title: `Simulador IRPF ${ACTIVE_YEAR}`, desc: 'Redutor Lei 15.270 e alta renda' },
  { view: 'compare', to: '/comparar', title: `CLT vs PJ ${ACTIVE_YEAR}`, desc: `MEI ${formatCurrency(MEI_DAS_SERVICES)}, Fator R e anual` },
  { view: 'employer_cost', to: '/custo-funcionario', title: 'Custo Funcionário', desc: 'Simples Nacional vs Lucro Real' },
];

type RouteCategory =
  | 'clt'
  | 'financiamento'
  | 'investimentos'
  | 'veiculos'
  | 'tempo'
  | 'utilidades'
  | 'saude'
  | 'renda_digital'
  | 'conversores';

const getRouteCategory = (view: string): RouteCategory => {
  if (['calculadora-imc', 'calculadora-agua', 'calculadora-calorias'].includes(view)) {
    return 'saude';
  }
  if (
    [
      'como-ganhar-dinheiro-na-internet',
      'como-ganhar-dinheiro-2027',
      'como-ganhar-renda-extra',
      'salario-exterior-home-office',
      'ganhos-youtube-tiktok',
    ].includes(view)
  ) {
    return 'renda_digital';
  }
  if (
    ['conversor-moedas', 'conversor-medidas', 'conversor-texto', 'calculadora-normal', 'gerador-senhas'].includes(view)
  ) {
    return 'conversores';
  }
  if (['simulador-ipva', 'financiamento-veiculo', 'alcool-ou-gasolina', 'lucro-motorista-app'].includes(view)) {
    return 'veiculos';
  }
  if (
    [
      'financiamento-price-sac',
      'financiamento-imobiliario',
      'minha-casa-minha-vida',
      'consigned',
      'consigned_portability',
      'conversor-juros',
    ].includes(view)
  ) {
    return 'financiamento';
  }
  if (
    [
      'juros-compostos',
      'juros-simples',
      'rendimento-poupanca',
      'simulador-cdb-lci',
      'correcao-ipca',
      'orcamento-pessoal',
      'reserva-emergencia',
      'vista-ou-parcelado',
      'cashback',
      'melhores-cartoes-credito',
    ].includes(view)
  ) {
    return 'investimentos';
  }
  if (
    [
      'feriados-nacionais',
      'dias-entre-datas',
      'dia-da-semana',
      'calculadora-idade',
      'calendario-trabalhista',
      'horas-trabalhadas',
    ].includes(view)
  ) {
    return 'tempo';
  }
  if (
    [
      'consumo-energia',
      'consumo-agua',
      'ar-condicionado',
      'porcentagem',
      'regra-de-tres',
      'calculadora-desconto',
      'preco-de-venda',
      'custo-impressao-3d',
    ].includes(view)
  ) {
    return 'utilidades';
  }
  return 'clt';
};

const CATEGORY_TOOLS: Record<RouteCategory, { to: string; title: string; desc: string }[]> = {
  veiculos: [
    { to: '/financiamento-veiculo', title: 'Financiamento de Veículo', desc: 'Parcelas, entrada e juros totais' },
    { to: '/simulador-ipva', title: 'Simulador de IPVA', desc: 'Cota única com desconto ou parcelado' },
    { to: '/alcool-ou-gasolina', title: 'Álcool ou Gasolina', desc: 'Regra dos 70% e custo por km' },
    { to: '/lucro-motorista-app', title: 'Motorista de App', desc: 'Carro alugado vs próprio e MEI' },
    { to: '/financiamento-price-sac', title: 'Tabela Price vs SAC', desc: 'Compare amortizações e juros' },
    { to: '/vista-ou-parcelado', title: 'À Vista ou Parcelado', desc: 'Vale a pena o desconto à vista?' },
  ],
  financiamento: [
    { to: '/financiamento-price-sac', title: 'Tabela Price vs SAC', desc: 'Compare parcelas fixas e decrescentes' },
    { to: '/financiamento-imobiliario', title: 'Financiamento Imobiliário', desc: 'Simule entrada, prazo e renda' },
    { to: '/minha-casa-minha-vida', title: 'Minha Casa Minha Vida', desc: 'Faixas de renda e subsídio' },
    { to: '/financiamento-veiculo', title: 'Financiamento de Veículo', desc: 'Parcelas, entrada e juros totais' },
    { to: '/portabilidade-consignado', title: 'Portabilidade Consignado', desc: 'Compare taxas e economia total' },
    { to: '/conversor-juros', title: 'Conversor de Taxas', desc: 'Juros mensais para anuais' },
  ],
  investimentos: [
    { to: '/juros-compostos', title: 'Juros Compostos', desc: 'Projeção de aportes e rendimentos' },
    { to: '/simulador-cdb-lci', title: 'CDB vs LCI/LCA', desc: 'Compare rendimento líquido com IR' },
    { to: '/rendimento-poupanca', title: 'Rendimento da Poupança', desc: 'Regra Selic e aniversário mensal' },
    { to: '/correcao-ipca', title: 'Correção pelo IPCA', desc: 'Poder de compra e ganho real' },
    { to: '/reserva-emergencia', title: 'Reserva de Emergência', desc: 'Meta ideal de 6 a 12 meses' },
    { to: '/orcamento-pessoal', title: 'Orçamento 50-30-20', desc: 'Planeje seus gastos mensais' },
  ],
  tempo: [
    { to: '/feriados-nacionais', title: `Feriados Nacionais ${ACTIVE_YEAR}`, desc: 'Obrigatórios, facultativos e .ics' },
    { to: '/dias-entre-datas', title: 'Dias Entre Datas', desc: 'Contagem de dias corridos e úteis' },
    { to: '/dia-da-semana', title: 'Dia da Semana', desc: 'Descubra o dia de qualquer data' },
    { to: '/calculadora-idade', title: 'Calculadora de Idade', desc: 'Anos, meses, dias e aniversário' },
    { to: '/calendario-trabalhista', title: 'Calendário Trabalhista', desc: 'Prazos de folha, 13º e férias' },
    { to: '/horas-trabalhadas', title: 'Horas Trabalhadas', desc: 'Cartão de ponto e intervalos' },
  ],
  utilidades: [
    { to: '/consumo-energia', title: 'Consumo de Energia (kWh)', desc: 'Conta de luz e bandeiras ANEEL' },
    { to: '/consumo-agua', title: 'Consumo e Conta de Água', desc: 'Simule m³, faixas, esgoto e vazamentos' },
    { to: '/ar-condicionado', title: 'Cálculo de BTUs', desc: 'Potência ideal por ambiente' },
    { to: '/porcentagem', title: 'Calculadora de Porcentagem', desc: 'Variações, acréscimos e descontos' },
    { to: '/regra-de-tres', title: 'Regra de Três Simples', desc: 'Proporção direta e inversa' },
    { to: '/preco-de-venda', title: 'Preço de Venda e Margem', desc: 'Markup, taxas e lucro real' },
  ],
  saude: [
    { to: '/calculadora-imc', title: 'Calculadora de IMC', desc: 'Classificação OMS, Idosos 60+ e TMB' },
    { to: '/calculadora-agua', title: 'Água Diária Ideal', desc: 'Litros e copos por peso e treino' },
    { to: '/calculadora-calorias', title: 'Calorias & Macros', desc: 'TMB, TDEE, proteínas e carboidratos' },
    { to: '/calculadora-idade', title: 'Calculadora de Idade', desc: 'Anos, meses, dias e próximo aniversário' },
    { to: '/conversor-medidas', title: 'Conversor de Medidas', desc: 'Peso, altura, volume e temperatura' },
    { to: '/orcamento-pessoal', title: 'Orçamento 50-30-20', desc: 'Organize gastos com saúde e bem-estar' },
  ],
  renda_digital: [
    { to: '/salario-exterior-home-office', title: 'Salário Exterior (USD/EUR)', desc: 'Simples Nacional exportação vs Carnê-Leão' },
    { to: '/ganhos-youtube-tiktok', title: 'YouTube, TikTok & Kwai', desc: 'RPM em dólar, W-8BEN e impostos' },
    { to: '/como-ganhar-dinheiro-na-internet', title: 'Ganhar Dinheiro Online', desc: 'Guia completo + planejador de meta' },
    { to: '/como-ganhar-dinheiro-2027', title: 'Ganhar Dinheiro em 2027', desc: 'IA, moeda forte e planejamento fiscal' },
    { to: '/como-ganhar-renda-extra', title: 'Como Ganhar Renda Extra', desc: 'Apps, revenda, milhas e meta diária' },
    { to: '/preco-de-venda', title: 'Preço de Venda e Margem', desc: 'Taxas de marketplace e lucro líquido' },
    { to: '/custo-impressao-3d', title: 'Custo Impressão 3D', desc: 'Shopee, Mercado Livre e lucro real' },
  ],
  conversores: [
    { to: '/conversor-moedas', title: 'Conversor de Moedas', desc: '15 moedas, IOF, spread e cotação livre' },
    { to: '/conversor-medidas', title: 'Conversor de Medidas', desc: 'Celsius, Fahrenheit, Kelvin, km, kg, GB' },
    { to: '/conversor-texto', title: 'Conversor de Texto', desc: 'Maiúsculo, minúsculo, slug e contador' },
    { to: '/calculadora-normal', title: 'Calculadora Normal', desc: 'Básica, científica, memória e histórico' },
    { to: '/gerador-senhas', title: 'Gerador de Senhas', desc: 'Senhas fortes locais com entropia' },
    { to: '/porcentagem', title: 'Calculadora de Porcentagem', desc: 'Acréscimos, descontos e variações' },
  ],
  clt: RELATED_TOOLS.map(({ to, title, desc }) => ({ to, title, desc })),
};

const CATEGORY_DEEP_DIVE: Record<
  RouteCategory,
  {
    referenceLabel: string;
    referenceText: string;
    practicalTip: string;
    checklist: string[];
    howToInterpret: string;
    commonMistakes: string[];
  }
> = {
  veiculos: {
    referenceLabel: 'Fontes e Normas Automotivas',
    referenceText:
      'Referências baseadas na Tabela FIPE, alíquotas estaduais das SEFAZ, Código de Defesa do Consumidor e padrões de eficiência energética do INMETRO.',
    practicalTip:
      'Compare sempre o Custo Efetivo Total (CET) no financiamento e o gasto real por quilômetro rodado (combustível + manutenção + IPVA/seguro).',
    checklist: [
      'Conferir CET e seguros embutidos antes de assinar o contrato.',
      'Simular entrada maior para reduzir drasticamente o total de juros.',
      'Provisionar IPVA, licenciamento e manutenção preventiva por km.',
    ],
    howToInterpret:
      'Observe principalmente o total de juros pagos ao longo do contrato e o custo real por km ou mês. Uma parcela aparentemente baixa em 60x pode custar quase dois veículos ao final.',
    commonMistakes: [
      'Olhar apenas o valor da parcela sem conferir a taxa mensal e o CET total.',
      'Ignorar seguro, IPVA, pneus e depreciação ao calcular lucro ou gasto mensal.',
      'Financiar com entrada muito baixa por prazos longos (48x a 60x).',
    ],
  },
  financiamento: {
    referenceLabel: 'Normas do Banco Central e Sistema Financeiro',
    referenceText:
      'Baseado em Matemática Financeira padrão (Sistemas Price e SAC), Resolução CMN/BACEN nº 4.292/2013 (Portabilidade) e diretrizes habitacionais do SFH.',
    practicalTip:
      'Evite comprometer mais de 30% a 35% da sua renda líquida em parcelas e avalie amortizações extras para cortar juros futuros pela raiz.',
    checklist: [
      'Comparar parcelas fixas (Price) contra decrescentes (SAC).',
      'Solicitar o DED e comparar a taxa mensal equivalente com outro banco.',
      'Verificar IOF, tarifas de registro e possibilidade de usar FGTS.',
    ],
    howToInterpret:
      'Compare o saldo total pago até a quitação (Principal + Juros), não só a primeira parcela. Na portabilidade ou amortização, confirme se há redução de prazo ou de taxa real.',
    commonMistakes: [
      'Alongar o prazo para baixar a parcela achando que houve economia (os juros totais sobem).',
      'Desconsiderar seguros obrigatórios (MIP/DFI) e taxas administrativas no CET.',
      'Não pesquisar portabilidade quando os juros de mercado caem.',
    ],
  },
  investimentos: {
    referenceLabel: 'Indicadores BACEN, Receita Federal e IBGE',
    referenceText:
      'Utiliza juros compostos equivalentes, regra vigente da poupança (BACEN), tabela regressiva de IR da Receita Federal (22,5% a 15%) e IPCA oficial (IBGE).',
    practicalTip:
      'Olhe sempre para a rentabilidade líquida acima da inflação (ganho real) e respeite a liquidez necessária para a sua reserva de emergência.',
    checklist: [
      'Descontar Imposto de Renda e inflação ao comparar CDB vs LCI/LCA.',
      'Manter a reserva de emergência em liquidez diária com FGC ou Tesouro.',
      'Reavaliar aportes mensais aproveitando o efeito dos juros compostos.',
    ],
    howToInterpret:
      'Separe o rendimento nominal do ganho real (acima do IPCA) e confira a liquidez antes de aplicar. Pequenas diferenças de taxa anual mudam muito o saldo em 5 a 20 anos.',
    commonMistakes: [
      'Comparar CDB tributado com LCI/LCA isenta olhando apenas o % do CDI bruto.',
      'Multiplicar taxa mensal por 12 em vez de usar juros compostos equivalentes.',
      'Imobilizar a reserva de emergência em títulos sem liquidez diária.',
    ],
  },
  tempo: {
    referenceLabel: 'Legislação de Feriados e Calendário Oficial',
    referenceText:
      'Calculado pelo calendário gregoriano completo com base nas Leis Federais nº 662/1949, nº 9.093/1995 e nº 14.759/2023 (Consciência Negra) e IN MTE nº 2.',
    practicalTip:
      'Diferencie feriados nacionais obrigatórios de pontos facultativos e utilize a exportação .ics para sincronizar todas as datas no calendário.',
    checklist: [
      'Conferir se a data é feriado nacional, estadual/municipal ou facultativo.',
      'Validar prazos trabalhistas e bancários considerando apenas dias úteis.',
      'Exportar o calendário (.ics) ou salvar em PDF para planejamento anual.',
    ],
    howToInterpret:
      'Confira sempre se a contagem usa dias corridos ou dias úteis e lembre que feriados estaduais/municipais (como aniversário da cidade) também afetam prazos locais.',
    commonMistakes: [
      'Tratar ponto facultativo (Carnaval/Corpus Christi) como feriado nacional obrigatório.',
      'Esquecer que sábado conta como dia útil para pagamento salarial (IN MTE nº 2).',
      'Somar horas e minutos de ponto na base decimal (1h30 = 1,5h, e não 1,30h).',
    ],
  },
  utilidades: {
    referenceLabel: 'Padrões Técnicos ANEEL, Procel e Varejo',
    referenceText:
      'Parâmetros alinhados às bandeiras tarifárias da ANEEL, tabelas de potência Procel/BTUs e matemática comercial de precificação.',
    practicalTip:
      'Pequenos ajustes no dia a dia (bandeira tarifária, potência de BTUs correta ou margem sobre preço final) geram grande economia mensal.',
    checklist: [
      'Conferir potência em Watts ou metragem real do ambiente antes de simular.',
      'Aplicar bandeira tarifária e taxa de iluminação no cálculo de energia.',
      'Diferenciar Markup sobre custo de Margem Real sobre preço de venda.',
    ],
    howToInterpret:
      'Valide cada premissa de entrada (Watts do aparelho, metragem e sol direto, tarifa real de kWh na fatura ou taxa total do marketplace) para obter previsões fiéis à sua realidade.',
    commonMistakes: [
      'Confundir Markup sobre custo com Margem de Lucro sobre o preço final de venda.',
      'Calcular conta de luz ignorando bandeira tarifária e taxa de iluminação pública.',
      'Somar descontos sucessivos diretamente (10% + 10% dá 19%, e não 20%).',
    ],
  },
  saude: {
    referenceLabel: 'Diretrizes OMS, OPAS/Lipschitz e Mifflin-St Jeor',
    referenceText:
      'Classificação baseada nos padrões da Organização Mundial da Saúde (OMS) para adultos, critério de Lipschitz/OPAS para idosos (60+ anos) e equação de Mifflin-St Jeor para TMB.',
    practicalTip:
      'Utilize o IMC como triagem inicial junto à sua idade exata e ao gasto calórico diário (TDEE), sempre validando metas nutricionais com profissional de saúde.',
    checklist: [
      'Informar idade exata para aplicar automaticamente a faixa de adulto (OMS) ou idoso 60+ (Lipschitz).',
      'Selecionar o nível real de atividade física semanal para calcular o TDEE.',
      'Complementar o IMC com circunferência abdominal ou bioimpedância se tiver alta massa muscular.',
    ],
    howToInterpret:
      'Observe sua classificação ajustada à faixa etária, o intervalo de peso saudável em kg e a estimativa de calorias diárias (TMB e TDEE) para manutenção ou déficit moderado.',
    commonMistakes: [
      'Aplicar a mesma régua de IMC adulto (18,5–24,9) em idosos com 60+ anos (o adequado é 22–27).',
      'Usar o IMC isolado para atletas ou praticantes avançados de musculação.',
      'Adotar dietas restritivas abaixo da Taxa Metabólica Basal sem acompanhamento médico.',
    ],
  },
  renda_digital: {
    referenceLabel: 'Legislação Tributária Digital, Exportação e W-8BEN',
    referenceText:
      `Baseado nas regras de Carnê-Leão ${ACTIVE_YEAR} (Lei nº 15.270/2025), MEI, Simples Nacional (Anexo III/V + Fator R com isenção de PIS/COFINS/ISS na exportação) e retenção IRS W-8BEN.`,
    practicalTip:
      'Compare sempre o ganho líquido final após spread cambial, taxas de plataforma e imposto brasileiro antes de escolher entre PF, MEI ou Simples Nacional.',
    checklist: [
      'Enviar o formulário fiscal W-8BEN no AdSense/YouTube para evitar retenção global de 24%.',
      'Comparar Carnê-Leão (PF) contra Simples Nacional (Fator R 28%) ao superar a faixa de isenção.',
      'Calcular todas as despesas e metas diárias antes de precificar serviços ou vendas.',
    ],
    howToInterpret:
      'Analise a diferença entre o valor bruto em moeda estrangeira ou faturamento e o valor líquido que realmente sobra após spread cambial, retenções na fonte e tributos.',
    commonMistakes: [
      'Esquecer de enviar o W-8BEN e perder 24% de toda a receita mundial no YouTube/AdSense.',
      'Receber salários altos do exterior na Pessoa Física pagando até 27,5% de IR sem comparar o CNPJ exportador.',
      'Ignorar taxas de plataformas, câmbio e custos invisíveis ao estipular metas de renda extra.',
    ],
  },
  conversores: {
    referenceLabel: 'Padrões Técnicos de Conversão e Formatação',
    referenceText:
      'Conversões padronizadas no navegador com validação instantânea, precisão numérica e processamento local sem envio de dados a servidores externos.',
    practicalTip:
      'Confira sempre a unidade, o formato ou a codificação selecionada antes de copiar ou exportar o resultado final.',
    checklist: [
      'Validar o formato de entrada e a unidade de destino antes de copiar o resultado.',
      'Conferir arredondamentos, acentos ou caracteres especiais quando aplicável.',
      'Usar os botões de cópia rápida para evitar erros manuais de digitação.',
    ],
    howToInterpret:
      'Os resultados são calculados em tempo real no seu dispositivo para referência imediata e conferência prática.',
    commonMistakes: [
      'Copiar o resultado sem verificar se a unidade ou o formato selecionado corresponde ao destino desejado.',
      'Ignorar diferenças entre padrões métricos, imperiais ou codificações de texto.',
      'Não revisar espaços extras ou separadores decimais ao colar em planilhas e sistemas.',
    ],
  },
  clt: {
    referenceLabel: 'Legislação Trabalhista e Previdenciária',
    referenceText:
      `Parâmetros alinhados à CLT (Decreto-lei nº 5.452/1943), tabelas progressivas oficiais de INSS (Portaria MPS/MF nº 13/2026) e IRRF vigentes em ${ACTIVE_YEAR} (Lei nº 15.270/2025), além de FGTS e MTE.`,
    practicalTip:
      'Verifique sempre como horas extras habituais, adicionais e faltas impactam automaticamente férias, 13º salário, FGTS e eventual rescisão.',
    checklist: [
      'Conferir alíquota efetiva de INSS e dedução mais vantajosa no IRRF.',
      'Validar reflexos em DSR, 13º salário, férias + 1/3 e FGTS (8%).',
      'Guardar o resumo em PDF para comparar com seu holerite oficial.',
    ],
    howToInterpret:
      'Note a diferença entre alíquota nominal da faixa e alíquota efetiva descontada no holerite, além do patrimônio indireto formado pelo FGTS (8%) e 13º/férias proporcionais.',
    commonMistakes: [
      'Aplicar a alíquota máxima de INSS/IRRF sobre todo o salário em vez do cálculo progressivo.',
      'Esquecer que o desconto de FGTS (8%) não sai do salário líquido do trabalhador.',
      'Comparar salário CLT mensal com proposta PJ sem incluir 13º, férias + 1/3, FGTS e INSS.',
    ],
  },
};

const MethodologyFooter = ({ isGeneric }: { isGeneric?: boolean }) => (
  <div className="mt-8 pt-6 border-t border-slate-200 text-xs text-slate-500 bg-slate-50 p-4 sm:p-5 rounded-2xl flex items-start gap-3">
    <ShieldCheck size={18} className="text-blue-500 mt-0.5 shrink-0" />
    <p className="leading-relaxed">
      {isGeneric ? (
        <>
          <strong>Transparência e Metodologia {ACTIVE_YEAR}:</strong> Os cálculos são executados 100% localmente
          no seu navegador com fórmulas matemáticas e financeiras padronizadas (Tabela Price, SAC, juros compostos
          e indicadores públicos de {ACTIVE_YEAR}). Os resultados têm caráter informativo e educacional.
        </>
      ) : (
        <>
          <strong>Transparência Legal e Metodologia {ACTIVE_YEAR}:</strong> Os cálculos ativos utilizam a base oficial
          vigente de {ACTIVE_YEAR} — <strong>Decreto nº 12.797/2025</strong> (Salário Mínimo de {formatCurrency(MINIMUM_WAGE)}),{' '}
          <strong>Portaria Interministerial MPS/MF nº 13/2026</strong> (teto do INSS de {formatCurrency(INSS_CEILING)}),{' '}
          <strong>CLT</strong> (Decreto-lei nº 5.452/1943), <strong>Lei nº 15.270/2025</strong> (isenção de IRRF
          até R$ 5.000,00, redutor linear até R$ 7.350,00 e tributação mínima alta renda),{' '}
          <strong>EC nº 135/2024</strong> (limite de {formatCurrency(PIS_INCOME_LIMIT)} no PIS/PASEP ano-base {PIS_BASE_YEAR}),{' '}
          <strong>Lei nº 13.932/2019</strong> (FGTS Saque-Aniversário) e <strong>Lei nº 14.431/2022</strong> (Consignado).
          Mudanças e previsões para {COMPARATIVE_YEAR} são exibidas separadamente no{' '}
          <Link to="/tabela-inss-irrf#comparativo-2026-2027" className="text-blue-700 font-bold hover:underline">
            Comparativo 2026 × 2027
          </Link>
          .
        </>
      )}
    </p>
  </div>
);

interface Props {
  view: ViewType | string;
}

const EMPTY_EXTRAS = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: false,
};

const EMPTY_CONSIGNED = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

const quickSalary = (grossSalary: number) =>
  calculateSalary({
    grossSalary,
    includeDependents: false,
    dependents: 0,
    otherDiscounts: 0,
    healthInsurance: 0,
    transportVoucherPercent: 6,
    includeTransportVoucher: false,
    includeExtras: false,
    extras: EMPTY_EXTRAS,
    includeConsigned: false,
    consigned: EMPTY_CONSIGNED,
  });

const quickVacation = (grossSalary: number) =>
  calculateVacation({
    grossSalary,
    includeDependents: false,
    dependents: 0,
    daysTaken: 30,
    sellDays: false,
    daysSold: 0,
    advanceThirteenth: false,
    unjustifiedAbsences: 0,
    includeExtras: false,
    extras: EMPTY_EXTRAS,
    includeConsigned: false,
    consigned: EMPTY_CONSIGNED,
  });

const quickThirteenth = (grossSalary: number) =>
  calculateThirteenth({
    grossSalary,
    monthsWorked: 12,
    includeDependents: false,
    dependents: 0,
    includeExtras: false,
    extras: EMPTY_EXTRAS,
    includeConsigned: false,
    consigned: EMPTY_CONSIGNED,
  });

const SEOContent: React.FC<Props> = ({ view }) => {
  const referenceRows = useMemo(() => {
    if (view !== 'salary') return [];
    return SALARY_REFERENCE_POINTS.map((gross) => quickSalary(gross));
  }, [view]);

  const faqExamples = useMemo(() => {
    const sMin = quickSalary(MINIMUM_WAGE);
    const s1700 = quickSalary(1700);
    const s1800 = quickSalary(1800);
    const s1900 = quickSalary(1900);
    const s2000 = quickSalary(2000);
    const s2400 = quickSalary(2400);
    const s3000 = quickSalary(3000);
    const s4000 = quickSalary(4000);
    const s5000 = quickSalary(5000);
    const s8000 = quickSalary(8000);
    const s8500 = quickSalary(8500);
    const s9000 = quickSalary(9000);
    const s10000 = quickSalary(10000);
    const s11000 = quickSalary(11000);
    const s12000 = quickSalary(12000);
    const s15000 = quickSalary(15000);
    const s16000 = quickSalary(16000);
    const s20000 = quickSalary(20000);
    const vMin = quickVacation(MINIMUM_WAGE);
    const v3000 = quickVacation(3000);
    const t2000 = quickThirteenth(2000);
    const t3000 = quickThirteenth(3000);
    return {
      sMin,
      s1700,
      s1800,
      s1900,
      s2000,
      s2400,
      s3000,
      s4000,
      s5000,
      s8000,
      s8500,
      s9000,
      s10000,
      s11000,
      s12000,
      s15000,
      s16000,
      s20000,
      vMin,
      v3000,
      t2000,
      t3000,
    };
  }, []);

  const faqMap: Record<ViewType, { q: string; a: string }[]> = {
    salary: [
      {
        q: 'O que é CLT (Consolidação das Leis do Trabalho) e quais direitos garante?',
        a: 'A CLT (Decreto-Lei nº 5.452/1943) é a legislação que rege o trabalho formal com carteira assinada no Brasil. Garante salário mínimo, jornada máxima de 44h semanais, descanso semanal remunerado, férias anuais + 1/3, 13º salário, FGTS de 8% pago pela empresa, INSS, seguro-desemprego e multa de 40% na demissão sem justa causa.',
      },
      {
        q: `Como funciona o cálculo do salário líquido em ${ACTIVE_YEAR}?`,
        a: `O cálculo aplica a tabela progressiva do INSS ${ACTIVE_YEAR} (7,5% a 14% sobre faixas até o teto de ${formatCurrency(INSS_CEILING)}, com desconto máximo de ${formatCurrency(INSS_MAX_CONTRIBUTION)}) e o IRRF conforme a Lei nº 15.270/2025.`,
      },
      {
        q: `Qual o valor do salário mínimo e da isenção de IR em ${ACTIVE_YEAR}?`,
        a: `O salário mínimo em ${ACTIVE_YEAR} é de ${formatCurrency(MINIMUM_WAGE)}, enquanto a Lei nº 15.270/2025 garante isenção total de IRRF para rendimentos tributáveis mensais até R$ 5.000,00 e redução gradual entre R$ 5.000,01 e R$ 7.350,00.`,
      },
      {
        q: `Quanto desconta de INSS sobre 1 salário mínimo (${formatCurrency(MINIMUM_WAGE)}) em ${ACTIVE_YEAR}?`,
        a: `Quem ganha exatamente ${formatCurrency(MINIMUM_WAGE)} paga apenas a primeira faixa de 7,5%, totalizando ${formatCurrency(faqExamples.sMin.inss)} de INSS, ficando isento de IRRF e recebendo ${formatCurrency(faqExamples.sMin.finalNetSalary)} líquidos.`,
      },
      {
        q: 'Insalubridade e periculosidade podem ser acumuladas?',
        a: 'Não. Conforme o Art. 193 §2º da CLT, os adicionais não se acumulam: o trabalhador recebe apenas o adicional mais vantajoso entre insalubridade (10%, 20% ou 40% do salário mínimo) e periculosidade (30% do salário base).',
      },
      {
        q: 'Quem ganha R$ 1.800 desconta quanto?',
        a: `Em ${ACTIVE_YEAR}, quem ganha R$ 1.800,00 brutos (sem dependentes ou benefícios) tem desconto apenas do INSS progressivo (${formatCurrency(faqExamples.s1800.inss)}) e fica totalmente isento de IRRF (isenção até R$ 5.000,00), recebendo ${formatCurrency(faqExamples.s1800.finalNetSalary)} líquidos.`,
      },
      {
        q: 'Quem ganha 3 mil brutos recebe quanto líquido?',
        a: `Em ${ACTIVE_YEAR}, um salário bruto de R$ 3.000,00 sofre apenas o desconto progressivo do INSS (${formatCurrency(faqExamples.s3000.inss)}) e tem isenção total de IRRF pela Lei nº 15.270/2025, resultando em ${formatCurrency(faqExamples.s3000.finalNetSalary)} líquidos (sem considerar vale-transporte ou outros descontos opcionais).`,
      },
      {
        q: 'Quem ganha 4.000 bruto recebe quanto líquido?',
        a: `Em ${ACTIVE_YEAR}, quem recebe R$ 4.000,00 brutos desconta ${formatCurrency(faqExamples.s4000.inss)} de INSS progressivo e permanece isento de IRRF (faixa de isenção até R$ 5.000,00), recebendo ${formatCurrency(faqExamples.s4000.finalNetSalary)} líquidos na conta.`,
      },
      {
        q: 'Quem ganha 12 mil brutos recebe quanto líquido?',
        a: `Em ${ACTIVE_YEAR}, um salário bruto de R$ 12.000,00 atinge o teto do INSS (desconto máximo de ${formatCurrency(INSS_MAX_CONTRIBUTION)} sobre o teto de ${formatCurrency(INSS_CEILING)}) e entra na alíquota máxima de 27,5% do IRRF (${formatCurrency(faqExamples.s12000.irpf)}, sem dependentes), resultando em ${formatCurrency(faqExamples.s12000.finalNetSalary)} líquidos.`,
      },
      {
        q: 'Quem recebe R$ 1.700, R$ 1.900 ou R$ 2.000 bruto recebe quanto líquido?',
        a: `Com a isenção de IRRF até R$ 5.000,00 (Lei nº 15.270/2025), essas faixas pagam apenas o INSS progressivo (7,5% a 9%): quem ganha R$ 1.700,00 recebe ${formatCurrency(faqExamples.s1700.finalNetSalary)}; R$ 1.900,00 recebe ${formatCurrency(faqExamples.s1900.finalNetSalary)}; e R$ 2.000,00 recebe ${formatCurrency(faqExamples.s2000.finalNetSalary)} líquidos.`,
      },
      {
        q: 'Quem ganha R$ 2.400 desconta quanto?',
        a: `Sobre R$ 2.400,00 brutos não há desconto de IRRF (isento até R$ 5.000,00). O desconto obrigatório é apenas o INSS progressivo (${formatCurrency(faqExamples.s2400.inss)} em ${ACTIVE_YEAR}), sobrando ${formatCurrency(faqExamples.s2400.finalNetSalary)} líquidos antes de benefícios opcionais.`,
      },
      {
        q: 'Quem ganha R$ 5.000 ou R$ 5.300 bruto paga quanto de Imposto de Renda e recebe quanto líquido?',
        a: `Quem ganha até R$ 5.000,00 brutos tem isenção total de IRRF e paga apenas o INSS (${formatCurrency(faqExamples.s5000.inss)} em ${ACTIVE_YEAR}), recebendo ${formatCurrency(faqExamples.s5000.finalNetSalary)} líquidos. Já R$ 5.300,00 têm INSS de R$ 543,51, IRRF de R$ 108,84 e líquido de R$ 4.647,65.`,
      },
      {
        q: 'Quem ganha R$ 6.000, R$ 6.500 ou R$ 6.700 paga quanto de Imposto de Renda?',
        a: 'Em 2026 (sem dependentes), aplica-se o redutor gradual da Lei nº 15.270/2025 até R$ 7.350,00: R$ 6.000,00 têm INSS de R$ 641,51, IRRF de R$ 385,10 e líquido de R$ 4.973,39; R$ 6.500,00 têm INSS de R$ 711,51, IRRF de R$ 569,92 e líquido de R$ 5.218,57; R$ 6.700,00 têm INSS de R$ 739,51, IRRF de R$ 643,85 e líquido de R$ 5.316,64.',
      },
      {
        q: 'Quem ganha R$ 7.000 ou R$ 7.900 bruto recebe quanto líquido e paga quanto de IR?',
        a: 'Em 2026, sem dependentes: R$ 7.000,00 brutos têm INSS de R$ 781,51, IRRF de R$ 754,74 (já com o redutor parcial da Lei nº 15.270/2025) e líquido de R$ 5.463,75. A partir de R$ 7.350,01 o redutor deixa de existir e vale a tabela cheia: R$ 7.900,00 têm INSS de R$ 907,51, IRRF de R$ 1.014,20 e líquido de R$ 5.978,29.',
      },
      {
        q: 'Quem ganha R$ 8.000, R$ 8.500 ou R$ 9.000 bruto recebe quanto líquido?',
        a: `Nessas faixas o INSS chega próximo ou atinge o teto (${formatCurrency(INSS_MAX_CONTRIBUTION)} em ${ACTIVE_YEAR} sobre ${formatCurrency(INSS_CEILING)}) e o IRRF incide na alíquota de 27,5%. Em ${ACTIVE_YEAR} (sem dependentes), R$ 8.000,00 rende ${formatCurrency(faqExamples.s8000.finalNetSalary)} líquidos; R$ 8.500,00 rende ${formatCurrency(faqExamples.s8500.finalNetSalary)} líquidos; e R$ 9.000,00 rende ${formatCurrency(faqExamples.s9000.finalNetSalary)} líquidos.`,
      },
      {
        q: 'Quem ganha R$ 10.000 ou R$ 11.000 CLT recebe quanto líquido e paga quanto de IR?',
        a: `Com R$ 10.000,00 brutos, o INSS fica no teto (${formatCurrency(INSS_MAX_CONTRIBUTION)} em ${ACTIVE_YEAR}) e o IRRF em ${formatCurrency(faqExamples.s10000.irpf)}, sobrando ${formatCurrency(faqExamples.s10000.finalNetSalary)} líquidos (sem dependentes). Com R$ 11.000,00 brutos, o IRRF é de ${formatCurrency(faqExamples.s11000.irpf)} e o líquido fica em ${formatCurrency(faqExamples.s11000.finalNetSalary)}.`,
      },
      {
        q: 'Quem ganha R$ 15.000, R$ 16.000 ou R$ 20.000 bruto recebe quanto líquido?',
        a: `Acima do teto do INSS (${formatCurrency(INSS_MAX_CONTRIBUTION)}), o desconto previdenciário é fixo e apenas o IRRF (27,5%) cresce: R$ 15.000,00 gera ${formatCurrency(faqExamples.s15000.finalNetSalary)} líquidos (IRRF ${formatCurrency(faqExamples.s15000.irpf)}); R$ 16.000,00 gera ${formatCurrency(faqExamples.s16000.finalNetSalary)} líquidos; e R$ 20.000,00 gera ${formatCurrency(faqExamples.s20000.finalNetSalary)} líquidos (sem dependentes).`,
      },
      {
        q: `Quanto custa 1 hora de trabalho no CLT em ${ACTIVE_YEAR}?`,
        a: `Para uma jornada padrão de 220 horas mensais (44h semanais), basta dividir o salário bruto por 220. Sobre o salário mínimo de ${formatCurrency(MINIMUM_WAGE)} em ${ACTIVE_YEAR}, 1 hora normal vale ${formatCurrency(MINIMUM_WAGE / 220)} (e 1 hora extra de 50% vale ${formatCurrency((MINIMUM_WAGE / 220) * 1.5)}).`,
      },
    ],
    vacation: [
      {
        q: `Qual o prazo para pagamento das férias em ${ACTIVE_YEAR}?`,
        a: 'O empregador deve pagar as férias acrescidas do terço constitucional até 2 dias antes do início do descanso (Art. 145 da CLT).',
      },
      {
        q: 'Faltas injustificadas reduzem os dias de férias?',
        a: 'Sim. Conforme o Art. 130 da CLT: até 5 faltas garantem 30 dias; 6 a 14 faltas reduzem para 24 dias; 15 a 23 para 18 dias; 24 a 32 para 12 dias; acima de 32 faltas perde-se o direito às férias do período.',
      },
      {
        q: 'O abono pecuniário (venda de até 10 dias) sofre desconto de INSS e IRRF?',
        a: 'Não. Por ter natureza indenizatória, os dias vendidos e o respectivo 1/3 sobre o abono são totalmente isentos de INSS e Imposto de Renda.',
      },
      {
        q: 'Quanto recebo de férias ganhando 1 salário mínimo ou R$ 3.000?',
        a: `Sobre 30 dias de férias aplica-se o adicional de 1/3 constitucional: com salário mínimo de ${formatCurrency(MINIMUM_WAGE)}, o bruto das férias é de ${formatCurrency(faqExamples.vMin.totalGross)} (líquido de ${formatCurrency(faqExamples.vMin.finalNetVacation)} após INSS). Com salário de R$ 3.000,00, o bruto é de ${formatCurrency(faqExamples.v3000.totalGross)} (líquido de ${formatCurrency(faqExamples.v3000.finalNetVacation)} após INSS de ${formatCurrency(faqExamples.v3000.discountInss)}, isento de IRRF até R$ 5.000).`,
      },
      {
        q: 'Posso dividir as férias em quantos períodos na CLT?',
        a: 'Desde que haja concordância do empregado, as férias podem ser fracionadas em até 3 períodos, sendo que um deles não pode ser inferior a 14 dias corridos e os demais não podem ser inferiores a 5 dias corridos cada um (Art. 134 §1º da CLT).',
      },
    ],
    thirteenth: [
      {
        q: `Quando são pagas a 1ª e a 2ª parcela do 13º salário ${ACTIVE_YEAR}?`,
        a: 'A primeira parcela (50% do bruto, sem descontos) é paga entre 1º de fevereiro e 30 de novembro. A segunda parcela, já com INSS e IRRF exclusivos na fonte, é paga até 20 de dezembro.',
      },
      {
        q: 'Quem trabalhou apenas parte do ano recebe 13º proporcional?',
        a: 'Sim. Cada mês com 15 ou mais dias trabalhados gera 1/12 avo do salário bruto acrescido da média anual de horas extras e adicionais habituais.',
      },
      {
        q: 'A isenção de IR até R$ 5.000 vale também no 13º salário?',
        a: 'Sim. A tributação exclusiva na fonte do 13º salário segue a tabela mensal vigente do IRRF, aplicando o redutor da Lei nº 15.270/2025.',
      },
      {
        q: 'Quem ganha R$ 2.000 ou R$ 3.000 recebe quanto de 13º salário?',
        a: `Com R$ 2.000,00 brutos (12 meses trabalhados em ${ACTIVE_YEAR}), a 1ª parcela é de ${formatCurrency(faqExamples.t2000.parcel1.value)} sem descontos e a 2ª fica em ${formatCurrency(faqExamples.t2000.parcel2.finalValue)} (total líquido ${formatCurrency(faqExamples.t2000.finalTotalNet)}). Com R$ 3.000,00, a 1ª parcela é de ${formatCurrency(faqExamples.t3000.parcel1.value)} e a 2ª fica em ${formatCurrency(faqExamples.t3000.parcel2.finalValue)} (total líquido ${formatCurrency(faqExamples.t3000.finalTotalNet)}).`,
      },
    ],
    termination: [
      {
        q: 'Qual o prazo legal para pagamento da rescisão CLT?',
        a: 'A empresa tem o prazo de até 10 dias corridos após o término do contrato para quitar todas as verbas rescisórias (Art. 477 §6º da CLT).',
      },
      {
        q: 'Quem pede demissão perde o FGTS e o Seguro-Desemprego?',
        a: 'Perde o direito ao seguro-desemprego e à multa de 40%, e não pode sacar o FGTS na saída. O saldo, porém, continua na conta vinculada e pode ser usado em outras hipóteses previstas em lei.',
      },
      {
        q: 'O que recebo na demissão por justa causa?',
        a: 'Na demissão por justa causa o trabalhador recebe apenas o saldo de salário dos dias trabalhados e eventuais férias vencidas acrescidas de 1/3 constitucional. Não há aviso prévio, 13º proporcional, férias proporcionais, multa de 40% do FGTS, saque do FGTS nem Seguro-Desemprego.',
      },
      {
        q: 'Qual a diferença entre aviso prévio trabalhado e indenizado na rescisão?',
        a: 'No aviso prévio trabalhado, o funcionário cumpre os 30 dias (com redução de 2h/dia ou 7 dias corridos na demissão sem justa causa). No indenizado, a empresa dispensa o trabalho imediato e paga o valor correspondente na rescisão, incluindo os 3 dias extras por ano trabalhado (Lei nº 12.506/2011).',
      },
      {
        q: 'Quais as verbas no Acordo Comum (Art. 484-A da CLT)?',
        a: 'No acordo consensual, o empregado recebe 50% do aviso prévio indenizado, multa de 20% do FGTS e saque de até 80% do saldo, mas não tem direito ao Seguro-Desemprego.',
      },
      {
        q: 'Quando as férias vencidas devem ser pagas em dobro na rescisão?',
        a: 'Segundo o Art. 137 da CLT, se passar o período concessivo (12 meses após completar o período aquisitivo) sem concessão das férias, elas são devidas em dobro com 1/3.',
      },
    ],
    unemployment: [
      {
        q: `Qual o piso e o teto do Seguro-Desemprego ${ACTIVE_YEAR}?`,
        a: `Nenhuma parcela pode ser inferior ao salário mínimo vigente (${formatCurrency(UNEMPLOYMENT_MIN_VALUE)} em ${ACTIVE_YEAR}), e o teto oficial do benefício é de ${formatCurrency(UNEMPLOYMENT_MAX_VALUE)}.`,
      },
      {
        q: 'Quantos meses preciso trabalhar e qual a duração das parcelas (3 a 5)?',
        a: 'O trabalhador formal recebe de 3 a 5 parcelas: 3 parcelas (6 a 11 meses trabalhados nos últimos 36m), 4 parcelas (12 a 23 meses) e 5 parcelas (24+ meses). A carência mínima exigida é de 12 meses nos últimos 18 meses na 1ª solicitação, 9 meses nos últimos 12 na 2ª solicitação, e 6 meses imediatamente anteriores a partir da 3ª solicitação (regras oficiais do MTE / Gov.br).',
      },
      {
        q: 'Quem pede demissão ou faz acordo tem direito ao Seguro-Desemprego?',
        a: 'Não. O benefício é restrito à dispensa sem justa causa (ou rescisão indireta) para quem não possui renda própria suficiente nem outro benefício previdenciário contínuo.',
      },
      {
        q: 'Qual o prazo para dar entrada no Seguro-Desemprego após a demissão?',
        a: 'O trabalhador formal tem de 7 a 120 dias corridos após a data da dispensa para solicitar o benefício pelo aplicativo Carteira de Trabalho Digital ou portal Gov.br.',
      },
    ],
    overtime: [
      {
        q: 'Como calcular o valor da hora normal com divisor 220h?',
        a: 'Divide-se o salário bruto mensal por 220 (jornada padrão de 44h semanais). Para jornadas de 40h ou 36h semanais, utilizam-se divisores 200h ou 180h.',
      },
      {
        q: 'Como funciona a hora noturna reduzida de 52 minutos e 30 segundos?',
        a: 'Pelo Art. 73 §1º da CLT, entre 22h e 5h urbanos cada hora computa 52m30s, aplicando o fator 60/52,5 (1,142857) sobre as horas no relógio, além do adicional mínimo de 20%.',
      },
      {
        q: 'Como calcular o DSR sobre horas extras?',
        a: 'Soma-se o valor bruto das horas extras e adicionais do mês, divide-se pelo número de dias úteis e multiplica-se pela quantidade de domingos e feriados do mês.',
      },
      {
        q: 'Qual a diferença entre hora extra de 50% e 100%?',
        a: 'A hora extra de 50% (acréscimo mínimo legal da Constituição) aplica-se em dias úteis de segunda a sábado; já a hora extra de 100% (em dobro) aplica-se a domingos e feriados não compensados.',
      },
    ],
    fgts: [
      {
        q: 'Qual a porcentagem depositada mensalmente no FGTS?',
        a: 'Para trabalhadores CLT em geral, a empresa deposita o equivalente a 8% sobre a remuneração bruta mensal (incluindo horas extras, 13º e férias). Para Jovem Aprendiz, a alíquota é de 2%.',
      },
      {
        q: 'Como funciona o cálculo do Saque-Aniversário do FGTS?',
        a: 'Aplica-se uma alíquota de 50% a 5% conforme a faixa de saldo (7 faixas da Lei nº 13.932/2019), somada a uma parcela adicional fixa que vai de R$ 0 até R$ 2.900,00.',
      },
      {
        q: 'Se eu optar pelo Saque-Aniversário e for demitido, perco a multa de 40%?',
        a: 'Não perde a multa de 40%, mas você saca apenas a multa rescisória e não o saldo principal do FGTS (exceto nas regras transitórias publicadas por MP específica).',
      },
      {
        q: 'Quanto rende R$ 10.000 no FGTS por ano?',
        a: 'O FGTS rende 3% ao ano + TR (Taxa Referencial) + distribuição de lucros anual, ficando historicamente entre 5% e 7,5% ao ano (cerca de R$ 500 a R$ 750/ano para cada R$ 10 mil de saldo).',
      },
    ],
    pis: [
      {
        q: `Quem tem direito ao PIS/PASEP ${ACTIVE_YEAR} (ano-base ${PIS_BASE_YEAR})?`,
        a: `Trabalhadores inscritos há pelo menos 5 anos, com ao menos 30 dias de carteira assinada em ${PIS_BASE_YEAR}, dados enviados no eSocial/RAIS e média salarial de até ${formatCurrency(PIS_INCOME_LIMIT)} (regra da EC nº 135/2024).`,
      },
      {
        q: `Por que o limite de renda média para ter direito ao PIS ${ACTIVE_YEAR} não é mais exatamente 2 salários mínimos?`,
        a: `A Emenda Constitucional nº 135/2024 desvinculou o limite de elegibilidade do salário mínimo: partiu de R$ 2.640 em 2023 corrigido pelo INPC (chegando a ${formatCurrency(PIS_INCOME_LIMIT)} no ano-base ${PIS_BASE_YEAR}) até alcançar 1,5 salário mínimo. O valor máximo pago do abono continua sendo 1 salário mínimo proporcional aos meses trabalhados.`,
      },
      {
        q: `Qual o valor máximo do Abono Salarial em ${ACTIVE_YEAR}?`,
        a: `Quem trabalhou os 12 meses de ${PIS_BASE_YEAR} recebe 1 salário mínimo vigente em ${ACTIVE_YEAR} (${formatCurrency(PIS_MAX_VALUE)}), enquanto quem trabalhou menos meses recebe 1/12 avo por mês.`,
      },
      {
        q: 'Como saber se tenho direito ao PIS/PASEP pelo CPF?',
        a: 'A consulta oficial é feita gratuitamente pelo aplicativo Carteira de Trabalho Digital (aba Benefícios → Abono Salarial) ou pelo portal Gov.br usando seu CPF e senha.',
      },
    ],
    consigned: [
      {
        q: 'Qual a margem máxima de consignado CLT pela Lei nº 14.431/2022?',
        a: 'O limite legal compromete até 35% da remuneração líquida para empréstimo pessoal consignado e mais 5% exclusivos para cartão de crédito consignado.',
      },
      {
        q: 'A margem consignável usa o salário bruto ou líquido?',
        a: 'A base legal é a remuneração líquida disponível (salário bruto menos INSS, IRRF e pensão alimentícia obrigatória).',
      },
      {
        q: 'É possível usar o FGTS como garantia no consignado CLT?',
        a: 'Sim, contratos enquadrados podem vincular até 10% do saldo do FGTS mais 100% da multa rescisória de 40% em caso de demissão.',
      },
      {
        q: 'O que acontece com o consignado se eu for demitido da empresa?',
        a: 'Na demissão sem justa causa, o banco pode descontar até 30% das verbas rescisórias (ou usar a garantia de 10% do FGTS + multa de 40%) e o saldo restante passa a ser cobrado por boleto ou débito em conta.',
      },
    ],
    consigned_portability: [
      {
        q: 'Como funciona a portabilidade de crédito consignado CLT e INSS?',
        a: 'A portabilidade permite transferir o saldo devedor de um empréstimo consignado para outro banco com taxa de juros menor, sem cobrança de multa contratual nem taxa de abertura de crédito (TAC).',
      },
      {
        q: 'Quais documentos preciso para pedir portabilidade de consignado?',
        a: 'Você precisa do Demonstrativo de Evolução da Dívida (DED) com o saldo devedor para quitação antecipada, número do contrato atual, documento de identidade (RG/CNH), CPF, comprovante de residência e contracheque recente.',
      },
      {
        q: 'Quanto tempo demora a portabilidade de consignado?',
        a: 'Pelas normas do Banco Central, o banco original tem até 5 dias úteis para informar o saldo devedor ou fazer uma contraproposta de retenção ao cliente.',
      },
      {
        q: 'O banco atual pode recusar a portabilidade do meu consignado?',
        a: 'Não. A portabilidade de crédito é um direito garantido pelo Banco Central: o banco de origem não pode impedir a transferência, apenas apresentar uma contraproposta com juros menores para tentar reter o contrato.',
      },
    ],
    compare: [
      {
        q: `Qual o limite e valor do DAS-MEI em ${ACTIVE_YEAR}?`,
        a: `Com o salário mínimo vigente de ${formatCurrency(MINIMUM_WAGE)} em ${ACTIVE_YEAR}, o INSS do MEI (5%) é de ${formatCurrency(MEI_DAS_INSS_5_PERCENT)}, resultando em DAS de Serviços de ${formatCurrency(MEI_DAS_SERVICES)}/mês (${formatCurrency(MEI_DAS_COMMERCE)} Comércio e ${formatCurrency(MEI_DAS_BOTH)} ambos), mantido o teto de R$ 81 mil/ano.`,
      },
      {
        q: `Quando vale a pena sair da CLT para virar PJ em ${ACTIVE_YEAR}?`,
        a: 'Em geral, recomenda-se faturamento PJ pelo menos 35% a 50% maior que o salário bruto CLT para compensar perda de 13º, férias + 1/3, FGTS (8%), multa de 40%, VR/plano de saúde e custos contábeis.',
      },
      {
        q: 'Como funciona o Fator R no Simples Nacional (Anexo III vs V)?',
        a: 'Se o pró-labore + folha representar ao menos 28% do faturamento dos últimos 12 meses, atividades do Anexo V (15,5% inicial) migram para o Anexo III (6% inicial), gerando economia expressiva mesmo pagando 11% de INSS sobre o pró-labore.',
      },
      {
        q: 'Salário de R$ 5.000 CLT equivale a quanto como PJ?',
        a: 'Considerando 13º salário, férias + 1/3, FGTS (8%), INSS e eventuais benefícios (VR/plano de saúde), um salário de R$ 5.000,00 CLT costuma exigir faturamento PJ entre R$ 6.800,00 e R$ 7.800,00 mensais para manter o mesmo padrão líquido e reserva.',
      },
    ],
    irpf: [
      {
        q: `Como funciona o redutor de IRRF da Lei nº 15.270/2025 em ${ACTIVE_YEAR}?`,
        a: 'Após calcular o imposto pela tabela progressiva (usando deduções legais ou o desconto simplificado de R$ 607,20), aplica-se o redutor de até R$ 312,89 para zerar o IR até R$ 5.000,00 ou a fórmula 978,62 - (0,133145 × rendimento tributável) até R$ 7.350,00.',
      },
      {
        q: 'Como funciona o IRPF Mínimo para altas rendas (acima de R$ 600 mil/ano)?',
        a: 'A Lei nº 15.270/2025 instituiu alíquota mínima efetiva progressiva até 10% (atingida em R$ 1,2 milhão/ano) na declaração anual, além de retenção de 10% sobre dividendos superiores a R$ 50 mil/mês pagos pela mesma empresa.',
      },
      {
        q: 'Qual a diferença entre alíquota nominal e alíquota efetiva?',
        a: 'A alíquota nominal (7,5% a 27,5%) incide apenas sobre cada fatia excedente da tabela; já a alíquota efetiva é o percentual real pago sobre todo o rendimento bruto.',
      },
      {
        q: `Quanto deduz por dependente no Imposto de Renda em ${ACTIVE_YEAR}?`,
        a: 'A dedução legal por dependente no IRRF mensal é de R$ 189,59 (R$ 2.275,08 ao ano), aplicada apenas quando o cálculo pelas deduções legais supera o desconto simplificado mensal de R$ 607,20.',
      },
    ],
    employer_cost: [
      {
        q: `Quanto custa um funcionário CLT no Simples Nacional vs Lucro Presumido em ${ACTIVE_YEAR}?`,
        a: 'No Simples Nacional (Anexos I, II, III e V) a empresa é isenta de INSS patronal (20%), RAT e Terceiros, gerando custo de encargos + provisões em torno de 36% a 42% sobre o salário. No Lucro Presumido/Real esse acréscimo sobe para 66% a 74% mais benefícios.',
      },
      {
        q: 'Por que 13º salário e férias entram como custo mensal?',
        a: 'Embora pagos em épocas específicas do ano, o regime de competência exige provisionar mensalmente 1/12 de 13º (8,33%) e 1/12 de férias + 1/3 (11,11%), além dos encargos que incidem sobre essas provisões.',
      },
      {
        q: 'O Anexo IV do Simples Nacional paga INSS patronal?',
        a: 'Sim. Obras, limpeza, vigilância e advocacia enquadrados no Anexo IV recolhem 20% de CPP + RAT sobre a folha fora do DAS, ficando dispensados apenas das contribuições a Terceiros (Sistema S).',
      },
      {
        q: 'Quanto custa um funcionário que ganha 1 salário mínimo para a empresa?',
        a: `Sobre o salário mínimo vigente de ${formatCurrency(MINIMUM_WAGE)} em ${ACTIVE_YEAR}, um funcionário no Simples Nacional (Anexos I–III) custa em média 36% a 42% a mais com FGTS, 13º e férias + 1/3. No Lucro Presumido ou Real, encargos e provisões elevam o custo em cerca de 68% a 74% antes de vale-transporte e vale-alimentação.`,
      },
    ],
    tables: [
      {
        q: 'Por que o simulador usa 2026 agora e como funciona o comparativo 2027?',
        a: 'Até 31/12/2026 às 23h59 (America/Sao_Paulo), todas as calculadoras aplicam exclusivamente os parâmetros oficiais de 2026 (Decreto nº 12.797/2025, Portaria MPS/MF nº 13/2026 e Lei nº 15.270/2025). As mudanças e previsões para 2027 são exibidas de forma separada no Comparativo 2026 × 2027 e só entram em vigor após 01/01/2027 às 00h01 mediante publicação e validação oficial.',
      },
      {
        q: `A tabela de alíquotas do IRRF mudou entre 2026 e ${COMPARATIVE_YEAR}?`,
        a: 'Mantêm-se as alíquotas tradicionais (0% até R$ 2.428,80; 7,5% a 27,5%) somadas ao mecanismo de redução da Lei nº 15.270/2025 que garante isenção mensal até R$ 5.000,00 e redução linear até R$ 7.350,00.',
      },
      {
        q: `Qual o teto máximo de desconto do INSS em ${ACTIVE_YEAR}?`,
        a: `Com o teto previdenciário de ${formatCurrency(INSS_CEILING)} em ${ACTIVE_YEAR}, o desconto máximo do INSS para empregados CLT é de ${formatCurrency(INSS_MAX_CONTRIBUTION)} por mês (mesmo para salários de R$ 10.000, R$ 12.000, R$ 15.000 ou R$ 20.000).`,
      },
    ],
  };

  const rawFaqs = faqMap[view as ViewType] ?? ROUTE_GUIDES[view]?.faqs ?? faqMap.salary;
  const category = getRouteCategory(view);
  const CATEGORY_EXTRA_FAQS: Partial<Record<RouteCategory, { q: string; a: string }[]>> = {
    renda_digital: [
      {
        q: 'Qual a diferença prática entre Markup e Margem de Lucro na precificação?',
        a: 'O Markup é um multiplicador aplicado sobre o custo (ex: 2,0x), enquanto a Margem de Lucro é o percentual que sobra sobre o preço final de venda após descontar taxas de marketplace, cartão e impostos.',
      },
      {
        q: 'Como incluir taxas de Shopee, Mercado Livre e maquininha sem perder dinheiro?',
        a: 'Nunca some a taxa direto ao custo; divida o custo total por (1 - soma das taxas % + impostos % + margem desejada %) para que a comissão incida sobre o preço cheio.',
      },
      {
        q: 'Como precificar produtos para vender no Mercado Livre, Shopee e Elo7 com lucro real?',
        a: 'Considere o custo completo de produção (material, energia, desgaste, embalagem e mão de obra), some a comissão da plataforma (12%–18% + taxa fixa por item) e impostos (MEI/Simples) antes de definir promoções.',
      },
      {
        q: 'Preciso abrir MEI para vender na internet ou trabalhar para o exterior?',
        a: 'Para vendas recorrentes em marketplaces ou prestação de serviços digitais/exterior, o MEI (até R$ 81 mil/ano) ou Simples Nacional reduz drasticamente a carga tributária em comparação ao Carnê-Leão na pessoa física.',
      },
      {
        q: 'Como calcular o ganho líquido de entregas (Mercado Livre Flex, iFood, Uber) descontando custos?',
        a: 'Subtraia do faturamento bruto os gastos reais com combustível/energia, manutenção por km, depreciação do veículo, seguro e taxa do app para descobrir o lucro líquido real por hora e por km.',
      },
    ],
    clt: [
      {
        q: 'Como funciona a isenção de IRRF até R$ 5.000,00 pela Lei nº 15.270/2025?',
        a: 'Trabalhadores com rendimento tributável mensal de até R$ 5.000,00 têm isenção total de IRRF na fonte em 2026; entre R$ 5.000,01 e R$ 7.350,00 aplica-se o redutor linear gradual.',
      },
      {
        q: 'O FGTS de 8% é descontado do salário líquido do trabalhador?',
        a: 'Não. O depósito de 8% do FGTS é uma obrigação patronal paga pela empresa além do salário bruto, sem nenhum desconto no holerite do empregado.',
      },
    ],
  };
  const EXTRA_FAQS_POOL: { q: string; a: string }[] = [
    ...(CATEGORY_EXTRA_FAQS[category] ?? []),
    {
      q: `Os cálculos desta ferramenta já estão atualizados para ${ACTIVE_YEAR}?`,
      a: `Sim. Todas as fórmulas, alíquotas e referências do portal seguem os parâmetros vigentes de ${ACTIVE_YEAR} (como Salário Mínimo de R$ 1.621,00, teto INSS de R$ 8.475,55 e Lei nº 15.270/2025 do IRRF).`,
    },
    {
      q: 'Os valores digitados na calculadora ficam salvos ou são enviados a algum servidor?',
      a: 'Não. Todos os cálculos são executados localmente no seu navegador (Client-Side), sem cadastro e sem envio de dados financeiros ou pessoais a servidores externos.',
    },
    {
      q: 'Posso exportar ou compartilhar o resultado da simulação?',
      a: 'Sim. Você pode copiar o resumo com um clique, compartilhar direto no WhatsApp ou baixar/imprimir o relatório completo em PDF (e Excel/CSV nas calculadoras compatíveis).',
    },
    {
      q: 'Como comparar diferentes cenários antes de tomar uma decisão financeira?',
      a: 'Altere os campos de entrada livremente (valores, prazos, taxas ou descontos) e observe a atualização em tempo real dos cards e do detalhamento item a item.',
    },
    {
      q: 'Qual a diferença entre alíquota nominal e alíquota efetiva nos descontos?',
      a: 'A alíquota nominal é o percentual máximo da faixa em que o valor se enquadra; já a alíquota efetiva é o percentual real descontado sobre o total após a aplicação progressiva e eventuais redutores.',
    },
    {
      q: 'Os resultados têm validade oficial ou substituem um contador?',
      a: 'O portal tem caráter educativo e de planejamento financeiro. Para fechamento contábil, folha oficial, contratos ou declarações fiscais, confirme sempre com um contador ou com a instituição responsável.',
    },
    {
      q: 'Funciona normalmente no celular e sem instalar aplicativo?',
      a: 'Sim. Todas as 68 ferramentas são 100% responsivas para celular, tablet e computador, funcionando direto no navegador sem necessidade de download.',
    },
    {
      q: 'Onde encontro outras calculadoras relacionadas a este tema?',
      a: 'Logo abaixo desta seção você encontra os atalhos de Buscas Populares e Outras Calculadoras Relacionadas, além do menu lateral completo organizado por 12 categorias.',
    },
    {
      q: 'O uso das calculadoras é totalmente gratuito?',
      a: 'Sim, todas as simulações, exportações em PDF/CSV e guias explicativos do portal são 100% gratuitos e sem limite de uso.',
    },
    {
      q: 'Como funciona a virada automática de tabelas para 2027?',
      a: 'Até 31/12/2026 às 23h59 (horário de Brasília), todas as simulações utilizam exclusivamente a Base Oficial de 2026. Parâmetros de 2027 ficam separados na página comparativa até publicação oficial.',
    },
  ];
  const seenQuestions = new Set(rawFaqs.map((item) => item.q));
  const faqs = [...rawFaqs];
  for (const extra of EXTRA_FAQS_POOL) {
    if (faqs.length >= 10) break;
    if (!seenQuestions.has(extra.q)) {
      faqs.push(extra);
      seenQuestions.add(extra.q);
    }
  }

  const getFaqSchema = () => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  });

  const contentMap: Record<ViewType, React.ReactNode> = {
    salary: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Salário Líquido {ACTIVE_YEAR}: Tabela Progressiva INSS, IRRF e Referências Rápidas</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            O <strong>Salário Líquido {ACTIVE_YEAR}</strong> representa o valor disponível após os descontos progressivos do <strong>INSS</strong> (teto de <strong>{formatCurrency(INSS_CEILING)}</strong> e salário mínimo de <strong>{formatCurrency(MINIMUM_WAGE)}</strong>) e do <strong>IRRF</strong>, que garante <strong>isenção total até R$ 5.000,00</strong> e redutor linear até <strong>R$ 7.350,00</strong> pela Lei nº 15.270/2025.
          </p>
        </header>

        <div className="responsive-table-wrap rounded-2xl border border-slate-200">
          <table className="w-full text-xs md:text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Salário Bruto</th>
                <th className="px-4 py-3 text-right">INSS</th>
                <th className="px-4 py-3 text-right">IRRF</th>
                <th className="px-4 py-3 text-right">FGTS (8%)</th>
                <th className="px-4 py-3 text-right font-black text-blue-700">Líquido {ACTIVE_YEAR}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {referenceRows.map((row) => (
                <tr key={row.grossSalary} className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">{formatCurrency(row.grossSalary)}</td>
                  <td className="px-4 py-2 text-right text-rose-600">{formatCurrency(row.inss)}</td>
                  <td className="px-4 py-2 text-right text-orange-700">{formatCurrency(row.irpf)}</td>
                  <td className="px-4 py-2 text-right text-emerald-700">{formatCurrency(row.fgtsMonthly)}</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">{formatCurrency(row.finalNetSalary)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          Precisa simular verbas específicas ou ver o comparativo? Acesse <InternalLink to="/tabela-inss-irrf" label={`Tabelas ${ACTIVE_YEAR} & Comparativo ${COMPARATIVE_YEAR}`} />, <InternalLink to="/horas-extras" label="Horas Extras & DSR" />, <InternalLink to="/fgts" label="FGTS & Saque-Aniversário" /> ou <InternalLink to="/pis-pasep" label={`PIS/PASEP ${ACTIVE_YEAR}`} />.
        </p>
      </article>
    ),
    vacation: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Regras das Férias CLT ({ACTIVE_YEAR})</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          A cada 12 meses trabalhados, o empregado conquista férias remuneradas acrescidas de <strong>1/3 constitucional (+33,33%)</strong>. Pela CLT, até 1/3 do período pode ser convertido em <strong>abono pecuniário</strong> (isento de INSS e IRRF), e eventuais faltas injustificadas seguem a escala do Art. 130 da CLT.
        </p>
        <p className="text-sm text-slate-600">
          Aproveite também para simular seu <InternalLink to="/decimo-terceiro" label={`13º Salário ${ACTIVE_YEAR}`} /> ou planejar uma possível <InternalLink to="/rescisao" label="Rescisão Trabalhista" />.
        </p>
      </article>
    ),
    thirteenth: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">1ª e 2ª Parcela do 13º Salário em {ACTIVE_YEAR}</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Instituído pela Lei nº 4.090/62, o 13º garante 1/12 avo por mês com 15+ dias de serviço. A <strong>1ª parcela</strong> paga exatamente 50% do bruto sem descontos até 30 de novembro; na <strong>2ª parcela</strong> (até 20 de dezembro) incidem o INSS {ACTIVE_YEAR} e o IRRF exclusivo na fonte com o redutor da Lei nº 15.270/2025.
        </p>
      </article>
    ),
    termination: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Guia Completo de Rescisão Trabalhista (TRCT) {ACTIVE_YEAR}</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Na demissão sem justa causa, somam-se saldo de salário, aviso prévio proporcional (30 a 90 dias pela Lei nº 12.506/2011), férias + 1/3 (proporcionais e vencidas, inclusive em dobro pelo Art. 137), 13º proporcional, multa de 40% do FGTS e direito ao <InternalLink to="/seguro-desemprego" label={`Seguro-Desemprego ${ACTIVE_YEAR}`} />.
        </p>
      </article>
    ),
    unemployment: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Tabela do Seguro-Desemprego {ACTIVE_YEAR} (Piso {formatCurrency(UNEMPLOYMENT_MIN_VALUE)} | Teto {formatCurrency(UNEMPLOYMENT_MAX_VALUE)})</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          O valor das 3, 4 ou 5 parcelas varia conforme a média dos últimos 3 salários brutos anteriores à dispensa sem justa causa, garantindo o piso nacional de {formatCurrency(UNEMPLOYMENT_MIN_VALUE)} até o teto oficial de {formatCurrency(UNEMPLOYMENT_MAX_VALUE)} em {ACTIVE_YEAR}.
        </p>
      </article>
    ),
    overtime: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Como Calcular Horas Extras, Noturno (52m30s) e DSR em {ACTIVE_YEAR}</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Cada hora extra em dias úteis vale no mínimo <strong>+50%</strong> e em domingos/feriados <strong>+100%</strong> sobre a hora normal (salário ÷ 220h). O adicional noturno urbano acrescenta +20% e considera a hora ficta reduzida de <strong>52m30s</strong> (fator 60/52,5), refletindo ainda sobre DSR, FGTS (8%), férias e 13º.
        </p>
      </article>
    ),
    fgts: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">FGTS {ACTIVE_YEAR}: Rendimento, Saque-Aniversário e Multa de 40%</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Todos os meses o empregador deposita 8% do salário bruto na conta vinculada da Caixa (2% para Jovem Aprendiz). Ao escolher entre Saque-Rescisão e Saque-Aniversário (7 faixas progressivas da Lei nº 13.932/2019), avalie o impacto sobre eventual demissão e a carência de 25 meses para reversão.
        </p>
      </article>
    ),
    pis: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Regras do Abono Salarial PIS/PASEP {ACTIVE_YEAR} (EC nº 135/2024)</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Com a Emenda Constitucional nº 135/2024, o limite de renda para o Abono Salarial pago em <strong>{ACTIVE_YEAR}</strong> (referente ao ano-base <strong>{PIS_BASE_YEAR}</strong>) passou a ser corrigido pelo INPC, com limite de elegibilidade em <strong>{formatCurrency(PIS_INCOME_LIMIT)}</strong> de média mensal. O benefício máximo acompanha o salário mínimo {ACTIVE_YEAR} (<strong>{formatCurrency(PIS_MAX_VALUE)}</strong>).
        </p>
      </article>
    ),
    consigned: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Margem Consignável CLT {ACTIVE_YEAR} (Lei nº 14.431/2022)</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          A legislação permite comprometer até <strong>35% da remuneração líquida</strong> com parcelas de empréstimo pessoal consignado e <strong>5% adicionais</strong> exclusivos para cartão de crédito consignado.
        </p>
      </article>
    ),
    consigned_portability: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Portabilidade de Crédito Consignado &amp; CLT {ACTIVE_YEAR}</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          A portabilidade permite migrar seu empréstimo consignado (CLT, INSS ou Servidor) para outro banco com
          taxa de juros menor, reduzindo o valor da parcela ou o prazo total sem cobrança de multa rescisória.
        </p>
      </article>
    ),
    compare: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">CLT vs PJ em {ACTIVE_YEAR}: MEI (DAS {formatCurrency(MEI_DAS_SERVICES)}), Fator R e Equilíbrio Anual</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Com o salário mínimo vigente de {formatCurrency(MINIMUM_WAGE)} em {ACTIVE_YEAR}, o DAS-MEI de serviços é de <strong>{formatCurrency(MEI_DAS_SERVICES)}</strong> mensais. Acima do teto anual de R$ 81.000,00, prestadores migram para o Simples Nacional, onde o <strong>Fator R (pró-labore de 28%)</strong> reduz a tributação inicial de 15,5% (Anexo V) para 6% (Anexo III).
        </p>
      </article>
    ),
    irpf: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">IRPF {ACTIVE_YEAR}: Isenção até R$ 5.000, Redutor e Tributação Alta Renda</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          A Lei nº 15.270/2025 garante em {ACTIVE_YEAR} o redutor que zera o IRRF até <strong>R$ 5.000,00/mês</strong> (R$ 60 mil/ano) e reduz linearmente o tributo até <strong>R$ 7.350,00</strong>, compensado pela alíquota mínima progressiva (até 10%) para rendimentos anuais acima de R$ 600 mil e retenção sobre lucros acima de R$ 50 mil/mês.
        </p>
      </article>
    ),
    employer_cost: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Quanto Custa um Funcionário CLT em {ACTIVE_YEAR} por Regime Tributário</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          O custo total varia drasticamente entre empresas do <strong>Simples Nacional Anexos I/III/V</strong> (dispensadas dos 20% de INSS patronal, RAT e 5,8% de Terceiros) e empresas do <strong>Lucro Presumido / Lucro Real</strong>, nas quais encargos + provisões mensais de 13º, férias e multa de FGTS elevam o desembolso em cerca de 68% a 74% antes dos benefícios.
        </p>
      </article>
    ),
    tables: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Tabelas Oficiais de {ACTIVE_YEAR} e Comparativo 2026 × 2027</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Esta página centraliza os parâmetros oficiais vigentes em <strong>{ACTIVE_YEAR}</strong> — faixas do <strong>INSS</strong>, tabela e redutor do <strong>IRRF (Lei nº 15.270/2025)</strong>, <strong>Seguro-Desemprego</strong>, <strong>PIS/PASEP (EC nº 135/2024)</strong> e <strong>DAS-MEI</strong> — além de apresentar separadamente o comparativo completo das mudanças e previsões para {COMPARATIVE_YEAR}.
        </p>
      </article>
    ),
  };

  return (
    <div className="mt-10 w-full animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <div className="bg-blue-600 p-3 rounded-2xl shadow-xl shadow-blue-500/20 ring-4 ring-blue-50 shrink-0">
          <FileText className="text-white" size={22} />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight leading-none">
            {ROUTE_GUIDES[view]
              ? `Guia Completo & Metodologia ${ACTIVE_YEAR}`
              : `Guia Trabalhista & Base Legal ${ACTIVE_YEAR}`}
          </h2>
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mt-1.5">Explicação Completa, Tabelas e Perguntas Frequentes</p>
        </div>
      </div>

      <Schema data={getFaqSchema()} />

      <div className="space-y-6">
        {contentMap[view as ViewType] ??
          (ROUTE_GUIDES[view] ? (
            (() => {
              const guide = ROUTE_GUIDES[view];
              const deepDive = CATEGORY_DEEP_DIVE[getRouteCategory(view)];
              const deepContent = ROUTE_DEEP_CONTENT[view];
              return (
                <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
                  <div className="space-y-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-black border border-blue-200/80">
                      <ShieldCheck size={13} />
                      Conteúdo Técnico Verificado • Base {ACTIVE_YEAR}
                    </span>
                    <h2 className="text-2xl font-black text-slate-900 leading-tight">{guide.title}</h2>
                    <p className="text-slate-600 leading-relaxed text-sm md:text-base">{guide.summary}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {guide.bullets.map((b) => (
                      <div
                        key={b}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs sm:text-sm text-slate-700 leading-relaxed flex items-start gap-2.5"
                      >
                        <CheckCircle2 size={16} className="text-blue-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>

                  {deepContent && (
                    <div className="space-y-5 pt-2 border-t border-slate-100">
                      <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-blue-300">
                          Fórmula e Regra Aplicada
                        </p>
                        <p className="font-mono text-xs sm:text-sm break-words leading-relaxed">
                          {deepContent.formula}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {deepContent.deepSections.map((sec) => (
                          <div
                            key={sec.heading}
                            className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2"
                          >
                            <h3 className="text-sm sm:text-base font-black text-slate-800">{sec.heading}</h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{sec.body}</p>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                          Cenários Numéricos Reais ({ACTIVE_YEAR})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {deepContent.scenarios.map((sc) => (
                            <div
                              key={sc.label}
                              className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/70 space-y-1"
                            >
                              <p className="text-xs font-black text-indigo-900">{sc.label}</p>
                              <p className="text-xs text-slate-700 leading-relaxed">{sc.detail}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-2">
                      <h3 className="text-xs font-black uppercase tracking-wider text-blue-900">
                        {deepDive.referenceLabel}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{deepDive.referenceText}</p>
                      <p className="text-xs font-semibold text-blue-900 pt-1">
                        Dica prática: <span className="font-normal text-slate-700">{deepDive.practicalTip}</span>
                      </p>
                    </div>

                    <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-2">
                      <h3 className="text-xs font-black uppercase tracking-wider text-emerald-900">
                        Checklist Antes de Tomar sua Decisão
                      </h3>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                        {deepDive.checklist.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              );
            })()
          ) : (
            <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-4">
              <h2 className="text-2xl font-black text-slate-800">
                Guia Prático e Metodologia de Cálculo ({ACTIVE_YEAR})
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                Este simulador utiliza fórmulas matemáticas, leis vigentes e parâmetros de referência de {ACTIVE_YEAR} para
                oferecer estimativas rápidas, gratuitas e transparentes diretamente no seu navegador. Compare cenários,
                ajuste os valores de entrada e utilize as calculadoras relacionadas abaixo para planejar suas finanças.
              </p>
            </article>
          ))}

        {/* COMO INTERPRETAR E ERROS COMUNS (TODAS AS 54 ROTAS) */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-2">
            <h3 className="text-base sm:text-lg font-black text-slate-800">
              Como Interpretar os Resultados ({ACTIVE_YEAR})
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {CATEGORY_DEEP_DIVE[getRouteCategory(view)].howToInterpret}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-amber-600 shrink-0" />
              Erros Comuns a Evitar
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
              {CATEGORY_DEEP_DIVE[getRouteCategory(view)].commonMistakes.map((mistake) => (
                <li key={mistake} className="flex items-start gap-2">
                  <span className="text-amber-600 font-black">•</span>
                  <span>{mistake}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* IN-ARTICLE AD SLOT NO MEIO DO CONTEÚDO EDITORIAL */}
        <AdUnit key={`in-article-${view}`} slotId={ADSENSE_SLOTS.inArticle} format="auto" placement="in-article" />

        {/* ARTIGO EDITORIAL COMPLETO (BLOG POST TEMÁTICO) */}
        {(() => {
          const blog = CATEGORY_BLOG_ARTICLES[getRouteCategory(view)];
          if (contentMap[view as ViewType]) return null;
          return (
            <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
              <Schema
                data={{
                  '@context': 'https://schema.org',
                  '@type': 'Article',
                  headline: blog.headline,
                  description: blog.intro,
                  inLanguage: 'pt-BR',
                  dateModified: '2026-12-02',
                  publisher: { '@type': 'Organization', name: 'Calculadora Salário BR' },
                }}
              />
              <div className="space-y-2 border-b border-slate-100 pb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-black border border-indigo-200/80">
                  Artigo Completo • {blog.readTime} • Atualizado {ACTIVE_YEAR}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">{blog.headline}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{blog.intro}</p>
              </div>

              {/* COMEÇAR DO ZERO: DO BÁSICO AO AVANÇADO */}
              {(() => {
                const foundation = ROUTE_FOUNDATIONS[view] ?? blog.foundations;
                return (
                  <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-700">
                        Comece do Zero • Do Básico ao Avançado
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-slate-900">
                        {foundation.whatIsTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {foundation.whatIsBody}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        <strong className="text-slate-800">Quem usa / Quem tem direito:</strong>{' '}
                        {foundation.whoHasRightOrUses}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                      {blog.foundations.levels.map((lvl) => {
                        const badgeClass =
                          lvl.level === 'Básico'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : lvl.level === 'Intermediário'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-200';
                        return (
                          <div
                            key={lvl.question}
                            className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2"
                          >
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black border ${badgeClass}`}
                            >
                              Nível {lvl.level}
                            </span>
                            <h4 className="text-xs sm:text-sm font-black text-slate-800 leading-snug">
                              {lvl.question}
                            </h4>
                            <p className="text-xs text-slate-600 leading-relaxed">{lvl.answer}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {blog.sections.map((sec) => (
                  <div key={sec.heading} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                    <h3 className="text-sm font-black text-slate-800 leading-snug">{sec.heading}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{sec.body}</p>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-200/70 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-black text-indigo-900">{blog.practicalExample.title}</h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{blog.practicalExample.scenario}</p>
                <p className="text-xs font-bold text-indigo-800 pt-1">{blog.practicalExample.takeaway}</p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm sm:text-base font-black text-slate-800">{blog.comparisonTable.title}</h3>
                <div className="responsive-table-wrap rounded-2xl border border-slate-200/80">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[480px]">
                    <thead className="bg-slate-100 text-slate-800 font-black">
                      <tr>
                        {blog.comparisonTable.columns.map((col) => (
                          <th key={col} className="px-4 py-3 border-b border-slate-200">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {blog.comparisonTable.rows.map((row) => (
                        <tr key={row[0]} className="hover:bg-slate-50/70">
                          <td className="px-4 py-2.5 font-bold text-slate-800">{row[0]}</td>
                          <td className="px-4 py-2.5 text-slate-600">{row[1]}</td>
                          <td className="px-4 py-2.5 text-slate-600">{row[2]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Glossário Rápido do Tema
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {blog.glossary.map((g) => (
                    <div key={g.term} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                      <p className="text-xs font-black text-slate-800">{g.term}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{g.meaning}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Passo a Passo para Aplicar na Prática
                  </h3>
                  <ol className="space-y-2 text-xs sm:text-sm text-slate-700">
                    {blog.stepByStep.map((step, index) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                          {index + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/40 border border-blue-200/70 space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-blue-900">
                    Fontes Oficiais e Referências ({ACTIVE_YEAR})
                  </h3>
                  <div className="space-y-2">
                    {blog.officialSources.map((src) => (
                      <div key={src.name} className="text-xs text-slate-700 leading-relaxed">
                        <p className="font-black text-slate-900">{src.name}</p>
                        <p className="text-slate-600">{src.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          );
        })()}

        {/* FAQ ESTRUTURADO COM MARKUP VISÍVEL PARA CRAWLER E AUTO ADS */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10">
          <h3 className="text-lg sm:text-xl font-black text-slate-800 mb-3">Perguntas Frequentes (FAQ {ACTIVE_YEAR})</h3>
          <div>
            {faqs.map((item) => (
              <FaqDetails key={item.q} title={item.q}>
                <p>{item.a}</p>
              </FaqDetails>
            ))}
          </div>
        </section>

        {/* BUSCAS POPULARES CONTEXTUAIS (SOMENTE QUANDO ESPECÍFICAS DA ROTA) */}
        {(() => {
          const contextualPopular =
            ROUTE_GUIDES[view]?.popularSearches ??
            (
              {
                salary: [
                  { to: `/?salario=${MINIMUM_WAGE}`, label: `Salário de ${formatCurrency(MINIMUM_WAGE)} líquido` },
                  { to: '/?salario=2500', label: `Salário de ${formatCurrency(2500)} líquido` },
                  { to: '/?salario=3000', label: `Salário de ${formatCurrency(3000)} líquido` },
                  { to: '/?salario=5000', label: `Salário de ${formatCurrency(5000)} líquido` },
                  { to: '/?salario=7500', label: `Salário de ${formatCurrency(7500)} líquido` },
                  { to: '/?salario=10000', label: `Salário de ${formatCurrency(10000)} líquido` },
                ],
                consigned: [
                  { to: '/portabilidade-consignado', label: 'Portabilidade de Consignado CLT' },
                  { to: '/consignado', label: 'Margem Consignável 35%' },
                  { to: '/fgts', label: 'Garantia FGTS no Consignado' },
                  { to: '/', label: `Salário Líquido ${ACTIVE_YEAR}` },
                ],
                consigned_portability: [
                  { to: '/consignado', label: 'Calcular Margem 35% CLT' },
                  { to: '/financiamento-price-sac', label: 'Simular Tabela Price vs SAC' },
                  { to: '/conversor-juros', label: 'Converter Juros Mensal/Anual' },
                  { to: '/fgts', label: 'Saldo FGTS e Saque-Aniversário' },
                ],
              } as Partial<Record<string, { to: string; label: string }[]>>
            )[view];

          if (!contextualPopular || contextualPopular.length === 0) return null;

          return (
            <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
              <h3 className="text-base sm:text-lg font-black text-slate-800 mb-3">
                Buscas Populares e Simulações Relacionadas ({ACTIVE_YEAR})
              </h3>
              <div className="flex flex-wrap gap-2">
                {contextualPopular.map((item) => (
                  <Link
                    key={item.to + item.label}
                    to={item.to}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-xs font-bold text-slate-700 hover:text-blue-700 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </section>
          );
        })()}

        {/* MALHA DE LINKAGEM INTERNA ENTRE CALCULADORAS */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-black text-slate-800">
              {ROUTE_GUIDES[view]
                ? `Outras Calculadoras Relacionadas ${ACTIVE_YEAR}`
                : `Outras Calculadoras e Tabelas ${ACTIVE_YEAR}`}
            </h3>
            <Link
              to={ROUTE_GUIDES[view] ? '/juros-compostos' : '/tabela-inss-irrf'}
              className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              {ROUTE_GUIDES[view] ? 'Simuladores financeiros' : 'Ver todas as tabelas'} <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {CATEGORY_TOOLS[getRouteCategory(view)]
              .filter((t) => t.to !== (view === 'salary' ? '/' : `/${view}`))
              .slice(0, 6)
              .map((tool) => (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 hover:bg-blue-50/60 hover:border-blue-300 transition-colors group"
                >
                  <p className="text-sm font-black text-slate-800 group-hover:text-blue-700 flex items-center justify-between">
                    <span>{tool.title}</span>
                    <ChevronRight size={14} className="text-slate-400 group-hover:text-blue-600" />
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{tool.desc}</p>
                </Link>
              ))}
          </div>
        </section>
      </div>

      <div className="pb-6">
        <MethodologyFooter isGeneric={Boolean(ROUTE_GUIDES[view])} />
      </div>
    </div>
  );
};

export default SEOContent;
