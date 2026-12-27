import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { detectFileType, parseStatement } from '../services/statements';
import { findDuplicates } from '../services/statements/duplicates';
import { categorizeForUser, learnCategory } from '../services/categorization';
import { isAIEnabled } from '../utils/env';
import { DEMO_EMAIL } from '../services/demo/demoAccount';
import { sendServerError } from '../utils/httpError';

const MAX_ROWS = 5000;

/** POST /api/imports/preview — parse + categorize an uploaded statement without saving. */
export const previewImport = async (req: AuthRequest, res: Response) => {
  const file = req.file;
  if (!file) return res.status(400).json({ message: 'Attach a statement file (CSV, XLSX or PDF).' });
  if (!detectFileType(file.originalname)) {
    return res.status(400).json({ message: 'Unsupported file type. Upload a CSV, XLSX or PDF statement.' });
  }

  let parsed;
  try {
    parsed = await parseStatement(file.buffer, file.originalname);
  } catch (error) {
    return res.status(422).json({ message: error instanceof Error ? error.message : 'Could not read this statement.' });
  }

  if (parsed.rows.length === 0) {
    return res.status(422).json({ message: 'No transactions were found in this statement.' });
  }
  if (parsed.rows.length > MAX_ROWS) {
    return res.status(422).json({ message: `This statement has ${parsed.rows.length} rows; the limit is ${MAX_ROWS}. Split it into smaller files.` });
  }

  try {
    const userId = req.user!.id;
    // The public demo account never spends OpenAI credits on uploads.
    const isDemo = req.user!.email === DEMO_EMAIL;
    const { rows, aiUsed, aiError } = await categorizeForUser(userId, parsed.rows, { allowAI: !isDemo });

    const dates = rows.map((r) => r.date).sort();
    const existing = await prisma.transaction.findMany({
      where: { userId, date: { gte: new Date(dates[0]), lte: new Date(`${dates[dates.length - 1]}T23:59:59.999Z`) } },
      select: { date: true, amount: true, type: true, description: true },
    });
    const duplicates = findDuplicates(rows, existing);

    const warnings = [...parsed.warnings];
    if (!isAIEnabled()) warnings.push('AI is not configured, so categories come from your rules and keyword matching.');
    else if (isDemo) warnings.push('The demo account uses rules and keyword matching. Create a free account for AI categorization.');
    if (aiError) warnings.push(`AI categorization failed (${aiError}); keyword matching was used instead.`);

    res.status(200).json({
      fileName: file.originalname,
      fileType: parsed.fileType,
      warnings,
      skippedRows: parsed.skippedRows,
      aiUsed,
      rows: rows.map((row, index) => ({
        ...row,
        id: `row-${index}`,
        duplicate: duplicates[index],
        suggestedCategory: row.category,
      })),
    });
  } catch (error) {
    sendServerError(res, error, 'Import preview failed');
  }
};

const commitSchema = z.object({
  fileName: z.string().min(1).max(255),
  fileType: z.enum(['CSV', 'XLSX', 'PDF']),
  learn: z.boolean().optional().default(true),
  rows: z
    .array(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        description: z.string().min(1).max(500),
        merchant: z.string().max(200).optional().nullable(),
        amount: z.number().positive().finite(),
        type: z.enum(['INCOME', 'EXPENSE']),
        category: z.string().min(1).max(60),
        suggestedCategory: z.string().max(60).optional().nullable(),
        categorySource: z.enum(['USER', 'RULE', 'AI', 'KEYWORD']).optional(),
        isRecurring: z.boolean().optional(),
      }),
    )
    .min(1)
    .max(MAX_ROWS),
});

/** POST /api/imports/commit — save reviewed rows and learn from category corrections. */
export const commitImport = async (req: AuthRequest, res: Response) => {
  const parsed = commitSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid import payload', issues: parsed.error.issues.slice(0, 5) });
  }
  const { fileName, fileType, rows, learn } = parsed.data;
  const userId = req.user!.id;

  try {
    const batch = await prisma.$transaction(async (tx) => {
      const created = await tx.importBatch.create({
        data: { userId, fileName, fileType, rowCount: rows.length },
      });
      await tx.transaction.createMany({
        data: rows.map((row) => {
          const corrected = Boolean(row.suggestedCategory) && row.suggestedCategory !== row.category;
          return {
            userId,
            importBatchId: created.id,
            source: 'IMPORT',
            type: row.type,
            amount: row.amount,
            category: row.category,
            description: row.description,
            merchant: row.merchant || null,
            date: new Date(row.date),
            isRecurring: row.isRecurring ?? false,
            categorySource: corrected ? 'USER' : row.categorySource ?? 'AI',
          };
        }),
      });
      return created;
    });

    // Personalization: every correction becomes a rule for next time.
    let learned = 0;
    if (learn) {
      const corrections = new Map<string, { description: string; category: string }>();
      for (const row of rows) {
        if (row.suggestedCategory && row.suggestedCategory !== row.category) {
          corrections.set(row.description, { description: row.description, category: row.category });
        }
      }
      for (const correction of corrections.values()) {
        await learnCategory(userId, correction.description, correction.category);
        learned += 1;
      }
    }

    res.status(201).json({ batchId: batch.id, imported: rows.length, rulesLearned: learned });
  } catch (error) {
    sendServerError(res, error, 'Import failed');
  }
};

/** GET /api/imports — the user's previous imports. */
export const listImports = async (req: AuthRequest, res: Response) => {
  try {
    const batches = await prisma.importBatch.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { _count: { select: { transactions: true } } },
    });
    res.status(200).json(
      batches.map(({ _count, ...batch }) => ({ ...batch, remainingTransactions: _count.transactions })),
    );
  } catch (error) {
    sendServerError(res, error, 'Failed to load imports');
  }
};

/** DELETE /api/imports/:id — undo an import (removes its transactions). */
export const deleteImport = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const batch = await prisma.importBatch.findFirst({ where: { id, userId: req.user!.id } });
    if (!batch) return res.status(404).json({ message: 'Import not found' });

    const [deleted] = await prisma.$transaction([
      prisma.transaction.deleteMany({ where: { importBatchId: id, userId: req.user!.id } }),
      prisma.importBatch.delete({ where: { id } }),
    ]);
    res.status(200).json({ id, deletedTransactions: deleted.count });
  } catch (error) {
    sendServerError(res, error, 'Failed to undo import');
  }
};
