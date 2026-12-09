import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ConfirmModal,
  StitchButton,
  StitchInput,
  colors,
  layout,
  radius,
  shadows,
  spacing,
} from '../components';
import { CURSOS_PREDEFINIDOS, Prioridad, Usuario } from '../models';
import { AppStackParamList } from '../navigation/types';
import { actualizarTarea, crearTarea, eliminarTarea } from '../services';

type TaskFormScreenProps = NativeStackScreenProps<
  AppStackParamList,
  'FormularioTarea'
> & {
  usuario: Usuario;
};

const PRIORIDADES: Array<{
  nivel: Prioridad;
  color: string;
  bg: string;
}> = [
  { nivel: 'Alta', color: colors.danger, bg: colors.dangerBg },
  { nivel: 'Media', color: colors.warning, bg: colors.warningBg },
  { nivel: 'Baja', color: colors.success, bg: colors.successBg },
];

const OPCIONES_CURSO = [...CURSOS_PREDEFINIDOS, 'Otro'] as const;

function sumarDiasIso(dias: number): string {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function esFechaValida(valor: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim());
  if (!match) {
    return false;
  }
  const anio = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  const date = new Date(anio, mes - 1, dia);
  return (
    date.getFullYear() === anio &&
    date.getMonth() === mes - 1 &&
    date.getDate() === dia
  );
}

function esCursoPredefinido(curso: string): boolean {
  return (CURSOS_PREDEFINIDOS as readonly string[]).includes(curso);
}

