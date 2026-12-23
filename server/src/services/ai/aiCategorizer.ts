import { completeJSON } from './openaiClient';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants/categories';

export interface AICategorizeItem {
  id: string;
  description: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
}

export interface AICategorizeResult {
  id: string;
  category: string;
  merchant: string;
  confidence: number;
}

export interface AICategorizeContext {
  /** Categories the user created themselves, beyond the defaults. */
  customCategories: string[];
  /** The user's own past decisions, e.g. "SQ *BLUE BOTTLE → Coffee". */
  examples: { description: string; category: string }[];
}

const BATCH_SIZE = 60;

const describeCategories = (custom: string[]) => {
  const lines = [
    'Expense categories:',
    ...Object.entries(EXPENSE_CATEGORIES).map(([name, help]) => `- ${name}: ${help}`),
    'Income categories:',
    ...Object.entries(INCOME_CATEGORIES).map(([name, help]) => `- ${name}: ${help}`),
  ];
  if (custom.length) lines.push("User's own custom categories (prefer these when they fit):", ...custom.map((c) => `- ${c}`));
  return lines.join('\n');
};

const buildSystemPrompt = (context: AICategorizeContext) => `You categorize personal bank transactions for one specific user.
Personalize: the user's past decisions below show how THEY like things categorized. Follow their patterns over generic conventions, e.g. if they file coffee shops under a custom category, do the same for new coffee shops.

${describeCategories(context.customCategories)}

${context.examples.length
    ? `The user's past categorizations:\n${context.examples.map((e) => `- "${e.description}" → ${e.category}`).join('\n')}`
    : 'No history for this user yet; use sensible defaults.'}

For each transaction return:
- category: exactly one of the category names above
- merchant: a short, clean, human-friendly merchant name (e.g. "UBER *TRIP 8XK2 SF" → "Uber")
- confidence: 0 to 1, how sure you are`;

const schemaFor = (categories: string[]) => ({
  type: 'object',
  additionalProperties: false,
  required: ['results'],
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'category', 'merchant', 'confidence'],
        properties: {
          id: { type: 'string' },
          category: { type: 'string', enum: categories },
          merchant: { type: 'string' },
          confidence: { type: 'number' },
        },
      },
    },
  },
});

/** Categorize transactions with OpenAI, personalized with the user's history. */
export const categorizeWithAI = async (
  items: AICategorizeItem[],
  context: AICategorizeContext,
): Promise<AICategorizeResult[]> => {
  if (items.length === 0) return [];
  const categories = Array.from(
    new Set([...Object.keys(EXPENSE_CATEGORIES), ...Object.keys(INCOME_CATEGORIES), ...context.customCategories]),
  );
  const system = buildSystemPrompt(context);
  const batches: AICategorizeItem[][] = [];
  for (let i = 0; i < items.length; i += BATCH_SIZE) batches.push(items.slice(i, i + BATCH_SIZE));

  const responses = await Promise.all(
    batches.map((batch) =>
      completeJSON<{ results: AICategorizeResult[] }>({
        system,
        user: `Categorize these transactions:\n${JSON.stringify(batch)}`,
        schemaName: 'transaction_categories',
        schema: schemaFor(categories),
      }),
    ),
  );
  return responses.flatMap((response) => response.results);
};
