import React from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

import type { PropertiesStackParamList } from '../../../app/navigation/stacks/PropertiesStackNavigator';
import { PropertyCard, Button, ChipRow, Chip, Input, SkeletonBlock } from '../../../shared/components';
import { theme } from '../../../shared/theme';
import { propertiesService, type PropertyListFilters } from '../services/propertiesService';
import type { Property } from '../types';

export const PropertiesListScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<PropertiesStackParamList, 'PropertiesList'>>();
  const [typeFilter, setTypeFilter] = React.useState<PropertyListFilters['type'] | 'ALL'>('ALL');
  const [purposeFilter, setPurposeFilter] = React.useState<PropertyListFilters['purpose'] | 'ALL'>('ALL');
  const [cityFilter, setCityFilter] = React.useState<string>('');

  const hasFilters =
    typeFilter !== 'ALL' || purposeFilter !== 'ALL' || Boolean(cityFilter.trim());

  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery<Property[]>({
    queryKey: ['properties'],
    queryFn: () => propertiesService.list(),
  });

  const filtered = React.useMemo(() => {
    if (!data) return [];
    const cityTerm = cityFilter.trim().toLowerCase();
    return data.filter((property) => {
      const matchesCity = cityTerm
        ? property.city.toLowerCase().includes(cityTerm)
        : true;
      const matchesType =
        typeFilter === 'ALL' ? true : property.type === typeFilter;
      const matchesPurpose =
        purposeFilter === 'ALL' ? true : property.purpose === purposeFilter;
      return matchesCity && matchesType && matchesPurpose;
    });
  }, [data, cityFilter, typeFilter, purposeFilter]);

  // Carregamento inicial (sem dados ainda): esqueleto de lista.
  if (isLoading && (!data || (data as Property[] | undefined)?.length === 0)) {
    return (
      <View style={[styles.screen, styles.container]}>
        <View style={styles.filtersContainer}>
          <SkeletonBlock width="60%" height={14} style={styles.skeletonChipLabel} />
          <View style={styles.skeletonChipsRow}>
            <SkeletonBlock width={70} height={28} />
            <SkeletonBlock width={70} height={28} />
            <SkeletonBlock width={70} height={28} />
          </View>
        </View>

        <View style={styles.skeletonList}>
          {Array.from({ length: 4 }).map((_, index) => (
            <View key={index} style={styles.skeletonCard}>
              <SkeletonBlock width="80%" height={18} />
              <SkeletonBlock width="60%" height={14} style={styles.skeletonLineSpacing} />
              <SkeletonBlock width="40%" height={14} style={styles.skeletonLineSpacing} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  // Erro sem dados prévios: tela de erro.
  if (isError && (!data || (data as Property[] | undefined)?.length === 0)) {
    return (
      <View style={[styles.center, styles.screen]}>
        <Text style={styles.messageText}>Erro ao carregar imóveis.</Text>
        <Button title="Tentar novamente" onPress={() => refetch()} style={{ marginTop: theme.spacing.md }} />
      </View>
    );
  }

  if (!data || data.length === 0) {
    return (
      <View style={[styles.screen, styles.container]}>
        <View style={styles.filtersContainer}>
          <Input
            label="Cidade"
            placeholder="Filtrar por cidade (opcional)"
            value={cityFilter}
            onChangeText={setCityFilter}
            leftIcon={
              <Ionicons
                name="search-outline"
                size={18}
                color={theme.colors.textSecondary}
              />
            }
          />

          <View style={styles.filtersHeaderRow}>
            <Text style={styles.filtersLabel}>Tipo</Text>
          </View>
          <ChipRow style={styles.filtersChipsRow}>
            <Chip
              label="Todos"
              selected={typeFilter === 'ALL'}
              onPress={() => setTypeFilter('ALL')}
            />
            <Chip
              label="Apartamento"
              selected={typeFilter === 'APARTAMENTO'}
              onPress={() => setTypeFilter('APARTAMENTO')}
            />
            <Chip
              label="Casa"
              selected={typeFilter === 'CASA'}
              onPress={() => setTypeFilter('CASA')}
            />
            <Chip
              label="Sala"
              selected={typeFilter === 'SALA_COMERCIAL'}
              onPress={() => setTypeFilter('SALA_COMERCIAL')}
            />
          </ChipRow>

          <Text style={styles.filtersLabel}>Finalidade</Text>
          <ChipRow style={styles.filtersChipsRow}>
            <Chip
              label="Todos"
              selected={purposeFilter === 'ALL'}
              onPress={() => setPurposeFilter('ALL')}
            />
            <Chip
              label="Venda"
              selected={purposeFilter === 'VENDA'}
              onPress={() => setPurposeFilter('VENDA')}
            />
            <Chip
              label="Aluguel"
              selected={purposeFilter === 'ALUGUEL'}
              onPress={() => setPurposeFilter('ALUGUEL')}
            />
          </ChipRow>
        </View>

        <View style={[styles.center, styles.flex1]}>
          <Text style={styles.messageText}>
            {hasFilters
              ? 'Nenhum imóvel encontrado para os filtros selecionados.'
              : 'Nenhum imóvel cadastrado.'}
          </Text>
          {!hasFilters && (
            <Text style={styles.hint}>
              Toque no botão + para criar o primeiro imóvel.
            </Text>
          )}
        </View>
        <Pressable
          style={styles.fab}
          onPress={() => navigation.navigate('PropertyForm')}
          android_ripple={{ color: theme.colors.primaryDark }}
        >
          <Ionicons name="add" size={28} color={theme.colors.surface} />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.screen, styles.container]}>
      <View style={styles.filtersContainer}>
        <Input
          label="Cidade"
          placeholder="Filtrar por cidade (opcional)"
          value={cityFilter}
          onChangeText={setCityFilter}
          autoCapitalize="words"
          leftIcon={
            <Ionicons
              name="search-outline"
              size={18}
              color={theme.colors.textSecondary}
            />
          }
        />

        <Text style={styles.filtersLabel}>Tipo</Text>
        <ChipRow style={styles.filtersChipsRow}>
          <Chip
            label="Todos"
            selected={typeFilter === 'ALL'}
            onPress={() => setTypeFilter('ALL')}
          />
          <Chip
            label="Apartamento"
            selected={typeFilter === 'APARTAMENTO'}
            onPress={() => setTypeFilter('APARTAMENTO')}
          />
          <Chip
            label="Casa"
            selected={typeFilter === 'CASA'}
            onPress={() => setTypeFilter('CASA')}
          />
          <Chip
            label="Sala"
            selected={typeFilter === 'SALA_COMERCIAL'}
            onPress={() => setTypeFilter('SALA_COMERCIAL')}
          />
        </ChipRow>

        <Text style={styles.filtersLabel}>Finalidade</Text>
        <ChipRow style={styles.filtersChipsRow}>
          <Chip
            label="Todos"
            selected={purposeFilter === 'ALL'}
            onPress={() => setPurposeFilter('ALL')}
          />
          <Chip
            label="Venda"
            selected={purposeFilter === 'VENDA'}
            onPress={() => setPurposeFilter('VENDA')}
          />
          <Chip
            label="Aluguel"
            selected={purposeFilter === 'ALUGUEL'}
            onPress={() => setPurposeFilter('ALUGUEL')}
          />
        </ChipRow>
      </View>

      {filtered.length === 0 && hasFilters ? (
        <View style={[styles.center, styles.flex1]}>
          <Text style={styles.messageText}>
            Nenhum imóvel encontrado para os filtros selecionados.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <PropertyCard
              property={item}
              onPress={() => navigation.navigate('PropertyDetail', { propertyId: item.id })}
            />
          )}
          ListFooterComponent={<View style={styles.listFooterSpacer} />}
          showsVerticalScrollIndicator={false}
        />
      )}
      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate('PropertyForm')}
        android_ripple={{ color: theme.colors.primaryDark }}
      >
        <Ionicons name="add" size={28} color={theme.colors.surface} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
  },
  flex1: { flex: 1 },
  listContent: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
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
    textAlign: 'center',
  },
  hint: {
    marginTop: theme.spacing.xs,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    fontSize: theme.typography.fontSizes.sm,
  },
  listFooterSpacer: {
    height: theme.spacing.xxl,
  },
  filtersContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  filtersHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filtersLabel: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  filtersChipsRow: {
    marginBottom: theme.spacing.xs,
  },
  skeletonChipLabel: {
    marginBottom: theme.spacing.xs,
  },
  skeletonChipsRow: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  skeletonList: {
    paddingHorizontal: theme.spacing.md,
  },
  skeletonCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  skeletonLineSpacing: {
    marginTop: theme.spacing.xs,
  },
});
