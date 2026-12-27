import React from 'react';
import { ClerkProvider } from '@clerk/react';
import { useNavigate } from 'react-router-dom';
import { CLERK_PUBLISHABLE_KEY, clerkAppearance, isClerkConfigured } from '../../lib/clerk';

/** Wraps the app in Clerk (when configured) and lets Clerk navigate with React Router. */
const ClerkRouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  if (!isClerkConfigured) return <>{children}</>;

  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      appearance={clerkAppearance}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl="/login"
      signUpUrl="/signup"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      afterSignOutUrl="/login"
    >
      {children}
    </ClerkProvider>
  );
};

export default ClerkRouterProvider;
