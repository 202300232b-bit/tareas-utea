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

const ESTILOS_PRIORIDAD: Record<
  Prioridad,
  { bg: string; text: string; dot: string }
> = {
  Alta: { bg: colors.dangerBg, text: colors.danger, dot: colors.danger },
  Media: { bg: colors.warningBg, text: colors.warning, dot: colors.warning },
  Baja: { bg: colors.successBg, text: colors.success, dot: colors.success },
};

const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

function formatearFechaLegible(fechaIso: string): string {
  const limpio = fechaIso.trim();
  if (!limpio) {
    return 'Sin fecha definida';
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(limpio);
  if (!match) {
    return limpio;
  }

  const anio = match[1];
  const mesIndex = Number(match[2]) - 1;
  const dia = Number(match[3]);
  const mesTexto = MESES_CORTOS[mesIndex];

  if (!mesTexto) {
    return `${match[3]}/${match[2]}/${anio}`;
  }

  return `${dia} ${mesTexto} ${anio}`;
}

export function TaskCard({
  tarea,
  onToggleCompletada,
  onEditar,
  onSolicitarEliminar,
}: TaskCardProps) {
  const prioridadActual: Prioridad = tarea.prioridad || 'Media';
  const prioridadStyle = ESTILOS_PRIORIDAD[prioridadActual];
  const cursoActual = tarea.curso?.trim() ? tarea.curso : 'General';

  return (
    <View
      style={[
        styles.card,
        { borderLeftColor: tarea.completada ? colors.success : prioridadStyle.dot },
        tarea.completada && styles.cardCompleted,
      ]}
    >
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
            color={tarea.completada ? colors.success : colors.primary}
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
              <View style={[styles.priorityDot, { backgroundColor: prioridadStyle.dot }]} />
              <Text style={[styles.priorityText, { color: prioridadStyle.text }]}>
                {prioridadActual}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.courseChip}>
              <Ionicons name="book-outline" size={14} color={colors.primaryDark} />
              <Text style={styles.courseText} numberOfLines={1}>
                {cursoActual}
              </Text>
            </View>

            <View style={styles.dateChip}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.dateText}>
                {formatearFechaLegible(tarea.fechaEntrega)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => onToggleCompletada(tarea)}
          style={[
            styles.actionPill,
            tarea.completada && styles.actionPillCompleted,
          ]}
        >
          <Ionicons
            name={tarea.completada ? 'refresh-outline' : 'checkmark-outline'}
            size={15}
            color={tarea.completada ? colors.success : colors.primary}
          />
          <Text
            style={[
              styles.actionText,
              tarea.completada && styles.actionTextCompleted,
            ]}
          >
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
    borderLeftWidth: 4,
    ...shadows?.card,
  },
  cardCompleted: {
    backgroundColor: '#F8FAFC',
    opacity: 0.92,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm + 3,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  priorityDot: {
    width: 7,
    height: 7,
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
  courseChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm + 3,
    paddingVertical: 4,
    borderRadius: radius.sm,
    maxWidth: '100%',
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm + 3,
    paddingVertical: 4,
    borderRadius: radius.sm,
    maxWidth: '100%',
  },
  courseText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.primaryDark,
    flexShrink: 1,
  },
  dateText: {
    fontSize: 12.5,
    color: colors.textSecondary,
    fontWeight: '600',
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
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
  },
  actionPillCompleted: {
    backgroundColor: colors.successBg,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  actionTextCompleted: {
    color: colors.success,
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
    paddingHorizontal: spacing.sm + 2,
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
