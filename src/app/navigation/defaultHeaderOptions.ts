import { theme } from '../../shared/theme';

/**
 * Configuração única dos headers do app.
 * Usado em todos os stacks (native-stack) para manter o mesmo visual em todas as telas.
 */
export const defaultHeaderOptions = {
  headerTintColor: theme.colors.primary,
  headerTitleStyle: {
    fontWeight: theme.typography.fontWeights.semibold as '600',
    color: theme.colors.textPrimary,
    fontSize: theme.typography.fontSizes.md,
  },
  headerStyle: {
    backgroundColor: theme.colors.surface,
  },
  headerShadowVisible: false,
  headerBorderBottomWidth: 0,
  headerLargeTitle: false,
  headerTitleAlign: 'center' as const,
  headerBackTitleVisible: false,
};

/**
 * Opções do header para o native stack.
 * Mesma estilização em todas as telas (Imóveis, Visitas, Clientes, Perfil).
 */
export const nativeStackHeaderOptions = {
  ...defaultHeaderOptions,
  headerStyle: {
    backgroundColor: theme.colors.surface,
    height: 44,
  },
};
