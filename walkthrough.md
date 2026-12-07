# Walkthrough de Verificación — TareasUTEA

> **Resumen técnico y de validación para el informe del proyecto UTEA**, desarrollado bajo la metodología **Spec-Driven Development (SDD)**.

---

## 1. Resumen Ejecutivo

**TareasUTEA** es una aplicación móvil web minimalista diseñada para que los estudiantes de la UTEA organicen sus trabajos, prácticas y exámenes por curso en un solo lugar, evitando olvidos de fechas de entrega.

El desarrollo se ejecutó estrictamente por fases documentadas antes de la codificación:
1. **Reglas del proyecto:** `project-rules.md`
2. **Especificación funcional y de datos:** `spec.md`
3. **Plan arquitectónico y de entrega:** `plan.md`
4. **Atomización y seguimiento:** `tasks.md`
5. **Construcción, verificación local y despliegue en producción**

---

## 2. Arquitectura y Stack Implementado

- **Frontend Multiplataforma:** React Native + Expo SDK 58 (`react-native-web` para despliegue Web SPA responsivo mobile-first).
- **Identidad Visual (Google Stitch):**
  - Color primario: `#1E3A8A` (Azul Institucional)
  - Color secundario: `#3B82F6` (Celeste)
  - Fondo claro: `#F8FAFC`
  - Texto principal: `#0F172A`
  - Interfaz 100% en español.
- **Backend en la Nube (Firebase — proyecto `tareas-utea`):**
  - **Firebase Authentication:** Registro e inicio de sesión con Correo electrónico y Contraseña.
  - **Cloud Firestore:** Colección `usuarios` (`uid`, `nombre`, `correo`) y colección `tareas` (`id`, `userId`, `titulo`, `curso`, `fechaEntrega`, `prioridad`, `completada`, `createdAt`).
  - **Reglas de seguridad (`firestore.rules`):** Aislamiento estricto por usuario autenticado (`request.auth.uid == userId` / `resource.data.userId == request.auth.uid`).

### Estructura de código implementada
- `src/models/`: `Usuario.ts`, `Tarea.ts` (`Prioridad`, `TareaInput`, `FiltroTareas`).
- `src/services/`: `firebaseConfig.ts`, `authService.ts`, `taskService.ts`.
- `src/components/`: `theme.ts`, `StitchInput.tsx`, `StitchButton.tsx`, `SummaryCard.tsx`, `FilterTabs.tsx`, `TaskCard.tsx`, `ConfirmModal.tsx`.
- `src/screens/`: `LoginRegisterScreen.tsx`, `HomeScreen.tsx`, `TaskFormScreen.tsx`.
- `src/navigation/`: `AppNavigator.tsx`, `types.ts`.

---

## 3. Evidencia de Verificación Técnica y Funcional

### 3.1. Verificaciones automatizadas ejecutadas en entorno local
| Verificación | Comando ejecutado | Resultado observado |
| :--- | :--- | :--- |
| **Chequeo estático TypeScript** | `npx.cmd tsc --noEmit` | Aprobado (código de salida `0`, sin errores de tipos tras la configuración final de `firebaseConfig.ts`). |
| **Compilación y exportación Web** | `npx.cmd expo export --platform web` | Aprobado (código de salida `0`; `Web Bundled 1309ms index.ts (585 modules)`; salida estática generada en `dist/` con `index.html`, bundle JS y fuentes de `@expo/vector-icons`). |
| **Servidor de desarrollo Web** | `npx.cmd expo start --web --port 8081` | Activo en `http://localhost:8081`. |

### 3.2. Verificación funcional de requisitos (`spec.md`)
Validado por el equipo del proyecto tanto en entorno local (`http://localhost:8081`) como en producción (`https://tareas-utea.web.app`) contra Firebase (`tareas-utea`), con evidencia en capturas de pantalla:
- **RF-01 (Registro e Inicio de Sesión):** Registro de cuenta nueva, inicio de sesión con correo/contraseña y redirección al tablero.
- **RF-02 (Crear Tarea):** Registro de tareas con título, curso, fecha de entrega (`AAAA-MM-DD`) y prioridad (`Alta`, `Media`, `Baja`), validando campos vacíos en español.
- **RF-03 (Listar y Filtrar):** Visualización de resumen numérico (Pendientes vs. Completadas) y filtrado por estado.
- **RF-04 (Completar y Editar):** Cambio de estado pendiente/completada y edición de tareas existentes en Cloud Firestore.
- **RF-05 (Eliminar con Confirmación):** Modal de confirmación en español previo a la eliminación definitiva del documento en Firestore.

---

## 4. Despliegue en Producción (Firebase Hosting y Firestore)

- **Estado:** **Completado y validado en producción**
- **URL pública:** https://tareas-utea.web.app
- **Proyecto Firebase:** `tareas-utea` (configurado en `.firebaserc` y `firebase.json`)
- **Artefacto publicado:** Paquete web estático SPA generado desde Expo Web en `dist/` (`** -> /index.html`).
- **Seguridad aplicada:** Reglas de `firestore.rules` desplegadas con aislamiento estricto por usuario autenticado (`request.auth.uid`).
- **Confirmación de cierre:** Flujo completo verificado en vivo sobre https://tareas-utea.web.app con capturas de validación listas para el informe final de la UTEA.
