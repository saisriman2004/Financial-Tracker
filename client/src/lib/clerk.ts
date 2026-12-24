// Clerk is optional: without a publishable key the app falls back to its
// built-in email/password login.
export const CLERK_PUBLISHABLE_KEY: string = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim() || '';
export const isClerkConfigured = Boolean(CLERK_PUBLISHABLE_KEY);

// Matches the app's dark UI (#080808 background, white primary buttons).
export const clerkAppearance = {
  variables: {
    colorPrimary: '#ffffff',
    colorPrimaryForeground: '#0a0a0a',
    colorBackground: '#111111',
    colorForeground: '#f5f5f5',
    colorMutedForeground: 'rgba(255,255,255,0.5)',
    colorMuted: '#1a1a1a',
    colorInput: '#161616',
    colorInputForeground: '#f5f5f5',
    colorBorder: 'rgba(255,255,255,0.1)',
    colorNeutral: '#ffffff',
    colorDanger: '#f87171',
    colorRing: 'rgba(255,255,255,0.3)',
    borderRadius: '0.75rem',
  },
  elements: {
    rootBox: 'w-full',
    cardBox: 'w-full shadow-none border border-white/8 rounded-3xl',
  },
};