export function TaskFormScreen({
  navigation,
  route,
  usuario,
}: TaskFormScreenProps) {
  const tareaEditar = route.params?.tarea;
  const esEdicion = Boolean(tareaEditar);

  const cursoInicial = tareaEditar?.curso?.trim() || '';
  const inicialEsPredefinido = cursoInicial ? esCursoPredefinido(cursoInicial) : false;

  const [titulo, setTitulo] = useState(tareaEditar?.titulo ?? '');
  const [cursoSeleccionado, setCursoSeleccionado] = useState<string>(
    esEdicion
      ? inicialEsPredefinido
        ? cursoInicial
        : 'Otro'
      : ''
  );
  const [cursoPersonalizado, setCursoPersonalizado] = useState<string>(
    esEdicion && !inicialEsPredefinido ? cursoInicial || 'General' : ''
  );
  const [fechaEntrega, setFechaEntrega] = useState(
    tareaEditar?.fechaEntrega || sumarDiasIso(1)
  );
  const [prioridad, setPrioridad] = useState<Prioridad>(
    tareaEditar?.prioridad ?? 'Media'
  );

  const [erroresCampos, setErroresCampos] = useState<{
    titulo?: string;
    curso?: string;
    fechaEntrega?: string;
  }>({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [modalEliminarVisible, setModalEliminarVisible] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  function obtenerCursoFinal(): string {
    if (cursoSeleccionado === 'Otro') {
      return cursoPersonalizado.trim();
    }
    return cursoSeleccionado.trim();
  }

  function validarFormulario(): boolean {
    const nuevosErrores: {
      titulo?: string;
      curso?: string;
      fechaEntrega?: string;
    } = {};

    if (!titulo.trim()) {
      nuevosErrores.titulo = 'Ingresa el título de la tarea.';
    }

    const cursoFinal = obtenerCursoFinal();
    if (!cursoFinal) {
      nuevosErrores.curso =
        cursoSeleccionado === 'Otro'
          ? 'Escribe el nombre de tu curso o asignatura.'
          : 'Selecciona un curso o elige "Otro".';
    }

    if (!fechaEntrega.trim()) {
      nuevosErrores.fechaEntrega = 'Ingresa la fecha de entrega.';
    } else if (!esFechaValida(fechaEntrega)) {
      nuevosErrores.fechaEntrega = 'Usa el formato AAAA-MM-DD (ej. 2026-12-15).';
    }

    setErroresCampos(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }

  async function manejarGuardar() {
    setErrorGeneral('');
    if (!validarFormulario()) {
      return;
    }

    setGuardando(true);
    try {
      const payload = {
        titulo: titulo.trim(),
        curso: obtenerCursoFinal(),
        fechaEntrega: fechaEntrega.trim(),
        prioridad,
      };

      if (esEdicion && tareaEditar) {
        await actualizarTarea(tareaEditar.id, payload);
      } else {
        await crearTarea(usuario.uid, payload);
      }

      navigation.goBack();
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : 'No se pudo guardar la tarea. Inténtalo nuevamente.';
      setErrorGeneral(mensaje);
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarEliminacion() {
    if (!tareaEditar) {
      return;
    }

    setEliminando(true);
    setErrorGeneral('');
    try {
      await eliminarTarea(tareaEditar.id);
      setModalEliminarVisible(false);
      navigation.goBack();
    } catch {
      setModalEliminarVisible(false);
      setErrorGeneral('No se pudo eliminar la tarea. Inténtalo nuevamente.');
    } finally {
      setEliminando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            accessibilityLabel="Volver al tablero"
          >
            <Ionicons name="arrow-back" size={22} color={colors.white} />
          </Pressable>
          <View>
            <Text style={styles.headerSubtitle}>TareasUTEA</Text>
            <Text style={styles.headerTitle}>
              {esEdicion ? 'Editar tarea' : 'Nueva tarea'}
            </Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            {Boolean(errorGeneral) && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.errorBannerText}>{errorGeneral}</Text>
              </View>
            )}

            <StitchInput
              label="Título de la tarea"
              placeholder="Ej. Informe de laboratorio 3"
              value={titulo}
              onChangeText={(text) => {
                setTitulo(text);
                if (erroresCampos.titulo) {
                  setErroresCampos((prev) => ({ ...prev, titulo: undefined }));
                }
              }}
              error={erroresCampos.titulo}
            />

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Curso / Asignatura</Text>
              <View style={styles.coursesGrid}>
                {OPCIONES_CURSO.map((opcion) => {
                  const seleccionado = cursoSeleccionado === opcion;
                  return (
                    <Pressable
                      key={opcion}
                      onPress={() => {
                        setCursoSeleccionado(opcion);
                        if (erroresCampos.curso) {
                          setErroresCampos((prev) => ({ ...prev, curso: undefined }));
                        }
                      }}
                      style={[
                        styles.courseChip,
                        seleccionado && styles.courseChipSelected,
                      ]}
                    >
                      <Ionicons
                        name={opcion === 'Otro' ? 'create-outline' : 'book-outline'}
                        size={14}
                        color={seleccionado ? colors.white : colors.primaryDark}
                      />
                      <Text
                        style={[
                          styles.courseChipText,
                          seleccionado && styles.courseChipTextSelected,
                        ]}
                      >
                        {opcion}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {cursoSeleccionado === 'Otro' && (
                <View style={styles.customCourseBox}>
                  <StitchInput
                    label="Nombre del curso"
                    placeholder="Ej. Arquitectura de Computadores"
                    value={cursoPersonalizado}
                    onChangeText={(text) => {
                      setCursoPersonalizado(text);
                      if (erroresCampos.curso) {
                        setErroresCampos((prev) => ({ ...prev, curso: undefined }));
                      }
                    }}
                    error={erroresCampos.curso}
                  />
                </View>
              )}

              {cursoSeleccionado !== 'Otro' && Boolean(erroresCampos.curso) && (
                <Text style={styles.fieldErrorText}>{erroresCampos.curso}</Text>
              )}
            </View>

            <StitchInput
              label="Fecha de entrega (AAAA-MM-DD)"
              placeholder="2026-12-15"
              value={fechaEntrega}
              onChangeText={(text) => {
                setFechaEntrega(text);
                if (erroresCampos.fechaEntrega) {
                  setErroresCampos((prev) => ({ ...prev, fechaEntrega: undefined }));
                }
              }}
              error={erroresCampos.fechaEntrega}
              autoCapitalize="none"
            />

            <View style={styles.quickDatesRow}>
              <Pressable
                onPress={() => {
                  setFechaEntrega(sumarDiasIso(0));
                  setErroresCampos((prev) => ({ ...prev, fechaEntrega: undefined }));
                }}
                style={styles.quickDateChip}
              >
                <Text style={styles.quickDateText}>Hoy</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setFechaEntrega(sumarDiasIso(1));
                  setErroresCampos((prev) => ({ ...prev, fechaEntrega: undefined }));
                }}
                style={styles.quickDateChip}
              >
                <Text style={styles.quickDateText}>Mañana</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setFechaEntrega(sumarDiasIso(7));
                  setErroresCampos((prev) => ({ ...prev, fechaEntrega: undefined }));
                }}
                style={styles.quickDateChip}
              >
                <Text style={styles.quickDateText}>En 7 días</Text>
              </Pressable>
            </View>

            <View style={styles.prioritySection}>
              <Text style={styles.sectionLabel}>Prioridad</Text>
              <View style={styles.priorityRow}>
                {PRIORIDADES.map(({ nivel, color, bg }) => {
                  const seleccionado = prioridad === nivel;
                  return (
                    <Pressable
                      key={nivel}
                      onPress={() => setPrioridad(nivel)}
                      style={[
                        styles.priorityChip,
                        seleccionado
                          ? { backgroundColor: color, borderColor: color }
                          : { backgroundColor: bg, borderColor: bg },
                      ]}
                    >
                      <View
                        style={[
                          styles.priorityDot,
                          { backgroundColor: seleccionado ? colors.white : color },
                        ]}
                      />
                      <Text
                        style={[
                          styles.priorityChipText,
                          { color: seleccionado ? colors.white : color },
                        ]}
                      >
                        {nivel}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.actionsGroup}>
              <StitchButton
                titulo={esEdicion ? 'Actualizar tarea' : 'Guardar tarea'}
                icono="checkmark-circle-outline"
                onPress={manejarGuardar}
                cargando={guardando}
              />

              <StitchButton
                titulo="Cancelar"
                variante="outline"
                onPress={() => navigation.goBack()}
                deshabilitado={guardando || eliminando}
              />

              {esEdicion && (
                <StitchButton
                  titulo="Eliminar tarea"
                  variante="danger"
                  icono="trash-outline"
                  onPress={() => setModalEliminarVisible(true)}
                  deshabilitado={guardando}
                />
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmModal
        visible={modalEliminarVisible}
        titulo="¿Eliminar tarea?"
        mensaje={
          tareaEditar
            ? `¿Seguro que deseas eliminar "${tareaEditar.titulo}"? Esta acción no se puede deshacer.`
            : ''
        }
        cargando={eliminando}
        onCancelar={() => setModalEliminarVisible(false)}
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
  flex: {
    flex: 1,
  },
  header: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: 3,
    borderBottomColor: colors.gold,
  },
  headerContent: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSubtitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.skyAccent,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.white,
  },
  scrollContent: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 720,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows?.card,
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
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    color: colors.danger,
    fontWeight: '600',
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  coursesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  courseChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 1,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  courseChipSelected: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  courseChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  courseChipTextSelected: {
    color: colors.white,
  },
  customCourseBox: {
    marginTop: spacing.md,
  },
  fieldErrorText: {
    marginTop: spacing.xs + 2,
    fontSize: 12,
    color: colors.danger,
    fontWeight: '500',
  },
  quickDatesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: -spacing.xs,
    marginBottom: spacing.lg,
  },
  quickDateChip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  quickDateText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.primary,
  },
  prioritySection: {
    marginBottom: spacing.xl,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  priorityChip: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
  },
  priorityChipText: {
    fontSize: 14,
    fontWeight: '700',
  },
  actionsGroup: {
    gap: spacing.md,
  },
});
