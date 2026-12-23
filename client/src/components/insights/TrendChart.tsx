import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { MonthTotals } from '../../types/finance';
import { AXIS_TEXT, GRID, INCOME, money, monthLabel, SPENDING, tooltipStyle } from './chartTheme';

interface Props {
  trend: MonthTotals[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
}

/** Six months of income vs spending. Click a month to jump to it. */
const TrendChart: React.FC<Props> = ({ trend, selectedMonth, onSelectMonth }) => {
  const data = trend.map((m) => ({ ...m, label: monthLabel(m.month, 'short').replace(/ \d{4}$/, '') }));

  return (
    <div>
      <div className="mb-3 flex items-center gap-4 text-[11px] font-semibold text-white/40">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: INCOME }} /> Income</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: SPENDING }} /> Spending</span>
      </div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            barGap={2}
            margin={{ top: 6, right: 8, left: 0, bottom: 0 }}
            onClick={(state) => {
              const index = Number(state?.activeTooltipIndex);
              if (Number.isInteger(index) && data[index]) onSelectMonth(data[index].month);
            }}
          >
            <CartesianGrid stroke={GRID} vertical={false} />
            <XAxis
              dataKey="label"
              tick={({ x, y, payload, index }) => (
                <text x={x} y={Number(y) + 12} textAnchor="middle" fontSize={11} fontWeight={data[index]?.month === selectedMonth ? 800 : 500}
                  fill={data[index]?.month === selectedMonth ? 'rgba(255,255,255,0.85)' : AXIS_TEXT}>
                  {payload.value}
                </text>
              )}
              tickLine={false}
              axisLine={false}
            />
            <YAxis tick={{ fill: AXIS_TEXT, fontSize: 11 }} tickLine={false} axisLine={false} width={52} tickFormatter={(v) => money(Number(v))} />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              formatter={(value, name) => [money(Number(value), 2), name === 'income' ? 'Income' : 'Spending']}
            />
            <Bar dataKey="income" fill={INCOME} radius={[4, 4, 0, 0]} maxBarSize={22} style={{ cursor: 'pointer' }} />
            <Bar dataKey="expenses" fill={SPENDING} radius={[4, 4, 0, 0]} maxBarSize={22} style={{ cursor: 'pointer' }} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TrendChart;
