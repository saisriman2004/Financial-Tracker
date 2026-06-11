import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, AuthContextType } from '../../context/authContextCore';
import api from '../../services/api';
import LandingPage from '../LandingPage';
import LoginPage from '../LoginPage';
import SignupPage from '../SignupPage';
import DashboardPage from '../DashboardPage';

vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

const mockedApi = vi.mocked(api);

const authValue: AuthContextType = {
  user: {
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
    token: 'token',
  },
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  loading: false,
};

const renderWithAuth = (ui: React.ReactElement, value: AuthContextType = authValue) =>
  render(
    <MemoryRouter>
      <AuthContext.Provider value={value}>{ui}</AuthContext.Provider>
    </MemoryRouter>,
  );

describe('public pages', () => {
  it('renders the landing page', () => {
    renderWithAuth(<LandingPage />, { ...authValue, user: null });

    expect(screen.getByRole('heading', { name: /Take Control of Your.*Financial Destiny/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Start for free/i })).toBeInTheDocument();
  });

  it('renders the login form', () => {
    renderWithAuth(<LoginPage />);

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('renders the signup form', () => {
    renderWithAuth(<SignupPage />);

    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Full name' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create free account' })).toBeInTheDocument();
  });
});

describe('dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders empty states for a new user', async () => {
    mockedApi.get.mockImplementation((url: string) => {
      if (url === '/transactions/summary') return Promise.resolve({ data: { income: 0, expenses: 0, balance: 0 } });
      if (url === '/transactions') return Promise.resolve({ data: [] });
      if (url === '/portfolio/holdings') return Promise.resolve({ data: [] });
      if (url === '/insights') return Promise.resolve({ data: [] });
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    renderWithAuth(<DashboardPage />);

    expect(await screen.findByText('No financial activity yet')).toBeInTheDocument();
    expect(screen.getByText('No transactions yet')).toBeInTheDocument();
    expect(screen.getByText('No portfolio assets yet')).toBeInTheDocument();
    expect(screen.getAllByText('$0.00').length).toBeGreaterThan(0);
  });

  it('renders transaction data from the API', async () => {
    mockedApi.get.mockImplementation((url: string) => {
      if (url === '/transactions/summary') return Promise.resolve({ data: { income: 500, expenses: 125.75, balance: 374.25 } });
      if (url === '/transactions') {
        return Promise.resolve({
          data: [
            {
              id: 'tx-1',
              type: 'EXPENSE',
              amount: 125.75,
              category: 'Food',
              description: 'Groceries',
              date: '2026-06-11T00:00:00.000Z',
            },
          ],
        });
      }
      if (url === '/portfolio/holdings') return Promise.resolve({ data: [] });
      if (url === '/insights') return Promise.resolve({ data: [] });
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    renderWithAuth(<DashboardPage />);

    expect(await screen.findByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('-$125.75')).toBeInTheDocument();
    expect(screen.getAllByText('$374.25').length).toBeGreaterThan(0);
  });
});
