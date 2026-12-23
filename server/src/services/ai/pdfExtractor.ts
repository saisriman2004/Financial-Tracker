import { completeJSON } from './openaiClient';
import { cleanDescription, parseDate } from '../statements/normalize';
import { ParsedRow } from '../statements/types';

const MAX_CHUNK_CHARS = 12_000;

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['transactions'],
  properties: {
    transactions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['date', 'description', 'amount', 'type'],
        properties: {
          date: { type: 'string', description: 'YYYY-MM-DD' },
          description: { type: 'string' },
          amount: { type: 'number', description: 'Positive amount' },
          type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
        },
      },
    },
  },
};

const SYSTEM = `You extract transactions from bank and credit card statement text.
Rules:
- Return every individual transaction line exactly once. Never invent transactions.
- Skip opening/closing balances, running balance columns, subtotals, totals, interest summaries, and marketing text.
- amount is always positive. type is EXPENSE for money leaving the account (purchases, withdrawals, fees, debits) and INCOME for money coming in (deposits, salary, refunds, credits, card payments received).
- Dates must be YYYY-MM-DD. If the line omits the year, infer it from the statement period.
- Keep the description as printed (merchant name and reference), without the amount.`;

/** Group page texts into chunks small enough for one request each. */
export const chunkPages = (pages: string[], maxChars = MAX_CHUNK_CHARS): string[] => {
  const chunks: string[] = [];
  let current = '';
  for (const page of pages) {
    if (current && current.length + page.length > maxChars) {
      chunks.push(current);
      current = '';
    }
    current += (current ? '\n\n--- page break ---\n\n' : '') + page;
    while (current.length > maxChars) {
      chunks.push(current.slice(0, maxChars));
      current = current.slice(maxChars);
    }
  }
  if (current.trim()) chunks.push(current);
  return chunks;
};

export const extractTransactionsFromPdfText = async (pages: string[]): Promise<ParsedRow[]> => {
  const chunks = chunkPages(pages);
  // The statement header (with the period/year) is usually on page 1; give it to every chunk.
  const header = pages[0]?.slice(0, 800) ?? '';

  const results = await Promise.all(
    chunks.map((chunk, index) =>
      completeJSON<{ transactions: ParsedRow[] }>({
        system: SYSTEM,
        user: `${index > 0 ? `Statement header for context:\n${header}\n\n` : ''}Statement text (part ${index + 1} of ${chunks.length}):\n${chunk}`,
        schemaName: 'statement_transactions',
        schema: SCHEMA,
      }),
    ),
  );

  return results
    .flatMap((result) => result.transactions)
    .map((row) => ({
      date: parseDate(row.date) ?? '',
      description: cleanDescription(row.description),
      amount: Math.round(Math.abs(Number(row.amount)) * 100) / 100,
      type: row.type === 'INCOME' ? 'INCOME' : 'EXPENSE',
    }) as ParsedRow)
    .filter((row) => row.date && row.description && row.amount > 0);
};
