import { describe, expect, it } from 'vitest';
import { migrationDatabaseUrl, shouldAutoMigrate } from '../migrate';

describe('migrationDatabaseUrl', () => {
  it('uses the direct Neon host instead of the pooler', () => {
    const url = migrationDatabaseUrl({
      DATABASE_URL: 'postgresql://u:p@ep-cool-name-123-pooler.us-east-2.aws.neon.tech/db?sslmode=require&pgbouncer=true',
    });
    expect(url).toBe('postgresql://u:p@ep-cool-name-123.us-east-2.aws.neon.tech/db?sslmode=require');
  });

  it('prefers DIRECT_URL and leaves other hosts alone', () => {
    expect(migrationDatabaseUrl({ DATABASE_URL: 'postgresql://a@x/db', DIRECT_URL: 'postgresql://b@y/db' })).toBe('postgresql://b@y/db');
    expect(migrationDatabaseUrl({ DATABASE_URL: 'postgresql://u@localhost:5432/db' })).toBe('postgresql://u@localhost:5432/db');
  });
});

describe('shouldAutoMigrate', () => {
  it('runs in production unless disabled', () => {
    const keep = { ...process.env };
    process.env.NODE_ENV = 'production';
    delete process.env.AUTO_MIGRATE;
    expect(shouldAutoMigrate()).toBe(true);
    process.env.AUTO_MIGRATE = 'false';
    expect(shouldAutoMigrate()).toBe(false);
    process.env = keep;
  });
});
