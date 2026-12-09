import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Calculator,
  Sun,
  Coins,
  Briefcase,
  Shield,
  Landmark,
  ArrowLeftRight,
  FileSpreadsheet,
  Clock,
  PiggyBank,
  Award,
  Building2,
  Table2,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  Home,
  Search,
  Download,
  Wallet,
  BookOpen,
} from 'lucide-react';
import AdUnit from './AdUnit';
import { ADSENSE_SLOTS } from '../config/adSlots';
import CookieConsent from './CookieConsent';
import { useViewport } from '../hooks/useViewport';
import { ACTIVE_YEAR, INSS_CEILING, MINIMUM_WAGE, PIS_INCOME_LIMIT } from '../config/taxConstants';
import { CANONICAL_ORIGIN } from '../utils/siteUrl';
import { TOTAL_CALCULADORAS, TOTAL_GUIAS } from '../config/siteMetrics';
import { useTaxRuntime } from '../context/TaxRuntimeContext';
import { formatCurrency } from '../utils/formatters';
import { openCookiePreferencesModal } from '../utils/cookieConsent';
import {
  buildRouteWebPageSchema,
  formatDateBR,
  getRouteDate,
  ROUTES_WITH_LAYOUT_FOOTER_DATE,
} from '../data/routeDates';

const ROUTE_BREADCRUMBS: Record<string, { category: string; title: string }> = {
  '/ferias': { category: 'Trabalhista', title: `Férias ${ACTIVE_YEAR}` },
  '/decimo-terceiro': { category: 'Trabalhista', title: `13º Salário ${ACTIVE_YEAR}` },
  '/rescisao': { category: 'Trabalhista', title: `Rescisão CLT ${ACTIVE_YEAR}` },
  '/horas-extras': { category: 'Trabalhista', title: `Horas Extras e Adicionais ${ACTIVE_YEAR}` },
  '/seguro-desemprego': { category: 'Benefícios', title: `Seguro-Desemprego ${ACTIVE_YEAR}` },
  '/fgts': { category: 'Benefícios', title: `FGTS e Saque-Aniversário ${ACTIVE_YEAR}` },
  '/pis-pasep': { category: 'Benefícios', title: `Abono PIS/PASEP ${ACTIVE_YEAR}` },
  '/consignado': { category: 'Crédito', title: `Consignado CLT ${ACTIVE_YEAR}` },
  '/portabilidade-consignado': { category: 'Crédito', title: `Portabilidade de Consignado ${ACTIVE_YEAR}` },
  '/comparar': { category: 'Comparador', title: `CLT vs PJ ${ACTIVE_YEAR}` },
  '/irpf-simulador': { category: 'Impostos', title: `Simulador IRPF ${ACTIVE_YEAR}` },
  '/custo-funcionario': { category: 'Empresas', title: `Custo de Funcionário ${ACTIVE_YEAR}` },
  '/tabela-inss-irrf': { category: 'Tabelas', title: `Tabelas INSS e IRRF ${ACTIVE_YEAR}` },
  '/reajuste-salarial': { category: 'Trabalhista', title: `Reajuste Salarial ${ACTIVE_YEAR}` },
  '/adicional-noturno-insalubridade': { category: 'Trabalhista', title: `Adicional Noturno e Insalubridade ${ACTIVE_YEAR}` },
  '/inss-autonomo-mei': { category: 'Previdência', title: `INSS Autônomo e MEI ${ACTIVE_YEAR}` },
  '/calendario-trabalhista': { category: 'Calendário', title: `Calendário Trabalhista ${ACTIVE_YEAR}` },
  '/trocar-emprego': { category: 'Comparador', title: `Vale a Pena Trocar de Emprego ${ACTIVE_YEAR}` },
  '/escala-6x1': { category: 'Empresas', title: `Simulador Escala 6x1 ${ACTIVE_YEAR}` },
  '/juros-compostos': { category: 'Finanças', title: `Juros Compostos ${ACTIVE_YEAR}` },
  '/financiamento-price-sac': { category: 'Finanças', title: `Financiamento Price e SAC ${ACTIVE_YEAR}` },
  '/rendimento-poupanca': { category: 'Finanças', title: `Rendimento da Poupança ${ACTIVE_YEAR}` },
  '/simulador-ipva': { category: 'Veículos', title: `Simulador IPVA ${ACTIVE_YEAR}` },
  '/dias-entre-datas': { category: 'Datas', title: `Dias Entre Datas ${ACTIVE_YEAR}` },
  '/salario-anual': { category: 'Trabalhista', title: `Salário Anual ${ACTIVE_YEAR}` },
  '/porcentagem': { category: 'Finanças', title: `Porcentagem ${ACTIVE_YEAR}` },
  '/juros-simples': { category: 'Finanças', title: `Juros Simples ${ACTIVE_YEAR}` },
  '/alcool-ou-gasolina': { category: 'Veículos', title: `Álcool ou Gasolina ${ACTIVE_YEAR}` },
  '/regra-de-tres': { category: 'Finanças', title: `Regra de Três ${ACTIVE_YEAR}` },
  '/consumo-energia': { category: 'Casa', title: `Consumo de Energia ${ACTIVE_YEAR}` },
  '/cashback': { category: 'Finanças', title: `Cashback ${ACTIVE_YEAR}` },
  '/calculadora-idade': { category: 'Datas', title: `Calculadora de Idade ${ACTIVE_YEAR}` },
  '/melhores-cartoes-credito': { category: 'Crédito', title: `Melhores Cartões ${ACTIVE_YEAR}` },
  '/ar-condicionado': { category: 'Casa', title: `Consumo Ar-Condicionado ${ACTIVE_YEAR}` },
  '/calculadora-imc': { category: 'Saúde', title: `Calculadora de IMC ${ACTIVE_YEAR}` },
  '/simulador-cdb-lci': { category: 'Investimentos', title: `CDB vs LCI/LCA ${ACTIVE_YEAR}` },
  '/calculadora-desconto': { category: 'Compras', title: `Calculadora de Desconto ${ACTIVE_YEAR}` },
  '/conversor-juros': { category: 'Finanças', title: `Conversor de Juros ${ACTIVE_YEAR}` },
  '/minha-casa-minha-vida': { category: 'Habitação', title: `Minha Casa Minha Vida ${ACTIVE_YEAR}` },
  '/financiamento-imobiliario': { category: 'Imóveis', title: `Financiamento Imobiliário ${ACTIVE_YEAR}` },
  '/financiamento-veiculo': { category: 'Veículos', title: `Financiamento de Veículo ${ACTIVE_YEAR}` },
  '/correcao-ipca': { category: 'Finanças', title: `Correção IPCA / IGP-M ${ACTIVE_YEAR}` },
  '/orcamento-pessoal': { category: 'Finanças', title: `Orçamento Pessoal ${ACTIVE_YEAR}` },
  '/reserva-emergencia': { category: 'Finanças', title: `Reserva de Emergência ${ACTIVE_YEAR}` },
  '/dia-da-semana': { category: 'Datas', title: `Dia da Semana ${ACTIVE_YEAR}` },
  '/horas-trabalhadas': { category: 'Trabalhista', title: `Horas Trabalhadas ${ACTIVE_YEAR}` },
  '/salario-por-hora': { category: 'Trabalhista', title: `Salário por Hora ${ACTIVE_YEAR}` },
  '/vale-refeicao-diario': { category: 'Benefícios', title: `VR / VA por Dia Útil ${ACTIVE_YEAR}` },
  '/lucro-motorista-app': { category: 'Autônomos', title: `Lucro Motorista de App ${ACTIVE_YEAR}` },
  '/preco-de-venda': { category: 'Empresas', title: `Preço de Venda e Margem ${ACTIVE_YEAR}` },
  '/custo-impressao-3d': { category: 'Renda Digital & Extra', title: `Custo de Impressão 3D ${ACTIVE_YEAR}` },
  '/feriados-nacionais': { category: 'Datas', title: `Feriados Nacionais ${ACTIVE_YEAR}` },
  '/pensao-alimenticia': { category: 'Trabalhista', title: `Pensão Alimentícia ${ACTIVE_YEAR}` },
  '/vista-ou-parcelado': { category: 'Finanças', title: `À Vista ou Parcelado ${ACTIVE_YEAR}` },
  '/salario-exterior-home-office': { category: 'Empresas', title: `Salário Exterior / Dólar ${ACTIVE_YEAR}` },
  '/ganhos-youtube-tiktok': { category: 'Empresas', title: `Ganhos YouTube, TikTok & Kwai ${ACTIVE_YEAR}` },
  '/conversor-moedas': { category: 'Finanças', title: 'Conversor de Moedas Completo' },
  '/conversor-medidas': { category: 'Utilidades', title: 'Conversor de Medidas & Temperatura' },
  '/conversor-texto': { category: 'Utilidades', title: 'Conversor de Texto (Maiúsculo/Minúsculo)' },
  '/calculadora-normal': { category: 'Utilidades', title: 'Calculadora Normal & Científica' },
  '/como-ganhar-dinheiro-na-internet': { category: 'Renda Digital', title: 'Como Ganhar Dinheiro na Internet' },
  '/como-ganhar-dinheiro-2027': { category: 'Renda Digital', title: 'Como Ganhar Dinheiro em 2027' },
  '/como-ganhar-renda-extra': { category: 'Renda Digital', title: 'Como Ganhar Renda Extra' },
  '/calculadora-agua': { category: 'Saúde & Bem-Estar', title: 'Calculadora de Água Diária' },
  '/calculadora-calorias': { category: 'Saúde & Bem-Estar', title: 'Calculadora de Calorias & Macros' },
  '/gerador-senhas': { category: 'Conversores & Utilidades', title: 'Gerador de Senhas Seguras' },
  '/consumo-agua': { category: 'Casa & Energia', title: 'Consumo e Conta de Água (m³)' },
  '/guias': { category: 'Guias', title: 'Guias Práticos' },
  '/guia/salario-liquido-2026': { category: 'Guias', title: 'Guia: Salário Líquido 2026' },
  '/guia/ferias-clt': { category: 'Guias', title: 'Guia: Férias CLT 2026' },
  '/guia/decimo-terceiro-2026': { category: 'Guias', title: 'Guia: 13º Salário 2026' },
  '/guia/rescisao-clt': { category: 'Guias', title: 'Guia: Rescisão CLT' },
  '/guia/horas-extras-dsr': { category: 'Guias', title: 'Guia: Horas Extras e DSR 2026' },
  '/guia/jovem-aprendiz': { category: 'Guias', title: 'Guia: Jovem Aprendiz 2026' },
  '/salario-minimo-2027': { category: 'Sazonais 2027', title: 'Salário Mínimo 2027 (Projeção)' },
  '/tabela-inss-2027': { category: 'Sazonais 2027', title: 'Tabela INSS 2027 (Projeção)' },
  '/salario-liquido-2027': { category: 'Sazonais 2027', title: 'Salário Líquido 2027 (Projeção)' },
  '/salario-bruto-reverso': { category: 'Trabalhista', title: `Salário Bruto Reverso ${ACTIVE_YEAR}` },
  '/aposentadoria': { category: 'Previdência', title: `Aposentadoria e Salário ${ACTIVE_YEAR}` },
  '/simulador-aposentadoria': { category: 'Previdência', title: `Simulador de Aposentadoria ${ACTIVE_YEAR}` },
  '/salario-aposentado': { category: 'Previdência', title: `Salário de Aposentado ${ACTIVE_YEAR}` },
  '/aposentadoria-privada': { category: 'Investimentos', title: `Aposentadoria Privada PGBL/VGBL ${ACTIVE_YEAR}` },
  '/consignado-aposentado': { category: 'Crédito', title: `Consignado INSS para Aposentado ${ACTIVE_YEAR}` },
  '/pensao-por-morte': { category: 'Previdência', title: `Pensão por Morte INSS ${ACTIVE_YEAR}` },
  '/loas-bpc': { category: 'Previdência', title: `LOAS / BPC ${ACTIVE_YEAR}` },
  '/guia/tipos-aposentadoria': { category: 'Guias', title: 'Guia: Tipos de Aposentadoria' },
  '/guia/aposentadoria-invalidez': { category: 'Guias', title: 'Guia: Aposentadoria por Invalidez' },
  '/guia/aposentadoria-pcd': { category: 'Guias', title: 'Guia: Aposentadoria PCD' },
  '/guia/loas-bpc': { category: 'Guias', title: 'Guia: LOAS / BPC' },
  '/guia/aposentadoria-2026': { category: 'Guias', title: 'Guia: Aposentadoria 2026' },
  '/guia/aviso-previo': { category: 'Guias', title: 'Guia: Aviso Prévio 2026' },
  '/guia/consignado-clt': { category: 'Guias', title: 'Guia: Consignado CLT 2026' },
  '/guia/custo-funcionario-clt': { category: 'Guias', title: 'Guia: Custo de Funcionário CLT' },
  '/guia/fgts-saque-aniversario': { category: 'Guias', title: 'Guia: FGTS Saque-Aniversário 2026' },
  '/guia/irpf-2026': { category: 'Guias', title: 'Guia: IRPF 2026' },
  '/guia/pis-pasep-2026': { category: 'Guias', title: 'Guia: PIS/PASEP 2026' },
  '/guia/plr': { category: 'Guias', title: 'Guia: PLR 2026' },
  '/guia/salario-familia': { category: 'Guias', title: 'Guia: Salário-Família 2026' },
  '/guia/seguro-desemprego': { category: 'Guias', title: 'Guia: Seguro-Desemprego 2026' },
  '/aviso-previo': { category: 'Trabalhista', title: `Aviso Prévio ${ACTIVE_YEAR}` },
  '/salario-minimo': { category: 'Trabalhista', title: `Salário Mínimo ${ACTIVE_YEAR}` },
  '/salario-liquido/2000': { category: 'Trabalhista', title: `Salário Líquido de R$ 2.000 ${ACTIVE_YEAR}` },
  '/salario-liquido/3000': { category: 'Trabalhista', title: `Salário Líquido de R$ 3.000 ${ACTIVE_YEAR}` },
  '/salario-liquido/5000': { category: 'Trabalhista', title: `Salário Líquido de R$ 5.000 ${ACTIVE_YEAR}` },
  '/salario-liquido/10000': { category: 'Trabalhista', title: `Salário Líquido de R$ 10.000 ${ACTIVE_YEAR}` },
  '/politica-privacidade': { category: 'Institucional', title: 'Política de Privacidade' },
  '/politica-de-cookies': { category: 'Institucional', title: 'Política de Cookies' },
  '/termos': { category: 'Institucional', title: 'Termos de Uso' },
  '/sobre': { category: 'Institucional', title: 'Sobre o Projeto' },
  '/contato': { category: 'Institucional', title: 'Contato' },
};

