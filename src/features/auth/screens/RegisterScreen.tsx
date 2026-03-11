import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { authApi, persistAuth, getApiErrorMessage } from '../../../core/api/authApi';
import { useAuthStore, authUserFromDto } from '../../../core/store/authStore';
import type { AuthStackParamList } from '../../../app/navigation/stacks/AuthNavigator';
import { Button, Input } from '../../../shared/components';
import { theme } from '../../../shared/theme';

const registerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('E-mail inválido'),
  phone: z
    .string()
    .optional()
    .refine((v) => !v || /^[\d\s\-\(\)]+$/.test(v), 'Use apenas números e caracteres de formatação'),
  password: z.string().min(8, 'Senha deve ter pelo menos 8 caracteres'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList, 'Register'>>();
  const login = useAuthStore((state) => state.login);
  const setLoading = useAuthStore((state) => state.setLoading);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setApiError(null);
    setLoading(true);
    try {
      const res = await authApi.register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone?.trim() || undefined,
        password: values.password,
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

          <Text style={styles.title}>Criar conta</Text>
          <Text style={styles.subtitle}>
            Preencha os dados abaixo para começar a gerenciar suas visitas.
          </Text>

          <View style={styles.form}>
            {apiError ? <Text style={styles.apiError}>{apiError}</Text> : null}

            <Input
              label="Nome"
              placeholder="Seu nome completo"
              autoCapitalize="words"
              value={watch('name')}
              onChangeText={(text) => setValue('name', text)}
              error={errors.name?.message}
            />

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
              label="Celular"
              placeholder="(11) 99999-9999 (opcional)"
              keyboardType="phone-pad"
              autoCapitalize="none"
              autoComplete="tel"
              value={watch('phone')}
              onChangeText={(text) => setValue('phone', text)}
              error={errors.phone?.message}
            />

            <Input
              label="Senha"
              placeholder="Mínimo 8 caracteres"
              secureTextEntry
              value={watch('password')}
              onChangeText={(text) => setValue('password', text)}
              error={errors.password?.message}
            />

            <Button
              title={isSubmitting ? 'Criando conta...' : 'Criar conta'}
              onPress={handleSubmit(onSubmit)}
              loading={isSubmitting}
              style={styles.submitButton}
            />

            <Pressable
              style={styles.backLink}
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
            >
              <Text style={styles.backLinkText}>Já tem uma conta? Entrar</Text>
            </Pressable>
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
    marginTop: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
  backLinkText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeights.medium,
    textAlign: 'center',
  },
});
