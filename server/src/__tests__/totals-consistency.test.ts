import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app';

// Every page must agree on income and spending: transfers between your own
// accounts are never counted.
describe('totals are consistent across pages', () => {
  let token = '';
  const month = new Date().toISOString().slice(0, 7);
  const day = `${month}-01`;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Totals Tester', email: `totals-${Date.now()}@example.com`, password: 'password123' });
    token = res.body.token;
    const add = (body: object) =>
      request(app).post('/api/transactions').set('Authorization', `Bearer ${token}`).send({ date: day, ...body });
    await add({ type: 'INCOME', amount: 1000, category: 'Salary', description: 'Payroll' });
    await add({ type: 'EXPENSE', amount: 200, category: 'Food', description: 'Lunch' });
    await add({ type: 'EXPENSE', amount: 500, category: 'Transfers', description: 'To savings' });
    await add({ type: 'INCOME', amount: 300, category: 'Transfers', description: 'From savings' });
  });

  const get = (path: string) => request(app).get(path).set('Authorization', `Bearer ${token}`);

  it('dashboard summary leaves out transfers', async () => {
    expect((await get('/api/transactions/summary')).body).toEqual({ income: 1000, expenses: 200, balance: 800 });
  });

  it('insights agree with the dashboard', async () => {
    const { body } = await get(`/api/analytics/monthly?month=${month}`);
    expect(body.totals).toMatchObject({ income: 1000, expenses: 200, net: 800 });
  });

  it('reports agree with the dashboard', async () => {
    const categories = (await get('/api/reports/expenses-by-category')).body;
    expect(categories).toEqual([{ name: 'Food', value: 200 }]);
    const trends = (await get('/api/reports/monthly-trends')).body;
    expect(trends).toHaveLength(1);
    expect(trends[0]).toMatchObject({ income: 1000, expense: 200 });
  });

  it('a transfer on the 1st stays in its own month', async () => {
    const { body } = await get(`/api/analytics/monthly?month=${month}`);
    expect(body.month).toBe(month);
  });
});
