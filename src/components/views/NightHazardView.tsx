import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { pickHazardAddition } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { getSalaryShareUrl } from '../../utils/siteUrl';
import Schema from '../Schema';
import { Moon } from 'lucide-react';

const NightHazardView: React.FC = () => {
  const [baseSalary, setBaseSalary] = useState<number>(() => getSavedSalary() || 3000);
  const [nightHours, setNightHours] = useState<number>(40);
  const [insalubrity, setInsalubrity] = useState<0 | 10 | 20 | 40>(20);
  const [dangerousness, setDangerousness] = useState<boolean>(false);

  const calc = useMemo(() => {
    const hourlyRate = baseSalary / 220;
    // Hora noturna reduzida (52m30s -> fator 60/52.5 = 1.142857) + adicional de 20%
    const nightReducedHours = nightHours * (60 / 52.5);
    const nightBonus = nightReducedHours * hourlyRate * 0.2;
    const rawInsalubrity = (MINIMUM_WAGE * insalubrity) / 100;
    const rawDangerousness = dangerousness ? baseSalary * 0.3 : 0;
    // CLT Art. 193 §2º: insalubridade e periculosidade NÃO se acumulam —
    // prevalece o maior (mesma regra do holerite — Fase 3, M7).
    const { insalubrityValue, dangerousnessValue, appliedHazardType } = pickHazardAddition(
      rawInsalubrity,
      rawDangerousness
    );
    const hazardValue = insalubrityValue + dangerousnessValue;
    const totalAdditions = nightBonus + hazardValue;
    const bothSelected = rawInsalubrity > 0 && rawDangerousness > 0;
    const excludedValue = appliedHazardType === 'dangerousness' ? rawInsalubrity : rawDangerousness;
    const appliedLabel = appliedHazardType === 'dangerousness' ? 'periculosidade' : 'insalubridade';

    return {
      hourlyRate,
      nightReducedHours,
      nightBonus,
      rawInsalubrity,
      rawDangerousness,
      insalubrityValue,
      dangerousnessValue,
      hazardValue,
      appliedHazardType,
      bothSelected,
      excludedValue,
      appliedLabel,
      totalAdditions,
      totalGross: baseSalary + totalAdditions,
    };
  }, [baseSalary, nightHours, insalubrity, dangerousness]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Adicional Noturno, Insalubridade e Periculosidade ${ACTIVE_YEAR}`,
      gross: calc.totalGross,
      rows: [
        ['Salário-base', formatCurrency(baseSalary)],
        ['Adicionais', formatCurrency(calc.totalAdditions)],
        ['Bruto com adicionais', formatCurrency(calc.totalGross)],
        // Detalhamento da "Memória de Cálculo" da tela: antes tudo era
        // agregado numa única linha "Adicionais".
        ['Valor da hora normal (220h)', formatCurrency(calc.hourlyRate)],
        [`Adicional noturno (${calc.nightReducedHours.toFixed(1)}h reduzidas)`, formatCurrency(calc.nightBonus)],
        [`Insalubridade (${insalubrity}%)`, formatCurrency(calc.insalubrityValue)],
        ['Periculosidade (30%)', formatCurrency(calc.dangerousnessValue)],
        // Quando ambos estão marcados, só o maior entra no total
        // (CLT Art. 193 §2º) — o outro é exibido zerado acima.
        ...(calc.bothSelected
          ? [[`Aviso — Art. 193 §2º: só o maior adicional (${calc.appliedLabel}) entra no total; ${formatCurrency(calc.excludedValue)} não somados`, ''] as [string, string]]
          : []),
      ],
    });
    return () => clearSimulation();
  }, [calc, baseSalary, insalubrity, registerSimulation, clearSimulation]);

  const pageTitle = `Adicional Noturno, Insalubridade e Periculosidade ${ACTIVE_YEAR}`;
  const pageDesc = `Calcule adicional noturno (20% com hora reduzida de 52m30s), insalubridade (10%, 20%, 40%) e periculosidade (30%) atualizados em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/adicional-noturno-insalubridade" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/adicional-noturno-insalubridade',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Moon size={14} /> Adicionais CLT {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Adicional Noturno, Insalubridade e Periculosidade {ACTIVE_YEAR}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Simule o adicional noturno urbano (20% com redução ficta de 52m30s), insalubridade sobre o salário mínimo ({formatCurrency(MINIMUM_WAGE)}) e periculosidade (30%).
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Salário Base (R$)"
            value={baseSalary}
            onChange={(v) => {
              const next = Math.max(0, Number(v));
              setBaseSalary(next);
              saveSalaryLocally(next);
            }}
            isCurrency
          />
          <PresetChips
            items={[MINIMUM_WAGE, 2500, 3000, 4500, 6000].map((val) => ({
              label: formatCurrency(val),
              active: baseSalary === val,
              onClick: () => setBaseSalary(val),
            }))}
          />

          <InputGroup
            label="Horas Noturnas no Mês (22h às 5h)"
            value={nightHours}
            onChange={(v) => setNightHours(Math.max(0, Number(v)))}
          />

          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Grau de Insalubridade (sobre Mínimo)
            </span>
            <div className="grid grid-cols-4 gap-2">
              {([0, 10, 20, 40] as const).map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setInsalubrity(pct)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                    insalubrity === pct
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {pct === 0 ? 'Não' : `${pct}%`}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200 bg-white cursor-pointer">
            <input
              type="checkbox"
              checked={dangerousness}
              onChange={(e) => setDangerousness(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
            <span className="text-sm font-bold text-slate-700">
              Incluir Periculosidade (30% sobre salário base)
            </span>
          </label>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0" aria-live="polite">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label="Total de Adicionais" value={calc.totalAdditions} />
            <ResultCard label="Bruto com Adicionais" value={calc.totalGross} isMain />
            <ResultCard label="Adicional Noturno (20%)" value={calc.nightBonus} />
            <ResultCard
              label="Insalubridade ou Periculosidade (maior)"
              value={calc.hazardValue}
            />
          </div>

          {calc.bothSelected && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 leading-relaxed">
              <strong>CLT Art. 193, §2º — adicionais não se acumulam:</strong> insalubridade e
              periculosidade foram marcadas juntas, então só o maior adicional entra no cálculo
              ({calc.appliedLabel}, {formatCurrency(calc.hazardValue)}). Os{' '}
              {formatCurrency(calc.excludedValue)} do outro adicional não foram somados.
            </div>
          )}

          <ShareResultActions
            summaryText={`Adicionais CLT ${ACTIVE_YEAR}: Base ${formatCurrency(baseSalary)} + Adicionais ${formatCurrency(calc.totalAdditions)} = Bruto ${formatCurrency(calc.totalGross)}`}
            shareUrl={getSalaryShareUrl('/adicional-noturno-insalubridade', baseSalary)}
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Memória de Cálculo</h2>
            <Row label="Valor da Hora Normal (220h)" value={calc.hourlyRate} />
            <Row label={`Adicional Noturno (${calc.nightReducedHours.toFixed(1)}h reduzidas)`} value={calc.nightBonus} isPositive />
            <Row label={`Insalubridade (${insalubrity}%)`} value={calc.insalubrityValue} isPositive />
            <Row label="Periculosidade (30%)" value={calc.dangerousnessValue} isPositive />
            <Row label="Total Bruto Final" value={calc.totalGross} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default NightHazardView;
