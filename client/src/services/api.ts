import axios from 'axios';
import { getAuthToken } from './authToken';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
});

api.interceptors.request.use(async (config) => {
  const token = await getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      const publicAuthPath =
        window.location.pathname.startsWith('/login') ||
        window.location.pathname.startsWith('/signup');
      if (!publicAuthPath) {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  },
);

export default api;
