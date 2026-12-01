# Changelog

Todos los cambios importantes de SHURI se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/). El proceso está en [docs/release/proceso-de-release.md](docs/release/proceso-de-release.md).

## [Sin publicar]

### Pendiente para la siguiente versión
- Monitoreo con endpoint de salud y registro de la dirección definitiva del frontend.
- Corregir los defectos abiertos BUG-22 (formato con Pint) y BUG-23 (tamaño del paquete inicial).

## [0.5.0] - 2026-12-01

Pruebas del frontend, manual de usuario, fotos de las órdenes guardadas en el servidor y ajustes de producción. PR #42, #43 y #45.

### Agregado
- **Pruebas del frontend** (PR #42, Félix): 66 pruebas unitarias con Karma y 9 pruebas E2E con Playwright (`docs/pruebas/pruebas-frontend.md`).
- **Manual de usuario** por rol con capturas reales del sistema: cajera, jefe de técnicos, técnico, administrador y portal del cliente (PR #43, Diana, en `frontend/README.md` §6; Félix, en `docs/manual-de-usuario.md`).
- **Fotos de las órdenes en el servidor** (PR #45, Brisa): las fotos de recepción y las del técnico se guardan en el backend y no solo en el navegador.
- El jefe de técnicos envía **fotos del avance al cliente por el chat** del portal.
- **Cajas** en configuración: alta, desactivación y estado real; el punto de venta preselecciona el turno y la caja asignados, y se agrega el turno completo.
- **Correo por la API de Brevo** y seeders de producción: en producción solo se crea el súper usuario, y los usuarios de demostración quedan en `Database\Seeders\Pruebas`.
- Ícono de SHURI en la pestaña del navegador.

### Cambiado
- Las órdenes de servicio se actualizan solas cada minuto.
- Limpieza y mejoras de rendimiento del frontend.

### Corregido
- El jefe ve las fotos reales del técnico al cotizar, re-cotizar, confirmar sin reparación y dictaminar garantías.
- Aviso cuando una foto no se guarda en el servidor.
- El portal muestra el nombre real del jefe de técnicos en el chat.
- Stepper del técnico, doble barra al subir fotos y selector de pregunta secreta.

## [0.4.0] - 2026-11-29

Integración de la Unidad 4: integración continua, configuración de despliegue, pruebas de seguridad y documentación de pruebas unificada.

### Agregado
- **Integración continua** con GitHub Actions (Brisa): pruebas del backend con MySQL 8, compilación de producción y pruebas unitarias del frontend con reporte de cobertura, en cada push y Pull Request.
- **Configuración de despliegue** (Brisa): `render.yaml` y `backend/Dockerfile` para la API en Render, `frontend/vercel.json` y `environment.prod.ts` para el frontend en Vercel, base MySQL en Aiven y correo con Brevo.
- **Pruebas de seguridad** documentadas según OWASP (`docs/pruebas/pruebas-de-seguridad.md`).
- Integración con la API de refacciones, chat del portal, autofactura del cliente y notificaciones.
- Plan de pruebas, casos de prueba y registro de defectos **unificados** (Diana y Brisa): un solo plan, casos principales y por módulo, y 23 defectos registrados.

## [0.3.0] - 2026-11-29

PR #9, #10 y rama `feature/integracion-completa` · Backend completo, módulos de Técnico, Administrador y Portal, integración frontend-backend y documentación de pruebas.

### Agregado
- **Backend completo** (PR #10, Brisa): API REST `/api/v1` en Laravel 10 con 56 tablas, autenticación con Sanctum, MFA por correo, multisesión con cierre remoto, recuperación de contraseña por correo y pregunta secreta, bloqueo tras 3 intentos, control de acceso por roles y permisos, rate limiting y encabezados de seguridad OWASP.
- **Módulos de negocio del backend**: taller (recepción, asignación, banco de trabajo, cotización, garantías, refacciones, resguardo y abandono), inventario con kárdex, caja y punto de venta, compras a proveedores, chat del portal y facturación.
- **Módulos del frontend** (PR #9, Félix): Técnico (T1–T7, con versión tablet), Administrador (AD1–AD9) y Portal del cliente (P1–P6).
- **Integración frontend-backend** (Brisa): cliente HTTP con interceptor del token; login con MFA y redirección por rol; recuperación con pregunta secreta; permisos de la API en el menú y "Mis sesiones" en el perfil; usuarios y permisos; caja; clientes; órdenes de servicio; punto de venta y entrega de equipos; inventario; tablero del jefe; banco del técnico; cotización; garantías y portal del cliente.
- Fecha prometida, prioridad y notas internas al asignar; productos temporales en el cobro; calificación del servicio en el portal.
- Rol de **súper usuario** protegido del administrador.
- Preguntas de seguridad, nota de crédito, importación y exportación de Excel, impresos y QR en el frontend (Félix).
- **Documentación de pruebas**: plan de pruebas, 68 casos de prueba y registro de defectos (`docs/pruebas/`).
- **Proceso de liberación**: versionado, checklist, estrategia de despliegue y plan de reversión (`docs/release/`).
- Plantillas de Issue para **bugs** y **tareas**.
- Registro de sprints con análisis de riesgos (`docs/sprints/`) y guía de endpoints (`docs/api/endpoints.md`).

### Cambiado
- Diccionario de datos y DER actualizados al modelo en inglés (56 tablas).
- Optimización del frontend: paquete inicial de 446 KB y compilación sin avisos.

### Corregido
- `migrate:fresh` fallaba por un procedimiento almacenado duplicado (`82f6202`).
- No se podía cerrar el turno de caja si el conteo era menor al fondo (`d617c92`).
- Título del login en blanco y estilos que se mezclaban entre pantallas (`4be629f`).
- No se mostraba el saldo de los equipos en abandono al entregarlos (`4e15c46`).
- Conflictos entre las ramas de backend y frontend en las pantallas de acceso (BUG-07 y BUG-09).

### Seguridad
- Contraseñas, códigos MFA y tokens de recuperación guardados con hash; PIN del equipo cifrado.
- Encabezados `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y HSTS (con HTTPS).

## [0.2.0] - 2026-11-09

PR #7 · Maquetado de los módulos de Cajera y Jefe de técnicos.

### Agregado
- Pantallas de acceso del personal: iniciar sesión, olvidé mi contraseña, crear y cambiar contraseña.
- Estructura de la aplicación con menú lateral por rol, menú de usuario y notificaciones.
- Módulo **Cajera** (C1–C11): inicio, apertura de caja, punto de venta, ventas, órdenes de servicio, nueva orden, entrega de equipo, inventario, clientes, estadísticas, corte de caja y documentos impresos.
- Módulo **Jefe de técnicos** (J1–J11): tablero de órdenes, cotizar, garantías, refacciones, inventario, técnicos, equipos terminados, configuración, versión celular y mensajes de clientes.
- Tokens de diseño y estilos base del sistema de diseño de Figma.

## [0.1.0-sprint2] - 2026-10-20

PR #3, #4 y #5 · Documentación de las Unidades 1 y 2, prototipo y modelo de datos.

### Agregado
- README con la Unidad 1 (planteamiento, objetivos, requisitos, matriz de riesgos, plan de trabajo y arquitectura) y la Unidad 2 (Git y GitHub, flujo de trabajo, configuración, diagramas y diccionario).
- Prototipo de alta fidelidad en Figma exportado a `docs/diseno/` y diagrama de casos de uso.
- DER y diccionario de datos (51 tablas en 7 módulos) y `.gitignore` del proyecto.
- Plantilla de Pull Request, CODEOWNERS y protección de las ramas `main` y `develop`.

## [0.0.1] - 2026-10-11

### Agregado
- Estructura inicial del proyecto con Laravel 10 y Angular 17.

[Sin publicar]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v0.5.0...develop
[0.5.0]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/compare/v0.1.0-sprint2...v0.2.0
[0.1.0-sprint2]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/releases/tag/v0.1.0-sprint2
[0.0.1]: https://github.com/dianaaochoa/SHURI-Sistema-Gestion/commit/ca56f2b
