# 🧪 Plan de pruebas · SHURI

| | |
|---|---|
| **Proyecto** | SHURI — Sistema Integral de Reparaciones y Ventas (Laravel 10 + Angular 17 + MySQL 8) |
| **Versión del plan** | 2.0 (une el plan de QA de Diana y el plan de pruebas del backend de Brisa) |
| **Responsable del plan** | Diana Paola Ochoa Altamirano (Líder / QA) |
| **Última actualización** | 29 de noviembre de 2026 |
| **Documentos relacionados** | [Casos de prueba](casos-de-prueba.md) · [Pruebas de seguridad](pruebas-de-seguridad.md) · [Registro de defectos](registro-de-defectos.md) · [Proceso de liberación](../release/proceso-de-release.md) |

---

## 1. Objetivos

1. Verificar que las **17 historias de usuario** (RF-01 a RF-17) y los **4 requisitos no funcionales** (RNF-01 a RNF-04) del README §6 se cumplen.
2. Asegurar que el **flujo completo del MVP** funciona de punta a punta: recepción → asignación → diagnóstico → cotización → aprobación del cliente → reparación → entrega y cobro → seguimiento en el portal (README §5.3).
3. Comprobar que la **seguridad** (autenticación con MFA, permisos por rol, sesiones, recuperación de contraseña) no se puede saltar y que se cubren los riesgos de **OWASP**.
4. Garantizar la **integridad de los datos** en operaciones de dinero e inventario: transacciones con rollback, stock nunca negativo, cortes de caja cuadrados y bitácoras inalterables.
5. **Evitar regresiones**: cada cambio se prueba automáticamente en GitHub Actions antes de combinarse.
6. **Detectar defectos antes de cada liberación** y registrarlos con su severidad, corrección y evidencia.

## 2. Alcance

### 2.1 Dentro del alcance

| Módulo | Qué se prueba |
|---|---|
| Acceso del personal y del cliente | Login con usuario o correo, MFA por correo, bloqueo por intentos, contraseña temporal, cambio y recuperación de contraseña, sesiones múltiples |
| Usuarios y permisos (AD7) | Alta, edición y baja de usuarios, matriz de permisos por rol, súper usuario, desbloqueo |
| Taller (C4, J2, J3, T2, T3) | Recepción con folio, asignación, banco del técnico con cronómetro, diagnóstico, cotización, aprobación, daño adicional, liberación |
| Punto de venta y caja (C1, C2, C3, C6, C10) | Cobro con IVA y descuentos, pago mixto, entrega de equipos, apertura y corte de caja, cancelaciones, devoluciones y notas de crédito |
| Inventario y compras (C7, J5, J6, AD4, AD5) | Kárdex, ajustes, stock mínimo, refacciones del taller, pedidos, recepción de mercancía y pagos a proveedores |
| Garantías, resguardo y portal (P1–P6, J4, J8, J9) | Solicitud y dictamen de garantía, almacenaje y abandono, portal del cliente, chat y calificación |
| Facturación, configuración, bitácora y reportes (AD1, AD2, AD6, AD8, AD9) | CFDI simulado, configuración del negocio, auditoría y reportes desde vistas de la BD |
| Interfaz | Navegación por rol, diseño adaptativo (360 px a 1920 px) y fidelidad con el prototipo de Figma |

### 2.2 Fuera del alcance

- **Timbrado real ante el SAT:** la facturación es simulada (RF-16).
- **Envío de SMS, llamadas o WhatsApp:** el sistema solo usa portal y correo (README §5.2). En pruebas el correo no se envía (`MAIL_MAILER=array` o `log`) y se valida su registro.
- **Pagos en línea y paqueterías** (README §5.2).
- **Pruebas de carga formales** para RNF-02: se hace una verificación básica de 50 peticiones concurrentes; el riesgo y su mitigación están en [sprint-4.md](../sprints/sprint-4.md).

## 3. Tipos de prueba

