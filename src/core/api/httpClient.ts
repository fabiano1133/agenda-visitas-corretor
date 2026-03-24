import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_V1 } from './config';
import { storage } from './storage';
import type { ApiErrorBody } from './types';

export const httpClient = axios.create({
  baseURL: API_V1,
  headers: { 'Content-Type': 'application/json' },
});

console.log('API_V1', API_V1);

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(token: string | null, err: unknown) {
  failedQueue.forEach((p) => (token ? p.resolve(token) : p.reject(err)));
  failedQueue = [];
}

httpClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const url = config.url ?? '';
  if (url.startsWith('/auth')) return config;
  const token = await storage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return httpClient(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = await storage.getRefreshToken();

    if (!refreshToken) {
      isRefreshing = false;
      const { useAuthStore } = await import('../store/authStore');
      useAuthStore.getState().logout();
      return Promise.reject(error);
    }

    return axios
      .post<{ accessToken: string; refreshToken?: string | null }>(
        `${API_V1}/auth/refresh`,
        { refreshToken }
      )
      .then(async (res) => {
        const newToken = res.data.accessToken;
        const newRefreshToken = res.data.refreshToken;
        await storage.setAccessToken(newToken);
        if (newRefreshToken != null) {
          await storage.setRefreshToken(newRefreshToken);
        }
        processQueue(newToken, null);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return httpClient(originalRequest);
      })
      .catch(async (refreshError) => {
        processQueue(null, refreshError);
        await storage.clearAuth();
        const { useAuthStore } = await import('../store/authStore');
        useAuthStore.getState().logout();
        return Promise.reject(refreshError ?? error);
      })
      .finally(() => {
        isRefreshing = false;
      });
  }
);

/** Extrai mensagem de erro da API (message pode ser string ou array). */
export function getApiErrorMessage(error: unknown): string {
  const ax = error as AxiosError<ApiErrorBody>;
  const body = ax.response?.data;
  if (body?.message) {
    const msg = body.message;
    if (Array.isArray(msg)) return msg[0] ?? 'Erro de validação';
    return String(msg);
  }
  const msg = ax.message ?? '';
  if (msg === 'Network Error' || (ax as { code?: string }).code === 'ERR_NETWORK') {
    return 'Não foi possível conectar à API. Verifique se o servidor está rodando e se o endereço está correto (no celular/emulador use o IP do seu computador, ex.: http://192.168.1.10:3000).';
  }
  return msg || 'Erro inesperado';
}
