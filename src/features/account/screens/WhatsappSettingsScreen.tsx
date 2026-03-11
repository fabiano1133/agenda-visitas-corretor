import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Image, Pressable } from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

import { whatsappApi } from '../../../core/api/whatsappApi';
import type { WhatsappEvolutionStatusResponse } from '../../../core/api/types';
import { theme } from '../../../shared/theme';

export const WhatsappSettingsScreen: React.FC = () => {
  const {
    data: status,
    isLoading,
    isError,
    refetch,
  } = useQuery<WhatsappEvolutionStatusResponse>({
    queryKey: ['whatsapp', 'evolution', 'status'],
    queryFn: () => whatsappApi.getEvolutionStatus(),
    refetchInterval: (data) => {
      if (!data) return false;
      return data.connected ? false : 7000;
    },
  });

  const [qrcode, setQrcode] = React.useState<string | null>(null);

  const setupMutation = useMutation({
    mutationFn: () => whatsappApi.setupEvolution(),
    onSuccess: (res) => {
      const raw = res.qrcode ?? '';
      const base64 = raw.startsWith('data:')
        ? raw.replace(/^data:image\/[^;]+;base64,/, '')
        : raw;
      const normalized = base64.replace(/\s/g, '');
      setQrcode(normalized ? normalized : raw);
      refetch();
    },
  });

  React.useEffect(() => {
    if (status?.connected) {
      setQrcode(null);
    }
  }, [status?.connected]);

  const connected = status?.connected === true;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <Ionicons name="logo-whatsapp" size={32} color="#25D366" />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Conectar WhatsApp</Text>
          <Text style={styles.subtitle}>
            Conecte o WhatsApp para enviar notificações e lembretes automáticos das visitas.
          </Text>
        </View>
      </View>

      {isLoading && !status ? (
        <View style={styles.centerBlock}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.centerText}>Verificando status da conexão...</Text>
        </View>
      ) : isError ? (
        <View style={styles.centerBlock}>
          <Text style={styles.centerText}>Não foi possível carregar o status do WhatsApp.</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => refetch()}
          >
            <Text style={styles.primaryButtonText}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : connected ? (
        <View style={styles.connectedBlock}>
          <View style={styles.connectedRow}>
            <View style={styles.connectedIconWrap}>
              <Ionicons name="checkmark-circle" size={24} color={theme.colors.success} />
            </View>
            <View style={styles.connectedTextWrap}>
              <Text style={styles.connectedTitle}>WhatsApp conectado</Text>
              <Text style={styles.connectedSubtitle}>
                As notificações de visitas serão enviadas usando esta conexão.
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <>
          <View style={styles.centerBlock}>
            <Text style={styles.centerText}>
              Nenhuma conexão ativa encontrada.
            </Text>
            <Text style={styles.centerHint}>
              Toque em &quot;Gerar QR Code&quot; e leia o código com o WhatsApp Business do corretor.
            </Text>
            <Pressable
              style={[styles.primaryButton, setupMutation.isPending && styles.primaryButtonDisabled]}
              onPress={() => setupMutation.mutate()}
              disabled={setupMutation.isPending}
            >
              {setupMutation.isPending ? (
                <ActivityIndicator size="small" color={theme.colors.surface} />
              ) : (
                <Text style={styles.primaryButtonText}>Gerar QR Code</Text>
              )}
            </Pressable>
          </View>

          {qrcode ? (
            <View style={styles.qrBlock}>
              <Text style={styles.qrTitle}>Leia o QR Code no WhatsApp</Text>
              <Image
                source={{ uri: qrcode.startsWith('data:') ? qrcode : `data:image/png;base64,${qrcode}` }}
                style={styles.qrImage}
                resizeMode="contain"
              />
              <Text style={styles.qrHint}>
                Após a leitura, a conexão será confirmada automaticamente.
              </Text>
            </View>
          ) : null}
        </>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
    ...theme.shadows.card,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  centerBlock: {
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  centerText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  centerHint: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  primaryButton: {
    marginTop: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primary,
  },
  primaryButtonDisabled: {
    opacity: 0.8,
  },
  primaryButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.surface,
  },
  connectedBlock: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.card,
  },
  connectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectedIconWrap: {
    marginRight: theme.spacing.sm,
  },
  connectedTextWrap: {
    flex: 1,
  },
  connectedTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
  },
  connectedSubtitle: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xxs,
  },
  qrBlock: {
    marginTop: theme.spacing.lg,
    alignItems: 'center',
  },
  qrTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  qrImage: {
    width: 220,
    height: 220,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    ...theme.shadows.card,
  },
  qrHint: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
});

