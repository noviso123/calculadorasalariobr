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
      <div className="bg-white p-3 border border-slate-100 shadow-xl rounded-xl">
        <p className="text-xs font-bold text-slate-400 uppercase mb-1">{item.name}</p>
        <p className="text-lg font-bold" style={{ color: item.color }}>
          {formatCurrency(item.value)}
        </p>
        <p className="text-[10px] text-slate-400 mt-1">{pct}% do Bruto</p>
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

  const otherDiscountsSum = data.healthInsurance + data.otherDiscounts + data.transportVoucher + data.consignedDiscount;

  const chartData = [
    { name: 'Salário Líquido', value: data.finalNetSalary, color: COLORS.NET },
    { name: 'INSS', value: data.inss, color: COLORS.INSS },
    { name: 'IRPF', value: data.irpf, color: COLORS.IRPF },
    { name: 'Outros/Saúde', value: otherDiscountsSum, color: COLORS.OTHERS },
  ].filter((item) => item.value > 0);

  return (
    <div className="w-full h-full flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="relative h-48 w-48 md:h-56 md:w-56 flex-shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
              cornerRadius={4}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip totalGross={data.grossSalary + data.totalExtras} />} cursor={{ fill: 'transparent' }} />
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Líquido</span>
          <span className="text-lg md:text-xl font-extrabold text-emerald-600">{formatDecimal(data.finalNetSalary)}</span>
          <span className="text-[10px] text-emerald-600/60 font-medium">Reais</span>
        </div>
      </div>

      <div className="flex-1 w-full grid grid-cols-1 gap-3">
        <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 border border-emerald-100">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-600"></div>
            <span className="text-xs font-bold text-emerald-900">Salário Líquido</span>
          </div>
          <span className="text-sm font-bold text-emerald-700">{formatCurrency(data.finalNetSalary)}</span>
        </div>

        <div className="flex items-center justify-between p-2 border-b border-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-600"></div>
            <span className="text-xs font-medium text-slate-600">INSS (Previdência)</span>
          </div>
          <span className="text-sm font-semibold text-slate-700">{formatCurrency(data.inss)}</span>
        </div>

        <div className="flex items-center justify-between p-2 border-b border-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-600"></div>
            <span className="text-xs font-medium text-slate-600">IRPF (Imposto de Renda)</span>
          </div>
          <span className="text-sm font-semibold text-slate-700">{formatCurrency(data.irpf)}</span>
        </div>

        {otherDiscountsSum > 0 && (
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-slate-400"></div>
              <span className="text-xs font-medium text-slate-600">Outros Descontos</span>
            </div>
            <span className="text-sm font-semibold text-slate-700">{formatCurrency(otherDiscountsSum)}</span>
          </div>
        )}
      </div>
    </div>
  );
});

export default PieChartVisual;
