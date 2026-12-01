import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ComparisonChartData } from '../types';
import { formatCurrency } from '../utils/formatters';

interface Props {
  data: ComparisonChartData[];
}

const CompareChart: React.FC<Props> = React.memo(({ data }) => {
  return (
    <div className="h-[260px] sm:h-[300px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorClt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorPj" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
            tickFormatter={(v) => `R$ ${Math.round(Number(v) / 1000)}k`}
          />
          <Tooltip
            contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
            formatter={(v) => [formatCurrency(Number(v ?? 0)), '']}
          />
          <Legend verticalAlign="top" height={36} />
          <Area name="Acumulado CLT" type="monotone" dataKey="cltCumulative" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorClt)" />
          <Area name="Acumulado PJ" type="monotone" dataKey="pjCumulative" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorPj)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});

export default CompareChart;
