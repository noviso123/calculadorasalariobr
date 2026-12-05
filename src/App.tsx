import React, { useRef } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Download, Share2 } from 'lucide-react';

import Layout from './components/Layout';
import SEOContent from './components/SEOContent';
import ErrorBoundary from './components/ErrorBoundary';
import AdUnit from './components/AdUnit';
import { ADSENSE_SLOTS } from './config/adSlots';

import SalaryView from './components/views/SalaryView';
import VacationView from './components/views/VacationView';
import ThirteenthView from './components/views/ThirteenthView';
import TerminationView from './components/views/TerminationView';
import UnemploymentView from './components/views/UnemploymentView';
import OvertimeView from './components/views/OvertimeView';
import FgtsView from './components/views/FgtsView';
import PisPasepView from './components/views/PisPasepView';
import ConsignedView from './components/views/ConsignedView';
import ConsignedPortabilityView from './components/views/ConsignedPortabilityView';
import CompareView from './components/views/CompareView';
import IrpfView from './components/views/IrpfView';
import EmployerCostView from './components/views/EmployerCostView';
import TaxTablesView from './components/views/TaxTablesView';
import SalaryRaiseView from './components/views/SalaryRaiseView';
import NightHazardView from './components/views/NightHazardView';
import InssAutonomousView from './components/views/InssAutonomousView';
import Calendar2027View from './components/views/Calendar2027View';
import JobOfferCompareView from './components/views/JobOfferCompareView';
import WorkSchedule6x1View from './components/views/WorkSchedule6x1View';
import CompoundInterestView from './components/views/CompoundInterestView';
import FinancingView from './components/views/FinancingView';
import SavingsYieldView from './components/views/SavingsYieldView';
import IpvaView from './components/views/IpvaView';
import DaysBetweenDatesView from './components/views/DaysBetweenDatesView';
import AnnualSalaryView from './components/views/AnnualSalaryView';
import PercentageView from './components/views/PercentageView';
import SimpleInterestView from './components/views/SimpleInterestView';
import FuelCompareView from './components/views/FuelCompareView';
import RuleOfThreeView from './components/views/RuleOfThreeView';
import EnergyCostView from './components/views/EnergyCostView';
import CashbackView from './components/views/CashbackView';
import AgeCalculatorView from './components/views/AgeCalculatorView';
import CreditCardsView from './components/views/CreditCardsView';
import AirConditionerView from './components/views/AirConditionerView';
import BmiCalculatorView from './components/views/BmiCalculatorView';
import FixedIncomeView from './components/views/FixedIncomeView';
import DiscountView from './components/views/DiscountView';
import InterestRateConverterView from './components/views/InterestRateConverterView';
import McmvSimulatorView from './components/views/McmvSimulatorView';
import HomeFinancingView from './components/views/HomeFinancingView';
import CarFinancingView from './components/views/CarFinancingView';
import IpcaCorrectionView from './components/views/IpcaCorrectionView';
import BudgetPlannerView from './components/views/BudgetPlannerView';
import EmergencyFundView from './components/views/EmergencyFundView';
import WeekdayCountdownView from './components/views/WeekdayCountdownView';
import WorkedHoursView from './components/views/WorkedHoursView';
import HourlyRateView from './components/views/HourlyRateView';
import MealVoucherDailyView from './components/views/MealVoucherDailyView';
import AppDriverProfitView from './components/views/AppDriverProfitView';
import SellingPriceView from './components/views/SellingPriceView';
import Print3DCostView from './components/views/Print3DCostView';
import NationalHolidaysView from './components/views/NationalHolidaysView';
import AlimonyView from './components/views/AlimonyView';
import CashVsInstallmentsView from './components/views/CashVsInstallmentsView';
import RemoteForeignSalaryView from './components/views/RemoteForeignSalaryView';
import CreatorIncomeView from './components/views/CreatorIncomeView';
import CurrencyConverterView from './components/views/CurrencyConverterView';
import UnitConverterView from './components/views/UnitConverterView';
import TextCaseConverterView from './components/views/TextCaseConverterView';
import StandardCalculatorView from './components/views/StandardCalculatorView';
import MakeMoneyOnlineView from './components/views/MakeMoneyOnlineView';
import MakeMoney2027View from './components/views/MakeMoney2027View';
import ExtraIncomeView from './components/views/ExtraIncomeView';
import WaterIntakeView from './components/views/WaterIntakeView';
import CalorieMacrosView from './components/views/CalorieMacrosView';
import PasswordGeneratorView from './components/views/PasswordGeneratorView';
import WaterBillView from './components/views/WaterBillView';
import PrivacyView from './components/views/PrivacyView';
import Seasonal2027View from './components/views/Seasonal2027View';
import GuideArticleView from './components/views/GuideArticleView';
import GuidesIndexView from './components/views/GuidesIndexView';
import ReverseSalaryView from './components/views/ReverseSalaryView';
import RetirementView from './components/views/RetirementView';
import NoticePeriodView from './components/views/NoticePeriodView';
import MinimumWageView from './components/views/MinimumWageView';
import NetSalaryBandView from './components/views/NetSalaryBandView';
import CookiesPolicyView from './components/views/CookiesPolicyView';
import TermsView from './components/views/TermsView';
import AboutView from './components/views/AboutView';
import ContactView from './components/views/ContactView';
import NotFoundView from './components/views/NotFoundView';
import MaintenanceView from './components/views/MaintenanceView';
import { TaxRuntimeProvider, useTaxRuntime } from './context/TaxRuntimeContext';
import { SimulationShareProvider, useSimulationShare } from './context/SimulationShareContext';
import { usePdfDownload } from './hooks/usePdfDownload';
import { formatCurrency } from './utils/formatters';
import { ViewType } from './types';

