import { Response } from 'express';

const GENERIC = 'Something went wrong on our side. Please try again.';
const DATABASE = 'We could not reach your data right now. Please try again in a moment.';

const isDatabaseError = (error: unknown) => {
  const name = (error as { name?: string } | null)?.name ?? '';
  return name.startsWith('PrismaClient');
};

/**
 * Message safe to show a user for an unexpected (5xx) error. Database and other
 * internal errors are logged in full but never sent to the browser in production.
 */
export const publicErrorMessage = (error: unknown, fallback = GENERIC) => {
  if (isDatabaseError(error)) return DATABASE;
  if (process.env.NODE_ENV === 'production') return fallback;
  return error instanceof Error && error.message ? error.message : fallback;
};

export const sendServerError = (res: Response, error: unknown, fallback = GENERIC) => {
  console.error(`[api] ${res.req?.method ?? ''} ${res.req?.originalUrl ?? ''}`, error);
  return res.status(500).json({ message: publicErrorMessage(error, fallback) });
};
