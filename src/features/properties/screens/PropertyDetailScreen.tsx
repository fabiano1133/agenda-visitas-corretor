import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Linking } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

import type { PropertiesStackParamList } from '../../../app/navigation/stacks/PropertiesStackNavigator';
import { Button, SkeletonBlock } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { propertiesService } from '../services/propertiesService';
import { usersApi } from '../../../core/api/usersApi';
import { billingApi } from '../../../core/api/billingApi';
import { APP_BASE_URL } from '../../../core/api/config';
import { visitsService } from '../../visits/services/visitsService';

const FREE_PLAN_VISITS_LIMIT = 5;

type PropertyDetailRouteProp = RouteProp<PropertiesStackParamList, 'PropertyDetail'>;

export const PropertyDetailScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<PropertiesStackParamList, 'PropertyDetail'>>();
  const route = useRoute<PropertyDetailRouteProp>();
  const { propertyId } = route.params;
  const [checkoutLoading, setCheckoutLoading] = React.useState(false);

  const {
    data: property,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['property', propertyId],
    queryFn: async () => {
      const p = await propertiesService.getById(propertyId);
      if (!p) throw new Error('Imóvel não encontrado');
      return p;
    },
    enabled: !!propertyId,
  });

  const { data: userMe } = useQuery({
    queryKey: ['users', 'me'],
    queryFn: () => usersApi.me(),
  });

  const { data: scheduledVisits = [] } = useQuery({
    queryKey: ['visits', 'scheduled-count'],
    queryFn: () => visitsService.list({ status: 'scheduled' }),
  });

  const isFreePlan =
    !userMe?.subscription || userMe.subscription.plan === 'FREE';
  const freeLimitReached =
    isFreePlan && scheduledVisits.length >= FREE_PLAN_VISITS_LIMIT;

  const handleCheckout = async () => {
    if (checkoutLoading) return;
    setCheckoutLoading(true);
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
      Alert.alert(
        'Erro',
        'Não foi possível iniciar o checkout. Tente novamente.'
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleSchedulePress = () => {
    if (freeLimitReached) {
      handleCheckout();
      return;
    }
    navigation
      .getParent()
      ?.navigate('Visits', {
        screen: 'Schedule',
        params: { propertyId: property!.id },
      } as any);
  };

  if (isLoading || !property) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.iconWrap}>
          <Ionicons name="business-outline" size={40} color={theme.colors.primary} />
        </View>
        <View style={styles.card}>
          <SkeletonBlock width="80%" height={20} />
          <SkeletonBlock width="60%" height={14} style={styles.skeletonSpacing} />
          <SkeletonBlock width="40%" height={16} style={styles.skeletonSpacing} />
          <SkeletonBlock width="50%" height={14} style={styles.skeletonSpacing} />
        </View>
      </ScrollView>
    );
  }

  if (isError) {
    return (
      <View style={[styles.center, styles.screen]}>
        <Text style={styles.messageText}>Imóvel não encontrado.</Text>
        <Button
          title="Voltar"
          onPress={() => navigation.goBack()}
          style={{ marginTop: theme.spacing.md }}
        />
      </View>
    );
  }

  const createdAtFormatted = new Date(property.createdAt).toLocaleDateString('pt-BR');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.iconWrap}>
        <Ionicons name="business-outline" size={40} color={theme.colors.primary} />
      </View>

      <View style={styles.card}>
        <Text style={styles.title} numberOfLines={2}>
          {property.title}
        </Text>

        <Text style={styles.address} numberOfLines={3}>
          {property.address}
        </Text>

        <View style={styles.priceRow}>
          <View>
            <Text style={styles.priceLabel}>Valor</Text>
            <Text style={styles.priceValue}>
              R$ {property.price.toLocaleString('pt-BR')}
            </Text>
          </View>
          <View style={styles.purposeBadge}>
            <Text style={styles.purposeText}>
              {property.purpose === 'VENDA' ? 'À venda' : 'Para aluguel'}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionLabel}>Localização</Text>
        <Text style={styles.fieldText}>
          {property.city} - {property.state}
        </Text>
        <Text style={styles.fieldSubText}>
          Bairro {property.neighborhood} • CEP {property.zipCode}
        </Text>

        <Text style={styles.sectionLabel}>Detalhes</Text>
        {property.notes ? (
          <Text style={styles.fieldText}>{property.notes}</Text>
        ) : (
          <Text style={styles.fieldSubText}>Nenhuma observação adicionada.</Text>
        )}

        <Text style={styles.metaText}>Criado em {createdAtFormatted}</Text>
      </View>

      <View style={styles.actions}>
        <Button
          title="Editar imóvel"
          variant="outline"
          onPress={() => navigation.navigate('PropertyForm', { propertyId: property.id })}
          style={styles.actionButton}
        />
        <Button
          title={freeLimitReached ? 'Assinar o PRO' : 'Agendar visita'}
          onPress={handleSchedulePress}
          loading={freeLimitReached && checkoutLoading}
          style={styles.actionButton}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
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
    ...theme.shadows.card,
  },
  title: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  address: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  priceLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  priceValue: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.primary,
  },
  purposeBadge: {
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primaryLight + '20',
  },
  purposeText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.primary,
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.sm,
  },
  sectionLabel: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  fieldText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  fieldSubText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  metaText: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  skeletonSpacing: {
    marginTop: theme.spacing.xs,
  },
  actions: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  actionButton: {
    marginBottom: theme.spacing.xs,
  },
});

