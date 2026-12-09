import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Utensils } from 'lucide-react';

const MealVoucherDailyView: React.FC = () => {
  const [balance, setBalance] = useState<number>(650);
  const [businessDaysLeft, setBusinessDaysLeft] = useState<number>(20);

  const sim = useMemo(() => {
    const dailyLimit = businessDaysLeft > 0 ? balance / businessDaysLeft : 0;
    const weeklyLimit = dailyLimit * 5;
    return { dailyLimit, weeklyLimit };
  }, [balance, businessDaysLeft]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `VR / VA por Dia Útil ${ACTIVE_YEAR}`,
      rows: [
        ['Saldo', formatCurrency(balance)],
        ['Dias úteis restantes', `${businessDaysLeft} dias`],
        ['Limite por dia', formatCurrency(sim.dailyLimit)],
        ['Limite por semana', formatCurrency(sim.weeklyLimit)],
      ],
    });
    return () => clearSimulation();
  }, [sim, balance, businessDaysLeft, registerSimulation, clearSimulation]);

  const pageTitle = `VR e VA por Dia Útil ${ACTIVE_YEAR} | Quanto Gastar por Dia`;
  const pageDesc = `Descubra quanto você pode gastar por dia útil no Vale-Refeição ou Vale-Alimentação sem zerar o saldo antes do próximo pagamento.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/vale-refeicao-diario" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/vale-refeicao-diario',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <Utensils size={14} /> Benefícios {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de VR / VA por Dia Útil ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Informe seu saldo atual no cartão de benefícios e quantos dias úteis faltam para a próxima recarga.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <InputGroup label="Saldo Atual do VR / VA (R$)" value={balance} onChange={(v) => setBalance(Math.max(0, Number(v)))} isCurrency />
        <div className="space-y-3">
          <InputGroup label="Dias Úteis Restantes" value={businessDaysLeft} onChange={(v) => setBusinessDaysLeft(Math.max(1, Number(v)))} />
          <PresetChips
            items={[5, 10, 15, 20, 22].map((d) => ({
              label: `${d} dias`,
              active: businessDaysLeft === d,
              onClick: () => setBusinessDaysLeft(d),
            }))}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ResultCard label="Limite Diário Recomendado" value={sim.dailyLimit} isMain />
        <ResultCard label="Limite Semanal (5 dias)" value={sim.weeklyLimit} />
      </div>

      <ShareResultActions
        summaryText={`VR/VA (${formatCurrency(balance)} para ${businessDaysLeft} dias úteis): Posso gastar ${formatCurrency(sim.dailyLimit)}/dia (${formatCurrency(sim.weeklyLimit)}/semana)`}
        shareUrl="https://calculadorasalariobr.vercel.app/vale-refeicao-diario"
      />
    </div>
  );
};

export default MealVoucherDailyView;
