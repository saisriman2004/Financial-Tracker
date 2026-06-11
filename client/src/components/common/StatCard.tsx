import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  colorClass: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend, colorClass }) => {
  return (
    <div className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 p-6 flex flex-col hover:scale-[1.015] hover:border-indigo-500/20 transition-all duration-300 group">
      <div className="flex justify-between items-start">
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
            {title}
          </p>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-2xl flex-shrink-0 ml-3 border ${colorClass}`}>
          {icon}
        </div>
      </div>

      {trend && (
        <div className="mt-5 pt-4 border-t border-gray-100/60 dark:border-white/5 flex items-center gap-2">
          <div className={`flex items-center gap-1 text-[13px] font-extrabold ${
            trend.isPositive ? 'text-indigo-500 dark:text-indigo-400' : 'text-rose-500'
          }`}>
            {trend.isPositive
              ? <ArrowUpRight size={14} />
              : <ArrowDownRight size={14} />}
            {trend.value}
          </div>
          <span className="text-[12px] font-semibold text-slate-400 dark:text-slate-500">vs last month</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
