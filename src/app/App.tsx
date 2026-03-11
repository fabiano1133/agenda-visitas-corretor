import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { queryClient } from '../core/api/queryClient';
import { storage } from '../core/api/storage';
import { useAuthStore, authUserFromDto } from '../core/store/authStore';
import { useThemeStore } from '../core/store/themeStore';
import { theme, ThemeProvider, useTheme } from '../shared/theme';
import { RootNavigator } from './navigation/RootNavigator';

function NavigationWithTheme({
  onboardingSeen,
  onOnboardingComplete,
}: {
  onboardingSeen: boolean;
  onOnboardingComplete: () => void;
}) {
  const t = useTheme();
  const navigationTheme = {
    ...DefaultTheme,
    dark: t.colors.background === theme.colors.background ? false : true,
    colors: {
      ...DefaultTheme.colors,
      primary: t.colors.primary,
      background: t.colors.background,
      card: t.colors.surface,
      text: t.colors.textPrimary,
      border: t.colors.border,
      notification: t.colors.primary,
    },
  };
  return (
    <>
      <StatusBar
        style={t.colors.background === theme.colors.background ? 'dark' : 'light'}
        backgroundColor={t.colors.background}
      />
      <NavigationContainer theme={navigationTheme}>
        <RootNavigator
          onboardingSeen={onboardingSeen}
          onOnboardingComplete={onOnboardingComplete}
        />
      </NavigationContainer>
    </>
  );
}

export const App: React.FC = () => {
  const [isReady, setIsReady] = useState(false);
  const [onboardingSeen, setOnboardingSeen] = useState(false);
  const hydrate = useAuthStore((s) => s.hydrate);
  const hydrateTheme = useThemeStore((s) => s.hydrate);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await hydrateTheme();
        const [token, user, seen] = await Promise.all([
          storage.getAccessToken(),
          storage.getUser(),
          storage.getOnboardingSeen(),
        ]);
        if (!cancelled && token && user) {
          hydrate({ token, user: authUserFromDto(user) });
        } else if (!cancelled) {
          hydrate(null);
        }
        if (!cancelled) setOnboardingSeen(seen);
      } catch {
        if (!cancelled) hydrate(null);
      }
      if (!cancelled) setIsReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrate, hydrateTheme]);

  const handleOnboardingComplete = React.useCallback(async () => {
    await storage.setOnboardingSeen(true);
    setOnboardingSeen(true);
  }, []);

  if (!isReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <NavigationWithTheme
            onboardingSeen={onboardingSeen}
            onOnboardingComplete={handleOnboardingComplete}
          />
        </QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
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

export default App;

