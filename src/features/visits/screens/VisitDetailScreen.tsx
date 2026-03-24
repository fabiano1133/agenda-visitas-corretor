import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

import type { VisitsStackParamList } from '../../../app/navigation/stacks/VisitsStackNavigator';
import { Button, SkeletonBlock } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { visitsService } from '../services/visitsService';

type VisitDetailRouteProp = RouteProp<VisitsStackParamList, 'VisitDetail'>;

function formatBackendDateTime(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  const hours = String(d.getUTCHours()).padStart(2, '0');
  const minutes = String(d.getUTCMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export const VisitDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<VisitsStackParamList, 'VisitDetail'>>();
  const route = useRoute<VisitDetailRouteProp>();
  const queryClient = useQueryClient();
  const { visitId } = route.params;

  const { data: visit, isLoading, isError } = useQuery({
    queryKey: ['visit', visitId],
    queryFn: async () => {
      const v = await visitsService.getById(visitId);
      if (!v) throw new Error('Visita não encontrada');
      return v;
    },
    enabled: !!visitId,
  });

  const updateMutation = useMutation({
    mutationFn: ({ status }: { status: 'scheduled' | 'done' | 'canceled' }) =>
      status === 'canceled'
        ? visitsService.cancel(visitId)
        : visitsService.update(visitId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      queryClient.invalidateQueries({ queryKey: ['visit', visitId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      navigation.goBack();
    },
  });

  const handleCancel = () => updateMutation.mutate({ status: 'canceled' });
  const handleComplete = () => updateMutation.mutate({ status: 'done' });
  const handleReschedule = () => {
    if (visit) navigation.navigate('Schedule', { visitId: visit.id });
  };

  if (isLoading || !visit) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.iconWrap}>
          <SkeletonBlock width={44} height={44} style={{ borderRadius: 22 }} />
        </View>

        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <SkeletonBlock width="80%" height={16} style={{ marginBottom: theme.spacing.xxs }} />
              <SkeletonBlock width="55%" height={12} />
            </View>
            <View style={styles.statusPills}>
              <View style={styles.statusPill}>
                <SkeletonBlock width={90} height={14} style={{ borderRadius: theme.radius.full }} />
              </View>
              <View style={[styles.statusPill, styles.confirmationPill]}>
                <SkeletonBlock width={70} height={14} style={{ borderRadius: theme.radius.full }} />
              </View>
            </View>
          </View>

          <View style={styles.infoRow}>
            <SkeletonBlock width={16} height={16} style={{ borderRadius: 8, marginRight: theme.spacing.xs }} />
            <SkeletonBlock width="65%" height={12} />
          </View>

          <View style={styles.section}>
            <SkeletonBlock width="55%" height={12} style={{ marginBottom: theme.spacing.xxs }} />
            <SkeletonBlock width="95%" height={14} />
            <SkeletonBlock width="85%" height={14} style={{ marginTop: theme.spacing.xxs }} />
          </View>

          <View style={styles.actions}>
            <SkeletonBlock width="45%" height={44} />
            <SkeletonBlock width="45%" height={44} />
          </View>
        </View>
      </ScrollView>
    );
  }

  if (isError) {
    return (
      <View style={[styles.center, styles.screen]}>
        <Text style={styles.messageText}>Visita não encontrada.</Text>
        <Button title="Voltar" onPress={() => navigation.goBack()} style={{ marginTop: theme.spacing.md }} />
      </View>
    );
  }

  const dateFormatted = formatBackendDateTime(visit.date);

  const statusLabel =
    visit.status === 'scheduled'
      ? 'Agendada'
      : visit.status === 'done'
        ? 'Concluída'
        : 'Cancelada';

  const canAct = visit.status === 'scheduled';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.iconWrap}>
        <Ionicons name="calendar" size={40} color={theme.colors.primary} />
      </View>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.mainTitle} numberOfLines={2}>
              {visit.propertyTitle}
            </Text>
            <Text style={styles.subTitle}>{visit.clientName}</Text>
          </View>
          <View style={styles.statusPills}>
            <View style={styles.statusPill}>
              <Text style={styles.statusPillText}>{statusLabel}</Text>
            </View>
            {visit.confirmationStatus && (
              <View style={[styles.statusPill, styles.confirmationPill]}>
                <Text style={styles.statusPillText}>{visit.confirmationStatus}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="time-outline"
            size={16}
            color={theme.colors.textSecondary}
            style={styles.infoIcon}
          />
          <Text style={styles.infoText}>{dateFormatted}</Text>
        </View>

        {visit.propertyNotes && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Observações do imóvel</Text>
            <Text style={styles.value}>{visit.propertyNotes}</Text>
          </View>
        )}

        {visit.notes ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Observações da visita</Text>
            <Text style={styles.value}>{visit.notes}</Text>
          </View>
        ) : null}
      </View>

      {canAct && (
        <View style={styles.actions}>
          <Button
            title="Concluir"
            onPress={handleComplete}
            loading={updateMutation.isPending}
            style={styles.actionButton}
          />
          <Button
            title="Reagendar"
            variant="outline"
            onPress={handleReschedule}
            style={styles.actionButton}
          />
          <Button
            title="Cancelar visita"
            variant="outline"
            onPress={handleCancel}
            style={styles.actionButton}
          />
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  loadingText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  messageText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textPrimary,
  },
  iconWrap: {
    alignSelf: 'center',
    marginBottom: theme.spacing.md,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: theme.colors.primaryLight + '40',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  mainTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  subTitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  statusPills: {
    alignItems: 'flex-end',
    gap: theme.spacing.xxs,
  },
  statusPill: {
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primaryLight + '30',
  },
  confirmationPill: {
    backgroundColor: theme.colors.success + '25',
  },
  statusPillText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.primary,
    textTransform: 'uppercase',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  infoIcon: {
    marginRight: theme.spacing.xs,
  },
  infoText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  section: {
    marginTop: theme.spacing.sm,
  },
  sectionLabel: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  value: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textPrimary,
  },
  actions: { gap: theme.spacing.sm },
  actionButton: { marginBottom: theme.spacing.xs },
});
