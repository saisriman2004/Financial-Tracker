import { createContext } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  /** Our own API token (demo/password login). Empty for Clerk sessions. */
  token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  name: string;
}

export interface AuthContextType {
  user: User | null;
  /** True when sign-in goes through Clerk (the demo login still works). */
  clerkEnabled?: boolean;
  /** Set when Clerk signed the user in but our API refused or failed to load them. */
  authError?: string | null;
  login: (data: LoginPayload) => Promise<void>;
  register: (data: RegisterPayload) => Promise<void>;
  logout: () => void;
  /** Update the signed-in user's details in memory (e.g. after renaming). */
  updateUser?: (changes: Partial<Pick<User, 'name'>>) => void;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
