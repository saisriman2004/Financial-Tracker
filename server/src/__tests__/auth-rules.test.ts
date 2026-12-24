import { afterEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('auth rules', () => {
  afterEach(() => {
    process.env.CLERK_SECRET_KEY = '';
  });

  it('rejects short passwords on sign-up', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Short', email: `short-${Date.now()}@example.com`, password: 'abc' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/8/);
  });

  it('reports whether Clerk is enabled', async () => {
    expect((await request(app).get('/api/auth/config')).body).toEqual({ clerk: false });
    process.env.CLERK_SECRET_KEY = 'sk_test_example';
    expect((await request(app).get('/api/auth/config')).body).toEqual({ clerk: true });
  });

  it('sends real users to Clerk when it is enabled, but keeps the demo login', async () => {
    process.env.CLERK_SECRET_KEY = 'sk_test_example';
    const register = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'x@example.com', password: 'password123' });
    expect(register.status).toBe(403);

    const login = await request(app).post('/api/auth/login').send({ email: 'someone@example.com', password: 'password123' });
    expect(login.status).toBe(403);

    const demo = await request(app).post('/api/auth/login').send({ email: 'demo@fintrack.com', password: 'wrong-password' });
    expect(demo.status).toBe(401);
  });

  it('never returns success when the server fails', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com' });
    expect(res.status).toBe(401);
  });
});
