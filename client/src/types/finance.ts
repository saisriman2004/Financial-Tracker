// Types mirroring the server's import, analytics and AI APIs.

export type TxnType = 'INCOME' | 'EXPENSE';
export type CategorySource = 'USER' | 'RULE' | 'AI' | 'KEYWORD';

export interface PreviewRow {
  id: string;
  date: string;
  description: string;
  merchant: string;
  merchantKey: string;
  amount: number;
  type: TxnType;
  category: string;
  suggestedCategory: string;
  categorySource: CategorySource;
  confidence: number;
  isRecurring: boolean;
  duplicate: boolean;
}

export interface ImportPreview {
  fileName: string;
  fileType: 'CSV' | 'XLSX' | 'PDF';
  warnings: string[];
  skippedRows: number;
  aiUsed: boolean;
  rows: PreviewRow[];
}

export interface ImportBatch {
  id: string;
  fileName: string;
  fileType: string;
  rowCount: number;
  createdAt: string;
  remainingTransactions: number;
}

export interface CategoryRule {
  id: string;
  merchantKey: string;
  category: string;
  hits: number;
}

export interface CategoriesResponse {
  expense: string[];
  income: string[];
  custom: string[];
  rules: CategoryRule[];
}

export interface MonthTotals {
  month: string;
  income: number;
  expenses: number;
  net: number;
  savingsRate: number | null;
  transactionCount: number;
}

export interface CategoryStat {
  category: string;
  amount: number;
  count: number;
  share: number;
  previousAmount: number;
  average3: number;
  changeVsPrevious: number | null;
  changeVsAverage: number | null;
}

export interface MonthlyAnalytics {
  month: string;
  totals: MonthTotals;
  previous: MonthTotals;
  changeVsPrevious: { expenses: number | null; income: number | null };
  categories: CategoryStat[];
  daily: { day: number; cumulative: number | null; previousCumulative: number | null }[];
  topMerchants: { merchant: string; amount: number; count: number; category: string }[];
  recurring: {
    items: { merchant: string; amount: number; category: string; lastDate: string }[];
    monthlyTotal: number;
  };
  largestExpenses: { id: string; merchant: string; amount: number; category: string; date: string }[];
  trend: MonthTotals[];
}

export interface Transaction {
  id: string;
  type: TxnType;
  amount: number;
  category: string;
  description: string | null;
  merchant: string | null;
  date: string;
  source: string;
  categorySource: CategorySource | null;
  isRecurring: boolean;
}

export interface InsightCard {
  title: string;
  detail: string;
  severity: 'positive' | 'neutral' | 'warning';
  category: string | null;
}

export interface MonthlyInsights {
  headline: string;
  insights: InsightCard[];
  suggestions: string[];
  generatedBy: 'AI' | 'RULES';
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  steps?: { tool: string; args: Record<string, unknown> }[];
  sources?: { id: string; date: string; merchant: string; amount: number; category: string; type: TxnType }[];
}
