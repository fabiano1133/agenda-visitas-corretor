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

import type { PropertyType, PropertyPurpose } from '../../../core/api/types';
import { getApiErrorMessage } from '../../../core/api/httpClient';
import { Button, Input, ChipRow, Chip } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { propertiesService } from '../services/propertiesService';
import type { PropertiesStackParamList } from '../../../app/navigation/stacks/PropertiesStackNavigator';

const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: 'APARTAMENTO', label: 'Apartamento' },
  { value: 'CASA', label: 'Casa' },
  { value: 'SALA_COMERCIAL', label: 'Sala comercial' },
];

const PROPERTY_PURPOSES: { value: PropertyPurpose; label: string }[] = [
  { value: 'VENDA', label: 'Venda' },
  { value: 'ALUGUEL', label: 'Aluguel' },
];

const propertySchema = z.object({
  title: z.string().min(3, 'Título muito curto'),
  type: z.enum(['APARTAMENTO', 'CASA', 'SALA_COMERCIAL']),
  purpose: z.enum(['VENDA', 'ALUGUEL']),
  price: z.string().min(1, 'Informe o preço'),
  street: z.string().min(2, 'Rua obrigatória'),
  number: z.string().min(1, 'Número obrigatório'),
  neighborhood: z.string().min(2, 'Bairro obrigatório'),
  city: z.string().min(2, 'Cidade obrigatória'),
  state: z.string().min(2, 'Estado obrigatório'),
  zipCode: z.string().min(8, 'CEP obrigatório (8 dígitos)'),
  notes: z.string().optional(),
});

type PropertyFormValues = z.infer<typeof propertySchema>;
type PropertyFormRouteProp = RouteProp<PropertiesStackParamList, 'PropertyForm'>;

