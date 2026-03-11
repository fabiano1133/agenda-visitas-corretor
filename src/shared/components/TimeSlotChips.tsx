import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

import { theme } from '../theme';

const DEFAULT_SLOTS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];

type TimeSlotChipsProps = {
  slots?: string[];
  value?: string | null;
  onSelect: (time: string) => void;
};

export const TimeSlotChips: React.FC<TimeSlotChipsProps> = ({
  slots = DEFAULT_SLOTS,
  value,
  onSelect,
}) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>Horário</Text>
    <View style={styles.row}>
      {slots.map((slot) => {
        const selected = value === slot;
        return (
          <TouchableOpacity
            key={slot}
            activeOpacity={0.8}
            onPress={() => onSelect(slot)}
            style={[styles.chip, selected && styles.chipActive]}
          >
            <Text style={[styles.chipLabel, selected && styles.chipLabelActive]}>{slot}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  chip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textPrimary,
  },
  chipLabelActive: {
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.semibold,
  },
});
