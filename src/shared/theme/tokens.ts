/**
 * Tokens do Design System - Imobiliário
 * Fonte única de verdade para cores, spacing, radius e tipografia.
 */

export const colors = {
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  primaryDark: '#1D4ED8',
  backgroundGradientStart: '#F9FAFB',
  backgroundGradientEnd: '#EEF2FF',
  background: '#F9FAFB',
  surface: '#FFFFFF',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  /**
   * Alias semântico do design system para textos secundários/labels.
   * (Mantido como chave extra para facilitar reutilização em componentes futuros.)
   */
  label: '#6B7280',
  border: '#E5E7EB',
  error: '#DC2626',
  success: '#059669',
  shadow: '#000000',
} as const;

export const colorsDark = {
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  primaryDark: '#1D4ED8',
  backgroundGradientStart: '#1F2933',
  backgroundGradientEnd: '#111827',
  background: '#111827',
  surface: '#1F2933',
  textPrimary: '#F9FAFB',
  textSecondary: '#9CA3AF',
  border: '#374151',
  error: '#EF4444',
  success: '#10B981',
  shadow: '#000000',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const typography = {
  fontSizes: {
    xs: 12, // label (12–13px)
    sm: 13, // label (12–13px)
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
  },
  fontWeights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
} as const;

export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  button: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
} as const;
