import { create } from 'zustand';
import { storage } from '../api/storage';

export type ThemePreference = 'light' | 'dark' | 'system';

type ThemeState = {
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  hydrate: () => Promise<void>;
};

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  setPreference: (preference) => {
    set({ preference });
    storage.setThemePreference(preference);
  },
  hydrate: async () => {
    const saved = await storage.getThemePreference();
    set({ preference: saved ?? 'system' });
  },
}));
