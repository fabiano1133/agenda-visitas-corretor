import React from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

import type { VisitsStackParamList } from '../../../app/navigation/stacks/VisitsStackNavigator';
import { ChipRow, Chip, Button, SkeletonBlock } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { visitsService } from '../services/visitsService';
import type { Visit, VisitStatus } from '../types';

const statusLabels: { value: VisitStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'scheduled', label: 'Agendadas' },
  { value: 'done', label: 'Concluídas' },
  { value: 'canceled', label: 'Canceladas' },
];

export const VisitsHistoryScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<VisitsStackParamList>>();
  const [selectedStatus, setSelectedStatus] = React.useState<VisitStatus | 'all'>('all');

  const { data, isLoading, isError, refetch } = useQuery<Visit[]>({
    queryKey: ['visits', { section: 'history', status: selectedStatus }],
    queryFn: () =>
      selectedStatus === 'all'
        ? visitsService.list()
        : visitsService.list({ status: selectedStatus }),
  });

  const renderFilters = () => (
    <ChipRow>
      {statusLabels.map((item) => (
        <Chip
          key={item.value}
          label={item.label}
          selected={item.value === selectedStatus}
          onPress={() => setSelectedStatus(item.value)}
        />
      ))}
    </ChipRow>
  );

  return (
    <View style={[styles.screen, styles.container]}>
      {renderFilters()}
      {isLoading && !data ? (
        <View style={styles.emptyContent}>
          <View style={{ width: '100%', gap: theme.spacing.sm }}>
            {Array.from({ length: 3 }).map((_, idx) => (
              <View key={idx} style={styles.card}>
                <View style={styles.cardContent}>
                  <View style={styles.cardIconWrap}>
                    <SkeletonBlock width={20} height={20} style={{ borderRadius: 10 }} />
                  </View>
                  <View style={styles.cardText}>
                    <SkeletonBlock width="70%" height={14} style={{ marginBottom: theme.spacing.xxs }} />
                    <SkeletonBlock width="55%" height={12} style={{ marginBottom: theme.spacing.xxs }} />
                    <SkeletonBlock width="65%" height={12} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : isError ? (
        <View style={styles.emptyContent}>
          <Text style={styles.messageText}>Erro ao carregar histórico.</Text>
          <Button
            title="Tentar novamente"
            onPress={() => refetch()}
            style={{ marginTop: theme.spacing.md }}
          />
        </View>
      ) : !data || data.length === 0 ? (
        <View style={styles.emptyContent}>
          <Text style={styles.emptyText}>Nenhuma visita encontrada para o filtro.</Text>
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
                  <Text style={styles.property}>{item.propertyTitle}</Text>
                  <Text style={styles.client}>{item.clientName}</Text>
                  <Text style={styles.date}>{new Date(item.date).toLocaleString('pt-BR')}</Text>
                  <Text style={styles.status}>{item.status}</Text>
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
  container: { flex: 1, paddingTop: theme.spacing.xs },
  emptyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  listContent: { padding: theme.spacing.md },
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
  emptyText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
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
    alignItems: 'center',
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
  cardText: { flex: 1 },
  property: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  client: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  date: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  status: {
    marginTop: theme.spacing.xs,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    textTransform: 'uppercase',
    color: theme.colors.primary,
  },
});
