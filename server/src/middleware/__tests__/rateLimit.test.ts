import { describe, expect, it, vi } from 'vitest';
import type { Response } from 'express';
import { perUserRateLimit } from '../rateLimit';
import type { AuthRequest } from '../authMiddleware';

const call = (limit: ReturnType<typeof perUserRateLimit>, req: Partial<AuthRequest>) => {
  const res = { setHeader: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn() } as unknown as Response;
  const next = vi.fn();
  limit(req as AuthRequest, res, next);
  return { allowed: next.mock.calls.length === 1, res };
};

describe('perUserRateLimit', () => {
  it('limits each account separately', () => {
    const limit = perUserRateLimit({ windowMs: 60_000, max: 2, name: 'test' });
    const alice = { user: { id: 'a', name: 'A', email: 'a@x.com' }, ip: '1.1.1.1' };
    expect(call(limit, alice).allowed).toBe(true);
    expect(call(limit, alice).allowed).toBe(true);
    const third = call(limit, alice);
    expect(third.allowed).toBe(false);
    expect(third.res.status).toHaveBeenCalledWith(429);
    expect(call(limit, { user: { id: 'b', name: 'B', email: 'b@x.com' }, ip: '1.1.1.1' }).allowed).toBe(true);
  });

  it('gives each demo visitor their own, smaller allowance', () => {
    const limit = perUserRateLimit({ windowMs: 60_000, max: 5, demoMax: 1, name: 'test' });
    const demo = (ip: string) => ({ user: { id: 'demo', name: 'Demo', email: 'demo@fintrack.com' }, ip });
    expect(call(limit, demo('2.2.2.2')).allowed).toBe(true);
    expect(call(limit, demo('2.2.2.2')).allowed).toBe(false);
    expect(call(limit, demo('3.3.3.3')).allowed).toBe(true);
  });
});
