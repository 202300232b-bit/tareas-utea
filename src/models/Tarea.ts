/**
 * Niveles de prioridad permitidos para una tarea académica.
 */
export type Prioridad = 'Alta' | 'Media' | 'Baja';

/**
 * Representa una tarea académica registrada por un estudiante.
 * Corresponde a la colección `tareas` en Cloud Firestore.
 */
export interface Tarea {
  id: string;
  userId: string;
  titulo: string;
  curso: string;
  fechaEntrega: string;
  prioridad: Prioridad;
  completada: boolean;
  createdAt: number;
}

/**
 * Datos editables requeridos al crear o actualizar una tarea.
 */
export interface TareaInput {
  titulo: string;
  curso: string;
  fechaEntrega: string;
  prioridad: Prioridad;
}

export type FiltroTareas = 'pendientes' | 'completadas';
