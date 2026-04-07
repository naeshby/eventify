import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api',
  timeout: 15000,
});

// Attach JWT token from in-memory store
api.interceptors.request.use((config) => {
  const token = window.__eventify_token__;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global error handler
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      window.__eventify_token__ = null;
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export function setToken(token) {
  window.__eventify_token__ = token;
}

export function clearToken() {
  window.__eventify_token__ = null;
}

export default api;
