import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Prioridad, Tarea, Usuario } from '../models';
import { AppStackParamList } from '../navigation/types';
import { cerrarSesion } from '../services/authService';
import {
  actualizarTarea,
  eliminarTarea,
  suscribirTareas,
} from '../services/taskService';

type Props = NativeStackScreenProps<AppStackParamList, 'Home'> & {
  usuario: Usuario;
};

type FiltroAsistencia = 'todos' | 'Presente' | 'Tardanza' | 'Falta';

export function HomeScreen({ navigation, usuario }: Props) {
  const [registros, setRegistros] = useState<Tarea[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<FiltroAsistencia>('todos');

  const docenteNombre =
    usuario.nombre || usuario.correo.split('@')[0].toUpperCase();

  const fechaHoy = useMemo(() => {
    const hoy = new Date();
    return hoy.toLocaleDateString('es-PE', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }, []);

  useEffect(() => {
    const unsubTareas = suscribirTareas(
      usuario.uid,
      (items) => {
        setRegistros(items);
        setCargando(false);
      },
      () => setCargando(false)
    );
    return () => unsubTareas();
  }, [usuario.uid]);

  const estadoDesdePrioridad = (p: Prioridad): 'Presente' | 'Tardanza' | 'Falta' => {
    if (p === 'Baja') return 'Presente';
    if (p === 'Alta') return 'Falta';
    return 'Tardanza';
  };

  const prioridadDesdeEstado = (estado: 'Presente' | 'Tardanza' | 'Falta'): Prioridad => {
    if (estado === 'Presente') return 'Baja';
    if (estado === 'Falta') return 'Alta';
    return 'Media';
  };

  const stats = useMemo(() => {
    const total = registros.length;
    const presentes = registros.filter(
      (r) => estadoDesdePrioridad(r.prioridad) === 'Presente'
    ).length;
    const tardanzas = registros.filter(
      (r) => estadoDesdePrioridad(r.prioridad) === 'Tardanza'
    ).length;
    const faltas = registros.filter(
      (r) => estadoDesdePrioridad(r.prioridad) === 'Falta'
    ).length;
    const porcentaje =
      total === 0 ? 0 : Math.round(((presentes + tardanzas * 0.5) / total) * 100);
    return { total, presentes, tardanzas, faltas, porcentaje };
  }, [registros]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return registros.filter((item) => {
      const estado = estadoDesdePrioridad(item.prioridad);
      const coincideTexto =
        !q ||
        item.titulo.toLowerCase().includes(q) ||
        item.curso.toLowerCase().includes(q) ||
        item.fechaEntrega.toLowerCase().includes(q);
      if (!coincideTexto) return false;
      if (filtro !== 'todos' && estado !== filtro) return false;
      return true;
    });
  }, [registros, busqueda, filtro]);

  const marcarAsistencia = async (
    item: Tarea,
    nuevoEstado: 'Presente' | 'Tardanza' | 'Falta'
  ) => {
    const nuevaPrioridad = prioridadDesdeEstado(nuevoEstado);
    await actualizarTarea(item.id, {
      titulo: item.titulo,
      curso: item.curso,
      fechaEntrega: item.fechaEntrega || new Date().toISOString().slice(0, 10),
      prioridad: nuevaPrioridad,
      completada: nuevoEstado === 'Presente',
    });
  };

  const confirmarEliminar = (id: string, nombre: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`¿Retirar a ${nombre} del padrón del aula?`)) eliminarTarea(id);
      return;
    }
    Alert.alert('Retirar alumno', `¿Eliminar a ${nombre} del padrón?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => eliminarTarea(id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View style={styles.headerInner}>
            <View style={styles.userRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>🏫</Text>
              </View>
              <View>
                <Text style={styles.badge}>
                  ASISTEESCOLAR • REGISTRO RURAL OFFLINE-READY
                </Text>
                <Text style={styles.greeting}>Prof. {docenteNombre}</Text>
                <Text style={styles.dateText}>📅 {fechaHoy}</Text>
                {!!usuario.correo && <Text style={styles.email}>{usuario.correo}</Text>}
              </View>
            </View>
            <TouchableOpacity style={styles.logoutBtn} onPress={cerrarSesion}>
              <Text style={styles.logoutText}>🚪 Cerrar sesión</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.container}>
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { borderTopColor: '#0F2C59' }]}>
              <Text style={styles.statLabel}>👥 Total</Text>
              <Text style={[styles.statNum, { color: '#0F2C59' }]}>{stats.total}</Text>
            </View>
            <View style={[styles.statCard, { borderTopColor: '#16A34A' }]}>
              <Text style={styles.statLabel}>✅ Presentes</Text>
              <Text style={[styles.statNum, { color: '#16A34A' }]}>{stats.presentes}</Text>
            </View>
            <View style={[styles.statCard, { borderTopColor: '#D97706' }]}>
              <Text style={styles.statLabel}>⏰ Tardanzas</Text>
              <Text style={[styles.statNum, { color: '#D97706' }]}>{stats.tardanzas}</Text>
            </View>
            <View style={[styles.statCard, { borderTopColor: '#DC2626' }]}>
              <Text style={styles.statLabel}>❌ Faltas</Text>
              <Text style={[styles.statNum, { color: '#DC2626' }]}>{stats.faltas}</Text>
            </View>
          </View>

          <View style={styles.progressBox}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>
                📊 Índice de asistencia diaria del aula
              </Text>
              <Text style={styles.progressPct}>{stats.porcentaje}%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${stats.porcentaje}%` }]} />
            </View>
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="🔍 Buscar estudiante por nombre, DNI o grado/sección..."
            placeholderTextColor="#64748B"
            value={busqueda}
            onChangeText={setBusqueda}
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsRow}
          >
            {(
              [
                ['todos', `Todos (${stats.total})`],
                ['Presente', `✅ Presentes (${stats.presentes})`],
                ['Tardanza', `⏰ Tardanzas (${stats.tardanzas})`],
                ['Falta', `❌ Faltas (${stats.faltas})`],
              ] as [FiltroAsistencia, string][]
            ).map(([key, label]) => (
              <TouchableOpacity
                key={key}
                style={[styles.chip, filtro === key && styles.chipActive]}
                onPress={() => setFiltro(key)}
              >
                <Text style={[styles.chipText, filtro === key && styles.chipTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {cargando ? (
            <ActivityIndicator size="large" color="#0F2C59" style={{ marginTop: 40 }} />
          ) : filtrados.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🎒</Text>
              <Text style={styles.emptyTitle}>
                No hay estudiantes registrados en esta vista
              </Text>
              <Text style={styles.emptySub}>
                Presiona "➕ Matricular alumno" para añadir estudiantes a tu aula.
              </Text>
            </View>
          ) : (
            filtrados.map((alumno) => {
              const estado = estadoDesdePrioridad(alumno.prioridad);
              const borderColor =
                estado === 'Presente'
                  ? '#16A34A'
                  : estado === 'Falta'
                    ? '#DC2626'
                    : '#D97706';

              return (
                <View key={alumno.id} style={[styles.card, { borderLeftColor: borderColor }]}>
                  <View style={styles.cardTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>🧑‍🎓 {alumno.titulo}</Text>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaTag}>
                          🏫 {alumno.curso || 'Grado General'}
                        </Text>
                        {!!alumno.fechaEntrega && (
                          <Text style={styles.metaTag}>🪪 {alumno.fechaEntrega}</Text>
                        )}
                      </View>
                    </View>
                    <View style={styles.rightActions}>
                      <TouchableOpacity
                        style={styles.iconBtn}
                        onPress={() =>
                          navigation.navigate('FormularioTarea', { tarea: alumno })
                        }
                      >
                        <Text style={styles.iconBtnText}>✏️</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.iconBtn}
                        onPress={() => confirmarEliminar(alumno.id, alumno.titulo)}
                      >
                        <Text style={styles.iconBtnText}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.attendanceRow}>
                    <TouchableOpacity
                      style={[
                        styles.attBtn,
                        estado === 'Presente' && {
                          backgroundColor: '#16A34A',
                          borderColor: '#16A34A',
                        },
                      ]}
                      onPress={() => marcarAsistencia(alumno, 'Presente')}
                    >
                      <Text
                        style={[
                          styles.attText,
                          estado === 'Presente' && styles.attTextActive,
                        ]}
                      >
                        ✅ Presente
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.attBtn,
                        estado === 'Tardanza' && {
                          backgroundColor: '#D97706',
                          borderColor: '#D97706',
                        },
                      ]}
                      onPress={() => marcarAsistencia(alumno, 'Tardanza')}
                    >
                      <Text
                        style={[
                          styles.attText,
                          estado === 'Tardanza' && styles.attTextActive,
                        ]}
                      >
                        ⏰ Tardanza
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.attBtn,
                        estado === 'Falta' && {
                          backgroundColor: '#DC2626',
                          borderColor: '#DC2626',
                        },
                      ]}
                      onPress={() => marcarAsistencia(alumno, 'Falta')}
                    >
                      <Text
                        style={[
                          styles.attText,
                          estado === 'Falta' && styles.attTextActive,
                        ]}
                      >
                        ❌ Falta
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('FormularioTarea', {})}
      >
        <Text style={styles.fabText}>➕ Matricular alumno</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

export default HomeScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  scroll: { paddingBottom: 96 },
  header: {
    backgroundColor: '#0F2C59',
    paddingVertical: 22,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerInner: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#1E3A8A',
    borderWidth: 2,
    borderColor: '#93C5FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 24 },
  badge: { color: '#93C5FD', fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  greeting: { color: '#FFFFFF', fontSize: 21, fontWeight: '800', marginTop: 2 },
  dateText: { color: '#E2E8F0', fontSize: 12, marginTop: 2, textTransform: 'capitalize' },
  email: { color: '#94A3B8', fontSize: 11, marginTop: 1 },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  logoutText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  container: { maxWidth: 960, width: '100%', alignSelf: 'center', padding: 16 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  statCard: {
    flex: 1,
    minWidth: 135,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderTopWidth: 4,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statLabel: { fontSize: 13, color: '#475569', fontWeight: '600' },
  statNum: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  progressBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressTitle: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
  progressPct: { fontSize: 13, fontWeight: '800', color: '#16A34A' },
  progressTrack: {
    height: 10,
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#16A34A', borderRadius: 999 },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  chipsRow: { marginTop: 12, marginBottom: 6 },
  chip: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#0F2C59' },
  chipText: { color: '#334155', fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#FFFFFF' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    borderLeftWidth: 5,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  metaTag: {
    backgroundColor: '#F1F5F9',
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  rightActions: { flexDirection: 'row', gap: 6 },
  iconBtn: { backgroundColor: '#F1F5F9', padding: 8, borderRadius: 8 },
  iconBtnText: { fontSize: 14 },
  attendanceRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  attBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  attText: { fontSize: 13, fontWeight: '700', color: '#334155' },
  attTextActive: { color: '#FFFFFF' },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginTop: 16,
  },
  emptyEmoji: { fontSize: 42 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginTop: 8 },
  emptySub: { fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 4 },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    backgroundColor: '#0F2C59',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 999,
    shadowColor: '#0F2C59',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  fabText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});