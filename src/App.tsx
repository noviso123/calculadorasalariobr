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
  view: ViewType | string;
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
          <Route path="feriados-nacionais" element={<CalculatorPage view="feriados-nacionais"><NationalHolidaysView /></CalculatorPage>} />
          <Route path="pensao-alimenticia" element={<CalculatorPage view="pensao-alimenticia"><AlimonyView /></CalculatorPage>} />
          <Route path="vista-ou-parcelado" element={<CalculatorPage view="vista-ou-parcelado"><CashVsInstallmentsView /></CalculatorPage>} />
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
