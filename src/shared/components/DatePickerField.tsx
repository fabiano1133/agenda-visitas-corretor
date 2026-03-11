import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView, Pressable } from 'react-native';

import { theme } from '../theme';
import { Button } from './Button';

const NEXT_DAYS = 14;

/** Horários de 30 em 30 minutos, das 08:00 às 18:30 */
function getTimeSlots(): string[] {
  const slots: string[] = [];
  for (let totalMin = 8 * 60; totalMin <= 18 * 60 + 30; totalMin += 30) {
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
  return slots;
}

const TIME_SLOTS = getTimeSlots();

function getNextDays(): { date: Date; label: string; value: string }[] {
  const list: { date: Date; label: string; value: string }[] = [];
  const today = new Date();
  for (let i = 0; i < NEXT_DAYS; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    list.push({
      date: d,
      label: i === 0 ? 'Hoje' : d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }),
      value: d.toISOString().split('T')[0],
    });
  }
  return list;
}

type DatePickerFieldProps = {
  value?: string | null;
  placeholder?: string;
  onSelect: (date: string, time: string) => void;
  label?: string;
};

export const DatePickerField: React.FC<DatePickerFieldProps> = ({
  value,
  placeholder = 'Selecione data e horário',
  onSelect,
  label,
}) => {
  const [visible, setVisible] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null);
  const [selectedTime, setSelectedTime] = React.useState<string | null>(null);

  const days = React.useMemo(() => getNextDays(), []);

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      onSelect(selectedDate, selectedTime);
      setVisible(false);
      setSelectedDate(null);
      setSelectedTime(null);
    }
  };

  const displayValue = value || placeholder;

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TouchableOpacity style={styles.field} onPress={() => setVisible(true)} activeOpacity={0.8}>
        <Text style={[styles.fieldText, !value && styles.placeholder]}>{displayValue}</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="slide">
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <Pressable style={styles.modal} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>Data e horário</Text>

            <Text style={styles.sectionLabel}>Data</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.datesRow}>
              {days.map((d) => {
                const active = selectedDate === d.value;
                return (
                  <TouchableOpacity
                    key={d.value}
                    onPress={() => setSelectedDate(d.value)}
                    style={[styles.dateChip, active && styles.dateChipActive]}
                  >
                    <Text style={[styles.dateChipLabel, active && styles.dateChipLabelActive]}>
                      {d.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.sectionLabel}>Horário</Text>
            <View style={styles.timesRow}>
              {TIME_SLOTS.map((t) => {
                const active = selectedTime === t;
                return (
                  <TouchableOpacity
                    key={t}
                    onPress={() => setSelectedTime(t)}
                    style={[styles.timeChip, active && styles.timeChipActive]}
                  >
                    <Text style={[styles.timeChipLabel, active && styles.timeChipLabelActive]}>{t}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.actions}>
              <Button title="Cancelar" variant="outline" onPress={() => setVisible(false)} style={styles.btn} />
              <Button
                title="Confirmar"
                onPress={handleConfirm}
                disabled={!selectedDate || !selectedTime}
                style={styles.btn}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: theme.spacing.sm },
  label: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  field: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
  },
  fieldText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textPrimary,
  },
  placeholder: {
    color: theme.colors.textSecondary,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
    maxHeight: '80%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: theme.spacing.md,
  },
  modalTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  sectionLabel: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  datesRow: {
    marginBottom: theme.spacing.md,
  },
  dateChip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: theme.spacing.xs,
  },
  dateChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  dateChipLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textPrimary,
  },
  dateChipLabelActive: {
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  timesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.lg,
  },
  timeChip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  timeChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  timeChipLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textPrimary,
  },
  timeChipLabelActive: {
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  btn: { flex: 1 },
});
