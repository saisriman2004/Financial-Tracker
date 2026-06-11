import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../app';
import { prisma } from '../prisma/client';

const email = `test-${Date.now()}@example.com`;
const password = 'password123';
let token = '';

beforeAll(async () => {
  await prisma.user.deleteMany({ where: { email } });
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
});

describe('auth and transactions', () => {
  it('registers a new user and returns auth state', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email, password })
      .expect(201);

    expect(response.body.email).toBe(email);
    expect(response.body.token).toEqual(expect.any(String));
    token = response.body.token;
  });

  it('logs in an existing user', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email, password })
      .expect(200);

    expect(response.body.token).toEqual(expect.any(String));
  });

  it('rejects protected routes without a token', async () => {
    await request(app).get('/api/transactions').expect(401);
  });

  it('starts a new user with an empty transaction summary', async () => {
    const response = await request(app)
      .get('/api/transactions/summary')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toEqual({ income: 0, expenses: 0, balance: 0 });
  });

  it('creates and returns user transactions', async () => {
    await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'INCOME',
        amount: 1200,
        category: 'Salary',
        description: 'Paycheck',
        date: '2026-06-11',
      })
      .expect(201);

    const response = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toMatchObject({
      type: 'INCOME',
      amount: 1200,
      category: 'Salary',
      description: 'Paycheck',
    });
  });

  it('updates the transaction summary from user data', async () => {
    const response = await request(app)
      .get('/api/transactions/summary')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toEqual({ income: 1200, expenses: 0, balance: 1200 });
  });

  it('rejects invalid transaction input', async () => {
    const response = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'EXPENSE',
        amount: 0,
        category: 'Food',
        date: '2026-06-11',
      })
      .expect(400);

    expect(response.body.message).toBe('Amount must be a positive number');
  });
});
