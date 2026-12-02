# Cumplimiento de las rúbricas · SHURI

Dónde se cumple cada criterio de las rúbricas de las Unidades 3 y 4 de **Desarrollo Web Integral**, y cómo demostrarlo en la revisión. Las rutas son del repositorio; las secciones (§) son del [README](../README.md).

**Antes de presentar:** abrir https://shuri-api.onrender.com/api/v1/security-questions unos minutos antes (el plan gratuito de Render duerme la API y la primera petición tarda cerca de un minuto).

---

## Unidad 3 · Entrega del proyecto

| Criterio | Dónde se cumple | Cómo demostrarlo |
|---|---|---|
| **Alcance, limitaciones y MVP** | §5, avance en §7.7, versiones en [`CHANGELOG.md`](../CHANGELOG.md) | Recorrer el flujo de una reparación de la [guía de prueba](pruebas/guia-de-prueba-manual.md) en https://shuri-six.vercel.app |
| **Fidelidad UI/UX al prototipo** | [`docs/diseno/`](diseno/) (pantallas de Figma); tokens en `frontend/src/styles.css` | Comparar una pantalla de Figma con la de la app; abrirla en el celular (jefe J10, técnico T7) |
| **Implementación frontend** | `frontend/src/app/`: componentes *standalone* por rol, *signals*, rutas con guards (`app.routes.ts`), carga bajo demanda, componentes reutilizables en `compartido/` | Mostrar `app.routes.ts` y un componente reutilizado (fotos, "Guardando…") |
| **Implementación backend** | `backend/app/Http/Controllers/Api/` (por módulo), `Http/Requests/` (validaciones), `Http/Resources/` (JSON), `Services/` (reglas de negocio); guía en [`docs/api/endpoints.md`](api/endpoints.md) | Dejar un campo obligatorio vacío y mostrar en F12 → *Network* la respuesta **422** con el error en español |
| **Integración frontend ↔ backend** | `frontend/src/app/api/auth.interceptor.ts` (token, 401/403), `api/carga.ts` (bloqueo al guardar), `api/errores-api.ts`; URL de producción en `environment.prod.ts` | En F12 → *Network*: cada llamada lleva `Authorization: Bearer …`; registrar una orden con fotos y verla en la pantalla del técnico |
| **Base de datos** | `backend/database/migrations/` (tablas, índices, FK, CHECK; vistas, triggers y procedimiento en `2026_11_08_950000_…`); DER §14.3; diccionario §15 | En MySQL Workbench: vistas `v_daily_revenue`…, triggers de `audit_logs` (no se puede editar ni borrar) |
| **Control de versiones** | §11 a §13 (Git Flow simplificado, *Conventional Commits*); ramas `main`, `develop`, `feature/*`; PR #4 a #10 | GitHub → *Insights → Network* y la lista de PRs |
| **Políticas de Pull Request** | `.github/pull_request_template.md`, `.github/CODEOWNERS`, §12.4 y §12.5; checklist de liberación en [`release/README.md`](release/README.md) | Un PR con la plantilla llena, la revisión de Diana y el CI en verde |
| **Patrones de diseño** | §8.3 · Repository (`app/Repositories/`), Singleton (`SettingsService`, `FolioService`), Observer (`app/Observers/`), Strategy (`StamperInterface`), Adapter (`app/Mail/Transport/BrevoApiTransport.php`) | Abrir cada archivo y explicar por qué se usó |
| **Autenticación (usuario + contraseña + token + MFA)** | `StaffAuthController`, `Services/Auth/TwoFactorService.php`, Sanctum; pantallas en `frontend/src/app/acceso/` | Iniciar sesión en producción y mostrar el **correo con el código** (Brevo) |
| **Multisesión** | `SessionController`, `personal_access_tokens` con dispositivo e IP | Entrar en celular y computadora → *Mi perfil → Mis sesiones* → **cerrar la del celular** |
| **Recuperación de contraseña** | `PasswordRecoveryService`: pregunta secreta + contraseña temporal por correo (2 métodos) | *¿Olvidaste tu contraseña?* → pregunta → correo → crear contraseña nueva |
| **Rutas seguras en el backend** | `routes/api.php` con `auth:sanctum`, `actor`, `permission:*`, `password.changed`; fotos con enlace firmado (`signed`) | `php artisan route:list --path=api -v` (muestra el middleware de cada ruta); técnico escribiendo `/administrador/usuarios-y-permisos` |
| **Seguridad OWASP** | `Http/Middleware/SecurityHeaders.php`, FormRequests, Bcrypt, límite de intentos y bloqueo, CORS solo para el frontend, PIN cifrado, bitácora inmutable, secretos en `.env`; [`pruebas-de-seguridad.md`](pruebas/pruebas-de-seguridad.md) | F12 → encabezados `strict-transport-security`, `x-frame-options`; bloqueo a los 3 intentos |
| **Repositorio y documentación técnica** | [README](../README.md), `backend/README.md`, `frontend/README.md`, [`docs/`](./); sin secretos (§13.4) | README §16 (instalación), §18 (pruebas), §20 (despliegue) |
| **Metodología y riesgos por sprint** | §7 (Scrum, roles, DoD, matriz de riesgos) y [`docs/sprints/`](sprints/) | Riesgos con probabilidad, impacto y mitigación por sprint |