// Open Graph por rota, copiado verbatim das views (título/descrição que cada
// página já emitia). Rotas fora deste mapa usam o título do breadcrumb
// (`${title} | Calculadora Salário BR`) e a descrição gerada
// (`Simule ${title} grátis na Calculadora Salário BR.`), exceto as
// institucionais, que usam a descrição padrão do portal. Extensível: basta
// adicionar uma entrada para cada rota nova.
const ROUTE_OG_META: Record<string, { ogTitle?: string; ogDescription?: string }> = {
  '/': {
    ogTitle: `Calculadora Salário Líquido ${ACTIVE_YEAR} | CLT, INSS e IRRF`,
    ogDescription: `Simule seu salário líquido CLT em 2026 com INSS, IRRF, dependentes e descontos. Veja os valores e entenda cada cálculo.`,
  },
  '/ferias': {
    ogTitle: `Calculadora de Férias ${ACTIVE_YEAR} | Simule seu Recibo CLT`,
    ogDescription: `Simule o valor estimado das suas férias em 2026: abono pecuniário, 1/3 constitucional, faltas Art. 130 CLT e adiantamento do 13º.`,
  },
  '/seguro-desemprego': {
    ogTitle: `Calculadora Seguro-Desemprego ${ACTIVE_YEAR} | Regras MTE`,
    ogDescription: `Estime de 3 a 5 parcelas e o valor do Seguro-Desemprego em 2026 conforme as regras do MTE (piso R$ 1.621,00 e teto R$ 2.518,65).`,
  },
  '/decimo-terceiro': {
    ogTitle: `Calculadora Décimo Terceiro ${ACTIVE_YEAR} | Simular Parcelas`,
    ogDescription: `Calcule seu décimo terceiro salário para 2026. Simule a 1ª e 2ª parcela com descontos de INSS e IRPF atualizados (isenção até R$ 5.000). Grátis e preciso.`,
  },
  '/rescisao': {
    ogTitle: `Calculadora de Rescisão ${ACTIVE_YEAR} | Simulação de Contrato CLT`,
    // W1 B2 (revisão 09/12/2026): ogDescription alinhada à description da view.
    ogDescription: `Simulador de Rescisão ${ACTIVE_YEAR} (TRCT). Calcule saldo de salário, aviso prévio, férias proporcionais e em dobro, multa de 40% do FGTS e Seguro-Desemprego.`,
  },
  '/tabela-inss-irrf': {
    ogTitle: `Tabelas INSS, IRRF, PIS, FGTS e MEI ${ACTIVE_YEAR} | Base 2026 × 2027`,
    // W1 B2 (revisão 09/12/2026): ogDescription alinhada à description da view.
    ogDescription: `Consulte as tabelas oficiais de ${ACTIVE_YEAR} (INSS, IRRF Lei 15.270, PIS/PASEP e MEI) e veja o comparativo completo 2026 × 2027.`,
  },
  '/pis-pasep': {
    ogTitle: `Calculadora PIS/PASEP ${ACTIVE_YEAR} | Regra EC nº 135/2024`,
    ogDescription: `Veja se tem direito ao PIS/PASEP 2026 (ano-base 2024, EC 135/2024) e calcule o valor proporcional e calendário oficial.`,
  },
  '/horas-extras': {
    ogTitle: `Calculadora de Horas Extras e DSR ${ACTIVE_YEAR} | Simulador CLT`,
    // W1 B2 (revisão 09/12/2026): ogDescription alinhada à description da view
    // (a entrada pré-existente trazia outro texto, em faixa válida, mas diferente).
    ogDescription: `Calcule horas extras 50% e 100%, adicional noturno (52m30s Art. 73 CLT), DSR e reflexos no FGTS, férias e 13º em ${ACTIVE_YEAR}.`,
  },
  '/irpf-simulador': {
    ogTitle: `Simulador IRPF ${ACTIVE_YEAR} | Alíquota Efetiva e Redutor`,
    // W1 B2 (revisão 09/12/2026): ogDescription alinhada à description da view.
    ogDescription: `Simulador de Imposto de Renda ${ACTIVE_YEAR}: isenção mensal até R$ 5.000, redutor até R$ 7.350 (Lei 15.270) e comparativo simplificado x legal.`,
  },
  '/fgts': {
    ogTitle: `Calculadora de FGTS e Saque-Aniversário ${ACTIVE_YEAR}`,
    ogDescription: `Calcule quanto a empresa deposita no seu FGTS por mês (8%), projete seu saldo futuro, simule a multa de 40% e veja uma estimativa do Saque-Aniversário 2026.`,
  },
  '/custo-funcionario': {
    ogTitle: `Custo de Funcionário CLT ${ACTIVE_YEAR} | Encargos`,
    ogDescription: `Estime quanto custa um funcionário CLT em 2026 no Simples Nacional ou Lucro Presumido (INSS, FGTS, 13º, férias e provisões).`,
  },
  '/consignado': {
    ogTitle: `Simulador Margem Consignável ${ACTIVE_YEAR} | Cálculo CLT`,
    ogDescription: `Descubra sua margem consignável CLT (35% empréstimo + 5% cartão sobre a renda líquida) de acordo com as tabelas de 2026.`,
  },
  '/comparar': {
    ogTitle: `Comparador CLT vs PJ ${ACTIVE_YEAR} | Simulador Anual e Mensal`,
    ogDescription: `Compare CLT e PJ em 2026 (MEI ou Simples Nacional com Fator R), incluindo 13º, férias, FGTS e benefícios.`,
  },
  '/sobre': {
    ogTitle: `Sobre Nós e Metodologia | Calculadora Salário ${ACTIVE_YEAR}`,
    ogDescription: `Conheça a missão, metodologia, fontes oficiais e independência editorial do Calculadora Salário BR ${ACTIVE_YEAR}.`,
  },
  '/termos': {
    ogTitle: 'Termos de Uso e Isenções Legais - Calculadora Salário 2026',
    ogDescription:
      'Termos de Uso e limitações de responsabilidade do Calculadora Salário BR 2026 para todos os simuladores e guias do portal.',
  },
  '/politica-privacidade': {
    ogTitle: 'Política de Privacidade e LGPD - Calculadora Salário 2026',
    ogDescription:
      'Política de Privacidade do Calculadora Salário BR 2026: conformidade LGPD (Lei 13.709/2018), Marco Civil e Consent Mode v2.',
  },
  '/politica-de-cookies': {
    ogTitle: 'Política de Cookies | Calculadora Salário BR 2026',
    ogDescription:
      'Política de Cookies do Calculadora Salário BR 2026: Consent Mode v2, localStorage, preferências e conformidade com a LGPD.',
  },
  '/contato': {
    ogTitle: `Contato | Calculadora Salário BR ${ACTIVE_YEAR}`,
    ogDescription: 'Fale com a equipe do Calculadora Salário BR: correções, sugestões, dúvidas e solicitações LGPD pelo e-mail jtsatiro@hotmail.com.',
  },
  '/calculadora-calorias': {
    ogTitle: 'Calculadora de Calorias e Macronutrientes (TMB / TDEE)',
    ogDescription: `Calcule sua Taxa Metabólica Basal (TMB), gasto calórico diário (TDEE) e divisão ideal de proteínas, carboidratos e gorduras para emagrecer ou ganhar massa.`,
  },
  '/conversor-moedas': {
    ogTitle: 'Conversor de Moedas Completo — Dólar, Euro, Libra e mais',
    ogDescription: `Converta Dólar, Euro, Libra, Iene, Peso e outras moedas para Real com simulação de IOF e taxa personalizada.`,
  },
  '/como-ganhar-renda-extra': {
    ogTitle: 'Como Ganhar Renda Extra 2026: Simulador e Ideias Práticas',
    ogDescription: `Simule sua meta mensal de renda extra e descubra ideias práticas para complementar o salário nos fins de semana ou no tempo livre.`,
  },
  '/como-ganhar-dinheiro-2027': {
    ogTitle: 'Como Ganhar Dinheiro em 2027: Tendências e Renda Digital',
    ogDescription: `Descubra as principais tendências para ganhar dinheiro em 2027 com inteligência artificial, serviços digitais e planejamento financeiro.`,
  },
  '/como-ganhar-dinheiro-na-internet': {
    ogTitle: 'Como Ganhar Dinheiro na Internet 2026: Guia e Simulador',
    ogDescription: `Simule sua meta de ganhos online por hora e veja caminhos reais para trabalhar pela internet com serviços, conteúdo e vendas.`,
  },
  '/gerador-senhas': {
    ogTitle: 'Gerador de Senhas Seguras e Fortes Online',
    ogDescription: `Gere senhas aleatórias, fortes e seguras com letras maiúsculas, minúsculas, números e símbolos. Proteja suas contas com criptografia local.`,
  },
  '/calculadora-normal': {
    ogTitle: 'Calculadora Online Normal e Científica',
    ogDescription: `Calculadora online gratuita com modo padrão e científico, suporte a teclado, memória (M+, M-, MR) e histórico de operações.`,
  },
  '/conversor-texto': {
    ogTitle: 'Conversor de Texto — Maiúsculas, Minúsculas e Formatação',
    ogDescription: `Converta textos para maiúsculas, minúsculas, Primeira Letra Maiúscula, Título ou alternado com contador de palavras e caracteres.`,
  },
  '/conversor-medidas': {
    ogTitle: 'Conversor de Medidas Completo Online',
    ogDescription: `Converta unidades de temperatura, comprimento, peso, volume, área, velocidade e dados digitais de forma rápida e precisa.`,
  },
  '/consumo-agua': {
    ogTitle: 'Calculadora de Consumo e Conta de Água 2026',
    ogDescription: `Estime sua conta de água mensal em m³ por hábitos ou leitura do hidrômetro, compare tarifas (Sabesp, Copasa, Sanepar) e identifique vazamentos.`,
  },
  '/calculadora-agua': {
    ogTitle: 'Calculadora de Água Diária — Hidratação Ideal',
    ogDescription: `Descubra quantos litros e copos de água você deve beber por dia de acordo com seu peso, idade, nível de atividade física e clima.`,
  },
  '/adicional-noturno-insalubridade': {
    ogTitle: `Adicional Noturno e Insalubridade ${ACTIVE_YEAR}`,
    ogDescription: `Calcule adicional noturno (20% com hora reduzida de 52m30s), insalubridade (10%, 20%, 40%) e periculosidade (30%) atualizados em 2026.`,
  },
  '/alcool-ou-gasolina': {
    ogDescription: `Descubra se compensa mais Álcool (Etanol) ou Gasolina em 2026 pela regra dos 70% ou pelo consumo real (km/L) do seu carro, com economia mensal e anual.`,
  },
  '/ar-condicionado': {
    ogDescription: `Calcule quanto gasta o ar-condicionado na conta de luz em 2026 pela etiqueta do INMETRO (kWh/mês ou kWh/ano), BTU, Inverter e horas de uso.`,
  },
  '/calculadora-desconto': {
    ogDescription: `Calcule desconto em % sobre qualquer produto em 2026 e veja quanto você economiza, o preço final e o valor de cada parcela.`,
  },
  '/calculadora-idade': {
    ogDescription: `Descubra sua idade exata hoje em anos, meses e dias, com o total de dias vividos e a data do próximo aniversário — grátis e sem cadastro.`,
  },
  '/calculadora-imc': {
    ogDescription: `Calcule seu IMC em 2026, veja sua faixa de peso de referência OMS e estime sua Taxa Metabólica Basal (TMB) e gasto calórico diário.`,
  },
  '/calendario-trabalhista': {
    ogDescription: `Confira o calendário estimado de pagamento do 13º salário, PIS/PASEP, Saque-Aniversário FGTS e Restituição do IRPF em 2026.`,
  },
  '/cashback': {
    ogDescription: `Calcule quanto você recebe de volta em dinheiro (cashback) e qual o preço final real da sua compra em 2026.`,
  },
  '/consumo-energia': {
    ogDescription: `Calcule quanto um aparelho gasta na conta de luz por mês e por ano em 2026 com Bandeiras Tarifárias ANEEL (Verde, Amarela, Vermelha e Escassez Hídrica).`,
  },
  '/conversor-juros': {
    ogDescription: `Converta taxa de juros mensal para anual e anual para mensal em 2026, compare juros compostos vs simples e simule montante em 12, 24 e 36 meses.`,
  },
  '/correcao-ipca': {
    ogDescription: `Atualize valores, aluguéis e contratos pelo IPCA, INPC ou IGP-M acumulado em 2026: corrija qualquer valor pela inflação e veja o resultado atualizado.`,
  },
  '/custo-impressao-3d': {
    ogDescription: `Calcule o custo real de impressão 3D em 2026: filamento/resina, energia, depreciação, manutenção, falhas, mão de obra e margem líquida.`,
  },
  '/dia-da-semana': {
    ogDescription: `Descubra que dia da semana cai qualquer data em 2026 e quantos dias faltam (ou já passaram) até ela, com contagem regressiva exata.`,
  },
  '/dias-entre-datas': {
    ogDescription: `Calcule quantos dias corridos, dias úteis (segunda a sexta) e fins de semana existem entre duas datas em 2026.`,
  },
  '/escala-6x1': {
    ogDescription: `Simule a troca da escala 6x1 para 5x2 ou 4x3: calcule contratações, horas extras, intervalo e custo mensal com encargos em 2026.`,
  },
  '/feriados-nacionais': {
    ogDescription: `Consulte feriados nacionais, pontos facultativos, estaduais (27 UFs) e municipais (5.570 cidades) em 2026. Exporte para agenda ou PDF.`,
  },
  '/financiamento-imobiliario': {
    ogDescription: `Simule financiamento de imóvel em 2026 com entrada + FGTS, prazo de até 35 anos e comparação entre Tabela SAC e Price.`,
  },
  '/financiamento-price-sac': {
    ogDescription: `Compare financiamento pela Tabela Price (parcela fixa) e Tabela SAC (parcela decrescente) em 2026: veja juros totais e economia.`,
  },
  '/financiamento-veiculo': {
    ogDescription: `Simule o financiamento de carro ou moto em 2026 com entrada, taxa mensal e prazo de 12x a 60x e veja a parcela e o custo total.`,
  },
  '/ganhos-youtube-tiktok': {
    ogDescription: `Simule quanto ganha no YouTube, TikTok, Kwai e Twitch em 2026 por visualizações (RPM), retenção W-8BEN nos EUA e impostos no Brasil (MEI, Simples e Carnê-Leão).`,
  },
  '/horas-trabalhadas': {
    ogDescription: `Calcule horas trabalhadas, intervalo de almoço, turno noturno, tolerância de 10 min da CLT, saldo acumulado do banco de horas e valor em R$ em 2026.`,
  },
  '/inss-autonomo-mei': {
    ogDescription: `Calcule a guia GPS do INSS para autônomo, contribuinte individual, facultativo e MEI em 2026 com alíquotas de 5%, 11% e 20%.`,
  },
  '/juros-compostos': {
    ogDescription: `Simule juros compostos em 2026 com valor inicial, aporte mensal, taxa anual e prazo em anos. Veja quanto rende seu dinheiro.`,
  },
  '/juros-simples': {
    ogDescription: `Calcule juros simples (J = C × i × t) e o montante final em 2026: simule capital, taxa e prazo e veja o resultado na hora, grátis.`,
  },
  '/lucro-motorista-app': {
    ogDescription: `Calcule o lucro líquido real na Uber, 99 e iFood com carro alugado ou próprio em 2026: combustível, aluguel semanal, manutenção, MEI, lucro por hora e por km.`,
  },
  '/melhores-cartoes-credito': {
    ogDescription: `Compare categorias de cartão de crédito em 2026 (sem anuidade, cashback, milhas) e calcule o melhor dia de compra pela data de vencimento.`,
  },
  '/minha-casa-minha-vida': {
    ogDescription: `Simule o Minha Casa, Minha Vida em 2026: Faixas 1 a 4, subsídio, cotista FGTS, SAC e Price até 420 meses.`,
  },
  '/orcamento-pessoal': {
    ogDescription: `Organize seu orçamento mensal em 2026: compare renda vs contas fixas, aplique as regras 50-30-20 ou 60-20-20 e simule quanto acumula em 1, 5 e 10 anos.`,
  },
  '/pensao-alimenticia': {
    ogDescription: `Calcule o valor da pensão alimentícia em 2026 sobre o salário líquido após INSS e IRRF, com percentual e valor mensal detalhados.`,
  },
  '/porcentagem': {
    ogDescription: `Calcule porcentagem online em 2026: X% de um valor, variação percentual entre dois valores, quanto X representa de Y e cálculo reverso.`,
  },
  '/portabilidade-consignado': {
    ogDescription: `Simule a portabilidade de crédito consignado e e-Consignado CLT em 2026: compare juros, nova parcela e economia total por modalidade.`,
  },
  '/preco-de-venda': {
    ogDescription: `Calcule o preço ideal de venda descontando taxas de maquininha/marketplace, impostos e margem de lucro líquida desejada.`,
  },
  '/reajuste-salarial': {
    ogDescription: `Simule seu aumento salarial ou dissídio em 2026 em % ou R$ e descubra quanto realmente sobra no salário líquido após INSS e IRRF.`,
  },
  '/regra-de-tres': {
    ogDescription: `Calcule regra de três simples diretamente e inversamente proporcional com passo a passo da fórmula e exemplos práticos em 2026.`,
  },
  '/rendimento-poupanca': {
    ogDescription: `Calcule quanto rende a poupança hoje em 2026 por mês e por ano com base na taxa Selic vigente e compare com CDB e Tesouro Selic.`,
  },
  '/reserva-emergencia': {
    ogDescription: `Calcule o valor ideal da sua reserva de emergência em 2026 e em quantos meses você atinge a meta, com plano mensal de aportes.`,
  },
  '/salario-anual': {
    ogDescription: `Calcule seu salário anual total em 2026: 12 meses + 13º salário + 1/3 de férias + FGTS anual, com o valor líquido mês a mês.`,
  },
  '/salario-exterior-home-office': {
    ogDescription: `Simule salário em dólar, euro ou libra trabalhando home office para o exterior em 2026. Compare PJ Simples Nacional (isenção exportação) vs Carnê-Leão PF.`,
  },
  '/salario-por-hora': {
    ogDescription: `Descubra quanto vale sua hora trabalhada em 2026: calcule a diária e o valor da hora extra 50% e 100% a partir do salário bruto.`,
  },
  '/simulador-cdb-lci': {
    ogDescription: `Compare CDB com IR regressivo e LCI/LCA isentos de IR em 2026: simule pelo % do CDI e prazo e veja qual rende mais líquido.`,
  },
  '/simulador-ipva': {
    ogDescription: `Calcule o IPVA 2026 do seu carro ou moto pelo valor da Tabela FIPE, alíquota do estado (1% a 4%) e desconto à vista.`,
  },
  '/trocar-emprego': {
    ogDescription: `Compare seu emprego atual com uma nova proposta CLT em 2026: salário líquido, benefícios (VR/VA), FGTS e ganho anual real.`,
  },
  '/vale-refeicao-diario': {
    ogDescription: `Descubra quanto você pode gastar por dia útil no Vale-Refeição ou Vale-Alimentação sem zerar o saldo antes do próximo pagamento.`,
  },
  '/vista-ou-parcelado': {
    ogDescription: `Descubra se compensa mais pagar à vista com desconto ou parcelar deixando o dinheiro rendendo no CDI em 2026.`,
  },

};

