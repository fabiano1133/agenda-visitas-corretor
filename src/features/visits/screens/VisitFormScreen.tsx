import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button, Input } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { visitsService, getApiErrorMessage } from '../services/visitsService';
import { useQuery } from '@tanstack/react-query';
import { propertiesService } from '../../properties/services/propertiesService';
import { clientsService, type Client } from '../../clients/services/clientsService';
import type { Property } from '../../properties/types';

const visitSchema = z.object({
  propertyId: z.string().min(1, 'Imóvel obrigatório'),
  clientId: z.string().min(1, 'Cliente obrigatório'),
  scheduledAt: z.string().min(1, 'Data/hora obrigatória'),
  expectedDurationMinutes: z.string().optional(),
  meetingPoint: z.string().min(1, 'Ponto de encontro obrigatório'),
  notes: z.string().optional(),
});

type VisitFormValues = z.infer<typeof visitSchema>;

export const VisitFormScreen: React.FC = () => {
  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<VisitFormValues>({
    resolver: zodResolver(visitSchema),
    defaultValues: {
      propertyId: '',
      clientId: '',
      scheduledAt: '',
      expectedDurationMinutes: '',
      meetingPoint: '',
      notes: '',
    },
  });

  const [apiError, setApiError] = React.useState<string | null>(null);

  const [showPropertySelect, setShowPropertySelect] = React.useState(false);
  const [showClientSelect, setShowClientSelect] = React.useState(false);

  const { data: properties = [], isLoading: isLoadingProperties } = useQuery<Property[]>({
    queryKey: ['properties'],
    queryFn: () => propertiesService.list(),
  });

  const { data: clients = [], isLoading: isLoadingClients } = useQuery<Client[]>({
    queryKey: ['clients'],
    queryFn: () => clientsService.list(),
  });

  const onSubmit = async (values: VisitFormValues) => {
    setApiError(null);
    try {
      await visitsService.create({
        propertyId: values.propertyId,
        clientId: values.clientId,
        date: values.scheduledAt,
        expectedDurationMinutes: values.expectedDurationMinutes
          ? Number(values.expectedDurationMinutes.replace(/\D/g, '')) || undefined
          : undefined,
        meetingPoint: values.meetingPoint?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      });
    } catch (err) {
      setApiError(getApiErrorMessage(err));
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Nova Visita (API)</Text>

      {apiError ? <Text style={styles.apiError}>{apiError}</Text> : null}

      {/* Seleção de imóvel */}
      <Text style={styles.selectLabel}>Imóvel *</Text>
      <Pressable
        style={[
          styles.selectBox,
          errors.propertyId ? styles.selectBoxError : undefined,
        ]}
        onPress={() => setShowPropertySelect((prev) => !prev)}
      >
        <Text style={styles.selectText}>
          {watch('propertyId')
            ? properties.find((p) => p.id === watch('propertyId'))?.title ??
              'Imóvel selecionado'
            : isLoadingProperties
              ? 'Carregando imóveis...'
              : 'Selecione um imóvel'}
        </Text>
      </Pressable>
      {errors.propertyId?.message ? (
        <Text style={styles.errorText}>{errors.propertyId.message}</Text>
      ) : null}
      {showPropertySelect && !isLoadingProperties && (
        <View style={styles.selectList}>
          {properties.map((property) => (
            <Pressable
              key={property.id}
              style={styles.selectItem}
              onPress={() => {
                setValue('propertyId', property.id);
                setShowPropertySelect(false);
              }}
            >
              <Text style={styles.selectItemTitle} numberOfLines={1}>
                {property.title}
              </Text>
              <Text style={styles.selectItemSubtitle} numberOfLines={1}>
                {property.city} - {property.state}
              </Text>
            </Pressable>
          ))}
          {properties.length === 0 && (
            <Text style={styles.selectEmpty}>
              Nenhum imóvel encontrado. Cadastre um imóvel primeiro.
            </Text>
          )}
        </View>
      )}

      {/* Seleção de cliente */}
      <Text style={[styles.selectLabel, { marginTop: theme.spacing.md }]}>Cliente *</Text>
      <Pressable
        style={[
          styles.selectBox,
          errors.clientId ? styles.selectBoxError : undefined,
        ]}
        onPress={() => setShowClientSelect((prev) => !prev)}
      >
        <Text style={styles.selectText}>
          {watch('clientId')
            ? clients.find((c) => c.id === watch('clientId'))?.name ??
              'Cliente selecionado'
            : isLoadingClients
              ? 'Carregando clientes...'
              : 'Selecione um cliente'}
        </Text>
      </Pressable>
      {errors.clientId?.message ? (
        <Text style={styles.errorText}>{errors.clientId.message}</Text>
      ) : null}
      {showClientSelect && !isLoadingClients && (
        <View style={styles.selectList}>
          {clients.map((client) => (
            <Pressable
              key={client.id}
              style={styles.selectItem}
              onPress={() => {
                setValue('clientId', client.id);
                setShowClientSelect(false);
              }}
            >
              <Text style={styles.selectItemTitle} numberOfLines={1}>
                {client.name}
              </Text>
              {client.phone ? (
                <Text style={styles.selectItemSubtitle} numberOfLines={1}>
                  {client.phone}
                </Text>
              ) : null}
            </Pressable>
          ))}
          {clients.length === 0 && (
            <Text style={styles.selectEmpty}>
              Nenhum cliente encontrado. Cadastre um cliente primeiro.
            </Text>
          )}
        </View>
      )}
      <Input
        label="Data e hora (ISO)"
        placeholder="2026-03-06T16:30:00.000Z"
        value={watch('scheduledAt')}
        onChangeText={(text) => setValue('scheduledAt', text)}
        error={errors.scheduledAt?.message}
      />
      <Input
        label="Duração (minutos, opcional)"
        placeholder="60"
        keyboardType="numeric"
        value={watch('expectedDurationMinutes') ? String(watch('expectedDurationMinutes')) : ''}
        onChangeText={(text) => setValue('expectedDurationMinutes', text as any)}
        error={errors.expectedDurationMinutes?.message}
      />
      <Input
        label="Ponto de encontro *"
        placeholder="Portaria do prédio"
        value={watch('meetingPoint') ?? ''}
        onChangeText={(text) => setValue('meetingPoint', text)}
        error={errors.meetingPoint?.message}
      />
      <Input
        label="Observações (opcional)"
        placeholder="Levar material impresso"
        value={watch('notes') ?? ''}
        onChangeText={(text) => setValue('notes', text)}
        multiline
        numberOfLines={3}
      />

      <Button
        title={isSubmitting ? 'Salvando...' : 'Salvar visita'}
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        style={styles.submitButton}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
  },
  title: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  apiError: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.error,
    marginBottom: theme.spacing.sm,
  },
  selectLabel: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  selectBox: {
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
  },
  selectBoxError: {
    borderColor: theme.colors.error,
  },
  selectText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textPrimary,
  },
  selectList: {
    marginTop: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    maxHeight: 220,
    overflow: 'hidden',
  },
  selectItem: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  selectItemTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textPrimary,
  },
  selectItemSubtitle: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  selectEmpty: {
    padding: theme.spacing.sm,
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  errorText: {
    marginTop: theme.spacing.xxs,
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.error,
  },
  submitButton: {
    marginTop: theme.spacing.md,
  },
});
