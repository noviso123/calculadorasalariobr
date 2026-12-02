import React, { useState, useEffect, useCallback } from 'react';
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
} from 'lucide-react';
import AdUnit from './AdUnit';
import CookieConsent from './CookieConsent';
import { ShareResultActions } from './Shared';
import { useViewport } from '../hooks/useViewport';
import { ACTIVE_YEAR } from '../config/taxConstants';
import { openCookiePreferencesModal } from '../utils/cookieConsent';
import { getShareUrl } from '../utils/siteUrl';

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
  '/feriados-nacionais': { category: 'Datas', title: `Feriados Nacionais ${ACTIVE_YEAR}` },
  '/pensao-alimenticia': { category: 'Trabalhista', title: `Pensão Alimentícia ${ACTIVE_YEAR}` },
  '/vista-ou-parcelado': { category: 'Finanças', title: `À Vista ou Parcelado ${ACTIVE_YEAR}` },
  '/politica-privacidade': { category: 'Institucional', title: 'Política de Privacidade' },
  '/politica-de-cookies': { category: 'Institucional', title: 'Política de Cookies' },
  '/termos': { category: 'Institucional', title: 'Termos de Uso' },
  '/sobre': { category: 'Institucional', title: 'Sobre o Projeto' },
};

interface NavEntry {
  to: string;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  group: 'clt' | 'benefits' | 'business' | 'finance' | 'daily';
}

