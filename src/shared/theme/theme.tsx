/**
 * Tema centralizado - Design System Imobiliário
 * Consumir via import: import { theme } from '@/shared/theme'
 * Para tema dinâmico (claro/escuro): import { useTheme } from '@/shared/theme'
 */

import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { colors, colorsDark, spacing, radius, typography, shadows } from './tokens';
import { useThemeStore } from '../../core/store/themeStore';

const themeLight = {
  colors,
  spacing,
  radius,
  typography,
  shadows: {
    ...shadows,
    card: { ...shadows.card, shadowColor: colors.shadow },
    button: { ...shadows.button, shadowColor: colors.shadow },
  },
} as const;

const themeDark = {
  colors: colorsDark,
  spacing,
  radius,
  typography,
  shadows: {
    ...shadows,
    card: { ...shadows.card, shadowColor: colorsDark.shadow },
    button: { ...shadows.button, shadowColor: colorsDark.shadow },
  },
} as const;

export const theme = themeLight;

export type Theme = typeof themeLight;

const ThemeContext = createContext<Theme>(themeLight);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const preference = useThemeStore((s) => s.preference);
  const systemScheme = useColorScheme();
  const value = useMemo(() => {
    const effective = preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
    return effective === 'dark' ? themeDark : themeLight;
  }, [preference, systemScheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  return ctx ?? themeLight;
}

export { colors, spacing, radius, typography, shadows } from './tokens';
export { colorsDark } from './tokens';
