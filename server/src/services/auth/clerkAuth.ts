// Clerk sign-in: verifies Clerk session tokens and maps each Clerk account to
// one row in our User table, so all existing data and relations keep working.
import { createClerkClient, verifyToken } from '@clerk/backend';
import jwt from 'jsonwebtoken';
import { prisma } from '../../prisma/client';
import { getAllowedOrigins, getClerkSecretKey, isProduction } from '../../utils/env';

export type AppUser = { id: string; name: string; email: string };

const userSelect = { id: true, name: true, email: true } as const;

/** Clerk session tokens are RS256 JWTs; our legacy tokens are HS256. */
export const looksLikeClerkToken = (token: string) => {
  const decoded = jwt.decode(token, { complete: true });
  return decoded?.header?.alg === 'RS256';
};

const authorizedParties = () => {
  const origins = getAllowedOrigins();
  if (!isProduction) origins.push('http://localhost:5173', 'http://127.0.0.1:5173');
  return origins.length ? origins : undefined;
};

/** Returns the Clerk user id (`sub`) for a valid session token, otherwise throws. */
export const verifyClerkSession = async (token: string) => {
  const payload = await verifyToken(token, {
    secretKey: getClerkSecretKey(),
    authorizedParties: authorizedParties(),
  });
  if (!payload.sub) throw new Error('Clerk token has no subject');
  return payload.sub;
};

type ClerkProfile = { email: string; emailVerified: boolean; name: string };

let clerkClient: ReturnType<typeof createClerkClient> | null = null;

const fetchClerkProfile = async (clerkId: string): Promise<ClerkProfile> => {
  clerkClient ??= createClerkClient({ secretKey: getClerkSecretKey() });
  const user = await clerkClient.users.getUser(clerkId);
  const primary =
    user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId) ?? user.emailAddresses[0];
  if (!primary) throw new Error('Clerk account has no email address');
  const email = primary.emailAddress.trim().toLowerCase();
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || email.split('@')[0];
  return { email, emailVerified: primary.verification?.status === 'verified', name };
};

/**
 * Find the app user for a Clerk account. On first sign-in an existing account
 * with the same *verified* email is linked (so its data carries over);
 * otherwise a new user is created.
 */
export const resolveClerkUser = async (
  clerkId: string,
  loadProfile: (id: string) => Promise<ClerkProfile> = fetchClerkProfile,
): Promise<AppUser> => {
  const linked = await prisma.user.findUnique({ where: { clerkId }, select: userSelect });
  if (linked) return linked;

  const profile = await loadProfile(clerkId);
  const existing = await prisma.user.findUnique({ where: { email: profile.email } });

  if (existing) {
    if (existing.clerkId && existing.clerkId !== clerkId) {
      throw new Error('This email is already linked to a different sign-in account');
    }
    if (!profile.emailVerified) {
      throw new Error('Verify your email address to access your existing account');
    }
    return prisma.user.update({ where: { id: existing.id }, data: { clerkId }, select: userSelect });
  }

  try {
    return await prisma.user.create({
      data: { clerkId, email: profile.email, name: profile.name },
      select: userSelect,
    });
  } catch (error) {
    // Two first requests raced; the other one created the user.
    if ((error as { code?: string }).code === 'P2002') {
      const user = await prisma.user.findUnique({ where: { clerkId }, select: userSelect });
      if (user) return user;
    }
    throw error;
  }
};
