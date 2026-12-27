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

const emptyMonth = (month: string) => ({
  month,
  totals: { month, income: 0, expenses: 0, net: 0, savingsRate: null, transactionCount: 0 },
  previous: { month, income: 0, expenses: 0, net: 0, savingsRate: null, transactionCount: 0 },
  changeVsPrevious: { expenses: null, income: null },
  categories: [],
  daily: [],
  topMerchants: [],
  recurring: { items: [], monthlyTotal: 0 },
  largestExpenses: [],
  trend: [],
});

const mockDashboard = (overrides: Record<string, unknown> = {}) => {
  mockedApi.get.mockImplementation((url: string) => {
    if (url in overrides) return Promise.resolve({ data: overrides[url] });
    if (url === '/analytics/monthly') return Promise.resolve({ data: emptyMonth('2026-12') });
    if (url === '/budgets/progress') return Promise.resolve({ data: [] });
    if (url.startsWith('/transactions?page=1')) return Promise.resolve({ data: { items: [], total: 0 } });
    if (url === '/portfolio/holdings') return Promise.resolve({ data: [] });
    if (url === '/goals') return Promise.resolve({ data: [] });
    return Promise.reject(new Error(`Unexpected URL: ${url}`));
  });
};

describe('dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('guides a new user through getting set up', async () => {
    mockDashboard();
    renderWithAuth(<DashboardPage />);

    expect(await screen.findByText('Get set up')).toBeInTheDocument();
    expect(screen.getByText('0 of 3 done. A few minutes now makes every number below useful.')).toBeInTheDocument();
    expect(screen.getByText('Import a bank statement')).toBeInTheDocument();
    expect(screen.getByText('No transactions yet')).toBeInTheDocument();
    expect(screen.getByText('No budgets yet')).toBeInTheDocument();
    expect(screen.getByText('No portfolio assets yet')).toBeInTheDocument();
    expect(screen.getAllByText('$0.00').length).toBeGreaterThan(0);
  });

  it("shows this month's numbers, budgets and recent activity", async () => {
    const month = emptyMonth('2026-12');
    mockDashboard({
      '/analytics/monthly': {
        ...month,
        totals: { ...month.totals, income: 500, expenses: 125.75, net: 374.25, savingsRate: 74.85, transactionCount: 2 },
        changeVsPrevious: { expenses: -20, income: null },
        categories: [{ category: 'Food', amount: 125.75, count: 1, share: 100, previousAmount: 0, average3: 0, changeVsPrevious: null, changeVsAverage: null }],
      },
      '/budgets/progress': [{ id: 'b1', category: 'Food', limitAmount: 100, spent: 125.75, usagePercentage: 125.75 }],
      '/transactions?page=1&pageSize=6': {
        total: 1,
        items: [{ id: 'tx-1', type: 'EXPENSE', amount: 125.75, category: 'Food', description: 'Groceries', merchant: null, date: '2026-06-11T00:00:00.000Z', source: 'MANUAL', categorySource: null, isRecurring: false }],
      },
    });
    renderWithAuth(<DashboardPage />);

    expect(await screen.findByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('$374.25')).toBeInTheDocument();
    expect(screen.getByText('20% less than last month')).toBeInTheDocument();
    expect(screen.getByText('1 over the limit')).toBeInTheDocument();
    expect(screen.getByText('Over by $25.75')).toBeInTheDocument();
    expect(screen.getByText('Jun 11, 2026 · Food')).toBeInTheDocument();
  });
});
