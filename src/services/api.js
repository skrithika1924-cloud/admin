import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const USE_MOCK_FALLBACK =
  String(import.meta.env.VITE_USE_MOCK_FALLBACK ?? 'true').toLowerCase() === 'true';

const SESSION_KEY = 'oxro_auth_session';

export const getStoredSession = () => {
  try {
    const raw =
      localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.expiresAt && Date.now() > parsed.expiresAt) {
      clearStoredSession();
      return { expired: true };
    }
    return parsed;
  } catch {
    return null;
  }
};

export const setStoredSession = (session, remember = true) => {
  clearStoredSession();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(SESSION_KEY, JSON.stringify(session));
};

export const clearStoredSession = () => {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 4000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const session = getStoredSession();
    if (session?.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const reqUrl = String(error?.config?.url || '');
    const isAuthAttempt = reqUrl.includes('/auth/') && reqUrl.includes('/login');
    if (error?.response?.status === 401 && !isAuthAttempt) {
      clearStoredSession();
      window.dispatchEvent(new CustomEvent('oxro:session-expired'));
    }
    return Promise.reject(error);
  }
);

export default api;