| Tipo | Qué verifica | Herramienta | Dónde está | Cantidad | Responsable |
|---|---|---|---|---:|---|
| **Unitarias (backend)** | Reglas aisladas sin BD, como la máquina de estados de la orden (`OrderStatusFlow`) | PHPUnit | `backend/tests/Unit/` | 6 | Brisa |
| **Integración API ↔ BD** | Cada endpoint contra una base MySQL real (`shuri_test`): validaciones, transacciones, triggers, vistas, permisos y respuestas JSON | PHPUnit + `RefreshDatabase` | `backend/tests/Feature/` | 323 | Brisa |
| **Funcionales de flujo completo** | Recorridos de varios pasos y roles en una sola prueba, como `full_mvp_flow_from_reception_to_the_customer_portal` | PHPUnit | `backend/tests/Feature/Portal/` | Incluidas | Brisa |
| **Seguridad** | Autenticación, autorización por rol, MFA, tokens, sesiones, fuerza bruta, inyección, XSS, CSRF y cabeceras HTTP | PHPUnit + revisión guiada por OWASP | `tests/Feature/Auth`, `tests/Feature/Security` · [pruebas-de-seguridad.md](pruebas-de-seguridad.md) | Incluidas | Brisa (Diana revisa) |
| **Unitarias (frontend)** | Servicios, guards, interceptores (token y bloqueo "Guardando…"), conversión de órdenes de la API, chat, fotos y componentes de Angular | Jasmine + Karma (Chrome headless) | `frontend/src/**/*.spec.ts` ([detalle](pruebas-frontend.md#1-pruebas-unitarias-jasmine--karma)) | 121 | Félix y Brisa |
| **Compilación del frontend** | Tipos de TypeScript y plantillas estrictas (`strictTemplates`) de las 49 pantallas | `ng build --configuration production` | — | En cada CI | Automático |
| **Funcionales / E2E** | Flujos completos desde el navegador contra la API y una base propia (`shuri_e2e`): acceso por rol, MFA, bloqueo, recuperación, rutas seguras, taller, recepción con folio, portal del cliente, venta en el POS y "Mis sesiones" | Playwright (Edge en local, Chromium en el CI) | `frontend/e2e/` ([detalle](pruebas-frontend.md#2-pruebas-funcionales-e2e-playwright)) | 18 | Félix y Brisa |
| **Manuales de integración** | Cada pantalla contra la API real con cada rol | Navegador + API local | [casos-de-prueba.md §4](casos-de-prueba.md#4-pruebas-manuales-de-integración-frontend--backend) | 6 (CPM) | Brisa |
| **Regresión** | Que lo que ya funcionaba siga funcionando | Toda la suite | GitHub Actions | En cada PR | Automático |
| **Usabilidad y diseño** | Fidelidad con Figma y diseño adaptativo | Revisión manual en 360, 768, 1366 y 1920 px | Casos `CP-UI-xx` | — | Félix (Diana valida) |

## 4. Herramientas y ambientes

### 4.1 Herramientas

| Herramienta | Uso |
|---|---|
| **PHPUnit 10** (Laravel) | Pruebas unitarias y de integración del backend. `RefreshDatabase` crea la base desde las migraciones en cada prueba |
| **MySQL 8** (`shuri_test`) | Base de datos de pruebas, separada de la de desarrollo, con los mismos triggers, vistas y procedimientos que en producción |
| **Laravel Pint** | Formato del código PHP; el CI falla si algún archivo no cumple (`pint --test`) |
| **Jasmine + Karma** | Pruebas unitarias de Angular en Chrome headless, con reporte de cobertura (`--code-coverage`) |
| **Angular CLI** | `ng build` con `strictTemplates`: un error de tipos en cualquier pantalla rompe la compilación |
| **Playwright** | Pruebas E2E en un navegador real (`npm run e2e`). Crea la base `shuri_e2e` con el `E2eSeeder`, levanta la API (puerto 8010, con OPcache) y Angular (puerto 4300), lee el código MFA y la contraseña temporal del log de correo y guarda capturas y *traces* de cualquier falla |
| **GitHub Actions** | Corre todo lo anterior en cada push y Pull Request ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)) |

### 4.2 Ambientes

| Ambiente | Uso | Base de datos | Rama |
|---|---|---|---|
| **Local** | Desarrollo y pruebas de cada integrante | MySQL 8 local; `shuri_test` para pruebas automáticas | `feature/*` |
| **Integración continua** | Ejecutar la suite en cada Pull Request | MySQL 8 en contenedor de GitHub Actions | PR hacia `develop` y `main` |
| **Staging** | Pruebas E2E y revisión antes de liberar | MySQL en la nube con datos de prueba | `develop` |
| **Producción** | Versión liberada (README §20) | MySQL en Aiven | `main` |

| Elemento | Local | CI (GitHub Actions) |
|---|---|---|
| Sistema | Windows 11 | Ubuntu |
| PHP | 8.3 | 8.3 |
| Node | 20 o superior | 20 |
| MySQL | 8.0, base `shuri_test` | 8.0 en contenedor, base `shuri_test` |
| Correo | `MAIL_MAILER=array` (no se envía nada) | Igual |
| Cola | `QUEUE_CONNECTION=sync` | Igual |

Los valores de prueba están en [`backend/phpunit.xml`](../../backend/phpunit.xml). **Datos de prueba:** `php artisan migrate:fresh --seed` crea los catálogos, la configuración, el súper usuario y el catálogo de productos. Los usuarios de demostración (`admin`, `jefe`, `carlos`, `laura`, `sofia`; contraseña `password`) se crean aparte con `php artisan db:seed --class="Database\Seeders\Pruebas\DemoUsersSeeder"`. Las E2E usan su propia base (`shuri_e2e`) con las cuentas `e2e.*` del `E2eSeeder`, así nunca tocan la base de desarrollo.

## 5. Criterios de entrada y salida

**Criterios de entrada** (para empezar a probar una funcionalidad):
- Está en un Pull Request hacia `develop` con la plantilla completa.
- La migración corre desde cero (`php artisan migrate:fresh --seed`) sin errores.
- El endpoint está documentado en [`docs/api/endpoints.md`](../api/endpoints.md).
- El frontend compila (`ng build`).

**Criterios de salida** (para liberar una versión):
- El **100 % de las pruebas automáticas pasan** y el CI está en verde en `main`.
- Los casos de prueba **críticos y altos** están en estado *Aprobado*.
- **0 defectos abiertos** de severidad crítica o alta en el [registro de defectos](registro-de-defectos.md).
- El checklist de liberación está completo ([proceso de liberación](../release/proceso-de-release.md)).

## 6. Criterios de aceptación

**Por funcionalidad** (Definition of Done):
1. Cada endpoint nuevo tiene al menos una prueba del caso correcto, una de validación y una de permisos.
2. `php artisan test` pasa al 100 %.
3. `ng build` compila sin errores.
4. El flujo se probó en la pantalla con el rol correspondiente.
5. El Pull Request pasa el CI y lo aprueba la líder del proyecto.

**Metas de calidad:**

| Criterio | Meta |
|---|---|
| Pruebas automáticas del backend | 100 % aprobadas |
| Cobertura de código del backend (líneas) | ≥ 70 % en `app/Services` y `app/Http/Controllers` |
| Pruebas unitarias del frontend | Servicios de acceso, guards e interceptor cubiertos |
| Flujos E2E críticos | Login con MFA, recuperación, acceso por rol, venta y orden completa: 100 % aprobados |
| Seguridad | Ninguna ruta privada accesible sin token o sin permiso; ninguna contraseña en texto plano |
| Rendimiento (RNF-02) | Respuesta < 2 s con 50 peticiones concurrentes en consulta de folio |
| Diseño adaptativo (RNF-03) | Sin desbordes entre 360 px y 1920 px |

## 7. Responsables

| Integrante | Responsabilidades |
|---|---|
| **Diana Ochoa** (Líder / QA) | Elabora y mantiene este plan y los casos de prueba. Clasifica la severidad de los defectos, revisa cada PR, verifica que el CI esté en verde antes de combinar, valida los flujos completos y aprueba la liberación |
| **Brisa Luna** (Backend / DBA) | Escribe las pruebas de la API y de la base de datos, las pruebas de seguridad y las manuales de integración. Mantiene el CI y el registro de defectos del backend |
| **Félix Martínez** (Frontend / UX-UI) | Prueba las pantallas contra el prototipo y en celular. Escribe las pruebas unitarias de Angular y las pruebas E2E |
| **Todo el equipo** | Registrar cada defecto encontrado como Issue con la plantilla **🐞 Bug** |

## 8. Gestión de defectos

1. **Registro:** quien encuentra el error abre una Issue con la plantilla **🐞 Bug** (`.github/ISSUE_TEMPLATE/bug.yml`): descripción, pasos para reproducir, resultado esperado y obtenido, severidad y evidencia.
2. **Clasificación:** Diana confirma la severidad y lo asigna.
3. **Corrección:** rama `fix/<modulo>-<descripcion>` desde `develop`, commit `fix(<modulo>): …` y, siempre que se pueda, una prueba automática que reproduzca el defecto.
4. **Verificación:** el CI debe pasar y quien revisa el PR confirma que el defecto ya no ocurre.
5. **Cierre:** el PR incluye `Closes #número`; el defecto se agrega al [registro de defectos](registro-de-defectos.md) con la prueba que lo cubre.

| Severidad | Definición | Tiempo de atención |
|---|---|---|
| 🔴 **Crítica** | Bloquea el sistema, pierde datos o dinero, o expone información | Inmediato; bloquea la liberación |
| 🟠 **Alta** | Dato o importe incorrecto, o una funcionalidad del MVP no funciona | En el mismo sprint; bloquea la liberación |
| 🟡 **Media** | Flujo afectado con salida alterna | En el sprint actual |
| 🟢 **Baja** | Detalle visual o de configuración | Cuando haya capacidad |

## 9. Ejecución y evidencias

```bash
# Backend (necesita la base shuri_test y las credenciales en .env)
cd backend
php artisan test                      # todas
php artisan test --filter=PosTest     # un archivo
php artisan test --coverage           # con cobertura (requiere PCOV o Xdebug)

# Frontend
cd frontend
npx ng build
npx ng test --watch=false --browsers=ChromeHeadless --code-coverage

# End-to-end (necesita MySQL encendido; crea y llena la base shuri_e2e)
npm run e2e                           # rápido, sin ver el navegador
npm run e2e:ver                       # modo presentación: navegador visible y pausa de 0.8 s entre acciones
npm run e2e:reporte                   # abre el reporte de la última corrida

# Formato del backend
cd ../backend
vendor/bin/pint --test
```

> No cerrar la terminal ni presionar Ctrl+C mientras corren las E2E: el reporte solo muestra las que alcanzaron a correr y `test-results/.last-run.json` queda como `"interrupted"`. Las pruebas marcadas como **flaky** fallaron el primer intento por lentitud del servidor local y pasaron en el reintento.

| Evidencia | Dónde |
|---|---|
| Resultado de cada ejecución del CI | Pestaña [Actions](https://github.com/dianaaochoa/SHURI-Sistema-Gestion/actions) del repositorio |
| Reporte de cobertura del frontend | Artefacto de cada ejecución del CI |
| Resultados por fecha | [Portada de pruebas](README.md#resultados) |

## 10. Estado actual (1 dic 2026)

| Tipo | Estado | Resultado |
|---|---|---|
| Backend: unitarias + integración (API + BD) | ✅ Implementadas | **329 pruebas aprobadas, 1,869 verificaciones** |
| Formato del código PHP | ✅ En el CI | `pint --test` sin problemas (BUG-22 cerrado) |
| Seguridad | ✅ Implementadas | Controles documentados en [pruebas-de-seguridad.md](pruebas-de-seguridad.md), con su prueba automática o revisión de código |
| Integración continua | ✅ Implementada | GitHub Actions: backend (Pint + PHPUnit con MySQL), frontend (build + Karma) y E2E (Playwright) |
| Manuales de integración por rol | ✅ Ejecutadas | CPM-01 a CPM-06 en local y CPM-07 en producción |
| Frontend unitarias | ✅ Implementadas | **121 de 121** · cobertura global 28.2 % de líneas (70–100 % en acceso, token, errores, interceptores, permisos, QR, Excel y conversión de órdenes) |
| E2E | ✅ Implementadas | **18 de 18** con base propia `shuri_e2e`; CP-E2E-03 en una sola prueba sigue pendiente (cubierto por partes) |
| Cobertura del backend | ⏳ Pendiente | Requiere PCOV o Xdebug |

## 11. Calendario

| Actividad | Responsable | Fecha objetivo |
|---|---|---|
| Plan de pruebas, casos de prueba y registro de defectos | Diana, Brisa | 24 nov ✅ |
| GitHub Actions (backend + frontend) | Brisa | 24 nov ✅ |
| Pruebas de seguridad documentadas (OWASP) | Brisa | 24 nov ✅ |
| Pruebas unitarias del frontend | Félix | 2 dic ✅ (30 nov, 66 pruebas) |
| Pruebas E2E con Playwright | Félix | 4 dic ✅ (1 dic, 9 de 9; CP-E2E-03 pendiente) |
| Despliegue en producción con HTTPS | Brisa | 3 dic ✅ (1 dic: Vercel + Render + Aiven + Brevo) |
| E2E con base propia en el CI, Pint en el CI | Brisa | 1 dic ✅ |
| Ejecución completa, reporte de cobertura y liberación `v1.0.0` | Todo el equipo | 5 dic |

## 12. Riesgos de las pruebas

| Riesgo | Mitigación |
|---|---|
| Las pruebas E2E dependen de un ambiente con frontend, API y BD | `npm run e2e` crea su propia base (`shuri_e2e`) y levanta la API y el frontend; en el CI corren con MySQL en contenedor |
| Sin servidor de correo, no se puede probar el MFA de punta a punta | En pruebas se lee el código del registro (`MAIL_MAILER=log`); en producción se usa Brevo |
| Diferencias entre MySQL local y el de producción | Las pruebas automáticas corren contra MySQL 8, igual que producción |
| El plan gratuito de Render apaga la API sin uso | Despertar la API antes de las pruebas E2E sobre staging |
