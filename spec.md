# Especificación Funcional y Técnica (spec.md) — TareasUTEA

> **Documento SDD — Fase 2 (El "Qué"):** Define actores, requisitos funcionales, requisitos no funcionales, modelo de datos y catálogo de pantallas del MVP de **TareasUTEA**. Ninguna funcionalidad aquí descrita debe codificarse sin estar planificada y validada en `plan.md`.

---

## 1. Propósito y Alcance del MVP

**TareasUTEA** es una aplicación móvil web minimalista orientada a estudiantes de la UTEA para evitar el olvido de fechas de entrega de trabajos, prácticas y exámenes provocados por apuntes dispersos.

El alcance del MVP cubre exclusivamente:
- Autenticación individual de estudiantes mediante correo electrónico y contraseña.
- Gestión integral (CRUD + estado de completado) de tareas académicas asociadas a un curso.
- Visualización resumida y filtrada en un tablero principal (Dashboard).

---

## 2. Actores

| Actor | Descripción | Capacidades en el sistema |
| :--- | :--- | :--- |
| **Estudiante** | Usuario final autenticado perteneciente a la comunidad UTEA. | Registrarse, iniciar y cerrar sesión; crear, listar, filtrar, editar, marcar como completadas y eliminar únicamente sus propias tareas académicas. |

> *Nota:* El sistema no contempla roles administrativos ni compartición de tareas entre usuarios en este MVP.

---

## 3. Requisitos Funcionales (RF)

### RF-01: Registro e Inicio de Sesión con Correo y Contraseña
- **Descripción:** El estudiante debe poder crear una cuenta nueva y autenticarse usando Firebase Authentication (proveedor Correo electrónico / Contraseña), así como cerrar sesión de forma segura.
- **Datos requeridos:**
  - *Registro:* Nombre completo, correo electrónico y contraseña (con validación mínima de formato de correo y longitud mínima de contraseña de 6 caracteres).
  - *Inicio de sesión:* Correo electrónico y contraseña.
- **Comportamiento esperado:**
  - Al registrarse exitosamente, se crea el perfil correspondiente en la colección `usuarios` de Cloud Firestore con su `uid`, `nombre` y `correo`, y se redirige al Home/Dashboard.
  - Al iniciar sesión correctamente, se carga la sesión persistente del estudiante y se redirige al Home/Dashboard.
  - Si las credenciales son inválidas, el correo ya está registrado o hay errores de red, se muestra un mensaje de error claro en español.
  - El estudiante autenticado puede cerrar sesión desde el Home/Dashboard, retornando a la pantalla de Login.
- **Criterios de aceptación:**
  1. Un usuario nuevo puede registrarse con nombre, correo válido y contraseña ≥ 6 caracteres y queda autenticado.
  2. Un usuario existente puede iniciar sesión con sus credenciales y acceder directamente a sus tareas.
  3. Un usuario no autenticado no puede acceder a las pantallas de Dashboard ni Formulario de Tarea.

---

### RF-02: Crear Tarea
- **Descripción:** El estudiante autenticado puede registrar una nueva tarea académica desde el Formulario de Tarea.
- **Campos de la tarea:**
  - `titulo` (texto obligatorio, ej. *"Práctica calificada 2"*).
  - `curso` (texto obligatorio, ej. *"Ingeniería de Software"*).
  - `fechaEntrega` (fecha obligatoria de entrega).
  - `prioridad` (selección obligatoria entre: `Alta`, `Media`, `Baja`).
- **Comportamiento esperado:**
  - Al guardar, la tarea se almacena en Cloud Firestore asociada al `userId` del estudiante autenticado, con `completada = false` y `createdAt` generado automáticamente.
  - Si falta algún campo obligatorio o la entrada es inválida (espacios en blanco), se impide el envío y se muestran mensajes de validación en español.
  - Tras guardar exitosamente, el sistema retorna al Home/Dashboard mostrando la nueva tarea persistida.
- **Criterios de aceptación:**
  1. No se permite guardar una tarea sin título, curso, fecha de entrega o prioridad.
  2. La tarea creada queda almacenada en Firestore con `userId` igual al `uid` del estudiante y estado inicial pendiente (`completada: false`).
  3. La tarea aparece inmediatamente reflejada en el Dashboard tras su creación.

---

