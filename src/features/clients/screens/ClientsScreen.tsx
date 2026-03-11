import React from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Button, Input } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { clientsService, type Client } from '../services/clientsService';
import type { ClientsStackParamList } from '../../../app/navigation/stacks/ClientsStackNavigator';

export const ClientsScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<ClientsStackParamList, 'ClientsList'>>();
  const [search, setSearch] = React.useState('');

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useQuery<Client[]>({
    queryKey: ['clients'],
    queryFn: () => clientsService.list(),
  });

  const filtered = React.useMemo(() => {
    if (!data) return [];
    const term = search.trim().toLowerCase();
    if (!term) return data;
    return data.filter((c) => c.name.toLowerCase().includes(term));
  }, [data, search]);

  const renderItem = ({ item }: { item: Client }) => (
    <Pressable style={styles.card} android_ripple={{ color: theme.colors.border }}>
      <View style={styles.cardRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.name
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0]?.toUpperCase())
              .join('')}
          </Text>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.metaRow}>
            {item.email ? (
              <View style={styles.metaItem}>
                <Ionicons
                  name="mail-outline"
                  size={14}
                  color={theme.colors.textSecondary}
                  style={styles.metaIcon}
                />
                <Text style={styles.meta} numberOfLines={1}>
                  {item.email}
                </Text>
              </View>
            ) : null}
            {item.phone ? (
              <View style={styles.metaItem}>
                <Ionicons
                  name="call-outline"
                  size={14}
                  color={theme.colors.textSecondary}
                  style={styles.metaIcon}
                />
                <Text style={styles.meta} numberOfLines={1}>
                  {item.phone}
                </Text>
              </View>
            ) : null}
          </View>
          {item.notes ? (
            <Text style={styles.notes} numberOfLines={2}>
              {item.notes}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );

  if (isLoading && !data) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={styles.loadingText}>Carregando clientes...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={styles.messageText}>Erro ao carregar clientes.</Text>
        <Button
          title="Tentar novamente"
          onPress={() => refetch()}
          style={{ marginTop: theme.spacing.md }}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Input
          placeholder="Buscar cliente pelo nome"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="words"
          leftIcon={
            <Ionicons
              name="search-outline"
              size={18}
              color={theme.colors.textSecondary}
            />
          }
        />
      </View>

      {filtered.length === 0 ? (
        <View style={styles.emptyContent}>
          <Text style={styles.emptyText}>
            Nenhum cliente encontrado.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
              colors={[theme.colors.primary]}
            />
          }
        />
      )}

      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate('ClientForm')}
        android_ripple={{ color: theme.colors.primaryDark }}
      >
        <Ionicons name="add" size={28} color={theme.colors.surface} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xs,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  loadingText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  messageText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  emptyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  emptyText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    marginBottom: theme.spacing.sm,
    overflow: 'hidden',
    ...theme.shadows.card,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primaryLight + '33',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.primary,
  },
  cardContent: {
    flex: 1,
  },
  name: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.xxs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
  },
  metaIcon: {
    marginRight: 4,
  },
  meta: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  notes: {
    marginTop: theme.spacing.xs,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: theme.spacing.md,
    bottom: theme.spacing.lg + 10,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.button,
    elevation: 6,
    shadowRadius: 6,
  },
});