// Rotas cujas views emitem o próprio Open Graph (guias com og:type article e
// páginas de projeção 2027): o Layout não emite og:type/title/description/url
// para elas, para cada tag OG sair exatamente 1×.
const ROUTES_WITH_OWN_OG = new Set([
  '/guia/salario-liquido-2026',
  '/guia/ferias-clt',
  '/guia/decimo-terceiro-2026',
  '/guia/rescisao-clt',
  '/guia/horas-extras-dsr',
  '/guia/jovem-aprendiz',
  // Guias das Levas 2 e 3 + Leva 4: o GuideArticleView emite og:type article
  // para todos os guias; sem esta entrada o Layout emitia o OG também e a
  // tag saía duplicada no HTML pré-renderizado (correção Leva 4).
  '/guia/seguro-desemprego',
  '/guia/irpf-2026',
  '/guia/fgts-saque-aniversario',
  '/guia/pis-pasep-2026',
  '/guia/consignado-clt',
  '/guia/aviso-previo',
  '/guia/plr',
  '/guia/salario-familia',
  '/guia/custo-funcionario-clt',
  '/guia/aposentadoria-2026',
  '/guia/tipos-aposentadoria',
  '/guia/aposentadoria-invalidez',
  '/guia/aposentadoria-pcd',
  '/guia/loas-bpc',
  '/salario-minimo-2027',
  '/tabela-inss-2027',
  '/salario-liquido-2027',
  // Rotas de intenção (P1, worker 2): as views emitem o próprio OG.
  '/guias',
  '/salario-bruto-reverso',
  '/aposentadoria',
  '/aviso-previo',
  '/salario-minimo',
  '/salario-liquido/2000',
  '/salario-liquido/3000',
  '/salario-liquido/5000',
  '/salario-liquido/10000',
  // Leva 4: as novas calculadoras emitem o próprio OG (Helmet na view).
  '/simulador-aposentadoria',
  '/salario-aposentado',
  '/aposentadoria-privada',
  '/consignado-aposentado',
  '/pensao-por-morte',
  '/loas-bpc',
]);

