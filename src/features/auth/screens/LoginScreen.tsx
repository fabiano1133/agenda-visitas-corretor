import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Pressable } from 'react-native';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AntDesign, FontAwesome } from '@expo/vector-icons';

import { authApi, persistAuth, getApiErrorMessage } from '../../../core/api/authApi';
import { useAuthStore, authUserFromDto } from '../../../core/store/authStore';
import { useGoogleSignIn } from '../googleSignIn';
import type { AuthStackParamList } from '../../../app/navigation/stacks/AuthNavigator';
import { Button, Input } from '../../../shared/components';
import { theme } from '../../../shared/theme';

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList, 'Login'>>();
  const login = useAuthStore((state) => state.login);
  const setLoading = useAuthStore((state) => state.setLoading);
  const [apiError, setApiError] = useState<string | null>(null);

  const { signInWithGoogle } = useGoogleSignIn({
    onSuccess: async (params) => {
      setApiError(null);
      setLoading(true);
      try {
        const res = await authApi.loginWithGoogle(params);
        await persistAuth(res.accessToken, res.user, res.refreshToken ?? null);
        login({ user: authUserFromDto(res.user), token: res.accessToken });
      } catch (err) {
        setApiError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    onError: (message) => {
      setApiError(message);
      setLoading(false);
    },
  });

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setApiError(null);
    setLoading(true);
    try {
      const res = await authApi.login({ email: values.email, password: values.password });
      await persistAuth(res.accessToken, res.user, res.refreshToken ?? null);
      login({ user: authUserFromDto(res.user), token: res.accessToken });
    } catch (err) {
      setApiError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    setApiError(null);
    if (provider === 'google') {
      setLoading(true);
      signInWithGoogle();
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.loginWithApple({
        identityToken: '',
        name: 'Usuário Apple',
        email: '',
      });
      await persistAuth(res.accessToken, res.user, res.refreshToken ?? null);
      login({ user: authUserFromDto(res.user), token: res.accessToken });
    } catch (err) {
      setApiError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>Logo</Text>
          </View>

          <Text style={styles.title}>Entrar</Text>
          <Text style={styles.subtitle}>
            Acesse a sua conta e comece a gerenciar suas visitas agora.
          </Text>

          <View style={styles.form}>
            {apiError ? (
              <Text style={styles.apiError}>{apiError}</Text>
            ) : null}

            <Input
              label="E-mail"
              placeholder="seuemail@imobiliaria.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={watch('email')}
              onChangeText={(text) => setValue('email', text)}
              error={errors.email?.message}
            />

            <Input
              label="Senha"
              placeholder="••••••••"
              secureTextEntry
              value={watch('password')}
              onChangeText={(text) => setValue('password', text)}
              error={errors.password?.message}
            />

            <Button
              title={isSubmitting ? 'Entrando...' : 'Entrar'}
              onPress={handleSubmit(onSubmit)}
              loading={isSubmitting}
              style={styles.submitButton}
            />

            <Pressable
              style={styles.backLink}
              onPress={() => navigation.navigate('Register')}
              accessibilityRole="button"
            >
              <Text style={styles.backLinkText}>Não tem conta? Criar conta</Text>
            </Pressable>

            <Text style={styles.socialLabel}>ou entre com</Text>

            <View style={styles.socialRow}>
              <Button
                title=""
                variant="outline"
                onPress={() => handleSocialLogin('google')}
                style={styles.socialIconButton}
                leftIcon={<AntDesign name="google" size={20} color={theme.colors.primary} />}
                iconOnly
              />
              <Button
                title=""
                variant="outline"
                onPress={() => handleSocialLogin('apple')}
                style={styles.socialIconButton}
                leftIcon={<FontAwesome name="apple" size={20} color={theme.colors.primary} />}
                iconOnly
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: theme.spacing.lg,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  logo: {
    width: 88,
    height: 88,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  logoText: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.surface,
  },
  title: {
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  form: {
    width: '100%',
    maxWidth: 400,
  },
  apiError: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.error,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  submitButton: {
    marginTop: theme.spacing.md,
  },
  backLink: {
    marginTop: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  backLinkText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeights.medium,
    textAlign: 'center',
  },
  socialLabel: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: theme.spacing.xs,
  },
  socialIconButton: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.full,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
});
