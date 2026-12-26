import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('budgets', () => {
  let token = '';
  const auth = () => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Budget Tester', email: `budgets-${Date.now()}@example.com`, password: 'password123' });
    token = res.body.token;
  });

  it('allows only one budget per category per month', async () => {
    const body = { category: 'Food', limitAmount: 300, month: 12, year: 2026 };
    expect((await request(app).post('/api/budgets').set(auth()).send(body)).status).toBe(201);
    const second = await request(app).post('/api/budgets').set(auth()).send({ ...body, limitAmount: 500 });
    expect(second.status).toBe(409);
    expect(second.body.message).toMatch(/already have a Food budget/);
    // The same category in another month is fine.
    expect((await request(app).post('/api/budgets').set(auth()).send({ ...body, month: 11 })).status).toBe(201);
  });

  it('refuses to rename a budget into a duplicate', async () => {
    const rent = await request(app).post('/api/budgets').set(auth()).send({ category: 'Rent', limitAmount: 1000, month: 12, year: 2026 });
    const res = await request(app).put(`/api/budgets/${rent.body.id}`).set(auth()).send({ category: 'Food' });
    expect(res.status).toBe(409);
  });

  it('rejects impossible months', async () => {
    const res = await request(app).post('/api/budgets').set(auth()).send({ category: 'Fun', limitAmount: 50, month: 13, year: 2026 });
    expect(res.status).toBe(400);
  });
});
