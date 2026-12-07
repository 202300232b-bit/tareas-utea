# Plan de Arquitectura e Implementación (plan.md) — TareasUTEA

> **Documento SDD — Fase 3 (El "Cómo"):** Define la arquitectura técnica, estructura de carpetas, mapa de navegación, lineamientos de interfaz y estrategia de pruebas y despliegue para cumplir con `spec.md` y `project-rules.md`. **No autoriza la escritura de código hasta ser revisado y aprobado.**

---

## 1. Stack Tecnológico y Herramientas

| Capa | Tecnología | Uso específico en TareasUTEA |
| :--- | :--- | :--- |
| **Framework UI / App** | React Native + **Expo** (soporte Web) | Base única de componentes responsivos mobile-first compilable/exportable a Web estática. |
| **Sistema de Diseño** | Lineamientos **Google Stitch** | Jerarquía visual universitaria limpia, espaciado consistente, tarjetas con contraste claro, botones accesibles y tokens oficiales (`#1E3A8A`, `#3B82F6`, `#F8FAFC`, `#0F172A`). |
| **Navegación** | React Navigation (Stack Navigator) | Gestión de flujo autenticado y no autenticado compatible con Expo Web. |
| **Autenticación** | Firebase Authentication | Registro, inicio de sesión y persistencia de sesión mediante Correo y Contraseña. |
| **Base de Datos** | Cloud Firestore | Almacenamiento en la nube de colecciones `usuarios` y `tareas`, con consultas filtradas por `userId` y reglas de seguridad por propietario. |
| **Despliegue Web** | Firebase Hosting | Publicación de la versión web exportada desde Expo como Single Page Application (SPA). |

---

## 2. Estructura de Carpetas Limpia

La raíz del proyecto mantendrá la configuración estándar de Expo y Firebase, aislando toda la lógica de negocio y presentación dentro de `src/` con la siguiente organización:

```text
tareasUTEA/
├── project-rules.md          # Reglas rectoras y principios SDD
├── spec.md                   # Especificación funcional, datos y pantallas
├── plan.md                   # Plan técnico y estrategia de entrega
├── App.js / App.tsx          # Punto de entrada de la aplicación Expo
├── app.json                  # Configuración de Expo (nombre, orientación, web)
├── firebase.json             # Configuración de Firebase Hosting y reglas
├── firestore.rules           # Reglas de seguridad de Cloud Firestore
└── src/
    ├── models/               # Definiciones de entidades y tipos (Usuario, Tarea, Prioridad)
    ├── services/             # Configuración de Firebase, authService y taskService
    ├── navigation/           # Enrutador principal (AuthStack vs. AppStack según sesión)
    ├── screens/              # Pantallas principales (Login/Registro, Home/Dashboard, FormularioTarea)
    └── components/           # Componentes UI reutilizables estilo Google Stitch (TaskCard, SummaryCard, FilterTabs, ConfirmModal, etc.)
```

### Responsabilidades por directorio dentro de `src/`

- **`src/models/`:**
  - `usuario`: Estructura de datos del perfil (`uid`, `nombre`, `correo`).
  - `tarea`: Estructura de datos de la tarea (`id`, `userId`, `titulo`, `curso`, `fechaEntrega`, `prioridad`, `completada`, `createdAt`) y enumeración de prioridades (`Alta`, `Media`, `Baja`).
- **`src/services/`:**
  - Inicialización centralizada de Firebase (App, Auth y Firestore mediante variables de entorno).
  - Servicio de autenticación: registro (creación en Auth + documento en `usuarios`), inicio de sesión, cierre de sesión, observador de estado de sesión y mapeo de errores de Firebase Auth a mensajes legibles en español.
  - Servicio de tareas: suscripción o listado por `userId`, creación, actualización de campos, cambio de estado `completada` y eliminación de documentos en `tareas`.
- **`src/navigation/`:**
  - Contenedor de navegación que escucha el estado de autenticación y decide qué grupo de pantallas mostrar sin permitir acceso manual a rutas privadas sin sesión activa.
- **`src/screens/`:**
  - Pantalla de Login / Registro (alternancia limpia entre ingreso y registro dentro del flujo de autenticación).
  - Pantalla Home / Dashboard (resumen de pendientes/completadas, filtros y lista de tareas).
  - Pantalla de Formulario de Tarea (modo creación y modo edición parametrizado).
- **`src/components/`:**
  - Componentes visuales reutilizables y tema centralizado (paleta de colores, tipografía y espaciados bajo Google Stitch):
    - Tarjeta de tarea con badge de prioridad, curso, fecha y acciones.
    - Tarjetas de resumen numérico.
    - Selector segmentado de filtro (*Pendientes* / *Completadas*).
    - Modal/diálogo de confirmación reutilizable para eliminar tareas.
    - Botones, campos de formulario con mensaje de error y estados vacíos.

---

## 3. Mapa de Navegación

El flujo de navegación separa el acceso público del espacio privado del estudiante:

```text
[ Inicio / Observador de Sesión Firebase Auth ]
         │
         ├── (Sin sesión activa) ──> [ Login <───> Registro ]
         │                                  │
         │                    (Autenticación exitosa)
         │                                  ▼
         └── (Sesión activa) ───────> [ Home / Dashboard ]
                                            │   ▲
                        (Crear o Editar)    │   │  (Guardar / Cancelar / Volver)
                                            ▼   │
                                    [ Formulario de Tarea ]
```

