export type TxnType = 'INCOME' | 'EXPENSE';

/** One transaction pulled out of a statement, before categorization. */
export interface ParsedRow {
  date: string; // YYYY-MM-DD
  description: string;
  amount: number; // always positive
  type: TxnType;
}

export interface ParsedStatement {
  rows: ParsedRow[];
  fileType: 'CSV' | 'XLSX' | 'PDF';
  /** Human-readable notes about assumptions made while parsing. */
  warnings: string[];
  skippedRows: number;
}
