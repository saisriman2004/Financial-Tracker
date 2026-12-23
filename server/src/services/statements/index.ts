import path from 'path';
import { isAIEnabled } from '../../utils/env';
import { extractTransactionsFromPdfText } from '../ai/pdfExtractor';
import { extractPdfText, parsePdfLines, readCsv, readXlsx } from './readers';
import { ParsedStatement } from './types';

export * from './types';

export const SUPPORTED_EXTENSIONS = ['.csv', '.xlsx', '.pdf'];

export const detectFileType = (fileName: string): ParsedStatement['fileType'] | null => {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.csv') return 'CSV';
  if (ext === '.xlsx') return 'XLSX';
  if (ext === '.pdf') return 'PDF';
  return null;
};

/** Parse an uploaded statement of any supported format into transactions. */
export const parseStatement = async (buffer: Buffer, fileName: string): Promise<ParsedStatement> => {
  const fileType = detectFileType(fileName);
  if (fileType === 'CSV') return readCsv(buffer);
  if (fileType === 'XLSX') return readXlsx(buffer);
  if (fileType === 'PDF') {
    const pages = await extractPdfText(buffer);
    if (!pages.some((page) => page.trim())) {
      throw new Error('This PDF has no selectable text (it may be a scanned image). Please upload a CSV or Excel export instead.');
    }
    if (isAIEnabled()) {
      try {
        const rows = await extractTransactionsFromPdfText(pages);
        if (rows.length > 0) {
          return { rows, fileType, skippedRows: 0, warnings: ['Transactions were read from the PDF by AI. Please review before importing.'] };
        }
      } catch (error) {
        console.error('AI PDF extraction failed, falling back to pattern matching:', error);
      }
    }
    return parsePdfLines(pages);
  }
  throw new Error(`Unsupported file type. Upload one of: ${SUPPORTED_EXTENSIONS.join(', ')}`);
};
