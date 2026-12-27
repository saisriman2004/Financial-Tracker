import type { ReactNode } from 'react';
import { useClerk, useUser } from '@clerk/react';

/** Opens Clerk's account panel (photo, email, password, 2-step verification, devices). Render only when Clerk is configured. */
export const ClerkProfileButton = ({ children, className }: { children: ReactNode; className?: string }) => {
  const clerk = useClerk();
  return (
    <button type="button" onClick={() => clerk.openUserProfile()} className={className}>
      {children}
    </button>
  );
};

/** The Clerk profile photo, if the user has uploaded one. Render only when Clerk is configured. */
export const ClerkAvatar = ({ fallback, className }: { fallback: ReactNode; className?: string }) => {
  const { user } = useUser();
  if (user?.hasImage && user.imageUrl) {
    return <img src={user.imageUrl} alt="" className={`${className ?? ''} object-cover`} />;
  }
  return <div className={className}>{fallback}</div>;
};