### RF-03: Listar y Filtrar Tareas en el Dashboard
- **Descripción:** El Home/Dashboard muestra el resumen de tareas del estudiante y permite listarlas y filtrarlas según su estado.
- **Comportamiento esperado:**
  - Muestra únicamente las tareas cuyo `userId` coincide con el `uid` del estudiante autenticado.
  - Presenta un resumen rápido (conteo de tareas pendientes y tareas completadas).
  - Incluye un control de filtro/pestañas para alternar entre **Pendientes** y **Completadas** (opcionalmente con vista clara por defecto en **Pendientes**).
  - Cada tarjeta/ítem de tarea muestra al menos: título, curso, fecha de entrega, indicador visual de prioridad (`Alta`, `Media`, `Baja`) y estado de completado.
  - Cuando no existan tareas en el filtro activo, se muestra un estado vacío amigable en español invitando a registrar una tarea.
- **Criterios de aceptación:**
  1. El Dashboard muestra solo las tareas pertenecientes al estudiante conectado.
  2. El filtro alterna correctamente entre tareas con `completada === false` (Pendientes) y `completada === true` (Completadas).
  3. Los contadores del resumen coinciden exactamente con el número de tareas pendientes y completadas del estudiante.

---

### RF-04: Marcar Tarea como Completada y Editar Tarea
- **Descripción:** El estudiante puede actualizar el estado de una tarea (completada/pendiente) desde el Dashboard y modificar sus datos desde el Formulario de Tarea.
- **Comportamiento esperado:**
  - *Marcar como completada / reabrir:* Desde la lista en el Dashboard, el estudiante puede cambiar el estado `completada` (`false` <-> `true`) con respuesta visual inmediata y persistencia en Firestore.
  - *Editar tarea:* Al seleccionar la acción de editar sobre una tarea existente, se abre el Formulario de Tarea precargado con sus valores actuales (`titulo`, `curso`, `fechaEntrega`, `prioridad`), permitiendo guardar los cambios en Firestore.
- **Criterios de aceptación:**
  1. Al marcar una tarea pendiente como completada, `completada` cambia a `true` en Firestore y la tarea se mueve al filtro de Completadas (y se actualizan los contadores).
  2. Al desmarcar una tarea completada, `completada` vuelve a `false` y regresa al filtro de Pendientes.
  3. Al editar una tarea y guardar, los cambios de título, curso, fecha o prioridad se persisten en Firestore y se actualizan en el Dashboard.

---

### RF-05: Eliminar Tarea con Confirmación
- **Descripción:** El estudiante puede eliminar permanentemente una de sus tareas previa confirmación explícita para evitar borrados accidentales.
- **Comportamiento esperado:**
  - Al pulsar la acción de eliminar (desde la tarjeta de tarea o desde el formulario de edición), se despliega un diálogo de confirmación en español (ej. *"¿Seguro que deseas eliminar esta tarea? Esta acción no se puede deshacer."* con opciones *"Cancelar"* y *"Eliminar"*).
  - Si el estudiante cancela, no se realiza ningún cambio.
  - Si confirma, el documento de la tarea se elimina de Cloud Firestore y desaparece del listado y resumen del Dashboard.
- **Criterios de aceptación:**
  1. Ninguna tarea se elimina con un solo toque accidental; siempre requiere confirmación explícita.
  2. Al confirmar la eliminación, el documento desaparece de Firestore y del Dashboard.
  3. Al cancelar la confirmación, la tarea permanece intacta.

---

## 4. Requisitos No Funcionales (RNF)

| Código | Categoría | Requisito |
| :--- | :--- | :--- |
| **RNF-01** | **Responsividad y Plataforma** | Aplicación móvil web responsiva (mobile-first), usable cómodamente en pantallas de teléfonos móviles (360px–430px) y navegadores de escritorio mediante Expo Web. |
| **RNF-02** | **Idioma** | Interfaz 100% en español: títulos, botones, placeholders, validaciones, alertas, confirmaciones, fechas y mensajes de error de autenticación/red. |
| **RNF-03** | **Identidad Visual** | Diseño universitario limpio bajo lineamientos de **Google Stitch** y paleta oficial de `project-rules.md`: Primario `#1E3A8A`, Secundario `#3B82F6`, Fondo `#F8FAFC`, Texto `#0F172A`. |
| **RNF-04** | **Seguridad por Usuario** | Aislamiento estricto de datos: mediante Firebase Auth y reglas de seguridad de Cloud Firestore, cada estudiante solo puede leer, crear, actualizar y eliminar documentos vinculados a su propio `uid`. |
| **RNF-05** | **Persistencia en la Nube** | Toda la información de perfiles y tareas se persiste en tiempo real/nube en Cloud Firestore, manteniéndose sincronizada entre recargas y sesiones. |
| **RNF-06** | **Usabilidad y Rendimiento** | Indicadores claros de carga durante operaciones de red (login, guardado, borrado) y prevención de envíos duplicados mientras una petición está en curso. |

