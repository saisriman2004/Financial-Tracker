import { describe, expect, it } from 'vitest';
import { parsePdfLines, readCsv } from '../readers';

describe('readCsv', () => {
  it('parses a CSV export with a BOM and quoted fields', () => {
    const csv = '﻿Date,Description,Amount\n12/01/2026,"PAYROLL, ACME",3000\n12/02/2026,TRADER JOES,-55.30\n';
    const result = readCsv(Buffer.from(csv));
    expect(result.fileType).toBe('CSV');
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]).toMatchObject({ description: 'PAYROLL, ACME', type: 'INCOME', amount: 3000 });
  });
});

describe('parsePdfLines', () => {
  it('extracts transaction lines and ignores balances and totals', () => {
    const page = [
      'Date Description Amount Balance',
      '11/02/2026 WHOLE FOODS MARKET #1023 84.12 915.88',
      '11/03/2026 NETFLIX.COM 15.49 900.39',
      '11/05/2026 UBER *TRIP 8XK2 23.10 877.29',
      '11/10/2026 PAYMENT THANK YOU -500.00 1377.29',
      'Total purchases 163.71',
    ].join('\n');
    const result = parsePdfLines([page]);
    expect(result.rows.map((r) => [r.description, r.amount, r.type])).toEqual([
      ['WHOLE FOODS MARKET #1023', 84.12, 'EXPENSE'],
      ['NETFLIX.COM', 15.49, 'EXPENSE'],
      ['UBER *TRIP 8XK2', 23.1, 'EXPENSE'],
      ['PAYMENT THANK YOU', 500, 'INCOME'],
    ]);
  });

  it('explains what to do when nothing looks like a transaction', () => {
    expect(() => parsePdfLines(['Hello world'])).toThrow(/CSV\/Excel/);
  });
});

describe('chunkPages', async () => {
  const { chunkPages } = await import('../../ai/pdfExtractor');
  it('keeps small statements in one chunk and splits large ones', () => {
    expect(chunkPages(['a', 'b'])).toHaveLength(1);
    const chunks = chunkPages(['x'.repeat(30), 'y'.repeat(30)], 40);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.join('').replace(/[^xy]/g, '')).toHaveLength(60);
  });
});
