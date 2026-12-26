import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('account settings', () => {
  let token = '';
  const email = `account-${Date.now()}@example.com`;
  const auth = () => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Account Tester', email, password: 'password123' });
    token = res.body.token;
    await request(app).post('/api/transactions').set(auth()).send({ type: 'EXPENSE', amount: 12, category: 'Food', date: '2026-12-01' });
  });

  it('returns profile details and default alert preferences', async () => {
    const { body } = await request(app).get('/api/auth/me').set(auth());
    expect(body).toMatchObject({ name: 'Account Tester', email, authProvider: 'password', isDemo: false, canChangePassword: true });
    expect(body.notificationPrefs).toEqual({ budget: true, anomaly: true, bills: true, goals: true });
  });

  it('saves the name and alert preferences', async () => {
    expect((await request(app).patch('/api/auth/me').set(auth()).send({ name: 'Sam Saver' })).body.name).toBe('Sam Saver');
    expect((await request(app).patch('/api/auth/me').set(auth()).send({ name: 'x' })).status).toBe(400);
    const prefs = { budget: true, anomaly: false, bills: true, goals: false };
    expect((await request(app).put('/api/auth/me/preferences').set(auth()).send(prefs)).status).toBe(200);
    expect((await request(app).get('/api/auth/me').set(auth())).body.notificationPrefs).toEqual(prefs);
  });

  it('changes the password only with the current one', async () => {
    const wrong = await request(app).post('/api/auth/password').set(auth()).send({ currentPassword: 'nope', newPassword: 'newpassword1' });
    expect(wrong.status).toBe(400);
    const ok = await request(app).post('/api/auth/password').set(auth()).send({ currentPassword: 'password123', newPassword: 'newpassword1' });
    expect(ok.status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ email, password: 'newpassword1' })).status).toBe(200);
  });

  it('exports all data', async () => {
    const res = await request(app).get('/api/auth/export').set(auth());
    expect(res.headers['content-disposition']).toMatch(/fintrack-export/);
    expect(res.body.transactions).toHaveLength(1);
    expect(res.body.profile.email).toBe(email);
  });

  it('serves notifications', async () => {
    const res = await request(app).get('/api/notifications').set(auth());
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('deletes the account and its data after confirmation', async () => {
    expect((await request(app).delete('/api/auth/me').set(auth()).send({})).status).toBe(400);
    expect((await request(app).delete('/api/auth/me').set(auth()).send({ confirm: 'DELETE' })).status).toBe(200);
    expect((await request(app).get('/api/auth/me').set(auth())).status).toBe(401);
  });
});
