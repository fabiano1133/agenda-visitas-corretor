import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, CommonActions } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAuthStore } from '../../../core/store/authStore';
import { theme } from '../../../shared/theme';
import { dashboardApi } from '../../../core/api/dashboardApi';
import { getApiErrorMessage } from '../../../core/api/httpClient';
import { visitsService } from '../../visits/services/visitsService';
import type { HomeStackParamList } from '../../../app/navigation/stacks/HomeStackNavigator';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function formatTimeOnly(iso: string): string {
  const d = new Date(iso);
  const hours = String(d.getUTCHours()).padStart(2, '0');
  const minutes = String(d.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export const HomeScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList, 'HomeMain'>>();
  const user = useAuthStore((state) => state.user);
  const firstName = user?.name?.trim().split(/\s+/)[0] || '';

  const {
    data: dashboard,
    isLoading: dashboardLoading,
    isError: dashboardError,
    error: dashboardErr,
  } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.get(),
  });

  const { data: scheduledVisits = [] } = useQuery({
    queryKey: ['visits', { status: 'scheduled' }],
    queryFn: () => visitsService.list({ status: 'scheduled' }),
  });

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const startOfTodayMs = startOfToday.getTime();
  const endOfTodayMs = endOfToday.getTime();

  const visitsToday = React.useMemo(
    () =>
      [...scheduledVisits]
        .filter((v) => {
          const t = new Date(v.date).getTime();
          return t >= startOfTodayMs && t <= endOfTodayMs;
        })
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [scheduledVisits, startOfTodayMs, endOfTodayMs]
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>
          {getGreeting()}{firstName ? `, ${firstName}` : ''}!
        </Text>
        <Pressable
          style={styles.userIconWrap}
          onPress={() => navigation.navigate('UserProfile')}
          android_ripple={{ color: theme.colors.primaryLight + '55', borderless: true }}
        >
          <Ionicons name="person-circle-outline" size={40} color={theme.colors.primary} />
        </Pressable>
      </View>

      <View style={styles.cardsRow}>
        <View style={styles.card}>
          <View style={[styles.iconWrap, styles.iconWrapPrimary]}>
            <Ionicons name="today-outline" size={24} color={theme.colors.primary} />
          </View>
          {dashboardLoading ? (
            <ActivityIndicator size="small" color={theme.colors.primary} style={styles.cardLoader} />
          ) : dashboardError ? (
            <Text style={styles.cardValue}>—</Text>
          ) : (
            <Text style={styles.cardValue}>{dashboard?.visitsThisMonth ?? 0}</Text>
          )}
          <Text style={styles.cardLabel}>Visitas este mês</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconWrap, styles.iconWrapPrimary]}>
            <Ionicons name="calendar-outline" size={24} color={theme.colors.primary} />
          </View>
          {dashboardLoading ? (
            <ActivityIndicator size="small" color={theme.colors.primary} style={styles.cardLoader} />
          ) : dashboardError ? (
            <Text style={styles.cardValue}>—</Text>
          ) : (
            <Text style={styles.cardValue}>{dashboard?.scheduledVisitsCount ?? 0}</Text>
          )}
          <Text style={styles.cardLabel}>Visitas agendadas</Text>
        </View>
      </View>

      <View style={styles.cardsRow}>
        <View style={styles.card}>
          <View style={[styles.iconWrap, styles.iconWrapSuccess]}>
            <Ionicons name="checkmark-circle-outline" size={24} color={theme.colors.success} />
          </View>
          {dashboardLoading ? (
            <ActivityIndicator size="small" color={theme.colors.success} style={styles.cardLoader} />
          ) : dashboardError ? (
            <Text style={styles.cardValue}>—</Text>
          ) : (
            <Text style={styles.cardValue}>{dashboard?.visitsCompleted ?? 0}</Text>
          )}
          <Text style={styles.cardLabel}>Visitas realizadas</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconWrap, styles.iconWrapError]}>
            <Ionicons name="close-circle-outline" size={24} color={theme.colors.error} />
          </View>
          {dashboardLoading ? (
            <ActivityIndicator size="small" color={theme.colors.error} style={styles.cardLoader} />
          ) : dashboardError ? (
            <Text style={styles.cardValue}>—</Text>
          ) : (
            <Text style={styles.cardValue}>{dashboard?.cancelledVisitsCount ?? 0}</Text>
          )}
          <Text style={styles.cardLabel}>Visitas canceladas</Text>
        </View>
      </View>

      <View style={styles.cardsRow}>
        <View style={styles.card}>
          <View style={[styles.iconWrap, styles.iconWrapPrimary]}>
            <Ionicons name="business-outline" size={24} color={theme.colors.primary} />
          </View>
          {dashboardLoading ? (
            <ActivityIndicator size="small" color={theme.colors.primary} style={styles.cardLoader} />
          ) : dashboardError ? (
            <Text style={styles.cardValue}>—</Text>
          ) : (
            <Text style={styles.cardValue}>{dashboard?.propertiesCount ?? 0}</Text>
          )}
          <Text style={styles.cardLabel}>Imóveis cadastrados</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconWrap, styles.iconWrapPrimary]}>
            <Ionicons name="people-outline" size={24} color={theme.colors.primary} />
          </View>
          {dashboardLoading ? (
            <ActivityIndicator size="small" color={theme.colors.primary} style={styles.cardLoader} />
          ) : dashboardError ? (
            <Text style={styles.cardValue}>—</Text>
          ) : (
            <Text style={styles.cardValue}>{dashboard?.clientsCount ?? 0}</Text>
          )}
          <Text style={styles.cardLabel}>Clientes cadastrados</Text>
        </View>
      </View>

      {dashboardError && (
        <View style={styles.errorBanner}>
          <Ionicons name="warning-outline" size={18} color={theme.colors.error} />
          <Text style={styles.errorBannerText}>
            {getApiErrorMessage(dashboardErr)}
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Visitas de hoje</Text>
      {visitsToday.length > 0 ? (
        <View style={styles.nextVisitsList}>
          {visitsToday.map((visit) => (
            <Pressable
              key={visit.id}
              style={styles.nextVisitItem}
              onPress={() => {
                const parent = navigation.getParent() as any;
                if (parent) {
                  parent.dispatch(
                    CommonActions.navigate({
                      name: 'Visits',
                      params: {
                        screen: 'VisitDetail',
                        params: { visitId: visit.id },
                        initial: false,
                      },
                      state: {
                        routes: [
                          { name: 'VisitsList' },
                          { name: 'VisitDetail', params: { visitId: visit.id } },
                        ],
                        index: 1,
                      },
                    } as any)
                  );
                }
              }}
              android_ripple={{ color: theme.colors.border }}
            >
              <View style={styles.nextVisitItemContent}>
                <Text style={styles.nextVisitProperty} numberOfLines={1}>
                  {visit.propertyTitle}
                </Text>
                <Text style={styles.nextVisitClient} numberOfLines={1}>
                  {visit.clientName}
                </Text>
                <Text style={styles.nextVisitTime}>
                  {formatTimeOnly(visit.date)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.highlightCard}>
          <Ionicons name="today-outline" size={28} color={theme.colors.textSecondary} />
          <Text style={styles.emptyHighlightTitle}>Nenhuma visita agendada para hoje</Text>
          <Text style={styles.emptyHighlightText}>
            Suas visitas de hoje aparecerão aqui.
          </Text>
        </View>
      )}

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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
  },
  userIconWrap: {
    marginLeft: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  card: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    ...theme.shadows.card,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  iconWrapPrimary: {
    backgroundColor: theme.colors.primaryLight + '30',
  },
  iconWrapSuccess: {
    backgroundColor: theme.colors.success + '20',
  },
  iconWrapError: {
    backgroundColor: theme.colors.error + '20',
  },
  cardValue: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.textPrimary,
  },
  cardLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xxs,
  },
  cardLoader: {
    marginVertical: theme.spacing.xxs,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.error + '18',
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  errorBannerText: {
    flex: 1,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.error,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  nextVisitsList: {
    marginBottom: theme.spacing.sm,
  },
  nextVisitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    ...theme.shadows.card,
  },
  nextVisitItemContent: {
    flex: 1,
  },
  nextVisitProperty: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
  },
  nextVisitClient: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xxs,
  },
  nextVisitTime: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeights.medium,
    marginTop: theme.spacing.xxs,
  },
  highlightCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    marginTop: theme.spacing.xs,
    ...theme.shadows.card,
    alignItems: 'center',
  },
  highlightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.xs,
    gap: theme.spacing.xxs,
  },
  highlightTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.primary,
  },
  highlightProperty: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.xxs,
  },
  highlightClient: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.xxs,
  },
  highlightDate: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeights.medium,
    alignSelf: 'flex-start',
  },
  emptyHighlightTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.xs,
  },
  emptyHighlightText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xxs,
    textAlign: 'center',
  },
});
