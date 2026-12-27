import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react()
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    globals: true,
    // Tests cover the built-in login; a real Clerk key in .env must not switch them to Clerk.
    env: {
      VITE_CLERK_PUBLISHABLE_KEY: '',
    },
  },
})
