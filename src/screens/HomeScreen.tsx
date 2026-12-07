import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ConfirmModal,
  FilterTabs,
  StitchButton,
  SummaryCard,
  TaskCard,
  colors,
  layout,
  radius,
  shadows,
  spacing,
} from '../components';
import { FiltroTareas, Tarea, Usuario } from '../models';
import { AppStackParamList } from '../navigation/types';
import {
  cambiarEstadoTarea,
  cerrarSesion,
  eliminarTarea,
  suscribirTareas,
} from '../services';

type HomeScreenProps = NativeStackScreenProps<AppStackParamList, 'Home'> & {
  usuario: Usuario;
};

export function HomeScreen({ navigation, usuario }: HomeScreenProps) {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [filtro, setFiltro] = useState<FiltroTareas>('pendientes');
  const [cargandoLista, setCargandoLista] = useState(true);
  const [errorLista, setErrorLista] = useState('');

  const [tareaAEliminar, setTareaAEliminar] = useState<Tarea | null>(null);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    setCargandoLista(true);
    setErrorLista('');

    const unsubscribe = suscribirTareas(
      usuario.uid,
      (lista) => {
        setTareas(lista);
        setCargandoLista(false);
      },
      (mensajeError) => {
        setErrorLista(mensajeError);
        setCargandoLista(false);
      }
    );

    return () => unsubscribe();
  }, [usuario.uid]);

  const totalPendientes = useMemo(
    () => tareas.filter((t) => !t.completada).length,
    [tareas]
  );
  const totalCompletadas = useMemo(
    () => tareas.filter((t) => t.completada).length,
    [tareas]
  );

  const tareasFiltradas = useMemo(
    () =>
      tareas.filter((t) =>
        filtro === 'pendientes' ? !t.completada : t.completada
      ),
    [tareas, filtro]
  );

  async function manejarToggleCompletada(tarea: Tarea) {
    setErrorLista('');
    try {
      await cambiarEstadoTarea(tarea.id, !tarea.completada);
    } catch {
      setErrorLista('No se pudo actualizar el estado de la tarea.');
    }
  }

  async function confirmarEliminacion() {
    if (!tareaAEliminar) {
      return;
    }

    setEliminando(true);
    setErrorLista('');
    try {
      await eliminarTarea(tareaAEliminar.id);
      setTareaAEliminar(null);
    } catch {
      setErrorLista('No se pudo eliminar la tarea. Inténtalo nuevamente.');
    } finally {
      setEliminando(false);
    }
  }

  async function manejarCerrarSesion() {
    try {
      await cerrarSesion();
    } catch {
      setErrorLista('No se pudo cerrar la sesión. Inténtalo nuevamente.');
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <View style={styles.topBarContent}>
          <View style={styles.greetingBox}>
            <View style={styles.brandBadge}>
              <Ionicons name="school" size={16} color={colors.white} />
              <Text style={styles.brandLabel}>TareasUTEA</Text>
            </View>
            <Text style={styles.greetingTitle} numberOfLines={1}>
              Hola, {usuario.nombre}
            </Text>
            <Text style={styles.greetingSubtitle}>
              Mantén al día tus entregas académicas
            </Text>
          </View>

          <Pressable
            onPress={manejarCerrarSesion}
            style={styles.logoutButton}
            accessibilityLabel="Cerrar sesión"
          >
            <Ionicons name="log-out-outline" size={18} color={colors.white} />
            <Text style={styles.logoutText}>Salir</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.mainContainer}>
        {cargandoLista ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Cargando tus tareas...</Text>
          </View>
        ) : (
          <FlatList
            data={tareasFiltradas}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View>
                <SummaryCard
                  pendientes={totalPendientes}
                  completadas={totalCompletadas}
                />

                <FilterTabs
                  filtroActivo={filtro}
                  onCambiarFiltro={setFiltro}
                  totalPendientes={totalPendientes}
                  totalCompletadas={totalCompletadas}
                />

                {Boolean(errorLista) && (
                  <View style={styles.errorBanner}>
                    <Ionicons name="alert-circle" size={18} color={colors.danger} />
                    <Text style={styles.errorText}>{errorLista}</Text>
                  </View>
                )}
              </View>
            }
            renderItem={({ item }) => (
              <TaskCard
                tarea={item}
                onToggleCompletada={manejarToggleCompletada}
                onEditar={(tarea) => navigation.navigate('FormularioTarea', { tarea })}
                onSolicitarEliminar={(tarea) => setTareaAEliminar(tarea)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons
                    name={
                      filtro === 'pendientes'
                        ? 'clipboard-outline'
                        : 'checkmark-done-circle-outline'
                    }
                    size={32}
                    color={colors.secondary}
                  />
                </View>
                <Text style={styles.emptyTitle}>
                  {filtro === 'pendientes'
                    ? 'No tienes tareas pendientes'
                    : 'Aún no tienes tareas completadas'}
                </Text>
                <Text style={styles.emptyDescription}>
                  {filtro === 'pendientes'
                    ? 'Registra tu próximo trabajo, práctica o examen para no olvidar la fecha de entrega.'
                    : 'Cuando marques tus tareas como completadas aparecerán aquí.'}
                </Text>
                {filtro === 'pendientes' && (
                  <StitchButton
                    titulo="Registrar primera tarea"
                    icono="add-circle-outline"
                    onPress={() => navigation.navigate('FormularioTarea')}
                    style={styles.emptyButton}
                  />
                )}
              </View>
            }
          />
        )}

        <View style={styles.fabContainer}>
          <StitchButton
            titulo="Nueva tarea"
            icono="add-outline"
            onPress={() => navigation.navigate('FormularioTarea')}
            style={[styles.fabButton, shadows?.floating]}
          />
        </View>
      </View>

      <ConfirmModal
        visible={Boolean(tareaAEliminar)}
        titulo="¿Eliminar tarea?"
        mensaje={
          tareaAEliminar
            ? `¿Seguro que deseas eliminar "${tareaAEliminar.titulo}"? Esta acción no se puede deshacer.`
            : ''
        }
        cargando={eliminando}
        onCancelar={() => setTareaAEliminar(null)}
        onConfirmar={confirmarEliminacion}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  topBarContent: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  greetingBox: {
    flex: 1,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  brandLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.white,
  },
  greetingSubtitle: {
    fontSize: 13.5,
    color: '#DBEAFE',
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  logoutText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.white,
  },
  mainContainer: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 96,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerBg,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: colors.danger,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.sm,
    ...shadows?.card,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  emptyDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  emptyButton: {
    marginTop: spacing.lg,
  },
  fabContainer: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
  },
  fabButton: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.xl,
  },
});