### Reglas de transición entre pantallas
1. **Login <-> Registro:** El usuario sin sesión inicia en Login y puede alternar bidireccionalmente hacia Registro sin perder el contexto de autenticación.
2. **Login / Registro -> Home:** Al autenticarse o registrarse exitosamente, el stack de autenticación se reemplaza por el stack principal (`Home / Dashboard`), impidiendo volver atrás al formulario de login mediante el botón "Atrás".
3. **Home -> Formulario de Tarea:**
   - Al pulsar **"Nueva tarea"**, navega al Formulario en modo *Crear*.
   - Al pulsar **"Editar"** en una tarea existente, navega al Formulario pasando los datos de la tarea en modo *Editar*.
4. **Formulario de Tarea -> Home:** Al guardar, eliminar (en modo edición) o cancelar, retorna al Dashboard reflejando el estado actualizado en Firestore.
5. **Cierre de sesión (Home -> Login):** Al cerrar sesión, el observador de Auth limpia el estado y redirige automáticamente al stack de Login.

---

## 4. Plan de Implementación por Incrementos (Trazable a `spec.md`)

Una vez aprobado este plan, la codificación se ejecutará estrictamente en este orden:

1. **Incremento 1 — Base del proyecto y tema visual:**
   - Inicialización de proyecto Expo (Web + React Native), estructura `src/`, variables de entorno Firebase, tokens de diseño Google Stitch (`#1E3A8A`, `#3B82F6`, `#F8FAFC`, `#0F172A`) y modelos en `src/models`.
2. **Incremento 2 — Servicios Firebase y Autenticación (RF-01):**
   - Configuración de Firebase Auth y Cloud Firestore (`src/services`), reglas de seguridad `firestore.rules`, navegación protegida (`src/navigation`) y pantalla de Login/Registro.
3. **Incremento 3 — Dashboard y Listado/Filtrado (RF-03):**
   - Consulta de tareas por `userId`, tarjetas de resumen (Pendientes vs. Completadas), selector de filtro, tarjetas de tarea y estados vacíos en `Home`.
4. **Incremento 4 — Gestión de Tareas: Crear, Completar, Editar y Eliminar (RF-02, RF-04, RF-05):**
   - Pantalla `FormularioTarea` (validaciones en español, selector de prioridad y fecha), cambio de estado `completada` y modal de confirmación para eliminación.
5. **Incremento 5 — Verificación Integral y Despliegue:**
   - Pruebas responsivas en navegador móvil/desktop, validación de reglas de seguridad y despliegue en Firebase Hosting.

---

## 5. Estrategia de Pruebas Locales y Despliegue en Firebase Hosting

### 5.1. Estrategia de Pruebas Locales
1. **Pruebas de entorno y compilación web local:**
   - Levantar el servidor de desarrollo de Expo en modo Web para verificar arranque limpio sin errores ni advertencias críticas de consola.
   - Probar en herramientas de desarrollador del navegador simulando resoluciones móviles estándar (360×800, 390×844) y escritorio para garantizar diseño responsivo y sin desbordamientos horizontales.
2. **Pruebas funcionales de extremo a extremo (manuales guiadas por criterios de `spec.md`):**
   - **RF-01:** Registrar estudiante nuevo, verificar creación de documento en `usuarios`, validar errores con correo inválido/contraseña corta, cerrar sesión y volver a iniciar sesión.
   - **RF-02:** Crear tareas con distintas prioridades (`Alta`, `Media`, `Baja`), validar bloqueo de campos vacíos.
   - **RF-03:** Confirmar filtrado entre *Pendientes* y *Completadas* y exactitud de contadores del resumen.
   - **RF-04:** Marcar tareas como completadas/pendientes, editar título/curso/fecha/prioridad y verificar persistencia tras recargar el navegador.
   - **RF-05:** Cancelar eliminación (verificar permanencia) y confirmar eliminación (verificar borrado en Firestore y Dashboard).
3. **Pruebas de seguridad y aislamiento (RNF-04):**
   - Autenticar dos cuentas de estudiante distintas (Usuario A y Usuario B) y verificar tanto en UI como en reglas de Firestore (emulador local o pruebas controladas en proyecto Firebase de desarrollo) que el Usuario A no pueda leer, modificar ni eliminar tareas del Usuario B.
4. **Revisión de idioma y UI (RNF-02, RNF-03):**
   - Verificar que 100% de textos, fechas, errores de Firebase y confirmaciones estén en español y respeten los colores institucionales y lineamientos de Google Stitch.

### 5.2. Estrategia de Despliegue en Firebase Hosting
1. **Preparación de configuración:**
   - Inicializar configuración de Firebase Hosting (`firebase.json`) apuntando al directorio de exportación estática de Expo Web (`dist`).
   - Configurar regla de reescritura SPA (`** -> /index.html`) para que las rutas de navegación web funcionen ante recargas directas.
   - Confirmar que las credenciales públicas del SDK cliente de Firebase se carguen mediante variables de entorno (`EXPO_PUBLIC_*`) y que el acceso a datos dependa de `firestore.rules` desplegadas.
2. **Generación del paquete de producción:**
   - Ejecutar la exportación web estática de Expo para generar los artefactos optimizados en la carpeta de salida.
   - Verificar localmente el build generado antes de publicar.
3. **Publicación y verificación post-despliegue:**
   - Desplegar reglas de Firestore (`firestore.rules`) y archivos estáticos en Firebase Hosting.
   - Validar sobre la URL pública (`*.web.app`) el flujo completo: registro/login, creación, filtrado, edición, completado y eliminación de tareas desde un navegador móvil real.
