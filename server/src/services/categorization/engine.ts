// Pure categorization engine: combines the user's rules, their history,
// AI and keyword fallbacks. No database access here, so it is unit-testable.
import { DEFAULT_CATEGORIES } from '../../constants/categories';
import { cleanDescription, merchantKey } from '../statements/normalize';
import { ParsedRow } from '../statements/types';
import type { AICategorizeContext, AICategorizeItem, AICategorizeResult } from '../ai/aiCategorizer';
import { categorizeByKeywords } from './keywords';
import { detectRecurringMerchants } from './recurring';

export type CategorySource = 'USER' | 'RULE' | 'AI' | 'KEYWORD';

export interface CategorizedRow extends ParsedRow {
  category: string;
  merchant: string;
  merchantKey: string;
  categorySource: CategorySource;
  confidence: number;
  isRecurring: boolean;
}

export interface HistoryTxn {
  description: string | null;
  merchant: string | null;
  category: string;
  type: string;
  amount: number;
  date: Date;
  categorySource: string | null;
}

export interface UserProfile {
  /** merchantKey|type → category the user has taught us. */
  learned: Map<string, { category: string; merchant?: string }>;
  customCategories: string[];
  examples: AICategorizeContext['examples'];
  history: HistoryTxn[];
}

const learnedKey = (key: string, type: string) => `${key}|${type}`;

/** Build a user's categorization profile from explicit rules and past transactions. */
export const buildProfile = (
  rules: { merchantKey: string; category: string }[],
  history: HistoryTxn[],
): UserProfile => {
  type Tally = { counts: Map<string, number>; userSet?: string; merchant?: string; sample: string };
  const tallies = new Map<string, Tally>();
  for (const txn of history) {
    if (!txn.description) continue;
    const key = learnedKey(merchantKey(txn.description), txn.type);
    const tally: Tally = tallies.get(key) ?? { counts: new Map(), sample: txn.description };
    tally.counts.set(txn.category, (tally.counts.get(txn.category) ?? 0) + 1);
    if (txn.categorySource === 'USER' && !tally.userSet) tally.userSet = txn.category; // history is newest-first
    if (txn.merchant && !tally.merchant) tally.merchant = txn.merchant;
    tallies.set(key, tally);
  }

  const learned: UserProfile['learned'] = new Map();
  const examples: UserProfile['examples'] = [];
  for (const [key, tally] of tallies) {
    const [top, count] = [...tally.counts.entries()].sort((a, b) => b[1] - a[1])[0];
    const category = tally.userSet ?? top;
    // Trust history when the user set it explicitly or it is consistent.
    if (tally.userSet || count >= 2) learned.set(key, { category, merchant: tally.merchant });
    examples.push({ description: tally.sample, category });
  }

  // Explicit rules (from the user's corrections) beat everything; they apply to both types.
  for (const rule of rules) {
    for (const type of ['INCOME', 'EXPENSE']) {
      const key = learnedKey(rule.merchantKey, type);
      learned.set(key, { category: rule.category, merchant: learned.get(key)?.merchant });
    }
    examples.unshift({ description: rule.merchantKey, category: rule.category });
  }

  const defaults = new Set(DEFAULT_CATEGORIES);
  const customCategories = Array.from(
    new Set([...rules.map((r) => r.category), ...history.map((t) => t.category)].filter((c) => c && !defaults.has(c))),
  );

  return { learned, customCategories, examples: examples.slice(0, 50), history };
};

const titleCase = (value: string) => value.replace(/\b\w/g, (c) => c.toUpperCase());

export type AICategorizer = (items: AICategorizeItem[], context: AICategorizeContext) => Promise<AICategorizeResult[]>;

/**
 * Categorize parsed statement rows:
 *   1. learned rules/history (personal)  2. AI (personalized prompt)  3. keywords
 */
export const categorizeRows = async (
  rows: ParsedRow[],
  profile: UserProfile,
  ai: AICategorizer | null,
): Promise<{ rows: CategorizedRow[]; aiUsed: boolean; aiError?: string }> => {
  const drafts = rows.map((row) => {
    const key = merchantKey(row.description);
    const known = profile.learned.get(learnedKey(key, row.type));
    return { row, key, known };
  });

  // Ask AI once per unknown merchant, not once per row.
  const unknown = new Map<string, AICategorizeItem>();
  for (const { row, key, known } of drafts) {
    const id = learnedKey(key, row.type);
    if (!known && !unknown.has(id)) {
      unknown.set(id, { id, description: row.description, type: row.type, amount: row.amount });
    }
  }

  const aiResults = new Map<string, AICategorizeResult>();
  let aiError: string | undefined;
  if (ai && unknown.size > 0) {
    try {
      const results = await ai([...unknown.values()], {
        customCategories: profile.customCategories,
        examples: profile.examples,
      });
      results.forEach((result) => aiResults.set(result.id, result));
    } catch (error) {
      aiError = error instanceof Error ? error.message : 'AI categorization failed';
    }
  }

  const recurring = detectRecurringMerchants([
    ...drafts.map(({ row, key }) => ({ merchantKey: key, date: row.date, amount: row.amount, type: row.type })),
    ...profile.history
      .filter((t) => t.description)
      .map((t) => ({ merchantKey: merchantKey(t.description!), date: t.date, amount: t.amount, type: t.type })),
  ]);

  const categorized = drafts.map(({ row, key, known }): CategorizedRow => {
    const ai = aiResults.get(learnedKey(key, row.type));
    const base = { ...row, merchantKey: key, isRecurring: recurring.has(key) };
    if (known) {
      return { ...base, category: known.category, merchant: known.merchant || ai?.merchant || titleCase(key), categorySource: 'RULE', confidence: 1 };
    }
    if (ai) {
      return {
        ...base,
        category: ai.category,
        merchant: cleanDescription(ai.merchant) || titleCase(key),
        categorySource: 'AI',
        confidence: Math.max(0, Math.min(1, ai.confidence)),
      };
    }
    const category = categorizeByKeywords(row.description, row.type);
    return { ...base, category, merchant: titleCase(key), categorySource: 'KEYWORD', confidence: category === 'Other' ? 0.2 : 0.6 };
  });

  return { rows: categorized, aiUsed: aiResults.size > 0, aiError };
};
