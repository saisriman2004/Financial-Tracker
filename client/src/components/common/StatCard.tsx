import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: { value: string; isPositive: boolean };
  colorClass: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend }) => (
  <div className="rounded-2xl border border-white/8 bg-white/[0.03] dark:bg-white/[0.03] p-6 flex flex-col card-hover">
    <div className="flex justify-between items-start">
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-bold text-white/30 dark:text-white/30 uppercase tracking-widest mb-2">{title}</p>
        <h3 className="text-2xl font-black text-white dark:text-white tracking-tight truncate">{value}</h3>
      </div>
      <div className="p-3 rounded-xl border border-white/10 bg-white/5 text-white/50 flex-shrink-0 ml-3">
        {icon}
      </div>
    </div>
    {trend && (
      <div className="mt-5 pt-4 border-t border-white/6 flex items-center gap-2">
        <div className={`flex items-center gap-1 text-[12px] font-extrabold ${
          trend.isPositive ? 'text-white/70' : 'text-white/40'
        }`}>
          {trend.isPositive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {trend.value}
        </div>
        <span className="text-[11px] font-semibold text-white/25">vs last month</span>
      </div>
    )}
  </div>
);

export default StatCard;
