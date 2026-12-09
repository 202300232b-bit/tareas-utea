import React, { useState } from 'react';
import {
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
import { Prioridad } from '../models';
import { AppStackParamList } from '../navigation/types';
import { observarSesion } from '../services/authService';
import { actualizarTarea, crearTarea } from '../services/taskService';

type Props = NativeStackScreenProps<AppStackParamList, 'FormularioTarea'>;

const GRADOS = [
  '1° Primaria - A',
  '2° Primaria - A',
  '3° Primaria - A',
  '4° Primaria - A',
  '5° Primaria - A',
  '6° Primaria - A',
  '1° Secundaria - A',
  '2° Secundaria - A',
  '3° Secundaria - A',
];

export function TaskFormScreen({ navigation, route }: Props) {
  const existente = route.params?.tarea;
  const [nombre, setNombre] = useState(existente?.titulo || '');
  const [grado, setGrado] = useState(existente?.curso || '1° Primaria - A');
  const [dniApoderado, setDniApoderado] = useState(existente?.descripcion || '');
  const [prioridad, setPrioridad] = useState<Prioridad>(existente?.prioridad || 'Baja');
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    if (!nombre.trim()) {
      const msg = 'Ingresa los apellidos y nombres del estudiante.';
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Campo requerido', msg);
      return;
    }

    setGuardando(true);
    try {
      const fechaHoy = new Date().toISOString().slice(0, 10);
      if (existente) {
        await actualizarTarea(existente.id, {
          titulo: nombre.trim(),
          curso: grado.trim(),
          descripcion: dniApoderado.trim(),
          fechaEntrega: fechaHoy,
          prioridad,
          completada: prioridad === 'Baja',
        });
        navigation.goBack();
      } else {
        observarSesion(async (usuario) => {
          if (!usuario) return;
          await crearTarea(usuario.uid, {
            titulo: nombre.trim(),
            curso: grado.trim(),
            descripcion: dniApoderado.trim(),
            fechaEntrega: fechaHoy,
            prioridad,
          });
          navigation.goBack();
        });
      }
    } catch {
      setGuardando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>
            {existente ? '✏️ Editar datos del estudiante' : '🎒 Matricular nuevo estudiante'}
          </Text>
          <Text style={styles.subtitle}>
            Registro rápido para padrón de asistencia escolar
          </Text>

          <Text style={styles.label}>Apellidos y nombres del alumno *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Quispe Mamani, Juan Carlos"
            value={nombre}
            onChangeText={setNombre}
          />

          <Text style={styles.label}>Grado y sección</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
            {GRADOS.map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.chip, grado === g && styles.chipActive]}
                onPress={() => setGrado(g)}
              >
                <Text style={[styles.chipText, grado === g && styles.chipTextActive]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>DNI y teléfono del apoderado</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. DNI 74859612 • Cel. 984123456"
            value={dniApoderado}
            onChangeText={setDniApoderado}
          />

          <Text style={styles.label}>Estado inicial de asistencia</Text>
          <View style={styles.stateRow}>
            {(
              [
                ['Baja', '✅ Presente', '#16A34A'],
                ['Media', '⏰ Tardanza', '#D97706'],
                ['Alta', '❌ Falta', '#DC2626'],
              ] as [Prioridad, string, string][]
            ).map(([val, label, color]) => (
              <TouchableOpacity
                key={val}
                style={[
                  styles.stateBtn,
                  prioridad === val && { backgroundColor: color, borderColor: color },
                ]}
                onPress={() => setPrioridad(val)}
              >
                <Text style={[styles.stateText, prioridad === val && { color: '#FFFFFF' }]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={guardar} disabled={guardando}>
              <Text style={styles.saveText}>
                {guardando ? 'Guardando...' : '💾 Guardar alumno'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default TaskFormScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  container: { maxWidth: 640, width: '100%', alignSelf: 'center', padding: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 20, marginTop: 12 },
  title: { fontSize: 20, fontWeight: '800', color: '#0F2C59' },
  subtitle: { fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '700', color: '#1E293B', marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    backgroundColor: '#F8FAFC',
  },
  chipsRow: { marginBottom: 4 },
  chip: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#0F2C59' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  chipTextActive: { color: '#FFFFFF' },
  stateRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  stateBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  stateText: { fontSize: 13, fontWeight: '700', color: '#334155' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 24 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  cancelText: { fontWeight: '700', color: '#334155' },
  saveBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#0F2C59',
    alignItems: 'center',
  },
  saveText: { fontWeight: '800', color: '#FFFFFF' },
});