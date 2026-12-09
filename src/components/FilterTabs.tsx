import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FiltroTareas } from '../models';
import { colors, radius, spacing } from './theme';

interface FilterTabsProps {
  filtroActivo: FiltroTareas;
  onCambiarFiltro: (filtro: FiltroTareas) => void;
  totalTodas: number;
  totalPendientes: number;
  totalCompletadas: number;
  totalPrioridadAlta: number;
}

export function FilterTabs({
  filtroActivo,
  onCambiarFiltro,
  totalTodas,
  totalPendientes,
  totalCompletadas,
  totalPrioridadAlta,
}: FilterTabsProps) {
  const opciones: Array<{
    id: FiltroTareas;
    etiqueta: string;
    cantidad: number;
    icono: keyof typeof Ionicons.glyphMap;
  }> = [
    { id: 'todas', etiqueta: 'Todas', cantidad: totalTodas, icono: 'apps-outline' },
    { id: 'pendientes', etiqueta: 'Pendientes', cantidad: totalPendientes, icono: 'time-outline' },
    { id: 'completadas', etiqueta: 'Completadas', cantidad: totalCompletadas, icono: 'checkmark-circle-outline' },
    { id: 'prioridad_alta', etiqueta: 'Prioridad Alta', cantidad: totalPrioridadAlta, icono: 'flame-outline' },
  ];

  return (
    <View style={styles.container}>
      {opciones.map((opcion) => {
        const activo = filtroActivo === opcion.id;
        const esAlta = opcion.id === 'prioridad_alta';

        return (
          <Pressable
            key={opcion.id}
            onPress={() => onCambiarFiltro(opcion.id)}
            style={({ pressed }) => [
              styles.chip,
              activo && (esAlta ? styles.chipActiveDanger : styles.chipActive),
              pressed && !activo && styles.chipPressed,
            ]}
          >
            <Ionicons
              name={opcion.icono}
              size={15}
              color={
                activo
                  ? colors.white
                  : esAlta
                    ? colors.danger
                    : colors.textSecondary
              }
            />
            <Text
              style={[
                styles.chipText,
                activo && styles.chipTextActive,
                !activo && esAlta && styles.chipTextDanger,
              ]}
            >
              {opcion.etiqueta}
            </Text>
            <View
              style={[
                styles.countPill,
                activo
                  ? styles.countPillActive
                  : esAlta
                    ? styles.countPillDanger
                    : undefined,
              ]}
            >
              <Text
                style={[
                  styles.countText,
                  activo && styles.countTextActive,
                  !activo && esAlta && styles.countTextDanger,
                ]}
              >
                {opcion.cantidad}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  chipActiveDanger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  chipPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  chipText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  chipTextDanger: {
    color: colors.danger,
  },
  countPill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.full,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  countPillActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  countPillDanger: {
    backgroundColor: colors.dangerBg,
  },
  countText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  countTextActive: {
    color: colors.white,
  },
  countTextDanger: {
    color: colors.danger,
  },
});
