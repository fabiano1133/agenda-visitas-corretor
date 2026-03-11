import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';

import { getApiErrorMessage } from '../../../core/api/httpClient';
import { Button, Input } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { clientsService } from '../services/clientsService';
import type { ClientsStackParamList } from '../../../app/navigation/stacks/ClientsStackNavigator';

const clientSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  phone: z.string().optional(),
  email: z.string().optional(),
  notes: z.string().optional(),
});

type ClientFormValues = z.infer<typeof clientSchema>;
type ClientFormRouteProp = RouteProp<ClientsStackParamList, 'ClientForm'>;

export const ClientFormScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<ClientFormRouteProp>();
  const clientId = route.params?.clientId;
  const queryClient = useQueryClient();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      notes: '',
    },
  });

  const { data: existingClient, isLoading: isLoadingClient } = useQuery({
    queryKey: ['client', clientId],
    queryFn: () => clientsService.getById(clientId!),
    enabled: !!clientId,
  });

  useEffect(() => {
    if (existingClient) {
      reset({
        name: existingClient.name,
        phone: existingClient.phone ?? '',
        email: existingClient.email ?? '',
        notes: existingClient.notes ?? '',
      });
    }
  }, [existingClient, reset]);

  const createMutation = useMutation({
    mutationFn: (payload: ClientFormValues) =>
      clientsService.create({
        name: payload.name.trim(),
        phone: payload.phone?.trim() || undefined,
        email: payload.email?.trim() || undefined,
        notes: payload.notes?.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      navigation.goBack();
    },
    onError: (err) => {
      setApiError(getApiErrorMessage(err));
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: ClientFormValues) => {
      if (!clientId) {
        throw new Error('clientId é obrigatório para editar');
      }
      return clientsService.update(clientId, {
        name: payload.name.trim(),
        phone: payload.phone?.trim() || undefined,
        email: payload.email?.trim() || undefined,
        notes: payload.notes?.trim() || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      if (clientId) {
        queryClient.invalidateQueries({ queryKey: ['client', clientId] });
      }
      navigation.goBack();
    },
    onError: (err) => {
      setApiError(getApiErrorMessage(err));
    },
  });

  const onSubmit = (values: ClientFormValues) => {
    setApiError(null);
    if (clientId) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  const isEditing = !!clientId;
  const isPending = isSubmitting || createMutation.isPending || updateMutation.isPending || isLoadingClient;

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
        <View style={styles.header}>
          <Text style={styles.screenTitle}>{isEditing ? 'Editar cliente' : 'Novo cliente'}</Text>
          <Text style={styles.hint}>
            Campos com * são obrigatórios. Use este cadastro para reutilizar clientes em várias visitas.
          </Text>
        </View>

        {apiError ? <Text style={styles.apiError}>{apiError}</Text> : null}

        <View style={styles.form}>
          <Input
            label="Nome *"
            placeholder="Nome completo do cliente"
            value={watch('name')}
            onChangeText={(text) => setValue('name', text)}
            error={errors.name?.message}
          />

          <Input
            label="Telefone"
            placeholder="(11) 99999-9999"
            value={watch('phone')}
            onChangeText={(text) => setValue('phone', text)}
            keyboardType="phone-pad"
            error={errors.phone?.message}
          />

          <Input
            label="E-mail (opcional)"
            placeholder="cliente@exemplo.com"
            value={watch('email')}
            onChangeText={(text) => setValue('email', text)}
            autoCapitalize="none"
            keyboardType="email-address"
            error={errors.email?.message}
          />

          <Input
            label="Observações (opcional)"
            placeholder="Ex.: prefere contato por WhatsApp"
            value={watch('notes')}
            onChangeText={(text) => setValue('notes', text)}
            multiline
            numberOfLines={3}
            error={errors.notes?.message}
          />

          <Button
            title={isPending ? (isEditing ? 'Salvando...' : 'Cadastrando...') : isEditing ? 'Salvar alterações' : 'Salvar cliente'}
            onPress={handleSubmit(onSubmit)}
            loading={isPending}
            style={styles.submitButton}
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
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    maxWidth: 520,
    marginBottom: theme.spacing.sm,
  },
  screenTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  hint: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  apiError: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.error,
    marginBottom: theme.spacing.sm,
  },
  form: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    ...theme.shadows.card,
    gap: theme.spacing.xs,
  },
  submitButton: {
    marginTop: theme.spacing.lg,
  },
});