export const PropertyFormScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<PropertyFormRouteProp>();
  const propertyId = route.params?.propertyId;
  const queryClient = useQueryClient();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: '',
      type: 'APARTAMENTO',
      purpose: 'VENDA',
      price: '',
      street: '',
      number: '',
      neighborhood: '',
      city: '',
      state: '',
      zipCode: '',
      notes: '',
    },
  });

  const { data: existingProperty, isLoading: isLoadingProperty } = useQuery({
    queryKey: ['property', propertyId],
    queryFn: () => propertiesService.getById(propertyId!),
    enabled: !!propertyId,
  });

  useEffect(() => {
    if (existingProperty) {
      reset({
        title: existingProperty.title,
        type: existingProperty.type,
        purpose: existingProperty.purpose,
        price: String(existingProperty.price),
        street: existingProperty.street,
        number: existingProperty.number,
        neighborhood: existingProperty.neighborhood,
        city: existingProperty.city,
        state: existingProperty.state,
        zipCode: existingProperty.zipCode,
        notes: existingProperty.notes ?? '',
      });
    }
  }, [existingProperty, reset]);

  const createMutation = useMutation({
    mutationFn: (payload: PropertyFormValues) => {
      const priceNum = Number(payload.price.replace(/\D/g, '')) || 0;
      return propertiesService.createWithBody({
        title: payload.title.trim(),
        type: payload.type,
        purpose: payload.purpose,
        price: priceNum,
        street: payload.street.trim(),
        number: payload.number.trim(),
        neighborhood: payload.neighborhood.trim(),
        city: payload.city.trim(),
        state: payload.state.trim(),
        zipCode: payload.zipCode.replace(/\D/g, '').slice(0, 8),
        notes: payload.notes?.trim() || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      navigation.goBack();
    },
    onError: (err) => {
      setApiError(getApiErrorMessage(err));
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: PropertyFormValues) => {
      if (!propertyId) {
        throw new Error('propertyId é obrigatório para editar');
      }
      const priceNum = Number(payload.price.replace(/\D/g, '')) || 0;
      return propertiesService.update(propertyId, {
        title: payload.title.trim(),
        type: payload.type,
        purpose: payload.purpose,
        price: priceNum,
        street: payload.street.trim(),
        number: payload.number.trim(),
        neighborhood: payload.neighborhood.trim(),
        city: payload.city.trim(),
        state: payload.state.trim(),
        zipCode: payload.zipCode.replace(/\D/g, '').slice(0, 8),
        notes: payload.notes?.trim() || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      if (propertyId) {
        queryClient.invalidateQueries({ queryKey: ['property', propertyId] });
      }
      navigation.goBack();
    },
    onError: (err) => {
      setApiError(getApiErrorMessage(err));
    },
  });

  const onSubmit = (values: PropertyFormValues) => {
    setApiError(null);
    if (propertyId) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  const isEditing = !!propertyId;
  const isPending = isSubmitting || createMutation.isPending || updateMutation.isPending || isLoadingProperty;
  const type = watch('type');
  const purpose = watch('purpose');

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
          <Text style={styles.screenTitle}>{isEditing ? 'Editar Imóvel' : 'Novo Imóvel'}</Text>
          <Text style={styles.hint}>
            Campos com * são obrigatórios. Preencha os dados principais para começar a anunciar.
          </Text>
        </View>

        {apiError ? <Text style={styles.apiError}>{apiError}</Text> : null}

        <View style={styles.form}>
          <Input
            label="Título *"
            placeholder="Ex.: Apartamento 2 quartos - Centro"
            value={watch('title')}
            onChangeText={(text) => setValue('title', text)}
            error={errors.title?.message}
          />

          <Text style={styles.sectionLabel}>Tipo do imóvel *</Text>
          <ChipRow style={styles.chipRow}>
            {PROPERTY_TYPES.map((opt) => (
              <Chip
                key={opt.value}
                label={opt.label}
                selected={type === opt.value}
                onPress={() => setValue('type', opt.value)}
              />
            ))}
          </ChipRow>

          <Text style={styles.sectionLabel}>Finalidade *</Text>
          <ChipRow style={styles.chipRow}>
            {PROPERTY_PURPOSES.map((opt) => (
              <Chip
                key={opt.value}
                label={opt.label}
                selected={purpose === opt.value}
                onPress={() => setValue('purpose', opt.value)}
              />
            ))}
          </ChipRow>

          <Input
            label="Preço (R$) *"
            placeholder="Ex.: 4000"
            keyboardType="numeric"
            value={watch('price')}
            onChangeText={(text) => setValue('price', text)}
            error={errors.price?.message}
          />

          <Text style={styles.sectionLabel}>Endereço *</Text>
          <Input
            label="Rua"
            placeholder="Nome da rua"
            value={watch('street')}
            onChangeText={(text) => setValue('street', text)}
            error={errors.street?.message}
          />
          <View style={styles.row}>
            <View style={styles.half}>
              <Input
                label="Número"
                placeholder="Nº"
                value={watch('number')}
                onChangeText={(text) => setValue('number', text)}
                error={errors.number?.message}
              />
            </View>
            <View style={styles.half}>
              <Input
                label="Bairro"
                placeholder="Bairro"
                value={watch('neighborhood')}
                onChangeText={(text) => setValue('neighborhood', text)}
                error={errors.neighborhood?.message}
              />
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.flex1}>
              <Input
                label="Cidade"
                placeholder="Cidade"
                value={watch('city')}
                onChangeText={(text) => setValue('city', text)}
                error={errors.city?.message}
              />
            </View>
            <View style={styles.stateWrap}>
              <Input
                label="Estado"
                placeholder="UF"
                value={watch('state')}
                onChangeText={(text) => setValue('state', text.toUpperCase().slice(0, 2))}
                error={errors.state?.message}
              />
            </View>
          </View>
          <Input
            label="CEP"
            placeholder="00000-000"
            keyboardType="numeric"
            value={watch('zipCode')}
            onChangeText={(text) => setValue('zipCode', text.replace(/\D/g, '').slice(0, 8))}
            error={errors.zipCode?.message}
          />

          <Input
            label="Observações (opcional)"
            placeholder="Destaque pontos fortes do imóvel (ex.: condomínio, vaga, lazer...)"
            value={watch('notes')}
            onChangeText={(text) => setValue('notes', text)}
            multiline
            numberOfLines={3}
          />

          <Button
            title={isPending ? 'Salvando...' : 'Salvar imóvel'}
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
  sectionLabel: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  chipRow: {
    marginBottom: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  half: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  stateWrap: {
    width: 88,
  },
  submitButton: {
    marginTop: theme.spacing.lg,
  },
});
