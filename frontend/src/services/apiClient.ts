import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
});

// ─── Request interceptor — attach JWT if present ──────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    const stored = localStorage.getItem('auth');
    if (stored) {
      try {
        const { token } = JSON.parse(stored) as { token: string };
        if (token) {
          config.headers['Authorization'] = `Bearer ${token}`;
        }
      } catch {
        // malformed storage — ignore
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ─── Response interceptor — surface errors cleanly ───────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear storage (login page will redirect)
      localStorage.removeItem('auth');
      window.dispatchEvent(new Event('hostelhub:session-expired'));
    }
    return Promise.reject(error);
  },
);

export default apiClient;
