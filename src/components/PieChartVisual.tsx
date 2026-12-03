import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CalculationResult } from '../types';
import { formatCurrency, formatDecimal } from '../utils/formatters';

interface Props {
  data: CalculationResult;
}

interface ChartSlice {
  name: string;
  value: number;
  color: string;
  dotClass: string;
  group: 'net' | 'taxes' | 'deductions';
  alwaysShow?: boolean;
}

const CustomTooltip = ({
  active,
  payload,
  totalGross,
}: {
  active?: boolean;
  payload?: { payload: { name: string; value: number; color: string } }[];
  totalGross: number;
}) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    const pct = totalGross > 0 ? ((item.value / totalGross) * 100).toFixed(1) : '0.0';

    return (
      <div className="bg-white/95 backdrop-blur-md p-3 border border-slate-200 shadow-2xl rounded-xl pointer-events-none min-w-[175px]">
        <p className="text-[11px] font-black text-slate-500 uppercase mb-1">{item.name}</p>
        <p className="text-base sm:text-lg font-black tabular-nums" style={{ color: item.color }}>
          {formatCurrency(item.value)}
        </p>
        <p className="text-[10px] font-semibold text-slate-500 mt-0.5 tabular-nums">{pct}% do Bruto Total</p>
      </div>
    );
  }
  return null;
};

