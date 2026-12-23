import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../../services/api';
import ImportPage from '../ImportPage';
import InsightsPage from '../InsightsPage';
import MoneyCopilotPage from '../MoneyCopilotPage';
import Markdown from '../../components/copilot/Markdown';

vi.mock('../../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { error: vi.fn(), success: vi.fn() },
}));

// Recharts needs a real layout engine; stub ResponsiveContainer for jsdom.
vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('recharts')>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactElement }) => (
      <div style={{ width: 600, height: 240 }}>{React.cloneElement(children, { width: 600, height: 240 } as never)}</div>
    ),
  };
});

const mockedApi = vi.mocked(api);
const renderPage = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

const categories = { expense: ['Food', 'Groceries', 'Subscriptions', 'Other'], income: ['Salary'], custom: [], rules: [] };

const previewRow = (id: string, description: string, merchant: string, extra: Record<string, unknown> = {}) => ({
  id, date: '2026-12-03', description, merchant, merchantKey: merchant.toLowerCase(), amount: 6.5, type: 'EXPENSE',
  category: 'Food', suggestedCategory: 'Food', categorySource: 'AI', confidence: 0.9, isRecurring: false, duplicate: false, ...extra,
});

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
});

describe('ImportPage', () => {
  beforeEach(() => {
    mockedApi.get.mockImplementation(async (url: string) => {
      if (url === '/ai/status') return { data: { enabled: true, model: 'test' } };
      if (url === '/imports') return { data: [] };
      if (url === '/categories') return { data: categories };
      return { data: {} };
    });
  });

  it('uploads a statement, shows the review table and propagates a category to the same merchant', async () => {
    mockedApi.post.mockResolvedValueOnce({
      data: {
        fileName: 'dec.csv', fileType: 'CSV', warnings: [], skippedRows: 0, aiUsed: true,
        rows: [
          previewRow('row-0', 'SQ *BLUE BOTTLE 1', 'Blue Bottle'),
          previewRow('row-1', 'SQ *BLUE BOTTLE 2', 'Blue Bottle'),
          previewRow('row-2', 'NETFLIX.COM', 'Netflix', { category: 'Subscriptions', suggestedCategory: 'Subscriptions', duplicate: true }),
        ],
      },
    });

    renderPage(<ImportPage />);
    expect(await screen.findByText('AI categorization on')).toBeInTheDocument();

    const file = new File(['Date,Description,Amount'], 'dec.csv', { type: 'text/csv' });
    await userEvent.upload(screen.getByLabelText('Statement file'), file);

    expect(await screen.findByText('dec.csv')).toBeInTheDocument();
    expect(mockedApi.post).toHaveBeenCalledWith('/imports/preview', expect.any(FormData), expect.anything());
    // Duplicates are excluded by default.
    expect(screen.getByRole('button', { name: /Import 2 transactions/ })).toBeInTheDocument();
    expect(screen.getByLabelText('Include NETFLIX.COM')).not.toBeChecked();

    fireEvent.change(screen.getByLabelText('Category for SQ *BLUE BOTTLE 1'), { target: { value: 'Groceries' } });
    expect(screen.getByLabelText('Category for SQ *BLUE BOTTLE 2')).toHaveValue('Groceries');
    expect(screen.getByRole('button', { name: 'Edited 2' })).toBeInTheDocument();
  });

  it('rejects unsupported files before uploading', async () => {
    renderPage(<ImportPage />);
    await screen.findByText('AI categorization on');
    const input = screen.getByLabelText('Statement file');
    fireEvent.change(input, { target: { files: [new File(['x'], 'notes.txt')] } });
    expect(await screen.findByRole('alert')).toHaveTextContent(/CSV, Excel/);
    expect(mockedApi.post).not.toHaveBeenCalled();
  });
});

