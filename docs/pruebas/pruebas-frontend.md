# 🧪 Pruebas del frontend · SHURI

Pruebas de Angular a cargo de **Félix Gael Martínez Saldívar** (Frontend / UX-UI), según el [plan de pruebas](plan-de-pruebas.md#3-tipos-de-prueba): unitarias con Jasmine + Karma, funcionales E2E con Playwright y revisión de diseño adaptativo.

**Ejecución:** 30 de noviembre (unitarias y diseño) y 1 de diciembre de 2026 (E2E con Playwright) · rama `feature/frontend-ui` (al día con `main` v0.4.0 y `feature/backend`) · API local (Laravel + MySQL 8) con la base de pruebas.

| Tipo | Herramienta | Dónde | Resultado |
|---|---|---|---|
| Unitarias | Jasmine + Karma (Chrome headless) | `frontend/src/**/*.spec.ts` | ✅ **66 de 66** aprobadas |
| Funcionales / E2E | Playwright 1.49.1 (Chrome) | `frontend/e2e/` | ✅ **9 de 9** aprobadas (6 casos de prueba) · ⏳ 1 pendiente (CP-E2E-03) |
| Diseño adaptativo | Medición de desbordes en 360, 768, 1366 y 1920 px | CP-UI-01 | ✅ con 1 defecto menor (BUG-25) |

---

## 1. Pruebas unitarias (Jasmine + Karma)

### 1.1 Cómo correrlas

```bash
cd frontend
npx ng test --watch=false --browsers=ChromeHeadless --code-coverage
```

En Windows, si Karma no encuentra Chrome: `$env:CHROME_BIN="C:\Program Files\Google\Chrome\Application\chrome.exe"`. El reporte de cobertura queda en `frontend/coverage/frontend/index.html` (GitHub Actions ya lo sube como artefacto en cada PR, `.github/workflows/ci.yml`).

### 1.2 Qué se prueba

| Archivo de prueba | Pruebas | Qué verifica |
|---|---:|---|
| `api/token-api.spec.ts` | 5 | Token del personal y del portal por separado; "Recordarme" en `localStorage` y sin él en `sessionStorage`; borrar uno no toca el otro |
| `api/errores-api.spec.ts` | 7 | Mensaje sin conexión (status 0), mensajes en español de la API, errores 422 por campo y códigos (`ACCOUNT_LOCKED`) |
| `api/auth.interceptor.spec.ts` | 6 | Agrega `Authorization: Bearer` y `Accept: application/json` solo a la API; token del portal en `/portal/*`; no filtra el token a otros sitios; `403 PASSWORD_CHANGE_REQUIRED` lleva a "Crea tu contraseña"; un 401 sin sesión no cierra nada |
| `acceso/auth.service.spec.ts` | 10 | Login sin y con MFA, código correcto con "Recordarme", súper usuario → pantallas del administrador, errores de la API, recuperación (pregunta y respuesta), cerrar sesión revoca el token y limpia el navegador, normalización de respuestas secretas |
| `acceso/iniciar-sesion/iniciar-sesion.component.spec.ts` | 4 | Pantalla A.1: validación de campos vacíos, aviso de datos incorrectos, cambio al paso del código (A.1b) y su validación, y entrada con el código correcto |
| `app.routes.spec.ts` | 9 | Guards: `/inicio` manda a cada rol a su módulo o a crear contraseña; `soloRol` impide que la cajera entre a `/jefe` (CP-SEG-11); `/crear-contrasena` solo con contraseña temporal |
| `administrador/permisos.service.spec.ts` | 5 | Permisos reales de la API (basta uno de los que conceden la pantalla), matriz por rol para sesiones viejas, el administrador nunca pierde "Usuarios y configuración" |
| `compartido/utilidades.spec.ts` | 19 | Formatos de dinero, fecha y duración; reglas de contraseña; rutas de inicio e iniciales; **totales del POS con IVA y descuentos**; **Excel .xlsx propio** (escribir y volver a leer, ZIP válido, rechaza archivos que no son Excel); **QR propio** (tamaño, patrones de posición, determinismo) |
| `app.component.spec.ts` | 1 | La aplicación arranca |
| **Total** | **66** | |

Las pruebas de servicios usan `HttpTestingController`: no necesitan la API, revisan la petición exacta que sale (URL, cuerpo y encabezados) y simulan la respuesta.

### 1.3 Resultado y cobertura

```
Chrome Headless 158.0.0.0 (Windows 10): Executed 66 of 66 SUCCESS (0.931 secs / 0.651 secs)
TOTAL: 66 SUCCESS
Statements : 23.85% ( 886/3714 )   Branches : 8.08% ( 187/2312 )
Functions  : 10.38% ( 138/1329 )   Lines    : 26.53% ( 757/2853 )
```

Cobertura de las clases principales (las que cubren el acceso, la seguridad y los cálculos):

| Archivo | Sentencias | Ramas | Funciones | Líneas |
|---|---:|---:|---:|---:|
| `api/token-api.ts` | 100 % | 100 % | 100 % | 100 % |
| `api/errores-api.ts` | 100 % | 85.7 % | 100 % | 100 % |
| `api/auth.interceptor.ts` | 71.4 % | 66.7 % | 100 % | 70 % |
| `acceso/contrasena.ts` | 100 % | 100 % | 100 % | 100 % |
| `acceso/iniciar-sesion/iniciar-sesion.component.ts` | 79.3 % | 52.4 % | 77.8 % | 84.7 % |
| `acceso/auth.service.ts` | 50.3 % | 57.4 % | 27.3 % | 55.6 % |
| `administrador/permisos.service.ts` | 95.7 % | 33.3 % | 83.3 % | 100 % |
| `sistema/navegacion.ts` | 100 % | 100 % | 100 % | 100 % |
| `compartido/qr/qr.ts` | 94.4 % | 91.4 % | 100 % | 94.8 % |
| `compartido/excel.ts` | 90 % | 54.7 % | 87.5 % | 93.3 % |
| `compartido/formato.ts` | 76.9 % | 100 % | 66.7 % | 76.9 % |

La cobertura global es baja porque el frontend tiene 49 pantallas grandes (punto de venta, banco del técnico, reportes…) que se prueban de punta a punta (§2) y con las pruebas manuales por rol ([casos-de-prueba.md §4](casos-de-prueba.md#4-pruebas-manuales-de-integración-frontend--backend)). Lo que falta de `auth.service.ts` es la administración de usuarios de prueba (AD7), que ya usa la API desde `usuarios.service.ts`.

---

## 2. Pruebas funcionales E2E (Playwright)

### 2.1 Archivos

| Archivo | Casos |
|---|---|
| `frontend/playwright.config.ts` | Configuración: `http://localhost:4200`, Chrome instalado (`channel: 'chrome'`), una prueba a la vez, 1 reintento, reporte HTML y captura y traza al fallar |
| `frontend/e2e/apoyo.ts` | Lee el **código MFA** y la **contraseña temporal** de `backend/storage/logs/laravel.log` (`MAIL_MAILER=log`), espera a que la API esté libre, inicia sesión y abre sesiones por API ("otro equipo") |
| `frontend/e2e/acceso.spec.ts` | CP-E2E-01 (4 roles), CP-MFA-07, CP-SEG-11 |
| `frontend/e2e/sesiones-y-recuperacion.spec.ts` | CP-SES-06, CP-REC-07 |
| `frontend/e2e/punto-de-venta.spec.ts` | CP-E2E-02 |
| `frontend/e2e/orden-completa.spec.ts` | CP-E2E-03 (`test.fixme`: pasos escritos, pendiente) |

### 2.2 Cómo correrlas

```bash
cd backend
php artisan migrate:fresh --seed
php artisan db:seed --class="Database\Seeders\Pruebas\DemoUsersSeeder"
php artisan serve --port=8000          # con MAIL_MAILER=log en backend/.env

cd ../frontend
npm install                               # incluye @playwright/test (usa el Chrome instalado; no descarga navegadores)
npm start                                 # en otra terminal
npm run e2e                               # = npx playwright test
npx playwright show-report                # reporte HTML
```

CP-REC-07 cambia la contraseña de `laura`: se corre sobre una base recién sembrada.

### 2.3 Resultado con Playwright (1 dic 2026)

Base recién sembrada (`migrate:fresh --seed` + `DemoUsersSeeder`), API con `php artisan serve` y frontend con `ng serve`:

```
Running 10 tests using 1 worker
  ok 1 acceso.spec.ts › CP-E2E-01 · Cada rol llega a su módulo › admin → /administrador/inicio (23.0s)
  ok 2 acceso.spec.ts › CP-E2E-01 · Cada rol llega a su módulo › jefe → /jefe/inicio (14.0s)
  ok 3 acceso.spec.ts › CP-E2E-01 · Cada rol llega a su módulo › carlos → /tecnico/inicio (16.8s)
  ok 4 acceso.spec.ts › CP-E2E-01 · Cada rol llega a su módulo › sofia → /cajera/inicio (29.2s)
  ok 5 acceso.spec.ts › CP-MFA-07 · Pantalla del código: uno incorrecto avisa y el correcto entra (37.7s)
  ok 6 acceso.spec.ts › CP-SEG-11 · La cajera no entra a rutas de otros roles (frontend y API) (58.0s)
  -  7 orden-completa.spec.ts › CP-E2E-03 · Cajera recibe → jefe asigna → técnico diagnostica → cliente aprueba
  ok 8 punto-de-venta.spec.ts › CP-E2E-02 · Venta completa desde el POS: ticket y stock en la BD (2.2m)
  ok 9 sesiones-y-recuperacion.spec.ts › CP-SES-06 · "Mis sesiones": cerrar la sesión de otro equipo (1.6m)
  ok 10 sesiones-y-recuperacion.spec.ts › CP-REC-07 · Olvidé mi contraseña → pregunta → temporal → contraseña nueva (1.1m)

  1 skipped
  9 passed (8.5m)
```

Ninguna prueba necesitó el reintento. Qué verifica cada caso:

| Caso | Qué comprueba | Estado |
|---|---|---|
| **CP-E2E-01** | `admin`, `jefe`, `carlos` y `sofia` entran con contraseña + código del log y llegan a su inicio con su menú | ✅ |
| **CP-MFA-07** | Un código incorrecto muestra "El código no es correcto…"; el correcto entra | ✅ |
| **CP-SEG-11** | Como `sofia`, `/jefe/inicio` y `/administrador/usuarios-y-permisos` regresan a `/cajera/inicio`; `GET /api/v1/users` responde 403 con su token y 401 sin token | ✅ |
| **CP-SES-06** | Con otra sesión abierta por API, "Cerrar todas las demás" en Mi perfil deja la lista en 0 y el token del otro equipo responde 401 | ✅ |
| **CP-REC-07** | ¿Olvidaste tu contraseña? → `FIRULÁIS` → temporal del log → código → nueva contraseña y pregunta → `/tecnico/inicio`; la contraseña anterior responde 422 | ✅ (con BUG-24) |
| **CP-E2E-02** | Abre turno si hace falta, agrega `SSD-SATA-480`, cobra exacto, espera la respuesta de `POST /sales`, ve "Venta V-… cobrada" y el stock baja 1 en la API | ✅ |
| **CP-E2E-03** | Orden de principio a fin con los cuatro roles | ⏳ Pendiente: necesita un cliente con correo sembrado para el portal; lo cubren la prueba de API `full_mvp_flow_from_reception_to_the_customer_portal` y CPM-01 a CPM-06 |

**Antes de esta corrida**, los mismos flujos se ejecutaron a mano en el navegador (30 nov) con el mismo resultado; ahí se encontró BUG-24.

**Lecciones del servidor local.** `php artisan serve` atiende una petición a la vez. Después de cada inicio de sesión la app manda varias peticiones juntas (inicio, notificaciones) y la siguiente prueba quedaba detrás de esa cola. Por eso `apoyo.ts` espera a que la API esté libre antes de empezar y la configuración da 30 s a cada espera; con eso la suite pasa completa. En un servidor con varios procesos (Apache en Render) no hace falta.

---|---|---|---|
| **CP-E2E-01** Cada rol llega a su módulo | `sofia`, `jefe`, `carlos` y el súper usuario (pantallas del administrador) con contraseña + código del log | `/cajera/inicio`, `/jefe/inicio` (menú de 10 destinos), `/tecnico/inicio` (6 destinos), `/administrador/inicio` | ✅ (`admin` queda para la corrida con Playwright) |
| **CP-MFA-07** Pantalla del código | `sofia`: código `111111` → código correcto | "El código no es correcto. Te quedan 4 intento(s)." → entra a `/cajera/inicio` | ✅ |
| **CP-SEG-11** Rutas protegidas por rol | Como `sofia`: escribir `/jefe/inicio` y `/administrador/usuarios-y-permisos` en la barra; `GET /api/v1/users` con y sin su token | Regresa a `/cajera/inicio` las dos veces; API: **403** "No tienes permiso…" con su token y **401** sin token | ✅ |
| **CP-SES-06** Mis sesiones | Segunda sesión de `sofia` por API ("otro equipo") → Mi perfil › Mis sesiones › **Cerrar** | Lista 2 equipos; "Se cerró la sesión en web."; el token del otro equipo responde **401** `UNAUTHENTICATED` | ✅ |
| **CP-REC-07** Recuperación desde el navegador | `laura` con pregunta secreta → ¿Olvidaste tu contraseña? → `FIRULÁIS` → temporal del log → código → nueva contraseña y pregunta | "Listo, revisa tu correo" → `/crear-contrasena` → `/tecnico/inicio`; la contraseña anterior responde **422** | ✅ (con BUG-24) |
| **CP-E2E-02** Venta completa en el POS | `sofia`: abrir turno con el fondo asignado → buscar `SSD-SATA-480` → cobrar $1,000 en efectivo | "Venta V-2026-00001 cobrada · $890.00 · entrega $110.00 de cambio"; en la BD: venta `paid` por $890.00, 1 pago y stock de 6 → **5** | ✅ |
| **CP-E2E-03** Orden de principio a fin | — | Pendiente: necesita un cliente con correo sembrado para el portal; lo cubren la prueba de API `full_mvp_flow_from_reception_to_the_customer_portal` y CPM-01 a CPM-06 | ⏳ |

---

## 3. Diseño adaptativo (CP-UI-01)

**Método:** con el ancho emulado en el navegador, se recorrió cada pantalla y se midió si algo se sale a lo ancho (`scrollWidth` de la página y del área de contenido contra su ancho visible), además de revisar capturas.

| Pantallas | 360 px | 768 px | 1366 px | 1920 px |
|---|---|---|---|---|
| Cajera: Inicio, Ventas, Órdenes, Nueva orden, Entrega, Inventario, Clientes, Estadísticas, Corte | ✅ | ✅ | ✅ | ✅ |
| Cajera: **Punto de venta** | ⚠️ +11 px (BUG-25) | ✅ | ✅ | ✅ |
| Mi perfil | ✅ (+2 px, imperceptible) | ✅ | ✅ | ✅ |
| Acceso: Iniciar sesión, ¿Olvidaste tu contraseña? | ✅ | — | — | — |
| Portal: Acceso, ¿Olvidaste tu contraseña?, Solicitar factura | ✅ | — | — | — |

**Resultado:** sin desbordes que rompan la página. En el punto de venta a 360 px la barra de búsqueda (`header.barra` y `div.buscador`) mide 16 px más que el área de contenido: se ve completa, pero el área se puede desplazar 11 px a los lados (BUG-25, severidad baja).

---

## 4. Defectos encontrados

| ID | Módulo | Descripción | Severidad | Estado |
|---|---|---|---|---|
| BUG-24 | Recuperación (A.4) | El enlace **"Entrar con mi contraseña temporal"** abre `/iniciar-sesion?usuario=` vacío: no llena el usuario | 🟢 Baja | ⏳ Abierto |
| BUG-25 | Punto de venta (C2) | A 360 px la barra de búsqueda sale 16 px del área de contenido (desplazamiento horizontal de 11 px) | 🟢 Baja | ⏳ Abierto |

El detalle está en el [registro de defectos](registro-de-defectos.md).
