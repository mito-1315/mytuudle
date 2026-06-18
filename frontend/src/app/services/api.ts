import axios, { AxiosError } from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:6725/api';

// ── Standard User API ────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshingUser = false;
let userRefreshQueue: any[] = [];

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (originalRequest.url === '/auth/refresh') {
        // Refresh token itself failed/expired, force logout
        localStorage.removeItem('accessToken');
        window.dispatchEvent(new Event('auth-logout'));
        return Promise.reject(error);
      }

      if (isRefreshingUser) {
        return new Promise((resolve) => {
          userRefreshQueue.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshingUser = true;

      try {
        const { data } = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = data.data.accessToken;
        localStorage.setItem('accessToken', newToken);

        isRefreshingUser = false;
        userRefreshQueue.forEach((callback) => callback(newToken));
        userRefreshQueue = [];

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        isRefreshingUser = false;
        userRefreshQueue = [];
        localStorage.removeItem('accessToken');
        window.dispatchEvent(new Event('auth-logout'));
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

// ── Admin-only API ───────────────────────────────────────────────────────────
export const adminApi = axios.create({
  baseURL: `${API_URL}/superUserAdmin`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminAccessToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshingAdmin = false;
let adminRefreshQueue: any[] = [];

adminApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (originalRequest.url === '/refresh') {
        localStorage.removeItem('adminAccessToken');
        window.dispatchEvent(new Event('admin-logout'));
        return Promise.reject(error);
      }

      if (isRefreshingAdmin) {
        return new Promise((resolve) => {
          adminRefreshQueue.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(adminApi(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshingAdmin = true;

      try {
        const { data } = await axios.post(
          `${API_URL}/superUserAdmin/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = data.data.accessToken;
        localStorage.setItem('adminAccessToken', newToken);

        isRefreshingAdmin = false;
        adminRefreshQueue.forEach((callback) => callback(newToken));
        adminRefreshQueue = [];

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return adminApi(originalRequest);
      } catch (refreshError) {
        isRefreshingAdmin = false;
        adminRefreshQueue = [];
        localStorage.removeItem('adminAccessToken');
        window.dispatchEvent(new Event('admin-logout'));
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
