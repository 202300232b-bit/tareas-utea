import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing } from './theme';

interface SummaryCardProps {
  total: number;
  pendientes: number;
  completadas: number;
}

export function SummaryCard({ total, pendientes, completadas }: SummaryCardProps) {
  const porcentaje = total === 0 ? 0 : Math.round((completadas / total) * 100);

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <View style={[styles.card, styles.totalCard]}>
          <View style={styles.headerRow}>
            <View style={[styles.iconBadge, styles.totalBadge]}>
              <Ionicons name="layers-outline" size={17} color={colors.primary} />
            </View>
            <Text style={styles.label} numberOfLines={1}>
              Total
            </Text>
          </View>
          <Text style={[styles.count, { color: colors.primaryDark }]}>{total}</Text>
          <Text style={styles.subLabel} numberOfLines={1}>
            Registradas
          </Text>
        </View>

        <View style={[styles.card, styles.pendingCard]}>
          <View style={styles.headerRow}>
            <View style={[styles.iconBadge, styles.pendingBadge]}>
              <Ionicons name="time-outline" size={17} color={colors.warning} />
            </View>
            <Text style={styles.label} numberOfLines={1}>
              Pendientes
            </Text>
          </View>
          <Text style={[styles.count, { color: colors.warning }]}>{pendientes}</Text>
          <Text style={styles.subLabel} numberOfLines={1}>
            Por entregar
          </Text>
        </View>

        <View style={[styles.card, styles.completedCard]}>
          <View style={styles.headerRow}>
            <View style={[styles.iconBadge, styles.completedBadge]}>
              <Ionicons name="checkmark-done-outline" size={17} color={colors.success} />
            </View>
            <Text style={styles.label} numberOfLines={1}>
              Completadas
            </Text>
          </View>
          <Text style={[styles.count, { color: colors.success }]}>{completadas}</Text>
          <Text style={styles.subLabel} numberOfLines={1}>
            Finalizadas
          </Text>
        </View>
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <View style={styles.progressTitleRow}>
            <Ionicons name="trending-up-outline" size={18} color={colors.primary} />
            <Text style={styles.progressTitle}>Avance académico</Text>
          </View>
          <View style={styles.percentPill}>
            <Text style={styles.percentText}>{porcentaje}%</Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${porcentaje}%`,
                backgroundColor: porcentaje === 100 && total > 0 ? colors.success : colors.primary,
              },
            ]}
          />
        </View>

        <Text style={styles.progressCaption}>
          {total === 0
            ? 'Registra tu primera tarea para comenzar a medir tu avance.'
            : `${completadas} de ${total} ${total === 1 ? 'tarea completada' : 'tareas completadas'}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },
  card: {
    flex: 1,
    minWidth: 96,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows?.card,
  },
  totalCard: {
    borderTopWidth: 3,
    borderTopColor: colors.primary,
  },
  pendingCard: {
    borderTopWidth: 3,
    borderTopColor: colors.gold,
  },
  completedCard: {
    borderTopWidth: 3,
    borderTopColor: colors.success,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    marginBottom: spacing.xs + 2,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalBadge: {
    backgroundColor: colors.primaryLight,
  },
  pendingBadge: {
    backgroundColor: colors.warningBg,
  },
  completedBadge: {
    backgroundColor: colors.successBg,
  },
  label: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  count: {
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
  },
  subLabel: {
    fontSize: 11.5,
    color: colors.textMuted,
    marginTop: 2,
  },
  progressCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows?.card,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm + 2,
  },
  progressTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  percentPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  percentText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primary,
  },
  progressTrack: {
    height: 10,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  progressCaption: {
    marginTop: spacing.sm,
    fontSize: 12.5,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});
