import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Lightbulb, RefreshCw, Sparkles } from 'lucide-react';
import type { MonthlyInsights } from '../../types/finance';

interface Props {
  insights: MonthlyInsights | null;
  loading: boolean;
  onRefresh: () => void;
  onCategoryClick: (category: string) => void;
}

// Severity always pairs an icon and a text label with color.
const SEVERITY = {
  warning: { icon: <AlertTriangle size={14} />, label: 'Watch', cls: 'text-amber-300/90 bg-amber-400/8 border-amber-400/15' },
  positive: { icon: <CheckCircle2 size={14} />, label: 'Nice', cls: 'text-emerald-300/90 bg-emerald-400/8 border-emerald-400/15' },
  neutral: { icon: <Info size={14} />, label: 'Note', cls: 'text-white/60 bg-white/5 border-white/10' },
} as const;

const InsightPanel: React.FC<Props> = ({ insights, loading, onRefresh, onCategoryClick }) => (
  <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-6">
    <div className="mb-5 flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/8 text-sky-300/90">
          <Sparkles size={18} />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-white/30">
            {insights?.generatedBy === 'AI' ? 'AI insights' : 'Insights'}
          </p>
          <h2 className="mt-0.5 text-[16px] font-extrabold leading-snug text-white/90">
            {loading && !insights ? 'Analyzing your month…' : insights?.headline}
          </h2>
        </div>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        aria-label="Regenerate insights"
        className="rounded-lg p-2 text-white/35 hover:bg-white/6 hover:text-white/70 disabled:opacity-40"
      >
        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
      </button>
    </div>

    {loading && !insights ? (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-white/[0.04]" />)}
      </div>
    ) : (
      <>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {insights?.insights.map((card) => {
            const s = SEVERITY[card.severity] ?? SEVERITY.neutral;
            const content = (
              <>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase ${s.cls}`}>
                    {s.icon} {s.label}
                  </span>
                  <h3 className="text-[13px] font-bold text-white/85">{card.title}</h3>
                </div>
                <p className="text-[12px] leading-relaxed text-white/45">{card.detail}</p>
              </>
            );
            return card.category ? (
              <button
                key={card.title}
                type="button"
                onClick={() => onCategoryClick(card.category!)}
                className="rounded-xl border border-white/6 bg-white/[0.02] p-4 text-left transition-colors hover:border-white/15 hover:bg-white/[0.04]"
              >
                {content}
              </button>
            ) : (
              <div key={card.title} className="rounded-xl border border-white/6 bg-white/[0.02] p-4">{content}</div>
            );
          })}
        </div>

        {insights && insights.suggestions.length > 0 && (
          <div className="mt-5 rounded-xl border border-white/6 bg-white/[0.015] p-4">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-white/35">
              <Lightbulb size={13} /> Suggestions for next month
            </p>
            <ul className="space-y-1.5">
              {insights.suggestions.map((tip) => (
                <li key={tip} className="flex gap-2 text-[13px] leading-relaxed text-white/65">
                  <span className="text-white/25">•</span> {tip}
                </li>
              ))}
            </ul>
          </div>
        )}
      </>
    )}
  </div>
);

export default InsightPanel;
