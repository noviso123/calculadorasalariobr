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
      <div className="bg-white/95 backdrop-blur-md p-3 border border-slate-200 shadow-2xl rounded-xl pointer-events-none min-w-[165px]">
        <p className="text-[11px] font-black text-slate-500 uppercase mb-1">{item.name}</p>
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
  const totalGrossForChart =
    data.grossSalary + data.insalubrityValue + data.dangerousnessValue + data.totalExtras;

  const allSlices: ChartSlice[] = [
    { name: 'Salário Líquido', value: data.finalNetSalary, color: '#059669', dotClass: 'bg-emerald-600', alwaysShow: true },
    { name: 'INSS (Previdência)', value: data.inss, color: '#dc2626', dotClass: 'bg-red-600', alwaysShow: true },
    { name: 'IRPF (Imposto)', value: data.irpf, color: '#ea580c', dotClass: 'bg-orange-600', alwaysShow: true },
    { name: 'Empréstimo Consignado', value: data.consignedDiscount, color: '#7c3aed', dotClass: 'bg-violet-600' },
    { name: 'Vale-Transporte', value: data.transportVoucher, color: '#2563eb', dotClass: 'bg-blue-600' },
    { name: 'Plano de Saúde', value: data.healthInsurance, color: '#0891b2', dotClass: 'bg-cyan-600' },
    { name: 'Pensão Alimentícia', value: data.alimonyDiscount, color: '#db2777', dotClass: 'bg-pink-600' },
    { name: 'Outros Descontos', value: data.otherDiscounts, color: '#64748b', dotClass: 'bg-slate-500' },
  ];

  const chartData = allSlices.filter((item) => item.value > 0);
  const legendSlices = allSlices.filter((item) => item.alwaysShow || item.value > 0);

  const pctOfGross = (val: number) =>
    totalGrossForChart > 0 ? `${((val / totalGrossForChart) * 100).toFixed(1)}%` : '0.0%';

  return (
    <div className="w-full min-w-0 space-y-5">
      <div className="w-full min-w-0 flex flex-col xl:flex-row items-center justify-between gap-6">
        <div className="relative h-48 w-48 sm:h-52 sm:w-52 shrink-0 min-w-0">
          <div className="absolute inset-0 z-0 flex flex-col items-center justify-center pointer-events-none px-5 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Líquido</span>
            <span className="text-base sm:text-lg font-extrabold text-emerald-600 tabular-nums leading-tight mt-0.5">
              {formatDecimal(data.finalNetSalary)}
            </span>
            <span className="text-[10px] text-emerald-700/80 font-semibold">{pctOfGross(data.finalNetSalary)}</span>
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

        <div className="flex-1 w-full min-w-0 space-y-2">
          {legendSlices.map((slice, idx) => {
            const isNet = idx === 0;
            return (
              <div
                key={slice.name}
                className={`flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl min-w-0 ${
                  isNet
                    ? 'bg-emerald-50 border border-emerald-200/80'
                    : 'border-b border-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-3 h-3 rounded-full shrink-0 ${slice.dotClass}`} />
                  <span
                    className={`text-xs leading-snug ${
                      isNet ? 'font-bold text-emerald-950' : 'font-semibold text-slate-700'
                    }`}
                  >
                    {slice.name}
                  </span>
                </div>
                <span
                  className={`text-xs sm:text-sm whitespace-nowrap shrink-0 tabular-nums ${
                    isNet ? 'font-black text-emerald-700' : 'font-bold text-slate-800'
                  }`}
                >
                  {formatCurrency(slice.value)}{' '}
                  <span className={`text-[11px] font-semibold ${isNet ? 'text-emerald-700/80' : 'text-slate-500'}`}>
                    ({pctOfGross(slice.value)})
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {totalGrossForChart > 0 && (
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
            <span>Distribuição proporcional do Salário Bruto Total</span>
            <span className="text-slate-800 font-black tabular-nums">{formatCurrency(totalGrossForChart)} (100%)</span>
          </div>
          <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100">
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
        </div>
      )}
    </div>
  );
});

export default PieChartVisual;
