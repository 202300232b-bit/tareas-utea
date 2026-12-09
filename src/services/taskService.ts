import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Prioridad, Tarea, TareaInput } from '../models';
import { db, isFirebaseConfigured } from './firebaseConfig';

const COLECCION_TAREAS = 'tareas';

function assertFirebaseListo(): void {
  if (!isFirebaseConfigured()) {
    throw new Error(
      'Falta configurar las credenciales de Firebase en src/services/firebaseConfig.ts o en el archivo .env.'
    );
  }
}

function normalizarTimestamp(valor: unknown): number {
  if (valor instanceof Timestamp) {
    return valor.toMillis();
  }
  if (typeof valor === 'number') {
    return valor;
  }
  return Date.now();
}

function normalizarPrioridad(valor: unknown): Prioridad {
  if (typeof valor === 'string') {
    const limpio = valor.trim().toLowerCase();
    if (limpio === 'alta') return 'Alta';
    if (limpio === 'media') return 'Media';
    if (limpio === 'baja') return 'Baja';
  }
  return 'Media';
}

function normalizarCurso(valor: unknown): string {
  if (typeof valor === 'string' && valor.trim().length > 0) {
    return valor.trim();
  }
  return 'General';
}

/**
 * Escucha en tiempo real las tareas pertenecientes al estudiante autenticado.
 */
export function suscribirTareas(
  userId: string,
  onTareas: (tareas: Tarea[]) => void,
  onError: (mensaje: string) => void
): () => void {
  if (!isFirebaseConfigured()) {
    onTareas([]);
    return () => {};
  }

  const consulta = query(collection(db, COLECCION_TAREAS), where('userId', '==', userId));

  return onSnapshot(
    consulta,
    (snapshot) => {
      const lista: Tarea[] = snapshot.docs.map((documento) => {
        const data = documento.data();
        return {
          id: documento.id,
          userId: String(data.userId || userId),
          titulo:
            typeof data.titulo === 'string' && data.titulo.trim().length > 0
              ? data.titulo.trim()
              : 'Tarea sin título',
          curso: normalizarCurso(data.curso),
          fechaEntrega:
            typeof data.fechaEntrega === 'string' ? data.fechaEntrega.trim() : '',
          prioridad: normalizarPrioridad(data.prioridad),
          completada: Boolean(data.completada),
          createdAt: normalizarTimestamp(data.createdAt),
        };
      });

      // Ordenamos por fecha de entrega ascendente y luego por fecha de creación reciente
      // para evitar requerir índices compuestos manuales en Firestore.
      lista.sort((a, b) => {
        if (a.fechaEntrega !== b.fechaEntrega) {
          return a.fechaEntrega.localeCompare(b.fechaEntrega);
        }
        return b.createdAt - a.createdAt;
      });

      onTareas(lista);
    },
    () => {
      onError('No se pudieron cargar tus tareas. Verifica tu conexión o las reglas de Firestore.');
    }
  );
}

/**
 * Crea una nueva tarea académica en Cloud Firestore asociada al usuario autenticado.
 */
export async function crearTarea(userId: string, input: TareaInput): Promise<string> {
  assertFirebaseListo();

  const ref = await addDoc(collection(db, COLECCION_TAREAS), {
    userId,
    titulo: input.titulo.trim(),
    curso: input.curso.trim(),
    fechaEntrega: input.fechaEntrega.trim(),
    prioridad: input.prioridad,
    completada: false,
    createdAt: serverTimestamp(),
  });

  return ref.id;
}

/**
 * Actualiza los campos editables de una tarea existente.
 */
export async function actualizarTarea(tareaId: string, input: TareaInput): Promise<void> {
  assertFirebaseListo();

  await updateDoc(doc(db, COLECCION_TAREAS, tareaId), {
    titulo: input.titulo.trim(),
    curso: input.curso.trim(),
    fechaEntrega: input.fechaEntrega.trim(),
    prioridad: input.prioridad,
  });
}

/**
 * Cambia el estado de completado de una tarea.
 */
export async function cambiarEstadoTarea(tareaId: string, completada: boolean): Promise<void> {
  assertFirebaseListo();

  await updateDoc(doc(db, COLECCION_TAREAS, tareaId), {
    completada,
  });
}

/**
 * Elimina permanentemente una tarea de Cloud Firestore.
 */
export async function eliminarTarea(tareaId: string): Promise<void> {
  assertFirebaseListo();

  await deleteDoc(doc(db, COLECCION_TAREAS, tareaId));
}
