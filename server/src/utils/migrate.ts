// Applies pending database migrations when the server starts, so a deploy can
// never run new code against an old database schema.
import { execFile } from 'child_process';
import path from 'path';

const BASELINE_MIGRATION = '20260611193000_init';

type PrismaResult = { ok: boolean; output: string };

const runPrisma = (args: string[]): Promise<PrismaResult> =>
  new Promise((resolve) => {
    const cli = require.resolve('prisma/build/index.js');
    const schema = path.join(__dirname, '..', '..', 'prisma', 'schema.prisma');
    execFile(
      process.execPath,
      [cli, ...args, '--schema', schema],
      { env: process.env, timeout: 120_000, maxBuffer: 10 * 1024 * 1024 },
      (error, stdout, stderr) => resolve({ ok: !error, output: `${stdout}\n${stderr}` }),
    );
  });

export const shouldAutoMigrate = () =>
  process.env.AUTO_MIGRATE === 'true' ||
  (process.env.NODE_ENV === 'production' && process.env.AUTO_MIGRATE !== 'false');

/**
 * Run `prisma migrate deploy`. Databases created earlier with `prisma db push`
 * have tables but no migration history (Prisma error P3005); in that case the
 * original schema is marked as applied (baselined) and only newer migrations run.
 */
export const runMigrations = async (): Promise<boolean> => {
  console.log('[migrate] Applying pending database migrations…');
  let result = await runPrisma(['migrate', 'deploy']);

  if (!result.ok && result.output.includes('P3005')) {
    console.log(`[migrate] Existing database without migration history; baselining ${BASELINE_MIGRATION}.`);
    const baseline = await runPrisma(['migrate', 'resolve', '--applied', BASELINE_MIGRATION]);
    if (!baseline.ok) {
      console.error('[migrate] Baselining failed:\n', baseline.output);
      return false;
    }
    result = await runPrisma(['migrate', 'deploy']);
  }

  if (!result.ok) {
    console.error('[migrate] Migration failed. The API will start, but features may error until this is fixed:\n', result.output);
    return false;
  }
  const applied = result.output.match(/Applying migration `[^`]+`/g) ?? [];
  console.log(applied.length ? `[migrate] ${applied.join(', ')}` : '[migrate] Database already up to date.');
  return true;
};
