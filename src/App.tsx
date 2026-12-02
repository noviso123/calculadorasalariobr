import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Layout from './components/Layout';
import SEOContent from './components/SEOContent';
import ErrorBoundary from './components/ErrorBoundary';
import AdUnit from './components/AdUnit';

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
import NationalHolidaysView from './components/views/NationalHolidaysView';
import AlimonyView from './components/views/AlimonyView';
import CashVsInstallmentsView from './components/views/CashVsInstallmentsView';
import PrivacyView from './components/views/PrivacyView';
import TermsView from './components/views/TermsView';
import AboutView from './components/views/AboutView';
import MaintenanceView from './components/views/MaintenanceView';
import { ViewType } from './types';

const CalculatorPage = ({
  view,
  children,
}: {
  view: ViewType;
  children: React.ReactNode;
}) => (
  <>
    <div className="flex-1 min-w-0">{children}</div>
    <AdUnit key={`in-content-${view}`} slotId="7977197949" format="horizontal" placement="in-content" />
    <SEOContent view={view} />
  </>
);

const App: React.FC = () => {
  const isMaintenance = false;

  if (isMaintenance) {
    return <MaintenanceView />;
  }

  return (
    <ErrorBoundary>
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
          <Route path="reajuste-salarial" element={<SalaryRaiseView />} />
          <Route path="adicional-noturno-insalubridade" element={<NightHazardView />} />
          <Route path="inss-autonomo-mei" element={<InssAutonomousView />} />
          <Route path="calendario-trabalhista" element={<Calendar2027View />} />
          <Route path="trocar-emprego" element={<JobOfferCompareView />} />
          <Route path="escala-6x1" element={<WorkSchedule6x1View />} />
          <Route path="juros-compostos" element={<CompoundInterestView />} />
          <Route path="financiamento-price-sac" element={<FinancingView />} />
          <Route path="rendimento-poupanca" element={<SavingsYieldView />} />
          <Route path="simulador-ipva" element={<IpvaView />} />
          <Route path="dias-entre-datas" element={<DaysBetweenDatesView />} />
          <Route path="salario-anual" element={<AnnualSalaryView />} />
          <Route path="porcentagem" element={<PercentageView />} />
          <Route path="juros-simples" element={<SimpleInterestView />} />
          <Route path="alcool-ou-gasolina" element={<FuelCompareView />} />
          <Route path="regra-de-tres" element={<RuleOfThreeView />} />
          <Route path="consumo-energia" element={<EnergyCostView />} />
          <Route path="cashback" element={<CashbackView />} />
          <Route path="calculadora-idade" element={<AgeCalculatorView />} />
          <Route path="melhores-cartoes-credito" element={<CreditCardsView />} />
          <Route path="ar-condicionado" element={<AirConditionerView />} />
          <Route path="calculadora-imc" element={<BmiCalculatorView />} />
          <Route path="simulador-cdb-lci" element={<FixedIncomeView />} />
          <Route path="calculadora-desconto" element={<DiscountView />} />
          <Route path="conversor-juros" element={<InterestRateConverterView />} />
          <Route path="minha-casa-minha-vida" element={<McmvSimulatorView />} />
          <Route path="financiamento-imobiliario" element={<HomeFinancingView />} />
          <Route path="financiamento-veiculo" element={<CarFinancingView />} />
          <Route path="correcao-ipca" element={<IpcaCorrectionView />} />
          <Route path="orcamento-pessoal" element={<BudgetPlannerView />} />
          <Route path="reserva-emergencia" element={<EmergencyFundView />} />
          <Route path="dia-da-semana" element={<WeekdayCountdownView />} />
          <Route path="horas-trabalhadas" element={<WorkedHoursView />} />
          <Route path="salario-por-hora" element={<HourlyRateView />} />
          <Route path="vale-refeicao-diario" element={<MealVoucherDailyView />} />
          <Route path="lucro-motorista-app" element={<AppDriverProfitView />} />
          <Route path="preco-de-venda" element={<SellingPriceView />} />
          <Route path="feriados-nacionais" element={<NationalHolidaysView />} />
          <Route path="pensao-alimenticia" element={<AlimonyView />} />
          <Route path="vista-ou-parcelado" element={<CashVsInstallmentsView />} />
          <Route path="politica-privacidade" element={<PrivacyView />} />
          <Route path="termos" element={<TermsView />} />
          <Route path="sobre" element={<AboutView />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
};

export default App;