// Imagem Open Graph por rota. Rotas fora deste mapa usam a imagem padrão do
// portal. O Layout é o emissor único de og:image/twitter:image: tags de
// imagem emitidas também pela view duplicam no HTML pré-renderizado, pois
// o Helmet não deduplica meta property entre Layout e view no SSR.
const ROUTE_OG_IMAGE: Record<string, { image: string; alt: string }> = {
  '/ferias': {
    image: 'https://calculadorasalariobr.vercel.app/marketing/feed-ferias.webp',
    alt: 'Férias 2026: vender 10 dias ou descansar 30 dias — descubra quanto você ganha a mais',
  },
};

// Imagem Open Graph por grupo de navegação (P1-1, auditoria massiva 08/12):
// antes, 90 das 91 páginas compartilhavam a mesma imagem 1024×1024. Todas
// as imagens abaixo existem em public/marketing/ em 1200×630. A resolução é:
// override por rota (ROUTE_OG_IMAGE) > grupo da rota no menu > institucional
// (páginas fora do menu) > imagem padrão do portal.
const OG_IMAGE_BY_GROUP: Record<NavEntry['group'] | 'institutional', { image: string; alt: string }> = {
  clt: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/feed-clt-pj.webp',
    alt: 'Calculadora Salário BR — Salário Líquido, INSS e IRRF',
  },
  benefits: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-beneficios.webp',
    alt: 'Calculadora Salário BR — FGTS, INSS, Seguro-Desemprego e benefícios',
  },
  business: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-financas.webp',
    alt: 'Calculadora Salário BR — Finanças, crédito e investimentos',
  },
  credit: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-financas.webp',
    alt: 'Calculadora Salário BR — Finanças, crédito e investimentos',
  },
  investments: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-financas.webp',
    alt: 'Calculadora Salário BR — Finanças, crédito e investimentos',
  },
  converters: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-utilidades.webp',
    alt: 'Calculadora Salário BR — Utilidades, conversores e simuladores',
  },
  math: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-utilidades.webp',
    alt: 'Calculadora Salário BR — Utilidades, conversores e simuladores',
  },
  daily: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-utilidades.webp',
    alt: 'Calculadora Salário BR — Utilidades, conversores e simuladores',
  },
  veiculos: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-utilidades.webp',
    alt: 'Calculadora Salário BR — Utilidades, conversores e simuladores',
  },
  dates: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-utilidades.webp',
    alt: 'Calculadora Salário BR — Utilidades, conversores e simuladores',
  },
  saude: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-utilidades.webp',
    alt: 'Calculadora Salário BR — Utilidades, conversores e simuladores',
  },
  guides: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-guias.webp',
    alt: 'Calculadora Salário BR — Guias CLT passo a passo',
  },
  guias: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-guias.webp',
    alt: 'Calculadora Salário BR — Guias CLT passo a passo',
  },
  institutional: {
    image: 'https://calculadorasalariobr.vercel.app/marketing/og-institucional.webp',
    alt: 'Calculadora Salário BR — Simuladores gratuitos, sem cadastro',
  },
};

const INSTITUTIONAL_ROUTES = new Set([
  '/sobre',
  '/termos',
  '/contato',
  '/politica-privacidade',
  '/politica-de-cookies',
]);

const DEFAULT_OG_TITLE = `Calculadora Salário BR ${ACTIVE_YEAR} | Salário Líquido, INSS e IRRF`;
const DEFAULT_OG_DESCRIPTION = `Simule Salário Líquido ${ACTIVE_YEAR}, Férias, 13º, Rescisão, FGTS, PIS, Seguro-Desemprego e IRPF com tabelas oficiais e comparativo 2027.`;
const OG_IMAGE_URL = 'https://calculadorasalariobr.vercel.app/marketing/feed-clt-pj.webp';

interface NavEntry {
  to: string;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  group: 'clt' | 'benefits' | 'business' | 'guides' | 'guias' | 'converters' | 'credit' | 'investments' | 'math' | 'daily' | 'veiculos' | 'dates' | 'saude';
  keywords?: string;
}

