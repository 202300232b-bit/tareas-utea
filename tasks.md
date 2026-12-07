# Lista de Tareas de Construcción (tasks.md) — TareasUTEA

> **Paso 06 SDD:** Seguimiento atomizado de la implementación basado en `project-rules.md`, `spec.md` y `plan.md`.

---

## Fase 1: Configuración inicial
- [x] Inicializar proyecto React Native + Expo con soporte TypeScript y Web (`react-native-web`, `react-dom`, `@expo/metro-runtime`)
- [x] Instalar dependencias principales: `firebase`, `@react-navigation/native`, `@react-navigation/native-stack`, `react-native-screens`, `react-native-safe-area-context`, `@expo/vector-icons`
- [x] Crear estructura de carpetas definida en `plan.md` (`src/models`, `src/services`, `src/screens`, `src/components`, `src/navigation`)
- [x] Definir modelos de datos en `src/models` (`Usuario`, `Tarea`, `Prioridad`) según `spec.md`
- [x] Configurar archivos base de proyecto (`app.json`, `tsconfig.json`, `.env.example`, `firebase.json`, `.firebaserc`, `firestore.rules`)

## Fase 2: Interfaces UI estilo Google Stitch
- [x] Crear sistema de diseño y tokens de marca en `src/components/theme.ts` (`#1E3A8A`, `#3B82F6`, `#F8FAFC`, `#0F172A`, espaciados, tipografía y sombras)
- [x] Construir componentes reutilizables en `src/components`:
  - [x] `StitchInput.tsx` (campo de formulario con etiqueta y error en español)
  - [x] `StitchButton.tsx` (botón primario/secundario/peligro con estado de carga)
  - [x] `SummaryCard.tsx` (tarjetas de resumen Pendientes vs. Completadas)
  - [x] `FilterTabs.tsx` (selector segmentado Pendientes / Completadas)
  - [x] `TaskCard.tsx` (tarjeta de tarea con curso, fecha, badge de prioridad y acciones)
  - [x] `ConfirmModal.tsx` (diálogo de confirmación en español para eliminar tareas)
- [x] Programar pantalla `LoginRegisterScreen.tsx` (alternancia Iniciar Sesión / Crear Cuenta con validaciones en español)
- [x] Programar pantalla `HomeScreen.tsx` (saludo, cierre de sesión, resumen, filtros, lista y estado vacío)
- [x] Programar pantalla `TaskFormScreen.tsx` (crear y editar tarea con título, curso, fecha de entrega y prioridad)

## Fase 3: Integración con Firebase Auth / Firestore
- [x] Configurar `src/services/firebaseConfig.ts` con credenciales del proyecto `tareas-utea` (y soporte opcional `EXPO_PUBLIC_FIREBASE_*`)
- [x] Implementar `src/services/authService.ts` (registro con creación en colección `usuarios`, login, logout, observador de sesión y mensajes de error en español)
- [x] Implementar `src/services/taskService.ts` (suscripción por `userId`, crear, editar, marcar completada y eliminar en colección `tareas`)
- [x] Configurar navegación protegida en `src/navigation/AppNavigator.tsx` (`Login <-> Registro -> Home -> Formulario de Tarea`) y conectar `App.tsx`

## Fase 4: Pruebas y Despliegue
- [x] Verificar compilación TypeScript (`npx tsc --noEmit`) sin errores
- [x] Probar exportación web estática (`npx expo export --platform web`) generando el paquete en `dist/`
- [x] Validar registro y CRUD de tareas en servidor local (`http://localhost:8081`) con Firebase Auth y Cloud Firestore
- [x] Desplegar reglas (`firestore.rules`) y build web (`dist/`) en Firebase Hosting (`https://tareas-utea.web.app`) y validar flujo completo en producción
