import type { AuthResponse, AuthUserDto } from './types';
import { httpClient, getApiErrorMessage } from './httpClient';
import { storage } from './storage';

export type LoginBody = { email: string; password: string };
export type RegisterBody = { name: string; email: string; password: string; phone?: string };
export type GoogleAuthBody = {
  idToken: string;
  providerId: string;
  name: string;
  email: string;
};
export type AppleAuthBody = {
  identityToken: string;
  authorizationCode?: string;
  name?: string;
  email?: string;
};

export const authApi = {
  async login(body: LoginBody): Promise<AuthResponse> {
    const { data } = await httpClient.post<AuthResponse>('/auth/login', body);
    return data;
  },

  async register(body: RegisterBody): Promise<AuthResponse> {
    const { data } = await httpClient.post<AuthResponse>('/auth/register', body);
    return data;
  },

  async loginWithGoogle(body: GoogleAuthBody): Promise<AuthResponse> {
    const { data } = await httpClient.post<AuthResponse>('/auth/google', body);
    return data;
  },

  async loginWithApple(body: AppleAuthBody): Promise<AuthResponse> {
    const { data } = await httpClient.post<AuthResponse>('/auth/apple', body);
    return data;
  },

  async logout(): Promise<void> {
    try {
      await httpClient.post('/auth/logout');
    } finally {
      await storage.clearAuth();
    }
  },
};

/** Persiste token e user no storage. Se a API enviar refreshToken no body, pode ser salvo aqui. */
export async function persistAuth(
  accessToken: string,
  user: AuthUserDto,
  refreshToken?: string | null
): Promise<void> {
  await storage.setAccessToken(accessToken);
  await storage.setUser(user);
  if (refreshToken != null) {
    await storage.setRefreshToken(refreshToken);
  }
}

export { getApiErrorMessage };
