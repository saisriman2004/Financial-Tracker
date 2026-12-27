import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Tests use the built-in password login. Real keys from a local .env must
    // not switch them to Clerk or to paid AI calls (dotenv never overrides these).
    env: {
      CLERK_SECRET_KEY: '',
      OPENAI_API_KEY: '',
    },
  },
});