const CalculatorPage = ({
  view,
  children,
}: {
  view: ViewType | string;
  children: React.ReactNode;
}) => {
  const calcRef = useRef<HTMLDivElement>(null);
  const runtime = useTaxRuntime();
  const { simulation } = useSimulationShare();
  const { downloadPdf, isDownloading, error: pdfError } = usePdfDownload(calcRef);

  const handleShareWhatsapp = () => {
    const h1 = calcRef.current?.querySelector('h1')?.textContent?.trim() || document.title || 'Simulador';
    const lines: string[] = [];
    if (simulation) {
      // A view ativa registrou a simulação no contexto: o compartilhamento
      // inclui os valores (bruto / INSS / IRRF / líquido) e as demais
      // linhas rotuladas, sem duplicar o que já entrou nas linhas canônicas.
      lines.push(`*${simulation.title}*`);
      if (simulation.gross !== undefined) lines.push(`• Bruto: ${formatCurrency(simulation.gross)}`);
      if (simulation.inss !== undefined) lines.push(`• INSS: ${formatCurrency(simulation.inss)}`);
      if (simulation.irrf !== undefined) lines.push(`• IRRF: ${formatCurrency(simulation.irrf)}`);
      if (simulation.net !== undefined) lines.push(`• Líquido: ${formatCurrency(simulation.net)}`);
      const coveredByCanonical = /bruto|inss|irrf|l[ií]quido/i;
      for (const [label, value] of simulation.rows) {
        if (lines.length >= 9) break;
        if (coveredByCanonical.test(label)) continue;
        lines.push(`• ${label}: ${value}`);
      }
      lines.push('', `Simule grátis: ${window.location.href}`);
    } else {
      lines.push(`Confira esta simulação (${h1}) na Calculadora Salário BR:`, window.location.href);
    }
    lines.push('', '_Estimativa informativa sem valor oficial. Confirme com RH, contador ou instituição responsável._');
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <div ref={calcRef} className="flex-1 min-w-0">
        {children}
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 print:hidden">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-bold text-slate-700 text-center sm:text-left">
            Salve ou envie esta simulação agora mesmo:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full sm:w-auto">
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

      <AdUnit key={`in-content-${view}`} slotId={ADSENSE_SLOTS.inContent} format="horizontal" placement="in-content" />
      <SEOContent view={view} />
    </>
  );
};

const App: React.FC = () => {
  const isMaintenance = false;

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
          <Route path="guias" element={<GuidesIndexView />} />
          <Route path="salario-bruto-reverso" element={<CalculatorPage view="salario-bruto-reverso"><ReverseSalaryView /></CalculatorPage>} />
          <Route path="aposentadoria" element={<CalculatorPage view="aposentadoria"><RetirementView /></CalculatorPage>} />
          <Route path="aviso-previo" element={<CalculatorPage view="aviso-previo"><NoticePeriodView /></CalculatorPage>} />
          <Route path="salario-minimo" element={<CalculatorPage view="salario-minimo"><MinimumWageView /></CalculatorPage>} />
          <Route path="salario-liquido/2000" element={<CalculatorPage view="salario-liquido-2000"><NetSalaryBandView gross={2000} /></CalculatorPage>} />
          <Route path="salario-liquido/3000" element={<CalculatorPage view="salario-liquido-3000"><NetSalaryBandView gross={3000} /></CalculatorPage>} />
          <Route path="salario-liquido/5000" element={<CalculatorPage view="salario-liquido-5000"><NetSalaryBandView gross={5000} /></CalculatorPage>} />
          <Route path="salario-liquido/10000" element={<CalculatorPage view="salario-liquido-10000"><NetSalaryBandView gross={10000} /></CalculatorPage>} />
          <Route path="guia/salario-liquido-2026" element={<GuideArticleView slug="salario-liquido-2026" />} />
          <Route path="guia/ferias-clt" element={<GuideArticleView slug="ferias-clt" />} />
          <Route path="guia/decimo-terceiro-2026" element={<GuideArticleView slug="decimo-terceiro-2026" />} />
          <Route path="guia/rescisao-clt" element={<GuideArticleView slug="rescisao-clt" />} />
          <Route path="guia/horas-extras-dsr" element={<GuideArticleView slug="horas-extras-dsr" />} />
          <Route path="politica-privacidade" element={<PrivacyView />} />
          <Route path="politica-de-cookies" element={<CookiesPolicyView />} />
          <Route path="termos" element={<TermsView />} />
          <Route path="sobre" element={<AboutView />} />
          <Route path="contato" element={<ContactView />} />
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
