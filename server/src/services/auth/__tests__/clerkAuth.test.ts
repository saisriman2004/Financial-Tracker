import { beforeEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';

const db = vi.hoisted(() => ({
  findUnique: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
}));
vi.mock('../../../prisma/client', () => ({ prisma: { user: db } }));

import { looksLikeClerkToken, resolveClerkUser } from '../clerkAuth';

const profile = (over: Partial<{ email: string; emailVerified: boolean; name: string }> = {}) =>
  vi.fn().mockResolvedValue({ email: 'sam@example.com', emailVerified: true, name: 'Sam', ...over });

describe('looksLikeClerkToken', () => {
  it('tells our HS256 tokens apart from RS256 Clerk tokens', () => {
    expect(looksLikeClerkToken(jwt.sign({ id: 'u1' }, 'secret'))).toBe(false);
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'k' })).toString('base64url');
    const body = Buffer.from(JSON.stringify({ sub: 'user_1' })).toString('base64url');
    expect(looksLikeClerkToken(`${header}.${body}.sig`)).toBe(true);
    expect(looksLikeClerkToken('not-a-token')).toBe(false);
  });
});

describe('resolveClerkUser', () => {
  beforeEach(() => vi.resetAllMocks());

  it('returns an already linked user without calling Clerk', async () => {
    db.findUnique.mockResolvedValueOnce({ id: 'u1', name: 'Sam', email: 'sam@example.com' });
    const load = profile();
    await expect(resolveClerkUser('user_1', load)).resolves.toMatchObject({ id: 'u1' });
    expect(load).not.toHaveBeenCalled();
  });

  it('links an existing account when the Clerk email is verified', async () => {
    db.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'u1', clerkId: null });
    db.update.mockResolvedValue({ id: 'u1', name: 'Sam', email: 'sam@example.com' });
    await resolveClerkUser('user_1', profile());
    expect(db.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'u1' }, data: { clerkId: 'user_1' } }));
  });

  it('refuses to link an existing account to an unverified email', async () => {
    db.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'u1', clerkId: null });
    await expect(resolveClerkUser('user_1', profile({ emailVerified: false }))).rejects.toThrow(/verify your email/i);
    expect(db.update).not.toHaveBeenCalled();
  });

  it('refuses to take over an account linked to another Clerk user', async () => {
    db.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'u1', clerkId: 'user_other' });
    await expect(resolveClerkUser('user_1', profile())).rejects.toThrow(/already linked/i);
  });

  it('creates a new user on first sign-in', async () => {
    db.findUnique.mockResolvedValue(null);
    db.create.mockResolvedValue({ id: 'u2', name: 'Sam', email: 'sam@example.com' });
    await resolveClerkUser('user_1', profile());
    expect(db.create).toHaveBeenCalledWith(expect.objectContaining({ data: { clerkId: 'user_1', email: 'sam@example.com', name: 'Sam' } }));
  });
});
