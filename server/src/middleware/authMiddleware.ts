import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma/client';
import { getJwtSecret, isClerkEnabled } from '../utils/env';
import { looksLikeClerkToken, resolveClerkUser, verifyClerkSession } from '../services/auth/clerkAuth';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

/**
 * Accepts either a Clerk session token (normal sign-in) or one of our own
 * JWTs (the demo account, and every account when Clerk is not configured).
 */
export const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  const token = header.slice('Bearer '.length).trim();

  if (isClerkEnabled() && looksLikeClerkToken(token)) {
    let clerkId: string;
    try {
      clerkId = await verifyClerkSession(token);
    } catch {
      return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
    }
    try {
      req.user = await resolveClerkUser(clerkId);
      return next();
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (/verify your email|already linked/i.test(message)) {
        return res.status(403).json({ message });
      }
      console.error('[auth] Could not load Clerk user', error);
      return res.status(503).json({ message: 'Sign-in is temporarily unavailable. Please try again.' });
    }
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as { id: string };
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, email: true },
    });
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};
