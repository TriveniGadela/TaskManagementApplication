/**
 * api.ts  –  Axios instance
 *
 * Shared HTTP client configured with base URL from VITE_API_BASE_URL,
 * automatic JWT Bearer attachment, expired-token handling, and normalised errors.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Request interceptor – attach JWT token when available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor – handle expired JWTs and normalise errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status as number | undefined;
    const requestUrl = String(error.config?.url ?? '');
    const isAuthEndpoint =
      requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register');

    if (status === 401 && !isAuthEndpoint && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }

    const message: string =
      error.response?.data?.message ?? error.message ?? 'Unknown error';
    return Promise.reject(new Error(message));
  }
);

export default api;
