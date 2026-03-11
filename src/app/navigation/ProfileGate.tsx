import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';

import { usersApi } from '../../core/api/usersApi';
import { AddPhoneScreen } from '../../features/account/screens/AddPhoneScreen';
import { MainTabsNavigator } from './tabs/MainTabsNavigator';
import { theme } from '../../shared/theme';

/**
 * Quando o usuário está logado: busca /users/me.
 * Se for login social (Google) e não tiver phone, exibe AddPhoneScreen.
 * Caso contrário, exibe a dashboard (MainTabs).
 */
export const ProfileGate: React.FC = () => {
  const { data: me, isLoading, isError } = useQuery({
    queryKey: ['user', 'me'],
    queryFn: () => usersApi.me(),
    retry: 1,
  });

  if (isLoading && !me) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  const isGoogle = me?.provider === 'GOOGLE';
  const needsPhone = isGoogle && (me?.phone == null || me.phone.trim() === '');

  if (!isError && needsPhone) {
    return <AddPhoneScreen />;
  }

  return <MainTabsNavigator />;
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    gap: theme.spacing.sm,
  },
  loadingText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
});
