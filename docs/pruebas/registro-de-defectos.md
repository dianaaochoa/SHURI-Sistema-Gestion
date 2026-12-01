# 🐞 Registro de defectos · SHURI

Registro de los errores encontrados durante el desarrollo, la integración y las pruebas, con su severidad, cómo reproducirlos, su causa, su resolución y la prueba que evita que regresen. El proceso está en el [plan de pruebas §8](plan-de-pruebas.md#8-gestión-de-defectos).

Cada defecto nuevo se registra como **Issue** con la plantilla **🐞 Bug** y la etiqueta `bug`, y se cierra con el Pull Request que lo corrige (`Closes #número`).

**Severidad:** 🔴 Crítica (pérdida de datos o de dinero, sistema detenido) · 🟠 Alta (dato o importe incorrecto, o una funcionalidad del MVP no funciona) · 🟡 Media (flujo afectado con salida alterna) · 🟢 Baja (visual o de configuración)

**Estado:** ✅ Resuelto · 🔄 En curso · ⏳ Abierto · 🚫 No se corrige (aceptado)

## Resumen

| Severidad | Total | Resueltos | Abiertos |
|---|---:|---:|---:|
| 🔴 Crítica | 0 | 0 | 0 |
| 🟠 Alta | 8 | 8 | 0 |
| 🟡 Media | 9 | 9 | 0 |
| 🟢 Baja | 8 | 4 | 4 |
| **Total** | **25** | **21** | **4** |

| Grupo | Defectos | Registró |
|---|---|---|
| Repositorio, base de datos e integración de ramas | BUG-01 a BUG-09 | Diana (revisión de PR y ramas), Brisa y Félix |
| Integración del frontend con la API (Sprint 4) | BUG-10 a BUG-23 | Brisa |
| Pruebas del frontend: E2E y diseño adaptativo | BUG-24 y BUG-25 | Félix |

---

## 1. Repositorio, base de datos e integración de ramas

| ID | Defecto | Módulo | Severidad | Detectado | Estado | Corrección |
|---|---|---|---|---|---|---|
| BUG-01 | Conflicto en el README al integrar la rama de backend | Repositorio | 🟡 Media | 20 oct | ✅ Resuelto | PR #3 |
| BUG-02 | `migrate:fresh` falla por procedimiento almacenado duplicado | Base de datos | 🟠 Alta | 9 nov | ✅ Resuelto | `82f6202` |
| BUG-03 | No se puede cerrar el turno si el conteo es menor al fondo | Caja | 🟠 Alta | 9 nov | ✅ Resuelto | `d617c92` |
| BUG-04 | Título del login en blanco y estilos que se mezclan entre pantallas | Frontend | 🟡 Media | 10 nov | ✅ Resuelto | `4be629f` |
| BUG-05 | 5 tablas del código sin documentar en el diccionario de datos | Documentación | 🟡 Media | 17 nov | ✅ Resuelto | `540bffc` |
| BUG-06 | No se muestra el saldo de los equipos en abandono al entregarlos | Taller | 🟠 Alta | 16 nov | ✅ Resuelto | `4e15c46` |
| BUG-07 | Conflictos entre las ramas de backend y frontend en las pantallas de acceso | Integración | 🟠 Alta | 23 nov | ✅ Resuelto | `31ca27e` (PR #32) |
| BUG-08 | 41 avisos de tamaño de estilos al compilar el frontend | Frontend | 🟢 Baja | 17 nov | ✅ Resuelto | `b6d6d69` |
| BUG-09 | El PR #32 de Félix y la integración de Brisa chocan en 5 archivos | Integración | 🟠 Alta | 29 nov | ✅ Resuelto | Rama `feature/integracion-completa` (`e68f69c`) |

### Detalle de BUG-01 a BUG-09

### BUG-01 · Conflicto en el README al integrar la rama de backend
| | |
|---|---|
| **Severidad** | 🟡 Media |
| **Detectado por / fecha** | Diana · 20 oct 2026 |
| **Descripción** | El PR #2 (`feature/backend` → `main`) no se podía combinar porque `feature/backend` se creó antes de un cambio al `README.md` en `main`. |
| **Pasos para reproducir** | 1. Abrir el PR #2. 2. GitHub indica "This branch has conflicts". |
| **Resultado esperado** | Combinación sin conflictos. |
| **Resultado obtenido** | Conflicto de contenido en `README.md`. |
| **Resolución** | Se integró `feature/backend` en `feature/docs-architecture` y se resolvió el conflicto conservando el DER y el diccionario de Brisa dentro del README completo. Entró con el PR #3, y los PR #1 y #2 se marcaron como combinados. |
| **Estado** | ✅ Resuelto |

### BUG-02 · `migrate:fresh` falla por procedimiento almacenado duplicado
| | |
|---|---|
| **Severidad** | 🟠 Alta: impedía recrear la base de datos y correr las pruebas desde cero |
| **Detectado por / fecha** | Brisa · 9 nov 2026 |
| **Descripción** | `migrate:fresh` borra tablas y vistas, pero no los procedimientos almacenados. Al recrear la base, `sp_process_storage` fallaba con *"already exists"*. |
| **Pasos para reproducir** | 1. `php artisan migrate --seed`. 2. `php artisan migrate:fresh --seed`. |
| **Resultado esperado** | La base se recrea completa. |
| **Resultado obtenido** | Error: el procedimiento ya existe. |
| **Resolución** | Se agregó `DROP PROCEDURE IF EXISTS` antes de crearlo. Las pruebas automáticas recrean la base en cada ejecución, lo que evita que vuelva a pasar. |
| **Estado** | ✅ Resuelto en `82f6202` |

### BUG-03 · No se puede cerrar el turno si el conteo es menor al fondo
| | |
|---|---|
| **Severidad** | 🟠 Alta: bloqueaba el corte de caja |
| **Detectado por / fecha** | Félix · 9 nov 2026 |
| **Descripción** | El fondo que se queda en caja estaba fijo en $1,000. Si se contaba menos, el cierre se rechazaba con un error poco visible. |
| **Pasos para reproducir** | 1. Abrir turno. 2. Ir al corte (C10.4). 3. Contar menos de $1,000. 4. Intentar cerrar. |
| **Resultado esperado** | Se permite cerrar indicando lo que falta. |
| **Resultado obtenido** | El cierre se rechazaba sin explicación clara. |
| **Resolución** | El fondo sigue al conteo hasta que la cajera lo escribe, y lo que falta para cerrar se muestra junto al botón. |
| **Estado** | ✅ Resuelto en `d617c92` |

### BUG-04 · Título del login en blanco y estilos que se mezclan entre pantallas
| | |
|---|---|
| **Severidad** | 🟡 Media |
| **Detectado por / fecha** | Félix · 10 nov 2026 |
| **Descripción** | Algunas clases de CSS de una pantalla afectaban a otras: el título del login salía en blanco, las tarjetas del tablero heredaban sombras y, a 360 px, el selector de periodo de Ventas se salía de la pantalla. |
| **Pasos para reproducir** | 1. Abrir el login. 2. Abrir Ventas en un celular de 360 px. |
| **Resultado esperado** | Cada pantalla igual a Figma, sin desbordes. |
| **Resultado obtenido** | Título invisible y selector fuera de la pantalla. |
| **Resolución** | Se renombraron las clases en conflicto (`.portada`, `.fuerza`, `.tarjeta-orden`, `.tarjeta-tecnico`) y se ajustó el selector para 360 px. |
| **Estado** | ✅ Resuelto en `4be629f` |

### BUG-05 · 5 tablas del código sin documentar en el diccionario de datos
| | |
|---|---|
| **Severidad** | 🟡 Media: inconsistencia entre la documentación y la base de datos |
| **Detectado por / fecha** | Diana (revisión de la rama de backend) · 17 nov 2026 |
| **Descripción** | `labor_levels`, `message_templates`, `quick_replies`, `role_substitutions` y `two_factor_challenges` existían en las migraciones, pero no en el diccionario. |
| **Pasos para reproducir** | Comparar las tablas de `backend/database/migrations` con las de `backend/README.md`. |
| **Resultado esperado** | Las 56 tablas documentadas. |
| **Resultado obtenido** | 51 de 56 documentadas. |
| **Resolución** | Se completó el diccionario. |
| **Estado** | ✅ Resuelto en `540bffc` |

### BUG-06 · No se muestra el saldo de los equipos en abandono al entregarlos
| | |
|---|---|
| **Severidad** | 🟠 Alta: no se podía cobrar el almacenaje al entregar |
| **Detectado por / fecha** | Brisa · 16 nov 2026 |
| **Descripción** | Cuando la configuración permite entregar equipos en abandono, la consulta de la orden no devolvía el saldo pendiente. |
| **Pasos para reproducir** | 1. Orden en abandono con entrega permitida. 2. Consultar su saldo para entregarla. |
| **Resultado esperado** | Saldo con el cargo de almacenaje. |
| **Resultado obtenido** | Sin saldo. |
| **Resolución** | `ServiceOrderResource` calculaba el saldo solo para los estados entregables fijos. Ahora usa los estados entregables de `StorageService`, que incluyen el abandono cuando la configuración lo permite. **Pendiente:** agregar una prueba automática que cubra este caso. |
| **Estado** | ✅ Resuelto en `4e15c46` |

### BUG-07 · Conflictos entre las ramas de backend y frontend en las pantallas de acceso
| | |
|---|---|
| **Severidad** | 🟠 Alta: impedía integrar la conexión con la API |
| **Detectado por / fecha** | Diana (revisión de ramas) · 23 nov 2026 |
| **Descripción** | Brisa (integración con la API) y Félix (preguntas de seguridad) modificaron los mismos 4 archivos: `auth.service.ts`, `iniciar-sesion.component.ts` y `olvide-contrasena.component.{html,ts}`. |
| **Pasos para reproducir** | `git merge-tree origin/feature/backend origin/feature/frontend-ui` muestra conflicto en los 4 archivos. |
| **Resultado esperado** | Las dos ramas se combinan sin perder trabajo. |
| **Resultado obtenido** | Conflicto de contenido. |
| **Resolución** | Félix integró `feature/backend` en `feature/frontend-ui` conservando la conexión a la API de Brisa y su diseño. Se verificó: `ng build` sin errores y 269 pruebas del backend aprobadas. |
| **Estado** | ✅ Resuelto en `31ca27e` (PR #32) |

### BUG-08 · 41 avisos de tamaño de estilos al compilar el frontend
| | |
|---|---|
| **Severidad** | 🟢 Baja: no afectaba el funcionamiento |
| **Detectado por / fecha** | Diana (revisión de la rama de frontend) · 17 nov 2026 |
| **Descripción** | `ng build` mostraba 41 avisos de que varios archivos de estilos superaban el presupuesto de 2 KB. |
| **Pasos para reproducir** | `cd frontend && ng build`. |
| **Resultado esperado** | Compilación sin avisos. |
| **Resultado obtenido** | 41 avisos. |
| **Resolución** | Limpieza y optimización del frontend; el paquete inicial bajó a 446 KB. |
| **Estado** | ✅ Resuelto en `b6d6d69`: `ng build` con 0 avisos |

### BUG-09 · El PR #32 de Félix y la integración de Brisa chocan en 5 archivos
| | |
|---|---|
| **Severidad** | 🟠 Alta: impedía subir la integración completa a `main` |
| **Detectado por / fecha** | Diana (revisión antes de liberar) · 29 nov 2026 |
| **Descripción** | Brisa siguió integrando en `feature/backend` (27 commits del 20 al 23 nov) y fusionó el trabajo de Félix hasta `2fe5f86`. Mientras, Félix resolvió en el PR #32 (`31ca27e`) los conflictos con una versión **anterior** del backend. Las dos ramas reorganizaron de forma distinta las preguntas de seguridad y su pantalla. |
| **Pasos para reproducir** | `git merge-tree origin/feature/backend origin/feature/frontend-ui` → conflicto en `auth.service.ts`, `app.routes.ts`, `portal.service.ts`, `elegir-pregunta.component.ts` y `perfil.component.ts` (7 bloques). |
| **Resultado esperado** | Combinar todo el trabajo sin perder la conexión con la API ni la limpieza del frontend. |
| **Resultado obtenido** | Conflicto de contenido; el segundo PR no podía combinarse. |
| **Resolución** | Se analizó qué faltaba en cada rama: la rama de Brisa ya incluía todo el trabajo de Félix salvo dos commits. `31ca27e` resolvía conflictos contra un backend ya obsoleto, así que se descartó, y la limpieza de rendimiento `b6d6d69` se aplicó con *cherry-pick* sobre la rama de Brisa, **conservando a Félix como autor**. Se verificó: `ng build` sin errores ni avisos, **299 pruebas del backend aprobadas** y `migrate:fresh --seed` sin errores. El PR #32 se cerró como reemplazado. |
| **Estado** | ✅ Resuelto en la rama `feature/integracion-completa` (`e68f69c`) |
| **Prevención** | Antes de abrir un PR, actualizar la rama con `develop` y avisar al equipo qué archivos se están modificando. |

---

---

## 2. Integración del frontend con la API

| ID | Módulo | Descripción | Severidad | Pasos para reproducir | Causa | Resolución | Prueba que lo cubre | Estado |
|---|---|---|---|---|---|---|---|---|
| BUG-10 | Cotización (J3, P2) | Al aprobar un **presupuesto adicional**, el costo de la orden se reemplazaba por el del adicional en lugar de sumarse. | 🟠 Alta | 1. Orden en reparación con presupuesto de $1,000. 2. El técnico reporta daño adicional; el jefe cotiza $500. 3. El cliente aprueba. 4. Ver el total de la orden. | `QuoteService::respond()` escribía el costo del adicional sobre el de la orden. | Los adicionales aprobados se suman al costo de mano de obra y refacciones; uno rechazado conserva la reparación original. | `QuoteTest::approved_additional_is_added_and_a_rejected_one_keeps_the_repair` | ✅ |
| BUG-11 | Estadísticas (C9, AD1) | Las **entregas de equipos se contaban dos veces**: como venta de mostrador y como reparación. | 🟠 Alta | 1. Entregar un equipo cobrando $300. 2. Abrir Estadísticas. 3. Mostrador y reparaciones suman $600. | El cobro de la entrega es una venta (`GET /sales`) y también se sumaba desde la orden entregada. | Los totales salen de la vista `v_daily_revenue`, separando mostrador de reparaciones; en el detalle, una venta ligada a una orden cuenta solo como reparación. | `ReportTest::daily_revenue_splits_counter_sales_from_repairs` | ✅ |
| BUG-12 | Compras (C7.6) | Cuando caja **pagaba en efectivo al recibir** la mercancía, la compra seguía como cuenta por pagar y el corte no descontaba el efectivo. | 🟠 Alta | 1. Registrar una entrada con pago en efectivo. 2. Abrir Proveedores (admin): aparece como deuda. 3. El corte de caja no muestra el pago. | La API solo permitía pagar compras al administrador (`suppliers.manage`). | Opción `pay_cash` al recibir: la compra y el pago se guardan en la misma transacción y el pago sale del turno de la cajera. Sin turno abierto no se guarda nada. | `PurchaseTest::cashier_pays_cash_on_reception_from_her_shift` | ✅ |
| BUG-13 | Órdenes (C4) | Las **notas internas aparecían duplicadas** en el historial de la orden. | 🟡 Media | 1. El jefe agrega una nota interna. 2. Abrir el detalle de la orden: la nota sale dos veces. | El historial juntaba las notas y la bitácora, y la nota también se guarda en la bitácora. | El historial filtra las entradas de tipo nota no visibles al cliente. | Revisión manual (CPM-02) | ✅ |
| BUG-14 | Cotización (J3) | Órdenes que el técnico marcó **sin reparación** aparecían en "Por cotizar" antes de que el jefe lo confirmara. | 🟡 Media | 1. Técnico diagnostica "sin reparación". 2. Abrir Por cotizar. | La lista no distinguía los diagnósticos sin reparación pendientes de confirmar. | Se excluyen de "Por cotizar" hasta que el jefe confirme; se agregaron `confirm-no-repair` y `return-to-technician`. | `QuoteTest::head_confirms_no_repair_without_charging_the_inspection`, `head_returns_a_no_repair_report_to_the_technician` | ✅ |
| BUG-15 | Taller (J3, T3) | El jefe **no podía regresar al técnico** un diagnóstico "sin reparación". | 🟡 Media | 1. Diagnóstico sin reparación. 2. Jefe pulsa "Regresar al técnico": error de transición. | La máquina de estados no tenía la transición `NOT_REPAIRABLE → DIAGNOSING`. | Se agregó la transición en `OrderStatusFlow`. | `QuoteTest::head_returns_a_no_repair_report_to_the_technician` | ✅ |
| BUG-16 | Tablero (J2) | Las órdenes **sin técnico no se marcaban como "Por asignar"**. | 🟡 Media | 1. Recibir una orden. 2. Abrir el tablero con la API: no aparece en "Por asignar". | Las pantallas comparan el técnico "Por asignar" por referencia de objeto y el mapeo de la API creaba un objeto nuevo. | `POR_ASIGNAR` se define una sola vez en `ordenes.api.ts` y el mapeo reutiliza ese mismo objeto. | Revisión manual (CPM-03) | ✅ |
| BUG-17 | Seeders | Al probar con el seeder de pruebas, **no había productos ni categorías** en la BD. | 🟡 Media | 1. `php artisan db:seed --class=PruebasSeeder`. 2. Abrir Inventario: vacío. | El seeder de pruebas solo creaba el administrador. | `ProductosPruebaSeeder`: agrega categorías y 8 productos con entrada de inventario, sin borrar datos (se puede correr varias veces). | Revisión manual | ✅ |
| BUG-18 | Estadísticas (C9) | Con la API, las estadísticas **seguían sumando el historial de prueba**. | 🟡 Media | 1. Entrar con un usuario real. 2. Abrir Estadísticas: aparecen ventas de meses sin datos reales. | `EstadisticasService` siempre partía de `historialDemo()`. | Con la API ya no se usa el historial de prueba. | `ReportTest::daily_revenue_splits_counter_sales_from_repairs` | ✅ |
| BUG-19 | Ventas y utilidad (AD2) | Se sumaba un **descuento simulado de 1.7 %** a los descuentos reales. | 🟢 Baja | 1. Abrir Ventas y utilidad con la API. 2. El total de descuentos no coincide con las ventas. | Cálculo de prueba para los días del historial simulado. | Con la API solo cuentan los descuentos reales. | Revisión manual (CPM-05) | ✅ |
| BUG-20 | Mensajes (J11) | Al abrir una conversación desde un enlace (`?folio=`) **no se cargaban sus mensajes**. | 🟢 Baja | 1. Desde Inicio del jefe, pulsar "Responder" en un mensaje. 2. La conversación se abre vacía. | La conversación se abría antes de que llegara la bandeja de la API. | Al llegar la bandeja se cargan los mensajes de la conversación abierta. | Revisión manual (CPM-03) | ✅ |
| BUG-21 | Configuración del proyecto | VS Code marcaba **2 errores en `tsconfig.json`** (`rootDir` y `moduleResolution=node10`). | 🟢 Baja | 1. Abrir `frontend/tsconfig.json` en VS Code. | El editor usa TypeScript 6, que pide `rootDir` explícito y declara obsoleto `moduleResolution: node`. | `rootDir: ./src` y `moduleResolution: bundler` (compatibles con TypeScript 5.4 del proyecto). | `ng build` en el CI | ✅ |
| BUG-22 | Calidad de código | **Laravel Pint marca 55 archivos** existentes (modelos, migraciones y configuración) con detalles de formato. | 🟢 Baja | 1. `vendor/bin/pint --test`. | Archivos generados antes de usar Pint en el flujo de trabajo. | Pendiente: aplicar `vendor/bin/pint` en un commit de solo formato y después agregar `pint --test` al CI. | — | ⏳ |
| BUG-23 | Rendimiento del frontend | El **paquete inicial pesa 598 kB**, sobre el presupuesto recomendado de 500 kB. *(29 nov: bajó a 510.7 kB con la limpieza de Félix, BUG-08.)* | 🟢 Baja | 1. `ng build`: aviso de presupuesto. | Servicios que se cargan al entrar (configuración, notificaciones). | Pendiente: cargar bajo demanda los servicios que solo usa un rol. No bloquea la compilación (el límite de error es 1 MB). | `ng build` en el CI | ⏳ |

## 3. Pruebas del frontend (E2E y diseño adaptativo)

Encontrados por Félix al ejecutar los casos E2E y CP-UI-01 ([pruebas-frontend.md](pruebas-frontend.md)) el 30 de noviembre de 2026.

| ID | Módulo | Descripción | Severidad | Pasos para reproducir | Causa | Resolución | Prueba que lo cubre | Estado |
|---|---|---|---|---|---|---|---|---|
| BUG-24 | Recuperación (A.4) | El enlace **"Entrar con mi contraseña temporal"** abre `/iniciar-sesion?usuario=` vacío: no llena el usuario, como antes de conectar la API. | 🟢 Baja | 1. ¿Olvidaste tu contraseña? con `laura`. 2. Contestar la pregunta. 3. Pulsar "Entrar con mi contraseña temporal": el campo Usuario queda vacío. | Con la API, la pantalla ya no guarda el usuario recuperado y el enlace toma un valor vacío. | Pendiente: guardar el usuario escrito en el paso 1 y usarlo en el enlace. | CP-REC-07 (`e2e/sesiones-y-recuperacion.spec.ts`) | ⏳ |
| BUG-25 | Punto de venta (C2) | A **360 px** la barra de búsqueda sale 16 px del área de contenido y la página se puede desplazar 11 px a los lados. | 🟢 Baja | 1. Entrar como cajera. 2. Abrir Punto de venta con el ancho en 360 px. 3. Medir `scrollWidth` del contenido (`.sistema__contenido`). | `header.barra` y `div.buscador` tienen un ancho mínimo mayor que el espacio disponible en celular. | Pendiente: permitir que el buscador se encoja (`min-width: 0`) en pantallas angostas. | CP-UI-01 | ⏳ |

---

## Proceso de gestión de defectos

1. **Registro:** quien encuentra el defecto lo agrega a esta tabla (o como *Issue* en GitHub con la etiqueta `bug`), con los pasos para reproducirlo.
2. **Clasificación:** se asigna la severidad. Crítica y Alta se corrigen en el mismo sprint y bloquean la liberación.
3. **Corrección:** rama `fix/<modulo>-<descripcion>` desde `develop`, con commit `fix(<modulo>): …` y, siempre que se pueda, una prueba automatizada que reproduzca el defecto.
4. **Verificación:** el CI debe pasar y quien revisa el Pull Request confirma que el defecto ya no ocurre.
5. **Cierre:** se marca como ✅ Resuelto con la prueba que lo cubre.
