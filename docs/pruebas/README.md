# 🧪 Plan de pruebas · SHURI

Plan de pruebas del sistema SHURI (Laravel 10 + Angular 17 + MySQL 8). Define qué se prueba, cómo, con qué herramientas, quién es responsable y cuándo una entrega se considera aceptada.

| Documento | Contenido |
|---|---|
| **Este archivo** | Plan de pruebas: objetivos, alcance, tipos, herramientas, entorno, criterios y responsables. |
| [casos-de-prueba.md](casos-de-prueba.md) | Casos de prueba con ID, precondiciones, pasos, resultado esperado y obtenido, y trazabilidad a las pruebas automatizadas. |
| [pruebas-de-seguridad.md](pruebas-de-seguridad.md) | Pruebas de autenticación, autorización, tokens, MFA, inyección, XSS, CSRF y fuerza bruta. |
| [registro-de-defectos.md](registro-de-defectos.md) | Defectos encontrados durante la integración y el despliegue, con severidad, pasos para reproducir y resolución. |
| [guia-de-prueba-manual.md](guia-de-prueba-manual.md) | Recorrido completo de una reparación, en local y en producción. |

---

## 1. Objetivos

1. Verificar que las **17 historias de usuario** (RF-01 a RF-17) y los **4 requisitos no funcionales** (RNF-01 a RNF-04) del [README §6](../../README.md#-6-requisitos-funcionales-y-no-funcionales) se cumplen.
2. Asegurar que el **flujo completo del MVP** funciona de punta a punta: recepción → asignación → diagnóstico → cotización → aprobación del cliente → reparación → entrega y cobro → seguimiento en el portal.
3. Comprobar que la **seguridad** (autenticación con MFA, permisos por rol, sesiones, recuperación de contraseña) no se puede saltar.
4. Garantizar la **integridad de los datos** en operaciones de dinero e inventario: transacciones, stock nunca negativo, cortes de caja cuadrados.
5. Evitar regresiones: cada cambio se prueba automáticamente en GitHub Actions antes de combinarse.

## 2. Alcance

**Dentro del alcance**

| Módulo | Qué se prueba |
|---|---|
| Acceso del personal y del cliente | Login con usuario o correo, MFA por correo, bloqueo por intentos, contraseña temporal, cambio y recuperación de contraseña, sesiones múltiples. |
| Usuarios y permisos (AD7) | Alta, edición y baja de usuarios, matriz de permisos por rol, súper usuario, desbloqueo. |
| Taller (C4, J2, J3, T2, T3) | Recepción con folio, asignación, banco del técnico con cronómetro, diagnóstico, cotización, aprobación, daño adicional, liberación. |
| Punto de venta y caja (C1, C2, C3, C6, C10) | Cobro con IVA y descuentos, pago mixto, entrega de equipos, apertura y corte de caja, cancelaciones, devoluciones y notas de crédito. |
| Inventario y compras (C7, J5, J6, AD4, AD5) | Kardex, ajustes, stock mínimo, refacciones del taller, pedidos, recepción de mercancía, pagos a proveedores. |
| Garantías, resguardo y portal (P1–P5, J4, J8, J9) | Solicitud y dictamen de garantía, almacenaje y abandono, portal del cliente, chat, calificación. |
| Facturación, configuración, bitácora y reportes (AD1, AD2, AD6, AD8, AD9) | CFDI simulado, configuración del negocio, auditoría y reportes desde vistas de la BD. |

**Fuera del alcance**

- Timbrado real ante el SAT: la facturación es **simulada** (limitación declarada, RF-16).
- Envío de SMS, llamadas o WhatsApp: el sistema solo usa portal y correo ([README §5.2](../../README.md#52-limitaciones)).
- Pruebas de carga formales para RNF-02 (50 peticiones concurrentes): se deja como riesgo con mitigación en [sprint-4.md](../sprints/sprint-4.md).

## 3. Tipos de prueba

| Tipo | Qué verifica | Herramienta | Dónde está | Cantidad |
|---|---|---|---|---|
| **Unitarias (backend)** | Reglas aisladas sin BD: la máquina de estados de la orden (`OrderStatusFlow`). | PHPUnit | `backend/tests/Unit/` | 6 |
| **Integración API ↔ BD** | Cada endpoint contra una base MySQL real (`shuri_test`): validaciones, transacciones, triggers, vistas, permisos y respuestas JSON. | PHPUnit + `RefreshDatabase` | `backend/tests/Feature/` | 323 |
| **Funcionales de flujo completo** | Recorridos de varios pasos y varios roles en una sola prueba (por ejemplo `full_mvp_flow_from_reception_to_the_customer_portal`). | PHPUnit | `backend/tests/Feature/Portal/PortalTest.php` y otros | Incluidas arriba |
| **Seguridad** | Autenticación, autorización por rol, MFA, tokens, sesiones, fuerza bruta, cabeceras HTTP. | PHPUnit | `tests/Feature/Auth`, `tests/Feature/Security` | 81 (ver [pruebas-de-seguridad.md](pruebas-de-seguridad.md)) |
| **Unitarias (frontend)** | Formatos, conversión de órdenes de la API, chat, tokens, interceptores (token y bloqueo "Guardando…") y el componente de fotos. | Jasmine + Karma (Chrome headless) | `frontend/src/**/*.spec.ts` ([detalle](casos-de-prueba.md#21-pruebas-del-frontend)) | 56 |
| **End-to-end (E2E)** | Flujos completos en un navegador real contra la API y una base propia (`shuri_e2e`): acceso por rol, MFA con el código del correo, bloqueo, recuperación de contraseña, rutas seguras (pantallas y API), órdenes del taller, recepción de un equipo y portal del cliente. | Playwright (Edge en local, Chromium en el CI) | `frontend/e2e/` ([detalle](casos-de-prueba.md#21-pruebas-del-frontend)) | 16 |
| **Compilación del frontend** | Tipos de TypeScript y plantillas estrictas (`strictTemplates`) de las 49 pantallas. | `ng build --configuration production` | — | En cada CI |
| **Manuales de integración frontend ↔ backend** | Cada pantalla contra la API real con cada rol (checklist de integración). | Navegador + API local | [casos-de-prueba.md §3](casos-de-prueba.md#3-pruebas-manuales-de-integración-frontend--backend) | 94 puntos |

## 4. Herramientas

| Herramienta | Uso |
|---|---|
| **PHPUnit 10** (Laravel) | Pruebas unitarias y de integración del backend. `RefreshDatabase` crea la base desde las migraciones en cada prueba. |
| **MySQL 8** (`shuri_test`) | Base de datos de pruebas, separada de la de desarrollo. Se usan los mismos triggers, vistas y procedimientos que en producción. |
| **Laravel Pint** | Formato de todo el código PHP; el CI falla si algún archivo no cumple (`pint --test`). |
| **Jasmine + Karma** | Pruebas unitarias de Angular en Chrome headless, con reporte de cobertura (`npm run test:cobertura`, reporte en `frontend/coverage/`). |
| **Playwright** | Pruebas end-to-end en navegador real (`npm run e2e`). Prepara la base `shuri_e2e` con el `E2eSeeder`, levanta la API (puerto 8010, con OPcache) y Angular (puerto 4300), y guarda capturas y *traces* de cualquier falla (`npm run e2e:reporte`). |
| **Angular CLI** | `ng build` con `strictTemplates`: un error de tipos en cualquier pantalla rompe la compilación. |
| **GitHub Actions** | Corre todo lo anterior en cada push y Pull Request ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)). |

## 5. Entorno de pruebas

| Elemento | Local | CI (GitHub Actions) |
|---|---|---|
| Sistema | Windows 11 | Ubuntu (última) |
| PHP | 8.3 | 8.3 |
| Node | 20 o superior | 20 |
| MySQL | 8.0, base `shuri_test` | 8.0 en contenedor, base `shuri_test` |
| Correo | `MAIL_MAILER=array` (no se envía nada) | Igual |
| Cola | `QUEUE_CONNECTION=sync` | Igual |

Los valores de prueba están en [`backend/phpunit.xml`](../../backend/phpunit.xml).

**Cómo ejecutar**

```bash
# Backend (necesita la base shuri_test creada y las credenciales en .env)
cd backend
php artisan test                      # todas
php artisan test --filter=PosTest     # un archivo

# Frontend
cd frontend
npx ng build
npx ng test --watch=false --browsers=ChromeHeadless --code-coverage

# End-to-end (necesita MySQL encendido; crea y llena la base shuri_e2e)
npm run e2e                           # rápido, sin ver el navegador
npm run e2e:ver                       # modo presentación: navegador visible y pausa de 0.8 s entre acciones
npm run e2e:reporte                   # abre el reporte de la última corrida
```

> **Importante:** no cerrar la terminal ni presionar Ctrl+C mientras corren las E2E. Si se interrumpen, el reporte solo muestra las que alcanzaron a correr y `test-results/.last-run.json` queda como `"interrupted"`. En el reporte, las pruebas marcadas como **flaky** fallaron el primer intento por lentitud del servidor local y pasaron en el reintento.

## 6. Criterios

**Criterios de entrada** (para empezar a probar una funcionalidad)

- La migración corre desde cero (`php artisan migrate:fresh --seed`) sin errores.
- El endpoint está documentado en [`docs/api/endpoints.md`](../api/endpoints.md).

**Criterios de aceptación** (para dar por terminada una funcionalidad, Definition of Done)

1. Cada endpoint nuevo tiene al menos una prueba del caso correcto, una de validación y una de permisos.
2. `php artisan test` pasa al 100 %.
3. `ng build` compila sin errores.
4. El flujo se probó en la pantalla con el rol correspondiente.
5. El Pull Request pasa el CI y lo aprueba la líder del proyecto.

**Criterios de salida** (para liberar una versión)

- 0 defectos abiertos de severidad **Crítica** o **Alta** en el [registro de defectos](registro-de-defectos.md).
- CI en verde en `main`.
- Todos los casos de prueba del [documento de casos](casos-de-prueba.md) con estado **Aprobado**.

## 7. Responsables

| Integrante | Rol en las pruebas |
|---|---|
| **Diana Ochoa** (líder · QA) | Revisa los Pull Requests, verifica que el CI esté en verde antes de combinar y valida los flujos completos. |
| **Brisa Luna** (backend · DBA) | Escribe las pruebas de la API y de la base de datos, mantiene el CI y el registro de defectos del backend. |
| **Félix Martínez** (frontend · UX/UI) | Prueba las pantallas contra el prototipo, la adaptación a celular y las pruebas del frontend. |

## 8. Resultados

| Fecha | Ejecución | Resultado |
|---|---|---|
| 24 nov 2026 | `php artisan test` (local, MySQL 8) | ✅ **313 pruebas pasan · 1,775 aserciones** |
| 24 nov 2026 | `ng test --watch=false --browsers=ChromeHeadless` | ✅ 1 de 1 |
| 24 nov 2026 | `ng build` | ✅ Compila (aviso de tamaño del paquete inicial: 598 kB de 500 kB recomendados) |
| 1 dic 2026 | `php artisan test` (local, MySQL 8) | ✅ **329 pruebas pasan · 1,869 aserciones** (después del formato con Pint) |
| 1 dic 2026 | `ng build --configuration production` | ✅ Compila |
| 1 dic 2026 | `npm run test:cobertura` (Karma, Edge headless) | ✅ **56 de 56** (incluye el bloqueo "Guardando…" que evita registrar dos veces) · cobertura global 14.5 % de sentencias (los módulos probados: formatos, conversión de órdenes, chat, tokens, interceptor y fotos) |
| 1 dic 2026 | `npm run e2e` (Playwright, Edge) | ✅ **16 de 16** en 6 min: acceso por rol, contraseña equivocada, MFA con código del correo, bloqueo a los 3 intentos, recuperación con pregunta secreta, rutas seguras (frontend y API), órdenes del técnico y del jefe, recepción de un equipo con anticipo y portal del cliente |
| 1 dic 2026 | Guía de prueba manual en producción (CPM-07) | ✅ Flujo completo; 13 defectos encontrados y corregidos (BUG-15 a BUG-27) |
| 1 dic 2026 | `vendor/bin/pint --test` | ✅ Sin archivos con problemas de formato (BUG-13 cerrado) |

Cada ejecución del CI queda en la pestaña **Actions** del repositorio con su registro completo.
