import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { VisitsStackParamList } from '../../../app/navigation/stacks/VisitsStackNavigator';
import { Button, Input, DatePickerField, ConfirmBottomSheet } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { propertiesService } from '../../properties/services/propertiesService';
import { clientsService, type Client } from '../../clients/services/clientsService';
import { visitsService, getApiErrorMessage } from '../services/visitsService';

type ScheduleRouteProp = RouteProp<VisitsStackParamList, 'Schedule'>;

function formatVisitDateToPicker(isoDate: string): string {
  const d = new Date(isoDate);
  const dateStr = d.toISOString().slice(0, 10);
  const hours = String(d.getUTCHours()).padStart(2, '0');
  const minutes = String(d.getUTCMinutes()).padStart(2, '0');
  return `${dateStr} ${hours}:${minutes}`;
}

// Habilita animações de layout suaves no Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export const ScheduleScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<VisitsStackParamList>>();
  const route = useRoute<ScheduleRouteProp>();
  const queryClient = useQueryClient();
  const visitId = route.params?.visitId;
  const isReschedule = !!visitId;

  const { data: listProperties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => propertiesService.list(),
  });

  const { data: existingVisit } = useQuery({
    queryKey: ['visit', visitId],
    queryFn: async () => {
      if (!visitId) return null;
      const v = await visitsService.getById(visitId);
      if (!v) throw new Error('Visita não encontrada');
      return v;
    },
    enabled: !!visitId,
  });

  const [propertyId, setPropertyId] = React.useState<string | null>(
    route.params?.propertyId ?? null,
  );
  const [propertyTitle, setPropertyTitle] = React.useState('');
  const [clientId, setClientId] = React.useState<string | null>(null);
  const [clientName, setClientName] = React.useState('');
  const [dateTime, setDateTime] = React.useState<string | null>(null);
  const [notes, setNotes] = React.useState('');
  const [expectedDuration, setExpectedDuration] = React.useState('');
  const [meetingPoint, setMeetingPoint] = React.useState('');
  const [confirmVisible, setConfirmVisible] = React.useState(false);
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [showClientSelect, setShowClientSelect] = React.useState(false);

  const { data: clients = [], isLoading: isLoadingClients } = useQuery<Client[]>({
    queryKey: ['clients'],
    queryFn: () => clientsService.list(),
  });

  React.useEffect(() => {
    if (!existingVisit) return;
    setPropertyId(existingVisit.propertyId);
    setPropertyTitle(existingVisit.propertyTitle);
    setClientId(existingVisit.clientId);
    setClientName(existingVisit.clientName);
    setDateTime(formatVisitDateToPicker(existingVisit.date));
    setNotes(existingVisit.notes ?? '');
    if (existingVisit.expectedDurationMinutes != null) {
      setExpectedDuration(String(existingVisit.expectedDurationMinutes));
    }
    setMeetingPoint(existingVisit.meetingPoint ?? '');
  }, [existingVisit]);

  // Quando veio de um imóvel específico, pré-seleciona o título assim que a lista carregar
  React.useEffect(() => {
    if (propertyId && !propertyTitle && listProperties.length > 0) {
      const prop = listProperties.find((p) => p.id === propertyId);
      if (prop) {
        setPropertyTitle(prop.title);
      }
    }
  }, [propertyId, propertyTitle, listProperties]);

  const selectedProperty = listProperties.find((p) => p.id === propertyId);
  const selectedClient = clients.find((c) => c.id === clientId) ?? null;

  const createMutation = useMutation({
    mutationFn: async (payload: {
      propertyId: string;
      clientId: string;
      date: string;
      notes?: string;
      expectedDurationMinutes?: number;
      meetingPoint?: string;
    }) => visitsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setConfirmVisible(false);
      navigation.reset({
        index: 0,
        routes: [{ name: 'VisitsList' }],
      });
    },
    onError: (err) => {
      setApiError(getApiErrorMessage(err));
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: {
      date: string;
      notes?: string;
      propertyId?: string;
      clientId?: string;
    }) =>
      visitId
        ? visitsService.update(visitId, payload)
        : Promise.reject(new Error('visitId required')),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      queryClient.invalidateQueries({ queryKey: ['visit', visitId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setConfirmVisible(false);
      navigation.reset({
        index: 0,
        routes: [{ name: 'VisitsList' }],
      });
    },
    onError: (err) => {
      setApiError(getApiErrorMessage(err));
    },
  });

  const canSubmit =
    !!propertyId &&
    !!propertyTitle &&
    !!clientId &&
    !!dateTime &&
    !!meetingPoint.trim();

  const handleOpenConfirm = () => {
    setValidationError(null);
    setApiError(null);
    if (!propertyId || !propertyTitle || !clientId) {
      setValidationError('Selecione o imóvel e o cliente.');
      return;
    }
    if (!dateTime) {
      setValidationError('Selecione data e horário.');
      return;
    }
    if (!meetingPoint.trim()) {
      setValidationError('Informe o ponto de encontro.');
      return;
    }
    setConfirmVisible(true);
  };

  const handleConfirm = async () => {
    if (!propertyId || !clientId || !dateTime) return;
    setApiError(null);
    const [datePart, timePart] = dateTime.includes(' ') ? dateTime.split(' ') : [dateTime, '09:00'];
    const dateIso = `${datePart}T${timePart}:00.000Z`;
    const durationNumber = expectedDuration.trim()
      ? Number(expectedDuration.trim())
      : undefined;
    const meetingPointValue = meetingPoint.trim() || undefined;

    if (isReschedule && visitId && clientId) {
      updateMutation.mutate({
        date: dateIso,
        notes: notes.trim() || undefined,
        propertyId,
        clientId,
        expectedDurationMinutes: durationNumber,
        meetingPoint: meetingPointValue,
      });
    } else {
      if (!selectedProperty || !clientId) return;
      createMutation.mutate({
        propertyId,
        clientId,
        date: dateIso,
        notes: notes.trim() || undefined,
        expectedDurationMinutes: durationNumber,
        meetingPoint: meetingPointValue,
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>{isReschedule ? 'Reagendar visita' : 'Agendar visita'}</Text>

        <Text style={styles.sectionLabel}>Imóvel</Text>
        {selectedProperty ? (
          <View style={styles.propertyCard}>
            <Text style={styles.propertyCardTitle} numberOfLines={2}>
              {selectedProperty.title}
            </Text>
            <Text style={styles.propertyCardAddress} numberOfLines={2}>
              {selectedProperty.address}
            </Text>
            <Text style={styles.propertyCardMeta} numberOfLines={1}>
              {selectedProperty.city} - {selectedProperty.state} • R${' '}
              {selectedProperty.price.toLocaleString('pt-BR')}
            </Text>
          </View>
        ) : (
          <Text style={styles.propertyCardPlaceholder}>
            Nenhum imóvel selecionado. Volte e escolha um imóvel para agendar a visita.
          </Text>
        )}

        <Text style={styles.sectionLabel}>Cliente</Text>
        <Pressable
          style={styles.clientSelect}
          onPress={() => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setShowClientSelect((prev) => !prev);
          }}
          android_ripple={{ color: theme.colors.border }}
        >
          <View style={styles.clientSelectContent}>
            {selectedClient ? (
              <>
                <Text style={styles.clientName} numberOfLines={1}>
                  {selectedClient.name}
                </Text>
                {(selectedClient.email || selectedClient.phone) && (
                  <Text style={styles.clientMeta} numberOfLines={1}>
                    {selectedClient.email ?? selectedClient.phone}
                  </Text>
                )}
              </>
            ) : (
              <Text style={styles.clientPlaceholder}>
                Selecionar cliente
              </Text>
            )}
          </View>
          <Text style={styles.clientChevron}>⌄</Text>
        </Pressable>

        {showClientSelect && (
          <View style={styles.clientListCard}>
            {isLoadingClients ? (
              <Text style={styles.clientListHint}>Carregando clientes...</Text>
            ) : clients.length === 0 ? (
              <Text style={styles.clientListHint}>
                Você ainda não cadastrou clientes. Vá na aba Clientes para adicionar.
              </Text>
            ) : (
              <ScrollView
                style={styles.clientListScroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {clients.map((client) => (
                  <Pressable
                    key={client.id}
                    style={styles.clientItem}
                    onPress={() => {
                      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                      setClientId(client.id);
                      setClientName(client.name);
                      setShowClientSelect(false);
                    }}
                    android_ripple={{ color: theme.colors.border }}
                  >
                    <View style={styles.clientAvatar}>
                      <Text style={styles.clientAvatarText}>
                        {client.name
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((p) => p[0]?.toUpperCase())
                          .join('')}
                      </Text>
                    </View>
                    <View style={styles.clientItemContent}>
                      <Text style={styles.clientItemName} numberOfLines={1}>
                        {client.name}
                      </Text>
                      {(client.email || client.phone) && (
                        <Text style={styles.clientItemMeta} numberOfLines={1}>
                          {client.email ?? client.phone}
                        </Text>
                      )}
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>
        )}

        <Text style={styles.sectionLabel}>Detalhes da visita</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label="Duração (minutos)"
              placeholder="Ex.: 60"
              keyboardType="numeric"
              value={expectedDuration}
              onChangeText={setExpectedDuration}
            />
          </View>
          <View style={styles.flex1}>
            <Input
              label="Ponto de encontro *"
              placeholder="Ex.: Portaria do prédio"
              value={meetingPoint}
              onChangeText={setMeetingPoint}
            />
          </View>
        </View>

        <DatePickerField
          label="Data e horário"
          value={dateTime}
          onSelect={(date: string, time: string) => setDateTime(`${date} ${time}`)}
        />

        <Input
          label="Observações (opcional)"
          placeholder="Ex.: interesse em vaga de garagem"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
        />

        {validationError ? (
          <Text style={styles.validationError}>{validationError}</Text>
        ) : null}
        {apiError ? (
          <Text style={styles.validationError}>{apiError}</Text>
        ) : null}

        <Button
          title={isReschedule ? 'Reagendar' : 'Confirmar agendamento'}
          onPress={handleOpenConfirm}
          disabled={!canSubmit}
          style={styles.submitButton}
        />
      </ScrollView>

      <ConfirmBottomSheet
        visible={confirmVisible}
        title={isReschedule ? 'Reagendar visita' : 'Confirmar visita'}
        message={
          isReschedule
            ? `Reagendar para ${dateTime ?? ''}? Cliente: ${clientName}. Imóvel: ${selectedProperty?.title ?? ''}.`
            : `Agendar visita para ${clientName} em ${selectedProperty?.title ?? ''} em ${dateTime ?? ''}?`
        }
        error={confirmVisible ? apiError : null}
        confirmLabel={isReschedule ? 'Reagendar' : 'Agendar'}
        cancelLabel="Voltar"
        onConfirm={handleConfirm}
        onCancel={() => {
          setConfirmVisible(false);
          setApiError(null);
        }}
        loading={isPending}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
  },
  title: {
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.lg,
  },
  sectionLabel: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  half: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  clientSelect: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  clientSelectContent: {
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  clientName: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
  },
  clientMeta: {
    marginTop: theme.spacing.xxs,
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  clientPlaceholder: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  clientChevron: {
    fontSize: theme.typography.fontSizes.lg,
    color: theme.colors.textSecondary,
  },
  clientListCard: {
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.md,
    maxHeight: 260,
    overflow: 'hidden',
  },
  clientListScroll: {
    maxHeight: 260,
  },
  clientListHint: {
    padding: theme.spacing.md,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  clientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  clientAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primaryLight + '33',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  clientAvatarText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.primary,
  },
  clientItemContent: {
    flex: 1,
  },
  clientItemName: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
  },
  clientItemMeta: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xxs,
  },
  propertyCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    ...theme.shadows.card,
  },
  propertyCardTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  propertyCardAddress: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  propertyCardMeta: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  propertyCardPlaceholder: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  validationError: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.error,
    marginBottom: theme.spacing.sm,
  },
  submitButton: {
    marginTop: theme.spacing.md,
  },
});