function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const NAV_ENTRIES: NavEntry[] = [
  // 1. CLT & Salário
  { to: '/', label: 'Salário Líquido', shortLabel: 'Salário', icon: <Calculator size={19} />, group: 'clt', keywords: 'holerite folha pagamento inss irrf salario minimo' },
  { to: '/ferias', label: 'Férias', shortLabel: 'Férias', icon: <Sun size={19} />, group: 'clt', keywords: 'abono pecuniario um terco clt descanso' },
  { to: '/decimo-terceiro', label: 'Décimo Terceiro', shortLabel: '13º Salário', icon: <Coins size={19} />, group: 'clt', keywords: '13o primeira segunda parcela natal' },
  { to: '/rescisao', label: 'Rescisão CLT', shortLabel: 'Rescisão', icon: <Briefcase size={19} />, group: 'clt', keywords: 'trct demissao justa causa aviso previo multa fgts acordo' },
  { to: '/horas-extras', label: 'Horas Extras & DSR', shortLabel: 'Horas Extras', icon: <Clock size={19} />, group: 'clt', keywords: '50% 100% adicional banco horas domingo feriado' },
  { to: '/horas-trabalhadas', label: 'Horas Trabalhadas', shortLabel: 'Ponto', icon: <Clock size={19} />, group: 'clt', keywords: 'jornada entrada saida almoco intervalo banco' },
  { to: '/salario-por-hora', label: 'Salário por Hora', shortLabel: 'Valor Hora', icon: <Coins size={19} />, group: 'clt', keywords: 'freelancer hora dia mes jornada' },
  { to: '/salario-anual', label: 'Salário Anual', shortLabel: 'Anual', icon: <Coins size={19} />, group: 'clt', keywords: 'remuneracao total 13o ferias fgts pacote anual' },
  { to: '/reajuste-salarial', label: 'Reajuste Salarial', shortLabel: 'Reajuste', icon: <Coins size={19} />, group: 'clt', keywords: 'dissidio aumento promocao inpc inflacao' },
  { to: '/adicional-noturno-insalubridade', label: 'Noturno & Insalub.', shortLabel: 'Noturno', icon: <Clock size={19} />, group: 'clt', keywords: 'periculosidade insalubridade 20% 30% 40% hora noturna 52m30s' },
  { to: '/pensao-alimenticia', label: 'Pensão Alimentícia', shortLabel: 'Pensão', icon: <Shield size={19} />, group: 'clt', keywords: 'filhos desconto folha 13o ferias' },
  { to: '/salario-bruto-reverso', label: 'Salário Bruto Reverso', shortLabel: 'Bruto Reverso', icon: <Calculator size={19} />, group: 'clt', keywords: 'liquido desejado quanto preciso ganhar negociar proposta reverso' },
  { to: '/aviso-previo', label: 'Aviso Prévio', shortLabel: 'Aviso Prévio', icon: <Briefcase size={19} />, group: 'clt', keywords: 'aviso previo indenizado trabalhado 30 dias 3 dias ano 90 dias demissao' },
  { to: '/salario-minimo', label: `Salário Mínimo ${ACTIVE_YEAR}`, shortLabel: 'Salário Mínimo', icon: <Coins size={19} />, group: 'clt', keywords: 'piso nacional 1621 decreto historico insalubridade salario familia' },
  { to: '/salario-liquido/2000', label: 'Líquido de R$ 2.000', shortLabel: 'Líq. R$ 2.000', icon: <Coins size={19} />, group: 'clt', keywords: 'salario liquido 2000 quanto sobra bruto' },
  { to: '/salario-liquido/3000', label: 'Líquido de R$ 3.000', shortLabel: 'Líq. R$ 3.000', icon: <Coins size={19} />, group: 'clt', keywords: 'salario liquido 3000 quanto sobra bruto' },
  { to: '/salario-liquido/5000', label: 'Líquido de R$ 5.000', shortLabel: 'Líq. R$ 5.000', icon: <Coins size={19} />, group: 'clt', keywords: 'salario liquido 5000 quanto sobra bruto isencao irrf' },
  { to: '/salario-liquido/10000', label: 'Líquido de R$ 10.000', shortLabel: 'Líq. R$ 10.000', icon: <Coins size={19} />, group: 'clt', keywords: 'salario liquido 10000 quanto sobra bruto teto inss' },

  // 2. Benefícios & Previdência
  { to: '/fgts', label: 'FGTS & Aniversário', shortLabel: 'FGTS', icon: <PiggyBank size={19} />, group: 'benefits', keywords: 'saque aniversario rescisao saldo caixa multa 40' },
  { to: '/seguro-desemprego', label: 'Seguro-Desemprego', shortLabel: 'Seguro-Des.', icon: <Shield size={19} />, group: 'benefits', keywords: 'mte parcelas requerimento demitido' },
  { to: '/pis-pasep', label: `PIS / PASEP ${ACTIVE_YEAR}`, shortLabel: 'PIS/PASEP', icon: <Award size={19} />, group: 'benefits', keywords: 'abono salarial caixa banco brasil calendario' },
  { to: '/vale-refeicao-diario', label: 'VR / VA por Dia Útil', shortLabel: 'VR Diário', icon: <Wallet size={19} />, group: 'benefits', keywords: 'vale alimentacao refeicao beneficio dia util' },
  { to: '/inss-autonomo-mei', label: 'INSS Autônomo/MEI', shortLabel: 'INSS MEI', icon: <Shield size={19} />, group: 'benefits', keywords: 'das contribuinte individual guia gps 11% 20%' },
  { to: '/aposentadoria', label: 'Aposentadoria e Salário', shortLabel: 'Aposentadoria', icon: <Landmark size={19} />, group: 'benefits', keywords: 'aposentadoria inss contribuicao beneficio previdencia meu inss cnis' },
  { to: '/simulador-aposentadoria', label: 'Simulador de Aposentadoria', shortLabel: 'Sim. Aposent.', icon: <Landmark size={19} />, group: 'benefits', keywords: 'simulador aposentadoria inss idade pontos pedagio especial rural professor pcd invalidez' },
  { to: '/salario-aposentado', label: 'Salário de Aposentado', shortLabel: 'Sal. Aposentado', icon: <Landmark size={19} />, group: 'benefits', keywords: 'aposentado salario liquido irrf 65 anos isencao beneficio' },
  { to: '/pensao-por-morte', label: 'Pensão por Morte', shortLabel: 'Pensão Morte', icon: <Shield size={19} />, group: 'benefits', keywords: 'pensao morte pensionista dependente cota duracao viuvez' },
  { to: '/loas-bpc', label: 'LOAS / BPC', shortLabel: 'LOAS/BPC', icon: <Shield size={19} />, group: 'benefits', keywords: 'loas bpc beneficio prestacao continuada idoso deficiencia cadunico renda' },
  { to: '/calendario-trabalhista', label: `Calendário ${ACTIVE_YEAR}`, shortLabel: 'Calendário', icon: <Landmark size={19} />, group: 'benefits', keywords: 'pis fgts datas pagamentos obrigacoes' },

  // 3. Empresas, Carreira & Tabelas
  { to: '/comparar', label: 'CLT vs PJ', shortLabel: 'CLT x PJ', icon: <ArrowLeftRight size={19} />, group: 'business', keywords: 'simples nacional mei fator r pro labore contrato' },
  { to: '/irpf-simulador', label: 'Simulador IRPF', shortLabel: `IRPF ${ACTIVE_YEAR}`, icon: <FileSpreadsheet size={19} />, group: 'business', keywords: 'imposto renda isencao 5000 lei 15270 alta renda' },
  { to: '/tabela-inss-irrf', label: `Tabelas ${ACTIVE_YEAR}`, shortLabel: `Tabelas ${ACTIVE_YEAR}`, icon: <Table2 size={19} />, group: 'business', keywords: 'aliquota deducao faixa progressiva salario familia' },
  { to: '/custo-funcionario', label: 'Custo Funcionário', shortLabel: 'Custo CLT', icon: <Building2 size={19} />, group: 'business', keywords: 'encargos empresa simples lucro real rat fgts' },
  { to: '/escala-6x1', label: 'Simulador Escala 6x1', shortLabel: 'Escala 6x1', icon: <Building2 size={19} />, group: 'business', keywords: '5x2 12x36 jornada 44h folga turno trabalho' },
  { to: '/trocar-emprego', label: 'Trocar de Emprego', shortLabel: 'Trocar Empr.', icon: <ArrowLeftRight size={19} />, group: 'business', keywords: 'proposta oferta beneficios vale salario anual' },
  { to: '/preco-de-venda', label: 'Preço de Venda', shortLabel: 'Preço Venda', icon: <Coins size={19} />, group: 'business', keywords: 'markup margem lucro ecommerce marketplace taxa' },

  // 4. Renda Digital & Extra
  { to: '/custo-impressao-3d', label: 'Custo Impressão 3D', shortLabel: 'Impressão 3D', icon: <Coins size={19} />, group: 'guides', keywords: 'impressao 3d filamento resina kwh depreciacao preco venda renda extra' },
  { to: '/salario-exterior-home-office', label: 'Salário Exterior (USD/EUR)', shortLabel: 'Exterior USD', icon: <Landmark size={19} />, group: 'guides', keywords: 'home office dolar euro libra remoto wise payoneer exportacao servicos' },
  { to: '/ganhos-youtube-tiktok', label: 'YouTube, TikTok & Kwai', shortLabel: 'YouTube/TikTok', icon: <Award size={19} />, group: 'guides', keywords: 'criador conteudo adsense rpm w8ben mei simples carne leao twitch' },
  { to: '/como-ganhar-dinheiro-na-internet', label: 'Ganhar Dinheiro Online', shortLabel: 'Dinheiro Online', icon: <Coins size={19} />, group: 'guides', keywords: 'como ganhar dinheiro na internet freelancer afiliados adsense' },
  { to: '/como-ganhar-dinheiro-2027', label: 'Ganhar Dinheiro 2027', shortLabel: 'Dinheiro 2027', icon: <Award size={19} />, group: 'guides', keywords: 'como ganhar dinheiro em 2027 ia dolar renda passiva' },
  { to: '/como-ganhar-renda-extra', label: 'Como Ganhar Renda Extra', shortLabel: 'Renda Extra', icon: <Wallet size={19} />, group: 'guides', keywords: 'renda extra fim de semana uber ifood revenda' },

  // 4b. Guias & Sazonais 2027
  { to: '/guias', label: 'Guias Práticos', shortLabel: 'Guias', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia pratico salario liquido ferias decimo terceiro rescisao horas extras' },
  { to: '/guia/salario-liquido-2026', label: 'Guia: Salário Líquido 2026', shortLabel: 'Guia Líquido', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia salario liquido 2026 inss irrf tabela faixa' },
  { to: '/guia/ferias-clt', label: 'Guia: Férias CLT', shortLabel: 'Guia Férias', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia ferias clt abono pecuniario fracionamento' },
  { to: '/guia/decimo-terceiro-2026', label: 'Guia: 13º Salário 2026', shortLabel: 'Guia 13º', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia decimo terceiro 2026 parcelas prazos proporcional' },
  { to: '/guia/rescisao-clt', label: 'Guia: Rescisão CLT', shortLabel: 'Guia Rescisão', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia rescisao clt aviso previo multa fgts acordo' },
  { to: '/guia/horas-extras-dsr', label: 'Guia: Horas Extras e DSR', shortLabel: 'Guia Extras', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia horas extras dsr adicional noturno banco horas' },
  { to: '/guia/jovem-aprendiz', label: 'Guia: Jovem Aprendiz', shortLabel: 'Guia Aprendiz', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia jovem aprendiz menor aprendiz fgts 2% ferias 13o rescisao art 433' },
  { to: '/guia/seguro-desemprego', label: 'Guia: Seguro-Desemprego', shortLabel: 'Guia Seguro', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia seguro desemprego parcelas valor media salarios mte 2027' },
  { to: '/guia/irpf-2026', label: 'Guia: IRPF 2026', shortLabel: 'Guia IRPF', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia irpf 2026 isencao 5000 redutor 7350 declaracao tabela anual' },
  { to: '/guia/fgts-saque-aniversario', label: 'Guia: FGTS Saque-Aniversário', shortLabel: 'Guia FGTS', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia fgts saque aniversario tabela faixas antecipacao rescisao' },
  { to: '/guia/pis-pasep-2026', label: 'Guia: PIS/PASEP 2026', shortLabel: 'Guia PIS', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia pis pasep abono salarial calendario ano base 2024 valor' },
  { to: '/guia/consignado-clt', label: 'Guia: Consignado CLT', shortLabel: 'Guia Consignado', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia consignado clt credito trabalhador margem 35 fgts garantia portabilidade' },
  { to: '/guia/aviso-previo', label: 'Guia: Aviso Prévio', shortLabel: 'Guia Aviso', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia aviso previo dias 30 90 proporcional indenizado trabalhado lei 12506' },
  { to: '/guia/plr', label: 'Guia: PLR 2026', shortLabel: 'Guia PLR', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia plr participacao lucros resultados imposto tabela exclusiva quem tem direito' },
  { to: '/guia/salario-familia', label: 'Guia: Salário-Família', shortLabel: 'Guia Família', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia salario familia valor filho teto 1980 dependente irpf diferenca' },
  { to: '/guia/custo-funcionario-clt', label: 'Guia: Custo de Funcionário CLT', shortLabel: 'Guia Custo CLT', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia custo funcionario clt encargos fgts inss patronal simples lucro presumido' },
  { to: '/guia/aposentadoria-2026', label: 'Guia: Aposentadoria 2026', shortLabel: 'Guia Aposentadoria', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia aposentadoria 2026 idade minima pontos pedagio transicao meu inss' },
  { to: '/guia/tipos-aposentadoria', label: 'Guia: Tipos de Aposentadoria', shortLabel: 'Guia Tipos Apos.', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia tipos aposentadoria idade tempo especial rural professor pcd invalidez rpps servidor' },
  { to: '/guia/aposentadoria-invalidez', label: 'Guia: Aposentadoria por Invalidez', shortLabel: 'Guia Invalidez', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia aposentadoria invalidez incapacidade permanente pericia carencia' },
  { to: '/guia/aposentadoria-pcd', label: 'Guia: Aposentadoria PCD', shortLabel: 'Guia PCD', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia aposentadoria pcd deficiencia lc 142 grau leve moderada grave' },
  { to: '/guia/loas-bpc', label: 'Guia: LOAS / BPC', shortLabel: 'Guia LOAS/BPC', icon: <BookOpen size={19} />, group: 'guias', keywords: 'guia loas bpc beneficio prestacao continuada idoso deficiencia cadunico' },
  { to: '/salario-minimo-2027', label: 'Salário Mínimo 2027', shortLabel: 'Mínimo 2027', icon: <BookOpen size={19} />, group: 'guias', keywords: 'salario minimo 2027 projecao ploa' },
  { to: '/tabela-inss-2027', label: 'Tabela INSS 2027', shortLabel: 'INSS 2027', icon: <BookOpen size={19} />, group: 'guias', keywords: 'tabela inss 2027 projecao teto' },
  { to: '/salario-liquido-2027', label: 'Salário Líquido 2027', shortLabel: 'Líquido 2027', icon: <BookOpen size={19} />, group: 'guias', keywords: 'salario liquido 2027 projecao' },

  // 5. Conversores & Utilidades
  { to: '/conversor-moedas', label: 'Conversor de Moedas', shortLabel: 'Moedas', icon: <Coins size={19} />, group: 'converters', keywords: 'dolar euro libra iene peso bitcoin iof cambio' },
  { to: '/conversor-medidas', label: 'Conversor de Medidas', shortLabel: 'Medidas', icon: <Calculator size={19} />, group: 'converters', keywords: 'celsius fahrenheit kelvin metro km kg litro area velocidade' },
  { to: '/conversor-texto', label: 'Conversor de Texto', shortLabel: 'Texto', icon: <FileSpreadsheet size={19} />, group: 'converters', keywords: 'maiusculo minusculo primeira letra slug caracteres' },
  { to: '/calculadora-normal', label: 'Calculadora Normal', shortLabel: 'Calc. Normal', icon: <Calculator size={19} />, group: 'converters', keywords: 'calculadora padrao cientifica somar multiplicar dividir historico' },
  { to: '/gerador-senhas', label: 'Gerador de Senhas', shortLabel: 'Senhas', icon: <Shield size={19} />, group: 'converters', keywords: 'senha forte aleatoria seguranca entropia crypto' },

  // 6. Crédito & Financiamentos
  { to: '/financiamento-price-sac', label: 'Financiamento Price/SAC', shortLabel: 'Price / SAC', icon: <Landmark size={19} />, group: 'credit', keywords: 'parcela amortizacao prestacao emprestimo' },
  { to: '/financiamento-imobiliario', label: 'Financ. Imobiliário', shortLabel: 'Imóvel', icon: <Building2 size={19} />, group: 'credit', keywords: 'casa apartamento entrada sac tr ipca caixa' },
  { to: '/minha-casa-minha-vida', label: 'Minha Casa Minha Vida', shortLabel: 'MCMV', icon: <Building2 size={19} />, group: 'credit', keywords: 'habitacao caixa subsidio faixa imovel' },
  { to: '/consignado', label: 'Margem Consignado', shortLabel: 'Consignado', icon: <Landmark size={19} />, group: 'credit', keywords: 'emprestimo desconto folha clt inss servidor 35%' },
  { to: '/portabilidade-consignado', label: 'Portabilidade Consignado', shortLabel: 'Portabilidade', icon: <ArrowLeftRight size={19} />, group: 'credit', keywords: 'refinanciamento trocar banco juros menores ded bacen' },
  { to: '/consignado-aposentado', label: 'Consignado Aposentado', shortLabel: 'Consig. INSS', icon: <Landmark size={19} />, group: 'credit', keywords: 'consignado aposentado pensionista inss margem 45% parcela' },
  { to: '/conversor-juros', label: 'Conversor de Juros', shortLabel: 'Taxas', icon: <ArrowLeftRight size={19} />, group: 'credit', keywords: 'mensal anual diaria taxa equivalente cdi selic' },
  { to: '/melhores-cartoes-credito', label: 'Melhores Cartões', shortLabel: 'Cartões', icon: <Landmark size={19} />, group: 'credit', keywords: 'milhas pontos cashback anuidade credito' },

  // 7. Investimentos & Finanças
  { to: '/juros-compostos', label: 'Juros Compostos', shortLabel: 'Juros Comp.', icon: <Coins size={19} />, group: 'investments', keywords: 'investimento aportes rendimento mensal patrimonio' },
  { to: '/juros-simples', label: 'Juros Simples', shortLabel: 'Juros Simp.', icon: <Coins size={19} />, group: 'investments', keywords: 'taxa linear atraso boleto emprestimo curto' },
  { to: '/simulador-cdb-lci', label: 'CDB vs LCI/LCA', shortLabel: 'CDB/LCI', icon: <PiggyBank size={19} />, group: 'investments', keywords: 'cdi selic renda fixa isento ir tesouro' },
  { to: '/aposentadoria-privada', label: 'Aposentadoria Privada', shortLabel: 'PGBL/VGBL', icon: <PiggyBank size={19} />, group: 'investments', keywords: 'pgbl vgbl previdencia privada aposentadoria complementar regressiva compensavel' },
  { to: '/rendimento-poupanca', label: 'Rendimento Poupança', shortLabel: 'Poupança', icon: <PiggyBank size={19} />, group: 'investments', keywords: 'selic tr cdi tesouro comparar caderneta' },
  { to: '/reserva-emergencia', label: 'Reserva de Emergência', shortLabel: 'Reserva', icon: <Shield size={19} />, group: 'investments', keywords: 'seguranca colchao financeiro meses cdb liquidez' },
  { to: '/orcamento-pessoal', label: 'Orçamento (50-30-20)', shortLabel: 'Orçamento', icon: <Wallet size={19} />, group: 'investments', keywords: 'contas renda planejamento gastos poupar reserva' },
  { to: '/correcao-ipca', label: 'Correção IPCA/IGP-M', shortLabel: 'IPCA', icon: <Coins size={19} />, group: 'investments', keywords: 'inflacao aluguel reajuste poder compra' },

  // 8. Matemática & Compras
  { to: '/vista-ou-parcelado', label: 'À Vista ou Parcelado', shortLabel: 'À Vista/Parc.', icon: <Coins size={19} />, group: 'math', keywords: 'pix desconto rendimento cdi cartao parcelamento' },
  { to: '/porcentagem', label: 'Porcentagem', shortLabel: '%', icon: <Calculator size={19} />, group: 'math', keywords: 'variacao aumento desconto reverso percentual' },
  { to: '/calculadora-desconto', label: 'Desconto %', shortLabel: 'Desconto', icon: <Coins size={19} />, group: 'math', keywords: 'promocao liquidacao pix cupom abate' },
  { to: '/cashback', label: 'Cashback', shortLabel: 'Cashback', icon: <Coins size={19} />, group: 'math', keywords: 'dinheiro volta cartao desconto compra' },
  { to: '/regra-de-tres', label: 'Regra de Três', shortLabel: 'Regra de 3', icon: <Calculator size={19} />, group: 'math', keywords: 'direta inversa proporcional receita escala' },

  // 9. Casa & Energia
  { to: '/consumo-energia', label: 'Consumo de Energia', shortLabel: 'Energia kWh', icon: <Sun size={19} />, group: 'daily', keywords: 'luz conta energia kwh aneel bandeira tarifaria eletrodomestico' },
  { to: '/consumo-agua', label: 'Consumo de Água (m³)', shortLabel: 'Conta Água', icon: <Sun size={19} />, group: 'daily', keywords: 'conta agua m3 sabesp copasa sanepar esgoto vazamento hidrometro litros' },
  { to: '/ar-condicionado', label: 'Ar-Condicionado (BTU)', shortLabel: 'Ar-Cond.', icon: <Sun size={19} />, group: 'daily', keywords: 'btu quarto sala climatizacao inverter energia' },

  // 10. Veículos & Mobilidade
  { to: '/financiamento-veiculo', label: 'Financ. de Veículo', shortLabel: 'Veículo', icon: <Landmark size={19} />, group: 'veiculos', keywords: 'carro moto parcelas entrada juros banco' },
  { to: '/simulador-ipva', label: 'Simulador IPVA', shortLabel: 'IPVA', icon: <Award size={19} />, group: 'veiculos', keywords: 'carro moto veiculo estado detran imposto' },
  { to: '/alcool-ou-gasolina', label: 'Álcool ou Gasolina', shortLabel: 'Combustível', icon: <Sun size={19} />, group: 'veiculos', keywords: 'etanol posto abastecer consumo km litro 70%' },
  { to: '/lucro-motorista-app', label: 'Lucro Motorista App', shortLabel: 'Motorista App', icon: <Landmark size={19} />, group: 'veiculos', keywords: 'uber 99 indrive carro alugado combustivel mei corrida' },

  // 11. Datas & Feriados
  { to: '/feriados-nacionais', label: `Feriados ${ACTIVE_YEAR}`, shortLabel: 'Feriados', icon: <Sun size={19} />, group: 'dates', keywords: 'estadual municipal cidade ibge ponto facultativo emenda' },
  { to: '/dias-entre-datas', label: 'Dias Entre Datas', shortLabel: 'Datas', icon: <Clock size={19} />, group: 'dates', keywords: 'prazo dias uteis contagem calendario vencimento' },
  { to: '/dia-da-semana', label: 'Dia da Semana', shortLabel: 'Dia Semana', icon: <Clock size={19} />, group: 'dates', keywords: 'data regressiva contagem evento' },
  { to: '/calculadora-idade', label: 'Calculadora de Idade', shortLabel: 'Idade', icon: <Clock size={19} />, group: 'dates', keywords: 'nascimento anos meses dias aniversario' },

  // 12. Saúde & Bem-Estar
  { to: '/calculadora-imc', label: 'Calculadora IMC', shortLabel: 'IMC', icon: <Shield size={19} />, group: 'saude', keywords: 'peso altura saude calorias tmb oms idoso lipschitz' },
  { to: '/calculadora-agua', label: 'Água Diária Ideal', shortLabel: 'Água/Dia', icon: <Shield size={19} />, group: 'saude', keywords: 'hidratacao litros copos agua peso treino' },
  { to: '/calculadora-calorias', label: 'Calorias & Macros', shortLabel: 'Calorias', icon: <Shield size={19} />, group: 'saude', keywords: 'tmb tdee proteina carboidrato gordura emagrecer dieta' },
];

const NavItem = ({
  entry,
  currentPath,
  collapsed,
  onSelect,
}: {
  entry: NavEntry;
  currentPath: string;
  collapsed: boolean;
  onSelect?: () => void;
}) => {
  const isActive = currentPath === entry.to || (entry.to !== '/' && currentPath.startsWith(entry.to));
  return (
    <Link
      to={entry.to}
      onClick={onSelect}
      title={collapsed ? entry.label : undefined}
      aria-current={isActive ? 'page' : undefined}
      className={`w-full flex items-center ${collapsed ? 'justify-center px-3 py-3' : 'gap-3.5 px-4 py-2.5'} rounded-2xl transition-all duration-300 font-bold group relative overflow-hidden ${
        isActive ? 'bg-white/15 text-white shadow-xl shadow-black/10' : 'text-blue-100 hover:bg-white/10 hover:text-white'
      }`}
    >
      {isActive && <div className="nav-active-pill" />}
      <div className={`shrink-0 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
        {entry.icon}
      </div>
      {!collapsed && (
        <span className={`text-sm tracking-tight truncate ${isActive ? 'translate-x-0.5' : 'group-hover:translate-x-0.5'} transition-transform duration-300`}>
          {entry.label}
        </span>
      )}
    </Link>
  );
};

const PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': 'https://calculadorasalariobr.vercel.app/sobre#autor',
  name: 'Jhonatan Satiro',
  url: 'https://calculadorasalariobr.vercel.app/sobre',
  image: 'https://calculadorasalariobr.vercel.app/images/jhonatan-satiro.jpg',
  jobTitle:
    'Consultor Credenciado Senior Sistemas | Gestão de Acesso e Segurança, HCM e Desenvolvimento LSP, Java e Javascript',
  description:
    'Criador e responsável pela Calculadora Salário BR. Especialista em Senior Sistemas (HCM, GRS e Gestão de Acesso), consultor de implementação na Service Core, bacharel em Sistemas de Informação pela UBM — Centro Universitário de Barra Mansa.',
  worksFor: { '@type': 'Organization', name: 'Service Core' },
  alumniOf: { '@type': 'EducationalOrganization', name: 'UBM — Centro Universitário de Barra Mansa' },
  sameAs: ['https://www.linkedin.com/in/jhonatan-satiro-008379148'],
};

// Leva 2 W3 (item 10 / P2-1): o bloco Person só existe em /sobre. As
// páginas legais (Termos, Privacidade, Cookies, Contato) não carregam
// identificação pessoal no HTML renderizado — decisão do usuário de
// 08/12/2026. A Organization mantém o `founder` como referência @id
// para /sobre#autor (sem nome), onde o Person continua publicado.
const buildGlobalOrgSchema = (pathname: string) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: `Calculadora Salário BR ${ACTIVE_YEAR}`,
      url: 'https://calculadorasalariobr.vercel.app/',
      inLanguage: 'pt-BR',
      description: `Portal completo de simuladores trabalhistas e tributários ${ACTIVE_YEAR}: Salário Líquido, INSS, IRRF Lei 15.270, Férias, 13º, Rescisão, FGTS, Horas Extras, PIS/PASEP e CLT vs PJ.`,
    },
    {
      '@type': 'Organization',
      name: 'Calculadora Salário BR',
      url: 'https://calculadorasalariobr.vercel.app/',
      logo: 'https://calculadorasalariobr.vercel.app/icon-512.png',
      founder: { '@id': 'https://calculadorasalariobr.vercel.app/sobre#autor' },
    },
    ...(pathname === '/sobre' ? [PERSON_SCHEMA] : []),
  ],
});

const Layout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState<string>('clt');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const runtime = useTaxRuntime();
  const [installPrompt, setInstallPrompt] = useState<{ prompt: () => Promise<void> } | null>(null);
  const [showIosInstallHelp, setShowIosInstallHelp] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileQuickNavRef = useRef<HTMLElement>(null);

  const isIosSafari =
    typeof window !== 'undefined' &&
    /iphone|ipad|ipod/i.test(window.navigator.userAgent) &&
    !(window.navigator as Navigator & { standalone?: boolean }).standalone;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // W8 F7-7 (revisão 09/12/2026): o drawer mobile não fechava com Escape.
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSidebarCollapsed(false);
        setIsMobileMenuOpen(true);
        window.setTimeout(() => {
          searchInputRef.current?.focus();
        }, 120);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as unknown as { prompt: () => Promise<void> });
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };
  const location = useLocation();
  const { isDesktop } = useViewport();

  // Open Graph centralizado: o Layout é o emissor único de og:type, og:title,
  // og:description e og:url, exceto nas rotas de ROUTES_WITH_OWN_OG, cujas
  // views emitem o próprio OG. Cada tag OG sai exatamente 1× por página.
  const routeBreadcrumb = ROUTE_BREADCRUMBS[location.pathname];
  // Sem anúncios na página de erro (NotFoundView): o AdSense não deve
  // exibir anúncios em páginas de erro/404. Toda rota válida (exceto "/")
  // está em ROUTE_BREADCRUMBS (111 rotas no sitemap = "/" + 110 entradas),
  // então qualquer outro pathname é 404.
  const isKnownRoute = location.pathname === '/' || Boolean(ROUTE_BREADCRUMBS[location.pathname]);
  // Leva 2, item 1: data de revisão desta rota (undefined nos guias e no 404).
  const routeDate = getRouteDate(location.pathname);
  const routeWebPageSchema = buildRouteWebPageSchema(location.pathname);
  const routeOgMeta = ROUTE_OG_META[location.pathname];
  const hasOwnOg = ROUTES_WITH_OWN_OG.has(location.pathname);
  const ogUrl = location.pathname === '/' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${location.pathname}`;
  const ogTitle =
    routeOgMeta?.ogTitle ?? (routeBreadcrumb ? `${routeBreadcrumb.title} | Calculadora Salário BR` : DEFAULT_OG_TITLE);
  const ogDescription =
    routeOgMeta?.ogDescription ??
    (routeBreadcrumb && routeBreadcrumb.category !== 'Institucional'
      ? `Simule ${routeBreadcrumb.title} grátis na Calculadora Salário BR.`
      : DEFAULT_OG_DESCRIPTION);
  const routeOgImage = ROUTE_OG_IMAGE[location.pathname];
  const navGroup = NAV_ENTRIES.find((entry) => entry.to === location.pathname)?.group;
  const groupOgImage = navGroup ? OG_IMAGE_BY_GROUP[navGroup] : undefined;
  const institutionalOgImage = INSTITUTIONAL_ROUTES.has(location.pathname)
    ? OG_IMAGE_BY_GROUP.institutional
    : undefined;
  const ogImage = routeOgImage?.image ?? groupOgImage?.image ?? institutionalOgImage?.image ?? OG_IMAGE_URL;
  const ogImageAlt =
    routeOgImage?.alt ??
    groupOgImage?.alt ??
    institutionalOgImage?.alt ??
    `Calculadora Salário BR ${ACTIVE_YEAR} — Simuladores Trabalhistas e Financeiros`;

  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

  const isDrawerOpen = !isDesktop && isMobileMenuOpen;

  useEffect(() => {
    // Navegação com âncora (ex.: /tabela-inss-irrf#comparativo-2026-2027):
    // rola suavemente até o elemento em vez de voltar sempre ao topo.
    // A seção pode montar um tick depois da troca de rota, por isso há
    // uma segunda tentativa caso o elemento ainda não exista.
    if (location.hash) {
      const targetId = location.hash.slice(1);
      let rafId = 0;
      let timer = 0;
      const scrollToHash = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        timer = window.setTimeout(scrollToHash, 200);
      };
      rafId = requestAnimationFrame(scrollToHash);
      return () => {
        cancelAnimationFrame(rafId);
        window.clearTimeout(timer);
      };
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    const nav = mobileQuickNavRef.current;
    if (!nav) return;
    const rafId = requestAnimationFrame(() => {
      const activePill = nav.querySelector<HTMLElement>('[data-active-pill="true"]');
      activePill?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
    return () => cancelAnimationFrame(rafId);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (isDrawerOpen) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen]);

  const navGroups = [
    { id: 'clt', title: `CLT & Salário ${ACTIVE_YEAR}`, items: NAV_ENTRIES.filter((n) => n.group === 'clt') },
    { id: 'benefits', title: 'Benefícios & INSS', items: NAV_ENTRIES.filter((n) => n.group === 'benefits') },
    { id: 'business', title: 'Empresas, Carreira & Tabelas', items: NAV_ENTRIES.filter((n) => n.group === 'business') },
    { id: 'guides', title: 'Renda Digital & Extra', items: NAV_ENTRIES.filter((n) => n.group === 'guides') },
    { id: 'guias', title: 'Guias & Sazonais 2027', items: NAV_ENTRIES.filter((n) => n.group === 'guias') },
    { id: 'converters', title: 'Conversores & Utilidades', items: NAV_ENTRIES.filter((n) => n.group === 'converters') },
    { id: 'credit', title: 'Crédito & Financiamentos', items: NAV_ENTRIES.filter((n) => n.group === 'credit') },
    { id: 'investments', title: 'Investimentos & Finanças', items: NAV_ENTRIES.filter((n) => n.group === 'investments') },
    { id: 'math', title: 'Matemática & Compras', items: NAV_ENTRIES.filter((n) => n.group === 'math') },
    { id: 'daily', title: 'Casa & Energia', items: NAV_ENTRIES.filter((n) => n.group === 'daily') },
    { id: 'veiculos', title: 'Veículos & Mobilidade', items: NAV_ENTRIES.filter((n) => n.group === 'veiculos') },
    { id: 'dates', title: 'Datas & Feriados', items: NAV_ENTRIES.filter((n) => n.group === 'dates') },
    { id: 'saude', title: 'Saúde & Bem-Estar', items: NAV_ENTRIES.filter((n) => n.group === 'saude') },
  ];

  const normalizedQuery = normalizeSearch(menuSearch.trim());
  const visibleGroups = navGroups
    .map((grp) => ({
      ...grp,
      visibleItems: grp.items.filter((entry) => {
        if (!normalizedQuery) return true;
        const haystack = normalizeSearch(`${entry.label} ${entry.shortLabel} ${entry.keywords ?? ''}`);
        return normalizedQuery.split(/\s+/).every((term) => haystack.includes(term));
      }),
    }))
    .filter((grp) => grp.visibleItems.length > 0);

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-slate-800 font-sans flex flex-col lg:flex-row">
      {/* W8 F7-8 (revisão 09/12/2026): skip link — visível só ao receber foco
          por teclado; o alvo é o <main id="conteudo-principal"> abaixo. */}
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[10001] focus:top-2 focus:left-2 focus:bg-blue-700 focus:text-white focus:font-bold focus:text-sm focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg"
      >
        Pular para o conteúdo
      </a>
      <Helmet>
        <html lang="pt-BR" />
        <meta name="robots" content="index, follow" />
        {!hasOwnOg && (
          <>
            <meta property="og:type" content="website" />
            <meta property="og:title" content={ogTitle} />
            <meta property="og:description" content={ogDescription} />
            <meta property="og:url" content={ogUrl} />
          </>
        )}
        <meta property="og:site_name" content={`Calculadora Salário BR ${ACTIVE_YEAR}`} />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:alt" content={ogImageAlt} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@calc_salariobr" />
        <meta name="twitter:title" content={ogTitle} />
        <meta name="twitter:description" content={ogDescription} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(buildGlobalOrgSchema(location.pathname))}</script>
        {location.pathname !== '/' && ROUTE_BREADCRUMBS[location.pathname] && (
          <script type="application/ld+json">
            {JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'Início',
                  item: 'https://calculadorasalariobr.vercel.app/',
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: ROUTE_BREADCRUMBS[location.pathname].title,
                  item: `https://calculadorasalariobr.vercel.app${location.pathname}`,
                },
              ],
            })}
          </script>
        )}
        {/* Leva 2, item 1: dateModified da rota no JSON-LD WebPage (guias e
            404 não entram: guias já têm Article dateModified). */}
        {routeWebPageSchema && (
          <script type="application/ld+json">{JSON.stringify(routeWebPageSchema)}</script>
        )}
      </Helmet>

      {/* MOBILE & TABLET COMPACT HEADER (< 1024px) */}
      <header className="lg:hidden bg-[#1e3a8a] text-white sticky top-0 z-50 shadow-[0_4px_16px_rgba(0,0,0,0.12)] print:hidden">
        <div className="h-14 px-4 sm:px-6 flex items-center justify-between">
          <Link to="/" className="font-bold flex items-center gap-2.5 min-w-0">
            <Calculator size={20} className="shrink-0 text-blue-300" />
            <div className="flex items-baseline gap-1.5 truncate">
              <span className="text-xs sm:text-sm font-black uppercase tracking-tight text-white">Calculadora</span>
              <span className="text-blue-300 font-black text-[11px] uppercase whitespace-nowrap">Salário BR {ACTIVE_YEAR}</span>
            </div>
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(true);
                setTimeout(() => {
                  const el = document.querySelector<HTMLInputElement>('input[aria-label="Buscar calculadora"]');
                  el?.focus();
                }, 150);
              }}
              aria-label="Pesquisar calculadora"
              className="touch-target flex items-center justify-center hover:bg-white/10 rounded-xl transition-colors"
            >
              <Search size={20} />
            </button>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={isDrawerOpen}
              className="touch-target flex items-center justify-center hover:bg-white/10 rounded-xl transition-colors"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>

        {/* BARRA DE ATALHO HORIZONTAL DINÂMICA PARA CELULAR/TABLET */}
        <nav
          ref={mobileQuickNavRef}
          aria-label="Atalho rápido de calculadoras"
          className="flex items-center gap-2 px-4 sm:px-6 pb-2.5 overflow-x-auto no-scrollbar border-t border-white/10 pt-2"
        >
          {NAV_ENTRIES.map((entry) => {
            const active = location.pathname === entry.to;
            return (
              <Link
                key={entry.to}
                to={entry.to}
                data-active-pill={active ? 'true' : undefined}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'bg-white/10 text-blue-100 hover:bg-white/20 hover:text-white'
                }`}
              >
                {entry.shortLabel}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* BACKDROP DO DRAWER MOBILE/TABLET */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-md lg:hidden transition-opacity print:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* SIDEBAR RESPONSIVA (DRAWER < 1024px | FIXA RETRÁTIL >= 1024px) */}
      <aside
        aria-label="Navegação principal"
        className={`fixed inset-y-0 left-0 z-[9999] w-full bg-gradient-to-b from-[#1e3a8a] to-[#172554] text-white transform transition-all duration-300 shadow-2xl overflow-y-auto max-h-[100dvh] overscroll-contain safe-bottom print:hidden
        ${isDrawerOpen ? 'translate-x-0 touch-pan-y' : '-translate-x-full'}
        lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen lg:flex lg:flex-col lg:shadow-none lg:shrink-0 ${
          isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64 xl:w-72'
        }`}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className={`sticky top-0 z-30 bg-[#1e3a8a]/95 backdrop-blur-md p-5 ${isSidebarCollapsed ? 'lg:px-3' : 'lg:p-6'} border-b border-white/10 flex items-center justify-between gap-2`}>
          <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-3 group min-w-0">
            <div className="bg-white/10 p-2 rounded-xl hidden lg:flex backdrop-blur-xl ring-1 ring-white/20 group-hover:bg-white/20 transition-colors shrink-0">
              <Calculator size={20} />
            </div>
            {!isSidebarCollapsed && (
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs font-black tracking-tight uppercase text-white truncate">Calculadora</span>
                <span className="text-blue-300 font-black text-[11px] uppercase tracking-widest whitespace-nowrap">Salário BR {ACTIVE_YEAR}</span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsSidebarCollapsed((c) => !c)}
            aria-label={isSidebarCollapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
            className="hidden lg:flex p-2 text-blue-200 hover:text-white hover:bg-white/10 rounded-xl transition-colors shrink-0"
          >
            {isSidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Fechar menu de navegação"
            className="lg:hidden touch-target flex items-center justify-center text-white/70 hover:text-white p-2"
          >
            <X size={22} />
          </button>
        </div>

        {!isSidebarCollapsed && isKnownRoute && (
          <div className="px-4 py-2 hidden lg:block">
            <AdUnit
              key={`sidebar-${location.pathname}`}
              slotId={ADSENSE_SLOTS.sidebar}
              format="rectangle"
              label="Publicidade"
              desktopOnly
              minViewportWidth={1024}
              placement="sidebar"
            />
          </div>
        )}

        <nav className={`flex-1 ${isSidebarCollapsed ? 'p-3' : 'p-4 xl:p-5'} space-y-1.5`}>
          {!isSidebarCollapsed && (
            <div className="px-1 pb-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Buscar calculadora... (Ctrl+K)"
                  aria-label="Buscar calculadora"
                  className="w-full pl-8 pr-8 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-blue-200/70 outline-none focus:bg-white/15 focus:border-blue-300"
                />
                {menuSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuSearch('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-blue-200 hover:text-white p-0.5 rounded-full cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>
          )}
          {visibleGroups.length === 0 && !isSidebarCollapsed ? (
            <div className="px-4 py-6 text-center rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
              <p className="text-xs text-blue-100">
                Nenhuma calculadora encontrada para <strong className="text-white">&ldquo;{menuSearch.trim()}&rdquo;</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMenuSearch('');
                  searchInputRef.current?.focus();
                }}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
              >
                Limpar busca
              </button>
            </div>
          ) : (
            visibleGroups.map((grp, idx) => {
              const hasActiveItem = grp.visibleItems.some((item) => item.to === location.pathname);
              const isGroupExpanded =
                isSidebarCollapsed || Boolean(menuSearch.trim()) || openMobileGroup === grp.id || (openMobileGroup === '' && hasActiveItem);

              return (
                <div key={grp.id} className={idx > 0 ? 'pt-2' : ''}>
                  {!isSidebarCollapsed && (
                    <button
                      type="button"
                      onClick={() => setOpenMobileGroup((prev) => (prev === grp.id ? '' : grp.id))}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-left text-xs font-black uppercase tracking-[0.14em] text-blue-100 transition-colors cursor-pointer"
                    >
                      <span>{grp.title} ({grp.visibleItems.length})</span>
                      <span className="text-blue-300 text-sm leading-none">{isGroupExpanded ? '−' : '+'}</span>
                    </button>
                  )}
                  {isGroupExpanded && (
                    <div className={!isSidebarCollapsed ? 'mt-1 space-y-0.5' : ''}>
                      {grp.visibleItems.map((entry) => (
                        <NavItem
                          key={entry.to}
                          entry={entry}
                          currentPath={location.pathname}
                          collapsed={isSidebarCollapsed}
                          onSelect={closeMobileMenu}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </nav>

        {!isSidebarCollapsed && (
          <div className="p-5 border-t border-white/10">
            <div className="bg-white/5 p-4 rounded-3xl text-xs text-blue-200 border border-white/10 backdrop-blur-3xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-transparent opacity-50" />
              {(installPrompt || isIosSafari) && (
                <button
                  type="button"
                  onClick={() => {
                    if (installPrompt) {
                      void handleInstallApp();
                    } else {
                      setIsMobileMenuOpen(false);
                      setShowIosInstallHelp(true);
                    }
                  }}
                  className="w-full mb-3 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-all shadow-md"
                >
                  <Download size={14} /> Baixar / Instalar App
                </button>
              )}
              <p className="font-black text-white mb-2 text-xs tracking-tight uppercase">
                Base {runtime.displayBaseYear} ({runtime.isPostTransition ? 'Transição Ativa' : 'Oficial Vigente'})
              </p>
              <p className="flex justify-between py-0.5"><span>Salário Mínimo:</span> <span className="text-white font-bold">{formatCurrency(MINIMUM_WAGE)}</span></p>
              <p className="flex justify-between py-0.5"><span>Teto INSS:</span> <span className="text-white font-bold">{formatCurrency(INSS_CEILING)}</span></p>
              <p className="flex justify-between py-0.5"><span>Isenção IRRF (Lei):</span> <span className="text-white font-bold">Até R$ 5.000</span></p>
              <p className="flex justify-between py-0.5"><span>Limite Renda PIS {runtime.displayBaseYear}:</span> <span className="text-white font-bold">{formatCurrency(PIS_INCOME_LIMIT)}</span></p>
              <Link
                to="/tabela-inss-irrf#comparativo-2026-2027"
                onClick={closeMobileMenu}
                className="mt-2 inline-block text-[11px] font-bold text-blue-300 hover:text-white underline"
              >
                {runtime.isPostTransition ? 'Ver histórico 2026 × 2027' : 'Ver comparativo 2026 × 2027'}
              </Link>
            </div>
            <div className="mt-4 text-center flex flex-wrap justify-center gap-x-2.5 gap-y-1 text-[10px]">
              <Link to="/sobre" onClick={closeMobileMenu} className="text-blue-300 hover:text-white underline">Sobre</Link>
              <span className="text-white/20">|</span>
              <Link to="/contato" onClick={closeMobileMenu} className="text-blue-300 hover:text-white underline">Contato</Link>
              <span className="text-white/20">|</span>
              <Link to="/politica-privacidade" onClick={closeMobileMenu} className="text-blue-300 hover:text-white underline">Privacidade</Link>
              <span className="text-white/20">|</span>
              <Link to="/politica-de-cookies" onClick={closeMobileMenu} className="text-blue-300 hover:text-white underline">Cookies</Link>
              <span className="text-white/20">|</span>
              <Link to="/termos" onClick={closeMobileMenu} className="text-blue-300 hover:text-white underline">Termos</Link>
            </div>
          </div>
        )}
      </aside>

      {/* MAIN CONTENT FLUIDO AUTO-REDIMENSIONÁVEL */}
      <main id="conteudo-principal" className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 lg:p-10 xl:p-14 w-full flex flex-col pb-24 relative z-0 overflow-x-clip">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto w-full min-w-0">
          <div className="mb-4 rounded-2xl border border-slate-200 bg-white/90 px-4 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs print:hidden">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1.5 font-black text-slate-900">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {runtime.bannerPrimary}
              </span>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <Link
                to="/tabela-inss-irrf#comparativo-2026-2027"
                className="font-bold text-blue-700 hover:underline"
              >
                {runtime.bannerComparative}
              </Link>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 shrink-0">
              Versão <code>{runtime.versionId}</code>
            </span>
          </div>

          {runtime.isPostTransition && runtime.pending2027Parameters.length > 0 && (
            <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950 print:hidden">
              <strong>Aguardando publicação oficial em {runtime.displayBaseYear}:</strong>{' '}
              {runtime.pending2027Parameters.length} conjunto(s) de parâmetros ainda não publicados/validados mantêm a última base confirmada de 2026.{' '}
              <Link to="/tabela-inss-irrf#comparativo-2026-2027" className="font-bold underline">
                Ver situação detalhada
              </Link>
              .
            </div>
          )}

          {location.pathname !== '/' && ROUTE_BREADCRUMBS[location.pathname] && (
            <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-600 print:hidden">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-blue-700 transition-colors">
                <Home size={13} /> Início
              </Link>
              <ChevronRight size={13} className="text-slate-400 shrink-0" />
              {ROUTE_BREADCRUMBS[location.pathname].category === 'Guias' &&
              location.pathname !== '/guias' ? (
                <Link to="/guias" className="text-slate-500 hover:text-blue-700 transition-colors">
                  {ROUTE_BREADCRUMBS[location.pathname].category}
                </Link>
              ) : (
                <span className="text-slate-500">{ROUTE_BREADCRUMBS[location.pathname].category}</span>
              )}
              <ChevronRight size={13} className="text-slate-400 shrink-0" />
              <span className="text-slate-800 font-bold truncate">{ROUTE_BREADCRUMBS[location.pathname].title}</span>
            </nav>
          )}
          <Outlet />
          {isKnownRoute && (
            <AdUnit
              key={`footer-${location.pathname}`}
              slotId={ADSENSE_SLOTS.footer}
              format="auto"
              placement="footer"
              className="mt-8"
            />
          )}
        </div>

        {/* RODAPÉ DIRETORIO SEO COMPLETO (4 COLUNAS) */}
        <footer className="max-w-7xl 2xl:max-w-[1440px] mx-auto w-full mt-12 pt-10 border-t border-slate-200 text-slate-600 text-xs print:hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8">
            <div className="space-y-3">
              <p className="font-black text-slate-800 text-sm uppercase tracking-wider">Calculadora Salário BR</p>
              <p className="leading-relaxed text-slate-600">
                {TOTAL_CALCULADORAS} calculadoras, conversores e ferramentas trabalhistas, tributários e financeiros usando os parâmetros oficiais vigentes de {ACTIVE_YEAR} (Decreto nº 12.797/2025, Portaria MPS/MF nº 13/2026, Lei nº 15.270/2025 e EC nº 135/2024), além de {TOTAL_GUIAS} guias práticos e do comparativo informativo 2026 × 2027 em /tabela-inss-irrf.
              </p>
            </div>

            <div>
              <p className="font-black text-slate-700 uppercase tracking-wider mb-3">Calculadoras CLT {ACTIVE_YEAR}</p>
              <ul className="space-y-2">
                <li><Link to="/" className="hover:text-blue-600 transition-colors">Salário Líquido {ACTIVE_YEAR}</Link></li>
                <li><Link to="/ferias" className="hover:text-blue-600 transition-colors">Calculadora de Férias</Link></li>
                <li><Link to="/decimo-terceiro" className="hover:text-blue-600 transition-colors">Décimo Terceiro Salário</Link></li>
                <li><Link to="/rescisao" className="hover:text-blue-600 transition-colors">Rescisão CLT (TRCT)</Link></li>
                <li><Link to="/horas-extras" className="hover:text-blue-600 transition-colors">Horas Extras, Noturno & DSR</Link></li>
                <li><Link to="/seguro-desemprego" className="hover:text-blue-600 transition-colors">Seguro-Desemprego MTE</Link></li>
                <li><Link to="/tabela-inss-irrf" className="hover:text-blue-600 transition-colors font-bold text-blue-600">Tabelas INSS &amp; IRRF {ACTIVE_YEAR}</Link></li>
                <li><Link to="/guias" className="hover:text-blue-600 transition-colors">Guias Práticos {ACTIVE_YEAR}</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-black text-slate-700 uppercase tracking-wider mb-3">Finanças, Veículos & Dia a Dia</p>
              <ul className="space-y-2">
                <li><Link to="/juros-compostos" className="hover:text-blue-600 transition-colors">Juros Compostos & Renda</Link></li>
                <li><Link to="/financiamento-price-sac" className="hover:text-blue-600 transition-colors">Financiamento Price & SAC</Link></li>
                <li><Link to="/portabilidade-consignado" className="hover:text-blue-600 transition-colors">Portabilidade Consignado</Link></li>
                <li><Link to="/comparar" className="hover:text-blue-600 transition-colors">Comparador CLT x PJ</Link></li>
                <li><Link to="/lucro-motorista-app" className="hover:text-blue-600 transition-colors">Lucro Motorista de App</Link></li>
                <li><Link to="/consumo-energia" className="hover:text-blue-600 transition-colors">Consumo de Energia (ANEEL)</Link></li>
                <li><Link to="/feriados-nacionais" className="hover:text-blue-600 transition-colors">Feriados Brasil (IBGE)</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-black text-slate-700 uppercase tracking-wider mb-3">Institucional & Suporte</p>
              <ul className="space-y-2">
                <li><Link to="/sobre" className="hover:text-blue-600 transition-colors">Sobre Nós & Metodologia</Link></li>
                <li><Link to="/contato" className="hover:text-blue-600 transition-colors">Contato</Link></li>
                <li><Link to="/politica-privacidade" className="hover:text-blue-600 transition-colors">Política de Privacidade (LGPD)</Link></li>
                <li><Link to="/politica-de-cookies" className="hover:text-blue-600 transition-colors">Política de Cookies</Link></li>
                <li><Link to="/termos" className="hover:text-blue-600 transition-colors">Termos de Uso & Isenções</Link></li>
                <li>
                  <button
                    type="button"
                    onClick={openCookiePreferencesModal}
                    className="hover:text-blue-600 transition-colors underline font-semibold cursor-pointer text-left"
                  >
                    Gerenciar Preferências de Cookies
                  </button>
                </li>
                <li><a href="mailto:jtsatiro@hotmail.com" className="hover:text-blue-600 transition-colors">jtsatiro@hotmail.com</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-600">
            <span>&copy; {ACTIVE_YEAR} Calculadora Salário BR — Portal informativo independente, sem vínculo governamental. Os valores digitados são processados no seu navegador e não são enviados aos nossos servidores; anúncios e métricas podem usar cookies (veja a Política de Cookies).</span>
            <span className="text-[11px]">Simulações educativas baseadas em leis vigentes (CLT, Lei 15.270/2025, EC 135/2024) e projeções PLOA/INPC. Não substitui contador ou advogado.</span>
          </div>
          {/* Leva 2, item 1: data visível só nas rotas sem SEOContent
              (as 79 de calculadora já a exibem no rodapé de metodologia). */}
          {ROUTES_WITH_LAYOUT_FOOTER_DATE.has(location.pathname) && routeDate && (
            <p className="mt-3 text-[11px] text-slate-500">
              Página atualizada em {formatDateBR(routeDate.updatedAt)} · Fonte: {routeDate.source}
            </p>
          )}
        </footer>
      </main>

      <CookieConsent />

      {showIosInstallHelp && (
        <div
          className="fixed inset-0 z-[10001] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden"
          onClick={() => setShowIosInstallHelp(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="bg-slate-900 text-white w-full max-w-sm rounded-3xl border border-slate-700 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="ios-install-title" className="text-base font-black">
                Instalar App no iPhone / iPad
              </h2>
              <button
                type="button"
                onClick={() => setShowIosInstallHelp(false)}
                aria-label="Fechar instruções"
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <ol className="text-xs text-slate-300 space-y-2 list-decimal pl-4 leading-relaxed">
              <li>
                Toque no botão <strong className="text-white">Compartilhar</strong> (ícone de quadrado com seta para cima) na barra do Safari.
              </li>
              <li>
                Role e selecione <strong className="text-white">Adicionar à Tela de Início</strong> e confirme em <strong className="text-white">Adicionar</strong>.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIosInstallHelp(false)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
