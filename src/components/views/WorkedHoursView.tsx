import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { ShareResultActions } from '../Shared';
import { buildWorkedHoursSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Clock, Plus, Trash2, AlertTriangle, CheckCircle2, Coins, CalendarClock, TrendingUp } from 'lucide-react';

interface BankEntry {
  id: string;
  label: string;
  dayType: 'normal' | 'holiday' | 'compensation';
  workedMinutes: number;
  goalMinutes: number;
  balanceMinutes: number;
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function addMinutesToHHMM(hhmm: string, delta: number): string {
  const total = (parseMinutes(hhmm) + delta + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function segmentDuration(start: string, end: string): number {
  const s = parseMinutes(start);
  const e = parseMinutes(end);
  if (e >= s) return e - s;
  return 1440 - s + e;
}

function formatDuration(mins: number, showPlus = false): string {
  const sign = mins < 0 ? '-' : showPlus && mins > 0 ? '+' : '';
  const abs = Math.abs(Math.round(mins));
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}h${String(abs % 60).padStart(2, '0')}m`;
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const PRESETS = [
  { name: 'Comercial 5x2 (8h48)', e1: '08:00', s1: '12:00', e2: '13:00', s2: '17:48', goal: 8.8 },
  { name: 'Padrão 8h', e1: '08:00', s1: '12:00', e2: '13:00', s2: '17:00', goal: 8 },
  { name: 'Escala 6x1 (7h20)', e1: '08:00', s1: '12:00', e2: '13:00', s2: '16:20', goal: 7.33 },
  { name: 'Turno Noturno', e1: '22:00', s1: '02:00', e2: '03:00', s2: '06:00', goal: 7 },
];

const WorkedHoursView: React.FC = () => {
  const [entry1, setEntry1] = useState('08:00');
  const [exit1, setExit1] = useState('12:00');
  const [entry2, setEntry2] = useState('13:00');
  const [exit2, setExit2] = useState('17:48');
  const [dailyGoalHours, setDailyGoalHours] = useState(8);
  const [applyCltTolerance, setApplyCltTolerance] = useState(true);
  const [noLunchBreak, setNoLunchBreak] = useState(false);
  const [nightReduction, setNightReduction] = useState(false);
  const [dayType, setDayType] = useState<'normal' | 'holiday' | 'compensation'>('normal');

  // Saldo anterior & extrato multi-dias
  const [prevHours, setPrevHours] = useState(0);
  const [prevMins, setPrevMins] = useState(0);
  const [prevSign, setPrevSign] = useState<1 | -1>(1);
  const [entryLabel, setEntryLabel] = useState('Dia 01');
  const [entries, setEntries] = useState<BankEntry[]>([]);

  // Conversão financeira
  const [baseSalary, setBaseSalary] = useState(3000);
  const [monthlyHours, setMonthlyHours] = useState(220);
  const [overtimePercent, setOvertimePercent] = useState(50);

  // Simulação Avançada de Período / Anual
  const [periodMonths, setPeriodMonths] = useState(12);
  const [extraMinsPerDay, setExtraMinsPerDay] = useState(30);
  const [workDaysPerWeek, setWorkDaysPerWeek] = useState(5);
  const [holidaysWorkedPeriod, setHolidaysWorkedPeriod] = useState(2);
  const [compensationDaysPeriod, setCompensationDaysPeriod] = useState(3);

  const sim = useMemo(() => {
    const morning = noLunchBreak ? segmentDuration(entry1, exit2) : segmentDuration(entry1, exit1);
    const afternoon = noLunchBreak ? 0 : segmentDuration(entry2, exit2);
    const lunchMinutes = noLunchBreak ? 0 : segmentDuration(exit1, entry2);
    const rawTotalMinutes = morning + afternoon;
    const totalMinutes = nightReduction ? Math.round(rawTotalMinutes * (60 / 52.5)) : rawTotalMinutes;
    const goalMinutes = Math.round(dailyGoalHours * 60);
    const rawDiff = totalMinutes - goalMinutes;

    let effectiveDiff = rawDiff;
    let toleranceApplied = false;
    if (applyCltTolerance && dayType === 'normal' && Math.abs(rawDiff) > 0 && Math.abs(rawDiff) <= 10) {
      effectiveDiff = 0;
      toleranceApplied = true;
    }

    let bankCreditMinutes = effectiveDiff;
    if (dayType === 'holiday' && effectiveDiff > 0) {
      bankCreditMinutes = effectiveDiff * 2;
    } else if (dayType === 'compensation') {
      bankCreditMinutes = -goalMinutes;
    }

    const shortLunchWarning = !noLunchBreak && totalMinutes > 360 && lunchMinutes < 60;

    return {
      morning,
      afternoon,
      lunchMinutes,
      totalMinutes,
      goalMinutes,
      rawDiff,
      bankCreditMinutes,
      toleranceApplied,
      shortLunchWarning,
      totalFormatted: formatDuration(totalMinutes),
      lunchFormatted: formatDuration(lunchMinutes),
      balanceFormatted: formatDuration(bankCreditMinutes, true),
      isPositive: bankCreditMinutes >= 0,
    };
  }, [entry1, exit1, entry2, exit2, dailyGoalHours, applyCltTolerance, dayType, noLunchBreak, nightReduction]);

  const bankSummary = useMemo(() => {
    const previousMinutes = prevSign * (Math.abs(prevHours) * 60 + Math.abs(prevMins));
    const entriesMinutes = entries.reduce((acc, item) => acc + item.balanceMinutes, 0);
    const accumulatedMinutes = previousMinutes + entriesMinutes;

    const hourlyRate = monthlyHours > 0 ? baseSalary / monthlyHours : 0;
    const overtimeHourlyRate = hourlyRate * (1 + overtimePercent / 100);
    const estimatedValue = (accumulatedMinutes / 60) * (accumulatedMinutes >= 0 ? overtimeHourlyRate : hourlyRate);

    return {
      previousMinutes,
      entriesMinutes,
      accumulatedMinutes,
      accumulatedFormatted: formatDuration(accumulatedMinutes, true),
      isPositive: accumulatedMinutes >= 0,
      hourlyRate,
      overtimeHourlyRate,
      estimatedValue,
    };
  }, [prevHours, prevMins, prevSign, entries, baseSalary, monthlyHours, overtimePercent]);

  const periodSim = useMemo(() => {
    const weeks = periodMonths * 4.333;
    const totalWorkDays = Math.round(weeks * workDaysPerWeek);
    const regularExtraMins = totalWorkDays * extraMinsPerDay;
    const goalMins = Math.round(dailyGoalHours * 60);
    const holidayCreditMins = holidaysWorkedPeriod * goalMins * 2;
    const compensationDebitMins = compensationDaysPeriod * goalMins;
    const netPeriodMins = regularExtraMins + holidayCreditMins - compensationDebitMins;
    const equivalentDaysOff = goalMins > 0 ? netPeriodMins / goalMins : 0;
    const estimatedPayout = (netPeriodMins / 60) * (netPeriodMins >= 0 ? bankSummary.overtimeHourlyRate : bankSummary.hourlyRate);

    return {
      totalWorkDays,
      netPeriodMins,
      netPeriodFormatted: formatDuration(netPeriodMins, true),
      equivalentDaysOff,
      estimatedPayout,
      isPositive: netPeriodMins >= 0,
    };
  }, [periodMonths, workDaysPerWeek, extraMinsPerDay, dailyGoalHours, holidaysWorkedPeriod, compensationDaysPeriod, bankSummary.overtimeHourlyRate, bankSummary.hourlyRate]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Horas Trabalhadas e Banco de Horas ${ACTIVE_YEAR}`,
      rows: [
        ['Trabalhado (dia)', sim.totalFormatted],
        ['Saldo do dia', sim.balanceFormatted],
        ['Saldo acumulado', bankSummary.accumulatedFormatted],
        ['Valor estimado do saldo', formatBRL(bankSummary.estimatedValue)],
        ['Saldo do período', periodSim.netPeriodFormatted],
        // Resumo do período e o extrato dia a dia da tela: antes só os
        // saldos agregados iam para o PDF.
        ['Dias de folga equivalentes (período)', `${periodSim.equivalentDaysOff.toFixed(1)} dias`],
        ['Valor estimado do saldo do período', formatBRL(periodSim.estimatedPayout)],
        ...entries.map(
          (item) =>
            [
              `Dia — ${item.label}`,
              `${item.dayType === 'normal' ? 'Útil (1:1)' : item.dayType === 'holiday' ? 'Feriado (2:1)' : 'Folga'} · ${formatDuration(item.workedMinutes)} trabalhado · saldo ${formatDuration(item.balanceMinutes, true)}`,
            ] as [string, string],
        ),
      ],
    });
    return () => clearSimulation();
  }, [sim, bankSummary, periodSim, entries, registerSimulation, clearSimulation]);

  const handleAddEntry = () => {
    const label = entryLabel.trim() || `Dia ${String(entries.length + 1).padStart(2, '0')}`;
    setEntries((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label,
        dayType,
        workedMinutes: dayType === 'compensation' ? 0 : sim.totalMinutes,
        goalMinutes: sim.goalMinutes,
        balanceMinutes: sim.bankCreditMinutes,
      },
    ]);
    setEntryLabel(`Dia ${String(entries.length + 2).padStart(2, '0')}`);
  };

  const handleRemoveEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const pageTitle = `Calculadora de Horas Trabalhadas e Banco de Horas ${ACTIVE_YEAR}`;
  const pageDesc = `Calcule horas trabalhadas, intervalo de almoço, turno noturno, tolerância de 10 min da CLT, saldo acumulado do banco de horas e valor em R$ em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/horas-trabalhadas" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/horas-trabalhadas',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Clock size={14} /> Ponto &amp; Banco de Horas CLT {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Horas Trabalhadas &amp; Banco de Horas
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Simule sua jornada diária (inclusive turno noturno), aplique a tolerância de 10 minutos da CLT, monte o extrato acumulado de vários dias e descubra quanto seu saldo vale em reais.
        </p>
      </header>

      {/* Presets rápidos */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => {
              setEntry1(p.e1);
              setExit1(p.s1);
              setEntry2(p.e2);
              setExit2(p.s2);
              setDailyGoalHours(p.goal);
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-bold transition-colors"
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Inputs do Ponto Diário */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Entrada', val: entry1, set: setEntry1 },
            { label: 'Saída Almoço', val: exit1, set: setExit1 },
            { label: 'Volta Almoço', val: entry2, set: setEntry2 },
            { label: 'Saída Final', val: exit2, set: setExit2 },
          ].map((f) => (
            <label key={f.label} className="space-y-1 min-w-0">
              <span className="block text-[11px] font-black uppercase text-slate-500">{f.label}</span>
              <input
                type="time"
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
          ))}
          <label className="space-y-1 col-span-2 sm:col-span-1 min-w-0">
            <span className="block text-[11px] font-black uppercase text-slate-500">Meta (h/dia)</span>
            <input
              type="number"
              min="1"
              max="14"
              step="0.1"
              value={dailyGoalHours}
              onChange={(e) => setDailyGoalHours(Math.max(1, Number(e.target.value)))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
        </div>

        <div className="space-y-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black uppercase text-slate-500 mr-1">Tipo de Dia:</span>
            {[
              { id: 'normal', label: 'Dia Útil (1:1)' },
              { id: 'holiday', label: 'Domingo/Feriado (2:1)' },
              { id: 'compensation', label: 'Folga / Abono' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDayType(t.id as 'normal' | 'holiday' | 'compensation')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  dayType === t.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Convenção desta calculadora: em domingo/feriado, apenas as horas além da meta diária entram dobradas
            no banco (2:1 sobre o excedente); as horas até a meta contam 1:1. O pagamento do feriado trabalhado
            em dinheiro (100% sobre o dia) segue a CLT e o acordo coletivo — confira o seu acordo.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="inline-flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={applyCltTolerance}
                onChange={(e) => setApplyCltTolerance(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 shrink-0"
              />
              <span className="text-xs font-bold text-slate-700">
                Tolerância CLT 10 min/dia
              </span>
            </label>
            <label className="inline-flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={noLunchBreak}
                onChange={(e) => setNoLunchBreak(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 shrink-0"
              />
              <span className="text-xs font-bold text-slate-700">
                Sem intervalo (jornada contínua)
              </span>
            </label>
            <label className="inline-flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={nightReduction}
                onChange={(e) => setNightReduction(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 shrink-0"
              />
              <span className="text-xs font-bold text-slate-700">
                Hora noturna reduzida (52m30s)
              </span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-black uppercase text-slate-500">Ajuste rápido na Saída Final:</span>
          {[-15, 15, 30, 60].map((delta) => (
            <button
              key={delta}
              type="button"
              onClick={() => setExit2((prev) => addMinutesToHHMM(prev, delta))}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-bold transition-colors"
            >
              {delta > 0 ? `+${delta} min` : `${delta} min`}
            </button>
          ))}
        </div>

        {/* Alertas inteligentes */}
        {sim.shortLunchWarning && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
            <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600" />
            <span>
              <strong>Atenção ao intervalo (CLT Art. 71):</strong> Para jornadas acima de 6h, o intervalo mínimo legal é de <strong>1h00</strong> (seu intervalo atual é de {sim.lunchFormatted}).
            </span>
          </div>
        )}
        {sim.toleranceApplied && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600" />
            <span>
              <strong>Tolerância CLT aplicada:</strong> A diferença do dia ({formatDuration(sim.rawDiff, true)}) está dentro do limite de 10 minutos e foi zerada no banco de horas.
            </span>
          </div>
        )}
      </div>

      {/* 4 Cards de Resultado */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-live="polite">
        <div className="p-5 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-100">Total Trabalhado no Dia</span>
          <p className="text-3xl font-black tabular-nums mt-1.5">{sim.totalFormatted}</p>
          <p className="text-xs text-blue-100 mt-1">Intervalo: {sim.lunchFormatted}</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Saldo do Dia</span>
          <p className={`text-3xl font-black tabular-nums mt-1.5 ${sim.isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
            {sim.balanceFormatted}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Meta: {formatDuration(sim.goalMinutes)}
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Saldo Acumulado do Banco</span>
          <p className={`text-3xl font-black tabular-nums mt-1.5 ${bankSummary.isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
            {bankSummary.accumulatedFormatted}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {entries.length} lançamento(s) + saldo anterior
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 text-white shadow-lg">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
            <Coins size={12} className="text-emerald-400" /> Valor Estimado (Quitação)
          </span>
          <p className={`text-3xl font-black tabular-nums mt-1.5 ${bankSummary.estimatedValue >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {formatBRL(bankSummary.estimatedValue)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Hora extra ({overtimePercent}%): {formatBRL(bankSummary.overtimeHourlyRate)}
          </p>
        </div>
      </div>

      {/* Extrato Multi-Dias & Saldo Anterior */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <CalendarClock size={20} className="text-blue-600" /> Extrato do Banco de Horas (Multi-dias)
            </h2>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={entryLabel}
                aria-label="Rótulo do dia (ex.: Segunda 02/12)"
                onChange={(e) => setEntryLabel(e.target.value)}
                placeholder="Ex: Segunda 02/12"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 w-36"
              />
              <button
                type="button"
                onClick={handleAddEntry}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-colors"
              >
                <Plus size={14} /> Adicionar Dia
              </button>
              {entries.length > 0 && (
                <button
                  type="button"
                  onClick={() => setEntries([])}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-black transition-colors"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          {/* Saldo Anterior */}
          <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-black uppercase text-slate-500">Saldo Anterior:</span>
            <select
              value={prevSign}
              aria-label="Sinal do saldo anterior"
              onChange={(e) => setPrevSign(Number(e.target.value) as 1 | -1)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-black text-slate-800"
            >
              <option value={1}>+ Positivo</option>
              <option value={-1}>- Negativo</option>
            </select>
            <label className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
              <input
                type="number"
                min="0"
                max="500"
                value={prevHours}
                onChange={(e) => setPrevHours(Math.max(0, Number(e.target.value)))}
                className="w-16 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-black text-slate-800"
              />
              h
            </label>
            <label className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
              <input
                type="number"
                min="0"
                max="59"
                value={prevMins}
                onChange={(e) => setPrevMins(Math.min(59, Math.max(0, Number(e.target.value))))}
                className="w-16 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-black text-slate-800"
              />
              min
            </label>
          </div>

          {entries.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              Nenhum dia adicionado ainda. Ajuste o ponto acima e clique em <strong>Adicionar Dia</strong> para montar seu extrato semanal ou mensal.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase font-black">
                    <th className="py-2 pr-3">Dia / Descrição</th>
                    <th className="py-2 px-3">Tipo</th>
                    <th className="py-2 px-3">Trabalhado</th>
                    <th className="py-2 px-3">Saldo</th>
                    <th className="py-2 pl-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.map((item) => (
                    <tr key={item.id} className="font-semibold text-slate-700">
                      <td className="py-2.5 pr-3 font-bold text-slate-900">{item.label}</td>
                      <td className="py-2.5 px-3">
                        {item.dayType === 'normal' ? 'Útil (1:1)' : item.dayType === 'holiday' ? 'Feriado (2:1)' : 'Folga'}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums">{formatDuration(item.workedMinutes)}</td>
                      <td className={`py-2.5 px-3 tabular-nums font-black ${item.balanceMinutes >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {formatDuration(item.balanceMinutes, true)}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveEntry(item.id)}
                          aria-label={`Remover ${item.label}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Parâmetros Financeiros */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Coins size={20} className="text-emerald-600" /> Conversão em Dinheiro (R$)
          </h2>
          <p className="text-xs text-slate-500">
            Se o banco de horas vencer sem folga ou houver rescisão, as horas positivas são pagas como hora extra (CLT Art. 59).
          </p>
          <label className="block space-y-1">
            <span className="text-[11px] font-black uppercase text-slate-500">Salário Base (R$)</span>
            <input
              type="number"
              min="0"
              step="100"
              value={baseSalary}
              onChange={(e) => setBaseSalary(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-black uppercase text-slate-500">Carga Mensal</span>
              <select
                value={monthlyHours}
                onChange={(e) => setMonthlyHours(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white"
              >
                <option value={220}>220h</option>
                <option value={200}>200h</option>
                <option value={180}>180h</option>
                <option value={150}>150h</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-black uppercase text-slate-500">Adicional (%)</span>
              <select
                value={overtimePercent}
                onChange={(e) => setOvertimePercent(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white"
              >
                <option value={50}>50% (Útil)</option>
                <option value={60}>60%</option>
                <option value={75}>75%</option>
                <option value={100}>100% (Feriado)</option>
              </select>
            </label>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500 font-semibold">Valor da hora normal:</span>
              <span className="font-black text-slate-800 tabular-nums">{formatBRL(bankSummary.hourlyRate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-semibold">Hora extra ({overtimePercent}%):</span>
              <span className="font-black text-emerald-700 tabular-nums">{formatBRL(bankSummary.overtimeHourlyRate)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Simulação Avançada de Período / Anual */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <TrendingUp size={20} className="text-indigo-600" /> Simulação Avançada de Período / Anual
            </h2>
            <p className="text-xs text-slate-500">
              Projete o acúmulo do seu banco de horas em 1 mês, 6 meses (acordo individual) ou 1 ano (convenção coletiva).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '1 Mês', m: 1 },
              { label: '6 Meses (CLT)', m: 6 },
              { label: '1 Ano (CCT)', m: 12 },
            ].map((p) => (
              <button
                key={p.m}
                type="button"
                onClick={() => setPeriodMonths(p.m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  periodMonths === p.m ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <label className="space-y-1">
            <span className="block text-[11px] font-black uppercase text-slate-500">Meses</span>
            <input
              type="number"
              min="1"
              max="36"
              value={periodMonths}
              onChange={(e) => setPeriodMonths(Math.max(1, Number(e.target.value)))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800"
            />
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-black uppercase text-slate-500">Extras/Dia (min)</span>
            <input
              type="number"
              min="-180"
              max="240"
              step="5"
              value={extraMinsPerDay}
              onChange={(e) => setExtraMinsPerDay(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800"
            />
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-black uppercase text-slate-500">Dias/Semana</span>
            <select
              value={workDaysPerWeek}
              onChange={(e) => setWorkDaysPerWeek(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white"
            >
              <option value={5}>5 dias (5x2)</option>
              <option value={6}>6 dias (6x1)</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-black uppercase text-slate-500">Feriados Trab. (2:1)</span>
            <input
              type="number"
              min="0"
              max="50"
              value={holidaysWorkedPeriod}
              onChange={(e) => setHolidaysWorkedPeriod(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800"
            />
          </label>
          <label className="space-y-1 col-span-2 sm:col-span-1 min-w-0">
            <span className="block text-[11px] font-black uppercase text-slate-500">Folgas Tiradas</span>
            <input
              type="number"
              min="0"
              max="100"
              value={compensationDaysPeriod}
              onChange={(e) => setCompensationDaysPeriod(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Saldo Projetado ({periodMonths} {periodMonths === 1 ? 'mês' : 'meses'})
            </span>
            <p className={`text-2xl font-black tabular-nums mt-1 ${periodSim.isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
              {periodSim.netPeriodFormatted}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{periodSim.totalWorkDays} dias úteis estimados</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Equivalente em Folgas
            </span>
            <p className="text-2xl font-black tabular-nums text-indigo-700 mt-1">
              {periodSim.equivalentDaysOff.toFixed(1)} dias
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Baseado na meta de {dailyGoalHours}h/dia</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Quitação em Dinheiro (R$)
            </span>
            <p className={`text-2xl font-black tabular-nums mt-1 ${periodSim.estimatedPayout >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {formatBRL(periodSim.estimatedPayout)}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Se vencer sem compensação</p>
          </div>
        </div>
      </div>

      <ShareResultActions
        summaryText={buildWorkedHoursSummaryText({
          todayLabel: new Date().toLocaleDateString('pt-BR'),
          totalFormatted: sim.totalFormatted,
          balanceFormatted: sim.balanceFormatted,
          accumulatedFormatted: bankSummary.accumulatedFormatted,
          estimatedValue: bankSummary.estimatedValue,
          shortLunchWarning: sim.shortLunchWarning,
          lunchFormatted: sim.lunchFormatted,
          toleranceApplied: sim.toleranceApplied,
          rawDiffFormatted: formatDuration(sim.rawDiff, true),
        })}
        shareUrl="https://calculadorasalariobr.vercel.app/horas-trabalhadas"
      />
    </div>
  );
};

export default WorkedHoursView;
