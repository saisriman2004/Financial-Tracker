import api from './api';

export type NotificationPrefs = { budget: boolean; anomaly: boolean; bills: boolean; goals: boolean };

export interface Account {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  authProvider: 'clerk' | 'password';
  isDemo: boolean;
  canChangePassword: boolean;
  notificationPrefs: NotificationPrefs;
}

export interface AppNotification {
  id: string;
  kind: 'budget' | 'anomaly' | 'bills' | 'goals';
  severity: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  href: string;
  date: string;
}

export const accountApi = {
  get: () => api.get<Account>('/auth/me').then((r) => r.data),
  updateProfile: (name: string) => api.patch<{ name: string }>('/auth/me', { name }).then((r) => r.data),
  updatePreferences: (prefs: NotificationPrefs) => api.put<NotificationPrefs>('/auth/me/preferences', prefs).then((r) => r.data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/password', { currentPassword, newPassword }).then((r) => r.data),
  exportData: () => api.get('/auth/export', { responseType: 'blob' }).then((r) => r.data as Blob),
  deleteAccount: () => api.delete('/auth/me', { data: { confirm: 'DELETE' } }).then((r) => r.data),
  notifications: () => api.get<AppNotification[]>('/notifications').then((r) => r.data),
};

/** Best-effort message from an API error. */
export const apiErrorMessage = (error: unknown, fallback: string) =>
  (error as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;
