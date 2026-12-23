import api from './api';
import type {
  CategoriesResponse, ChatMessage, ImportBatch, ImportPreview, MonthlyAnalytics, MonthlyInsights, PreviewRow, Transaction,
} from '../types/finance';

export const errorMessage = (error: unknown, fallback: string) =>
  (error as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;

export const financeApi = {
  previewImport: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const { data } = await api.post<ImportPreview>('/imports/preview', form, { timeout: 180_000 });
    return data;
  },
  commitImport: async (payload: { fileName: string; fileType: string; rows: PreviewRow[] }) => {
    const { data } = await api.post<{ batchId: string; imported: number; rulesLearned: number }>('/imports/commit', payload);
    return data;
  },
  listImports: async () => (await api.get<ImportBatch[]>('/imports')).data,
  undoImport: async (id: string) => (await api.delete<{ deletedTransactions: number }>(`/imports/${id}`)).data,

  categories: async () => (await api.get<CategoriesResponse>('/categories')).data,
  deleteRule: async (id: string) => api.delete(`/categories/rules/${id}`),

  months: async () => (await api.get<string[]>('/analytics/months')).data,
  monthly: async (month: string) => (await api.get<MonthlyAnalytics>('/analytics/monthly', { params: { month } })).data,
  drilldown: async (month: string, category?: string) =>
    (await api.get<Transaction[]>('/analytics/transactions', { params: { month, category } })).data,

  aiStatus: async () => (await api.get<{ enabled: boolean; model: string | null }>('/ai/status')).data,
  insights: async (month: string, refresh = false) =>
    (await api.get<MonthlyInsights>('/ai/insights', { params: { month, ...(refresh ? { refresh: 1 } : {}) }, timeout: 90_000 })).data,
  chat: async (messages: ChatMessage[]) => {
    const { data } = await api.post<{ reply: string; steps: ChatMessage['steps']; sources: ChatMessage['sources'] }>(
      '/ai/chat',
      { messages: messages.map(({ role, content }) => ({ role, content })) },
      { timeout: 120_000 },
    );
    return data;
  },
};
