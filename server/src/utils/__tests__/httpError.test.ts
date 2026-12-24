import { afterEach, describe, expect, it, vi } from 'vitest';
import { publicErrorMessage } from '../httpError';

describe('publicErrorMessage', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('never exposes database errors', () => {
    const prismaError = Object.assign(new Error('The column `Transaction.merchant` does not exist'), {
      name: 'PrismaClientKnownRequestError',
    });
    expect(publicErrorMessage(prismaError)).not.toMatch(/merchant/);
    expect(publicErrorMessage(prismaError)).toMatch(/could not reach your data/i);
  });

  it('hides internal messages in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(publicErrorMessage(new Error('secret detail'), 'Import failed')).toBe('Import failed');
  });

  it('keeps messages outside production for debugging', () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect(publicErrorMessage(new Error('boom'))).toBe('boom');
  });
});
