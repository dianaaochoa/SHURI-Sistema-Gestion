# Changelog

Cambios importantes de SHURI por versión. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el número de versión sigue [Versionado Semántico](https://semver.org/lang/es/) (`MAYOR.MENOR.PARCHE`).

El proceso para publicar una versión está en [`docs/release/README.md`](docs/release/README.md).

## [Sin liberar]

_Nada todavía._

## [1.0.0] · 2026-12-01 · Primera versión en producción

Sistema completo, desplegado y probado con el flujo real de una reparación.

### Agregado
- **Despliegue en producción**: frontend en Vercel, API en Render (Docker) y base de datos MySQL en Aiven con SSL. Todo con HTTPS ([README §20](README.md#-20-despliegue-en-producción)).
- **Correo por la API HTTP de Brevo**: el plan gratuito de Render bloquea los puertos SMTP ([`BrevoApiTransport`](backend/app/Mail/Transport/BrevoApiTransport.php)).
- **Seeders de producción**: catálogos base, Super usuario (correo y contraseña desde `.env`) y catálogo real de 156 productos, 28 categorías y 31 servicios. Los seeders de prueba quedaron aparte en `database/seeders/Pruebas`.
- **Cajas**: alta, desactivación y estado real (quién la tiene abierta) en *Configuración → Cajas y pagos*. Una caja con turno abierto no se puede desactivar.
- **Turno asignado**: al abrir caja se preseleccionan el turno y la caja de la cajera; se agregó el turno **Completo**.
- **Fotos en el servidor**: las fotos de recepción (caja) y las evidencias del técnico por etapa se guardan en la base y las ve todo el personal. Se abren con un enlace firmado que vence.
- **Fotos del avance por el chat**: el jefe de técnicos le manda fotos al cliente; el cliente no puede mandar fotos.
- Ícono de SHURI en la pestaña del navegador.
- Guía de prueba manual con el flujo completo de una reparación ([`docs/pruebas/guia-de-prueba-manual.md`](docs/pruebas/guia-de-prueba-manual.md)) y manual de usuario ([`docs/manual-de-usuario.md`](docs/manual-de-usuario.md)).
- **Bloqueo "Guardando…"**: mientras se guarda algo en el servidor, la pantalla no acepta otro clic ni Enter; evita registrar dos veces.
- **Garantías pedidas en el portal**: la caja recibe el equipo desde el detalle de la orden ("Recibir equipo en garantía") y pasa a revisión con el técnico.
- **Pruebas**: 56 unitarias del frontend (Karma) y 16 end-to-end en navegador real (Playwright, `npm run e2e`), con base propia `shuri_e2e`.
- **CI**: revisión de formato con Laravel Pint y trabajo de pruebas end-to-end en GitHub Actions.

### Corregido
- Las fotos se quedaban en el navegador de quien las tomaba y nadie más las veía (BUG-15).
- El chat del portal mostraba un jefe de técnicos de prueba ("Jorge López") en lugar del dado de alta (BUG-16).
- "Agregar caja" no guardaba la caja en la base (BUG-17).
- El turno de la cajera se preseleccionaba solo por la hora y el turno "Completo" se mostraba como "Matutino" (BUG-18).
- Al cotizar, el jefe veía recuadros vacíos en lugar de las fotos del técnico (BUG-19).
- Las órdenes no se actualizaban hasta recargar la página; ahora se actualizan cada minuto y al volver a la pestaña.
- La entrada de mercancía mostraba proveedores de prueba y fallaba con "no está dado de alta" (BUG-25).
- Una garantía pedida en el portal quedaba atorada: la caja no podía recibir el equipo y el técnico no podía enviar su reporte (BUG-26).
- Pulsar varias veces "Registrar" creaba registros repetidos (BUG-27).

### Cambiado
- Formato de todo el código PHP con Laravel Pint (57 archivos, sin cambios de comportamiento; BUG-13).

### Seguridad
- `TRUSTED_PROXIES` para que Laravel reconozca HTTPS detrás del proxy de Render (envía HSTS).
- Contraseñas y llaves solo en variables de entorno; `.env`, `.env.aiven` y certificados fuera del repositorio.

## [0.4.0] · 2026-11-24 · Integración con la API

### Agregado
- Todas las pantallas conectadas a la API: acceso con MFA, usuarios y permisos, caja, clientes, órdenes, tablero del jefe, banco del técnico, cotización, garantías, inventario, punto de venta, entrega, compras, facturación, portal del cliente y chat.
- Rol **Super usuario** con acceso total, protegido del administrador.
- Devoluciones y notas de crédito, configuración del negocio, bitácora y reportes.
- **Integración continua** con GitHub Actions: pruebas del backend con MySQL y build y pruebas del frontend.
- Plan de pruebas, casos de prueba, pruebas de seguridad y registro de defectos ([`docs/pruebas`](docs/pruebas/README.md)).

## [0.3.0] · 2026-11-17 · Backend completo y pantallas de todos los roles (PR #9 y #10)

### Agregado
- **Backend**: taller (asignación, banco del técnico, cotización, refacciones, garantías, resguardo y abandono), caja y corte, punto de venta, inventario con kardex atómico, compras y proveedores, usuarios y roles, portal del cliente y chat.
- **Frontend**: pantallas del técnico (T1–T7), del administrador (AD1–AD9) y del portal del cliente (P1–P6).
- Encabezados de seguridad OWASP en todas las respuestas de la API.
- Diccionario de datos completo y patrones de diseño documentados.

## [0.2.0] · 2026-11-09 · Autenticación y pantallas de cajera y jefe (PR #6 y #7)

### Agregado
- **Autenticación**: login con Sanctum, bloqueo tras 3 intentos, control de acceso por permisos, multisesión con cierre remoto, MFA con código por correo y recuperación de contraseña con pregunta secreta.
- **Frontend**: acceso del personal, menú por rol, pantallas de la cajera (C1–C11) y del jefe de técnicos (J1–J11).
- Migraciones del modelo de datos con vistas, triggers y procedimientos.

### Corregido
- `migrate:fresh` fallaba por un procedimiento duplicado.

## [0.1.0] · 2026-10-20 · Documentación, prototipo y modelo de datos (Sprint 2)

### Agregado
- Estructura del proyecto con Laravel 10 y Angular 17.
- Prototipo de UX/UI de todos los roles en `docs/diseno`.
- README con planteamiento, requisitos, metodología, riesgos, flujo de Git, diagramas y diccionario de datos.

[Sin liberar]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v0.4.0...v1.0.0
[0.4.0]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v0.1.0-sprint2...v0.2.0
[0.1.0]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/releases/tag/v0.1.0-sprint2
