import React, { useEffect, useRef, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Check, Copy, Download, Share2 } from 'lucide-react';

import Layout from './components/Layout';
import SEOContent from './components/SEOContent';
import ErrorBoundary from './components/ErrorBoundary';
import AdUnit from './components/AdUnit';
import { ADSENSE_SLOTS } from './config/adSlots';

// Code splitting por rota: cada view é um chunk lazy carregado sob demanda.
// Os loaders ficam registrados para (a) pré-carregar todas as views no
// prerender SSR (entry-server), para o HTML estático sair com o conteúdo
// completo, e (b) pré-carregar a view da rota atual antes da hidratação no
// cliente (entry-client), para não exibir o fallback no primeiro acesso.
// NotFoundView e MaintenanceView continuam estáticas (pequenas e críticas).
// SalaryView (home, "/") TAMBÉM é estática: é a rota mais visitada e o
// ponto de retorno de toda navegação (breadcrumb "Início"); deixá-la lazy
// fazia a navegação client-side para a home exibir o esqueleto do Suspense
// até o chunk baixar (até ~8 s na rede lenta do sandbox). Custo medido:
// +~12 KiB gzip no JS inicial (chunk da view + Shared/localSalary/
// ConsignedSection), que passam a vir no carregamento inicial de todas as
// páginas — o ganho da otimização (792 KiB → ~240 KiB) fica preservado.
const viewLoaders: Array<() => Promise<unknown>> = [];
const viewLoaderByPath = new Map<string, () => Promise<unknown>>();

function lazyRouteView<P extends object>(
  paths: string[],
  loader: () => Promise<{ default: React.ComponentType<P> }>,
): React.LazyExoticComponent<React.ComponentType<P>> {
  viewLoaders.push(loader);
  for (const path of paths) viewLoaderByPath.set(path, loader);
  return React.lazy(loader);
}

export function preloadAllViews(): Promise<unknown[]> {
  return Promise.all(viewLoaders.map((load) => load()));
}

export function preloadViewForPath(pathname: string): Promise<unknown> | null {
  const loader = viewLoaderByPath.get(pathname);
  return loader ? loader() : null;
}

// Fallback das rotas lazy: esqueleto com altura reservada, no mesmo estilo
// dos fallbacks de gráfico/IA das views (sem mudar o layout ao carregar).
const RouteFallback: React.FC = () => (
  <div className="min-h-[60vh] animate-pulse" aria-busy="true" aria-label="Carregando página">
    <div className="h-8 w-2/3 rounded-xl bg-slate-200 mb-4" />
    <div className="h-64 rounded-2xl bg-slate-100 border border-slate-200" />
  </div>
);

