import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { theme } from "../theme";
import { PropertyPurpose } from "../../core/api/types";

export type PropertyCardData = {
  id: string;
  title: string;
  address: string;
  price: number;
  notes?: string;
  purpose: PropertyPurpose;
};

type PropertyCardProps = {
  property: PropertyCardData;
  onPress?: () => void;
};

function getPurposeLabel(purpose: PropertyPurpose): string {
  if (purpose === "VENDA") return "À venda";
  return "Para aluguel";
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onPress,
}) => {
  const content = (
    <>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={2}>
            {property.title}
          </Text>
          <View style={styles.addressRow}>
            <Ionicons
              name="location-outline"
              size={14}
              color={theme.colors.textSecondary}
              style={styles.addressIcon}
            />
            <Text style={styles.address} numberOfLines={2}>
              {property.address}
            </Text>
          </View>
        </View>
        <View style={styles.priceWrap}>
          <Text style={styles.priceLabel}>Valor</Text>
          <Text style={styles.priceValue}>
            R$ {property.price.toLocaleString("pt-BR")}
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{getPurposeLabel(property.purpose)}</Text>
        </View>
      </View>
      {property.notes ? (
        <View style={styles.notesBlock}>
          <View style={styles.notesHeader}>
            <Ionicons
              name="document-text-outline"
              size={14}
              color={theme.colors.textSecondary}
              style={styles.notesIcon}
            />
            <Text style={styles.notesLabel}>Observações do imóvel</Text>
          </View>
          <Text style={styles.notes} numberOfLines={2}>
            {property.notes}
          </Text>
        </View>
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        style={styles.card}
      >
        {content}
      </TouchableOpacity>
    );
  }
  return <View style={styles.card}>{content}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: theme.spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: theme.spacing.xxs,
  },
  addressIcon: {
    marginRight: theme.spacing.xs,
    marginTop: 1,
  },
  address: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  priceWrap: {
    alignItems: "flex-end",
  },
  priceLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  priceValue: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.primary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    marginTop: theme.spacing.sm,
  },
  badge: {
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primaryLight + "20",
  },
  badgeText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.primary,
    textTransform: "uppercase",
  },
  notesBlock: {
    marginTop: theme.spacing.xs,
  },
  notesLabel: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
  },
  notesHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.xxs,
  },
  notesIcon: {
    marginRight: theme.spacing.xs,
  },
  notes: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
});
