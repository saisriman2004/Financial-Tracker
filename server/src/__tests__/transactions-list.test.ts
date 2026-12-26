import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('transaction list: pages, search and filters', () => {
  let token = '';
  const get = (query: string) => request(app).get(`/api/transactions?${query}`).set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'List Tester', email: `list-${Date.now()}@example.com`, password: 'password123' });
    token = res.body.token;
    const add = (body: object) => request(app).post('/api/transactions').set('Authorization', `Bearer ${token}`).send(body);
    for (let day = 1; day <= 12; day++) {
      await add({ type: 'EXPENSE', amount: day, category: 'Food', description: `Coffee ${day}`, date: `2026-11-${String(day).padStart(2, '0')}` });
    }
    await add({ type: 'INCOME', amount: 5000, category: 'Salary', description: 'Acme Payroll', date: '2026-11-15' });
    await add({ type: 'EXPENSE', amount: 700, category: 'Transfers', description: 'To savings', date: '2026-11-16' });
  });

  it('pages through results newest first', async () => {
    const first = (await get('page=1&pageSize=5')).body;
    expect(first).toMatchObject({ total: 14, page: 1, pageSize: 5, totalPages: 3 });
    expect(first.items.map((t: { description: string }) => t.description)).toEqual(['To savings', 'Acme Payroll', 'Coffee 12', 'Coffee 11', 'Coffee 10']);
    expect((await get('page=3&pageSize=5')).body.items).toHaveLength(4);
  });

  it('searches description case-insensitively', async () => {
    const { body } = await get('page=1&search=payroll');
    expect(body.total).toBe(1);
    expect(body.items[0].amount).toBe(5000);
  });

  it('filters by type, category and an inclusive date range', async () => {
    expect((await get('page=1&type=INCOME')).body.total).toBe(1);
    expect((await get('page=1&category=Food')).body.total).toBe(12);
    expect((await get('page=1&from=2026-11-03&to=2026-11-05')).body.total).toBe(3);
  });

  it('sorts by amount and reports totals for all matches, transfers excluded', async () => {
    const { body } = await get('page=1&pageSize=2&sort=amount_desc');
    expect(body.items.map((t: { amount: number }) => t.amount)).toEqual([5000, 700]);
    expect(body.totals).toEqual({ income: 5000, expenses: 78 });
  });

  it('still returns the plain list without a page (for charts)', async () => {
    const { body } = await get('');
    expect(Array.isArray(body)).toBe(true);
    expect(body).toHaveLength(14);
  });

  it('rejects bad filters', async () => {
    expect((await get('page=1&from=yesterday')).status).toBe(400);
  });
});