describe('InsightsPage', () => {
  it('renders KPI tiles, AI insights and category breakdown for the month', async () => {
    const month = new Date().toISOString().slice(0, 7);
    const totals = { month, income: 4000, expenses: 1200, net: 2800, savingsRate: 70, transactionCount: 12 };
    mockedApi.get.mockImplementation(async (url: string) => {
      if (url === '/analytics/months') return { data: [month] };
      if (url === '/analytics/monthly') {
        return {
          data: {
            month, totals, previous: { ...totals, expenses: 1000 }, changeVsPrevious: { expenses: 20, income: 0 },
            categories: [{ category: 'Food', amount: 500, count: 8, share: 41.7, previousAmount: 400, average3: 420, changeVsPrevious: 25, changeVsAverage: 19 }],
            daily: Array.from({ length: 31 }, (_, i) => ({ day: i + 1, cumulative: i * 10, previousCumulative: i * 8 })),
            topMerchants: [{ merchant: 'Chipotle', amount: 120, count: 6, category: 'Food' }],
            recurring: { items: [{ merchant: 'Netflix', amount: 15.49, category: 'Subscriptions', lastDate: `${month}-03T00:00:00.000Z` }], monthlyTotal: 15.49 },
            largestExpenses: [],
            trend: [totals],
          },
        };
      }
      if (url === '/ai/insights') {
        return { data: { headline: 'A solid month.', generatedBy: 'AI', suggestions: ['Set a Food budget of $450.'], insights: [{ title: 'Food is up', detail: '$500 vs $400', severity: 'warning', category: 'Food' }] } };
      }
      return { data: [] };
    });

    renderPage(<InsightsPage />);
    expect(await screen.findByText('$1,200')).toBeInTheDocument();
    expect(screen.getByText('70%')).toBeInTheDocument();
    expect(await screen.findByText('A solid month.')).toBeInTheDocument();
    expect(screen.getByText('Set a Food budget of $450.')).toBeInTheDocument();
    expect(screen.getByText('Chipotle')).toBeInTheDocument();
    expect(screen.getByText('Netflix')).toBeInTheDocument();
    expect(screen.getByText('Watch')).toBeInTheDocument(); // severity label, not color alone
  });
});

describe('MoneyCopilotPage', () => {
  it('explains how to enable AI when no key is configured', async () => {
    mockedApi.get.mockResolvedValue({ data: { enabled: false, model: null } });
    renderPage(<MoneyCopilotPage />);
    expect(await screen.findByText('Copilot needs an OpenAI API key')).toBeInTheDocument();
  });

  it('sends a question and shows the grounded answer with sources', async () => {
    mockedApi.get.mockResolvedValue({ data: { enabled: true, model: 'test' } });
    mockedApi.post.mockResolvedValueOnce({
      data: {
        reply: 'You spent **$42.00** on food.',
        steps: [{ tool: 'search_transactions', args: { category: 'Food' } }],
        sources: [{ id: 't1', date: '2026-12-01', merchant: 'Chipotle', amount: 42, category: 'Food', type: 'EXPENSE' }],
      },
    });

    renderPage(<MoneyCopilotPage />);
    const box = await screen.findByLabelText('Message Money Copilot');
    await userEvent.type(box, 'How much on food?{Enter}');

    expect(await screen.findByText('$42.00')).toBeInTheDocument();
    expect(mockedApi.post).toHaveBeenCalledWith('/ai/chat', { messages: [{ role: 'user', content: 'How much on food?' }] }, expect.anything());

    await userEvent.click(screen.getByRole('button', { name: /Based on 1 query/ }));
    expect(screen.getByText('Searched transactions: Food')).toBeInTheDocument();
    expect(screen.getByText(/Chipotle/)).toBeInTheDocument();
  });
});

describe('Markdown', () => {
  it('renders lists and bold text without injecting HTML', () => {
    const { container } = render(<Markdown text={'**Total:** $10\n\n- one\n- <img src=x onerror=alert(1)>'} />);
    expect(within(container).getByText('Total:').tagName).toBe('STRONG');
    expect(container.querySelectorAll('li')).toHaveLength(2);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror=alert(1)>');
  });
});

