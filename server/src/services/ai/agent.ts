// Money Copilot: a tool-using agent that answers questions from the user's real data.
import type { ChatCompletion, ChatCompletionCreateParamsNonStreaming, ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { getModel, getOpenAI } from './openaiClient';
import { AGENT_TOOLS, runAgentTool } from './agentTools';

const MAX_STEPS = 6;
const MAX_HISTORY = 12;
const MAX_MESSAGE_CHARS = 4000;

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AgentStep {
  tool: string;
  args: Record<string, unknown>;
}

export interface AgentSourceTxn {
  id: string;
  date: string;
  merchant: string;
  amount: number;
  category: string;
  type: string;
}

export interface AgentResult {
  reply: string;
  steps: AgentStep[];
  sources: AgentSourceTxn[];
}

type CreateCompletion = (body: ChatCompletionCreateParamsNonStreaming) => Promise<ChatCompletion>;
type ToolRunner = (name: string, args: Record<string, unknown>) => Promise<unknown>;

const systemPrompt = (userName: string, today: string) => `You are Money Copilot, a personal finance assistant inside FinTrack Pro, talking to ${userName}.
Today is ${today}.

How to work:
- Always ground answers in the user's actual data by calling tools. Never guess numbers.
- Prefer get_monthly_summary for overviews, get_spending_by_category for trends, search_transactions for specifics.
- "Transfers" (moving money between own accounts, card payments) are not real spending.
- If data is missing for a period, say so plainly.

How to answer:
- Be concise and specific: lead with the answer, then 2-5 bullet points with exact amounts and months.
- Give practical, personalized suggestions when relevant (e.g. subscriptions to review, categories trending up).
- Use Markdown. Format money like $1,234.56.
- You give general budgeting guidance, not regulated financial, tax or investment advice.`;

const safeParse = (json: string): Record<string, unknown> => {
  try {
    const value = JSON.parse(json || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
};

export const runMoneyAgent = async (opts: {
  userId: string;
  userName: string;
  history: ChatTurn[];
  today?: string;
  create?: CreateCompletion;
  runTool?: ToolRunner;
}): Promise<AgentResult> => {
  const create: CreateCompletion | null =
    opts.create ?? (() => { const client = getOpenAI(); return client ? (body: ChatCompletionCreateParamsNonStreaming) => client.chat.completions.create(body) : null; })();
  if (!create) throw new Error('AI is not configured (OPENAI_API_KEY missing)');
  const runTool: ToolRunner = opts.runTool ?? ((name, args) => runAgentTool(opts.userId, name, args));

  const today = opts.today ?? new Date().toISOString().slice(0, 10);
  const messages: ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt(opts.userName, today) },
    ...opts.history.slice(-MAX_HISTORY).map((turn) => ({ role: turn.role, content: turn.content.slice(0, MAX_MESSAGE_CHARS) })),
  ];

  const steps: AgentStep[] = [];
  const sources = new Map<string, AgentSourceTxn>();

  for (let step = 0; step < MAX_STEPS; step += 1) {
    const completion = await create({
      model: getModel(),
      messages,
      tools: AGENT_TOOLS,
      // On the last step, force a final answer instead of another tool call.
      tool_choice: step === MAX_STEPS - 1 ? 'none' : 'auto',
    });
    const message = completion.choices[0]?.message;
    if (!message) throw new Error('Empty response from AI model');

    const toolCalls = (message.tool_calls ?? []).filter((call) => call.type === 'function');
    if (toolCalls.length === 0) {
      return { reply: message.content?.trim() || "I couldn't come up with an answer for that.", steps, sources: [...sources.values()].slice(0, 15) };
    }

    messages.push({ role: 'assistant', content: message.content ?? null, tool_calls: toolCalls });
    const outputs = await Promise.all(
      toolCalls.map(async (call) => {
        const args = safeParse(call.function.arguments);
        steps.push({ tool: call.function.name, args });
        let output: unknown;
        try {
          output = await runTool(call.function.name, args);
        } catch (error) {
          output = { error: error instanceof Error ? error.message : 'Tool failed' };
        }
        const found = (output as { transactions?: AgentSourceTxn[] })?.transactions;
        if (Array.isArray(found)) found.forEach((txn) => sources.set(txn.id, txn));
        return { id: call.id, output };
      }),
    );
    for (const { id, output } of outputs) {
      messages.push({ role: 'tool', tool_call_id: id, content: JSON.stringify(output).slice(0, 20_000) });
    }
  }

  return { reply: 'I needed too many steps to answer that. Could you ask a more specific question?', steps, sources: [...sources.values()] };
};
