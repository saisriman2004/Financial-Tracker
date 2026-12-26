import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth as useClerkAuth } from '@clerk/react';
import axios from 'axios';
import api from '../services/api';
import { setClerkTokenGetter } from '../services/authToken';
import { isClerkConfigured } from '../lib/clerk';
import { AuthContext, LoginPayload, RegisterPayload, User } from './authContextCore';

const STORAGE_KEY = 'user';

const readStoredUser = (): User | null => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return parsed?.token ? parsed : null;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

/** Email/password login against our API (the demo account, or everyone without Clerk). */
const usePasswordSession = () => {
  const [user, setUser] = useState<User | null>(null);

  const restore = useCallback(async () => {
    const stored = readStoredUser();
    if (!stored) return null;
    try {
      await api.get('/auth/me');
      setUser(stored);
      return stored;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      setUser(null);
      return null;
    }
  }, []);

  const login = async (data: LoginPayload) => {
    const response = await api.post('/auth/login', { ...data, email: data.email.trim().toLowerCase() });
    setUser(response.data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(response.data));
  };

  const register = async (data: RegisterPayload) => {
    const response = await api.post('/auth/register', {
      ...data,
      email: data.email.trim().toLowerCase(),
      name: data.name.trim(),
    });
    setUser(response.data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(response.data));
  };

  const clear = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const update = (changes: Partial<Pick<User, 'name'>>) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...changes };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  return { user, setUser, restore, login, register, clear, update };
};

const PasswordAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const session = usePasswordSession();
  const { restore } = session;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restore().finally(() => setLoading(false));
  }, [restore]);

  return (
    <AuthContext.Provider
      value={{
        user: session.user,
        login: session.login,
        register: session.register,
        logout: session.clear,
        updateUser: session.update,
        loading,
        clerkEnabled: false,
        authError: null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

const ClerkAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoaded, isSignedIn, getToken, signOut } = useClerkAuth();
  const session = usePasswordSession();
  const { restore, setUser: setPasswordUser } = session;
  const [clerkUser, setClerkUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  // Which Clerk state ('in' / 'out') we have finished resolving our user for.
  const [resolvedFor, setResolvedFor] = useState<string | null>(null);
  const clerkState = isLoaded ? (isSignedIn ? 'in' : 'out') : null;
  // Keep the latest getToken without re-running the effect when its identity changes.
  const getTokenRef = useRef(getToken);
  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;

    const resolve = async () => {
      if (isSignedIn) {
        setClerkTokenGetter(() => getTokenRef.current());
        try {
          const { data } = await api.get('/auth/me');
          if (cancelled) return;
          setClerkUser({ ...data, token: '' });
          setPasswordUser(null);
          localStorage.removeItem(STORAGE_KEY);
          setAuthError(null);
        } catch (error) {
          if (cancelled) return;
          setClerkUser(null);
          setAuthError(
            axios.isAxiosError(error) && error.response?.data?.message
              ? error.response.data.message
              : 'We could not load your account. Please try again.',
          );
        }
      } else {
        setClerkTokenGetter(null);
        setClerkUser(null);
        setAuthError(null);
        await restore();
      }
      if (!cancelled) setResolvedFor(isSignedIn ? 'in' : 'out');
    };

    resolve();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, restore, setPasswordUser]);

  const logout = async () => {
    session.clear();
    setClerkUser(null);
    if (isSignedIn) {
      setClerkTokenGetter(null);
      await signOut({ redirectUrl: '/login' });
    }
  };

  const register = async () => {
    throw new Error('Create your account with the sign-up form.');
  };

  return (
    <AuthContext.Provider
      value={{
        user: clerkUser ?? session.user,
        login: session.login,
        register,
        logout,
        updateUser: (changes) => {
          if (clerkUser) setClerkUser({ ...clerkUser, ...changes });
          else session.update(changes);
        },
        loading: clerkState === null || resolvedFor !== clerkState,
        clerkEnabled: true,
        authError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  isClerkConfigured ? <ClerkAuthProvider>{children}</ClerkAuthProvider> : <PasswordAuthProvider>{children}</PasswordAuthProvider>;
