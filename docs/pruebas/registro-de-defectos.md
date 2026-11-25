# 🐞 Registro de defectos · SHURI

Defectos encontrados durante la integración del frontend con la API (Sprint 4). Cada uno tiene su severidad, pasos para reproducirlo, causa, resolución y la prueba que evita que regrese.

**Severidad:** 🔴 Crítica (pérdida de datos o de dinero, sistema detenido) · 🟠 Alta (dato o importe incorrecto) · 🟡 Media (flujo afectado con salida alterna) · 🟢 Baja (visual o de configuración)

**Estado:** ✅ Resuelto · 🔄 En curso · ⏳ Abierto · 🚫 No se corrige (aceptado)

## Resumen

| Severidad | Total | Resueltos | Abiertos |
|---|---:|---:|---:|
| 🔴 Crítica | 0 | 0 | 0 |
| 🟠 Alta | 3 | 3 | 0 |
| 🟡 Media | 6 | 6 | 0 |
| 🟢 Baja | 5 | 3 | 2 |
| **Total** | **14** | **12** | **2** |

---

## Defectos

| ID | Módulo | Descripción | Severidad | Pasos para reproducir | Causa | Resolución | Prueba que lo cubre | Estado |
|---|---|---|---|---|---|---|---|---|
| BUG-01 | Cotización (J3, P2) | Al aprobar un **presupuesto adicional**, el costo de la orden se reemplazaba por el del adicional en lugar de sumarse. | 🟠 Alta | 1. Orden en reparación con presupuesto de $1,000. 2. El técnico reporta daño adicional; el jefe cotiza $500. 3. El cliente aprueba. 4. Ver el total de la orden. | `QuoteService::respond()` escribía el costo del adicional sobre el de la orden. | Los adicionales aprobados se suman al costo de mano de obra y refacciones; uno rechazado conserva la reparación original. | `QuoteTest::approved_additional_is_added_and_a_rejected_one_keeps_the_repair` | ✅ |
| BUG-02 | Estadísticas (C9, AD1) | Las **entregas de equipos se contaban dos veces**: como venta de mostrador y como reparación. | 🟠 Alta | 1. Entregar un equipo cobrando $300. 2. Abrir Estadísticas. 3. Mostrador y reparaciones suman $600. | El cobro de la entrega es una venta (`GET /sales`) y también se sumaba desde la orden entregada. | Los totales salen de la vista `v_daily_revenue`, separando mostrador de reparaciones; en el detalle, una venta ligada a una orden cuenta solo como reparación. | `ReportTest::daily_revenue_splits_counter_sales_from_repairs` | ✅ |
| BUG-03 | Compras (C7.6) | Cuando caja **pagaba en efectivo al recibir** la mercancía, la compra seguía como cuenta por pagar y el corte no descontaba el efectivo. | 🟠 Alta | 1. Registrar una entrada con pago en efectivo. 2. Abrir Proveedores (admin): aparece como deuda. 3. El corte de caja no muestra el pago. | La API solo permitía pagar compras al administrador (`suppliers.manage`). | Opción `pay_cash` al recibir: la compra y el pago se guardan en la misma transacción y el pago sale del turno de la cajera. Sin turno abierto no se guarda nada. | `PurchaseTest::cashier_pays_cash_on_reception_from_her_shift` | ✅ |
| BUG-04 | Órdenes (C4) | Las **notas internas aparecían duplicadas** en el historial de la orden. | 🟡 Media | 1. El jefe agrega una nota interna. 2. Abrir el detalle de la orden: la nota sale dos veces. | El historial juntaba las notas y la bitácora, y la nota también se guarda en la bitácora. | El historial filtra las entradas de tipo nota no visibles al cliente. | Revisión manual (CPM-02) | ✅ |
| BUG-05 | Cotización (J3) | Órdenes que el técnico marcó **sin reparación** aparecían en "Por cotizar" antes de que el jefe lo confirmara. | 🟡 Media | 1. Técnico diagnostica "sin reparación". 2. Abrir Por cotizar. | La lista no distinguía los diagnósticos sin reparación pendientes de confirmar. | Se excluyen de "Por cotizar" hasta que el jefe confirme; se agregaron `confirm-no-repair` y `return-to-technician`. | `QuoteTest::head_confirms_no_repair_without_charging_the_inspection`, `head_returns_a_no_repair_report_to_the_technician` | ✅ |
| BUG-06 | Taller (J3, T3) | El jefe **no podía regresar al técnico** un diagnóstico "sin reparación". | 🟡 Media | 1. Diagnóstico sin reparación. 2. Jefe pulsa "Regresar al técnico": error de transición. | La máquina de estados no tenía la transición `NOT_REPAIRABLE → DIAGNOSING`. | Se agregó la transición en `OrderStatusFlow`. | `QuoteTest::head_returns_a_no_repair_report_to_the_technician` | ✅ |
| BUG-07 | Tablero (J2) | Las órdenes **sin técnico no se marcaban como "Por asignar"**. | 🟡 Media | 1. Recibir una orden. 2. Abrir el tablero con la API: no aparece en "Por asignar". | Las pantallas comparan el técnico "Por asignar" por referencia de objeto y el mapeo de la API creaba un objeto nuevo. | `POR_ASIGNAR` se define una sola vez en `ordenes.api.ts` y el mapeo reutiliza ese mismo objeto. | Revisión manual (CPM-03) | ✅ |
| BUG-08 | Seeders | Al probar con el seeder de pruebas, **no había productos ni categorías** en la BD. | 🟡 Media | 1. `php artisan db:seed --class=PruebasSeeder`. 2. Abrir Inventario: vacío. | El seeder de pruebas solo creaba el administrador. | `ProductosPruebaSeeder`: agrega categorías y 8 productos con entrada de inventario, sin borrar datos (se puede correr varias veces). | Revisión manual | ✅ |
| BUG-09 | Estadísticas (C9) | Con la API, las estadísticas **seguían sumando el historial de prueba**. | 🟡 Media | 1. Entrar con un usuario real. 2. Abrir Estadísticas: aparecen ventas de meses sin datos reales. | `EstadisticasService` siempre partía de `historialDemo()`. | Con la API ya no se usa el historial de prueba. | `ReportTest::daily_revenue_splits_counter_sales_from_repairs` | ✅ |
| BUG-10 | Ventas y utilidad (AD2) | Se sumaba un **descuento simulado de 1.7 %** a los descuentos reales. | 🟢 Baja | 1. Abrir Ventas y utilidad con la API. 2. El total de descuentos no coincide con las ventas. | Cálculo de prueba para los días del historial simulado. | Con la API solo cuentan los descuentos reales. | Revisión manual (CPM-05) | ✅ |
| BUG-11 | Mensajes (J11) | Al abrir una conversación desde un enlace (`?folio=`) **no se cargaban sus mensajes**. | 🟢 Baja | 1. Desde Inicio del jefe, pulsar "Responder" en un mensaje. 2. La conversación se abre vacía. | La conversación se abría antes de que llegara la bandeja de la API. | Al llegar la bandeja se cargan los mensajes de la conversación abierta. | Revisión manual (CPM-03) | ✅ |
| BUG-12 | Configuración del proyecto | VS Code marcaba **2 errores en `tsconfig.json`** (`rootDir` y `moduleResolution=node10`). | 🟢 Baja | 1. Abrir `frontend/tsconfig.json` en VS Code. | El editor usa TypeScript 6, que pide `rootDir` explícito y declara obsoleto `moduleResolution: node`. | `rootDir: ./src` y `moduleResolution: bundler` (compatibles con TypeScript 5.4 del proyecto). | `ng build` en el CI | ✅ |
| BUG-13 | Calidad de código | **Laravel Pint marca 55 archivos** existentes (modelos, migraciones y configuración) con detalles de formato. | 🟢 Baja | 1. `vendor/bin/pint --test`. | Archivos generados antes de usar Pint en el flujo de trabajo. | Pendiente: aplicar `vendor/bin/pint` en un commit de solo formato y después agregar `pint --test` al CI. | — | ⏳ |
| BUG-14 | Rendimiento del frontend | El **paquete inicial pesa 598 kB**, sobre el presupuesto recomendado de 500 kB. | 🟢 Baja | 1. `ng build`: aviso de presupuesto. | Servicios que se cargan al entrar (configuración, notificaciones). | Pendiente: cargar bajo demanda los servicios que solo usa un rol. No bloquea la compilación (el límite de error es 1 MB). | `ng build` en el CI | ⏳ |

---

## Proceso de gestión de defectos

1. **Registro:** quien encuentra el defecto lo agrega a esta tabla (o como *Issue* en GitHub con la etiqueta `bug`), con los pasos para reproducirlo.
2. **Clasificación:** se asigna la severidad. Crítica y Alta se corrigen en el mismo sprint y bloquean la liberación.
3. **Corrección:** rama `fix/<modulo>-<descripcion>` desde `develop`, con commit `fix(<modulo>): …` y, siempre que se pueda, una prueba automatizada que reproduzca el defecto.
4. **Verificación:** el CI debe pasar y quien revisa el Pull Request confirma que el defecto ya no ocurre.
5. **Cierre:** se marca como ✅ Resuelto con la prueba que lo cubre.
