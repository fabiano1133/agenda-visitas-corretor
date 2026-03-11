import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Pressable, Linking, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { authApi } from '../../../core/api/authApi';
import { billingApi } from '../../../core/api/billingApi';
import { usersApi } from '../../../core/api/usersApi';
import type { UserMeDto } from '../../../core/api/types';
import { APP_BASE_URL } from '../../../core/api/config';
import { useAuthStore } from '../../../core/store/authStore';
import type { HomeStackParamList } from '../../../app/navigation/stacks/HomeStackNavigator';
import { theme } from '../../../shared/theme';

function getInitials(name?: string | null): string {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

function formatDate(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function getPlanLabel(plan?: string | null): string {
  switch (plan) {
    case 'PRO_MONTHLY':
      return 'Pro Mensal';
    case 'PRO_YEARLY':
      return 'Pro Anual';
    case 'FREE':
    default:
      return 'Free';
  }
}

function getSubscriptionStatusLabel(status?: string | null): string {
  switch (status) {
    case 'TRIALING':
      return 'Período de teste';
    case 'ACTIVE':
      return 'Ativo';
    case 'PAST_DUE':
      return 'Pagamento pendente';
    case 'CANCELED':
      return 'Cancelado';
    default:
      return 'Sem assinatura';
  }
}

export const UserProfileScreen: React.FC = () => {
  const authUser = useAuthStore((state) => state.user);
  const logoutStore = useAuthStore((state) => state.logout);
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList, 'UserProfile'>>();
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [upgradeLoading, setUpgradeLoading] = React.useState(false);
  const [portalLoading, setPortalLoading] = React.useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authApi.logout();
    } finally {
      logoutStore();
      setLoggingOut(false);
    }
  };

  const handleBecomePro = async () => {
    if (upgradeLoading) return;
    setUpgradeLoading(true);
    try {
      const { url } = await billingApi.checkout({
        plan: 'pro_monthly',
        successUrl: `${APP_BASE_URL}/checkout/success`,
        cancelUrl: `${APP_BASE_URL}/checkout/cancel`,
      });
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Erro', 'Não foi possível abrir a página de checkout.');
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível iniciar o checkout. Tente novamente.');
    } finally {
      setUpgradeLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    if (portalLoading) return;
    setPortalLoading(true);
    try {
      const { url } = await billingApi.portal({
        returnUrl: `${APP_BASE_URL}/configuracoes`,
      });
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Erro', 'Não foi possível abrir o portal de cobrança.');
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível abrir o portal. Tente novamente.');
    } finally {
      setPortalLoading(false);
    }
  };

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery<UserMeDto>({
    queryKey: ['user', 'me'],
    queryFn: () => usersApi.me(),
  });

  const user = data ?? authUser;
  const subscription = data?.subscription ?? null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(user?.name ?? user?.email)}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.name} numberOfLines={1}>
            {user?.name || 'Usuário'}
          </Text>
          {user?.email ? (
            <Text style={styles.email} numberOfLines={1}>
              {user.email}
            </Text>
          ) : null}
        </View>
        <Pressable
          style={({ pressed }) => [styles.logoutButton, pressed && styles.logoutButtonPressed]}
          onPress={handleLogout}
          disabled={loggingOut}
          android_ripple={{ color: theme.colors.primaryLight + '44' }}
        >
          <Ionicons
            name="log-out-outline"
            size={22}
            color={theme.colors.error}
          />
        </Pressable>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons
            name="star-outline"
            size={18}
            color={theme.colors.primary}
            style={styles.sectionIcon}
          />
          <Text style={styles.sectionTitle}>Plano e assinatura</Text>
        </View>

        {isLoading && !data ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Carregando informações do plano...</Text>
          </View>
        ) : isError ? (
          <Pressable onPress={() => refetch()} style={styles.errorBlock}>
            <Ionicons name="cloud-offline-outline" size={24} color={theme.colors.textSecondary} />
            <Text style={styles.errorBlockText}>Não foi possível carregar os dados.</Text>
            <Text style={styles.errorBlockHint}>Toque para tentar novamente</Text>
          </Pressable>
        ) : subscription ? (
          <View style={styles.planContent}>
            <View style={[styles.planBadge, subscription.plan !== 'FREE' && styles.planBadgePro]}>
              <Text style={[styles.planBadgeText, subscription.plan !== 'FREE' && styles.planBadgeTextPro]}>
                {getPlanLabel(subscription.plan)}
              </Text>
            </View>
            <View style={styles.planStatusRow}>
              <Text style={styles.planStatusLabel}>Status</Text>
              <View style={[styles.statusChip, subscription.status === 'ACTIVE' && styles.statusChipActive, subscription.status === 'TRIALING' && styles.statusChipTrial]}>
                <Text style={styles.statusChipText}>{getSubscriptionStatusLabel(subscription.status)}</Text>
              </View>
            </View>
            {formatDate(subscription.currentPeriodEnd) ? (
              <View style={styles.planMetaRow}>
                <Ionicons name="calendar-outline" size={14} color={theme.colors.textSecondary} style={styles.planMetaIcon} />
                <Text style={styles.planMetaText}>Próxima renovação em {formatDate(subscription.currentPeriodEnd)}</Text>
              </View>
            ) : null}
            {formatDate(subscription.trialEndsAt) ? (
              <View style={styles.planMetaRow}>
                <Ionicons name="time-outline" size={14} color={theme.colors.primary} style={styles.planMetaIcon} />
                <Text style={styles.planMetaText}>Período de teste até {formatDate(subscription.trialEndsAt)}</Text>
              </View>
            ) : null}
            <View style={styles.planBenefits}>
              <View style={styles.bulletRow}>
                <Ionicons name="calendar-outline" size={18} color={theme.colors.primary} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>Agendamentos ilimitados</Text>
              </View>
              <View style={styles.bulletRow}>
                <Ionicons name="logo-whatsapp" size={18} color="#25D366" style={styles.bulletIcon} />
                <Text style={styles.bulletText}>Notificações e lembretes via WhatsApp</Text>
              </View>
            </View>
            <View style={styles.planActions}>
              {(subscription.status === 'ACTIVE' || subscription.status === 'TRIALING') && (
                <>
                  <Pressable
                    style={({ pressed }) => [styles.primaryPlanButton, pressed && styles.primaryPlanButtonPressed]}
                    onPress={handleManageSubscription}
                    disabled={portalLoading}
                    android_ripple={{ color: theme.colors.primaryDark }}
                  >
                    {portalLoading ? (
                      <ActivityIndicator size="small" color={theme.colors.surface} />
                    ) : (
                      <>
                        <Ionicons name="card-outline" size={18} color={theme.colors.surface} style={styles.primaryPlanButtonIcon} />
                        <Text style={styles.primaryPlanButtonText}>Gerenciar assinatura</Text>
                      </>
                    )}
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [styles.secondaryPlanButton, pressed && styles.secondaryPlanButtonPressed]}
                    onPress={handleManageSubscription}
                    disabled={portalLoading}
                  >
                    <Text style={styles.secondaryPlanButtonText}>Cancelar assinatura</Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.planContent}>
            <View style={styles.planBadge}>
              <Text style={styles.planBadgeText}>Free</Text>
            </View>
            <View style={styles.planBenefits}>
              <View style={styles.bulletRow}>
                <Ionicons name="calendar-outline" size={18} color={theme.colors.textSecondary} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>Até 3 agendamentos</Text>
              </View>
              <Text style={styles.planBenefitsLabel}>No plano PRO você tem:</Text>
              <View style={styles.bulletRow}>
                <Ionicons name="infinite-outline" size={18} color={theme.colors.primary} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>Agendamentos ilimitados</Text>
              </View>
              <View style={styles.bulletRow}>
                <Ionicons name="logo-whatsapp" size={18} color="#25D366" style={styles.bulletIcon} />
                <Text style={styles.bulletText}>Notificações e lembretes via WhatsApp</Text>
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [styles.proButton, pressed && styles.proButtonPressed]}
              onPress={handleBecomePro}
              disabled={upgradeLoading}
              android_ripple={{ color: theme.colors.primaryDark }}
            >
              {upgradeLoading ? (
                <ActivityIndicator size="small" color={theme.colors.surface} />
              ) : (
                <>
                  <Ionicons name="rocket-outline" size={20} color={theme.colors.surface} style={styles.proButtonIcon} />
                  <Text style={styles.proButtonText}>Tornar-se PRO</Text>
                </>
              )}
            </Pressable>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons
            name="person-outline"
            size={18}
            color={theme.colors.primary}
            style={styles.sectionIcon}
          />
          <Text style={styles.sectionTitle}>Dados da conta</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="mail-outline"
            size={16}
            color={theme.colors.textSecondary}
            style={styles.infoIcon}
          />
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue} numberOfLines={1}>
            {user?.email || '—'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="call-outline"
            size={16}
            color={theme.colors.textSecondary}
            style={styles.infoIcon}
          />
          <Text style={styles.infoLabel}>Telefone</Text>
          <Text style={styles.infoValue} numberOfLines={1}>
            {(data as UserMeDto | undefined)?.phone || '—'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="id-card-outline"
            size={16}
            color={theme.colors.textSecondary}
            style={styles.infoIcon}
          />
          <Text style={styles.infoLabel}>Login via</Text>
          <Text style={styles.infoValue}>
            {data?.provider === 'GOOGLE'
              ? 'Google'
              : data?.provider === 'APPLE'
              ? 'Apple'
              : data?.provider === 'EMAIL'
              ? 'Email e senha'
              : '—'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="time-outline"
            size={16}
            color={theme.colors.textSecondary}
            style={styles.infoIcon}
          />
          <Text style={styles.infoLabel}>Conta criada em</Text>
          <Text style={styles.infoValue}>
            {formatDate((data as UserMeDto | undefined)?.createdAt) || '—'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="refresh-outline"
            size={16}
            color={theme.colors.textSecondary}
            style={styles.infoIcon}
          />
          <Text style={styles.infoLabel}>Último acesso</Text>
          <Text style={styles.infoValue}>
            {formatDate((data as UserMeDto | undefined)?.lastLoginAt) || '—'}
          </Text>
        </View>

        {/* WhatsApp: exibir apenas para plano PRO (backend já valida; FREE não deve ver a opção de configurar). */}
        {(subscription?.plan === 'PRO_MONTHLY' || subscription?.plan === 'PRO_YEARLY') ? (
          <Pressable
            style={({ pressed }) => [styles.infoRow, pressed && styles.infoRowPressed]}
            onPress={() => navigation.navigate('WhatsappSettings')}
            android_ripple={{ color: theme.colors.primaryLight + '33' }}
          >
            <Ionicons
              name="logo-whatsapp"
              size={18}
              color="#25D366"
              style={styles.infoIcon}
            />
            <Text style={styles.infoLabel}>WhatsApp</Text>
            <Text style={[styles.infoValue, styles.infoValueLink]} numberOfLines={1}>
              Configurar conexão
            </Text>
          </Pressable>
        ) : null}
      </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primaryLight + '33',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  avatarText: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.primary,
  },
  headerText: {
    flex: 1,
  },
  logoutButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
  },
  logoutButtonPressed: {
    opacity: 0.85,
  },
  name: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  email: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  section: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  sectionIcon: {
    marginRight: theme.spacing.xs,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  loadingText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  errorText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
  },
  errorBlock: {
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
  },
  errorBlockText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.xs,
  },
  errorBlockHint: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.primary,
    marginTop: theme.spacing.xxs,
  },
  planContent: {
    marginTop: theme.spacing.xxs,
  },
  planBadge: {
    alignSelf: 'flex-start',
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.textSecondary + '22',
  },
  planBadgePro: {
    backgroundColor: theme.colors.primaryLight + '40',
  },
  planBadgeText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textSecondary,
  },
  planBadgeTextPro: {
    color: theme.colors.primary,
  },
  planStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  planStatusLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  statusChip: {
    paddingVertical: theme.spacing.xxs,
    paddingHorizontal: theme.spacing.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.textSecondary + '25',
  },
  statusChipActive: {
    backgroundColor: theme.colors.success + '25',
  },
  statusChipTrial: {
    backgroundColor: theme.colors.primaryLight + '30',
  },
  statusChipText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textPrimary,
  },
  planMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.xs,
  },
  planMetaIcon: {
    marginRight: theme.spacing.xs,
  },
  planMetaText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  planBenefits: {
    marginTop: theme.spacing.sm,
  },
  planBenefitsLabel: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xxs,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.xxs,
  },
  bulletIcon: {
    marginRight: theme.spacing.sm,
    width: 22,
    textAlign: 'center',
  },
  bulletText: {
    flex: 1,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  planActions: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  primaryPlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primary,
  },
  primaryPlanButtonPressed: {
    opacity: 0.9,
  },
  primaryPlanButtonIcon: {
    marginRight: theme.spacing.xs,
  },
  primaryPlanButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.surface,
  },
  secondaryPlanButton: {
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
  },
  secondaryPlanButtonPressed: {
    opacity: 0.8,
  },
  secondaryPlanButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.error,
    fontWeight: theme.typography.fontWeights.medium,
  },
  proButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primary,
  },
  proButtonPressed: {
    opacity: 0.9,
  },
  proButtonIcon: {
    marginRight: theme.spacing.xs,
  },
  proButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.surface,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.xs,
  },
  infoRowPressed: {
    opacity: 0.9,
  },
  infoIcon: {
    marginRight: theme.spacing.xs,
  },
  infoLabel: {
    width: 120,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  infoValue: {
    flex: 1,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textPrimary,
  },
  infoValueLink: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeights.medium,
  },
});

