import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { monthLabel } from './chartTheme';

interface Props {
  month: string;
  months: string[]; // newest first
  onChange: (month: string) => void;
}

const MonthPicker: React.FC<Props> = ({ month, months, onChange }) => {
  const options = months.includes(month) ? months : [month, ...months];
  const index = options.indexOf(month);
  const older = options[index + 1];
  const newer = options[index - 1];
  const btn = 'p-2 rounded-lg text-white/45 hover:text-white/80 hover:bg-white/6 disabled:opacity-25 disabled:hover:bg-transparent';

  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/4 p-1">
      <button type="button" className={btn} disabled={!older} onClick={() => older && onChange(older)} aria-label="Previous month">
        <ChevronLeft size={16} />
      </button>
      <select
        aria-label="Month"
        value={month}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent px-2 text-[13px] font-bold text-white/85 focus:outline-none [&>option]:bg-[#0e0e0e]"
      >
        {options.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
      </select>
      <button type="button" className={btn} disabled={!newer} onClick={() => newer && onChange(newer)} aria-label="Next month">
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

export default MonthPicker;
