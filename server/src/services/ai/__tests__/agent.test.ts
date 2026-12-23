import { describe, expect, it, vi } from 'vitest';
import type { ChatCompletion } from 'openai/resources/chat/completions';
import { runMoneyAgent } from '../agent';

const completion = (message: Record<string, unknown>) =>
  ({ choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: null, refusal: null, ...message } }] }) as unknown as ChatCompletion;

describe('runMoneyAgent', () => {
  it('calls tools, feeds results back, and returns the answer with sources', async () => {
    const create = vi
      .fn()
      .mockResolvedValueOnce(
        completion({
          tool_calls: [{ id: 'call_1', type: 'function', function: { name: 'search_transactions', arguments: '{"category":"Food"}' } }],
        }),
      )
      .mockResolvedValueOnce(completion({ content: 'You spent **$42.00** on food.' }));
    const runTool = vi.fn().mockResolvedValue({
      count: 1,
      total: 42,
      transactions: [{ id: 't1', date: '2026-12-01', merchant: 'Chipotle', amount: 42, category: 'Food', type: 'EXPENSE' }],
    });

    const result = await runMoneyAgent({
      userId: 'u1',
      userName: 'Sam',
      history: [{ role: 'user', content: 'How much on food?' }],
      create,
      runTool,
    });

    expect(runTool).toHaveBeenCalledWith('search_transactions', { category: 'Food' });
    expect(result.reply).toContain('$42.00');
    expect(result.steps).toEqual([{ tool: 'search_transactions', args: { category: 'Food' } }]);
    expect(result.sources.map((s) => s.id)).toEqual(['t1']);
    const secondCall = create.mock.calls[1][0];
    expect(secondCall.messages.at(-1)).toMatchObject({ role: 'tool', tool_call_id: 'call_1' });
  });

  it('reports tool errors to the model instead of crashing', async () => {
    const create = vi
      .fn()
      .mockResolvedValueOnce(completion({ tool_calls: [{ id: 'c', type: 'function', function: { name: 'get_monthly_summary', arguments: 'not json' } }] }))
      .mockResolvedValueOnce(completion({ content: 'No data yet.' }));
    const runTool = vi.fn().mockRejectedValue(new Error('db down'));
    const result = await runMoneyAgent({ userId: 'u', userName: 'Sam', history: [{ role: 'user', content: 'hi' }], create, runTool });
    expect(runTool).toHaveBeenCalledWith('get_monthly_summary', {});
    expect(create.mock.calls[1][0].messages.at(-1).content).toContain('db down');
    expect(result.reply).toBe('No data yet.');
  });

  it('forces a final answer on the last step', async () => {
    const toolCall = completion({ tool_calls: [{ id: 'c', type: 'function', function: { name: 'x', arguments: '{}' } }] });
    const create = vi.fn().mockResolvedValue(toolCall);
    await runMoneyAgent({ userId: 'u', userName: 'Sam', history: [{ role: 'user', content: 'hi' }], create, runTool: async () => ({}) });
    expect(create).toHaveBeenCalledTimes(6);
    expect(create.mock.calls[5][0].tool_choice).toBe('none');
  });
});
