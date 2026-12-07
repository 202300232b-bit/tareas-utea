/**
 * Representa el perfil de un estudiante autenticado en TareasUTEA.
 * Corresponde a la colección `usuarios` en Cloud Firestore.
 */
export interface Usuario {
  uid: string;
  nombre: string;
  correo: string;
}
