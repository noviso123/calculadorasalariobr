import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CalculationResult } from '../types';
import { formatCurrency, formatDecimal } from '../utils/formatters';

interface Props {
  data: CalculationResult;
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
      <div className="bg-white/95 backdrop-blur-md p-3 border border-slate-200 shadow-2xl rounded-xl pointer-events-none min-w-[150px]">
        <p className="text-[11px] font-black text-slate-400 uppercase mb-1">{item.name}</p>
        <p className="text-base sm:text-lg font-black tabular-nums" style={{ color: item.color }}>
          {formatCurrency(item.value)}
        </p>
        <p className="text-[10px] font-semibold text-slate-500 mt-0.5 tabular-nums">{pct}% do Bruto</p>
      </div>
    );
  }
  return null;
};

const PieChartVisual: React.FC<Props> = React.memo(({ data }) => {
  const COLORS = {
    NET: '#059669',
    INSS: '#dc2626',
    IRPF: '#ea580c',
    OTHERS: '#94a3b8',
  };

  const otherDiscountsSum =
    data.healthInsurance +
    data.otherDiscounts +
    data.transportVoucher +
    data.consignedDiscount +
    data.alimonyDiscount;

  const totalGrossForChart =
    data.grossSalary + data.insalubrityValue + data.dangerousnessValue + data.totalExtras;

  const chartData = [
    { name: 'Salário Líquido', value: data.finalNetSalary, color: COLORS.NET },
    { name: 'INSS', value: data.inss, color: COLORS.INSS },
    { name: 'IRPF', value: data.irpf, color: COLORS.IRPF },
    { name: 'Outros/Saúde/Pensão', value: otherDiscountsSum, color: COLORS.OTHERS },
  ].filter((item) => item.value > 0);

  const pctOfGross = (val: number) =>
    totalGrossForChart > 0 ? `${((val / totalGrossForChart) * 100).toFixed(1)}%` : '0,0%';

  return (
    <div className="w-full min-w-0 flex flex-col xl:flex-row items-center justify-between gap-6">
      <div className="relative h-48 w-48 sm:h-52 sm:w-52 shrink-0 min-w-0">
        <div className="absolute inset-0 z-0 flex flex-col items-center justify-center pointer-events-none px-5 text-center">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Líquido</span>
          <span className="text-base sm:text-lg font-extrabold text-emerald-600 tabular-nums leading-tight mt-0.5">
            {formatDecimal(data.finalNetSalary)}
          </span>
          <span className="text-[10px] text-emerald-600/70 font-medium">Reais</span>
        </div>

        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={78}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
              cornerRadius={4}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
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

      <div className="flex-1 w-full min-w-0 space-y-2.5">
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-3 h-3 rounded-full bg-emerald-600 shrink-0" />
            <span className="text-xs font-bold text-emerald-900 leading-snug">Salário Líquido</span>
          </div>
          <span className="text-sm font-black text-emerald-700 whitespace-nowrap shrink-0 tabular-nums">
            {formatCurrency(data.finalNetSalary)} <span className="text-[11px] font-bold opacity-80">({pctOfGross(data.finalNetSalary)})</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 border-b border-slate-100 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-3 h-3 rounded-full bg-red-600 shrink-0" />
            <span className="text-xs font-semibold text-slate-600 leading-snug">INSS (Previdência)</span>
          </div>
          <span className="text-sm font-bold text-slate-700 whitespace-nowrap shrink-0 tabular-nums">
            {formatCurrency(data.inss)} <span className="text-[11px] font-semibold text-slate-500">({pctOfGross(data.inss)})</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 border-b border-slate-100 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-3 h-3 rounded-full bg-orange-600 shrink-0" />
            <span className="text-xs font-semibold text-slate-600 leading-snug">IRPF (Imposto)</span>
          </div>
          <span className="text-sm font-bold text-slate-700 whitespace-nowrap shrink-0 tabular-nums">
            {formatCurrency(data.irpf)} <span className="text-[11px] font-semibold text-slate-500">({pctOfGross(data.irpf)})</span>
          </span>
        </div>

        {otherDiscountsSum > 0 && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-3 h-3 rounded-full bg-slate-400 shrink-0" />
              <span className="text-xs font-semibold text-slate-600 truncate">Outros Descontos</span>
            </div>
            <span className="text-sm font-bold text-slate-700 whitespace-nowrap shrink-0 tabular-nums">
              {formatCurrency(otherDiscountsSum)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

export default PieChartVisual;
