# 🧪 Pruebas del frontend · SHURI

Pruebas de Angular de **Félix Gael Martínez Saldívar** (Frontend / UX-UI) y **Brisa Luna** (integración), según el [plan de pruebas](plan-de-pruebas.md#3-tipos-de-prueba): unitarias con Jasmine + Karma, funcionales E2E con Playwright y revisión de diseño adaptativo.

**Ejecución:** 30 de noviembre (unitarias y diseño, Félix) y 1 de diciembre de 2026 (E2E de Félix; después, suite unida al combinar `develop` con `feature/backend`, Brisa).

| Tipo | Herramienta | Dónde | Resultado |
|---|---|---|---|
| Unitarias | Jasmine + Karma (Chrome headless) | `frontend/src/**/*.spec.ts` | ✅ **121 de 121** aprobadas (66 de Félix + 55 de Brisa) |
| Funcionales / E2E | Playwright 1.49.1 (Edge en local, Chromium en el CI) | `frontend/e2e/` | ✅ **18 de 18** aprobadas, con base propia `shuri_e2e` · CP-E2E-03 en una sola prueba sigue pendiente |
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
| **Subtotal (Félix)** | **66** | |
| `compartido/formato.spec.ts` | 5 | Importes en pesos, fechas, horas, duraciones y saludo (reglas de Figma) |
| `compartido/fotos-orden/imagen.spec.ts` | 4 | Conversión de la foto reducida al archivo que se sube; nombres `.jpg` |
| `compartido/fotos-orden/fotos-orden.component.spec.ts` | 6 | Miniaturas, texto de vacío, máximo de fotos, quitar, "Guardando fotos…" y motivo del error, vista grande |
| `cajera/ordenes/ordenes.api.spec.ts` | 14 | Estado en pantalla según el estado de la API, fotos de recepción vs. evidencias, folios y teléfonos |
| `jefe/mensajes/mensajes.spec.ts` | 6 | Mensajes del chat (cliente, jefe, foto del avance, avisos) e iniciales del jefe |
| `api/api.spec.ts` | 13 | Tokens del personal y del portal, mensajes de error de la API e interceptor (token, JSON, contraseña temporal) |
| `api/carga.spec.ts` | 5 | Bloqueo "Guardando…": las peticiones que guardan bloquean la pantalla y las consultas no (CP-40) |
| `acceso/auth.spec.ts` | 2 | Turnos asignados y normalización de la respuesta secreta |
| **Subtotal (Brisa)** | **55** | |
| **Total** | **121** | |

Las pruebas de servicios usan `HttpTestingController`: no necesitan la API, revisan la petición exacta que sale (URL, cuerpo y encabezados) y simulan la respuesta.

### 1.3 Resultado y cobertura

Suite unida (1 dic 2026, después de combinar `develop` con `feature/backend`):

```
Edge 158.0.0.0 (Windows 10): Executed 121 of 121 SUCCESS (1.867 secs / 1.293 secs)
Statements   : 25.52% ( 1015/3976 )   Branches : 12.89% ( 312/2419 )
Functions    : 11.92% ( 168/1409 )    Lines    : 28.15% ( 863/3065 )
```

Corrida de Félix (30 nov, solo sus 66 pruebas): 23.85 % de sentencias y 26.53 % de líneas.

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

Las E2E de Félix (PR #42) y las de Brisa (`feature/backend`) se unieron el 1 de diciembre en **una sola suite**: la de Brisa crea su propia base y levanta sola la API y el frontend, y corre en el CI. Los casos de Félix que repetían un flujo quedaron cubiertos por la prueba equivalente, y los que no existían (CP-E2E-02 y CP-SES-06) se pasaron a la suite unida como E2E-14 y E2E-15.

### 2.1 Archivos

| Archivo | Contenido |
|---|---|
| `frontend/playwright.config.ts` | Levanta la API de pruebas (PHP con OPcache, puerto 8010, `APP_ENV=e2e`) y Angular (`ng serve --configuration e2e`, puerto 4300). Edge en local y Chromium en el CI, una prueba a la vez, 1 reintento, reporte HTML con captura y traza al fallar. Con `--headed` (modo presentación) espera 0.8 s entre acciones |
| `frontend/e2e/preparar-backend.mjs` | Escribe `backend/.env.e2e` (`MAIL_MAILER=log`), crea la base `shuri_e2e` y corre `migrate:fresh` con el `E2eSeeder` |
| `backend/database/seeders/Pruebas/E2eSeeder.php` | Cuentas `e2e.*` por rol (una con MFA, una para recuperar y una para bloquear), dos clientes con su orden y el catálogo de productos |
| `frontend/e2e/apoyo.ts` | Inicia sesión y lee el **código MFA** y la **contraseña temporal** de `backend/storage/logs/laravel.log` (solo lo escrito después de la acción) |
| `frontend/e2e/calentar.setup.ts` | Primeras peticiones a la API para que ninguna prueba espere la compilación inicial de Laravel |
| `frontend/e2e/acceso.spec.ts` | E2E-01 a E2E-04 (CP-E2E-01, CP-MFA-07) |
| `frontend/e2e/recuperacion.spec.ts` | E2E-05 (CP-REC-07, revisa BUG-24) |
| `frontend/e2e/rutas-seguras.spec.ts` | E2E-06 a E2E-09 (CP-SEG-11) |
| `frontend/e2e/taller-y-portal.spec.ts` | E2E-10 a E2E-13 (partes de CP-E2E-03) |
| `frontend/e2e/venta-y-sesiones.spec.ts` | E2E-14 (CP-E2E-02) y E2E-15 (CP-SES-06) |

### 2.2 Cómo correrlas

Solo hace falta MySQL encendido (las credenciales se toman de `backend/.env`):

```bash
cd frontend
npm install
npm run e2e            # prepara shuri_e2e, levanta API y Angular, corre las 18 pruebas
npm run e2e:ver        # lo mismo con el navegador visible y más lento (para presentar)
npm run e2e:reporte    # reporte HTML de la última corrida
```

No cerrar la terminal mientras corren: si se interrumpe, el reporte solo muestra las que alcanzaron a correr. Las marcadas como **flaky** fallaron el primer intento por lentitud del servidor local y pasaron en el reintento.

### 2.3 Resultado con Playwright (1 dic 2026)

Suite unida, base recién creada por `npm run e2e`, en Edge:

```
  ok  1 [calentar] › calentar.setup.ts › calentar la API de pruebas
  ok  2-5 [edge] › acceso.spec.ts › E2E-01 · e2e.admin / e2e.jefe / e2e.tecnico / e2e.cajera entran a su propio inicio
  ok  6-8 [edge] › acceso.spec.ts › E2E-02, E2E-03 (MFA), E2E-04 (bloqueo)
  ok  9 [edge] › recuperacion.spec.ts › E2E-05
  ok 10-13 [edge] › rutas-seguras.spec.ts › E2E-06 a E2E-09
  ok 14-17 [edge] › taller-y-portal.spec.ts › E2E-10 a E2E-13
  ok 18-19 [edge] › venta-y-sesiones.spec.ts › E2E-14 y E2E-15

  19 passed (3.0m)      # 18 pruebas + el paso de calentamiento, sin reintentos
```

| ID | Qué comprueba | Caso | Estado |
|---|---|---|---|
| E2E-01 | `e2e.admin`, `e2e.jefe`, `e2e.tecnico` y `e2e.cajera` entran y llegan a su propio inicio | CP-E2E-01 | ✅ |
| E2E-02 | Con la contraseña equivocada no entra y ve el motivo | CP-03 | ✅ |
| E2E-03 | Con MFA, un código equivocado no entra y el que llega al correo sí | CP-MFA-07 | ✅ |
| E2E-04 | Tres intentos equivocados bloquean la cuenta aunque después use la correcta | CP-03 | ✅ |
| E2E-05 | ¿Olvidaste tu contraseña? → respuesta en mayúsculas → temporal del correo → el enlace ya trae el usuario → crea su contraseña | CP-REC-07 | ✅ (BUG-24 corregido) |
| E2E-06 a E2E-09 | Sin sesión regresa al acceso; el técnico no abre pantallas del administrador; la cajera no abre las del jefe; la API responde 401 sin token y 403 sin permiso | CP-SEG-11 | ✅ |
| E2E-10, E2E-11 | El técnico ve su orden asignada; el jefe ve las órdenes en su tablero | CP-E2E-03 (parte) | ✅ |
| E2E-12 | La cajera recibe un equipo de un cliente existente con anticipo y la orden queda con folio `OS-…` | CP-E2E-03 (parte) | ✅ |
| E2E-13 | El cliente entra a su portal y solo ve sus equipos | CP-E2E-03 (parte) | ✅ |
| E2E-14 | Busca `SSD-SATA-480`, cobra exacto, espera `POST /sales`, ve "Venta V-… cobrada" y el stock baja 1 en la API | CP-E2E-02 | ✅ |
| E2E-15 | Con otra sesión abierta por la API, "Cerrar todas las demás" deja la lista en 0 y el token del otro equipo responde 401 | CP-SES-06 | ✅ |
| — | Orden de principio a fin en una sola prueba (asignar, diagnosticar, aprobar en el portal) | CP-E2E-03 | ⏳ Pendiente; cubierto por partes arriba, por la prueba de API `full_mvp_flow_from_reception_to_the_customer_portal` y por CPM-01 a CPM-07 |

**Lecciones del servidor local.** `php artisan serve` atiende una petición a la vez y vuelve a compilar Laravel en cada una. La suite usa el servidor de PHP con OPcache y un paso de calentamiento; aun así, en Windows la primera prueba de un archivo a veces necesita el reintento. En el CI (Linux, 4 procesos) no pasa.

### 2.4 Corrida original de Félix (1 dic 2026)

Antes de unir las suites, Félix corrió sus pruebas contra la base de desarrollo (`migrate:fresh --seed` + `DemoUsersSeeder`), con `php artisan serve` y `ng serve`:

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

El 30 de noviembre los mismos flujos se ejecutaron a mano en el navegador con el mismo resultado; ahí se encontró BUG-24:

| Caso | Pasos | Resultado obtenido | Estado |
|---|---|---|---|
| **CP-E2E-01** Cada rol llega a su módulo | `sofia`, `jefe`, `carlos` y el súper usuario (pantallas del administrador) con contraseña + código del log | `/cajera/inicio`, `/jefe/inicio` (menú de 10 destinos), `/tecnico/inicio` (6 destinos), `/administrador/inicio` | ✅ |
| **CP-MFA-07** Pantalla del código | `sofia`: código `111111` → código correcto | "El código no es correcto. Te quedan 4 intento(s)." → entra a `/cajera/inicio` | ✅ |
| **CP-SEG-11** Rutas protegidas por rol | Como `sofia`: escribir `/jefe/inicio` y `/administrador/usuarios-y-permisos` en la barra; `GET /api/v1/users` con y sin su token | Regresa a `/cajera/inicio` las dos veces; API: **403** "No tienes permiso…" con su token y **401** sin token | ✅ |
| **CP-SES-06** Mis sesiones | Segunda sesión de `sofia` por API ("otro equipo") → Mi perfil › Mis sesiones › **Cerrar** | Lista 2 equipos; "Se cerró la sesión en web."; el token del otro equipo responde **401** `UNAUTHENTICATED` | ✅ |
| **CP-REC-07** Recuperación desde el navegador | `laura` con pregunta secreta → ¿Olvidaste tu contraseña? → `FIRULÁIS` → temporal del log → código → nueva contraseña y pregunta | "Listo, revisa tu correo" → `/crear-contrasena` → `/tecnico/inicio`; la contraseña anterior responde **422** | ✅ (con BUG-24, ya corregido) |
| **CP-E2E-02** Venta completa en el POS | `sofia`: abrir turno con el fondo asignado → buscar `SSD-SATA-480` → cobrar $1,000 en efectivo | "Venta V-2026-00001 cobrada · $890.00 · entrega $110.00 de cambio"; en la BD: venta `paid` por $890.00, 1 pago y stock de 6 → **5** | ✅ |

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
| BUG-24 | Recuperación (A.4) | El enlace **"Entrar con mi contraseña temporal"** abre `/iniciar-sesion?usuario=` vacío: no llena el usuario | 🟢 Baja | ✅ Resuelto (1 dic, lo revisa E2E-05) |
| BUG-25 | Punto de venta (C2) | A 360 px la barra de búsqueda sale 16 px del área de contenido (desplazamiento horizontal de 11 px) | 🟢 Baja | ⏳ Abierto |

El detalle está en el [registro de defectos](registro-de-defectos.md).
