import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing } from './theme';

interface SummaryCardProps {
  pendientes: number;
  completadas: number;
}

export function SummaryCard({ pendientes, completadas }: SummaryCardProps) {
  return (
    <View style={styles.row}>
      <View style={[styles.card, styles.pendingCard]}>
        <View style={styles.headerRow}>
          <View style={[styles.iconBadge, styles.pendingBadge]}>
            <Ionicons name="time-outline" size={18} color={colors.primary} />
          </View>
          <Text style={styles.label}>Pendientes</Text>
        </View>
        <Text style={[styles.count, { color: colors.primary }]}>{pendientes}</Text>
      </View>

      <View style={[styles.card, styles.completedCard]}>
        <View style={styles.headerRow}>
          <View style={[styles.iconBadge, styles.completedBadge]}>
            <Ionicons name="checkmark-done-outline" size={18} color={colors.secondary} />
          </View>
          <Text style={styles.label}>Completadas</Text>
        </View>
        <Text style={[styles.count, { color: colors.secondary }]}>{completadas}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows?.card,
  },
  pendingCard: {
    borderTopWidth: 3,
    borderTopColor: colors.primary,
  },
  completedCard: {
    borderTopWidth: 3,
    borderTopColor: colors.secondary,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingBadge: {
    backgroundColor: colors.primaryLight,
  },
  completedBadge: {
    backgroundColor: '#E0F2FE',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  count: {
    fontSize: 28,
    fontWeight: '800',
  },
});
