import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../../services/api';
import TransactionsPage from '../TransactionsPage';

vi.mock('../../services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }));
vi.mock('../../services/financeApi', () => ({
  financeApi: { categories: vi.fn().mockResolvedValue({ expense: ['Food'], income: ['Salary'], custom: [], rules: [] }) },
}));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const mockedGet = vi.mocked(api.get);

const page = (items: object[], total = items.length, pageNumber = 1) => ({
  data: { items, total, page: pageNumber, pageSize: 25, totalPages: Math.max(1, Math.ceil(total / 25)), totals: { income: 5000, expenses: 42.5 } },
});

const renderAt = (url = '/transactions') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <TransactionsPage />
    </MemoryRouter>,
  );

describe('TransactionsPage', () => {
  beforeEach(() => mockedGet.mockReset());

  it('shows one page with totals for everything matching', async () => {
    mockedGet.mockResolvedValue(
      page([{ id: 't1', type: 'EXPENSE', amount: 42.5, category: 'Food', description: 'SQ *BLUE BOTTLE', merchant: 'Blue Bottle', date: '2026-12-01T00:00:00.000Z', source: 'IMPORT', isRecurring: false }], 60),
    );
    renderAt();
    expect(await screen.findByText('Blue Bottle')).toBeInTheDocument();
    expect(screen.getByText('Dec 1, 2026')).toBeInTheDocument();
    expect(screen.getByText('Imported')).toBeInTheDocument();
    expect(screen.getByText('Showing 1–1 of 60')).toBeInTheDocument();
    expect(screen.getByText('$5,000.00')).toBeInTheDocument();
    expect(mockedGet).toHaveBeenCalledWith('/transactions?page=1&pageSize=25');
  });

  it('passes filters from the address bar and searches as you type', async () => {
    mockedGet.mockResolvedValue(page([]));
    renderAt('/transactions?category=Food&type=EXPENSE');
    await waitFor(() => expect(mockedGet).toHaveBeenCalledWith('/transactions?category=Food&type=EXPENSE&page=1&pageSize=25'));
    expect(await screen.findByText('No transactions match these filters.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Search transactions'), { target: { value: 'coffee' } });
    await waitFor(() => expect(mockedGet).toHaveBeenLastCalledWith('/transactions?category=Food&type=EXPENSE&search=coffee&page=1&pageSize=25'), { timeout: 2000 });
  });

  it('invites a new user to add or import transactions', async () => {
    mockedGet.mockResolvedValue(page([]));
    renderAt();
    expect(await screen.findByText('No transactions yet')).toBeInTheDocument();
    expect(screen.getByText('Import statement')).toBeInTheDocument();
  });
});
