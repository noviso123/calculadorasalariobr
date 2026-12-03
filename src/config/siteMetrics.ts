/**
 * Registro único de métricas de rotas do portal.
 * Fonte única para textos institucionais, rodapé e auditorias.
 */
export const CALCULATOR_ROUTE_SLUGS = [
  '/', '/ferias', '/decimo-terceiro', '/rescisao', '/horas-extras', '/horas-trabalhadas',
  '/salario-por-hora', '/salario-anual', '/reajuste-salarial', '/adicional-noturno-insalubridade',
  '/pensao-alimenticia', '/fgts', '/seguro-desemprego', '/pis-pasep', '/vale-refeicao-diario',
  '/inss-autonomo-mei', '/calendario-trabalhista', '/comparar', '/irpf-simulador', '/tabela-inss-irrf',
  '/custo-funcionario', '/escala-6x1', '/trocar-emprego', '/preco-de-venda', '/custo-impressao-3d',
  '/salario-exterior-home-office', '/ganhos-youtube-tiktok', '/como-ganhar-dinheiro-na-internet',
  '/como-ganhar-dinheiro-2027', '/como-ganhar-renda-extra', '/conversor-moedas', '/conversor-medidas',
  '/conversor-texto', '/calculadora-normal', '/gerador-senhas', '/financiamento-price-sac',
  '/financiamento-imobiliario', '/minha-casa-minha-vida', '/consignado', '/portabilidade-consignado',
  '/conversor-juros', '/melhores-cartoes-credito', '/juros-compostos', '/juros-simples',
  '/simulador-cdb-lci', '/rendimento-poupanca', '/reserva-emergencia', '/orcamento-pessoal',
  '/correcao-ipca', '/vista-ou-parcelado', '/porcentagem', '/calculadora-desconto', '/cashback',
  '/regra-de-tres', '/consumo-energia', '/consumo-agua', '/ar-condicionado', '/financiamento-veiculo',
  '/simulador-ipva', '/alcool-ou-gasolina', '/lucro-motorista-app', '/feriados-nacionais',
  '/dias-entre-datas', '/dia-da-semana', '/calculadora-idade', '/calculadora-imc',
  '/calculadora-agua', '/calculadora-calorias',
] as const;

export const INSTITUTIONAL_ROUTE_SLUGS = [
  '/sobre',
  '/politica-privacidade',
  '/politica-de-cookies',
  '/termos',
] as const;

export const TOTAL_CALCULADORAS = CALCULATOR_ROUTE_SLUGS.length;
export const TOTAL_PAGINAS_INSTITUCIONAIS = INSTITUTIONAL_ROUTE_SLUGS.length;
export const TOTAL_ROTAS_BASE = TOTAL_CALCULADORAS + TOTAL_PAGINAS_INSTITUCIONAIS;