const PieChartVisual: React.FC<Props> = React.memo(({ data }) => {
  const totalGrossForChart =
    data.grossSalary + data.insalubrityValue + data.dangerousnessValue + data.totalExtras;

  const allSlices: ChartSlice[] = [
    { name: 'Salário Líquido', value: data.finalNetSalary, color: '#059669', dotClass: 'bg-emerald-600', group: 'net', alwaysShow: true },
    { name: 'INSS (Previdência)', value: data.inss, color: '#dc2626', dotClass: 'bg-red-600', group: 'taxes', alwaysShow: true },
    { name: 'IRPF (Imposto de Renda)', value: data.irpf, color: '#ea580c', dotClass: 'bg-orange-600', group: 'taxes', alwaysShow: true },
    { name: 'Empréstimo Consignado', value: data.consignedDiscount, color: '#7c3aed', dotClass: 'bg-violet-600', group: 'deductions' },
    { name: 'Vale-Transporte', value: data.transportVoucher, color: '#2563eb', dotClass: 'bg-blue-600', group: 'deductions' },
    { name: 'Plano de Saúde', value: data.healthInsurance, color: '#0891b2', dotClass: 'bg-cyan-600', group: 'deductions' },
    { name: 'Pensão Alimentícia', value: data.alimonyDiscount, color: '#db2777', dotClass: 'bg-pink-600', group: 'deductions' },
    { name: 'Outros Descontos', value: data.otherDiscounts, color: '#64748b', dotClass: 'bg-slate-500', group: 'deductions' },
  ];

  const chartData = allSlices.filter((item) => item.value > 0);
  const taxSlices = allSlices.filter((item) => item.group === 'taxes');
  const deductionSlices = allSlices.filter((item) => item.group === 'deductions' && item.value > 0);

  const totalTaxes = taxSlices.reduce((acc, s) => acc + s.value, 0);
  const totalDeductions = deductionSlices.reduce((acc, s) => acc + s.value, 0);
  const totalAllDiscounts = totalTaxes + totalDeductions;

  const pctNum = (val: number) => (totalGrossForChart > 0 ? (val / totalGrossForChart) * 100 : 0);
  const pctOfGross = (val: number) => `${pctNum(val).toFixed(1)}%`;

  const renderSliceRow = (slice: ChartSlice) => {
    const share = pctNum(slice.value);
    return (
      <div key={slice.name} className="px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${slice.dotClass}`} />
            <span className="text-xs font-semibold text-slate-700 leading-snug">{slice.name}</span>
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-800 whitespace-nowrap shrink-0 tabular-nums ml-auto">
            {formatCurrency(slice.value)}{' '}
            <span className="text-[11px] font-semibold text-slate-500">({share.toFixed(1)}%)</span>
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-200/70 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, share))}%`, backgroundColor: slice.color }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="w-full min-w-0 space-y-5">
      <div className="w-full min-w-0 flex flex-col xl:flex-row items-center justify-between gap-6">
        <div className="relative h-52 w-52 sm:h-56 sm:w-56 shrink-0 min-w-0">
          <div className="absolute inset-0 z-0 flex flex-col items-center justify-center pointer-events-none px-5 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Líquido</span>
            <span className="text-base sm:text-lg font-extrabold text-emerald-600 tabular-nums leading-tight mt-0.5">
              {formatDecimal(data.finalNetSalary)}
            </span>
            <span className="text-[10px] text-emerald-700 font-bold">{pctOfGross(data.finalNetSalary)} do bruto</span>
          </div>

          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={84}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
                cornerRadius={4}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                wrapperStyle={{ zIndex: 50, pointerEvents: 'none' }}
                content={<CustomTooltip totalGross={totalGrossForChart} />}
                cursor={{ fill: 'transparent' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 w-full min-w-0 space-y-3">
          {/* 1. Líquido */}
          <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 min-w-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-3 h-3 rounded-full bg-emerald-600 shrink-0" />
                <span className="text-xs font-black text-emerald-950 leading-snug">Salário Líquido Recebido</span>
              </div>
              <span className="text-sm font-black text-emerald-700 whitespace-nowrap shrink-0 tabular-nums ml-auto">
                {formatCurrency(data.finalNetSalary)}{' '}
                <span className="text-[11px] font-bold text-emerald-700/80">({pctOfGross(data.finalNetSalary)})</span>
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-emerald-200/70 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, pctNum(data.finalNetSalary)))}%` }}
              />
            </div>
          </div>

          {/* 2. Tributos Obrigatórios */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1 text-[10px] font-black uppercase tracking-wider text-slate-500">
              <span>Tributos Obrigatórios</span>
              <span className="tabular-nums text-red-700">
                {formatCurrency(totalTaxes)} ({pctOfGross(totalTaxes)})
              </span>
            </div>
            <div className="space-y-1.5">{taxSlices.map(renderSliceRow)}</div>
          </div>

          {/* 3. Demais Descontos (quando houver) */}
          {deductionSlices.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1 text-[10px] font-black uppercase tracking-wider text-slate-500">
                <span>Benefícios, Consignado e Outros</span>
                <span className="tabular-nums text-slate-700">
                  {formatCurrency(totalDeductions)} ({pctOfGross(totalDeductions)})
                </span>
              </div>
              <div className="space-y-1.5">{deductionSlices.map(renderSliceRow)}</div>
            </div>
          )}
        </div>
      </div>

      {totalGrossForChart > 0 && (
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
            <span>Composição 100% do Salário Bruto Total</span>
            <span className="text-slate-900 font-black tabular-nums">{formatCurrency(totalGrossForChart)}</span>
          </div>
          <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-slate-100">
            {chartData.map((entry) => {
              const widthPct = (entry.value / totalGrossForChart) * 100;
              return (
                <div
                  key={entry.name}
                  title={`${entry.name}: ${formatCurrency(entry.value)} (${widthPct.toFixed(1)}%)`}
                  style={{ width: `${widthPct}%`, backgroundColor: entry.color }}
                  className="h-full transition-all duration-300"
                />
              );
            })}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col gap-0.5 min-w-0">
              <span className="text-[11px] text-slate-600 font-semibold">Bruto Total</span>
              <span className="font-black text-slate-900 tabular-nums">{formatCurrency(totalGrossForChart)}</span>
            </div>
            <div className="px-3 py-2.5 rounded-xl bg-rose-50/70 border border-rose-200/70 flex flex-col gap-0.5 min-w-0">
              <span className="text-[11px] text-rose-800 font-semibold">Total Descontos</span>
              <span className="font-black text-rose-700 tabular-nums">
                {formatCurrency(totalAllDiscounts)} ({pctOfGross(totalAllDiscounts)})
              </span>
            </div>
            <div className="px-3 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 flex flex-col gap-0.5 min-w-0">
              <span className="text-[11px] text-emerald-800 font-semibold">Líquido Final</span>
              <span className="font-black text-emerald-700 tabular-nums">
                {formatCurrency(data.finalNetSalary)} ({pctOfGross(data.finalNetSalary)})
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default PieChartVisual;