const VacationView = lazyRouteView(['/ferias'], () => import('./components/views/VacationView'));
const ThirteenthView = lazyRouteView(['/decimo-terceiro'], () => import('./components/views/ThirteenthView'));
const TerminationView = lazyRouteView(['/rescisao'], () => import('./components/views/TerminationView'));
const UnemploymentView = lazyRouteView(['/seguro-desemprego'], () => import('./components/views/UnemploymentView'));
const OvertimeView = lazyRouteView(['/horas-extras'], () => import('./components/views/OvertimeView'));
const FgtsView = lazyRouteView(['/fgts'], () => import('./components/views/FgtsView'));
const PisPasepView = lazyRouteView(['/pis-pasep'], () => import('./components/views/PisPasepView'));
const ConsignedView = lazyRouteView(['/consignado'], () => import('./components/views/ConsignedView'));
const ConsignedPortabilityView = lazyRouteView(['/portabilidade-consignado'], () => import('./components/views/ConsignedPortabilityView'));
const CompareView = lazyRouteView(['/comparar'], () => import('./components/views/CompareView'));
const IrpfView = lazyRouteView(['/irpf-simulador'], () => import('./components/views/IrpfView'));
const EmployerCostView = lazyRouteView(['/custo-funcionario'], () => import('./components/views/EmployerCostView'));
const TaxTablesView = lazyRouteView(['/tabela-inss-irrf'], () => import('./components/views/TaxTablesView'));
const SalaryRaiseView = lazyRouteView(['/reajuste-salarial'], () => import('./components/views/SalaryRaiseView'));
const NightHazardView = lazyRouteView(['/adicional-noturno-insalubridade'], () => import('./components/views/NightHazardView'));
const InssAutonomousView = lazyRouteView(['/inss-autonomo-mei'], () => import('./components/views/InssAutonomousView'));
const Calendar2027View = lazyRouteView(['/calendario-trabalhista'], () => import('./components/views/Calendar2027View'));
const JobOfferCompareView = lazyRouteView(['/trocar-emprego'], () => import('./components/views/JobOfferCompareView'));
const WorkSchedule6x1View = lazyRouteView(['/escala-6x1'], () => import('./components/views/WorkSchedule6x1View'));
const CompoundInterestView = lazyRouteView(['/juros-compostos'], () => import('./components/views/CompoundInterestView'));
const FinancingView = lazyRouteView(['/financiamento-price-sac'], () => import('./components/views/FinancingView'));
const SavingsYieldView = lazyRouteView(['/rendimento-poupanca'], () => import('./components/views/SavingsYieldView'));
const IpvaView = lazyRouteView(['/simulador-ipva'], () => import('./components/views/IpvaView'));
const DaysBetweenDatesView = lazyRouteView(['/dias-entre-datas'], () => import('./components/views/DaysBetweenDatesView'));
const AnnualSalaryView = lazyRouteView(['/salario-anual'], () => import('./components/views/AnnualSalaryView'));
const PercentageView = lazyRouteView(['/porcentagem'], () => import('./components/views/PercentageView'));
const SimpleInterestView = lazyRouteView(['/juros-simples'], () => import('./components/views/SimpleInterestView'));
const FuelCompareView = lazyRouteView(['/alcool-ou-gasolina'], () => import('./components/views/FuelCompareView'));
const RuleOfThreeView = lazyRouteView(['/regra-de-tres'], () => import('./components/views/RuleOfThreeView'));
const EnergyCostView = lazyRouteView(['/consumo-energia'], () => import('./components/views/EnergyCostView'));
const CashbackView = lazyRouteView(['/cashback'], () => import('./components/views/CashbackView'));
const AgeCalculatorView = lazyRouteView(['/calculadora-idade'], () => import('./components/views/AgeCalculatorView'));
const CreditCardsView = lazyRouteView(['/melhores-cartoes-credito'], () => import('./components/views/CreditCardsView'));
const AirConditionerView = lazyRouteView(['/ar-condicionado'], () => import('./components/views/AirConditionerView'));
const BmiCalculatorView = lazyRouteView(['/calculadora-imc'], () => import('./components/views/BmiCalculatorView'));
const FixedIncomeView = lazyRouteView(['/simulador-cdb-lci'], () => import('./components/views/FixedIncomeView'));
const DiscountView = lazyRouteView(['/calculadora-desconto'], () => import('./components/views/DiscountView'));
const InterestRateConverterView = lazyRouteView(['/conversor-juros'], () => import('./components/views/InterestRateConverterView'));
const McmvSimulatorView = lazyRouteView(['/minha-casa-minha-vida'], () => import('./components/views/McmvSimulatorView'));
const HomeFinancingView = lazyRouteView(['/financiamento-imobiliario'], () => import('./components/views/HomeFinancingView'));
const CarFinancingView = lazyRouteView(['/financiamento-veiculo'], () => import('./components/views/CarFinancingView'));
const IpcaCorrectionView = lazyRouteView(['/correcao-ipca'], () => import('./components/views/IpcaCorrectionView'));
const BudgetPlannerView = lazyRouteView(['/orcamento-pessoal'], () => import('./components/views/BudgetPlannerView'));
const EmergencyFundView = lazyRouteView(['/reserva-emergencia'], () => import('./components/views/EmergencyFundView'));
const WeekdayCountdownView = lazyRouteView(['/dia-da-semana'], () => import('./components/views/WeekdayCountdownView'));
const WorkedHoursView = lazyRouteView(['/horas-trabalhadas'], () => import('./components/views/WorkedHoursView'));
const HourlyRateView = lazyRouteView(['/salario-por-hora'], () => import('./components/views/HourlyRateView'));
const MealVoucherDailyView = lazyRouteView(['/vale-refeicao-diario'], () => import('./components/views/MealVoucherDailyView'));
const AppDriverProfitView = lazyRouteView(['/lucro-motorista-app'], () => import('./components/views/AppDriverProfitView'));
const SellingPriceView = lazyRouteView(['/preco-de-venda'], () => import('./components/views/SellingPriceView'));
const Print3DCostView = lazyRouteView(['/custo-impressao-3d'], () => import('./components/views/Print3DCostView'));
const NationalHolidaysView = lazyRouteView(['/feriados-nacionais'], () => import('./components/views/NationalHolidaysView'));
const AlimonyView = lazyRouteView(['/pensao-alimenticia'], () => import('./components/views/AlimonyView'));
const CashVsInstallmentsView = lazyRouteView(['/vista-ou-parcelado'], () => import('./components/views/CashVsInstallmentsView'));
const RemoteForeignSalaryView = lazyRouteView(['/salario-exterior-home-office'], () => import('./components/views/RemoteForeignSalaryView'));
const CreatorIncomeView = lazyRouteView(['/ganhos-youtube-tiktok'], () => import('./components/views/CreatorIncomeView'));
const CurrencyConverterView = lazyRouteView(['/conversor-moedas'], () => import('./components/views/CurrencyConverterView'));
const UnitConverterView = lazyRouteView(['/conversor-medidas'], () => import('./components/views/UnitConverterView'));
const TextCaseConverterView = lazyRouteView(['/conversor-texto'], () => import('./components/views/TextCaseConverterView'));
const StandardCalculatorView = lazyRouteView(['/calculadora-normal'], () => import('./components/views/StandardCalculatorView'));
const MakeMoneyOnlineView = lazyRouteView(['/como-ganhar-dinheiro-na-internet'], () => import('./components/views/MakeMoneyOnlineView'));
const MakeMoney2027View = lazyRouteView(['/como-ganhar-dinheiro-2027'], () => import('./components/views/MakeMoney2027View'));
const ExtraIncomeView = lazyRouteView(['/como-ganhar-renda-extra'], () => import('./components/views/ExtraIncomeView'));
const WaterIntakeView = lazyRouteView(['/calculadora-agua'], () => import('./components/views/WaterIntakeView'));
const CalorieMacrosView = lazyRouteView(['/calculadora-calorias'], () => import('./components/views/CalorieMacrosView'));
const PasswordGeneratorView = lazyRouteView(['/gerador-senhas'], () => import('./components/views/PasswordGeneratorView'));
const WaterBillView = lazyRouteView(['/consumo-agua'], () => import('./components/views/WaterBillView'));
const PrivacyView = lazyRouteView(['/politica-privacidade'], () => import('./components/views/PrivacyView'));
const Seasonal2027View = lazyRouteView(['/salario-minimo-2027', '/tabela-inss-2027', '/salario-liquido-2027'], () => import('./components/views/Seasonal2027View'));
const GuideArticleView = lazyRouteView(['/guia/salario-liquido-2026', '/guia/ferias-clt', '/guia/decimo-terceiro-2026', '/guia/rescisao-clt', '/guia/horas-extras-dsr', '/guia/jovem-aprendiz', '/guia/seguro-desemprego', '/guia/irpf-2026', '/guia/fgts-saque-aniversario', '/guia/pis-pasep-2026', '/guia/consignado-clt', '/guia/aviso-previo', '/guia/plr', '/guia/salario-familia', '/guia/custo-funcionario-clt', '/guia/aposentadoria-2026', '/guia/tipos-aposentadoria', '/guia/aposentadoria-invalidez', '/guia/aposentadoria-pcd', '/guia/loas-bpc'], () => import('./components/views/GuideArticleView'));
const GuidesIndexView = lazyRouteView(['/guias'], () => import('./components/views/GuidesIndexView'));
const ReverseSalaryView = lazyRouteView(['/salario-bruto-reverso'], () => import('./components/views/ReverseSalaryView'));
const RetirementView = lazyRouteView(['/aposentadoria'], () => import('./components/views/RetirementView'));
const RetirementSimulatorView = lazyRouteView(['/simulador-aposentadoria'], () => import('./components/views/RetirementSimulatorView'));
const RetireeSalaryView = lazyRouteView(['/salario-aposentado'], () => import('./components/views/RetireeSalaryView'));
const PrivatePensionView = lazyRouteView(['/aposentadoria-privada'], () => import('./components/views/PrivatePensionView'));
const RetireeConsignedView = lazyRouteView(['/consignado-aposentado'], () => import('./components/views/RetireeConsignedView'));
const DeathPensionView = lazyRouteView(['/pensao-por-morte'], () => import('./components/views/DeathPensionView'));
const LoasBpcView = lazyRouteView(['/loas-bpc'], () => import('./components/views/LoasBpcView'));
const NoticePeriodView = lazyRouteView(['/aviso-previo'], () => import('./components/views/NoticePeriodView'));
const MinimumWageView = lazyRouteView(['/salario-minimo'], () => import('./components/views/MinimumWageView'));
const NetSalaryBandView = lazyRouteView(['/salario-liquido/2000', '/salario-liquido/3000', '/salario-liquido/5000', '/salario-liquido/10000'], () => import('./components/views/NetSalaryBandView'));
const CookiesPolicyView = lazyRouteView(['/politica-de-cookies'], () => import('./components/views/CookiesPolicyView'));
const TermsView = lazyRouteView(['/termos'], () => import('./components/views/TermsView'));
const AboutView = lazyRouteView(['/sobre'], () => import('./components/views/AboutView'));
const ContactView = lazyRouteView(['/contato'], () => import('./components/views/ContactView'));
import SalaryView from './components/views/SalaryView';
import NotFoundView from './components/views/NotFoundView';
import MaintenanceView from './components/views/MaintenanceView';
import { TaxRuntimeProvider, useTaxRuntime } from './context/TaxRuntimeContext';
import { SimulationShareProvider, useSimulationShare } from './context/SimulationShareContext';
import { usePdfDownload } from './hooks/usePdfDownload';
import { buildGenericWhatsappMessage, createShareClickGuard } from './utils/whatsappShare';
import { copyTextWithFallback } from './utils/copyText';
import { getCanonicalPageUrl } from './utils/siteUrl';
import { ViewType } from './types';

