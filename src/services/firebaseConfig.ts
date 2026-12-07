import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';

/**
 * Configuración de Firebase para TareasUTEA.
 *
 * Opción 1 (recomendada): Crea un archivo `.env` en la raíz basado en `.env.example`
 * con tus variables EXPO_PUBLIC_FIREBASE_*.
 *
 * Opción 2: Reemplaza directamente los valores de respaldo abajo con los datos
 * de tu aplicación web en Firebase Console > Configuración del proyecto.
 */
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyDslahHG45zUBqPCzZt0zvasJmBdluLlWU',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'tareas-utea.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'tareas-utea',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'tareas-utea.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '222007416730',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:222007416730:web:83cfb55026b123c9ce0c23',
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-CDZRB2WR3L',
};

/**
 * Indica si el proyecto cuenta con credenciales reales de Firebase configuradas.
 */
export function isFirebaseConfigured(): boolean {
  return (
    Boolean(firebaseConfig.apiKey) &&
    firebaseConfig.apiKey !== 'TU_API_KEY' &&
    Boolean(firebaseConfig.projectId) &&
    firebaseConfig.projectId !== 'tu-proyecto' &&
    Boolean(firebaseConfig.appId) &&
    !firebaseConfig.appId.startsWith('1:000000000000')
  );
}

const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);

export { app, auth, db };
