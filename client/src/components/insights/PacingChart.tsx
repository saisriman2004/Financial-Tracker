import React from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { MonthlyAnalytics } from '../../types/finance';
import { AXIS_TEXT, GRID, money, REFERENCE, SPENDING, tooltipStyle } from './chartTheme';

interface Props {
  daily: MonthlyAnalytics['daily'];
  isCurrentMonth: boolean;
}

/** Cumulative spending through the month vs the same day last month. */
const PacingChart: React.FC<Props> = ({ daily, isCurrentMonth }) => {
  // For the month in progress, stop the line at today instead of drawing a flat tail.
  const today = new Date().getUTCDate();
  const data = daily.map((d) => ({ ...d, cumulative: isCurrentMonth && d.day > today ? null : d.cumulative }));

  return (
    <div>
      <div className="mb-3 flex items-center gap-4 text-[11px] font-semibold text-white/40">
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded" style={{ background: SPENDING }} /> This month</span>
        <span className="flex items-center gap-1.5"><span className="h-0 w-4 border-t-2 border-dashed" style={{ borderColor: REFERENCE }} /> Last month</span>
      </div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={GRID} vertical={false} />
            <XAxis dataKey="day" tick={{ fill: AXIS_TEXT, fontSize: 11 }} tickLine={false} axisLine={false} interval={4} />
            <YAxis tick={{ fill: AXIS_TEXT, fontSize: 11 }} tickLine={false} axisLine={false} width={52} tickFormatter={(v) => money(Number(v))} />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1 }}
              labelFormatter={(day) => `Day ${day}`}
              formatter={(value, name) => [money(Number(value), 2), name === 'cumulative' ? 'This month' : 'Last month']}
            />
            <Line type="monotone" dataKey="previousCumulative" stroke={REFERENCE} strokeWidth={2} strokeDasharray="4 4" dot={false} activeDot={{ r: 4 }} connectNulls />
            <Line type="monotone" dataKey="cumulative" stroke={SPENDING} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: '#0e0e0e', strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PacingChart;
