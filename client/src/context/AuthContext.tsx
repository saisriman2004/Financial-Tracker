import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { AuthContext, LoginPayload, RegisterPayload, User } from './authContextCore';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          if (!parsedUser?.token) {
            throw new Error('Missing token');
          }
          setUser(parsedUser);
          await api.get('/auth/me');
        } catch {
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (data: LoginPayload) => {
    const response = await api.post('/auth/login', {
      ...data,
      email: data.email.trim().toLowerCase(),
    });
    setUser(response.data);
    localStorage.setItem('user', JSON.stringify(response.data));
  };

  const register = async (data: RegisterPayload) => {
    const response = await api.post('/auth/register', {
      ...data,
      email: data.email.trim().toLowerCase(),
      name: data.name.trim(),
    });
    setUser(response.data);
    localStorage.setItem('user', JSON.stringify(response.data));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
