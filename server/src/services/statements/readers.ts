import Papa from 'papaparse';
import { parseTable } from './tabular';
import { ParsedStatement } from './types';
import { parseDate, parseAmount, cleanDescription } from './normalize';

export const readCsv = (buffer: Buffer): ParsedStatement => {
  const content = buffer.toString('utf8').replace(/^﻿/, '');
  const result = Papa.parse<string[]>(content, { skipEmptyLines: 'greedy' });
  const { rows, warnings, skippedRows } = parseTable(result.data);
  return { rows, warnings, skippedRows, fileType: 'CSV' };
};

export const readXlsx = async (buffer: Buffer): Promise<ParsedStatement> => {
  // read-excel-file is ESM-only; load it dynamically from this CommonJS module.
  const { default: readXlsxFile } = await import('read-excel-file/node');
  const sheets = await readXlsxFile(buffer);
  let lastError: unknown = null;
  for (const sheet of sheets) {
    try {
      const { rows, warnings, skippedRows } = parseTable(sheet.data);
      if (rows.length === 0) continue;
      if (sheets.length > 1) warnings.push(`Read transactions from sheet "${sheet.sheet}".`);
      return { rows, warnings, skippedRows, fileType: 'XLSX' };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('No transactions found in this spreadsheet.');
};

/** Extract plain text from each PDF page (unpdf is ESM-only, so load it dynamically). */
export const extractPdfText = async (buffer: Buffer): Promise<string[]> => {
  const { extractText, getDocumentProxy } = await import('unpdf');
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text } = await extractText(pdf, { mergePages: false });
  return text;
};

const LINE_PATTERN =
  /^(\d{1,4}[/.\-]\d{1,2}(?:[/.\-]\d{2,4})?|\d{1,2}\s[A-Za-z]{3,9}(?:\s\d{2,4})?|[A-Za-z]{3}\s\d{1,2}(?:,?\s\d{4})?)\s+(.+?)\s+(\(?-?[$€£₹]?[\d,]+\.\d{2}\)?(?:\s?(?:CR|DR))?)(?:\s+[$€£₹]?-?[\d,]+\.\d{2})?$/i;

/**
 * Best-effort PDF parsing without AI: look for lines shaped like
 * "<date> <description> <amount> [balance]". Used when no API key is set.
 */
export const parsePdfLines = (pages: string[]): ParsedStatement => {
  const grid: string[][] = [['Date', 'Description', 'Amount']];
  let candidateLines = 0;
  const fallbackYear = new Date().getFullYear();

  for (const line of pages.join('\n').split(/\n/)) {
    const match = line.trim().match(LINE_PATTERN);
    if (!match) continue;
    candidateLines += 1;
    let date = match[1];
    // Many card statements omit the year ("12/05" or "Dec 05").
    if (!parseDate(date) && parseDate(`${date} ${fallbackYear}`)) date = `${date} ${fallbackYear}`;
    if (/^\d{1,2}[/.\-]\d{1,2}$/.test(date)) date = `${date}/${fallbackYear}`;
    if (parseAmount(match[3]) === null || !cleanDescription(match[2])) continue;
    grid.push([date, match[2], match[3]]);
  }

  if (grid.length === 1) {
    throw new Error(
      'Could not find transactions in this PDF. Try a CSV/Excel export, or configure OPENAI_API_KEY so AI can read the statement.',
    );
  }
  const { rows, warnings, skippedRows } = parseTable(grid);
  warnings.push('PDF parsed with basic pattern matching (AI not configured). Please review rows carefully.');
  return { rows, warnings, skippedRows: skippedRows + Math.max(0, candidateLines - rows.length), fileType: 'PDF' };
};
