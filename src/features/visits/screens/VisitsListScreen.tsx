import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

import type { VisitsStackParamList } from '../../../app/navigation/stacks/VisitsStackNavigator';
import { Button, ChipRow, Chip, SkeletonBlock } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { visitsService } from '../services/visitsService';
import type { Visit } from '../types';

type DateFilter = 'all' | 'today' | 'tomorrow' | 'done';

function getDayRange(filter: DateFilter): { startDate: string; endDate: string } | null {
  const now = new Date();
  if (filter === 'today') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  }
  if (filter === 'tomorrow') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 23, 59, 59, 999);
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  }
  return null;
}

function getStatusLabel(status: Visit['status']): string {
  switch (status) {
    case 'done':
      return 'Realizada';
    case 'canceled':
      return 'Cancelada';
    default:
      return 'Agendada';
  }
}

function formatBackendDateTime(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  const hours = String(d.getUTCHours()).padStart(2, '0');
  const minutes = String(d.getUTCMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export const VisitsListScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<VisitsStackParamList, 'VisitsList'>>();
  const [dateFilter, setDateFilter] = React.useState<DateFilter>('all');

  const range = getDayRange(dateFilter);

  const { data, isLoading, isError, refetch } = useQuery<Visit[]>({
    queryKey: ['visits', { section: 'current', dateFilter, range }],
    queryFn: () => {
      if (dateFilter === 'done') {
        return visitsService.list({ status: 'done' });
      }
      if (range) {
        return visitsService.list({
          status: 'scheduled',
          startDate: range.startDate,
          endDate: range.endDate,
        });
      }
      return visitsService.list({});
    },
  });

  return (
    <View style={[styles.screen, styles.container]}>
      <ChipRow style={styles.filters}>
        <Chip
          label="Todos"
          selected={dateFilter === 'all'}
          onPress={() => setDateFilter('all')}
        />
        <Chip
          label="Hoje"
          selected={dateFilter === 'today'}
          onPress={() => setDateFilter('today')}
        />
        <Chip
          label="Amanhã"
          selected={dateFilter === 'tomorrow'}
          onPress={() => setDateFilter('tomorrow')}
        />
        <Chip
          label="Realizadas"
          selected={dateFilter === 'done'}
          onPress={() => setDateFilter('done')}
        />
      </ChipRow>

      {isLoading && !data ? (
        <View style={styles.emptyWrap}>
          {Array.from({ length: 3 }).map((_, idx) => (
            <View key={idx} style={styles.card}>
              <View style={styles.cardContent}>
                <View style={styles.cardIconWrap}>
                  <SkeletonBlock width={20} height={20} style={{ borderRadius: 10 }} />
                </View>
                <View style={styles.cardText}>
                  <View style={styles.cardHeaderRow}>
                    <SkeletonBlock width="70%" height={14} />
                    <View style={styles.statusPill}>
                      <SkeletonBlock width={100} height={14} />
                    </View>
                  </View>
                  <SkeletonBlock width="55%" height={12} style={{ marginTop: theme.spacing.xxs }} />
                  <View style={styles.dateRow}>
                    <SkeletonBlock width={70} height={12} />
                    <SkeletonBlock width="65%" height={12} />
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
      ) : isError ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.messageText}>Erro ao carregar visitas.</Text>
          <Button
            title="Tentar novamente"
            onPress={() => refetch()}
            style={{ marginTop: theme.spacing.md }}
          />
        </View>
      ) : !data || data.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.messageText}>
            {dateFilter === 'done'
              ? 'Nenhuma visita realizada.'
              : dateFilter === 'all'
                ? 'Nenhuma visita.'
                : `Nenhuma visita para ${dateFilter === 'today' ? 'hoje' : 'amanhã'}.`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => navigation.navigate('VisitDetail', { visitId: item.id })}
              android_ripple={{ color: theme.colors.border }}
            >
              <View style={styles.cardContent}>
                <View style={styles.cardIconWrap}>
                  <Ionicons name="calendar-outline" size={22} color={theme.colors.primary} />
                </View>
                <View style={styles.cardText}>
                    <View style={styles.cardHeaderRow}>
                    <Text style={styles.property} numberOfLines={1}>
                      {item.propertyTitle}
                    </Text>
                    <View style={[styles.statusPill, item.status === 'done' && styles.statusPillDone, item.status === 'canceled' && styles.statusPillCanceled]}>
                      <Text
                        style={[styles.statusPillText, item.status === 'canceled' && styles.statusPillTextCanceled]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {getStatusLabel(item.status)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.client} numberOfLines={1}>
                    {item.clientName}
                  </Text>
                  <View style={styles.dateRow}>
                    <Ionicons
                      name="time-outline"
                      size={14}
                      color={theme.colors.textSecondary}
                      style={styles.dateIcon}
                    />
                    <Text style={styles.date} numberOfLines={1}>
                      {formatBackendDateTime(item.date)}
                    </Text>
                  </View>
                  {item.propertyNotes ? (
                    <>
                      <Text style={styles.notesLabel}>Observações do imóvel</Text>
                      <Text style={styles.notes} numberOfLines={2}>
                        {item.propertyNotes}
                      </Text>
                    </>
                  ) : null}
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { backgroundColor: theme.colors.background },
  container: { flex: 1, },
  filters: {
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
  },
  listContent: { padding: theme.spacing.md, paddingBottom: 100 },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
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
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.card,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardIconWrap: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primaryLight + '30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  cardText: { flex: 1, flexShrink: 1 },
  property: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  client: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xxs,
    gap: theme.spacing.xs,
  },
  statusPill: {
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primaryLight + '30',
    alignSelf: 'flex-start',
    flexShrink: 0,
    maxWidth: 130,
  },
  statusPillDone: {
    backgroundColor: theme.colors.textSecondary + '30',
  },
  statusPillCanceled: {
    backgroundColor: theme.colors.error + '20',
  },
  statusPillText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.primary,
    textTransform: 'uppercase',
  },
  statusPillTextCanceled: {
    color: theme.colors.error,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xxs,
  },
  dateIcon: {
    marginRight: theme.spacing.xs,
  },
  notesLabel: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
  },
  notes: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  date: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    flexShrink: 1,
  },
});
