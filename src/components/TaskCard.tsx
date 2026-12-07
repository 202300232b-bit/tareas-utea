import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Prioridad, Tarea } from '../models';
import { colors, radius, shadows, spacing } from './theme';

interface TaskCardProps {
  tarea: Tarea;
  onToggleCompletada: (tarea: Tarea) => void;
  onEditar: (tarea: Tarea) => void;
  onSolicitarEliminar: (tarea: Tarea) => void;
}

const ESTILOS_PRIORIDAD: Record<Prioridad, { bg: string; text: string }> = {
  Alta: { bg: colors.dangerBg, text: colors.danger },
  Media: { bg: colors.warningBg, text: colors.warning },
  Baja: { bg: colors.primaryLight, text: colors.secondary },
};

function formatearFechaLegible(fechaIso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaIso.trim());
  if (!match) {
    return fechaIso;
  }
  const [, anio, mes, dia] = match;
  return `${dia}/${mes}/${anio}`;
}

export function TaskCard({
  tarea,
  onToggleCompletada,
  onEditar,
  onSolicitarEliminar,
}: TaskCardProps) {
  const prioridadStyle = ESTILOS_PRIORIDAD[tarea.prioridad];

  return (
    <View style={[styles.card, tarea.completada && styles.cardCompleted]}>
      <View style={styles.topRow}>
        <Pressable
          onPress={() => onToggleCompletada(tarea)}
          style={styles.checkButton}
          accessibilityLabel={
            tarea.completada
              ? `Marcar ${tarea.titulo} como pendiente`
              : `Marcar ${tarea.titulo} como completada`
          }
        >
          <Ionicons
            name={tarea.completada ? 'checkmark-circle' : 'ellipse-outline'}
            size={26}
            color={tarea.completada ? colors.success : colors.secondary}
          />
        </Pressable>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text
              style={[styles.title, tarea.completada && styles.titleCompleted]}
              numberOfLines={2}
            >
              {tarea.titulo}
            </Text>
            <View style={[styles.priorityBadge, { backgroundColor: prioridadStyle.bg }]}>
              <Text style={[styles.priorityText, { color: prioridadStyle.text }]}>
                {tarea.prioridad}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Ionicons name="book-outline" size={14} color={colors.primary} />
              <Text style={styles.courseText} numberOfLines={1}>
                {tarea.curso}
              </Text>
            </View>

            <View style={styles.metaChip}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.dateText}>
                Entrega: {formatearFechaLegible(tarea.fechaEntrega)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => onToggleCompletada(tarea)}
          style={styles.actionPill}
        >
          <Ionicons
            name={tarea.completada ? 'refresh-outline' : 'checkmark-outline'}
            size={15}
            color={colors.primary}
          />
          <Text style={styles.actionText}>
            {tarea.completada ? 'Reabrir' : 'Completar'}
          </Text>
        </Pressable>

        <View style={styles.rightActions}>
          <Pressable
            onPress={() => onEditar(tarea)}
            style={styles.iconAction}
            accessibilityLabel={`Editar ${tarea.titulo}`}
          >
            <Ionicons name="create-outline" size={18} color={colors.primary} />
            <Text style={styles.editText}>Editar</Text>
          </Pressable>

          <Pressable
            onPress={() => onSolicitarEliminar(tarea)}
            style={[styles.iconAction, styles.deleteAction]}
            accessibilityLabel={`Eliminar ${tarea.titulo}`}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={styles.deleteText}>Eliminar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows?.card,
  },
  cardCompleted: {
    backgroundColor: '#F8FAFC',
    borderColor: colors.border,
    opacity: 0.9,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  checkButton: {
    paddingTop: 2,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 22,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  priorityBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.sm,
    maxWidth: '100%',
  },
  courseText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
    flexShrink: 1,
  },
  dateText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  actionsRow: {
    marginTop: spacing.md,
    paddingTop: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.sm,
  },
  deleteAction: {
    backgroundColor: '#FEF2F2',
  },
  editText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  deleteText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
  },
});
