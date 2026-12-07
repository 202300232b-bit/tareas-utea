# Reglas del Proyecto — TareasUTEA

> **Principio rector:** Priorizar planificar y validar antes de implementar. No se debe generar ni modificar código fuente sin haber completado y validado previamente la especificación y el plan de ejecución.

---

## 1. Definición del Proyecto

- **Nombre del proyecto:** TareasUTEA
- **Metodología de desarrollo:** Spec-Driven Development (SDD)
- **Problema:** Los estudiantes de la UTEA suelen olvidar fechas de entrega de trabajos, prácticas y exámenes por llevar apuntes dispersos.
- **Solución (MVP):** Aplicación móvil web minimalista para registrar, listar, editar, marcar como completadas y eliminar tareas académicas organizadas por curso.

---

## 2. Identidad, Branding y Lineamientos de UI/UX

- **Estilo visual:** Diseño moderno universitario, limpio y minimalista.
- **Paleta de colores:**
  - **Color primario (Azul Institucional):** `#1E3A8A`
  - **Color secundario (Celeste):** `#3B82F6`
  - **Fondo claro:** `#F8FAFC`
  - **Texto oscuro:** `#0F172A`
- **Idioma de la interfaz:** 100% en español (etiquetas, mensajes de error, estados vacíos, confirmaciones y navegación).
- **Adaptabilidad:** Interfaz responsiva optimizada prioritariamente para pantalla móvil (mobile-first), compatible con su exportación y uso en navegador web.
- **Diseño de interfaces:** Lineamientos visuales y estructurales definidos bajo **Google Stitch**.

---

## 3. Stack Tecnológico Estandarizado

Cualquier diseño técnico o implementación debe ajustarse estrictamente a las siguientes tecnologías:

- **Frontend / Cliente:** React Native con **Expo** (configurado para ser exportable a Web).
- **Diseño de interfaz:** Lineamientos de **Google Stitch**.
- **Backend y servicios en la nube:** **Firebase**:
  - **Autenticación:** Firebase Authentication (exclusivamente Correo electrónico y Contraseña para el MVP).
  - **Base de datos:** Cloud Firestore.

No se deben introducir librerías, frameworks alternativos ni proveedores de backend adicionales sin actualizar y aprobar previamente estas reglas y la documentación SDD.

---

## 4. Reglas Innegociables de Spec-Driven Development (SDD)

El desarrollo de **TareasUTEA** sigue un flujo estricto basado en artefactos de documentación antes de escribir código:

1. **Ninguna funcionalidad se codifica sin estar especificada y planificada:**
   - Toda funcionalidad debe estar descrita primero en `spec.md` (qué hace, requisitos funcionales, criterios de aceptación, flujos de usuario, modelo de datos y casos borde).
   - Toda funcionalidad especificada debe estar desglosada en `plan.md` (cómo se construye, arquitectura, secuencia de tareas, dependencias y estrategia de verificación).
2. **Prohibición de código prematuro:**
   - Está prohibido crear archivos de código fuente, configuraciones de aplicación o componentes antes de contar con `spec.md` y `plan.md` revisados y validados para el alcance correspondiente.
3. **Fuente única de verdad y trazabilidad:**
   - Si durante el desarrollo surge un cambio de alcance, requisito o diseño técnico, primero se actualiza `spec.md` y/o `plan.md`, se valida el cambio y recién después se implementa.
4. **Control de alcance del MVP:**
   - Toda decisión en `spec.md` y `plan.md` debe mantenerse enfocada en el alcance del MVP: autenticación con correo/contraseña y gestión de tareas académicas por curso (registrar, listar, editar, marcar como completadas y eliminar).
5. **Validación continua contra la especificación:**
   - Una funcionalidad solo se considera terminada cuando cumple todos los criterios de aceptación definidos en `spec.md` y respeta la identidad visual, el idioma español y el stack tecnológico establecidos en este documento.

---

## 5. Flujo de Trabajo SDD Obligatorio

1. **Fase 1 — Reglas del proyecto (`project-rules.md`):** Definir visión, alcance del MVP, branding, stack y restricciones globales *(documento actual)*.
2. **Fase 2 — Especificación (`spec.md`):** Documentar requisitos funcionales y no funcionales, historias de usuario, flujos principales, estructura de datos en Firestore y criterios de aceptación. Validar antes de avanzar.
3. **Fase 3 — Planificación (`plan.md`):** Definir arquitectura de carpetas, navegación, integración con Expo y Firebase, diseño de pantallas bajo Google Stitch, plan de pruebas y orden de implementación. Validar antes de avanzar.
4. **Fase 4 — Implementación y verificación:** Codificar estrictamente lo aprobado en `spec.md` y `plan.md`, verificando cada criterio de aceptación sin añadir funcionalidades fuera de especificación.
