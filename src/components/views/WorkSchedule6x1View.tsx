import React, { useState, useMemo, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { calculateEmployerCostDetailed } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildWorkSchedule6x1SummaryText } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CalendarClock } from 'lucide-react';

type TargetScale = '5x2_40h' | '5x2_44h_comp' | '4x3_36h' | '12x36' | '5x2_30h';

const SCALE_CONFIG: Record<
  TargetScale,
  { label: string; weeklyHours: number; workDays: number; dailyHours: number; note: string }
> = {
  '5x2_40h': {
    label: '5x2 — 40h semanais (8h/dia)',
    weeklyHours: 40,
    workDays: 5,
    dailyHours: 8,
    note: 'Reduz 4h/semana por colaborador (8h/dia + intervalo). Exige escala ou reforço se a empresa abre 6 ou 7 dias.',
  },
  '5x2_44h_comp': {
    label: '5x2 — 44h compensadas (8h48/dia)',
    weeklyHours: 44,
    workDays: 5,
    dailyHours: 8.8,
    note: 'Mantém 44h semanais em 5 dias úteis (8h48/dia + almoço), eliminando o sábado sem reduzir carga horária.',
  },
  '4x3_36h': {
    label: '4x3 — 36h semanais (9h/dia)',
    weeklyHours: 36,
    workDays: 4,
    dailyHours: 9,
    note: 'Reduz 8h/semana por colaborador (4 dias de 9h + almoço), com 3 folgas semanais.',
  },
  '12x36': {
    label: '12x36 — Plantão (12h trabalho / 36h folga)',
    weeklyHours: 42,
    workDays: 3.5,
    dailyHours: 12,
    note: 'Escala de plantão (saúde, portaria, logística): 12h seguidas com 36h de descanso (média de 42h/semana).',
  },
  '5x2_30h': {
    label: '5x2 — 30h semanais (6h/dia)',
    weeklyHours: 30,
    workDays: 5,
    dailyHours: 6,
    note: 'Jornada reduzida de 6h/dia (comum em teleatendimento, estágios e turnos parciais).',
  },
};

function formatTimeFromMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = Math.round(totalMinutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const WorkSchedule6x1View: React.FC = () => {
  const [employees, setEmployees] = useState<number>(10);
  const [avgSalary, setAvgSalary] = useState<number>(() => getSavedSalary() || 2500);
  const [regime, setRegime] = useState<'simples_i_iii_v' | 'lucro_presumido_real'>('simples_i_iii_v');
  const [targetScale, setTargetScale] = useState<TargetScale>('5x2_40h');
  const [lunchMinutes, setLunchMinutes] = useState<number>(60);
  const [companyOpenDays, setCompanyOpenDays] = useState<6 | 7>(6);
  const [startHour, setStartHour] = useState<number>(8);

  const sim = useMemo(() => {
    const scale = SCALE_CONFIG[targetScale];
    const currentWeeklyPerEmp = 44;
    const totalWeeklyDemand = employees * currentWeeklyPerEmp;
    const newWeeklyCapacity = employees * scale.weeklyHours;
    const weeklyGapHours = Math.max(0, totalWeeklyDemand - newWeeklyCapacity);

    // Custo patronal unitário na base oficial vigente (2026 até a virada)
    const unitCost = calculateEmployerCostDetailed({
      grossSalary: avgSalary,
      regime,
      ratPercent: 2,
      transportVoucherCompanyCost: 0,
      mealVoucherMonthly: 0,
      healthPlanMonthly: 0,
      otherBenefitsMonthly: 0,
    });

    const currentTeamMonthlyCost = unitCost.totalMonthlyCost * employees;
    const extraEmployeesNeeded = scale.weeklyHours > 0 ? Math.ceil(weeklyGapHours / scale.weeklyHours) : 0;
    const extraHiringMonthlyCost = extraEmployeesNeeded * unitCost.totalMonthlyCost;

    // Cenário B: cobrir gap com horas extras 50% (4.33 semanas/mês)
    const hourlyRate = avgSalary / 220;
    const overtimeHourlyWithCharges = hourlyRate * 1.5 * (regime === 'simples_i_iii_v' ? 1.28 : 1.58);
    const monthlyOvertimeCost = weeklyGapHours * 4.33 * overtimeHourlyWithCharges;

    // Sugestão de jornada diária (início configurável)
    const startMin = startHour * 60;
    const workMin = Math.round(scale.dailyHours * 60);
    const endMin = startMin + workMin + lunchMinutes;
    const shiftWindow = `${formatTimeFromMinutes(startMin)}–${formatTimeFromMinutes(endMin)}`;
    const suggestedShift = `${formatTimeFromMinutes(startMin)} às ${formatTimeFromMinutes(endMin)} (com ${lunchMinutes} min de almoço)`;

    // Calendário semanal por turmas (Seg=0 .. Dom=6)
    const weeklyRows: { group: string; days: string[] }[] =
      targetScale === '4x3_36h'
        ? [
            {
              group: 'Turma A',
              days: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 4 ? shiftWindow : 'Folga')),
            },
            {
              group: 'Turma B',
              days: [0, 1, 2, 3, 4, 5, 6].map((d) =>
                d >= 2 && d <= (companyOpenDays === 7 ? 6 : 5) ? shiftWindow : 'Folga'
              ),
            },
          ]
        : [
            {
              group: 'Turma A',
              days: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? shiftWindow : 'Folga')),
            },
            {
              group: 'Turma B',
              days: [0, 1, 2, 3, 4, 5, 6].map((d) =>
                d >= 1 && d <= (companyOpenDays === 7 ? 6 : 5) && (companyOpenDays === 7 ? d !== 3 : true)
                  ? shiftWindow
                  : 'Folga'
              ),
            },
          ];

    return {
      scale,
      totalWeeklyDemand,
      newWeeklyCapacity,
      weeklyGapHours,
      currentTeamMonthlyCost,
      extraEmployeesNeeded,
      extraHiringMonthlyCost,
      monthlyOvertimeCost,
      suggestedShift,
      weeklyRows,
      unitMonthlyCost: unitCost.totalMonthlyCost,
      openDaysNote:
        companyOpenDays === 7
          ? 'Operação 7 dias/semana exige revezamento em grupos (folgas alternadas) para cobrir sábado e domingo.'
          : 'Operação 6 dias/semana exige escala alternada (ex.: Grupo A folga sábado, Grupo B folga segunda).',
    };
  }, [employees, avgSalary, regime, targetScale, lunchMinutes, companyOpenDays, startHour]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Simulador Escala 6x1 ${ACTIVE_YEAR}`,
      gross: avgSalary,
      // H2: o canônico é o salário MÉDIO da equipe, não um bruto
      // mensal individual — o rótulo diz isso. A row "Salário Médio
      // Bruto" tem o mesmo valor e é descartada pela dedup.
      grossLabel: 'Salário Médio',
      rows: [
        ['Funcionários na Escala', `${employees} colaboradores`],
        ['Salário Médio Bruto', formatCurrency(avgSalary)],
        ['Nova Escala Simulada', sim.scale.label],
        ['Déficit Semanal de Horas', `${sim.weeklyGapHours}h/semana`],
        ['Reforço Necessário', `${sim.extraEmployeesNeeded} vaga(s)`],
        ['Custo Atual da Equipe / Mês', formatCurrency(sim.currentTeamMonthlyCost)],
      ],
      downloadPdf: () =>
        import('../../utils/pdfGenerator').then((mod) =>
          mod.generateWorkSchedule6x1Pdf({
            employees,
            avgSalary,
            scaleLabel: sim.scale.label,
            suggestedShift: sim.suggestedShift,
            lunchMinutes,
            companyOpenDays,
            totalWeeklyDemand: sim.totalWeeklyDemand,
            newWeeklyCapacity: sim.newWeeklyCapacity,
            weeklyGapHours: sim.weeklyGapHours,
            extraEmployeesNeeded: sim.extraEmployeesNeeded,
            currentTeamMonthlyCost: sim.currentTeamMonthlyCost,
            extraHiringMonthlyCost: sim.extraHiringMonthlyCost,
            monthlyOvertimeCost: sim.monthlyOvertimeCost,
            unitMonthlyCost: sim.unitMonthlyCost,
            weeklyRows: sim.weeklyRows,
          })
        ),
    });
    return () => clearSimulation();
  }, [sim, employees, avgSalary, lunchMinutes, companyOpenDays, registerSimulation, clearSimulation]);

  const pageTitle = `Simulador Escala 6x1 vs 5x2 e 4x3 ${ACTIVE_YEAR} | Custos CLT`;
  const pageDesc = `Simule a troca da escala 6x1 para 5x2 ou 4x3: calcule contratações, horas extras, intervalo e custo mensal com encargos em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/escala-6x1" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/escala-6x1',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <CalendarClock size={14} /> Simulador Empresarial {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador Substituição da Escala 6x1 ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Simule a transição da escala 6x1 (44h) para 5x2 ou 4x3: distribua o horário de trabalho, ajuste o intervalo de almoço e compare o custo entre contratar reforço ou pagar horas extras.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Quantidade de Funcionários na Escala"
            value={employees}
            onChange={(v) => setEmployees(Math.max(1, Math.round(Number(v))))}
          />
          <PresetChips
            items={[1, 5, 10, 25, 50].map((val) => ({
              label: `${val} func.`,
              active: employees === val,
              onClick: () => setEmployees(val),
            }))}
          />

          <InputGroup
            label="Salário Médio Bruto (R$)"
            value={avgSalary}
            onChange={(v) => {
              const next = Math.max(0, Number(v));
              setAvgSalary(next);
              saveSalaryLocally(next);
            }}
            isCurrency
          />
          <PresetChips
            items={[MINIMUM_WAGE, 2500, 3500, 5000].map((val) => ({
              label: formatCurrency(val),
              active: avgSalary === val,
              onClick: () => setAvgSalary(val),
            }))}
          />

          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Nova Escala Pretendida
            </span>
            <div className="grid grid-cols-1 gap-2">
              {(Object.keys(SCALE_CONFIG) as TargetScale[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTargetScale(key)}
                  className={`py-2.5 px-3.5 rounded-xl text-xs font-bold border text-left transition-all ${
                    targetScale === key
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {SCALE_CONFIG[key].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Horário de Entrada Padrão
            </span>
            <div className="grid grid-cols-4 gap-2">
              {[7, 8, 9, 10].map((hr) => (
                <button
                  key={hr}
                  type="button"
                  onClick={() => setStartHour(hr)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                    startHour === hr
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {String(hr).padStart(2, '0')}:00
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Intervalo de Almoço (Intrajornada)
            </span>
            <div className="grid grid-cols-4 gap-2">
              {[30, 60, 90, 120].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => setLunchMinutes(min)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                    lunchMinutes === min
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {min >= 60 ? `${min / 60}h${min % 60 ? '30' : ''}` : `${min}m`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="block text-[11px] font-black uppercase text-slate-500">Abertura da Empresa</span>
              <div className="grid grid-cols-2 gap-1.5">
                {([6, 7] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCompanyOpenDays(d)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      companyOpenDays === d ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {d} dias
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-black uppercase text-slate-500">Regime Tributário</span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'simples_i_iii_v', label: 'Simples' },
                  { id: 'lucro_presumido_real', label: 'Pres./Real' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRegime(r.id as 'simples_i_iii_v' | 'lucro_presumido_real')}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      regime === r.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label="Custo Atual da Equipe / Mês" value={sim.currentTeamMonthlyCost} />
            <ResultCard label="Custo Extra (Contratação)" value={sim.extraHiringMonthlyCost} isMain />
            <ResultCard label="Custo Extra (Horas Extras 50%)" value={sim.monthlyOvertimeCost} isDanger />
            <ResultCard label="Novo Custo Total (Com Reforço)" value={sim.currentTeamMonthlyCost + sim.extraHiringMonthlyCost} />
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-xs text-indigo-950 space-y-1">
            <p className="font-black uppercase tracking-wider text-indigo-700">
              Jornada Diária Sugerida: {sim.suggestedShift}
            </p>
            <p>{sim.scale.note}</p>
            <p className="font-semibold">{sim.openDaysNote}</p>
            <p className="text-[11px] text-indigo-900/80 pt-1 border-t border-indigo-200/70">
              <strong>Ressalva jurídica:</strong> esta é uma simulação gerencial de custos. A validade de qualquer escala, compensação de jornada ou eventual ajuste salarial depende da CLT, de convenção ou acordo coletivo da categoria (CF/88, Art. 7º, VI e XIII) e da legislação vigente.
            </p>
          </div>

          <ShareResultActions
            summaryText={buildWorkSchedule6x1SummaryText(
              sim.scale.label,
              employees,
              avgSalary,
              sim.weeklyGapHours,
              sim.extraEmployeesNeeded,
              sim.extraHiringMonthlyCost,
              sim.monthlyOvertimeCost,
            )}
            shareUrl="https://calculadorasalariobr.vercel.app/escala-6x1"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Detalhamento Operacional e Financeiro</h2>
            <Row label={`Demanda Semanal Atual (${employees} x 44h)`} value={sim.totalWeeklyDemand} informational />
            <Row label="Capacidade na Nova Escala" value={sim.newWeeklyCapacity} informational />
            <Row label="Horas Faltantes na Semana" value={sim.weeklyGapHours} informational />
            <Row label={`Contratações Extras Necessárias (${sim.extraEmployeesNeeded} vagas)`} value={sim.extraHiringMonthlyCost} isNegative />
            <Row label="Alternativa: Cobrir com Hora Extra 50%" value={sim.monthlyOvertimeCost} isNegative />
            <Row label="Custo Unitário por Funcionário (com encargos)" value={sim.unitMonthlyCost} />
            <Row label="Custo Total Mensal com Reforço" value={sim.currentTeamMonthlyCost + sim.extraHiringMonthlyCost} highlight />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h2 className="text-base font-black text-slate-800">Calendário Semanal Sugerido por Turmas</h2>
            <div className="responsive-table-wrap">
              <table className="w-full text-xs text-center">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-black">
                    <th className="px-2 py-2.5 text-left">Turma</th>
                    {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d) => (
                      <th key={d} className="px-2 py-2.5">{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sim.weeklyRows.map((row) => (
                    <tr key={row.group}>
                      <td className="px-2 py-2.5 text-left font-black text-slate-800 whitespace-nowrap">{row.group}</td>
                      {row.days.map((cell, idx) => (
                        <td key={idx} className="px-1.5 py-2.5 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-1 rounded-lg font-bold text-[10px] tabular-nums ${
                              cell === 'Folga'
                                ? 'bg-slate-100 text-slate-600'
                                : 'bg-indigo-50 text-indigo-700'
                            }`}
                          >
                            {cell}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default WorkSchedule6x1View;
