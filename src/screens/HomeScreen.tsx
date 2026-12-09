import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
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

function obtenerIniciales(nombre: string, correo: string): string {
  const limpio = nombre.trim();
  if (limpio.length > 0) {
    const partes = limpio.split(/\s+/).filter(Boolean);
    if (partes.length >= 2) {
      return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
    }
    return limpio.slice(0, 2).toUpperCase();
  }
  const correoLimpio = correo.trim();
  return correoLimpio ? correoLimpio.slice(0, 2).toUpperCase() : 'UT';
}

export function HomeScreen({ navigation, usuario }: HomeScreenProps) {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [filtro, setFiltro] = useState<FiltroTareas>('todas');
  const [busqueda, setBusqueda] = useState('');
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

  const totalTodas = tareas.length;
  const totalPendientes = useMemo(
    () => tareas.filter((t) => !t.completada).length,
    [tareas]
  );
  const totalCompletadas = useMemo(
    () => tareas.filter((t) => t.completada).length,
    [tareas]
  );
  const totalPrioridadAlta = useMemo(
    () => tareas.filter((t) => t.prioridad === 'Alta').length,
    [tareas]
  );

  const tareasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return tareas.filter((t) => {
      if (filtro === 'pendientes' && t.completada) return false;
      if (filtro === 'completadas' && !t.completada) return false;
      if (filtro === 'prioridad_alta' && t.prioridad !== 'Alta') return false;

      if (!termino) return true;
      const coincideTitulo = t.titulo.toLowerCase().includes(termino);
      const coincideCurso = t.curso.toLowerCase().includes(termino);
      return coincideTitulo || coincideCurso;
    });
  }, [tareas, filtro, busqueda]);

  const iniciales = useMemo(
    () => obtenerIniciales(usuario.nombre, usuario.correo),
    [usuario.nombre, usuario.correo]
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

  function limpiarFiltros() {
    setFiltro('todas');
    setBusqueda('');
  }

  const hayFiltroOBusquedaActiva = filtro !== 'todas' || busqueda.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <View style={styles.topBarAccentGlow} />
        <View style={styles.topBarContent}>
          <View style={styles.universityRow}>
            <View style={styles.brandBadge}>
              <Ionicons name="school" size={15} color={colors.gold} />
              <Text style={styles.brandLabel}>UTEA • Gestión Académica</Text>
            </View>

            <Pressable
              onPress={manejarCerrarSesion}
              style={({ pressed }) => [
                styles.logoutButton,
                pressed && styles.logoutButtonPressed,
              ]}
              accessibilityLabel="Cerrar sesión"
            >
              <Ionicons name="log-out-outline" size={17} color={colors.white} />
              <Text style={styles.logoutText}>Cerrar sesión</Text>
            </Pressable>
          </View>

          <View style={styles.profileRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>{iniciales}</Text>
            </View>

            <View style={styles.userInfo}>
              <Text style={styles.greetingTitle} numberOfLines={1}>
                Hola, {usuario.nombre}
              </Text>
              {Boolean(usuario.correo) && (
                <View style={styles.emailRow}>
                  <Ionicons name="mail-outline" size={13} color={colors.skyAccent} />
                  <Text style={styles.userEmail} numberOfLines={1}>
                    {usuario.correo}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      <View style={styles.mainContainer}>
        {cargandoLista ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Cargando tus tareas académicas...</Text>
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
                  total={totalTodas}
                  pendientes={totalPendientes}
                  completadas={totalCompletadas}
                />

                <View style={styles.searchBox}>
                  <Ionicons name="search-outline" size={19} color={colors.textMuted} />
                  <TextInput
                    value={busqueda}
                    onChangeText={setBusqueda}
                    placeholder="Buscar por título o curso..."
                    placeholderTextColor={colors.textMuted}
                    style={styles.searchInput}
                    autoCorrect={false}
                  />
                  {busqueda.length > 0 && (
                    <Pressable
                      onPress={() => setBusqueda('')}
                      accessibilityLabel="Limpiar búsqueda"
                      style={styles.clearSearchButton}
                    >
                      <Ionicons name="close-circle" size={19} color={colors.textMuted} />
                    </Pressable>
                  )}
                </View>

                <FilterTabs
                  filtroActivo={filtro}
                  onCambiarFiltro={setFiltro}
                  totalTodas={totalTodas}
                  totalPendientes={totalPendientes}
                  totalCompletadas={totalCompletadas}
                  totalPrioridadAlta={totalPrioridadAlta}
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
                <View style={styles.illustrationWrapper}>
                  <View style={styles.emptyOuterRing}>
                    <View style={styles.emptyIconCircle}>
                      <Ionicons
                        name={
                          totalTodas === 0
                            ? 'school-outline'
                            : hayFiltroOBusquedaActiva
                              ? 'search-outline'
                              : 'checkmark-done-circle-outline'
                        }
                        size={36}
                        color={colors.primary}
                      />
                    </View>
                  </View>
                  <View style={styles.emptyAccentBadge}>
                    <Ionicons
                      name={totalTodas === 0 ? 'sparkles' : 'filter'}
                      size={14}
                      color={colors.primaryDark}
                    />
                  </View>
                </View>

                <Text style={styles.emptyTitle}>
                  {totalTodas === 0
                    ? '¡Comienza a organizar tu ciclo!'
                    : 'No encontramos tareas con ese criterio'}
                </Text>
                <Text style={styles.emptyDescription}>
                  {totalTodas === 0
                    ? 'Registra tus trabajos, prácticas y exámenes por curso para no olvidar ninguna fecha de entrega.'
                    : 'Prueba cambiando el filtro seleccionado o limpiando el texto de búsqueda.'}
                </Text>

                {totalTodas === 0 ? (
                  <StitchButton
                    titulo="Registrar primera tarea"
                    icono="add-circle-outline"
                    onPress={() => navigation.navigate('FormularioTarea')}
                    style={styles.emptyButton}
                  />
                ) : (
                  hayFiltroOBusquedaActiva && (
                    <StitchButton
                      titulo="Mostrar todas las tareas"
                      variante="outline"
                      icono="refresh-outline"
                      onPress={limpiarFiltros}
                      style={styles.emptyButton}
                    />
                  )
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
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md + 2,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    borderBottomWidth: 3,
    borderBottomColor: colors.gold,
    overflow: 'hidden',
  },
  topBarAccentGlow: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 180,
    height: 180,
    borderRadius: radius.full,
    backgroundColor: 'rgba(29, 78, 216, 0.45)',
  },
  topBarContent: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    gap: spacing.md,
  },
  universityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(29, 78, 216, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  brandLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.md,
  },
  logoutButtonPressed: {
    opacity: 0.8,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarCircle: {
    width: 50,
    height: 50,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.5,
  },
  userInfo: {
    flex: 1,
  },
  greetingTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.white,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  userEmail: {
    fontSize: 13,
    color: '#DBEAFE',
    fontWeight: '500',
    flexShrink: 1,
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    minHeight: 46,
    marginBottom: spacing.md,
    ...shadows?.card,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
  clearSearchButton: {
    padding: 2,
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
    padding: spacing.xl + 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.xs,
    ...shadows?.card,
  },
  illustrationWrapper: {
    position: 'relative',
    marginBottom: spacing.lg,
  },
  emptyOuterRing: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconCircle: {
    width: 66,
    height: 66,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyAccentBadge: {
    position: 'absolute',
    right: -2,
    bottom: 2,
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.gold,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xs + 2,
  },
  emptyDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 380,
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
