import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking, Animated } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, CommonActions } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAuthStore } from '../../../core/store/authStore';
import { theme } from '../../../shared/theme';
import { dashboardApi } from '../../../core/api/dashboardApi';
import { getApiErrorMessage } from '../../../core/api/httpClient';
import { usersApi } from '../../../core/api/usersApi';
import { visitsService } from '../../visits/services/visitsService';
import { SkeletonBlock } from '../../../shared/components';
import type { HomeStackParamList } from '../../../app/navigation/stacks/HomeStackNavigator';

type AgendaPeriod = 'today' | 'week' | 'month';

function getPeriodLabel(period: AgendaPeriod): string {
  switch (period) {
    case 'today':
      return 'Hoje';
    case 'week':
      return 'Semana';
    case 'month':
      return 'Mês';
    default:
      return 'Hoje';
  }
}

function formatTimeOnly(iso: string): string {
  const d = new Date(iso);
  const hours = String(d.getUTCHours()).padStart(2, '0');
  const minutes = String(d.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function formatDateOnly(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

function normalizePhone(phone?: string | null): string | null {
  const digits = (phone ?? '').replace(/\D/g, '');
  return digits || null;
}

export const HomeScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList, 'HomeMain'>>();
  const user = useAuthStore((state) => state.user);
  const firstName = user?.name?.trim().split(/\s+/)[0] || '';
  const [agendaPeriod, setAgendaPeriod] = React.useState<AgendaPeriod>('today');

  const SEGMENTS: { key: AgendaPeriod; label: string }[] = React.useMemo(
    () => [
      { key: 'today', label: 'Hoje' },
      { key: 'week', label: 'Semana' },
      { key: 'month', label: 'Mês' },
    ],
    []
  );

  const activeIndex = agendaPeriod === 'today' ? 0 : agendaPeriod === 'week' ? 1 : 2;
  const indicatorTranslateX = React.useRef(new Animated.Value(0)).current;
  const [segmentWrapWidth, setSegmentWrapWidth] = React.useState(0);

  React.useEffect(() => {
    const padding = 4;
    const innerWidth = Math.max(segmentWrapWidth - padding * 2, 0);
    const indicatorWidth = innerWidth / SEGMENTS.length;
    Animated.spring(indicatorTranslateX, {
      toValue: indicatorWidth * activeIndex,
      useNativeDriver: true,
      friction: 6,
      tension: 120,
    }).start();
  }, [activeIndex, indicatorTranslateX, segmentWrapWidth, SEGMENTS.length]);

  const {
    data: dashboard,
    isLoading: dashboardLoading,
    isError: dashboardError,
    error: dashboardErr,
  } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.get(),
  });

  const { data: scheduledVisits = [], isLoading: scheduledVisitsLoading } = useQuery({
    queryKey: ['visits', { status: 'scheduled' }],
    queryFn: () => visitsService.list({ status: 'scheduled' }),
  });

  const { data: me } = useQuery({
    queryKey: ['user', 'me'],
    queryFn: () => usersApi.me(),
  });
  const subscription = me?.subscription ?? null;
  const isPro = subscription?.plan === 'PRO_MONTHLY' || subscription?.plan === 'PRO_YEARLY';

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const startOfTodayMs = startOfToday.getTime();
  const endOfTodayMs = endOfToday.getTime();

  const endOfWeek = React.useMemo(() => {
    const d = new Date(now);
    d.setDate(d.getDate() + 6);
    d.setHours(23, 59, 59, 999);
    return d.getTime();
  }, [now]);

  const endOfMonth = React.useMemo(() => {
    const d = new Date(now);
    d.setDate(d.getDate() + 29); // ~30 dias
    d.setHours(23, 59, 59, 999);
    return d.getTime();
  }, [now]);

  const agendaRange = React.useMemo(() => {
    if (agendaPeriod === 'today') return { startMs: startOfTodayMs, endMs: endOfTodayMs };
    if (agendaPeriod === 'week') return { startMs: startOfTodayMs, endMs: endOfWeek };
    return { startMs: startOfTodayMs, endMs: endOfMonth };
  }, [agendaPeriod, startOfTodayMs, endOfTodayMs, endOfWeek, endOfMonth]);

  const agendaVisits = React.useMemo(
    () =>
      [...scheduledVisits]
        .filter((v) => {
          const t = new Date(v.date).getTime();
          return t >= agendaRange.startMs && t <= agendaRange.endMs;
        })
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [scheduledVisits, agendaRange.startMs, agendaRange.endMs]
  );

  const agendaCount = agendaVisits.length;
  const agendaSubtitle = `${getPeriodLabel(agendaPeriod)}, ${agendaCount} visitas agendadas.`;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      stickyHeaderIndices={[0]}
    >
      <View style={styles.topHeader}>
        <View style={styles.topHeaderRow}>
          <View style={styles.topHeaderText}>
            <Text style={styles.topHeaderGreeting}>
              Olá, {firstName || '—'}
            </Text>
            {scheduledVisitsLoading ? (
              <SkeletonBlock
                width={170}
                height={12}
                style={styles.topHeaderSubtitleSkeleton}
              />
            ) : (
              <Text style={styles.topHeaderSubtitle}>{agendaSubtitle}</Text>
            )}
          </View>
          <Pressable
            style={styles.profileIconWrap}
            onPress={() => navigation.navigate('UserProfile')}
            android_ripple={{ color: '#ffffff55', borderless: true }}
          >
            <Ionicons name="person-circle-outline" size={40} color={theme.colors.surface} />
          </Pressable>
        </View>
      </View>

      <View style={styles.cardsRow}>
        <View style={styles.card}>
          <View style={[styles.iconWrap, styles.iconWrapPrimary]}>
            <Ionicons name="today-outline" size={24} color={theme.colors.primary} />
          </View>
          {dashboardLoading ? (
            <SkeletonBlock width="55%" height={28} style={styles.cardValueSkeleton} />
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
            <SkeletonBlock width="55%" height={28} style={styles.cardValueSkeleton} />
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
            <SkeletonBlock width="55%" height={28} style={styles.cardValueSkeleton} />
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
            <SkeletonBlock width="55%" height={28} style={styles.cardValueSkeleton} />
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
            <SkeletonBlock width="55%" height={28} style={styles.cardValueSkeleton} />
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
            <SkeletonBlock width="55%" height={28} style={styles.cardValueSkeleton} />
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

      <View
        style={styles.agendaSegmentWrap}
        onLayout={(e) => setSegmentWrapWidth(e.nativeEvent.layout.width)}
      >
        {/** Indicador animado (fundo do segmento ativo) */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.agendaSegmentIndicator,
            {
              width:
                segmentWrapWidth > 0 ? (Math.max(segmentWrapWidth - 8, 0) / SEGMENTS.length) : 0,
              transform: [{ translateX: indicatorTranslateX }],
            },
          ]}
        />

        <Pressable
          style={styles.agendaSegmentButton}
          onPress={() => setAgendaPeriod('today')}
        >
          <Text
            style={[
              styles.agendaSegmentLabel,
              agendaPeriod === 'today' && styles.agendaSegmentLabelActive,
            ]}
          >
            Hoje
          </Text>
        </Pressable>

        <Pressable
          style={styles.agendaSegmentButton}
          onPress={() => setAgendaPeriod('week')}
        >
          <Text
            style={[
              styles.agendaSegmentLabel,
              agendaPeriod === 'week' && styles.agendaSegmentLabelActive,
            ]}
          >
            Semana
          </Text>
        </Pressable>

        <Pressable
          style={styles.agendaSegmentButton}
          onPress={() => setAgendaPeriod('month')}
        >
          <Text
            style={[
              styles.agendaSegmentLabel,
              agendaPeriod === 'month' && styles.agendaSegmentLabelActive,
            ]}
          >
            Mês
          </Text>
        </Pressable>
      </View>

      {scheduledVisitsLoading ? (
        <View style={styles.agendaSkeletonList}>
          {Array.from({ length: 3 }).map((_, idx) => (
            <View key={idx} style={styles.agendaSkeletonCard}>
              <View style={styles.agendaCardTop}>
                  <View style={styles.agendaCardTimeWrap}>
                    <SkeletonBlock width={56} height={24} style={{ marginTop: 2 }} />
                    <SkeletonBlock width={92} height={12} />
                  </View>
                <View style={styles.agendaCardText}>
                  <SkeletonBlock width="70%" height={14} style={{ marginBottom: theme.spacing.xxs }} />
                  <SkeletonBlock width="90%" height={12} />
                </View>
              </View>
              <View style={styles.agendaCardActions}>
                <View style={{ flex: 1 }} />
                <View style={{ flex: 1 }} />
              </View>
              <View style={styles.agendaCardStatusRow}>
                <SkeletonBlock width={90} height={18} style={{ borderRadius: theme.radius.full }} />
              </View>
            </View>
          ))}
        </View>
      ) : agendaVisits.length > 0 ? (
        <View style={styles.agendaCardsList}>
          {agendaVisits.map((visit) => {
            const statusLabel = visit.status === 'scheduled' ? 'Pendente' : visit.status;
            return (
              <View key={visit.id} style={styles.agendaCard}>
                <Pressable
                  style={styles.agendaCardPressArea}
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
                  <View style={styles.agendaCardTop}>
                    <View style={styles.agendaCardTimeWrap}>
                      <Text style={styles.agendaCardTime}>{formatTimeOnly(visit.date)}</Text>
                      <Text style={styles.agendaCardDate}>{formatDateOnly(visit.date)}</Text>
                    </View>

                    <View style={styles.agendaCardText}>
                      <Text style={styles.agendaCardClient} numberOfLines={1}>
                        {visit.clientName}
                      </Text>
                      <Text style={styles.agendaCardProperty} numberOfLines={1}>
                        {visit.propertyTitle}
                      </Text>
                    </View>
                  </View>
                </Pressable>

                <View style={styles.agendaCardActions}>
                  {isPro ? (
                    <Pressable
                      style={({ pressed }) => [styles.actionWhatsapp, pressed && styles.actionWhatsappPressed]}
                      onPress={() => {
                        const digits = normalizePhone(visit.clientPhone);
                        if (!digits) return;
                        const msg = `Olá! Estou entrando em contato sobre nossa visita em ${formatDateOnly(
                          visit.date
                        )} às ${formatTimeOnly(visit.date)}.`;
                        const url = `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
                        Linking.openURL(url);
                      }}
                    >
                      <Ionicons name="logo-whatsapp" size={18} color={theme.colors.surface} />
                      <Text style={styles.actionSolidText}>WhatsApp</Text>
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.agendaCardStatusRow}>
                  <View style={styles.statusPill}>
                    <Ionicons name="time-outline" size={14} color="#B45309" />
                    <Text style={styles.statusPillText}>{statusLabel}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.highlightCard}>
          <Ionicons name="today-outline" size={28} color={theme.colors.textSecondary} />
          <Text style={styles.emptyHighlightTitle}>
            Nenhuma visita agendada para {getPeriodLabel(agendaPeriod).toLowerCase()}.
          </Text>
          <Text style={styles.emptyHighlightText}>
            Suas visitas aparecerão aqui.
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
    paddingTop: 0,
    paddingHorizontal: theme.spacing.md,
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

  // --- Agenda (layout do print) ---
  topHeader: {
    backgroundColor: theme.colors.primary,
    paddingTop: 72,
    paddingBottom: 18,
    paddingHorizontal: theme.spacing.md,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius:18,
    marginBottom: theme.spacing.sm,
    marginHorizontal: -theme.spacing.md,
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  topHeaderText: {
    flex: 1,
    paddingRight: theme.spacing.sm,
  },
  topHeaderGreeting: {
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.surface,
    marginBottom: 2,
  },
  topHeaderSubtitle: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.surface,
    opacity: 0.92,
  },
  topHeaderSubtitleSkeleton: {
    opacity: 1,
  },
  profileIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff22',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffffff55',
  },

  agendaSegmentWrap: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary + '14',
    padding: 4,
    borderRadius: 14,
    position: 'relative',
    overflow: 'hidden',
    ...theme.shadows.card,
    marginBottom: theme.spacing.sm,
  },
  agendaSegmentButton: {
    flex: 1,
    paddingVertical: theme.spacing.xs,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  agendaSegmentButtonActive: {
    backgroundColor: 'transparent',
  },
  agendaSegmentLabel: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textSecondary,
  },
  agendaSegmentLabelActive: {
    color: theme.colors.primary,
  },

  agendaSegmentIndicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.card,
  },

  agendaCardsList: {
    gap: theme.spacing.sm,
  },
  agendaCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    ...theme.shadows.card,
  },
  agendaCardPressArea: {
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  agendaCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: theme.spacing.sm,
  },
  agendaCardTime: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.textPrimary,
    marginTop: 2,
    minWidth: 56,
  },
  agendaCardTimeWrap: {
    minWidth: 72,
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  agendaCardDate: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeights.medium,
    marginTop: theme.spacing.xxs,
  },
  agendaCardText: {
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  agendaCardClient: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  agendaCardProperty: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  agendaCardActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xxs,
    justifyContent: 'space-between',
  },

  cardValueSkeleton: {
    marginBottom: theme.spacing.xxs,
  },

  agendaSkeletonList: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  agendaSkeletonCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    ...theme.shadows.card,
  },

  actionWhatsapp: {
    flex: 1,
    backgroundColor: theme.colors.success,
    borderRadius: theme.radius.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
  },
  actionWhatsappPressed: {
    opacity: 0.85,
  },
  actionSolidText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.surface,
  },

  actionOutline: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
  },
  actionOutlinePressed: {
    opacity: 0.85,
  },
  actionOutlineText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.primary,
  },
  actionDisabled: {
    opacity: 0.5,
  },

  agendaCardStatusRow: {
    marginTop: theme.spacing.sm,
  },
  statusPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: '#F59E0B33',
  },
  statusPillText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.semibold,
    color: '#B45309',
  },
});
