import { NextFunction, Response } from 'express';
import { AuthRequest } from './authMiddleware';

/**
 * Minimal per-user fixed-window rate limiter (in memory). Protects paid AI
 * endpoints from runaway clients. Use after `protect` so req.user is set.
 */
export const perUserRateLimit = (options: { windowMs: number; max: number; name: string }) => {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const key = req.user?.id ?? req.ip ?? 'anonymous';
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + options.windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > options.max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({ message: `Too many ${options.name} requests. Try again in ${retryAfter}s.` });
    }
    return next();
  };
};
