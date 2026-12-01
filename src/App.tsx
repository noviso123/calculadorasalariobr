import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Layout from './components/Layout';
import SEOContent from './components/SEOContent';
import ErrorBoundary from './components/ErrorBoundary';

import SalaryView from './components/views/SalaryView';
import VacationView from './components/views/VacationView';
import ThirteenthView from './components/views/ThirteenthView';
import TerminationView from './components/views/TerminationView';
import UnemploymentView from './components/views/UnemploymentView';
import ConsignedView from './components/views/ConsignedView';
import CompareView from './components/views/CompareView';
import IrpfView from './components/views/IrpfView';
import PrivacyView from './components/views/PrivacyView';
import TermsView from './components/views/TermsView';
import AboutView from './components/views/AboutView';
import MaintenanceView from './components/views/MaintenanceView';

const App: React.FC = () => {
  const isMaintenance = false;

  if (isMaintenance) {
    return <MaintenanceView />;
  }

  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <>
                <div className="flex-1"><SalaryView /></div>
                <SEOContent view="salary" />
              </>
            }
          />
          <Route
            path="ferias"
            element={
              <>
                <div className="flex-1"><VacationView /></div>
                <SEOContent view="vacation" />
              </>
            }
          />
          <Route
            path="decimo-terceiro"
            element={
              <>
                <div className="flex-1"><ThirteenthView /></div>
                <SEOContent view="thirteenth" />
              </>
            }
          />
          <Route
            path="rescisao"
            element={
              <>
                <div className="flex-1"><TerminationView /></div>
                <SEOContent view="termination" />
              </>
            }
          />
          <Route
            path="seguro-desemprego"
            element={
              <>
                <div className="flex-1"><UnemploymentView /></div>
                <SEOContent view="unemployment" />
              </>
            }
          />
          <Route
            path="consignado"
            element={
              <>
                <div className="flex-1"><ConsignedView /></div>
                <SEOContent view="consigned" />
              </>
            }
          />
          <Route
            path="comparar"
            element={
              <>
                <div className="flex-1"><CompareView /></div>
                <SEOContent view="compare" />
              </>
            }
          />
          <Route
            path="irpf-simulador"
            element={
              <>
                <div className="flex-1"><IrpfView /></div>
                <SEOContent view="irpf" />
              </>
            }
          />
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