---

## 5. Modelo de Datos (Cloud Firestore)

### 5.1. Colección `usuarios`
Almacena el perfil básico de cada estudiante registrado. El ID del documento coincide con el `uid` de Firebase Authentication.

| Campo | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- |
| `uid` | `string` | Sí | Identificador único asignado por Firebase Authentication (igual al ID del documento). |
| `nombre` | `string` | Sí | Nombre completo o visible del estudiante en la interfaz. |
| `correo` | `string` | Sí | Correo electrónico con el que el estudiante se registró. |

### 5.2. Colección `tareas`
Almacena las tareas académicas de todos los estudiantes, vinculadas al propietario mediante `userId`.

| Campo | Tipo | Obligatorio | Valores / Formato | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | Sí | Autogenerado por Firestore | Identificador único del documento de tarea. |
| `userId` | `string` | Sí | `uid` del estudiante | Referencia al propietario de la tarea para filtrado y control de acceso. |
| `titulo` | `string` | Sí | Texto no vacío | Nombre breve del trabajo, práctica o examen. |
| `curso` | `string` | Sí | Texto no vacío | Nombre de la asignatura o curso académico. |
| `fechaEntrega` | `string` / `Timestamp` | Sí | Fecha calendario (`YYYY-MM-DD` o Timestamp normalizado) | Fecha límite de entrega de la tarea. |
| `prioridad` | `string` | Sí | `"Alta"` \| `"Media"` \| `"Baja"` | Nivel de urgencia o importancia de la tarea. |
| `completada` | `boolean` | Sí | `true` \| `false` (por defecto `false`) | Estado actual de cumplimiento de la tarea. |
| `createdAt` | `Timestamp` | Sí | Marca de tiempo del servidor | Fecha y hora de creación del registro para ordenamiento cronológico. |

### 5.3. Reglas lógicas de acceso e integridad
- Un usuario autenticado solo puede leer/escribir su propio documento en `usuarios/{uid}`.
- Un usuario autenticado solo puede leer, actualizar y eliminar documentos en `tareas` donde `resource.data.userId == request.auth.uid`, y solo puede crear documentos donde `request.resource.data.userId == request.auth.uid`.

---

## 6. Catálogo de Pantallas (3 Pantallas)

### Pantalla 1: Login / Registro
- **Propósito:** Permitir el acceso del estudiante existente o el registro de un estudiante nuevo.
- **Elementos principales:**
  - Identidad institucional **TareasUTEA** (paleta `#1E3A8A` y `#3B82F6` sobre fondo `#F8FAFC`).
  - Selector o transición clara entre modo **Iniciar Sesión** y modo **Crear Cuenta**.
  - Campos: Nombre completo *(solo en Registro)*, Correo electrónico y Contraseña.
  - Botón principal de acción (*"Iniciar sesión"* / *"Registrarme"*) con estado de carga.
  - Zona visible de mensajes de error validados en español.

### Pantalla 2: Home / Dashboard
- **Propósito:** Centralizar la vista general del estudiante con su resumen y lista filtrable de tareas académicas.
- **Elementos principales:**
  - Encabezado con saludo personalizado (nombre del estudiante) y botón de cerrar sesión.
  - Tarjetas o barra de resumen: total de tareas **Pendientes** y **Completadas**.
  - Selector de filtro: **Pendientes** vs. **Completadas**.
  - Listado de tarjetas de tarea mostrando título, curso, fecha de entrega, etiqueta visual de prioridad (`Alta`, `Media`, `Baja`), control para marcar/desmarcar como completada y accesos para editar o eliminar.
  - Estado vacío descriptivo cuando no hay tareas en el filtro seleccionado.
  - Botón flotante o acción primaria visible para **Nueva tarea**.

### Pantalla 3: Formulario de Tarea (Crear / Editar)
- **Propósito:** Registrar una nueva tarea académica o modificar los datos de una tarea existente.
- **Elementos principales:**
  - Título dinámico según contexto (*"Nueva tarea"* o *"Editar tarea"*) y botón para volver al Dashboard.
  - Campos del formulario:
    - Título de la tarea (campo de texto).
    - Curso (campo de texto).
    - Fecha de entrega (selector/entrada de fecha compatible con móvil y web).
    - Prioridad (selector visual segmentado o chips: `Alta`, `Media`, `Baja`).
  - Botón principal para guardar (*"Guardar tarea"* / *"Actualizar tarea"*) y opción secundaria para cancelar o eliminar *(en modo edición, con confirmación)*.
