import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, ChevronDown, Database, Loader2, Send, Sparkles, Trash2, User } from 'lucide-react';
import { errorMessage, financeApi } from '../services/financeApi';
import Markdown from '../components/copilot/Markdown';
import type { ChatMessage } from '../types/finance';

const STORAGE_KEY = 'money-copilot-chat';

const SUGGESTIONS = [
  'How did my spending this month compare to last month?',
  'Which subscriptions am I paying for, and what do they cost per year?',
  'Where could I realistically cut $200 next month?',
  'What were my biggest purchases in the last 30 days?',
  'Am I on track with my budgets this month?',
  'Show my food spending trend over the last 6 months.',
];

const TOOL_LABELS: Record<string, string> = {
  get_monthly_summary: 'Monthly summary',
  search_transactions: 'Searched transactions',
  get_spending_by_category: 'Category trends',
  get_budgets_and_goals: 'Budgets & goals',
};

const describeStep = (step: NonNullable<ChatMessage['steps']>[number]) => {
  const label = TOOL_LABELS[step.tool] ?? step.tool;
  const detail = [step.args.month, step.args.category, step.args.merchant_query, step.args.start_month && `${step.args.start_month}→${step.args.end_month}`]
    .filter(Boolean)
    .join(' · ');
  return detail ? `${label}: ${detail}` : label;
};

const loadHistory = (): ChatMessage[] => {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const Sources: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const [open, setOpen] = useState(false);
  if (!message.steps?.length) return null;
  return (
    <div className="mt-3 border-t border-white/6 pt-2.5">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 text-[11px] font-bold text-white/35 hover:text-white/60">
        <Database size={12} /> Based on {message.steps.length} {message.steps.length === 1 ? 'query' : 'queries'}
        {message.sources?.length ? ` · ${message.sources.length} transactions` : ''}
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-2 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {message.steps.map((step, i) => (
              <span key={i} className="rounded-md bg-white/6 px-2 py-0.5 text-[10px] font-semibold text-white/50">{describeStep(step)}</span>
            ))}
          </div>
          {message.sources && message.sources.length > 0 && (
            <ul className="space-y-0.5 rounded-lg bg-black/20 p-2">
              {message.sources.map((s) => (
                <li key={s.id} className="flex justify-between gap-3 text-[11px]">
                  <span className="truncate text-white/50">{s.date} · {s.merchant} <span className="text-white/25">({s.category})</span></span>
                  <span className="font-bold tabular-nums text-white/60">{s.type === 'INCOME' ? '+' : ''}${s.amount.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

const MoneyCopilotPage = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(loadHistory);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [aiEnabled, setAiEnabled] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    financeApi.aiStatus().then((s) => setAiEnabled(s.enabled)).catch(() => setAiEnabled(false));
  }, []);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages, thinking]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || thinking) return;
    const next: ChatMessage[] = [...messages, { role: 'user', content }];
    setMessages(next);
    setInput('');
    setError(null);
    setThinking(true);
    try {
      const result = await financeApi.chat(next);
      setMessages([...next, { role: 'assistant', content: result.reply, steps: result.steps, sources: result.sources }]);
    } catch (err) {
      setError(errorMessage(err, 'Money Copilot could not answer right now.'));
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="flex h-full flex-col p-8 select-none">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Money Copilot</h1>
          <p className="mt-1.5 max-w-2xl text-[14px] font-medium text-white/35">
            Ask anything about your spending. Copilot looks up your actual transactions, budgets and goals before answering, and shows what it used.
          </p>
        </div>
        {messages.length > 0 && (
          <button type="button" onClick={() => { setMessages([]); setError(null); }} className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2 text-[12px] font-bold text-white/45 hover:bg-white/5 hover:text-white/75">
            <Trash2 size={13} /> New chat
          </button>
        )}
      </div>

      {aiEnabled === false ? (
        <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-8 text-center">
          <Bot size={28} className="mx-auto mb-3 text-white/30" />
          <h2 className="text-lg font-extrabold text-white">Copilot needs an OpenAI API key</h2>
          <p className="mx-auto mt-2 max-w-md text-[13px] text-white/40">
            Set <code className="rounded bg-white/8 px-1">OPENAI_API_KEY</code> in the server environment to enable it. Meanwhile, rule-based insights are available on the{' '}
            <Link to="/insights" className="font-bold text-white/70 underline">Spending Insights</Link> page.
          </p>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-white/7 bg-white/[0.02]">
          <div className="flex-1 space-y-5 overflow-y-auto p-6 no-scrollbar select-text">
            {messages.length === 0 && (
              <div className="mx-auto max-w-2xl py-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/20 bg-sky-400/8 text-sky-300/90">
                  <Sparkles size={22} />
                </div>
                <h2 className="text-lg font-extrabold text-white">What would you like to know?</h2>
                <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} type="button" onClick={() => send(s)} className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3 text-left text-[13px] font-semibold text-white/60 transition-colors hover:border-white/18 hover:bg-white/[0.04] hover:text-white/85">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}>
                {m.role === 'assistant' && (
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-sky-400/20 bg-sky-400/8 text-sky-300/90"><Bot size={15} /></div>
                )}
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-[13px] ${
                  m.role === 'user' ? 'bg-white/10 text-white/90' : 'border border-white/7 bg-white/[0.03] text-white/75'
                }`}>
                  {m.role === 'assistant' ? <Markdown text={m.content} /> : <p className="whitespace-pre-wrap">{m.content}</p>}
                  {m.role === 'assistant' && <Sources message={m} />}
                </div>
                {m.role === 'user' && (
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/70"><User size={15} /></div>
                )}
              </div>
            ))}

            {thinking && (
              <div className="flex items-center gap-3 text-[13px] text-white/40">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-400/20 bg-sky-400/8 text-sky-300/90"><Loader2 size={15} className="animate-spin" /></div>
                Looking through your transactions…
              </div>
            )}
            {error && <p role="alert" className="text-[13px] font-semibold text-red-400/80">{error}</p>}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2 border-t border-white/7 p-4">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
              rows={1}
              maxLength={2000}
              placeholder="Ask about your spending, subscriptions, budgets…"
              aria-label="Message Money Copilot"
              className="max-h-40 flex-1 resize-none rounded-xl border border-white/10 bg-white/4 px-4 py-3 text-[14px] text-white/85 placeholder-white/25 focus:border-white/25 focus:outline-none"
            />
            <button type="submit" disabled={!input.trim() || thinking} aria-label="Send" className="rounded-xl btn-primary p-3 disabled:opacity-40">
              <Send size={16} />
            </button>
          </form>
          <p className="px-4 pb-3 text-[11px] text-white/25">
            Your question and the data Copilot looks up are sent to OpenAI to generate an answer. General guidance only, not financial advice.
          </p>
        </div>
      )}
    </div>
  );
};

export default MoneyCopilotPage;
