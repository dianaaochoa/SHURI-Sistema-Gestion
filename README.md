<div align="center">

# 🛠️ SHURI — Sistema Integral de Reparaciones y Ventas

**Plataforma web unificada para taller de reparación de electrónicos, inventario y punto de venta**

![Laravel](https://img.shields.io/badge/Laravel-10-FF2D20?logo=laravel&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.1+-777BB4?logo=php&logoColor=white)
![Git Flow](https://img.shields.io/badge/Workflow-Git%20Flow-F05032?logo=git&logoColor=white)
[![CI](https://github.com/dianaaochoa/SHURI-Sistema-Gestion/actions/workflows/ci.yml/badge.svg)](https://github.com/dianaaochoa/SHURI-Sistema-Gestion/actions/workflows/ci.yml)

| | |
|---|---|
| **Universidad** | Universidad Tecnológica de Torreón |
| **Programa educativo** | Ingeniería en Desarrollo y Gestión de Software |
| **Asignatura** | Desarrollo Web Integral — 9° "A" |
| **Profesor** | Jesús Del Toro Robledo |
| **Prototipo (Figma)** | [Ver diseño en Figma](https://www.figma.com/design/wUFXid6RcC3a6H9iEdokWi/Untitled?node-id=62-22047&t=5qUdxVh60Zgiw0Ah-0) |

</div>

---

## 📑 Índice

**Unidad 1 — Análisis y planeación**
1. [Equipo de desarrollo](#-1-equipo-de-desarrollo)
2. [Planteamiento del problema](#-2-planteamiento-del-problema)
3. [Justificación](#-3-justificación)
4. [Objetivos](#-4-objetivos)
5. [Alcances, limitaciones y MVP](#-5-alcances-limitaciones-y-mvp)
6. [Requisitos funcionales y no funcionales](#-6-requisitos-funcionales-y-no-funcionales)
7. [Metodología, roles y plan de trabajo](#️-7-metodología-roles-y-plan-de-trabajo)
8. [Arquitectura, stack tecnológico y patrones de diseño](#️-8-arquitectura-stack-tecnológico-y-patrones-de-diseño)
9. [Prototipado y wireframes](#-9-prototipado-y-wireframes)
10. [Contenido y tono de comunicación](#-10-contenido-y-tono-de-comunicación)

**Unidad 2 — Control de versiones, diagramas y diccionario de datos**

11. [Justificación de la herramienta y plataforma de versionamiento](#-11-justificación-de-la-herramienta-y-plataforma-de-versionamiento)
12. [Flujo de trabajo (Workflow)](#-12-flujo-de-trabajo-workflow)
13. [Configuración del entorno de versiones](#️-13-configuración-del-entorno-de-versiones)
14. [Diagramas del sistema](#-14-diagramas-del-sistema)
15. [Diccionario de datos](#️-15-diccionario-de-datos)
16. [Instalación y ejecución local](#-16-instalación-y-ejecución-local)
17. [Estructura del repositorio](#-17-estructura-del-repositorio)

**Unidades 3 y 4 — Implementación, pruebas, liberación y despliegue**

18. [Pruebas y calidad](#-18-pruebas-y-calidad)
19. [Integración continua (CI)](#️-19-integración-continua-ci)
20. [Despliegue en producción](#-20-despliegue-en-producción)
21. [Monitoreo y logging](#-21-monitoreo-y-logging)
22. [Liberación y versiones](#-22-liberación-y-versiones)
23. [Documentación de usuario](#-23-documentación-de-usuario)
24. [Seguimiento del proyecto](#-24-seguimiento-del-proyecto)

---

# 📘 UNIDAD 1 — Análisis y Planeación

## 👥 1. Equipo de desarrollo

| Integrante | Rol | Responsabilidades principales |
|---|---|---|
| **Diana Paola Ochoa Altamirano** | Líder de Proyecto · Scrum Master · Arquitecta Fullstack · QA | Coordinación del equipo, diseño de la arquitectura, revisión y aprobación de Pull Requests, integración Frontend/Backend, seguridad (RBAC) y pruebas. |
| **Brisa Daniela Luna Castañeda** | Desarrolladora Backend & DBA | Modelo entidad-relación, migraciones MySQL, API RESTful en Laravel, transacciones de inventario y autenticación con Sanctum. |
| **Félix Gael Martínez Saldívar** | Desarrollador Frontend & UX/UI | Prototipo en Figma, maquetación adaptativa en Angular, vistas de Taller, Punto de Venta y Portal del Cliente. |

---

## 📌 2. Planteamiento del problema

En la actualidad, los negocios dedicados a la reparación de equipos electrónicos (computadoras, dispositivos móviles y electrónica general) y a la venta física de refacciones y accesorios (audífonos, cables, mouses, entre otros) operan frecuentemente con sistemas fragmentados, hojas de cálculo aisladas o registros manuales en papel. Esta desconexión operativa genera tres problemas críticos en la sucursal:

- **Incertidumbre y saturación en la atención al cliente:** existe una carencia total de trazabilidad en los procesos de servicio técnico. El usuario final desconoce el estado actual de su equipo, qué refacciones adicionales se requieren o la fecha estimada de entrega, lo que satura el mostrador y los canales telefónicos con consultas repetitivas de seguimiento.
- **Caos operativo y descontrol en el taller de reparación:** los técnicos carecen de un sistema centralizado para registrar diagnósticos, solicitar autorizaciones de presupuesto ante fallas secundarias detectadas o gestionar el resguardo de equipos abandonados por periodos prolongados. Estos equipos ocupan espacio físico valioso y representan un pasivo legal y operativo para el negocio.
- **Descontrol de inventario físico y fugas en el punto de venta:** las existencias de refacciones para taller y los accesorios para venta al público no están sincronizadas en tiempo real. Esta falta de integración dificulta el cobro preciso en mostrador, favorece la discrepancia entre el inventario teórico y el real (merma o "inventario fantasma") y complica el cobro unificado de servicios de reparación junto con la venta de productos físicos.

---

## 💡 3. Justificación

El desarrollo de este sistema unificado es fundamental para modernizar, estructurar y optimizar tanto el flujo operativo del taller como la gestión comercial en el mostrador de la sucursal.

- **Justificación práctica:** centralizar la administración de inventarios, las ventas físicas y el flujo de reparaciones en una sola plataforma web elimina la redundancia de datos y agiliza los tiempos de respuesta. Permite controlar el ciclo de vida completo de un equipo y, mediante un módulo de auditoría global, brinda visibilidad total sobre las acciones de cada empleado, mitigando el error humano y previniendo fugas financieras.
- **Justificación teórica:** el proyecto se fundamenta en los principios de los sistemas de planificación de recursos (ERP) y de gestión de relaciones con clientes (CRM) adaptados a la escala de una PyME. Se aplica la teoría de la trazabilidad de la información: al poner los datos al alcance del cliente mediante un portal web se reduce la fricción comunicativa, se eleva su confianza y se agiliza la autorización de presupuestos.
- **Justificación metodológica:** se aplica un enfoque iterativo y ágil basado en Sprints, que permite priorizar la entrega de módulos críticos (Punto de Venta e inventario base) en fases tempranas, asegurando que la sucursal perciba valor operativo antes de la implementación total de las herramientas de comunicación técnico-cliente.

---

## 🎯 4. Objetivos

### 4.1 Objetivo general

**Desarrollar** un sistema web unificado de gestión interna para la sucursal que conecte de forma directa el área de taller, el control de inventario y el punto de venta (POS), permitiendo la comercialización de refacciones y accesorios, la recepción y cobro de servicios técnicos en mostrador, y ofreciendo al cliente un portal web de seguimiento transparente para monitorear el estado de su reparación, cuya recepción y entrega se realizará estrictamente en la sucursal física.

### 4.2 Objetivos específicos funcionales

1. **Desarrollar** un Módulo de Inventario Dinámico Unificado que controle en tiempo real las existencias de refacciones y accesorios, descontando automáticamente el stock por ventas en caja o por asignación de piezas a órdenes de servicio.
2. **Crear** el Punto de Venta y Gestión de Recepción/Entrega (Módulo Cajera) para cobrar productos, aplicar ajustes mediante clave de autorización, registrar nuevas órdenes de ingreso a taller y procesar la entrega de reparaciones concluidas.
3. **Programar** el Sistema de Asignación y Control de Taller (Módulo Jefe de Técnicos) para recibir órdenes de servicio, evaluar cargas de trabajo y asignar reparaciones a técnicos específicos.
4. **Construir** el Entorno Operativo y Bitácora de Comunicación (Módulo Técnico) para actualizar el estado del dispositivo, descontar refacciones del inventario y solicitar autorizaciones de presupuesto al cliente ante fallas extras.
5. **Configurar** el Panel de Supervisión, Auditoría y Seguridad (Módulo Administrador) con gestión de usuarios, catálogo maestro de productos y un registro de auditoría inmutable.
6. **Implementar** el Portal del Cliente, al que se entra con **correo y contraseña** (temporal en el primer acceso), para monitorear el avance de sus equipos, aprobar o rechazar presupuestos, solicitar garantías y comunicarse con el Jefe de Técnicos por chat.
7. **Integrar** la gestión de caja y compras: apertura y corte de caja por turno, pedidos y compras a proveedores, facturación electrónica (CFDI) y avisos automáticos al cliente por correo.

---

## 📏 5. Alcances, limitaciones y MVP

### 5.1 Alcance

- **Funciones principales:**
  - **Mostrador:** Punto de Venta, apertura y corte de caja, recepción y entrega de equipos, devoluciones, notas de crédito y facturación (CFDI).
  - **Taller:** asignación de órdenes, banco de trabajo del técnico con cronómetro, bitácora, cotizaciones, solicitudes de refacciones y garantías.
  - **Inventario y compras:** catálogo unificado (refacciones y accesorios), movimientos de stock, proveedores, pedidos y compras.
  - **Administración:** usuarios y permisos, reportes, cortes de caja, configuración del negocio y auditoría global.
  - **Portal del cliente:** seguimiento de reparaciones, aprobación de presupuestos, solicitud de garantía, chat con el Jefe de Técnicos y avisos por correo.
- **Usuarios contemplados:** 5 perfiles con distintos niveles de acceso: **Administrador, Jefe de Técnicos, Técnico, Cajera y Cliente Final**.
- **Plazo de ejecución:** 8 semanas organizadas en 4 Sprints de 2 semanas (28 de septiembre – 22 de noviembre de 2026).

### 5.2 Limitaciones

| Limitación | Descripción |
|---|---|
| Venta exclusivamente en sucursal | No se incluye e-commerce, carrito web ni pasarelas de pago digitales. Todo cobro es presencial. |
| Logística exclusiva en sucursal | Sin integración con paqueterías ni gestión de rutas. Recepción y entrega físicas en el local. |
| Diagnóstico manual | El software documenta estados; no realiza diagnósticos de hardware automatizados. |
| Comunicación solo por portal y correo | No se envían SMS ni mensajes de WhatsApp ni se hacen llamadas. Los avisos al cliente llegan al portal y a su correo, y sus dudas se atienden por el chat del portal. |
| Una sola sucursal | El sistema administra un único negocio con una sucursal (puede tener varias cajas). |

### 5.3 Producto Mínimo Viable (MVP)

El MVP resuelve la operatividad crítica del mostrador y el flujo básico del taller, y se entrega al cierre del **Sprint 2 (semana 4)**:

1. **Prioridad 1 (Core):** recepción de equipo con generación de folio único y alta de clientes.
2. **Prioridad 2 (Operación):** asignación a técnico, actualización de estatus y registro manual de diagnóstico.
3. **Prioridad 3 (Comercio):** cobro de reparaciones y accesorios en el Punto de Venta y entrega final.
4. **Prioridad 4 (Transparencia):** portal del cliente con acceso por correo y contraseña temporal, y consulta del estatus de sus equipos.

Garantías, chat, compras a proveedores y facturación se entregan en los Sprints 3 y 4.

---

## 📋 6. Requisitos funcionales y no funcionales

### 6.1 Requisitos funcionales (historias de usuario)

| ID | Prioridad (MoSCoW) | Historia de usuario | Criterios de aceptación verificables |
|---|---|---|---|
| RF-01 | Must have | Como **Administrador**, quiero crear, editar y desactivar usuarios asignando roles (Admin, Jefe, Técnico, Cajera) para controlar la seguridad. | Un usuario "Técnico" no puede acceder al Punto de Venta. Se guardan logs de los cambios. |
| RF-02 | Must have | Como **Sistema**, quiero actualizar el inventario en tiempo real tras ventas en caja o uso en taller para mantener la centralización. | El stock disminuye al instante. Se bloquea la transacción si la cantidad es 0. |
| RF-03 | Must have | Como **Cajera**, quiero registrar la entrada de equipos a taller asociando datos del cliente para llevar el control. | Se genera un folio alfanumérico único, imprimible y consultable. |
| RF-04 | Must have | Como **Jefe de Técnicos**, quiero un panel para asignar solicitudes de reparación a mi personal para equilibrar cargas. | La orden cambia a "Asignado" y aparece solo en la lista del técnico correspondiente. |
| RF-05 | Must have | Como **Técnico**, quiero actualizar el estado del servicio y descontar refacciones utilizadas para mantener la bitácora al día. | Las refacciones se descuentan del stock y se vinculan al costo final de la orden. |
| RF-06 | Must have | Como **Cliente Final**, quiero entrar al portal con mi correo y contraseña para ver el avance de mis equipos. | Al registrar la orden se envía una contraseña temporal al correo (y se imprime en la hoja de recepción). En el primer acceso el sistema obliga a crear una contraseña propia. Tras varios intentos fallidos, la cuenta se bloquea temporalmente. |
| RF-07 | Should have | Como **Cliente Final**, quiero aceptar o rechazar un presupuesto desde el portal para agilizar la reparación. | La decisión queda en la bitácora de la orden y el técnico la ve de inmediato en su panel. |
| RF-08 | Must have | Como **Cajera**, quiero usar el POS para cobrar accesorios y liquidar órdenes de taller terminadas. | Se genera un ticket, la orden queda pagada y cambia a "Entregado". |
| RF-09 | Could have | Como **Administrador**, quiero que los equipos con más de 90 días sin recoger pasen a "En Abandono" para liberar espacio. | Tras 7 días de gracia se cobra almacenaje diario (configurable). A los 90 días el estado cambia a "En Abandono" y se bloquean acciones técnicas. |
| RF-10 | Must have | Como **Jefe de Técnicos**, quiero cotizar el diagnóstico que propone el técnico para enviar el presupuesto al cliente. | El presupuesto pasa de "por cotizar" a "pendiente" y el cliente recibe un aviso en el portal y por correo. |
| RF-11 | Should have | Como **Cliente Final**, quiero solicitar una garantía desde el portal para que revisen mi equipo reparado. | Solo se permite mientras la garantía de la orden siga vigente. El técnico revisa el equipo y el Jefe de Técnicos dictamina si procede, si no procede o si procede con costo. |
| RF-12 | Should have | Como **Cliente Final**, quiero chatear con el Jefe de Técnicos desde el portal para resolver dudas sin ir a la sucursal. | Los mensajes aparecen en la bandeja del jefe (J11). Si el jefe se marcó "no disponible hoy", el portal se lo indica al cliente. |
| RF-13 | Must have | Como **Cajera**, quiero abrir y cerrar mi turno de caja para cuadrar el efectivo. | Solo puede haber un turno abierto por caja. Al cerrar se calcula la diferencia entre el efectivo esperado y el contado, y el administrador revisa el corte. |
| RF-14 | Must have | Como **Administrador**, quiero definir el descuento máximo de cada usuario para evitar fugas. | Un descuento mayor al permitido (tope de 20 %) requiere la clave de autorización de un superior y queda en la auditoría. |
| RF-15 | Should have | Como **Jefe de Técnicos**, quiero hacer pedidos de refacciones a proveedores cuando no hay stock. | Las solicitudes de refacción del técnico se agrupan en un pedido. Al recibir la mercancía, el stock aumenta. |
| RF-16 | Could have | Como **Administrador**, quiero emitir facturas electrónicas (CFDI) de las ventas. | La factura usa los datos fiscales del cliente y se puede cancelar o sustituir. |
| RF-17 | Must have | Como **Sistema**, quiero avisar al cliente por correo cuando cambie algo importante de su orden. | Se envían correos cuando la orden se registra, tiene presupuesto por aprobar o está lista para recoger, y antes del abandono. Cada envío queda registrado. |

### 6.2 Requisitos no funcionales

| ID | Categoría | Descripción | Criterios de aceptación verificables |
|---|---|---|---|
| RNF-01 | Seguridad | Contraseñas cifradas con hash seguro (Bcrypt) y autenticación por tokens (Laravel Sanctum). | Comprobación en BD de que no existen contraseñas en texto plano. |
| RNF-02 | Rendimiento | Las actualizaciones de inventario y la consulta de folios deben ser ágiles. | Tiempo de respuesta < 2 s con 50 peticiones concurrentes. |
| RNF-03 | Usabilidad | Interfaz adaptativa (Responsive Web Design) para mostrador y celulares de clientes. | Ajuste visual correcto de 360 px (móvil) a 1920 px (escritorio). |
| RNF-04 | Integridad | Transacciones de base de datos (ACID) para evitar inconsistencias financieras. | Si falla un cobro, el descuento de stock se revierte automáticamente (rollback). |

---

## 🗓️ 7. Metodología, roles y plan de trabajo

### 7.1 Metodología

Se adopta **Scrum** con **4 Sprints de 2 semanas**. Cada Sprint termina con una entrega incremental integrada en la rama `main` y una revisión del equipo.

### 7.2 Plan de contingencia

1. **Ausencia de un integrante:** redistribución temporal de tareas mediante *Pair Programming*, coordinada por Diana Ochoa.
2. **Retraso en un módulo crítico:** se suspenden tareas secundarias (como el pulido visual) para reasignar esfuerzo a las funciones del MVP.

### 7.3 Matriz de análisis de riesgos

Cada riesgo se evalúa por **Probabilidad (P)** y **Gravedad (G)**, en una escala del 1 (muy baja) al 5 (muy alta).

**Mapa de calor**

| Probabilidad ↓ / Gravedad → | 1 | 2 | 3 | 4 | 5 |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **5** | | | | | |
| **4** | | 🟠 R4, R5 | | | |
| **3** | | 🟡 R10 | | 🟠 R6, R7 | |
| **2** | | 🟢 R12 | | 🟠 R2, R3 | 🟠 R8 |
| **1** | | 🟢 R14 | | | |

🟢 Muy bajo / Bajo · 🟡 Moderado · 🟠 Alto · 🔴 Extremo

**Detalle de los riesgos**

| ID | Riesgo | P | G | Nivel | Consecuencia | Respuesta | Mitigación |
|---|---|:---:|:---:|---|---|---|---|
| R2 | Pérdida o corrupción de la base de datos de reparaciones por falta de respaldos. | 2 | 4 | 🟠 Alto | Pérdida del historial de reparaciones y ventas, lo que detiene la operación. | Restaurar desde el respaldo más reciente y reconstruir los datos faltantes con las notas físicas. | Respaldos automáticos diarios en un servidor externo o en la nube, con pruebas de restauración. |
| R3 | Filtración de datos de clientes (folios, teléfonos) por una vulnerabilidad del portal. | 2 | 4 | 🟠 Alto | Exposición de datos de clientes y daño a la reputación. | Aislar el módulo comprometido, revocar los tokens y corregir el fallo de seguridad. | Validación estricta de entradas, contraseñas cifradas (Bcrypt), acceso al portal con correo + contraseña y bloqueo tras intentos fallidos. |
| R4 | Saturación del taller por acumulación de equipos abandonados por los clientes. | 4 | 2 | 🟠 Alto | Menos espacio físico para recibir nuevos trabajos. | Trasladar los equipos a almacenamiento secundario según el protocolo legal de abandono. | Tiempo límite de resguardo en las políticas (90 días), cobro de almacenaje y alerta automática en el sistema (RF-09). |
| R5 | Resistencia de los técnicos a utilizar la bitácora digital. | 4 | 2 | 🟠 Alto | Diagnósticos incompletos e imprecisión en las refacciones usadas. | Seguimiento del Jefe de Técnicos; el registro digital es obligatorio para cerrar una orden. | Capacitación previa al personal e interfaz simple, con el mínimo de clics. |
| R6 | Retraso en el desarrollo de la bitácora o del panel de asignación. | 3 | 4 | 🟠 Alto | Se posponen las pruebas de integración del taller. | Ajustar el alcance del Sprint y reasignar las tareas no críticas. | Planificación con Scrum, con entregas cortas y funcionales. |
| R7 | Error de captura técnica que muestre un estatus equivocado al cliente. | 3 | 4 | 🟠 Alto | Confusión del cliente o visitas innecesarias a la sucursal. | Corregir el estado de inmediato y aclarar la situación con el cliente por el chat del portal. | Cuadro de confirmación antes de guardar un cambio de estatus; cada cambio queda en la bitácora. |
| R8 | Caída del servidor local o del servicio web durante el horario de atención. | 2 | 5 | 🟠 Alto | No se puede cobrar en caja ni registrar la recepción de equipos. | Usar notas físicas de contingencia y capturarlas en el sistema al restablecerse el servicio. | Servidor de alta disponibilidad o infraestructura en la nube con respaldo. |
| R10 | Retraso del cliente en responder un presupuesto en la plataforma. | 3 | 2 | 🟡 Moderado | La reparación se detiene por falta de autorización. | Si pasan más de 48 horas sin respuesta, enviar un recordatorio por correo y un mensaje del Jefe de Técnicos por el chat. | Aviso destacado de "Presupuesto pendiente" en el portal y correo automático al cliente (RF-17). |
| R12 | Inconsistencia de existencias por el descuento incorrecto de refacciones. | 2 | 2 | 🟢 Bajo | Diferencias entre el inventario del sistema y el stock físico del almacén. | Ajuste manual en el módulo de inventario después de una auditoría. | El técnico debe seleccionar la refacción del catálogo digital antes de usarla; cada movimiento queda en `inventory_movements`. |
| R14 | Confusión del cliente sobre el horario de entrega en la sucursal. | 1 | 2 | 🟢 Muy bajo | El cliente acude fuera del horario de atención a recoger su equipo. | Atenderlo en el siguiente horario hábil, explicándole la política de la sucursal. | Mostrar la dirección y el horario de atención en el portal del cliente (pantalla P4). |

### 7.4 Definition of Done

Una tarea se considera terminada cuando:

1. Su código fue integrado a `develop` mediante un **Pull Request aprobado por Diana** (ver [sección 12](#-12-flujo-de-trabajo-workflow)).
2. Pasa las pruebas funcionales sin errores críticos.
3. La interfaz es adaptativa y funciona correctamente en móvil y escritorio.

### 7.5 Desglose de tareas

| ID | Tarea | Dependencia | Estimación | Asignado |
|---|---|---|---|---|
| T-01 | Modelado e implementación del esquema de base de datos en MySQL (migraciones y seeders). | — | 8 h | Brisa |
| T-02 | Autenticación con Sanctum y roles de usuario (RBAC). | T-01 | 8 h | Brisa / Diana |
| T-03 | API REST de inventario y refacciones. | T-01 | 1 día | Brisa |
| T-04 | Maquetación y flujo del módulo de Taller (Recepción y Asignación). | T-02 | 2 días | Félix |
| T-05 | Bitácora técnica de reparación y consumo de piezas. | T-04 | 8 h | Diana |
| T-06 | Módulo de Punto de Venta (POS) para Cajera. | T-03 | 1 día | Félix / Brisa |
| T-07 | Portal del cliente: acceso con correo y contraseña temporal, y seguimiento de órdenes. | T-04 | 2 días | Félix |
| T-08 | Aprobación de presupuestos en el Portal del Cliente. | T-07 | 1 día | Félix / Brisa |
| T-09 | Caja: apertura, corte por turno, devoluciones y notas de crédito. | T-06 | 1 día | Félix / Brisa |
| T-10 | Garantías y solicitudes de refacción con pedidos y compras a proveedores. | T-05 | 2 días | Brisa / Diana |
| T-11 | Chat cliente ↔ Jefe de Técnicos y correos automáticos (cola de Laravel). | T-07 | 2 días | Diana / Félix |
| T-12 | Facturación electrónica (CFDI) y configuración del negocio. | T-09 | 1 día | Brisa |
| T-13 | Pruebas de integración, validación de seguridad y corrección de errores. | Todas | 1 día | Diana |

### 7.6 Cronograma de Sprints e hitos

| Sprint | Fechas | Hitos y entregables verificables | Responsables |
|---|---|---|---|
| **Sprint 1** | 28 sep – 11 oct | Estructura del repositorio, base de datos MySQL funcional, autenticación y permisos por rol (RBAC). | Brisa, Diana |
| **Sprint 2** | 12 oct – 25 oct | Inventario centralizado, panel de Recepción/Asignación de Taller y Bitácora del Técnico (**MVP operativo**). | Diana, Félix, Brisa |
| **Sprint 3** | 26 oct – 08 nov | Punto de Venta con liquidación de servicios, caja con cortes, cotizaciones, garantías y compras a proveedores. | Félix, Brisa |
| **Sprint 4** | 09 nov – 22 nov | Portal del cliente (aprobación de presupuestos, garantía, chat), correos automáticos, facturación, pruebas de integración y cierre. | Félix, Diana, Brisa |

### 7.7 Avance del proyecto (corte: 1 de diciembre de 2026 · versión 1.0.0)

| Entregable | Estado | Evidencia | Responsable |
|---|---|---|---|
| Estructura del proyecto (Laravel 10 + Angular 17) | ✅ Terminado | [`backend/`](backend/), [`frontend/`](frontend/) | Diana |
| Repositorio, flujo de trabajo y plantillas de PR | ✅ Terminado | [Sección 12](#-12-flujo-de-trabajo-workflow), [`.github/`](.github/) | Diana |
| Prototipo de alta fidelidad (6 módulos + sistema de diseño) | ✅ Terminado | [Sección 9](#-9-prototipado-y-wireframes), [`docs/diseno/`](docs/diseno/) | Félix |
| Diagrama de casos de uso | ✅ Terminado | [Sección 14.2](#142-diagrama-de-casos-de-uso-uml) | Félix |
| Modelo de datos: DER y diccionario | ✅ Terminado | [Sección 14.3](#143-diagrama-entidad-relación-der), [Sección 15](#️-15-diccionario-de-datos) | Brisa |
| `.gitignore` y configuración de seguridad del repositorio | ✅ Terminado | [Sección 13](#️-13-configuración-del-entorno-de-versiones) | Brisa, Diana |
| Migraciones, vistas, triggers, procedimientos y seeders | ✅ Terminado | [`backend/database/`](backend/database/) | Brisa |
| Pantallas de los 5 roles y del portal del cliente en Angular | ✅ Terminado | [`frontend/src/app/`](frontend/src/app/) | Félix |
| API REST, autenticación con MFA, multisesión y RBAC | ✅ Terminado | [`docs/api/endpoints.md`](docs/api/endpoints.md) | Brisa |
| Integración del frontend con la API | ✅ Terminado | [`CHANGELOG.md`](CHANGELOG.md) v0.4.0 | Félix, Brisa |
| Pruebas automatizadas, CI y documentación de pruebas | ✅ Terminado | [Sección 18](#-18-pruebas-y-calidad), [Sección 19](#️-19-integración-continua-ci) | Brisa, Félix, Diana |
| Despliegue en producción (Vercel, Render, Aiven, Brevo) | ✅ Terminado | [Sección 20](#-20-despliegue-en-producción) | Brisa |
| Proceso de liberación, CHANGELOG y manual de usuario | ✅ Terminado | [Sección 22](#-22-liberación-y-versiones), [Sección 23](#-23-documentación-de-usuario) | Diana, Brisa, Félix |
| Pull Request `feature/backend` → `develop` → `main` y tag `v1.0.0` | 🔄 En curso | [`docs/release/proceso-de-release.md`](docs/release/proceso-de-release.md) | Brisa → Diana |

---

## 🏛️ 8. Arquitectura, stack tecnológico y patrones de diseño

### 8.1 Estructura web

Se implementa una **arquitectura monolítica modular basada en API REST**, con frontend y backend desacoplados:

- **Capa de presentación (Frontend):** SPA en Angular que consume la API sin recargar la página.
- **Capa de aplicación y negocio (Backend):** controladores y servicios en Laravel que aplican las reglas de negocio (descuento atómico de existencias, cálculo de importes, cambios de estado).
- **Capa de datos:** MySQL con motor InnoDB y transacciones ACID.

El diagrama de arquitectura está en la [sección 14.1](#141-diagrama-de-arquitectura).

### 8.2 Stack tecnológico justificado

| Tecnología | Rol | Justificación técnica |
|---|---|---|
| **Angular 17** | Frontend (SPA) | Arquitectura modular y tipado fuerte con TypeScript; guardias de navegación (`CanActivate`) para restringir rutas por rol; servicios inyectables y RxJS para el estado del POS y la comunicación con la API. |
| **Laravel 10** | Backend (API REST) | Controladores de recursos y *API Resources* para respuestas JSON; **Laravel Sanctum** para tokens seguros en SPA; Eloquent ORM con transacciones y bloqueos para concurrencia. |
| **MySQL 8** | Base de datos | InnoDB transaccional (ACID) para que una venta o descuento de refacción sea atómica; integridad referencial entre folios, clientes, usuarios e inventario; *pessimistic locking* cuando técnico y cajera usan el mismo insumo a la vez. |
| **CSS propio con tokens de diseño** | Estilos y componentes | Sin librerías de componentes: variables CSS (colores, espacios, tipografía *Inter*) tomadas del sistema de diseño de Figma ([`docs/diseno/07-componentes`](docs/diseno/07-componentes/)) y componentes *standalone* reutilizables. Diseño *mobile-first* adaptable a monitores de mostrador, tabletas del taller y celulares de clientes. |

### 8.3 Patrones de diseño

Además del patrón arquitectónico **MVC** (en una API REST la "vista" son los *API Resources* que arman el JSON), el backend aplica cuatro patrones de diseño. Cada uno resuelve un problema concreto del negocio:

| Patrón | Tipo | Dónde se aplica | Problema que resuelve |
|---|---|---|---|
| **Repository** | Estructural | Contratos `OrderRepositoryInterface` e `InventoryRepositoryInterface` (`app/Repositories/Contracts`), implementados con Eloquent en `app/Repositories/Eloquent` y enlazados en `AppServiceProvider` | Las búsquedas de órdenes (C4, J2, T2) y de productos (C7, J6) tienen muchos filtros. Quedan en un solo lugar en vez de repetirse en cada controlador, y los servicios dependen del contrato, no de Eloquent. |
| **Observer** | Comportamiento | `ServiceOrderObserver` y `StockObserver` (`app/Observers`) | Cada cambio de una orden (estado, técnico, diagnóstico, pausa) debe quedar en la bitácora que ve el cliente (P2), y un producto que cruza su stock mínimo debe avisar a quien hace pedidos. Los observadores lo hacen solos al guardar el modelo, así ningún controlador puede olvidarlo. |
| **Singleton** | Creacional | `SettingsService` y `FolioService`, registrados con `singleton()` en `AppServiceProvider` | La configuración del negocio (días de gracia, IVA, descuento máximo…) se lee muchas veces en una misma petición; con una sola instancia se consulta la tabla `settings` una vez. Los folios (`OS-`, `V-`, `C-`…) salen de un único servicio que bloquea la fila de su secuencia para que dos cajas no tomen el mismo número. |
| **Strategy** | Comportamiento | `StamperInterface` con la implementación `SimulatedStamper` (`app/Services/Invoicing`), enlazada en `AppServiceProvider` | El timbrado de facturas (RF-16) es simulado. `InvoiceService` solo conoce la interfaz: para timbrar ante el SAT con un PAC real basta con otra implementación y cambiar una línea, sin tocar la lógica de facturación. |

También se usa una **máquina de estados** (`app/Support/OrderStatusFlow.php`) que solo permite los cambios de estado del diagrama de la [sección 14.4](#144-diagrama-de-estados-de-una-orden-de-servicio); la base de datos lo refuerza con el trigger `trg_service_orders_workflow`.

---

## 🎨 9. Prototipado y wireframes

El prototipo de alta fidelidad fue diseñado en **Figma** por **Félix Martínez** (Frontend & UX/UI), con principios de diseño centrado en el usuario, arquitectura de información clara y navegación intuitiva. Distingue los entornos de escritorio con mucha información (personal de sucursal) de la experiencia móvil simplificada (cliente final).

🔗 **Prototipo completo:** [Abrir en Figma](https://www.figma.com/design/wUFXid6RcC3a6H9iEdokWi/Untitled?node-id=62-22047&t=5qUdxVh60Zgiw0Ah-0) · 📁 **Exportación del diseño:** [`docs/diseno/`](docs/diseno/)

**Tamaños base:** escritorio 1440×900 (menú lateral de 184 px) · compacto 1366×768 (riel de 72 px) · tablet 1180×820 · celular 390×844.

### 9.1 Mapa de navegación por rol

```mermaid
flowchart TD
    Login["🔐 Acceso del personal<br/>(usuario + contraseña;<br/>temporal la primera vez)"] --> RBAC{"¿Rol?"}

    RBAC -->|Administrador| AD1["AD1 Inicio"]
    AD1 --> AD2["AD2 Reportes"] & AD3["AD3 Cortes de caja"] & AD4["AD4 Catálogo y precios"]
    AD1 --> AD5["AD5 Proveedores"] & AD6["AD6 Facturación"] & AD7["AD7 Usuarios y permisos"]
    AD1 --> AD8["AD8 Bitácora"] & AD9["AD9 Configuración"]

    RBAC -->|Cajera| C1["01 Inicio y apertura de caja"]
    C1 --> C2["02 Punto de venta"] & C3["03 Ventas"] & C4["04 Órdenes de servicio"]
    C4 --> C5["05 Nueva orden"] & C6["06 Entrega de equipo"]
    C1 --> C7["07 Inventario"] & C8["08 Clientes"] & C9["09 Estadísticas"]
    C1 --> C10["10 Corte de caja"] --> C11["11 Documentos impresos"]

    RBAC -->|Jefe de Técnicos| J1["J1 Inicio"]
    J1 --> J2["J2 Tablero de órdenes"] --> J3["J3 Cotizar"]
    J1 --> J4["J4 Garantías"] & J5["J5 Refacciones"] & J6["J6 Inventario"]
    J1 --> J7["J7 Técnicos"] & J8["J8 Equipos terminados"] & J11["J11 Mensajes de clientes"]

    RBAC -->|Técnico| T1["T1 Inicio"]
    T1 --> T2["T2 Equipos asignados"] --> T3["T3 Banco de trabajo"]
    T1 --> T4["T4 Garantías"] & T5["T5 Refacciones"] & T6["T6 Mi historial"]

    Portal["🌐 Portal del cliente<br/>(correo + contraseña)"] --> P1["P1 Acceso y mis equipos"]
    P1 --> P2["P2 Seguimiento de la reparación"]
    P1 --> P3["P3 Garantía"] & P4["P4 Información"] & P5["P5 Chat con el jefe"]
    J11 -. chat .- P5
```

### 9.2 Pantallas del prototipo

| Entorno | Pantallas | Versiones |
|---|---|---|
| **Acceso** | A.1–A.6: inicio de sesión, datos incorrectos, olvidé mi contraseña, crear y cambiar contraseña. | Escritorio |
| **Administrador** | AD1 Inicio · AD2 Reportes · AD3 Cortes de caja · AD4 Catálogo y precios · AD5 Proveedores · AD6 Facturación · AD7 Usuarios y permisos (asignar contraseña temporal) · AD8 Bitácora · AD9 Configuración (negocio, marca y correo). | Escritorio |
| **Cajera** | 01 Inicio y apertura de caja · 02 Punto de venta · 03 Ventas · 04 Órdenes de servicio · 05 Nueva orden · 06 Entrega de equipo · 07 Inventario · 08 Clientes · 09 Estadísticas · 10 Corte de caja · 11 Documentos impresos. | Escritorio |
| **Jefe de Técnicos** | J1 Inicio · J2 Tablero de órdenes · J3 Cotizar · J4 Garantías · J5 Refacciones · J6 Inventario · J7 Técnicos · J8 Equipos terminados · J9 Configuración · J11 Mensajes de clientes. | Escritorio + J10 celular |
| **Técnico** | T1 Inicio · T2 Equipos asignados · T3 Banco de trabajo · T4 Garantías · T5 Refacciones · T6 Mi historial. | Escritorio + T7 tablet |
| **Portal del cliente** | P1 Acceso y mis equipos · P2 Seguimiento de la reparación · P3 Garantía (solo si se solicita) · P4 Información · P5 Chat con el Jefe de Técnicos · P6 Correos que recibe el cliente. | Celular |
| **Sistema de diseño** | Componentes, tokens (color, espaciado, radios, sombras), iconos, reglas de comportamiento y versión a 1366 px. | — |

### 9.3 Capturas del prototipo

Cada imagen es una sección completa de Figma con todas sus pantallas en orden.

| Acceso del personal | Punto de venta (Cajera) |
|---|---|
| ![Acceso](docs/diseno/01-acceso/00-acceso-del-personal.png) | ![POS](docs/diseno/03-cajera/02-punto-de-venta.png) |

| Tablero de órdenes (Jefe) | Banco de trabajo (Técnico) |
|---|---|
| ![Tablero](docs/diseno/04-jefe-de-tecnicos/j2-tablero-de-ordenes.png) | ![Banco de trabajo](docs/diseno/05-tecnico/t3-banco-de-trabajo.png) |

| Seguimiento (Portal) | Usuarios y permisos (Admin) |
|---|---|
| ![Seguimiento](docs/diseno/06-portal-cliente/p2-seguimiento-de-la-reparacion.png) | ![Usuarios](docs/diseno/02-administrador/ad7-usuarios-y-permisos.png) |

El detalle de **todas las pantallas** (49 secciones de Figma), el sistema de diseño y las reglas de comportamiento está en la [documentación del frontend](frontend/README.md).

---

## 💬 10. Contenido y tono de comunicación

### 10.1 Tono

- **Interfaz interna (personal):** lenguaje técnico, conciso y funcional. Identificadores visuales, códigos de color por estatus y tablas optimizadas.
- **Portal externo (cliente):** lenguaje claro, transparente y empático, sin tecnicismos. Su objetivo es transmitir tranquilidad e informar con exactitud el estado del equipo.

### 10.2 Mensajes de estado para el cliente

| Estado | Mensaje en el portal | Color |
|---|---|---|
| Recibido en sucursal | "Tu equipo ha sido ingresado correctamente en nuestras instalaciones y está en cola para evaluación." | 🔵 Azul |
| En diagnóstico | "Nuestros técnicos especializados están revisando tu dispositivo para determinar la causa de la falla y los repuestos requeridos." | 🟡 Amarillo |
| Presupuesto pendiente | "Hemos determinado el diagnóstico de tu equipo. Por favor, revisa el desglose del costo y presiona 'Aprobar' para iniciar la reparación." | 🟠 Naranja |
| En reparación | "Presupuesto autorizado. Nuestro equipo técnico se encuentra trabajando en la reparación de tu dispositivo." | 🟡 Amarillo |
| Listo para recoger | "¡Tu equipo está listo! Puedes acudir a nuestra sucursal dentro del horario de atención para realizar tu pago y recolección." | 🟢 Verde |
| Entregado | "El servicio ha sido completado y el equipo ha sido entregado al cliente." | 🟢 Verde |
| Rechazado / En abandono | — (uso interno) | 🔴 Rojo / ⚪ Gris |

Cada mensaje se guarda en `order_statuses.customer_message`, y su color en `order_statuses.color_hex`. El campo `portal_step` (1 a 6) indica qué paso se ilumina en la barra de avance de la pantalla P2.

**Tipografía:** fuentes sans-serif modernas (Inter / Roboto) para lectura óptima en paneles densos y pantallas móviles.

---

# 📗 UNIDAD 2 — Control de Versiones, Diagramas y Diccionario de Datos

## 🧰 11. Justificación de la herramienta y plataforma de versionamiento

### 11.1 Sistema de control de versiones: Git

| Necesidad del proyecto | Cómo la resuelve Git |
|---|---|
| Tres integrantes trabajan al mismo tiempo en backend, frontend y documentación. | Es **distribuido**: cada integrante tiene una copia completa del repositorio y trabaja sin depender de un servidor central. |
| Los módulos (Inventario, Taller, POS, Portal) se desarrollan en paralelo. | Las **ramas** son ligeras y baratas; cada funcionalidad se aísla en su propia rama sin afectar el código estable. |
| Debemos poder volver a una versión funcional si algo se rompe antes de una entrega. | Cada *commit* es un punto de restauración; `git revert` y las etiquetas (`tags`) permiten regresar a versiones de Sprint. |
| Laravel, Angular y Composer/npm ya están integrados con Git. | Es el estándar de la industria; los *frameworks* incluyen sus propios `.gitignore` y las herramientas de CI lo soportan de forma nativa. |

### 11.2 Plataforma remota: GitHub

| Criterio | GitHub | GitLab | Bitbucket |
|---|---|---|---|
| Pull Requests con revisión obligatoria | ✅ | ✅ | ✅ |
| Protección de ramas en repos gratuitos públicos | ✅ | ✅ | ⚠️ Limitada |
| Renderizado de diagramas **Mermaid** en Markdown | ✅ | ✅ | ❌ |
| GitHub Projects (tablero Kanban para Sprints) | ✅ integrado | ✅ | ⚠️ Requiere Jira |
| Integración con VS Code y GitHub Desktop | ✅ nativa | Parcial | Parcial |
| Experiencia previa del equipo | ✅ | ❌ | ❌ |

**Decisión:** usamos **GitHub** porque permite revisar el código con Pull Requests obligatorios (requisito de nuestra *Definition of Done*), proteger la rama `main`, documentar todo el proyecto en este README con diagramas Mermaid que se muestran directamente, y llevar el tablero de Sprints en GitHub Projects sin herramientas externas. Además, el equipo ya lo conoce, lo que reduce la curva de aprendizaje en un proyecto de 8 semanas.

🔗 **Repositorio:** https://github.com/dianaaochoa/SHURI-Sistema-Gestion

---

## 🔀 12. Flujo de trabajo (Workflow)

### 12.1 Modelo elegido: Git Flow simplificado

Adoptamos **Git Flow simplificado** porque se ajusta a nuestra metodología Scrum: `develop` acumula el trabajo del Sprint y `main` solo recibe versiones estables al cierre de cada Sprint. Descartamos *GitHub Flow* puro porque integrar directamente en `main` no nos deja un punto de integración donde probar backend y frontend juntos antes de entregar.

**Flujo aplicado en los Sprints 1–2** (cada rama entra a `develop` por Pull Request; `develop` pasa a `main` al cierre del Sprint):

```mermaid
gitGraph
    commit id: "Initial commit"
    commit id: "estructura Laravel + Angular"
    branch develop
    checkout develop
    branch feature/frontend-ui
    checkout feature/frontend-ui
    commit id: "diseño: módulos AD/01/J/T/P"
    commit id: "diseño: chat y correos"
    checkout develop
    merge feature/frontend-ui id: "PR #1 Félix"
    branch feature/backend
    checkout feature/backend
    commit id: "docs(bd): DER y diccionario"
    checkout develop
    merge feature/backend id: "PR #2 Brisa"
    branch feature/docs-architecture
    checkout feature/docs-architecture
    commit id: "docs(readme): Unidad 1 y 2"
    checkout develop
    merge feature/docs-architecture id: "PR #3 Diana"
    checkout main
    merge develop tag: "v0.1.0-sprint2"
```

### 12.2 Ramas y nomenclatura

| Rama | Propósito | Se crea desde | Se integra en | Vida |
|---|---|---|---|---|
| `main` | Código estable, entregado al final de cada Sprint. **Protegida.** | — | — | Permanente |
| `develop` | Integración del Sprint en curso. **Protegida.** | `main` | `main` | Permanente |
| `feature/<modulo>-<descripcion>` | Nueva funcionalidad. | `develop` | `develop` | Temporal |
| `fix/<modulo>-<descripcion>` | Corrección de un error detectado en `develop`. | `develop` | `develop` | Temporal |
| `hotfix/<descripcion>` | Corrección urgente sobre una versión entregada. | `main` | `main` **y** `develop` | Temporal |
| `docs/<descripcion>` | Cambios solo de documentación. | `develop` | `develop` | Temporal |

**Reglas de nombre:** minúsculas, palabras separadas por guiones, sin acentos ni espacios.

| ✅ Correcto | ❌ Incorrecto |
|---|---|
| `feature/inventario-api` | `Feature/Inventario API` |
| `feature/pos-carrito` | `rama-felix` |
| `fix/taller-folio-duplicado` | `arreglo` |

**Ramas actuales del Sprint 1–2** (creadas al inicializar el proyecto):

| Rama | Responsable | Contenido |
|---|---|---|
| `feature/backend` | Brisa | Modelo de datos (DER, diccionario) y `.gitignore`; después, migraciones, modelos, autenticación y API REST. |
| `feature/frontend-ui` | Félix | Prototipo exportado de Figma y casos de uso; después, maquetación de vistas en Angular. |
| `feature/docs-architecture` | Diana | Documentación, diagramas y diccionario de datos. |

A partir del Sprint 3 cada funcionalidad tendrá su propia rama corta (por ejemplo `feature/pos-carrito`, `feature/portal-consulta-folio`).

### 12.3 Convención de commits

Usamos **Conventional Commits** en español:

```
<tipo>(<módulo>): <descripción corta en imperativo>
```

| Tipo | Uso | Ejemplo |
|---|---|---|
| `feat` | Nueva funcionalidad | `feat(inventario): agregar endpoint de descuento de stock` |
| `fix` | Corrección de error | `fix(pos): corregir cálculo de total con descuento` |
| `docs` | Documentación | `docs(readme): agregar diccionario de datos` |
| `style` | Formato, sin cambiar lógica | `style(taller): aplicar formato a componente de asignación` |
| `refactor` | Reestructurar código sin cambiar comportamiento | `refactor(ordenes): mover consultas a OrderRepository` |
| `test` | Pruebas | `test(auth): probar acceso denegado de técnico al POS` |
| `chore` | Configuración y dependencias | `chore: actualizar .gitignore` |

**Módulos válidos:** `auth`, `usuarios`, `inventario`, `taller`, `bitacora`, `pos`, `caja`, `garantias`, `compras`, `chat`, `portal`, `auditoria`, `bd`, `ui`, `diseno`, `readme`.

Los cambios de diseño se registran como `docs(diseno): ...` (por ejemplo, `docs(diseno): agregar pantallas del portal`).

### 12.4 Políticas de combinación (merge)

1. **Nadie hace `push` directo a `main` ni a `develop`.** Todo cambio entra por Pull Request.
2. Antes de abrir un PR, la rama se actualiza con lo último de `develop`:
   ```bash
   git switch develop && git pull
   git switch feature/mi-rama && git merge develop
   ```
3. Un PR solo se combina si:
   - Tiene **la aprobación de Diana**, líder del proyecto, que revisa y aprueba los PR de Brisa y Félix. Los PR de Diana los combina ella misma con su permiso de administradora (*bypass*), después de revisarlos.
   - No tiene conflictos.
   - El proyecto compila (`ng build` y `php artisan test` sin errores).
4. **`feature/*` → `develop`:** *Create a merge commit*. Se conserva cada commit con su autor, como evidencia de la participación de cada integrante.
5. **`develop` → `main`:** *Create a merge commit* al cierre de cada Sprint, seguido de una etiqueta de versión (`v0.1.0-sprint1`, `v0.2.0-sprint2`, …).
6. Las ramas temporales se eliminan después de combinarse.

### 12.5 Gestión de Pull Requests

```mermaid
flowchart LR
    A["Crear rama<br/>desde develop"] --> B["Commits con<br/>Conventional Commits"]
    B --> C["git push -u origin<br/>feature/..."]
    C --> D["Abrir PR hacia develop<br/>(plantilla obligatoria)"]
    D --> E{"Revisión<br/>de Diana"}
    E -->|Cambios solicitados| B
    E -->|Aprobado| F["Create a merge commit"]
    F --> G["Eliminar rama"]
    G --> H{"¿Fin de<br/>Sprint?"}
    H -->|Sí| I["PR develop → main<br/>+ tag de versión"]
    H -->|No| A
```

- **Título:** igual que un commit convencional, por ejemplo `feat(pos): carrito de compras`.
- **Descripción:** se llena la [plantilla de PR](.github/pull_request_template.md) (qué cambia, cómo probarlo, requisito relacionado y checklist).
- **Revisor:** asignado automáticamente por [CODEOWNERS](.github/CODEOWNERS).
- **Relación con tareas:** cada PR menciona su tarea (`T-03`) o historia de usuario (`RF-02`).

---

## ⚙️ 13. Configuración del entorno de versiones

### 13.1 Configuración inicial de cada integrante

```bash
# Identidad (una sola vez por computadora)
git config --global user.name  "Nombre Apellido"
git config --global user.email "correo-de-github@ejemplo.com"

# Rama por defecto y saltos de línea (equipo en Windows)
git config --global init.defaultBranch main
git config --global core.autocrlf true

# Clonar el repositorio y traer todas las ramas
git clone https://github.com/dianaaochoa/SHURI-Sistema-Gestion.git
cd SHURI-Sistema-Gestion
git fetch origin
git switch develop
```

### 13.2 Control de accesos

| Integrante | Usuario de GitHub | Permiso | Puede |
|---|---|---|---|
| Diana Ochoa | `@dianaaochoa` | **Admin** (propietaria) | Configurar el repositorio, proteger ramas, **aprobar los PR del equipo**, combinar PRs, crear *releases*. Es la única que puede combinar sin aprobación (*bypass*), y solo en sus propios PR. |
| Brisa Luna | `@LunaBrisa` | **Write** (colaboradora) | Crear ramas, hacer *push* a sus ramas y abrir PRs hacia `develop`. Sus PR requieren la aprobación de Diana. |
| Félix Martínez | `@GaelSaldivar` | **Write** (colaborador) | Crear ramas, hacer *push* a sus ramas y abrir PRs hacia `develop`. Sus PR requieren la aprobación de Diana. |
| Profesor | — | **Lectura** (repositorio público) | Consultar código, historial y PRs. |

**Reglas de protección** (*Settings → Branches → Branch protection rules*) aplicadas a `main` y `develop`:

- ✅ *Require a pull request before merging*
- ✅ *Require approvals* (1): Diana, como líder, aprueba los PR de Brisa y Félix.
- ✅ *Dismiss stale pull request approvals when new commits are pushed*
- ✅ *Require conversation resolution before merging*
- ⬜ *Do not allow bypassing the above settings*: **desactivada a propósito**. GitHub no permite aprobar un PR propio, así que la líder (administradora) combina sus PR con *bypass*. Brisa y Félix no tienen ese permiso.
- ❌ *Allow force pushes* / *Allow deletions*

Con esto, **nadie sube cambios directo a `main` ni a `develop`**: todo entra por Pull Request.

### 13.3 Archivos de exclusión (`.gitignore`)

El [`.gitignore`](.gitignore) de la raíz, mantenido por Brisa, está organizado en 7 bloques. Se complementa con los propios de [`backend/.gitignore`](backend/.gitignore) y [`frontend/.gitignore`](frontend/.gitignore):

| Bloque | Se excluye | Motivo |
|---|---|---|
| 1. Contraseñas y llaves | `.env`, `.env.*` (excepto `.env.example`), `*.key`, `*.pem`, `*.p12`, `*.pfx`, `*.cer`, `auth.json`, `credentials.json`, `secrets.json` | Credenciales de BD, `APP_KEY`, tokens y certificados de facturación (CSD). **Nunca se suben.** |
| 2. Base de datos | `*.sql`, `*.dump`, `*.sqlite`, `*.db`, `dumps/` | Los respaldos pueden contener datos personales de clientes. La estructura se versiona con **migraciones**, no con respaldos. |
| 3. Dependencias | `vendor/`, `node_modules/` | Se reinstalan con `composer install` / `npm install`. |
| 4. Backend | `bootstrap/cache/*`, `storage/*.key`, `public/storage`, `public/build`, `.phpunit.result.cache` | Caché, llaves y archivos que genera Laravel. |
| 5. Frontend | `dist/`, `.angular/`, `coverage/`, `out-tsc/` | Archivos generados por la compilación y las pruebas de Angular. |
| 6. Logs y temporales | `*.log`, `*.tmp`, `*.cache` | Se generan al ejecutar el proyecto. |
| 7. Sistema y editores | `.DS_Store`, `Thumbs.db`, `desktop.ini`, `.vscode/`, `.idea/`, `*.swp` | Archivos personales del sistema operativo y del editor. |

El archivo [`backend/.env.example`](backend/.env.example) **sí** se versiona: es la plantilla sin contraseñas que cada integrante copia como `.env`.

### 13.4 Llaves y credenciales de seguridad

| Credencial | Manejo |
|---|---|
| **Acceso a GitHub** | HTTPS con *Git Credential Manager* (incluido en Git para Windows), que guarda el token de forma cifrada. Alternativa: llave **SSH ed25519** (`ssh-keygen -t ed25519 -C "correo"`) registrada en *GitHub → Settings → SSH keys*. Nunca se comparten contraseñas. |
| **`APP_KEY` de Laravel** | Cada integrante la genera localmente con `php artisan key:generate`; vive solo en su `.env`. |
| **Credenciales de MySQL** | Locales a cada computadora, dentro de `.env`. |
| **Tokens de API** | Emitidos por **Laravel Sanctum** al iniciar sesión, guardados con hash en `personal_access_tokens`. |
| **Contraseñas de usuarios** | Cifradas con **Bcrypt** (`Hash::make`), cumpliendo RNF-01. |

Si una credencial se sube por error, se **cambia de inmediato** (borrarla en un nuevo commit no basta, porque sigue en el historial).

---

## 📐 14. Diagramas del sistema

### 14.1 Diagrama de arquitectura

```mermaid
flowchart LR
    subgraph Clientes["👥 Clientes"]
        direction TB
        PC["🖥️ Navegador de escritorio<br/>(Admin, Jefe, Técnico, Cajera)"]
        Movil["📱 Navegador móvil<br/>(Cliente final)"]
    end

    subgraph Front["Capa de presentación — Angular 17 (SPA)"]
        direction TB
        Guards["Guards por rol<br/>(CanActivate)"]
        Modulos["Módulos: Admin · Taller · Técnico<br/>POS · Portal público"]
        Servicios["Servicios HTTP + Interceptor<br/>(token Bearer)"]
        Guards --> Modulos --> Servicios
    end

    subgraph Back["Capa de negocio — Laravel 10 (API REST)"]
        direction TB
        Rutas["routes/api.php"]
        MW["Middleware<br/>auth:sanctum + actor + permission"]
        Ctrl["Controllers + validación"]
        Svc["Services<br/>(reglas de negocio, DB::transaction)"]
        Repo["Repositories<br/>(InventoryRepository, OrderRepository)"]
        Obs["Observers<br/>(ServiceOrderObserver, StockObserver)"]
        Mail["MailService<br/>(registra cada envío)"]
        Rutas --> MW --> Ctrl --> Svc --> Repo
        Svc -. "guardar modelo" .-> Obs
        Svc --> Mail
    end

    subgraph Datos["Capa de datos"]
        DB[("MySQL 8<br/>InnoDB · ACID<br/>vistas, triggers, procedimiento")]
    end

    PC --> Front
    Movil --> Front
    Servicios -- "HTTPS · JSON" --> Rutas
    Repo -- "Eloquent ORM" --> DB
    Obs -- "bitácora · avisos" --> DB
    Mail -- "SMTP" --> Correo["📧 Correo del cliente"]
```

### 14.2 Diagrama de casos de uso (UML)

Diagrama elaborado por **Félix Martínez** a partir del prototipo ([SVG](docs/diseno/08-casos-de-uso/casos-de-uso.svg) · [PNG](docs/diseno/08-casos-de-uso/casos-de-uso.png)).

![Diagrama de casos de uso](docs/diseno/08-casos-de-uso/casos-de-uso.svg)

**Actores y casos de uso**

| Actor | Casos de uso | Requisitos |
|---|---|---|
| **Cliente** (portal) | Entrar con correo y crear su contraseña · Recuperar contraseña por correo · Consultar su folio · Ver estado y etapas del equipo · Autorizar o rechazar cotización · Aprobar costo adicional · Solicitar garantía · Chatear con el Jefe de Técnicos | RF-06, RF-07, RF-11, RF-12 |
| **Cajera** | Abrir caja y hacer corte · Cobrar venta · Aplicar descuento (hasta el límite) · Registrar orden de servicio · Entregar equipo y cobrar saldo · Registrar cliente · Generar contraseña temporal del cliente · Recibir mercancía del pedido | RF-03, RF-08, RF-13, RF-14 |
| **Técnico** | Ver equipos asignados · Registrar diagnóstico · Cambiar estado del equipo · Solicitar refacciones · Pausar y pedir dato al jefe · Reportar revisión de garantía · Consultar su historial | RF-05, RF-11 |
| **Jefe de Técnicos** | Asignar equipos a técnicos · Cotizar reparación · Decidir si aplica la garantía · Hacer pedido de refacciones · Consultar inventario · Supervisar a los técnicos · Liberar equipos terminados · Responder el chat de clientes · Marcar «no disponible hoy» | RF-04, RF-10, RF-11, RF-12, RF-15 |
| **Administrador** | Ver reportes y estadísticas · Revisar cortes de caja · Gestionar catálogo y precios · Gestionar proveedores · Gestionar facturación · Gestionar usuarios y permisos · Asignar contraseña temporal · Definir descuento máximo (≤ 20 %) · Consultar bitácora · Configurar negocio y marca · Configurar correo de avisos | RF-01, RF-09, RF-14, RF-16, RF-17 |

**Relaciones:** «include»: *Entregar equipo y cobrar saldo* siempre incluye *Cobrar venta*. «extend»: *Aplicar descuento* extiende a *Cobrar venta* solo cuando hay descuento, limitado por el administrador.
### 14.3 Diagrama Entidad-Relación (DER)

Modelo de datos diseñado por **Brisa Luna** (Backend & DBA): **51 tablas** en 7 módulos. Aquí se muestra el mapa general con las tablas principales. Los **7 diagramas por módulo con todas sus columnas** están en la [documentación del backend](backend/README.md#1-diagrama-entidad-relación).

**Cómo leer las líneas:**

| Símbolo | Significado |
|---|---|
| `\|\|--o{` | Uno a muchos **obligatorio**: el registro hijo siempre pertenece a uno del padre (ej. todo equipo tiene un cliente dueño). |
| `\|o--o{` | Uno a muchos **opcional**: el hijo puede o no estar ligado al padre (ej. una venta puede no tener cliente). |

El texto sobre cada línea es la columna (llave foránea) que hace la conexión. **PK** = llave primaria, **FK** = llave foránea, **UK** = valor único.

#### Mapa general

Vista simplificada con las tablas principales y cómo se conectan.

```mermaid
erDiagram
    cash_registers |o--o{ users : "cash_register_id"
    roles ||--o{ users : "role_id"
    customers ||--o{ devices : "customer_id"
    customers ||--o{ conversations : "customer_id"
    conversations ||--o{ messages : "conversation_id"
    users |o--o{ service_orders : "technician_id y otros"
    cash_registers |o--o{ service_orders : "cash_register_id"
    customers ||--o{ service_orders : "customer_id"
    devices ||--o{ service_orders : "device_id"
    order_statuses ||--o{ service_orders : "status_id"
    customers |o--o{ quotes : "customer_id"
    service_orders |o--o{ quotes : "service_order_id"
    order_statuses |o--o{ order_logs : "previous_status_id, new_status_id"
    warranties |o--o{ order_logs : "warranty_id"
    service_orders ||--o{ order_logs : "service_order_id"
    quotes |o--o{ order_logs : "quote_id"
    customers ||--o{ warranties : "customer_id"
    service_orders ||--o{ warranties : "service_order_id"
    service_orders ||--o{ order_parts : "service_order_id"
    products ||--o{ order_parts : "product_id"
    categories ||--o{ products : "category_id"
    suppliers |o--o{ products : "supplier_id"
    suppliers ||--o{ purchases : "supplier_id"
    purchases |o--o{ inventory_movements : "purchase_id"
    service_orders |o--o{ inventory_movements : "service_order_id"
    products ||--o{ inventory_movements : "product_id"
    sales |o--o{ inventory_movements : "sale_id"
    cash_registers ||--o{ cash_shifts : "cash_register_id"
    users |o--o{ cash_shifts : "user_id y otros"
    users |o--o{ sales : "cashier_id y otros"
    cash_registers |o--o{ sales : "cash_register_id"
    customers |o--o{ sales : "customer_id"
    invoices |o--o{ sales : "invoice_id"
    cash_shifts |o--o{ sales : "cash_shift_id"
    service_orders |o--o{ sale_items : "service_order_id"
    products |o--o{ sale_items : "product_id"
    sales ||--o{ sale_items : "sale_id"
    cash_shifts |o--o{ payments : "cash_shift_id"
    sales ||--o{ payments : "sale_id"
    customers |o--o{ invoices : "customer_id"
    invoices |o--o{ invoices : "replaced_by"
```

### 14.4 Diagrama de estados de una orden de servicio

Los estados viven en la tabla catálogo `order_statuses`. Cada cambio queda en `order_logs` y actualiza su fecha en `service_orders` (`assigned_at`, `quoting_started_at`, `approved_at`, `ready_at`, `delivered_at`, `abandoned_at`, `disposed_at`). La **pausa** no es un estado: el técnico la marca con `is_paused` sin perder el estado actual.

```mermaid
stateDiagram-v2
    [*] --> Recibido : Cajera registra la orden (folio + contraseña temporal)
    Recibido --> Asignado : Jefe asigna técnico
    Asignado --> EnDiagnostico : Técnico inicia revisión
    EnDiagnostico --> EnCotizacion : Técnico propone reparación
    EnCotizacion --> EsperandoAprobacion : Jefe cotiza y se avisa al cliente
    EsperandoAprobacion --> EnReparacion : Cliente aprueba
    EsperandoAprobacion --> SinReparacion : Cliente rechaza
    EnDiagnostico --> SinReparacion : Equipo sin arreglo
    EnReparacion --> EsperandoAprobacion : Daño adicional (presupuesto adicional)
    EnReparacion --> ListoParaRecoger : Jefe libera el equipo terminado
    SinReparacion --> ListoParaRecoger : Se devuelve al cliente
    ListoParaRecoger --> Entregado : Cajera cobra y entrega
    ListoParaRecoger --> EnAbandono : 90 días sin recoger
    EnAbandono --> Entregado : Cliente paga almacenaje y recoge
    EnAbandono --> Desechado : Desecho electrónico
    Entregado --> [*]
    Desechado --> [*]

    EnDiagnostico : En diagnóstico
    EnCotizacion : En cotización
    EsperandoAprobacion : Esperando aprobación
    EnReparacion : En reparación
    SinReparacion : Sin reparación
    ListoParaRecoger : Listo para recoger
    EnAbandono : En abandono
```

Una orden **entregada** puede abrir una **garantía** (tabla `warranties`), que sigue su propio flujo: solicitada → recibida → en revisión → por dictaminar → aprobada / rechazada → en reparación → terminada → entregada.

---

## 🗄️ 15. Diccionario de datos

**Motor:** MySQL 8.0 · **Engine:** InnoDB · **Charset:** `utf8mb4` · **Base de datos:** `shuri_db` · **51 tablas**

El diccionario **columna por columna** (tipo de dato, obligatoriedad, valor por defecto, llaves y descripción de cada campo) está en la [documentación del backend](backend/README.md#2-diccionario-de-datos). A continuación, el catálogo de las 51 tablas y las reglas de integridad del modelo.

### 15.1 Catálogo de tablas

| Tabla | Módulo | Propósito |
|---|---|---|
| [`roles`](backend/README.md#roles) | Seguridad y personal | Catálogo de los 4 roles internos del sistema. |
| [`permissions`](backend/README.md#permissions) | Seguridad y personal | Acciones que se pueden permitir o negar (ej. "Aplicar descuentos"). |
| [`permission_role`](backend/README.md#permission_role) | Seguridad y personal | Qué permisos tiene cada rol (relación muchos a muchos). |
| [`users`](backend/README.md#users) | Seguridad y personal | Personal interno que inicia sesión en el sistema. |
| [`password_reset_tokens`](backend/README.md#password_reset_tokens) | Seguridad y personal | Tokens de Laravel para que el personal restablezca su contraseña. |
| [`personal_access_tokens`](backend/README.md#personal_access_tokens) | Seguridad y personal | Tokens de sesión de Laravel Sanctum (personal y clientes). |
| [`two_factor_challenges`](backend/README.md#two_factor_challenges) | Seguridad y personal | Códigos de verificación (MFA) que se mandan por correo al iniciar sesión. |
| [`role_substitutions`](backend/README.md#role_substitutions) | Seguridad y personal | Suplencias: un empleado cubre por un tiempo el rol de otro. |
| [`customers`](backend/README.md#customers) | Clientes y portal | Clientes finales. El **correo** es su usuario del portal. |
| [`customer_password_reset_tokens`](backend/README.md#customer_password_reset_tokens) | Clientes y portal | Solicitudes de "Recuperar contraseña" del portal del cliente. |
| [`customer_tax_profiles`](backend/README.md#customer_tax_profiles) | Clientes y portal | Datos para facturar a un cliente (RFC, razón social, etc.). |
| [`devices`](backend/README.md#devices) | Clientes y portal | Dispositivos de los clientes (celulares, laptops, etc.). |
| [`conversations`](backend/README.md#conversations) | Clientes y portal | Chat del portal entre el cliente y el Jefe de Técnicos (pantallas P5 y J11). |
| [`messages`](backend/README.md#messages) | Clientes y portal | Cada mensaje escrito en una conversación. Solo inserción: los mensajes no se editan ni se borran. |
| [`quick_replies`](backend/README.md#quick_replies) | Clientes y portal | Respuestas rápidas del jefe de técnicos en el chat. |
| [`order_statuses`](backend/README.md#order_statuses) | Taller (órdenes de servicio) | Catálogo de estados por los que pasa una orden de servicio. |
| [`service_orders`](backend/README.md#service_orders) | Taller (órdenes de servicio) | Cada equipo recibido para reparación (orden con folio único). |
| [`order_time_logs`](backend/README.md#order_time_logs) | Taller (órdenes de servicio) | Cronómetro de trabajo del técnico por orden, incluidas las pausas. |
| [`order_files`](backend/README.md#order_files) | Taller (órdenes de servicio) | Fotos y archivos de una orden (recepción, evidencia, entrega, garantía). |
| [`order_logs`](backend/README.md#order_logs) | Taller (órdenes de servicio) | Historial inmutable de todo lo que pasa en una orden. Alimenta la línea de tiempo del portal. |
| [`warranties`](backend/README.md#warranties) | Taller (órdenes de servicio) | Solicitudes de garantía sobre una reparación ya entregada. |
| [`quotes`](backend/README.md#quotes) | Cotización y presupuestos | Cotizaciones: las que propone el técnico, las que cotiza el jefe y las de mostrador. |
| [`quote_items`](backend/README.md#quote_items) | Cotización y presupuestos | Renglones de un presupuesto (refacciones y mano de obra). |
| [`services`](backend/README.md#services) | Cotización y presupuestos | Tabulador de mano de obra y servicios con su precio. |
| [`labor_levels`](backend/README.md#labor_levels) | Cotización y presupuestos | Niveles de mano de obra (Bajo, Medio, Alto…) que elige el técnico al diagnosticar. |
| [`categories`](backend/README.md#categories) | Inventario, refacciones y compras | Agrupación de productos (Pantallas, Baterías, Audífonos…). |
| [`products`](backend/README.md#products) | Inventario, refacciones y compras | Catálogo maestro de refacciones, accesorios y consumibles con su existencia. |
| [`price_histories`](backend/README.md#price_histories) | Inventario, refacciones y compras | Registro de cada cambio de costo o precio de un producto. |
| [`inventory_movements`](backend/README.md#inventory_movements) | Inventario, refacciones y compras | Kardex: cada entrada o salida de stock con existencia antes y después. |
| [`order_parts`](backend/README.md#order_parts) | Inventario, refacciones y compras | Refacciones usadas en una orden de servicio (descuentan stock). |
| [`part_requests`](backend/README.md#part_requests) | Inventario, refacciones y compras | Piezas que el técnico le pide al Jefe de Técnicos. |
| [`part_returns`](backend/README.md#part_returns) | Inventario, refacciones y compras | Piezas que el técnico regresa al almacén. |
| [`suppliers`](backend/README.md#suppliers) | Inventario, refacciones y compras | Empresas a las que se les compra mercancía. |
| [`purchase_orders`](backend/README.md#purchase_orders) | Inventario, refacciones y compras | Pedidos de mercancía hechos a un proveedor. |
| [`purchase_order_items`](backend/README.md#purchase_order_items) | Inventario, refacciones y compras | Renglones de un pedido a proveedor. |
| [`purchases`](backend/README.md#purchases) | Inventario, refacciones y compras | Entradas de mercancía con factura del proveedor (cuentas por pagar). |
| [`purchase_items`](backend/README.md#purchase_items) | Inventario, refacciones y compras | Productos y cantidades de cada compra. |
| [`supplier_payments`](backend/README.md#supplier_payments) | Inventario, refacciones y compras | Pagos realizados a proveedores por una compra. |
| [`cash_registers`](backend/README.md#cash_registers) | Caja y punto de venta | Cajas registradoras físicas de la sucursal. |
| [`cash_shifts`](backend/README.md#cash_shifts) | Caja y punto de venta | Apertura y corte de cada turno de caja. |
| [`cash_movements`](backend/README.md#cash_movements) | Caja y punto de venta | Retiros o ingresos de efectivo durante un turno. |
| [`sales`](backend/README.md#sales) | Caja y punto de venta | Cada cobro en mostrador (ticket): productos, reparaciones, anticipos, almacenaje. |
| [`sale_items`](backend/README.md#sale_items) | Caja y punto de venta | Renglones de una venta. |
| [`payments`](backend/README.md#payments) | Caja y punto de venta | Formas de pago de una venta (puede haber varias = pago mixto). |
| [`sale_returns`](backend/README.md#sale_returns) | Caja y punto de venta | Devoluciones de mercancía vendida. |
| [`sale_return_items`](backend/README.md#sale_return_items) | Caja y punto de venta | Qué renglones y cantidades se devolvieron. |
| [`credit_notes`](backend/README.md#credit_notes) | Caja y punto de venta | Saldo a favor del cliente generado por una devolución. |
| [`invoices`](backend/README.md#invoices) | Caja y punto de venta | Facturas electrónicas (CFDI) individuales o globales. |
| [`settings`](backend/README.md#settings) | Sistema, notificaciones y auditoría | Parámetros del sistema editables por el administrador (clave = valor). |
| [`sequences`](backend/README.md#sequences) | Sistema, notificaciones y auditoría | Contadores para generar folios consecutivos por año. |
| [`sent_emails`](backend/README.md#sent_emails) | Sistema, notificaciones y auditoría | Registro de cada correo enviado a clientes o personal. Nunca guarda contraseñas. |
| [`message_templates`](backend/README.md#message_templates) | Sistema, notificaciones y auditoría | Mensajes automáticos del portal y del correo, editables por el administrador. |
| [`notifications`](backend/README.md#notifications) | Sistema, notificaciones y auditoría | Notificaciones internas (campanita) de Laravel. |
| [`jobs`](backend/README.md#jobs) | Sistema, notificaciones y auditoría | Cola de trabajos de Laravel (envío de correos en segundo plano). |
| [`failed_jobs`](backend/README.md#failed_jobs) | Sistema, notificaciones y auditoría | Trabajos de la cola que fallaron. |
| [`audit_logs`](backend/README.md#audit_logs) | Sistema, notificaciones y auditoría | Registro inmutable de las acciones del personal (no se puede editar ni borrar). |

### 15.2 Reglas de integridad

| Regla | Implementación |
|---|---|
| El stock nunca queda negativo (RF-02). | Validación en el servicio + `lockForUpdate()` sobre `products` antes de descontar. |
| Cobro y descuento de stock son atómicos (RNF-04). | `DB::transaction()` sobre `sales`, `sale_items`, `payments` y `inventory_movements`; si algo falla se hace *rollback*. |
| No se borran registros con historial. | Usuarios, clientes y productos se desactivan (`activo = 0`); las llaves foráneas usan `RESTRICT`. |
| Totales siempre correctos. | `service_orders.total`, `quotes.total` y `order_time_logs.minutes` son columnas calculadas por MySQL. |
| Un técnico no trabaja dos órdenes a la vez. | `order_time_logs.active_technician_id` es UNIQUE. |
| Una caja solo tiene un turno abierto. | `cash_shifts.open_cash_register_id` es UNIQUE. |
| Folios consecutivos sin huecos. | Tabla `sequences` (contador por tipo de folio y año). |
| Bitácora, mensajes y auditoría inmutables. | `order_logs`, `messages` y `audit_logs` son de solo inserción. |
| Acceso seguro al portal (RF-06, RNF-01). | `customers.email` UNIQUE + contraseña Bcrypt + `failed_attempts` / `locked_until`. |
| Datos sensibles protegidos. | `service_orders.device_pin` y `users.authorization_code` se guardan cifrados. |

---

## 🚀 16. Instalación y ejecución local

Instrucciones detalladas en [`backend/README.md`](backend/README.md#4-instalación) y [`frontend/README.md`](frontend/README.md#5-instalación). Resumen:

**Requisitos:** PHP 8.1+, Composer 2, Node.js 18+, Angular CLI 17, MySQL 8.

```bash
# 1. Clonar
git clone https://github.com/dianaaochoa/SHURI-Sistema-Gestion.git
cd SHURI-Sistema-Gestion
```

**Backend (Laravel)**

```bash
cd backend
composer install
cp .env.example .env          # en PowerShell: copy .env.example .env
php artisan key:generate
# Crear las bases shuri_db y shuri_test, y editar en .env DB_USERNAME y DB_PASSWORD
php artisan migrate --seed
php artisan serve             # http://localhost:8000/api/v1
php artisan test              # pruebas automatizadas (usan la base shuri_test)
```

Usuarios de prueba, correo, proceso diario y despliegue: [`backend/README.md`, sección 4](backend/README.md#4-instalación).

**Frontend (Angular)**

```bash
cd frontend
npm install
ng serve                      # http://localhost:4200
```

---

## 📂 17. Estructura del repositorio

```
SHURI-Sistema-Gestion/
├── .github/
│   ├── CODEOWNERS                   # Revisor obligatorio de los PR
│   └── pull_request_template.md     # Plantilla de Pull Request
├── backend/                         # API REST — Laravel 10
│   ├── app/
│   │   ├── Console/Commands/        # shuri:process-storage, shuri:create-superuser, shuri:reset-superuser
│   │   ├── Mail/Transport/          # BrevoApiTransport: correo por la API HTTP de Brevo (producción)
│   │   ├── Http/Controllers/Api/    # Un controlador por módulo (Auth, Workshop, Pos, Portal…)
│   │   ├── Http/Middleware/         # actor, permission, password.changed, SecurityHeaders
│   │   ├── Http/Resources/          # Formato JSON de cada respuesta
│   │   ├── Models/
│   │   ├── Observers/               # ServiceOrderObserver, StockObserver
│   │   ├── Repositories/            # Contratos y repositorios Eloquent (órdenes, inventario)
│   │   ├── Services/                # Reglas de negocio por módulo
│   │   └── Support/                 # OrderStatusFlow, OrderBalance, SatCatalog
│   ├── database/migrations/         # Tablas, vistas, triggers y procedimiento almacenado
│   ├── database/seeders/            # Catálogos, Super usuario y catálogo de productos (producción)
│   │   └── Pruebas/                 # Usuarios y productos de prueba (solo se corren a mano)
│   ├── routes/api.php
│   ├── tests/Feature/               # Pruebas de integración API ↔ base de datos por módulo
│   ├── tests/Unit/                  # Pruebas unitarias (flujo de estados de la orden)
│   ├── .env.example
│   └── README.md                    # DER, diccionario de datos e instalación
├── frontend/                        # SPA — Angular 17
│   ├── src/app/
│   │   ├── acceso/                  # Login, MFA, crear contraseña, pregunta de seguridad
│   │   ├── api/                     # Interceptor del token y manejo de errores de la API
│   │   ├── administrador/ cajera/ jefe/ tecnico/   # Pantallas de cada rol
│   │   ├── portal/                  # Portal del cliente
│   │   ├── sistema/                 # Menú por rol, notificaciones, perfil, bloqueo de pantalla
│   │   └── compartido/              # Componentes reutilizables (fotos, formatos, QR…)
│   ├── src/environments/            # URL de la API en desarrollo y en producción
│   ├── vercel.json                  # Build, rutas y encabezados de seguridad en Vercel
│   └── README.md                    # Prototipo, pantallas y sistema de diseño
├── docs/
│   ├── api/endpoints.md             # Guía de la API para el frontend
│   ├── manual-de-usuario.md         # Manual de usuario por rol
│   ├── release/proceso-de-release.md  # Proceso de liberación: versionado, checklist, despliegue y rollback
│   ├── pruebas/                     # Plan, casos, seguridad, defectos, pruebas del frontend y guía manual
│   ├── sprints/                     # Registro de sprints y análisis de riesgos
│   └── diseno/                      # Prototipo exportado de Figma
│       ├── 01-acceso/ … 06-portal-cliente/   # Pantallas por rol
│       ├── 07-componentes/          # Sistema de diseño
│       ├── 08-casos-de-uso/         # Diagrama de casos de uso
│       └── README.md                # Índice del diseño
├── render.yaml                      # Configuración del servicio de la API en Render
├── CHANGELOG.md                     # Cambios por versión (semver)
├── .gitignore
└── README.md
```

---

# 📙 UNIDADES 3 y 4 — Implementación, Pruebas, Liberación y Despliegue

## 🧪 18. Pruebas y calidad

La estrategia completa está en [`docs/pruebas/`](docs/pruebas/README.md):

| Documento | Contenido |
|---|---|
| [Plan de pruebas](docs/pruebas/plan-de-pruebas.md) | Objetivos, alcance, tipos de prueba, herramientas, ambientes, criterios de entrada, salida y aceptación, responsables, calendario y riesgos |
| [Casos de prueba](docs/pruebas/casos-de-prueba.md) | 115 casos con ID, precondiciones, pasos, resultado esperado y obtenido, estado y prueba automática que los respalda; trazabilidad de las 329 pruebas del backend y de las del frontend a los requisitos, y pruebas manuales por rol y en producción |
| [Pruebas de seguridad](docs/pruebas/pruebas-de-seguridad.md) | Controles organizados según OWASP: autenticación, MFA, sesiones, autorización, inyección SQL, XSS, CSRF, datos sensibles y auditoría |
| [Registro de defectos](docs/pruebas/registro-de-defectos.md) | 38 defectos con severidad, pasos para reproducir, causa, resolución y estado (36 resueltos) |
| [Pruebas del frontend](docs/pruebas/pruebas-frontend.md) | Unitarias de Angular con cobertura, E2E con Playwright y revisión de diseño adaptativo |
| [Guía de prueba manual](docs/pruebas/guia-de-prueba-manual.md) | Recorrido completo de una reparación (recepción → diagnóstico → presupuesto → reparación → entrega) en local y en producción |
| [Manual de usuario](docs/manual-de-usuario.md) | Cómo entrar, credenciales de prueba y flujos principales de cada rol y del portal |

### 18.1 Resumen de las pruebas automatizadas

| Tipo | Herramienta | Cantidad | Resultado |
|---|---|---:|---|
| Unitarias del backend | PHPUnit | 6 | ✅ |
| Integración API ↔ base de datos (MySQL real) | PHPUnit + `RefreshDatabase` | 323 | ✅ |
| Seguridad (incluidas en las anteriores) | PHPUnit + revisión OWASP | 81+ | ✅ |
| Formato del código PHP | Laravel Pint (`pint --test`) | — | ✅ sin problemas |
| Unitarias del frontend (acceso, interceptores, guards, permisos, POS, Excel, QR, órdenes, fotos, chat y bloqueo al guardar) | Jasmine + Karma | 121 | ✅ |
| Compilación de producción del frontend | Angular CLI | — | ✅ sin errores |
| End-to-end en navegador real (acceso, MFA, bloqueo, recuperación, rutas seguras, taller, portal, venta y sesiones) | Playwright | 18 | ✅ |
| **Total automatizadas** | | **468** | **✅ 0 fallas** (1 dic 2026) |

### 18.2 Cómo ejecutar las pruebas

```bash
# Backend (requiere la base shuri_test en MySQL)
cd backend
php artisan test                     # toda la suite (329)
php artisan test --filter=PosTest    # un solo archivo
vendor/bin/pint --test               # formato del código

# Frontend
cd frontend
npx ng build                         # compilación de producción
npm run test:cobertura               # Karma + reporte de cobertura en coverage/
npm run e2e                          # Playwright: base shuri_e2e, API :8010 y Angular :4300
npm run e2e:ver                      # lo mismo con el navegador visible y más lento (para presentar)
```

Las mismas pruebas corren automáticamente en cada Pull Request ([sección 19](#️-19-integración-continua-ci)).

### 18.3 Reportar un error

**Issues → New issue → 🐞 Bug**. La plantilla pide la severidad, los pasos para reproducirlo y el resultado esperado y obtenido. El PR que lo corrige debe incluir `Closes #número`.

---

## ⚙️ 19. Integración continua (CI)

El workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) corre en **GitHub Actions** en cada Pull Request hacia `develop` o `main` y en cada push a `develop`, `main`, `feature/*` y `fix/*`:

| Trabajo | Pasos |
|---|---|
| **Backend · Laravel** | Levanta MySQL 8 en un contenedor → instala PHP 8.3 y las dependencias de Composer → **revisa el formato con Laravel Pint** (`pint --test`) → prepara el `.env` de pruebas → `php artisan test` (329 pruebas). |
| **Frontend · Angular** | Instala Node 20 y las dependencias (`npm ci`) → `ng build --configuration production` → pruebas unitarias en Chrome headless con reporte de cobertura (se guarda como artefacto de la ejecución). |
| **End-to-end · Playwright** | Corre después de los dos anteriores: levanta MySQL con la base `shuri_e2e`, prepara la API de pruebas (puerto 8010) y Angular (puerto 4300) y recorre en Chromium las 18 pruebas de [`frontend/e2e/`](frontend/e2e/) (acceso, MFA, bloqueo, recuperación, rutas seguras, taller, portal, venta en el POS y "Mis sesiones"). El reporte con capturas y *traces* de cualquier falla se guarda como artefacto `reporte-e2e`. |

Un Pull Request **no se combina si el CI falla** (Definition of Done, [§7.4](#74-definition-of-done)). Cada ejecución queda en la pestaña [Actions](https://github.com/dianaaochoa/SHURI-Sistema-Gestion/actions) con su registro completo.

---

## 🌐 20. Despliegue en producción

> **Estado (1 dic 2026):** el sistema está publicado y funcionando en producción con las direcciones de esta sección ([`render.yaml`](render.yaml), [`backend/Dockerfile`](backend/Dockerfile), [`frontend/vercel.json`](frontend/vercel.json)).

### 20.1 Arquitectura de producción

| Parte | Servicio | Dirección | Cómo se publica |
|---|---|---|---|
| Frontend (Angular) | **Vercel** | [`https://shuri-six.vercel.app`](https://shuri-six.vercel.app) | `npx vercel --prod` desde `frontend/` ([`frontend/vercel.json`](frontend/vercel.json)). |
| API (Laravel) | **Render** (Docker) | [`https://shuri-api.onrender.com/api/v1`](https://shuri-api.onrender.com/api/v1/security-questions) | **Manual Deploy** en Render con el último commit ([`render.yaml`](render.yaml), [`backend/Dockerfile`](backend/Dockerfile)). |
| Base de datos | **Aiven** (MySQL 8, plan gratuito) | Conexión cifrada con SSL | Las migraciones corren al arrancar la API. |
| Correo (MFA, avisos) | **Brevo** (API HTTP) | `https://api.brevo.com/v3/smtp/email` | `MAIL_MAILER=brevo` ([`BrevoApiTransport`](backend/app/Mail/Transport/BrevoApiTransport.php)): el plan gratuito de Render bloquea los puertos SMTP, la API va por HTTPS. |

El repositorio pertenece a la cuenta de la líder, así que Vercel y Render no reciben el aviso automático de cada *push*: cada liberación se publica a mano siguiendo el [proceso de liberación](docs/release/proceso-de-release.md).

Los tres servicios dan **HTTPS** automático. La API está detrás del proxy de Render, que termina el HTTPS (`TRUSTED_PROXIES=*`), así que Laravel envía la cabecera HSTS.

```mermaid
flowchart LR
    U["👥 Usuarios"] -- HTTPS --> V["Vercel<br/>Angular (estático)"]
    V -- "HTTPS · JSON · token Bearer" --> R["Render<br/>Laravel + Apache (Docker)"]
    R -- "SSL" --> A[("Aiven<br/>MySQL 8")]
    R -- "HTTPS · API" --> B["Brevo<br/>correo"]
```

### 20.2 Variables de entorno de producción

Se capturan en el panel de cada servicio; **ninguna contraseña está en el repositorio**.

| Variable | Valor | Dónde se obtiene |
|---|---|---|
| `APP_ENV` / `APP_DEBUG` | `production` / `false` | Fijas en `render.yaml` |
| `APP_KEY` | `base64:…` | `php artisan key:generate --show` en local |
| `APP_URL` | `https://shuri-api.onrender.com` | Dirección del servicio en Render |
| `FRONTEND_URL` | `https://shuri-six.vercel.app` | Dirección de Vercel (CORS solo acepta este origen) |
| `PORTAL_URL` / `STAFF_LOGIN_URL` | `…/portal` · `…/iniciar-sesion` | Para los enlaces de los correos |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | — | Panel del servicio MySQL en Aiven |
| `DB_SSL_CA_CERT` | Texto completo del certificado (`-----BEGIN CERTIFICATE-----…`) | Aiven → *CA certificate* |
| `BREVO_API_KEY` | `xkeysib-…` | Brevo → *SMTP & API* → *API Keys* |
| `MAIL_FROM_ADDRESS` | Correo verificado como remitente | Brevo → *Senders, Domains & Dedicated IPs* |
| `LOG_CHANNEL` | `stderr` | Los registros aparecen en la pestaña **Logs** de Render |

La URL de la API del frontend está en [`frontend/src/environments/environment.prod.ts`](frontend/src/environments/environment.prod.ts); `ng build` la usa en lugar de la de desarrollo.

### 20.3 Pasos de despliegue

**1. Base de datos (Aiven)**
1. Crear un servicio **MySQL** en el plan *Free*.
2. Desde una computadora del equipo, con los datos de Aiven en un archivo `backend/.env.aiven` (ignorado por Git), con `MYSQL_ATTR_SSL_CA` apuntando al certificado descargado y con `SUPERUSER_EMAIL` / `SUPERUSER_PASSWORD`:
   ```bash
   cd backend
   php artisan migrate --env=aiven --force   # tablas, vistas, triggers y procedimientos
   php artisan db:seed --env=aiven --force   # catálogos, Super usuario y catálogo de productos
   ```
   El Super usuario entra con su correo y desde **Usuarios y permisos** da de alta al resto del personal con sus correos reales (los códigos MFA llegan ahí). Sin seeder, el comando `php artisan shuri:create-superuser <usuario> <correo> "<Nombre>"` lo crea con una contraseña temporal.

**2. API (Render)**
1. *New → Blueprint* y elegir este repositorio: Render lee [`render.yaml`](render.yaml).
2. Capturar las variables marcadas como secretas (tabla anterior).
3. Render construye la imagen con el [`Dockerfile`](backend/Dockerfile). Al arrancar, [`docker/start.sh`](backend/docker/start.sh) guarda la configuración en caché, corre las migraciones pendientes y levanta Apache.
4. Verificar: `https://shuri-api.onrender.com/api/v1/security-questions` responde JSON.

**3. Frontend (Vercel)**
1. Desde `frontend/`: `npx vercel login` y `npx vercel --prod` (o, con acceso al repositorio, *Add New → Project* con **Root Directory** = `frontend`). Vercel lee [`vercel.json`](frontend/vercel.json): compila con `ng build` y publica `dist/frontend/browser`. [`.vercelignore`](frontend/.vercelignore) evita subir `node_modules` y la caché de Angular.
2. Las rutas de Angular se reescriben a `index.html`, así recargar `/cajera/punto-de-venta` no da 404.
3. Copiar la dirección de Vercel en `FRONTEND_URL` de Render y volver a desplegar la API.

### 20.4 Limitaciones del plan gratuito

| Limitación | Efecto | Cómo se maneja |
|---|---|---|
| Render apaga el servicio tras ~15 min sin uso | La primera petición tarda cerca de un minuto | Abrir la API antes de usarla o presentar. |
| Sin tareas programadas en el plan gratuito | El proceso diario de resguardo corre solo mientras el servicio está despierto (`schedule:work`) | En un servidor de pago se usaría el cron de [`backend/README.md` §4.6](backend/README.md#46-despliegue-en-un-servidor). |
| Sin terminal en el servidor | Los comandos de administración se corren desde una computadora conectada a la base de Aiven | Paso 1 de §20.3. |

### 20.5 Evidencias de funcionamiento

Verificado el 1 de diciembre de 2026 contra producción:

| Comprobación | Cómo | Resultado |
|---|---|---|
| API en línea | `GET https://shuri-api.onrender.com/api/v1/security-questions` | ✅ HTTP 200 con las 6 preguntas de seguridad |
| HTTPS y encabezados de seguridad | Encabezados de la respuesta | ✅ `strict-transport-security`, `x-frame-options: DENY`, `x-content-type-options: nosniff` |
| CORS solo para el frontend | *Preflight* `OPTIONS` con `Origin: https://shuri-six.vercel.app` | ✅ `access-control-allow-origin: https://shuri-six.vercel.app` |
| Frontend y rutas internas | `GET /`, `/iniciar-sesion`, `/portal` en Vercel | ✅ HTTP 200 (sin 404 al recargar) |
| Frontend apunta a producción | Búsqueda en los archivos publicados | ✅ Usa `shuri-api.onrender.com`, no `localhost` |
| Base de datos | Migraciones en Aiven | ✅ Todas aplicadas: 10 triggers y 1 procedimiento, igual que en local |
| Rutas protegidas | Foto sin firma `GET /order-photos/1/content` | ✅ HTTP 403 |
| Correo | Inicio de sesión con MFA | ✅ El código llega por Brevo |
| Flujo completo | [Guía de prueba manual](docs/pruebas/guia-de-prueba-manual.md) | ✅ Recepción → diagnóstico → presupuesto → reparación → entrega |

Las capturas de pantalla de la aplicación en producción se guardan en [`docs/evidencias/`](docs/evidencias/).

## 📈 21. Monitoreo y logging

| Qué se registra | Dónde | Cómo se consulta |
|---|---|---|
| **Errores de la aplicación** (excepciones, errores 500) | Canal `stderr` de Laravel (`LOG_CHANNEL=stderr`) | Render → **shuri-api → Logs** (en vivo, con buscador). En local: `backend/storage/logs/laravel.log`. |
| **Acciones del personal** (alta de usuarios, permisos, cobros, cancelaciones, cambios de precio, configuración, fotos) | Tabla `audit_logs`: quién, qué, cuándo, IP, valor anterior y nuevo. Inmutable (trigger). | Pantalla **Bitácora** del administrador, con filtros por módulo y persona. |
| **Accesos** | `audit_logs` (inicios de sesión, MFA, bloqueos, recuperaciones), `users.failed_attempts`, `personal_access_tokens` (dispositivo, IP, último uso) | **Bitácora**, **Usuarios y permisos → Sesiones** y **Mi perfil → Mis sesiones**. |
| **Historia de cada orden** (estados, asignaciones, notas, fotos, correos) | Tabla `order_logs` (la llena el `ServiceOrderObserver`) | Detalle de la orden → **Bitácora de la orden**. |
| **Correos enviados y fallidos** | Tabla `sent_emails` con estado (`sent` / `failed`) y el motivo del error | Consulta a la base; así se detectó el bloqueo por IP de Brevo. |
| **Disponibilidad** | *Health check* de Render a `/api/v1/security-questions` | Render reinicia el servicio si no responde; el estado aparece en **Events**. |
| **Métricas** | CPU, memoria y peticiones de Render; uso de disco y conexiones de Aiven | Render → **Metrics**; Aiven → **Metrics**. |

Las contraseñas, tokens, códigos MFA y contraseñas temporales **nunca** se escriben en los logs ni en `sent_emails`.

## 🚀 22. Liberación y versiones

El proceso completo está en [`docs/release/proceso-de-release.md`](docs/release/proceso-de-release.md):

| Tema | Resumen |
|---|---|
| **Versionado** | SemVer `MAYOR.MENOR.PARCHE` con etiquetas de Git (`v0.2.0`, `v0.3.0`… y `v1.0.0` en la entrega final) |
| **Changelog** | [`CHANGELOG.md`](CHANGELOG.md), en formato *Keep a Changelog* |
| **Flujo** | `feature/*` → PR a `develop` → PR `release: vX.Y.Z` a `main` → tag y *Release* en GitHub. Correcciones urgentes por `hotfix/*` |
| **Checklist de liberación** | CI en verde (Pint, PHPUnit, build, Karma y E2E), migraciones desde cero, guía de prueba manual, sin defectos críticos, sin secretos, respaldo de la BD |
| **Ambientes** | `develop` = staging · `main` = producción |
| **Despliegue** | Primero la API (Render, migraciones automáticas en Aiven) y después el frontend (`npx vercel --prod`), con prueba de humo en producción |
| **Rollback** | Botón **Rollback** de Render y de Vercel, `migrate:rollback` (las migraciones tienen `down()`) y restaurar el respaldo con `mysqldump` |

| Versión | Fecha | Contenido |
|---|---|---|
| `v0.1.0-sprint2` | 20 oct 2026 | Documentación de las Unidades 1 y 2, prototipo y modelo de datos |
| `v0.2.0` | 9 nov 2026 | Maquetado de Cajera y Jefe de técnicos |
| `v0.3.0` | 29 nov 2026 | Backend completo, módulos de Técnico, Administrador y Portal, e integración frontend-backend |
| `v0.4.0` | 29 nov 2026 | Integración continua, configuración de despliegue, pruebas de seguridad y documentación de pruebas unificada |
| `v0.5.0` | 1 dic 2026 | Pruebas del frontend, manual de usuario, fotos de las órdenes en el servidor y ajustes de producción |
| `v1.0.0` | 1 dic 2026 | Despliegue en producción, E2E con base propia en el CI, Pint en el CI y correcciones de producción |

## 📖 23. Documentación de usuario

| Documento | Para quién |
|---|---|
| [Manual de usuario](docs/manual-de-usuario.md) | Personal del taller y clientes: cómo entrar, cuentas de prueba y los flujos de cada rol. |
| [Manual de usuario con capturas](frontend/README.md#6--manual-de-usuario) | Personal del taller y clientes: recorrido de cada pantalla por rol con capturas reales del sistema. |
| [Guía de prueba manual](docs/pruebas/guia-de-prueba-manual.md) | Quien prueba o evalúa el sistema: el caso completo de una reparación paso a paso. |
| [Guía de la API](docs/api/endpoints.md) | Desarrolladores: cada endpoint con permisos, parámetros y respuestas. |

---

## 📊 24. Seguimiento del proyecto

- **Tareas:** cada tarea es una [Issue](https://github.com/dianaaochoa/SHURI-Sistema-Gestion/issues) asignada por la líder, con su criterio de terminado y el criterio de la rúbrica que cubre.
- **Sprints:** cada sprint es un [Milestone](https://github.com/dianaaochoa/SHURI-Sistema-Gestion/milestones) con fecha de cierre y porcentaje de avance.
- **Cierre de tareas:** el PR que resuelve una tarea incluye `Closes #número`; la líder lo aprueba y cierra la tarea como completada.
- **Registro por sprint:** [`docs/sprints/`](docs/sprints/README.md), con planeado contra entregado y riesgos actualizados.

---

<div align="center">

**SHURI — Reparaciones y Ventas** · Universidad Tecnológica de Torreón · 2026

</div>