const NAV_ENTRIES: NavEntry[] = [
  { to: '/', label: 'Salário Líquido', shortLabel: 'Salário', icon: <Calculator size={19} />, group: 'clt' },
  { to: '/ferias', label: 'Férias', shortLabel: 'Férias', icon: <Sun size={19} />, group: 'clt' },
  { to: '/decimo-terceiro', label: 'Décimo Terceiro', shortLabel: '13º Salário', icon: <Coins size={19} />, group: 'clt' },
  { to: '/rescisao', label: 'Rescisão CLT', shortLabel: 'Rescisão', icon: <Briefcase size={19} />, group: 'clt' },
  { to: '/horas-extras', label: 'Horas Extras & DSR', shortLabel: 'Horas Extras', icon: <Clock size={19} />, group: 'clt' },
  { to: '/seguro-desemprego', label: 'Seguro-Desemprego', shortLabel: 'Seguro-Des.', icon: <Shield size={19} />, group: 'benefits' },
  { to: '/fgts', label: 'FGTS & Aniversário', shortLabel: 'FGTS', icon: <PiggyBank size={19} />, group: 'benefits' },
  { to: '/pis-pasep', label: 'PIS / PASEP 2027', shortLabel: 'PIS/PASEP', icon: <Award size={19} />, group: 'benefits' },
  { to: '/consignado', label: 'Margem Consignado', shortLabel: 'Consignado', icon: <Landmark size={19} />, group: 'finance' },
  { to: '/portabilidade-consignado', label: 'Portabilidade Consignado', shortLabel: 'Portabilidade', icon: <ArrowLeftRight size={19} />, group: 'finance' },
  { to: '/comparar', label: 'CLT vs PJ', shortLabel: 'CLT x PJ', icon: <ArrowLeftRight size={19} />, group: 'business' },
  { to: '/irpf-simulador', label: 'Simulador IRPF', shortLabel: 'IRPF 2027', icon: <FileSpreadsheet size={19} />, group: 'business' },
  { to: '/custo-funcionario', label: 'Custo Funcionário', shortLabel: 'Custo CLT', icon: <Building2 size={19} />, group: 'business' },
  { to: '/tabela-inss-irrf', label: 'Tabelas 2027', shortLabel: 'Tabelas 2027', icon: <Table2 size={19} />, group: 'business' },
  { to: '/reajuste-salarial', label: 'Reajuste Salarial', shortLabel: 'Reajuste', icon: <Coins size={19} />, group: 'clt' },
  { to: '/adicional-noturno-insalubridade', label: 'Noturno & Insalub.', shortLabel: 'Noturno', icon: <Clock size={19} />, group: 'clt' },
  { to: '/inss-autonomo-mei', label: 'INSS Autônomo/MEI', shortLabel: 'INSS MEI', icon: <Shield size={19} />, group: 'benefits' },
  { to: '/calendario-trabalhista', label: `Calendário ${ACTIVE_YEAR}`, shortLabel: 'Calendário', icon: <Landmark size={19} />, group: 'benefits' },
  { to: '/trocar-emprego', label: 'Trocar de Emprego', shortLabel: 'Trocar Empr.', icon: <ArrowLeftRight size={19} />, group: 'business' },
  { to: '/escala-6x1', label: 'Simulador Escala 6x1', shortLabel: 'Escala 6x1', icon: <Building2 size={19} />, group: 'business' },
  { to: '/juros-compostos', label: 'Juros Compostos', shortLabel: 'Juros Comp.', icon: <Coins size={19} />, group: 'finance' },
  { to: '/financiamento-price-sac', label: 'Financiamento Price/SAC', shortLabel: 'Price / SAC', icon: <Landmark size={19} />, group: 'finance' },
  { to: '/rendimento-poupanca', label: 'Rendimento Poupança', shortLabel: 'Poupança', icon: <PiggyBank size={19} />, group: 'finance' },
  { to: '/simulador-ipva', label: 'Simulador IPVA', shortLabel: 'IPVA', icon: <Award size={19} />, group: 'daily' },
  { to: '/dias-entre-datas', label: 'Dias Entre Datas', shortLabel: 'Datas', icon: <Clock size={19} />, group: 'daily' },
  { to: '/salario-anual', label: 'Salário Anual', shortLabel: 'Anual', icon: <Coins size={19} />, group: 'clt' },
  { to: '/porcentagem', label: 'Porcentagem', shortLabel: '%', icon: <Calculator size={19} />, group: 'finance' },
  { to: '/juros-simples', label: 'Juros Simples', shortLabel: 'Juros Simp.', icon: <Coins size={19} />, group: 'finance' },
  { to: '/alcool-ou-gasolina', label: 'Álcool ou Gasolina', shortLabel: 'Combustível', icon: <Sun size={19} />, group: 'daily' },
  { to: '/regra-de-tres', label: 'Regra de Três', shortLabel: 'Regra de 3', icon: <Calculator size={19} />, group: 'finance' },
  { to: '/consumo-energia', label: 'Consumo de Energia', shortLabel: 'Energia kWh', icon: <Sun size={19} />, group: 'daily' },
  { to: '/cashback', label: 'Cashback', shortLabel: 'Cashback', icon: <Coins size={19} />, group: 'finance' },
  { to: '/calculadora-idade', label: 'Calculadora de Idade', shortLabel: 'Idade', icon: <Clock size={19} />, group: 'daily' },
  { to: '/melhores-cartoes-credito', label: 'Melhores Cartões', shortLabel: 'Cartões', icon: <Landmark size={19} />, group: 'finance' },
  { to: '/ar-condicionado', label: 'Ar-Condicionado (BTU)', shortLabel: 'Ar-Cond.', icon: <Sun size={19} />, group: 'daily' },
  { to: '/calculadora-imc', label: 'Calculadora IMC', shortLabel: 'IMC', icon: <Shield size={19} />, group: 'daily' },
  { to: '/simulador-cdb-lci', label: 'CDB vs LCI/LCA', shortLabel: 'CDB/LCI', icon: <PiggyBank size={19} />, group: 'finance' },
  { to: '/calculadora-desconto', label: 'Desconto %', shortLabel: 'Desconto', icon: <Coins size={19} />, group: 'finance' },
  { to: '/conversor-juros', label: 'Conversor de Juros', shortLabel: 'Taxas', icon: <ArrowLeftRight size={19} />, group: 'finance' },
  { to: '/minha-casa-minha-vida', label: 'Minha Casa Minha Vida', shortLabel: 'MCMV', icon: <Building2 size={19} />, group: 'finance' },
  { to: '/financiamento-imobiliario', label: 'Financ. Imobiliário', shortLabel: 'Imóvel', icon: <Building2 size={19} />, group: 'finance' },
  { to: '/financiamento-veiculo', label: 'Financ. de Veículo', shortLabel: 'Veículo', icon: <Landmark size={19} />, group: 'daily' },
  { to: '/correcao-ipca', label: 'Correção IPCA/IGP-M', shortLabel: 'IPCA', icon: <Coins size={19} />, group: 'finance' },
  { to: '/orcamento-pessoal', label: 'Orçamento (50-30-20)', shortLabel: 'Orçamento', icon: <Wallet size={19} />, group: 'finance' },
  { to: '/reserva-emergencia', label: 'Reserva de Emergência', shortLabel: 'Reserva', icon: <Shield size={19} />, group: 'finance' },
  { to: '/dia-da-semana', label: 'Dia da Semana', shortLabel: 'Dia Semana', icon: <Clock size={19} />, group: 'daily' },
  { to: '/horas-trabalhadas', label: 'Horas Trabalhadas', shortLabel: 'Ponto', icon: <Clock size={19} />, group: 'clt' },
  { to: '/salario-por-hora', label: 'Salário por Hora', shortLabel: 'Valor Hora', icon: <Coins size={19} />, group: 'clt' },
  { to: '/vale-refeicao-diario', label: 'VR / VA por Dia Útil', shortLabel: 'VR Diário', icon: <Wallet size={19} />, group: 'benefits' },
  { to: '/lucro-motorista-app', label: 'Lucro Motorista App', shortLabel: 'Motorista App', icon: <Landmark size={19} />, group: 'business' },
  { to: '/preco-de-venda', label: 'Preço de Venda', shortLabel: 'Preço Venda', icon: <Coins size={19} />, group: 'business' },
  { to: '/feriados-nacionais', label: `Feriados ${ACTIVE_YEAR}`, shortLabel: 'Feriados', icon: <Sun size={19} />, group: 'daily' },
  { to: '/pensao-alimenticia', label: 'Pensão Alimentícia', shortLabel: 'Pensão', icon: <Shield size={19} />, group: 'clt' },
  { to: '/vista-ou-parcelado', label: 'À Vista ou Parcelado', shortLabel: 'À Vista/Parc.', icon: <Coins size={19} />, group: 'finance' },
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

const GLOBAL_ORG_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: `Calculadora Salário BR ${ACTIVE_YEAR}`,
      url: 'https://calculadorasalariobr.com.br/',
      inLanguage: 'pt-BR',
      description: `Portal completo de simuladores trabalhistas e tributários ${ACTIVE_YEAR}: Salário Líquido, INSS, IRRF Lei 15.270, Férias, 13º, Rescisão, FGTS, Horas Extras, PIS/PASEP e CLT vs PJ.`,
    },
    {
      '@type': 'Organization',
      name: 'Calculadora Salário BR',
      url: 'https://calculadorasalariobr.com.br/',
      logo: 'https://calculadorasalariobr.com.br/marketing/feed-clt-pj.png',
    },
  ],
};

