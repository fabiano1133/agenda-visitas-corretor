import { create } from 'zustand';
import type { AuthUserDto } from '../api/types';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthState = {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  setLoading: (value: boolean) => void;
  /** Define usuário e token (ex.: após login/refresh). */
  login: (payload: { user: AuthUser; token: string }) => void;
  /** Restaura sessão a partir do storage (sem chamar API). */
  hydrate: (payload: { user: AuthUser; token: string } | null) => void;
  logout: () => void;
};

function dtoToUser(dto: AuthUserDto): AuthUser {
  return { id: dto.id, name: dto.name, email: dto.email };
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  setLoading: (value) => set({ isLoading: value }),
  login: ({ user, token }) => set({ user, token }),
  hydrate: (payload) =>
    set(
      payload
        ? { user: payload.user, token: payload.token }
        : { user: null, token: null }
    ),
  logout: () => set({ user: null, token: null }),
}));

/** Converte AuthUserDto para AuthUser (uso em telas). */
export function authUserFromDto(dto: AuthUserDto): AuthUser {
  return dtoToUser(dto);
}
