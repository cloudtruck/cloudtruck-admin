import axios, { type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/authStore';
import { API_BASE_URL } from './constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // send the httpOnly accessToken / refreshToken_staff cookies
  paramsSerializer: (params) => {
    const parts: string[] = [];
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) {
        parts.push(`${key}=${value.join(',')}`);
      } else {
        parts.push(`${key}=${encodeURIComponent(String(value))}`);
      }
    }
    return parts.join('&');
  },
});

/**
 * Single in-flight refresh. Concurrent 401s all await this same promise and then
 * replay their original request with the newly issued token; only one refresh
 * request is sent (important because the backend rotates the refresh token).
 */
let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh-token`,
          { scope: 'staff' },
          { withCredentials: true, timeout: 10000 }
        );

        const data = response.data?.data;
        const token = data?.accessToken as string | undefined;
        if (!token) throw new Error('Token refresh response is missing an access token');

        const state = useAuthStore.getState();
        if (data?.user) {
          state.setAuth(data.user, token);
        } else {
          // Always persist the new token, even when no user was returned.
          state.setAccessToken(token);
        }
        return token;
      } catch (error) {
        // Log out only when the refresh itself fails, never on a mere 401 replay.
        useAuthStore.getState().logout();
        throw error;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

// Request interceptor: prefer the in-memory token. When absent, no Authorization
// header is sent — verifyJWT accepts the httpOnly accessToken cookie instead.
api.interceptors.request.use(
  (config) => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: refresh once per 401 burst, then replay the request.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const url = originalRequest?.url ?? '';

    // Login/refresh endpoints return 401 for bad credentials/expired refresh cookies;
    // let their callers surface the error instead of starting a refresh loop.
    const isLoginRequest = url.includes('/auth/login');
    const isRefreshRequest = url.includes('/auth/refresh-token');

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !isLoginRequest &&
      !isRefreshRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        const token = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch (refreshError) {
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