const Layout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [installPrompt, setInstallPrompt] = useState<{ prompt: () => Promise<void> } | null>(null);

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

  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

  const isDrawerOpen = !isDesktop && isMobileMenuOpen;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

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
    { id: 'clt', title: `CLT & Folha ${ACTIVE_YEAR}`, items: NAV_ENTRIES.filter((n) => n.group === 'clt') },
    { id: 'benefits', title: 'Benefícios & INSS', items: NAV_ENTRIES.filter((n) => n.group === 'benefits') },
    { id: 'business', title: 'Empresas & Tabelas', items: NAV_ENTRIES.filter((n) => n.group === 'business') },
    { id: 'finance', title: 'Finanças & Crédito', items: NAV_ENTRIES.filter((n) => n.group === 'finance') },
    { id: 'daily', title: 'Casa, Veículos & Datas', items: NAV_ENTRIES.filter((n) => n.group === 'daily') },
  ];

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-slate-800 font-sans flex flex-col lg:flex-row">
      <Helmet>
        <html lang="pt-BR" />
        <meta name="robots" content="index, follow" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={`Calculadora Salário BR ${ACTIVE_YEAR}`} />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:image" content="https://calculadorasalariobr.com.br/marketing/feed-clt-pj.png" />
        <meta property="og:image:alt" content={`Calculadora Salário BR ${ACTIVE_YEAR} — Simuladores Trabalhistas Oficiais`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@calc_salariobr" />
        <meta name="twitter:image" content="https://calculadorasalariobr.com.br/marketing/feed-clt-pj.png" />
        <script type="application/ld+json">{JSON.stringify(GLOBAL_ORG_SCHEMA)}</script>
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
                  item: 'https://calculadorasalariobr.com.br/',
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: ROUTE_BREADCRUMBS[location.pathname].title,
                  item: `https://calculadorasalariobr.com.br${location.pathname}`,
                },
              ],
            })}
          </script>
        )}
      </Helmet>

      {/* MOBILE & TABLET COMPACT HEADER (< 1024px) */}
      <header className="lg:hidden bg-[#1e3a8a] text-white sticky top-0 z-50 shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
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
          aria-label="Atalho rápido de calculadoras"
          className="flex items-center gap-2 px-4 sm:px-6 pb-2.5 overflow-x-auto no-scrollbar border-t border-white/10 pt-2"
        >
          {NAV_ENTRIES.map((entry) => {
            const active = location.pathname === entry.to;
            return (
              <Link
                key={entry.to}
                to={entry.to}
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
          className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-md lg:hidden transition-opacity"
          onClick={closeMobileMenu}
        />
      )}

      {/* SIDEBAR RESPONSIVA (DRAWER < 1024px | FIXA RETRÁTIL >= 1024px) */}
      <aside
        aria-label="Navegação principal"
        className={`fixed inset-y-0 left-0 z-[9999] w-72 sm:w-80 bg-gradient-to-b from-[#1e3a8a] to-[#172554] text-white transform transition-all duration-300 shadow-2xl overflow-y-auto max-h-[100dvh] overscroll-contain safe-bottom
        ${isDrawerOpen ? 'translate-x-0 touch-pan-y' : '-translate-x-full'}
        lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen lg:flex lg:flex-col lg:shadow-none lg:shrink-0 ${
          isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64 xl:w-72'
        }`}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className={`p-5 ${isSidebarCollapsed ? 'lg:px-3' : 'lg:p-6'} border-b border-white/10 flex items-center justify-between gap-2`}>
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

        <nav className={`flex-1 ${isSidebarCollapsed ? 'p-3' : 'p-4 xl:p-5'} space-y-1.5`}>
          {!isSidebarCollapsed && (
            <div className="px-1 pb-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 pointer-events-none" />
                <input
                  type="search"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Buscar calculadora..."
                  aria-label="Buscar calculadora"
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-blue-200/70 outline-none focus:bg-white/15 focus:border-blue-300"
                />
              </div>
            </div>
          )}
          {navGroups.map((grp, idx) => {
            const visibleItems = grp.items.filter(
              (entry) => !menuSearch.trim() || entry.label.toLowerCase().includes(menuSearch.trim().toLowerCase())
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={grp.id} className={idx > 0 ? 'pt-3' : ''}>
                {!isSidebarCollapsed && (
                  <p className="px-4 pt-1 pb-1 text-[10px] font-black uppercase tracking-[0.2em] text-blue-300/80">
                    {grp.title}
                  </p>
                )}
                {visibleItems.map((entry) => (
                  <NavItem
                    key={entry.to}
                    entry={entry}
                    currentPath={location.pathname}
                    collapsed={isSidebarCollapsed}
                    onSelect={closeMobileMenu}
                  />
                ))}
              </div>
            );
          })}
        </nav>

        {!isSidebarCollapsed && (
          <div className="px-4 py-2 hidden lg:block">
            <div className="bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-md">
              <AdUnit
                key={`sidebar-${location.pathname}`}
                slotId="7977197949"
                format="rectangle"
                label="Publicidade"
                desktopOnly
                minViewportWidth={1024}
                placement="sidebar"
              />
            </div>
          </div>
        )}

        {!isSidebarCollapsed && (
          <div className="p-5 border-t border-white/10">
            <div className="bg-white/5 p-4 rounded-3xl text-xs text-blue-200 border border-white/10 backdrop-blur-3xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-transparent opacity-50" />
              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallApp}
                  className="w-full mb-3 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-all shadow-md"
                >
                  <Download size={14} /> Instalar App (PC / Celular)
                </button>
              )}
              <p className="font-black text-white mb-2 text-xs tracking-tight uppercase">Base Legal & Projeção {ACTIVE_YEAR}</p>
              <p className="flex justify-between py-0.5"><span>Salário Mínimo:</span> <span className="text-white font-bold">R$ 1.741,00</span></p>
              <p className="flex justify-between py-0.5"><span>Teto INSS:</span> <span className="text-white font-bold">R$ 8.933,23</span></p>
              <p className="flex justify-between py-0.5"><span>Isenção IRRF:</span> <span className="text-white font-bold">Até R$ 5.000</span></p>
              <p className="flex justify-between py-0.5"><span>Teto PIS 2027:</span> <span className="text-white font-bold">R$ 2.873,87</span></p>
            </div>
            <div className="mt-4 text-center flex flex-wrap justify-center gap-x-2.5 gap-y-1 text-[10px]">
              <Link to="/sobre" onClick={closeMobileMenu} className="text-blue-300 hover:text-white underline">Sobre</Link>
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
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 lg:p-10 xl:p-14 w-full flex flex-col pb-24 relative z-0 overflow-x-clip">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto w-full min-w-0">
          {location.pathname !== '/' && ROUTE_BREADCRUMBS[location.pathname] && (
            <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-blue-700 transition-colors">
                <Home size={13} /> Início
              </Link>
              <ChevronRight size={13} className="text-slate-300 shrink-0" />
              <span className="text-slate-400">{ROUTE_BREADCRUMBS[location.pathname].category}</span>
              <ChevronRight size={13} className="text-slate-300 shrink-0" />
              <span className="text-slate-700 font-bold truncate">{ROUTE_BREADCRUMBS[location.pathname].title}</span>
            </nav>
          )}
          <Outlet />
          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-wider text-slate-700">
                Gostou da ferramenta? Compartilhe esta calculadora
              </p>
              <p className="text-xs text-slate-500">
                Envie o link direto para colegas, RH ou família pelo WhatsApp.
              </p>
            </div>
            <ShareResultActions
              summaryText={`Confira ${ROUTE_BREADCRUMBS[location.pathname]?.title ?? `a Calculadora Salário BR ${ACTIVE_YEAR}`} — gratuita e atualizada para ${ACTIVE_YEAR}!`}
              shareUrl={getShareUrl(location.pathname)}
            />
          </div>
          <AdUnit
            key={`footer-${location.pathname}`}
            slotId="7977197949"
            format="auto"
            placement="footer"
            className="mt-8"
          />
        </div>

        {/* RODAPÉ DIRETORIO SEO COMPLETO (3 COLUNAS) */}
        <footer className="max-w-7xl 2xl:max-w-[1440px] mx-auto w-full mt-12 pt-10 border-t border-slate-200 text-slate-500 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8">
            <div className="space-y-3">
              <p className="font-black text-slate-800 text-sm uppercase tracking-wider">Calculadora Salário BR</p>
              <p className="leading-relaxed text-slate-500">
                Simuladores trabalhistas e tributários atualizados para 2027: Lei nº 15.270/2025 (isenção IR até R$ 5 mil), EC nº 135/2024 (PIS) e projeções PLOA/INPC 2027.
              </p>
            </div>

            <div>
              <p className="font-black text-slate-700 uppercase tracking-wider mb-3">Calculadoras CLT 2027</p>
              <ul className="space-y-2">
                <li><Link to="/" className="hover:text-blue-600 transition-colors">Salário Líquido 2027</Link></li>
                <li><Link to="/ferias" className="hover:text-blue-600 transition-colors">Calculadora de Férias</Link></li>
                <li><Link to="/decimo-terceiro" className="hover:text-blue-600 transition-colors">Décimo Terceiro Salário</Link></li>
                <li><Link to="/rescisao" className="hover:text-blue-600 transition-colors">Rescisão CLT (TRCT)</Link></li>
                <li><Link to="/horas-extras" className="hover:text-blue-600 transition-colors">Horas Extras, Noturno & DSR</Link></li>
                <li><Link to="/seguro-desemprego" className="hover:text-blue-600 transition-colors">Seguro-Desemprego MTE</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-black text-slate-700 uppercase tracking-wider mb-3">Tributos, PJ e Patrimônio</p>
              <ul className="space-y-2">
                <li><Link to="/fgts" className="hover:text-blue-600 transition-colors">FGTS & Saque-Aniversário</Link></li>
                <li><Link to="/pis-pasep" className="hover:text-blue-600 transition-colors">Abono Salarial PIS/PASEP 2027</Link></li>
                <li><Link to="/irpf-simulador" className="hover:text-blue-600 transition-colors">Simulador IRPF & Redutor 2027</Link></li>
                <li><Link to="/comparar" className="hover:text-blue-600 transition-colors">Comparador CLT x PJ (Fator R)</Link></li>
                <li><Link to="/consignado" className="hover:text-blue-600 transition-colors">Margem Consignável CLT</Link></li>
                <li><Link to="/custo-funcionario" className="hover:text-blue-600 transition-colors">Custo de Funcionário (Empresas)</Link></li>
                <li><Link to="/tabela-inss-irrf" className="hover:text-blue-600 transition-colors font-bold text-blue-600">Tabelas Oficiais 2027</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-black text-slate-700 uppercase tracking-wider mb-3">Institucional & Suporte</p>
              <ul className="space-y-2">
                <li><Link to="/sobre" className="hover:text-blue-600 transition-colors">Sobre Nós & Metodologia</Link></li>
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

          <div className="pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-400">
            <span>&copy; {ACTIVE_YEAR} Calculadora Salário BR — Portal informativo independente, sem vínculo governamental. Cálculos executados localmente no dispositivo.</span>
            <span className="text-[11px]">Simulações educativas baseadas em leis vigentes (CLT, Lei 15.270/2025, EC 135/2024) e projeções PLOA/INPC. Não substitui contador ou advogado.</span>
          </div>
        </footer>
      </main>

      <CookieConsent />
    </div>
  );
};

export default Layout;
