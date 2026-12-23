import { cleanDescription, detectDateOrder, parseAmount, parseDate } from './normalize';
import { ParsedRow } from './types';

type Cell = unknown;

interface ColumnMap {
  date: number;
  description: number;
  amount?: number;
  debit?: number;
  credit?: number;
  direction?: number; // a "Type" / "DR/CR" column
}

const HEADER_PATTERNS = {
  date: /^(transaction |trans\.? |txn |posting |posted |value |booking )?date$|^date\b|^posted$/i,
  description: /description|details|narrat|merchant|payee|memo|particulars|^name$|transaction$|remarks/i,
  amount: /^(transaction )?amount|^amt$|^value$/i,
  debit: /debit|withdrawal|paid out|money out|^spent$|outflow|^dr$/i,
  credit: /credit|deposit|paid in|money in|received|inflow|^cr$/i,
  direction: /^(type|dr\/cr|cr\/dr|debit\/credit|transaction type)$/i,
};

// Descriptions that are unmistakably money coming in, whatever the sign convention.
const INCOME_HINT = /\b(payroll|salary|direct dep(osit)?|wages|paycheck)\b/i;

const text = (cell: Cell) => (cell instanceof Date ? cell.toISOString() : String(cell ?? '')).trim();

const findColumn = (headers: string[], pattern: RegExp, taken: Set<number>) =>
  headers.findIndex((header, index) => !taken.has(index) && pattern.test(header));

/** Try to interpret a row as the header row; returns the column map if it looks like one. */
const mapHeaders = (row: Cell[]): ColumnMap | null => {
  const headers = row.map(text);
  const taken = new Set<number>();
  const pick = (pattern: RegExp) => {
    const index = findColumn(headers, pattern, taken);
    if (index >= 0) taken.add(index);
    return index >= 0 ? index : undefined;
  };

  const date = pick(HEADER_PATTERNS.date);
  const direction = pick(HEADER_PATTERNS.direction);
  const debit = pick(HEADER_PATTERNS.debit);
  const credit = pick(HEADER_PATTERNS.credit);
  const amount = pick(HEADER_PATTERNS.amount);
  const description = pick(HEADER_PATTERNS.description);

  if (date === undefined || description === undefined) return null;
  if (amount === undefined && debit === undefined && credit === undefined) return null;
  return { date, description, amount, debit, credit, direction };
};

/**
 * Convert a 2-D grid (from CSV or Excel) into transactions.
 * Works with a single signed amount column or separate debit/credit columns.
 */
export const parseTable = (grid: Cell[][]) => {
  const warnings: string[] = [];
  const headerIndex = grid.slice(0, 25).findIndex((row) => mapHeaders(row) !== null);
  if (headerIndex < 0) {
    throw new Error(
      'Could not find the header row. The statement needs columns for date, description and amount (or debit/credit).',
    );
  }
  const columns = mapHeaders(grid[headerIndex])!;
  const body = grid.slice(headerIndex + 1);

  const dateOrder = detectDateOrder(body.map((row) => text(row[columns.date])));
  if (dateOrder === 'DMY') warnings.push('Dates were read as day/month/year.');

  // Collect signed amounts first so we can decide on the sign convention.
  type Draft = { date: string; description: string; signed: number; explicit: boolean };
  const drafts: Draft[] = [];
  let skippedRows = 0;

  for (const row of body) {
    const date = parseDate(row[columns.date], dateOrder);
    const description = cleanDescription(row[columns.description]);
    if (!date || !description) { skippedRows += 1; continue; }

    let signed: number | null = null;
    let explicit = false;
    if (columns.debit !== undefined || columns.credit !== undefined) {
      const debit = columns.debit !== undefined ? parseAmount(row[columns.debit]) : null;
      const credit = columns.credit !== undefined ? parseAmount(row[columns.credit]) : null;
      if (debit) signed = -Math.abs(debit);
      else if (credit) signed = Math.abs(credit);
      else if (columns.amount !== undefined) signed = parseAmount(row[columns.amount]);
      explicit = Boolean(debit || credit);
    } else if (columns.amount !== undefined) {
      signed = parseAmount(row[columns.amount]);
      if (signed !== null && columns.direction !== undefined) {
        const dir = text(row[columns.direction]).toLowerCase();
        if (/^(dr|debit|d|withdrawal|purchase|sale)/.test(dir)) { signed = -Math.abs(signed); explicit = true; }
        else if (/^(cr|credit|c|deposit|refund|payment)/.test(dir)) { signed = Math.abs(signed); explicit = true; }
      }
    }

    if (signed === null || signed === 0) { skippedRows += 1; continue; }
    drafts.push({ date, description, signed, explicit });
  }

  // Credit-card exports often list purchases as positive numbers. If nearly
  // everything is positive and nothing told us the direction, flip it.
  const implicit = drafts.filter((draft) => !draft.explicit);
  const positiveShare = implicit.length ? implicit.filter((d) => d.signed > 0).length / implicit.length : 0;
  const positiveIsExpense = implicit.length >= 3 && positiveShare >= 0.7;
  if (positiveIsExpense) {
    warnings.push('Most amounts were positive, so positive values were treated as spending (credit-card style). Use "Flip income/expense" in the preview if this is wrong.');
  }

  const rows: ParsedRow[] = drafts.map((draft) => {
    let isExpense = draft.explicit || !positiveIsExpense ? draft.signed < 0 : draft.signed > 0;
    if (!draft.explicit && positiveIsExpense && INCOME_HINT.test(draft.description)) isExpense = false;
    return {
      date: draft.date,
      description: draft.description,
      amount: Math.abs(draft.signed),
      type: isExpense ? 'EXPENSE' : 'INCOME',
    };
  });

  return { rows, warnings, skippedRows };
};
