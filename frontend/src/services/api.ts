/**
 * api.ts  –  Axios instance
 *
 * LEARNING NOTE – Why a shared Axios instance?
 * Instead of calling axios.get(...) directly in every component, we create ONE
 * configured instance. This means:
 *  • Base URL is set once (from the .env variable).
 *  • Auth headers can be added in one interceptor later.
 *  • Error handling is centralised.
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
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor – normalise errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message: string =
      error.response?.data?.message ?? error.message ?? 'Unknown error';
    return Promise.reject(new Error(message));
  }
);

export default api;