## Unidad 4 · Pruebas y liberación

| Criterio | Dónde se cumple | Cómo demostrarlo |
|---|---|---|
| **Plan de pruebas** | [`docs/pruebas/README.md`](pruebas/README.md) | Objetivos, alcance, tipos, herramientas, criterios y responsables |
| **Pruebas unitarias** | Backend `tests/Unit/`; frontend `**/*.spec.ts` (56) | `cd frontend` → `npm run test:cobertura` (reporte en `frontend/coverage/index.html`) |
| **Pruebas de integración** | `backend/tests/Feature/` (323 contra MySQL real) | `cd backend` → `php artisan test` → **329 pasan** |
| **Pruebas E2E** | `frontend/e2e/` (16 con Playwright) | `cd frontend` → `npx playwright test --headed` (se ve el navegador) o `npm run e2e:reporte` |
| **Pruebas de seguridad** | [`pruebas-de-seguridad.md`](pruebas/pruebas-de-seguridad.md) y E2E-06 a E2E-09 | 401 sin token, 403 sin permiso, bloqueo por intentos |
| **Casos de prueba** | [`casos-de-prueba.md`](pruebas/casos-de-prueba.md): CP-01 a CP-40, trazabilidad de todas las pruebas | Abrir el documento |
| **Registro de defectos** | [`registro-de-defectos.md`](pruebas/registro-de-defectos.md): BUG-01 a BUG-27 con severidad, causa, resolución y prueba | Seguir uno (ej. BUG-26) hasta su prueba automática |
| **CI/CD** | `.github/workflows/ci.yml`: backend (Pint + PHPUnit), frontend (build + Karma), E2E (Playwright); §19 | GitHub → pestaña **Actions** |
| **Proceso de liberación** | [`CHANGELOG.md`](../CHANGELOG.md) y [`release/README.md`](release/README.md) (semver, checklist, despliegue, rollback) | Tags en GitHub → *Releases* |
| **Despliegue en producción** | §20: Vercel + Render + Aiven + Brevo, HTTPS; comprobaciones en §20.5; capturas en [`evidencias/`](evidencias/) | https://shuri-six.vercel.app (candado HTTPS) y Render en **Live** |
| **Monitoreo y logging** | §21: logs de Render, bitácora `audit_logs` (pantalla *Bitácora*), `order_logs`, `sent_emails`, health check | Render → **Logs**; pantalla *Bitácora* del administrador |
| **Manual de usuario** | Manual del equipo (Diana) y [guía de prueba manual](pruebas/guia-de-prueba-manual.md); §23 | — |

## Lo que queda en nivel "Bien"

| Criterio | Motivo | Qué haría falta |
|---|---|---|
| Recuperación de contraseñas | 2 métodos (correo y pregunta secreta); el nivel Excelente pide además SMS y llamada | Un servicio de SMS y voz (p. ej. Twilio); está fuera del alcance (§5.2) |
| Pruebas unitarias del frontend | Cobertura global 14.5 %: los módulos probados están cubiertos, las pantallas se prueban con E2E | Más pruebas de los servicios de cada pantalla |