// Views que renderizam o próprio anúncio de estado vazio (slot inContent)
// dentro da área de resultado enquanto não há simulação (ex.: home).
// Nessas views o in-content genérico (M1) é suprimido sem simulação, para
// que cada slot ID tenha no máximo 1 <ins> visível por página. NÃO é o
// mesmo elemento mudando de lugar: são DOIS AdUnit distintos — na 1ª
// simulação o do estado vazio DESMONTA (com o seu push) e o M1 MONTA do
// zero com um novo push: 2 pushes do slot por pageview. A mitigação por
// portal foi descartada (Leva 2, P1-1): mover o <ins> preenchido recarrega
// o iframe do criativo e o AdSense proíbe reload programático. DECISÃO
// REGISTRADA (W4 GAP-2, revisão 09/12/2026): os 2 pushes por pageview são
// aceitos por desenho — o invariante que vale é no máximo 1 <ins> do slot
// por vez (travado por leva2AdsP1.test.ts), não 1 push por pageview.
// Novas views com estado vazio entram aqui (e rendem o próprio AdUnit quando sem resultado).
const EMPTY_STATE_AD_VIEWS: ReadonlySet<string> = new Set([
  'salary',
  'vacation',
  'thirteenth',
  'termination',
  'irpf',
]);

const CalculatorPage = ({
  view,
  children,
}: {
  view: ViewType | string;
  children: React.ReactNode;
}) => {
  const calcRef = useRef<HTMLDivElement>(null);
  const runtime = useTaxRuntime();
  const { simulation, summary } = useSimulationShare();
  const { downloadPdf, isDownloading, error: pdfError } = usePdfDownload(calcRef);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const shareGuardRef = useRef(createShareClickGuard());

  // O timer de "Copiado!" é limpo no unmount (mesmo cuidado do in-view).
  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  // Fase 3 (H3/I10): a mensagem unificada — com resumo in-view
  // registrado, é IDÊNTICA à do "Copiar Resumo"/WhatsApp in-view; sem
  // resumo, é a mensagem das rows (views só-genéricas). O mesmo texto
  // alimenta o WhatsApp genérico e o "Copiar Resumo" da barra.
  const unifiedMessage = () => {
    return buildGenericWhatsappMessage({
      simulation,
      summaryText: summary?.text,
      summaryShareUrl: summary?.shareUrl,
      pageUrl: getCanonicalPageUrl(),
    });
  };

  const handleShareWhatsapp = () => {
    // Fase 3 (M7): trava de duplo clique — o segundo clique dentro de
    // 1 s é ignorado e não abre a segunda aba.
    if (!shareGuardRef.current()) return;
    const message = unifiedMessage();
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopySummary = async () => {
    // Fase 3 (H4/I10): mesmo fallback de clipboard do in-view, com erro
    // visível quando nem o fallback funciona.
    const outcome = await copyTextWithFallback(unifiedMessage());
    if (outcome === 'failed') {
      setCopied(false);
      setCopyError(true);
      return;
    }
    setCopyError(false);
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div ref={calcRef} className="flex-1 min-w-0">
        <React.Suspense fallback={<RouteFallback />}>{children}</React.Suspense>
      </div>

      {/* M1 — in-content logo após o resultado. Suprimido nas views com
          anúncio de estado vazio (EMPTY_STATE_AD_VIEWS) enquanto não há
          simulação registrada: nessas views o mesmo slot inContent já
          está visível dentro da área de resultado vazia — no máximo 1
          <ins> por slot ID na página. Com simulação, o M1 MONTA do zero
          com novo push e o anúncio de estado vazio DESMONTA (a view o
          condiciona a !result) — são dois AdUnit distintos, não o mesmo
          elemento mudando de lugar (ver P1-1 no relatório Leva 2). */}
      {(!EMPTY_STATE_AD_VIEWS.has(view) || simulation) && (
        <AdUnit key={`in-content-${view}`} slotId={ADSENSE_SLOTS.inContent} format="horizontal" placement="in-content" />
      )}

      <div className="mt-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 print:hidden">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-bold text-slate-700 text-center sm:text-left">
            {simulation ? 'Salve ou envie esta simulação agora mesmo:' : 'Compartilhe esta página:'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full sm:w-auto">
            {/* I6/M10/M12 — o "Baixar PDF" só existe quando a view ativa
                registrou uma simulação: rotas sem simulação (gerador de
                senhas, calendário, renda extra...) não oferecem um
                PDF-lixo via scrape, e views com gerador dedicado não
                oferecem o botão antes do 1º cálculo. O WhatsApp continua
                sempre disponível (ele tem mensagem de fallback). */}
            {simulation && (
              <button
                type="button"
                onClick={downloadPdf}
                disabled={isDownloading}
                aria-live="polite"
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 disabled:cursor-wait text-white text-xs font-black inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download size={15} />
                {isDownloading ? 'Gerando PDF...' : 'Baixar PDF'}
              </button>
            )}
            {/* Fase 3 (I10): "Copiar Resumo" na barra genérica — as 13
                views só-genéricas (sem botão in-view) ganham como copiar
                o texto. Copia a mensagem UNIFICADA (a mesma do WhatsApp
                genérico e, havendo resumo in-view, a mesma do in-view),
                com o mesmo visual do botão in-view. */}
            <button
              type="button"
              onClick={handleCopySummary}
              aria-live="polite"
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-black inline-flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xs cursor-pointer"
            >
              {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} className="text-slate-500" />}
              {copied ? 'Copiado!' : 'Copiar Resumo'}
            </button>
            <button
              type="button"
              onClick={handleShareWhatsapp}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Share2 size={15} />
              Compartilhar WhatsApp
            </button>
          </div>
        </div>
        {pdfError && (
          <p role="alert" className="mt-3 text-[11px] font-bold text-red-600 text-center sm:text-left">
            {pdfError}
          </p>
        )}
        {copyError && (
          <p role="alert" className="mt-3 text-[11px] font-bold text-red-600 text-center sm:text-left">
            Não foi possível copiar o resumo. Selecione o texto na página e copie manualmente.
          </p>
        )}
        <p className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 text-center sm:text-left leading-relaxed">
          Vigência ativa: <strong>Ano-base {runtime.displayBaseYear}</strong> (versão <code>{runtime.versionId}</code>, fuso <code>{runtime.timezone}</code>) —{' '}
          <Link to="/tabela-inss-irrf#comparativo-2026-2027" className="text-blue-600 font-semibold hover:underline">
            Fontes oficiais e comparativo 2026 × 2027
          </Link>
          . Aviso legal: estimativa informativa, sem valor oficial. Confirme com RH, contador ou instituição
          responsável. Consulte os{' '}
          <Link to="/termos" className="text-blue-600 font-semibold hover:underline">
            Termos de Uso
          </Link>
          .
        </p>
      </div>

      <SEOContent view={view} />
    </>
  );
};

const App: React.FC = () => {
  // Fase 6 — F4-B2: modo manutenção via variável de ambiente
  // (VITE_MAINTENANCE_MODE=true no .env ou nas env vars da Vercel).
  // O valor é embutido no build pelo Vite — ligar/desligar exige novo
  // deploy, mas nenhuma alteração de código.
  const isMaintenance = import.meta.env.VITE_MAINTENANCE_MODE === 'true';

  if (isMaintenance) {
    return <MaintenanceView />;
  }

  return (
    <ErrorBoundary>
      <TaxRuntimeProvider>
        <SimulationShareProvider>
        <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<CalculatorPage view="salary"><SalaryView /></CalculatorPage>} />
          <Route path="ferias" element={<CalculatorPage view="vacation"><VacationView /></CalculatorPage>} />
          <Route path="decimo-terceiro" element={<CalculatorPage view="thirteenth"><ThirteenthView /></CalculatorPage>} />
          <Route path="rescisao" element={<CalculatorPage view="termination"><TerminationView /></CalculatorPage>} />
          <Route path="horas-extras" element={<CalculatorPage view="overtime"><OvertimeView /></CalculatorPage>} />
          <Route path="seguro-desemprego" element={<CalculatorPage view="unemployment"><UnemploymentView /></CalculatorPage>} />
          <Route path="fgts" element={<CalculatorPage view="fgts"><FgtsView /></CalculatorPage>} />
          <Route path="pis-pasep" element={<CalculatorPage view="pis"><PisPasepView /></CalculatorPage>} />
          <Route path="consignado" element={<CalculatorPage view="consigned"><ConsignedView /></CalculatorPage>} />
          <Route path="portabilidade-consignado" element={<CalculatorPage view="consigned_portability"><ConsignedPortabilityView /></CalculatorPage>} />
          <Route path="comparar" element={<CalculatorPage view="compare"><CompareView /></CalculatorPage>} />
          <Route path="irpf-simulador" element={<CalculatorPage view="irpf"><IrpfView /></CalculatorPage>} />
          <Route path="custo-funcionario" element={<CalculatorPage view="employer_cost"><EmployerCostView /></CalculatorPage>} />
          <Route path="tabela-inss-irrf" element={<CalculatorPage view="tables"><TaxTablesView /></CalculatorPage>} />
          <Route path="reajuste-salarial" element={<CalculatorPage view="reajuste-salarial"><SalaryRaiseView /></CalculatorPage>} />
          <Route path="adicional-noturno-insalubridade" element={<CalculatorPage view="adicional-noturno-insalubridade"><NightHazardView /></CalculatorPage>} />
          <Route path="inss-autonomo-mei" element={<CalculatorPage view="inss-autonomo-mei"><InssAutonomousView /></CalculatorPage>} />
          <Route path="calendario-trabalhista" element={<CalculatorPage view="calendario-trabalhista"><Calendar2027View /></CalculatorPage>} />
          <Route path="trocar-emprego" element={<CalculatorPage view="trocar-emprego"><JobOfferCompareView /></CalculatorPage>} />
          <Route path="escala-6x1" element={<CalculatorPage view="escala-6x1"><WorkSchedule6x1View /></CalculatorPage>} />
          <Route path="juros-compostos" element={<CalculatorPage view="juros-compostos"><CompoundInterestView /></CalculatorPage>} />
          <Route path="financiamento-price-sac" element={<CalculatorPage view="financiamento-price-sac"><FinancingView /></CalculatorPage>} />
          <Route path="rendimento-poupanca" element={<CalculatorPage view="rendimento-poupanca"><SavingsYieldView /></CalculatorPage>} />
          <Route path="simulador-ipva" element={<CalculatorPage view="simulador-ipva"><IpvaView /></CalculatorPage>} />
          <Route path="dias-entre-datas" element={<CalculatorPage view="dias-entre-datas"><DaysBetweenDatesView /></CalculatorPage>} />
          <Route path="salario-anual" element={<CalculatorPage view="salario-anual"><AnnualSalaryView /></CalculatorPage>} />
          <Route path="porcentagem" element={<CalculatorPage view="porcentagem"><PercentageView /></CalculatorPage>} />
          <Route path="juros-simples" element={<CalculatorPage view="juros-simples"><SimpleInterestView /></CalculatorPage>} />
          <Route path="alcool-ou-gasolina" element={<CalculatorPage view="alcool-ou-gasolina"><FuelCompareView /></CalculatorPage>} />
          <Route path="regra-de-tres" element={<CalculatorPage view="regra-de-tres"><RuleOfThreeView /></CalculatorPage>} />
          <Route path="consumo-energia" element={<CalculatorPage view="consumo-energia"><EnergyCostView /></CalculatorPage>} />
          <Route path="cashback" element={<CalculatorPage view="cashback"><CashbackView /></CalculatorPage>} />
          <Route path="calculadora-idade" element={<CalculatorPage view="calculadora-idade"><AgeCalculatorView /></CalculatorPage>} />
          <Route path="melhores-cartoes-credito" element={<CalculatorPage view="melhores-cartoes-credito"><CreditCardsView /></CalculatorPage>} />
          <Route path="ar-condicionado" element={<CalculatorPage view="ar-condicionado"><AirConditionerView /></CalculatorPage>} />
          <Route path="calculadora-imc" element={<CalculatorPage view="calculadora-imc"><BmiCalculatorView /></CalculatorPage>} />
          <Route path="simulador-cdb-lci" element={<CalculatorPage view="simulador-cdb-lci"><FixedIncomeView /></CalculatorPage>} />
          <Route path="calculadora-desconto" element={<CalculatorPage view="calculadora-desconto"><DiscountView /></CalculatorPage>} />
          <Route path="conversor-juros" element={<CalculatorPage view="conversor-juros"><InterestRateConverterView /></CalculatorPage>} />
          <Route path="minha-casa-minha-vida" element={<CalculatorPage view="minha-casa-minha-vida"><McmvSimulatorView /></CalculatorPage>} />
          <Route path="financiamento-imobiliario" element={<CalculatorPage view="financiamento-imobiliario"><HomeFinancingView /></CalculatorPage>} />
          <Route path="financiamento-veiculo" element={<CalculatorPage view="financiamento-veiculo"><CarFinancingView /></CalculatorPage>} />
          <Route path="correcao-ipca" element={<CalculatorPage view="correcao-ipca"><IpcaCorrectionView /></CalculatorPage>} />
          <Route path="orcamento-pessoal" element={<CalculatorPage view="orcamento-pessoal"><BudgetPlannerView /></CalculatorPage>} />
          <Route path="reserva-emergencia" element={<CalculatorPage view="reserva-emergencia"><EmergencyFundView /></CalculatorPage>} />
          <Route path="dia-da-semana" element={<CalculatorPage view="dia-da-semana"><WeekdayCountdownView /></CalculatorPage>} />
          <Route path="horas-trabalhadas" element={<CalculatorPage view="horas-trabalhadas"><WorkedHoursView /></CalculatorPage>} />
          <Route path="salario-por-hora" element={<CalculatorPage view="salario-por-hora"><HourlyRateView /></CalculatorPage>} />
          <Route path="vale-refeicao-diario" element={<CalculatorPage view="vale-refeicao-diario"><MealVoucherDailyView /></CalculatorPage>} />
          <Route path="lucro-motorista-app" element={<CalculatorPage view="lucro-motorista-app"><AppDriverProfitView /></CalculatorPage>} />
          <Route path="preco-de-venda" element={<CalculatorPage view="preco-de-venda"><SellingPriceView /></CalculatorPage>} />
          <Route path="custo-impressao-3d" element={<CalculatorPage view="custo-impressao-3d"><Print3DCostView /></CalculatorPage>} />
          <Route path="feriados-nacionais" element={<CalculatorPage view="feriados-nacionais"><NationalHolidaysView /></CalculatorPage>} />
          <Route path="pensao-alimenticia" element={<CalculatorPage view="pensao-alimenticia"><AlimonyView /></CalculatorPage>} />
          <Route path="vista-ou-parcelado" element={<CalculatorPage view="vista-ou-parcelado"><CashVsInstallmentsView /></CalculatorPage>} />
          <Route path="salario-exterior-home-office" element={<CalculatorPage view="salario-exterior-home-office"><RemoteForeignSalaryView /></CalculatorPage>} />
          <Route path="ganhos-youtube-tiktok" element={<CalculatorPage view="ganhos-youtube-tiktok"><CreatorIncomeView /></CalculatorPage>} />
          <Route path="conversor-moedas" element={<CalculatorPage view="conversor-moedas"><CurrencyConverterView /></CalculatorPage>} />
          <Route path="conversor-medidas" element={<CalculatorPage view="conversor-medidas"><UnitConverterView /></CalculatorPage>} />
          <Route path="conversor-texto" element={<CalculatorPage view="conversor-texto"><TextCaseConverterView /></CalculatorPage>} />
          <Route path="calculadora-normal" element={<CalculatorPage view="calculadora-normal"><StandardCalculatorView /></CalculatorPage>} />
          <Route path="como-ganhar-dinheiro-na-internet" element={<CalculatorPage view="como-ganhar-dinheiro-na-internet"><MakeMoneyOnlineView /></CalculatorPage>} />
          <Route path="como-ganhar-dinheiro-2027" element={<CalculatorPage view="como-ganhar-dinheiro-2027"><MakeMoney2027View /></CalculatorPage>} />
          <Route path="como-ganhar-renda-extra" element={<CalculatorPage view="como-ganhar-renda-extra"><ExtraIncomeView /></CalculatorPage>} />
          <Route path="calculadora-agua" element={<CalculatorPage view="calculadora-agua"><WaterIntakeView /></CalculatorPage>} />
          <Route path="calculadora-calorias" element={<CalculatorPage view="calculadora-calorias"><CalorieMacrosView /></CalculatorPage>} />
          <Route path="gerador-senhas" element={<CalculatorPage view="gerador-senhas"><PasswordGeneratorView /></CalculatorPage>} />
          <Route path="consumo-agua" element={<CalculatorPage view="consumo-agua"><WaterBillView /></CalculatorPage>} />
          <Route path="salario-minimo-2027" element={<CalculatorPage view="salario-minimo-2027"><Seasonal2027View mode="salario-minimo-2027" /></CalculatorPage>} />
          <Route path="tabela-inss-2027" element={<CalculatorPage view="tabela-inss-2027"><Seasonal2027View mode="tabela-inss-2027" /></CalculatorPage>} />
          <Route path="salario-liquido-2027" element={<CalculatorPage view="salario-liquido-2027"><Seasonal2027View mode="salario-liquido-2027" /></CalculatorPage>} />
          <Route path="guias" element={<React.Suspense fallback={<RouteFallback />}><GuidesIndexView /></React.Suspense>} />
          <Route path="salario-bruto-reverso" element={<CalculatorPage view="salario-bruto-reverso"><ReverseSalaryView /></CalculatorPage>} />
          <Route path="aposentadoria" element={<CalculatorPage view="aposentadoria"><RetirementView /></CalculatorPage>} />
          <Route path="simulador-aposentadoria" element={<CalculatorPage view="simulador-aposentadoria"><RetirementSimulatorView /></CalculatorPage>} />
          <Route path="salario-aposentado" element={<CalculatorPage view="salario-aposentado"><RetireeSalaryView /></CalculatorPage>} />
          <Route path="aposentadoria-privada" element={<CalculatorPage view="aposentadoria-privada"><PrivatePensionView /></CalculatorPage>} />
          <Route path="consignado-aposentado" element={<CalculatorPage view="consignado-aposentado"><RetireeConsignedView /></CalculatorPage>} />
          <Route path="pensao-por-morte" element={<CalculatorPage view="pensao-por-morte"><DeathPensionView /></CalculatorPage>} />
          <Route path="loas-bpc" element={<CalculatorPage view="loas-bpc"><LoasBpcView /></CalculatorPage>} />
          <Route path="aviso-previo" element={<CalculatorPage view="aviso-previo"><NoticePeriodView /></CalculatorPage>} />
          <Route path="salario-minimo" element={<CalculatorPage view="salario-minimo"><MinimumWageView /></CalculatorPage>} />
          <Route path="salario-liquido/2000" element={<CalculatorPage view="salario-liquido-2000"><NetSalaryBandView gross={2000} /></CalculatorPage>} />
          <Route path="salario-liquido/3000" element={<CalculatorPage view="salario-liquido-3000"><NetSalaryBandView gross={3000} /></CalculatorPage>} />
          <Route path="salario-liquido/5000" element={<CalculatorPage view="salario-liquido-5000"><NetSalaryBandView gross={5000} /></CalculatorPage>} />
          <Route path="salario-liquido/10000" element={<CalculatorPage view="salario-liquido-10000"><NetSalaryBandView gross={10000} /></CalculatorPage>} />
          <Route path="guia/salario-liquido-2026" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="salario-liquido-2026" /></React.Suspense>} />
          <Route path="guia/ferias-clt" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="ferias-clt" /></React.Suspense>} />
          <Route path="guia/decimo-terceiro-2026" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="decimo-terceiro-2026" /></React.Suspense>} />
          <Route path="guia/rescisao-clt" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="rescisao-clt" /></React.Suspense>} />
          <Route path="guia/horas-extras-dsr" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="horas-extras-dsr" /></React.Suspense>} />
          <Route path="guia/jovem-aprendiz" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="jovem-aprendiz" /></React.Suspense>} />
          <Route path="guia/seguro-desemprego" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="seguro-desemprego" /></React.Suspense>} />
          <Route path="guia/irpf-2026" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="irpf-2026" /></React.Suspense>} />
          <Route path="guia/fgts-saque-aniversario" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="fgts-saque-aniversario" /></React.Suspense>} />
          <Route path="guia/pis-pasep-2026" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="pis-pasep-2026" /></React.Suspense>} />
          <Route path="guia/consignado-clt" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="consignado-clt" /></React.Suspense>} />
          <Route path="guia/aviso-previo" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="aviso-previo" /></React.Suspense>} />
          <Route path="guia/plr" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="plr" /></React.Suspense>} />
          <Route path="guia/salario-familia" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="salario-familia" /></React.Suspense>} />
          <Route path="guia/custo-funcionario-clt" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="custo-funcionario-clt" /></React.Suspense>} />
          <Route path="guia/aposentadoria-2026" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="aposentadoria-2026" /></React.Suspense>} />
          <Route path="guia/tipos-aposentadoria" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="tipos-aposentadoria" /></React.Suspense>} />
          <Route path="guia/aposentadoria-invalidez" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="aposentadoria-invalidez" /></React.Suspense>} />
          <Route path="guia/aposentadoria-pcd" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="aposentadoria-pcd" /></React.Suspense>} />
          <Route path="guia/loas-bpc" element={<React.Suspense fallback={<RouteFallback />}><GuideArticleView slug="loas-bpc" /></React.Suspense>} />
          <Route path="politica-privacidade" element={<React.Suspense fallback={<RouteFallback />}><PrivacyView /></React.Suspense>} />
          <Route path="politica-de-cookies" element={<React.Suspense fallback={<RouteFallback />}><CookiesPolicyView /></React.Suspense>} />
          <Route path="termos" element={<React.Suspense fallback={<RouteFallback />}><TermsView /></React.Suspense>} />
          <Route path="sobre" element={<React.Suspense fallback={<RouteFallback />}><AboutView /></React.Suspense>} />
          <Route path="contato" element={<React.Suspense fallback={<RouteFallback />}><ContactView /></React.Suspense>} />
          {/*
            P0-1: rota "*" renderiza a página 404 real (NotFoundView, com noindex)
            em vez de redirecionar para "/". O redirect antigo escondia URLs
            quebradas dos buscadores e do usuário; agora o SPA devolve a página
            de erro e o vercel.json só reescreve rotas válidas para o index.html,
            de modo que paths inexistentes caiam no 404.html estático (HTTP 404).
          */}
          <Route path="*" element={<NotFoundView />} />
        </Route>
      </Routes>
        </SimulationShareProvider>
      </TaxRuntimeProvider>
    </ErrorBoundary>
  );
};

export default App;
