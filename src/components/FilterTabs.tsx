import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FiltroTareas } from '../models';
import { colors, radius, spacing } from './theme';

interface FilterTabsProps {
  filtroActivo: FiltroTareas;
  onCambiarFiltro: (filtro: FiltroTareas) => void;
  totalPendientes: number;
  totalCompletadas: number;
}

export function FilterTabs({
  filtroActivo,
  onCambiarFiltro,
  totalPendientes,
  totalCompletadas,
}: FilterTabsProps) {
  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => onCambiarFiltro('pendientes')}
        style={[styles.tab, filtroActivo === 'pendientes' && styles.tabActive]}
      >
        <Text style={[styles.tabText, filtroActivo === 'pendientes' && styles.tabTextActive]}>
          Pendientes ({totalPendientes})
        </Text>
      </Pressable>

      <Pressable
        onPress={() => onCambiarFiltro('completadas')}
        style={[styles.tab, filtroActivo === 'completadas' && styles.tabActive]}
      >
        <Text style={[styles.tabText, filtroActivo === 'completadas' && styles.tabTextActive]}>
          Completadas ({totalCompletadas})
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.xs,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.white,
  },
});
