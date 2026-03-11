import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

import { usersApi } from '../../../core/api/usersApi';
import { getApiErrorMessage } from '../../../core/api/httpClient';
import { Button, Input } from '../../../shared/components';
import { theme } from '../../../shared/theme';

const schema = z.object({
  phone: z
    .string()
    .min(1, 'Informe o número de celular')
    .regex(/^[\d\s\-\(\)]+$/, 'Use apenas números e caracteres de formatação'),
});

type FormValues = z.infer<typeof schema>;

export const AddPhoneScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const [apiError, setApiError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      usersApi.updateMe({ phone: values.phone.trim() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'me'] });
    },
    onError: (err) => {
      setApiError(getApiErrorMessage(err));
    },
  });

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone: '' },
  });

  const onSubmit = (values: FormValues) => {
    setApiError(null);
    mutation.mutate(values);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.iconWrap}>
            <Ionicons name="call-outline" size={48} color={theme.colors.primary} />
          </View>
          <Text style={styles.title}>Adicione seu celular</Text>
          <Text style={styles.subtitle}>
            Para continuar, informe seu número de celular. Assim podemos entrar em contato quando necessário.
          </Text>

          {apiError ? (
            <Text style={styles.apiError}>{apiError}</Text>
          ) : null}

          <Input
            label="Celular"
            placeholder="(11) 99999-9999"
            value={watch('phone')}
            onChangeText={(text) => setValue('phone', text)}
            error={errors.phone?.message}
            keyboardType="phone-pad"
            autoCapitalize="none"
            autoComplete="tel"
          />

          <Button
            title={mutation.isPending ? 'Salvando...' : 'Continuar'}
            onPress={handleSubmit(onSubmit)}
            loading={mutation.isPending}
            disabled={mutation.isPending}
            style={styles.button}
          />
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
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
  },
  content: {
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primaryLight + '35',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
    lineHeight: 22,
  },
  apiError: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.error,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  button: {
    marginTop: theme.spacing.sm,
  },
});
