import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../app';
import { prisma } from '../prisma/client';

// These tests exercise the real API without OpenAI (rule/keyword categorization).
delete process.env.OPENAI_API_KEY;

const email = `import-test-${Date.now()}@example.com`;
let token = '';
let batchId = '';

const auth = () => ({ Authorization: `Bearer ${token}` });

const statement = [
  'Date,Description,Amount',
  '11/01/2026,PAYROLL ACME CORP,4000.00',
  '11/03/2026,SQ *BLUE BOTTLE COFFEE,-6.50',
  '11/05/2026,WHOLE FOODS MARKET #1023,-84.12',
  '11/07/2026,NETFLIX.COM,-15.49',
  '12/01/2026,PAYROLL ACME CORP,4000.00',
  '12/03/2026,SQ *BLUE BOTTLE COFFEE,-7.25',
  '12/07/2026,NETFLIX.COM,-15.49',
].join('\n');

const preview = (csv: string, name = 'statement.csv') =>
  request(app).post('/api/imports/preview').set(auth()).attach('file', Buffer.from(csv), name);

beforeAll(async () => {
  const res = await request(app).post('/api/auth/register').send({ name: 'Import Tester', email, password: 'password123' });
  token = res.body.token;
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
});

describe('statement import, personalization and analytics', () => {
  it('rejects unsupported files', async () => {
    const res = await request(app).post('/api/imports/preview').set(auth()).attach('file', Buffer.from('x'), 'notes.txt');
    expect(res.status).toBe(400);
  });

  it('previews a CSV statement with categories and no duplicates', async () => {
    const res = await preview(statement).expect(200);
    expect(res.body.fileType).toBe('CSV');
    expect(res.body.aiUsed).toBe(false);
    expect(res.body.rows).toHaveLength(7);
    const coffee = res.body.rows.find((r: { description: string }) => r.description.includes('BLUE BOTTLE'));
    expect(coffee).toMatchObject({ type: 'EXPENSE', category: 'Food', categorySource: 'KEYWORD', duplicate: false });
    const netflix = res.body.rows.find((r: { description: string }) => r.description === 'NETFLIX.COM');
    expect(netflix).toMatchObject({ category: 'Subscriptions', isRecurring: true });
  });

  it('commits reviewed rows and learns from a category correction', async () => {
    const { body } = await preview(statement);
    const rows = body.rows.map((r: { description: string; category: string }) =>
      r.description.includes('BLUE BOTTLE') ? { ...r, category: 'Coffee' } : r,
    );
    const res = await request(app)
      .post('/api/imports/commit')
      .set(auth())
      .send({ fileName: body.fileName, fileType: body.fileType, rows })
      .expect(201);
    expect(res.body).toMatchObject({ imported: 7, rulesLearned: 1 });
    batchId = res.body.batchId;

    const categories = await request(app).get('/api/categories').set(auth()).expect(200);
    expect(categories.body.custom).toContain('Coffee');
    expect(categories.body.rules[0]).toMatchObject({ merchantKey: 'blue bottle', category: 'Coffee' });
  });

  it('applies the learned rule and flags duplicates on the next import', async () => {
    const res = await preview(`${statement}\n12/15/2026,SQ *BLUE BOTTLE COFFEE SF,-5.00`).expect(200);
    const rows = res.body.rows as { description: string; category: string; categorySource: string; duplicate: boolean }[];
    expect(rows.filter((r) => r.duplicate)).toHaveLength(7);
    const fresh = rows.find((r) => !r.duplicate)!;
    expect(fresh).toMatchObject({ category: 'Coffee', categorySource: 'RULE' });
  });

  it('builds monthly analytics with comparisons', async () => {
    const months = await request(app).get('/api/analytics/months').set(auth()).expect(200);
    expect(months.body).toEqual(['2026-12', '2026-11']);

    const res = await request(app).get('/api/analytics/monthly?month=2026-12').set(auth()).expect(200);
    expect(res.body.totals).toMatchObject({ income: 4000, expenses: 22.74 });
    expect(res.body.previous.expenses).toBe(106.11);
    const coffee = res.body.categories.find((c: { category: string }) => c.category === 'Coffee');
    expect(coffee).toMatchObject({ amount: 7.25, previousAmount: 6.5 });
    expect(res.body.recurring.items.length).toBeGreaterThan(0);

    const drill = await request(app).get('/api/analytics/transactions?month=2026-12&category=Coffee').set(auth()).expect(200);
    expect(drill.body).toHaveLength(1);
  });

  it('learns from manual edits and can re-categorize similar transactions', async () => {
    const txns = await request(app).get('/api/transactions').set(auth()).expect(200);
    const netflix = txns.body.find((t: { description: string }) => t.description === 'NETFLIX.COM');
    const res = await request(app)
      .put(`/api/transactions/${netflix.id}`)
      .set(auth())
      .send({ category: 'Streaming', applyToSimilar: true })
      .expect(200);
    expect(res.body).toMatchObject({ category: 'Streaming', categorySource: 'USER', similarUpdated: 1 });
  });

  it('returns rule-based insights and reports AI as disabled without a key', async () => {
    const status = await request(app).get('/api/ai/status').set(auth()).expect(200);
    expect(status.body.enabled).toBe(false);

    const insights = await request(app).get('/api/ai/insights?month=2026-12').set(auth()).expect(200);
    expect(insights.body.generatedBy).toBe('RULES');
    expect(insights.body.insights.length).toBeGreaterThan(0);

    await request(app).post('/api/ai/chat').set(auth()).send({ messages: [{ role: 'user', content: 'hi' }] }).expect(503);
  });

  it('undoes an import', async () => {
    const res = await request(app).delete(`/api/imports/${batchId}`).set(auth()).expect(200);
    expect(res.body.deletedTransactions).toBe(7);
    const list = await request(app).get('/api/imports').set(auth()).expect(200);
    expect(list.body).toHaveLength(0);
  });

  it('keeps other users out of imports', async () => {
    await request(app).delete('/api/imports/not-mine').set(auth()).expect(404);
    await request(app).get('/api/imports').expect(401);
  });
});
