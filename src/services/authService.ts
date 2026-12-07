import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Usuario } from '../models';
import { auth, db, isFirebaseConfigured } from './firebaseConfig';

const COLECCION_USUARIOS = 'usuarios';

function assertFirebaseListo(): void {
  if (!isFirebaseConfigured()) {
    throw new Error(
      'Falta configurar las credenciales de Firebase en src/services/firebaseConfig.ts o en el archivo .env.'
    );
  }
}

/**
 * Traduce códigos de error de Firebase Auth a mensajes claros en español.
 */
export function traducirErrorAuth(error: unknown): string {
  if (error instanceof Error && !('code' in error)) {
    return error.message;
  }

  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/user-disabled':
      return 'Esta cuenta ha sido deshabilitada.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos. Verifica tus datos e inténtalo nuevamente.';
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta registrada con este correo electrónico.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Espera unos minutos antes de volver a intentarlo.';
    case 'auth/network-request-failed':
      return 'Error de conexión. Revisa tu acceso a internet e inténtalo de nuevo.';
    case 'auth/invalid-api-key':
    case 'auth/configuration-not-found':
      return 'La configuración de Firebase no es válida. Revisa src/services/firebaseConfig.ts.';
    default:
      return 'Ocurrió un error al autenticar. Inténtalo nuevamente.';
  }
}

async function obtenerPerfilUsuario(firebaseUser: User): Promise<Usuario> {
  try {
    const ref = doc(db, COLECCION_USUARIOS, firebaseUser.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: firebaseUser.uid,
        nombre: String(data.nombre || firebaseUser.displayName || 'Estudiante'),
        correo: String(data.correo || firebaseUser.email || ''),
      };
    }
  } catch {
    // Si falla la lectura del perfil por red/reglas, usamos los datos básicos de Auth.
  }

  return {
    uid: firebaseUser.uid,
    nombre: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Estudiante',
    correo: firebaseUser.email || '',
  };
}

/**
 * Registra un nuevo estudiante en Firebase Auth y guarda su perfil en la colección `usuarios`.
 */
export async function registrarEstudiante(
  nombre: string,
  correo: string,
  password: string
): Promise<Usuario> {
  assertFirebaseListo();

  const nombreLimpio = nombre.trim();
  const correoLimpio = correo.trim().toLowerCase();

  try {
    const cred = await createUserWithEmailAndPassword(auth, correoLimpio, password);
    await updateProfile(cred.user, { displayName: nombreLimpio });

    const perfil: Usuario = {
      uid: cred.user.uid,
      nombre: nombreLimpio,
      correo: correoLimpio,
    };

    await setDoc(doc(db, COLECCION_USUARIOS, cred.user.uid), perfil);
    return perfil;
  } catch (error) {
    throw new Error(traducirErrorAuth(error));
  }
}

/**
 * Inicia sesión con correo y contraseña y devuelve el perfil del estudiante.
 */
export async function iniciarSesion(correo: string, password: string): Promise<Usuario> {
  assertFirebaseListo();

  const correoLimpio = correo.trim().toLowerCase();

  try {
    const cred = await signInWithEmailAndPassword(auth, correoLimpio, password);
    return await obtenerPerfilUsuario(cred.user);
  } catch (error) {
    throw new Error(traducirErrorAuth(error));
  }
}

/**
 * Cierra la sesión actual del estudiante.
 */
export async function cerrarSesion(): Promise<void> {
  if (!isFirebaseConfigured()) {
    return;
  }
  await signOut(auth);
}

/**
 * Se suscribe a los cambios de sesión de Firebase Authentication.
 */
export function observarSesion(callback: (usuario: Usuario | null) => void): () => void {
  if (!isFirebaseConfigured()) {
    callback(null);
    return () => {};
  }

  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      callback(null);
      return;
    }
    const perfil = await obtenerPerfilUsuario(firebaseUser);
    callback(perfil);
  });
}
