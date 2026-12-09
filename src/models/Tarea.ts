/**
 * Niveles de prioridad permitidos para una tarea académica.
 */
export type Prioridad = 'Alta' | 'Media' | 'Baja';

/**
 * Cursos predefinidos sugeridos para estudiantes de la UTEA.
 */
export const CURSOS_PREDEFINIDOS = [
  'Ingeniería de Software',
  'Base de Datos',
  'Redes',
  'Gestión de Proyectos',
] as const;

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

export type FiltroTareas = 'todas' | 'pendientes' | 'completadas' | 'prioridad_alta';
