import React from 'react';
import { Bot, FileText, Mail, MessageSquareText, ReceiptText, ShieldCheck } from 'lucide-react';

const sources = [
  { label: 'Transactions', detail: 'Income, expenses, categories, and cashflow history.', icon: <ReceiptText size={16} /> },
  { label: 'Budgets and goals', detail: 'Limits, progress, deadlines, and savings targets.', icon: <ShieldCheck size={16} /> },
  { label: 'Receipts and emails', detail: 'Optional imports for bills, purchases, and subscriptions.', icon: <Mail size={16} /> },
  { label: 'User questions', detail: 'Natural-language prompts connected to real account data.', icon: <MessageSquareText size={16} /> },
];

const MoneyCopilotPage = () => {
  return (
    <div className="p-8 space-y-8 select-none">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-white/25">Future assistant</p>
          <h1 className="text-3xl font-extrabold text-white">Money Copilot</h1>
          <p className="mt-1.5 max-w-2xl text-[14px] font-medium text-white/35">
            A future RAG-powered financial assistant belongs here. For now, Financial Tracker uses rule-based insights so it only says things supported by your saved data.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/4 px-4 py-2.5 text-[12px] font-bold uppercase tracking-wide text-white/35">
          <Bot size={15} />
          Planned
        </span>
      </div>

      <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/40">
            <FileText size={18} />
          </div>
          <div>
            <h2 className="text-[18px] font-extrabold text-white">RAG foundation</h2>
            <p className="text-[13px] text-white/32">The assistant should be added after import pipelines and permissions are designed.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sources.map((source) => (
            <div key={source.label} className="rounded-2xl border border-white/7 bg-white/[0.02] p-5">
              <div className="mb-3 flex items-center gap-2 text-[13px] font-bold text-white/65">
                <span className="text-white/35">{source.icon}</span>
                {source.label}
              </div>
              <p className="text-[12px] leading-relaxed text-white/32">{source.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-white/7 bg-white/[0.02] p-7">
        <h2 className="mb-3 text-[17px] font-extrabold text-white">Build order</h2>
        <p className="max-w-3xl text-[13px] leading-relaxed text-white/38">
          Keep the current Money Lab as the trusted first layer. Next, add user-approved document import, data retention controls, retrieval indexing, and then an assistant endpoint that cites the exact records it used.
        </p>
      </div>
    </div>
  );
};

export default MoneyCopilotPage;
