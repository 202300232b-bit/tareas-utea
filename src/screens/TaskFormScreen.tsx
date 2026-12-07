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
import { Prioridad, Usuario } from '../models';
import { AppStackParamList } from '../navigation/types';
import { actualizarTarea, crearTarea, eliminarTarea } from '../services';

type TaskFormScreenProps = NativeStackScreenProps<
  AppStackParamList,
  'FormularioTarea'
> & {
  usuario: Usuario;
};

const PRIORIDADES: Prioridad[] = ['Alta', 'Media', 'Baja'];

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

export function TaskFormScreen({
  navigation,
  route,
  usuario,
}: TaskFormScreenProps) {
  const tareaEditar = route.params?.tarea;
  const esEdicion = Boolean(tareaEditar);

  const [titulo, setTitulo] = useState(tareaEditar?.titulo ?? '');
  const [curso, setCurso] = useState(tareaEditar?.curso ?? '');
  const [fechaEntrega, setFechaEntrega] = useState(
    tareaEditar?.fechaEntrega ?? sumarDiasIso(1)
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

  function validarFormulario(): boolean {
    const nuevosErrores: {
      titulo?: string;
      curso?: string;
      fechaEntrega?: string;
    } = {};

    if (!titulo.trim()) {
      nuevosErrores.titulo = 'Ingresa el título de la tarea.';
    }
    if (!curso.trim()) {
      nuevosErrores.curso = 'Ingresa el nombre del curso.';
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
        curso: curso.trim(),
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
          <Text style={styles.headerTitle}>
            {esEdicion ? 'Editar tarea' : 'Nueva tarea'}
          </Text>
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

            <StitchInput
              label="Curso"
              placeholder="Ej. Ingeniería de Software"
              value={curso}
              onChangeText={(text) => {
                setCurso(text);
                if (erroresCampos.curso) {
                  setErroresCampos((prev) => ({ ...prev, curso: undefined }));
                }
              }}
              error={erroresCampos.curso}
            />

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
              <Text style={styles.priorityLabel}>Prioridad</Text>
              <View style={styles.priorityRow}>
                {PRIORIDADES.map((nivel) => {
                  const seleccionado = prioridad === nivel;
                  return (
                    <Pressable
                      key={nivel}
                      onPress={() => setPrioridad(nivel)}
                      style={[
                        styles.priorityChip,
                        seleccionado && styles.priorityChipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.priorityChipText,
                          seleccionado && styles.priorityChipTextSelected,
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
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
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
    width: 38,
    height: 38,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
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
    maxWidth: layout.maxContentWidth,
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
  priorityLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  priorityChip: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  priorityChipText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  priorityChipTextSelected: {
    color: colors.white,
  },
  actionsGroup: {
    gap: spacing.md,
  },
});
