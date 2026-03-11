import type { AuthUserDto } from './types';

const KEY_ACCESS_TOKEN = '@saas/access_token';
const KEY_REFRESH_TOKEN = '@saas/refresh_token';
const KEY_USER = '@saas/user';
const KEY_THEME = '@saas/theme_preference';
const KEY_ONBOARDING_SEEN = '@saas/onboarding_seen';

type Adapter = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

let adapter: Adapter | null = null;
let asyncStorageFailed = false;

function getAdapter(): Adapter {
  if (adapter) return adapter;

  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    adapter = {
      getItem: (key) => Promise.resolve(localStorage.getItem(key)),
      setItem: (key, value) => {
        localStorage.setItem(key, value);
        return Promise.resolve();
      },
      removeItem: (key) => {
        localStorage.removeItem(key);
        return Promise.resolve();
      },
    };
    return adapter;
  }

  if (asyncStorageFailed) {
    const mem: Record<string, string> = {};
    adapter = {
      getItem: (key) => Promise.resolve(mem[key] ?? null),
      setItem: (key, value) => {
        mem[key] = value;
        return Promise.resolve();
      },
      removeItem: (key) => {
        delete mem[key];
        return Promise.resolve();
      },
    };
    return adapter;
  }

  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    adapter = {
      getItem: (key) => AsyncStorage.getItem(key),
      setItem: (key, value) => AsyncStorage.setItem(key, value),
      removeItem: (key) => AsyncStorage.removeItem(key),
    };
    return adapter;
  } catch {
    asyncStorageFailed = true;
    const mem: Record<string, string> = {};
    adapter = {
      getItem: (key) => Promise.resolve(mem[key] ?? null),
      setItem: (key, value) => {
        mem[key] = value;
        return Promise.resolve();
      },
      removeItem: (key) => {
        delete mem[key];
        return Promise.resolve();
      },
    };
    return adapter;
  }
}

/** Lazy init no primeiro uso para evitar "Native module is null" quando AsyncStorage falha. */
export const storage = {
  async getAccessToken(): Promise<string | null> {
    try {
      return await getAdapter().getItem(KEY_ACCESS_TOKEN);
    } catch {
      adapter = null;
      asyncStorageFailed = true;
      return null;
    }
  },

  async setAccessToken(token: string): Promise<void> {
    try {
      await getAdapter().setItem(KEY_ACCESS_TOKEN, token);
    } catch {
      adapter = null;
      asyncStorageFailed = true;
    }
  },

  async getRefreshToken(): Promise<string | null> {
    try {
      return await getAdapter().getItem(KEY_REFRESH_TOKEN);
    } catch {
      adapter = null;
      asyncStorageFailed = true;
      return null;
    }
  },

  async setRefreshToken(token: string | null): Promise<void> {
    try {
      if (token == null) {
        await getAdapter().removeItem(KEY_REFRESH_TOKEN);
      } else {
        await getAdapter().setItem(KEY_REFRESH_TOKEN, token);
      }
    } catch {
      adapter = null;
      asyncStorageFailed = true;
    }
  },

  async getUser(): Promise<AuthUserDto | null> {
    try {
      const raw = await getAdapter().getItem(KEY_USER);
      if (!raw) return null;
      return JSON.parse(raw) as AuthUserDto;
    } catch {
      adapter = null;
      asyncStorageFailed = true;
      return null;
    }
  },

  async setUser(user: AuthUserDto | null): Promise<void> {
    try {
      if (user == null) {
        await getAdapter().removeItem(KEY_USER);
      } else {
        await getAdapter().setItem(KEY_USER, JSON.stringify(user));
      }
    } catch {
      adapter = null;
      asyncStorageFailed = true;
    }
  },

  async clearAuth(): Promise<void> {
    try {
      const a = getAdapter();
      await a.removeItem(KEY_ACCESS_TOKEN);
      await a.removeItem(KEY_REFRESH_TOKEN);
      await a.removeItem(KEY_USER);
    } catch {
      adapter = null;
      asyncStorageFailed = true;
    }
  },

  async getThemePreference(): Promise<'light' | 'dark' | 'system' | null> {
    try {
      const v = await getAdapter().getItem(KEY_THEME);
      if (v === 'light' || v === 'dark' || v === 'system') return v;
      return null;
    } catch {
      return null;
    }
  },

  async setThemePreference(value: 'light' | 'dark' | 'system'): Promise<void> {
    try {
      await getAdapter().setItem(KEY_THEME, value);
    } catch {
      adapter = null;
      asyncStorageFailed = true;
    }
  },

  async getOnboardingSeen(): Promise<boolean> {
    try {
      const v = await getAdapter().getItem(KEY_ONBOARDING_SEEN);
      return v === 'true';
    } catch {
      return false;
    }
  },

  async setOnboardingSeen(seen: boolean): Promise<void> {
    try {
      if (seen) {
        await getAdapter().setItem(KEY_ONBOARDING_SEEN, 'true');
      } else {
        await getAdapter().removeItem(KEY_ONBOARDING_SEEN);
      }
    } catch {
      adapter = null;
      asyncStorageFailed = true;
    }
  },

  /** Remove todas as chaves do app (auth, tema, onboarding). Útil para testes ou reset completo. */
  async clearAll(): Promise<void> {
    try {
      const a = getAdapter();
      await a.removeItem(KEY_ACCESS_TOKEN);
      await a.removeItem(KEY_REFRESH_TOKEN);
      await a.removeItem(KEY_USER);
      await a.removeItem(KEY_THEME);
      await a.removeItem(KEY_ONBOARDING_SEEN);
    } catch {
      adapter = null;
      asyncStorageFailed = true;
    }
  },
};
