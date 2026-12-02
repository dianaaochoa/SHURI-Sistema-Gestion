# 📋 Casos de prueba · SHURI

Casos derivados del [plan de pruebas](plan-de-pruebas.md). Cada caso automatizado indica la prueba que lo ejecuta (`archivo › prueba` o `archivo::prueba`), dentro de `backend/tests/`, y se vuelve a ejecutar en cada Pull Request con GitHub Actions.

**Última ejecución:** 1 de diciembre de 2026 · `php artisan test` → **329 pruebas aprobadas (1,869 verificaciones)** · `vendor/bin/pint --test` sin problemas · `ng build` sin errores · `ng test` **121 de 121** · Playwright **18 de 18** ([§3.1](#31-pruebas-del-frontend) y [pruebas-frontend.md](pruebas-frontend.md)).

**Estados:** ✅ Aprobado · ❌ Fallido · ⏸️ Bloqueado · ⏳ Pendiente (aún no ejecutado)

**Usuarios de prueba** (`migrate:fresh --seed`): `admin` (administrador), `jefe` (jefe de técnicos), `carlos` y `laura` (técnicos), `sofia` (cajera). Contraseña: `password`.

| Sección | Contenido |
|---|---|
| [1. Casos principales](#1-casos-de-prueba-principales) | 40 casos de los flujos más importantes (CP-01 a CP-40; CP-34 a CP-40 agregados con el despliegue) |
| [2. Casos detallados por módulo](#2-casos-detallados-por-módulo) | 68 casos por módulo (CP-AUT, CP-MFA, CP-SES, CP-REC, CP-SEG, CP-TAL, CP-POS, CP-CAJ, CP-INV, CP-POR, CP-CHT, CP-E2E, CP-UI) |
| [3. Trazabilidad](#3-trazabilidad-pruebas-automatizadas-por-archivo) | Pruebas automáticas por archivo y requisitos que cubren; [3.1](#31-pruebas-del-frontend): pruebas unitarias y E2E del frontend |
| [4. Pruebas manuales](#4-pruebas-manuales-de-integración-frontend--backend) | Pruebas manuales de integración por rol (CPM-01 a CPM-06) y en producción (CPM-07) |
| [5. Resumen](#5-resumen) | Totales y última ejecución |

---

## 1. Casos de prueba principales

### 1.1 Acceso y seguridad

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Prueba automatizada |
|---|---|---|---|---|---|---|---|
| CP-01 | Inicio de sesión del personal con MFA | Usuario activo con contraseña propia; MFA activado | 1. `POST /auth/login` con usuario y contraseña. 2. Leer el código del correo. 3. `POST /auth/2fa/verify` con el código. | El paso 1 **no** entrega token, solo un reto. El paso 3 entrega el token y los permisos. | Igual al esperado | ✅ | `Auth/TwoFactorTest::password_alone_does_not_open_a_session_when_mfa_is_on`, `correct_code_opens_the_session` |
| CP-02 | Código MFA incorrecto | Reto MFA pendiente | 1. Mandar un código equivocado 5 veces. | Cada intento dice cuántos quedan; al quinto el reto se invalida. | Igual al esperado | ✅ | `Auth/TwoFactorTest::wrong_code_tells_remaining_attempts`, `challenge_is_burned_after_five_wrong_codes` |
| CP-03 | Bloqueo por intentos fallidos | Usuario activo | 1. Iniciar sesión 3 veces con contraseña incorrecta. 2. Intentar con la correcta. | Mensaje genérico (no revela si el usuario existe). Al tercer fallo la cuenta queda bloqueada hasta que el admin la desbloquee. | Igual al esperado | ✅ | `Auth/StaffAuthTest::wrong_password_returns_generic_message_and_counts_the_attempt`, `account_is_locked_after_three_failed_attempts_until_the_admin_unlocks_it` |
| CP-04 | Contraseña temporal obliga a cambiarla | Usuario recién creado por el admin | 1. Entrar con la contraseña temporal. 2. Intentar abrir el punto de venta. 3. Cambiar la contraseña. | En el paso 2 responde `403 PASSWORD_CHANGE_REQUIRED`. Tras cambiarla, se puede operar y se cierran las demás sesiones. | Igual al esperado | ✅ | `Auth/PasswordChangeTest::user_with_temporary_password_is_blocked_from_operational_routes`, `changing_password_unlocks_access_and_closes_other_sessions` |
| CP-05 | Recuperación de contraseña con pregunta secreta y correo | Usuario con pregunta secreta configurada | 1. `password/forgot` con el usuario. 2. Responder la pregunta. 3. Entrar con la contraseña temporal que llega por correo. 4. Crear contraseña nueva. | Se muestra la pregunta; con la respuesta correcta llega una contraseña temporal por correo; al entrar obliga a crear una propia. | Igual al esperado | ✅ | `Auth/PasswordRecoveryTest::full_flow_question_then_temporary_password_then_create_password` |
| CP-06 | Recuperación: respuesta incorrecta | Recuperación iniciada | 1. Responder mal 3 veces. | Se informan los intentos restantes; al tercero se cancela la recuperación. | Igual al esperado | ✅ | `Auth/PasswordRecoveryTest::wrong_answer_tells_remaining_attempts`, `three_wrong_answers_cancel_the_recovery` |
| CP-07 | Multisesión: cerrar una sesión remota | Usuario con sesión en dos equipos | 1. `GET /auth/sessions`. 2. `DELETE /auth/sessions/{id}` de la otra sesión. | La lista muestra navegador, sistema, IP y cuál es la actual. El otro equipo pierde el acceso. | Igual al esperado | ✅ | `Auth/SessionTest::user_lists_only_own_active_sessions_and_sees_which_is_current`, `user_closes_a_session_on_another_device` |
| CP-08 | Control de acceso por rol | Técnico con sesión | 1. Técnico intenta cobrar (`POST /sales`). | `403`: el técnico no tiene `pos.sell`. | Igual al esperado | ✅ | `Auth/AccessControlTest::technician_cannot_use_the_point_of_sale` |
| CP-09 | Token del cliente no entra a rutas del personal | Cliente con sesión en el portal | 1. Usar su token en `GET /service-orders`. | `403` con `code: WRONG_ACCOUNT_TYPE`: el middleware `actor:staff` lo rechaza. | Igual al esperado | ✅ | `Auth/AccessControlTest::customer_token_cannot_reach_staff_routes` |

### 1.2 Taller (flujo del MVP)

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Prueba automatizada |
|---|---|---|---|---|---|---|---|
| CP-10 | Recepción de un equipo de cliente nuevo | Cajera con turno abierto | 1. `POST /service-orders` con cliente, equipo y falla. | Folio consecutivo `OS-AAAA-NNNNN`, contraseña temporal del portal por correo, PIN del equipo guardado cifrado, registro en la bitácora. | Igual al esperado | ✅ | `Workshop/ReceptionTest::cashier_receives_a_device_of_a_new_customer`, `folios_are_consecutive`, `device_pin_is_stored_encrypted` |
| CP-11 | Recepción que falla a la mitad | Datos que provocan error después de crear el cliente | 1. Registrar la orden. | No se guarda nada (transacción revertida). | Igual al esperado | ✅ | `Workshop/ReceptionTest::nothing_is_saved_if_reception_fails_midway` |
| CP-12 | Asignación de técnico | Orden recibida | 1. Jefe: `POST /service-orders/{folio}/assign`. | La orden pasa a "Asignado", aparece en la lista del técnico y queda en la bitácora. | Igual al esperado | ✅ | `Workshop/AssignmentTest::head_assigns_a_received_order_to_a_technician` |
| CP-13 | Un técnico no trabaja dos órdenes a la vez | Técnico con cronómetro corriendo | 1. Iniciar una segunda orden. | Se rechaza: solo una orden activa por técnico (índice único en la BD). | Igual al esperado | ✅ | `Workshop/WorkbenchTest::a_technician_cannot_work_on_two_orders_at_the_same_time` |
| CP-14 | Cotización y aprobación desde el portal | Diagnóstico enviado por el técnico | 1. Jefe cotiza y envía. 2. Cliente aprueba en el portal. | La orden pasa a "En reparación"; el técnico la ve en su banco. | Igual al esperado | ✅ | `Workshop/QuoteTest::head_prices_and_sends_the_quote_with_catalog_prices`, `customer_approves_from_the_portal_and_the_order_goes_to_repair` |
| CP-15 | Cliente rechaza el presupuesto | Presupuesto enviado | 1. Cliente rechaza. | Solo se cobra la revisión; el equipo regresa a mostrador. | Igual al esperado | ✅ | `Workshop/QuoteTest::customer_rejects_and_only_the_inspection_is_charged` |
| CP-16 | Daño adicional durante la reparación | Orden en reparación | 1. Técnico reporta daño adicional. 2. Cliente aprueba. | Se crea un presupuesto adicional; al aprobarse **se suma** al costo de la orden. | Igual al esperado | ✅ | `Workshop/WorkbenchTest::additional_damage_leaves_an_additional_quote_and_blocks_finishing`, `Workshop/QuoteTest::approved_additional_is_added_and_a_rejected_one_keeps_the_repair` |
| CP-17 | No se pueden saltar estados | Orden recibida | 1. Intentar pasarla directo a "Listo para recoger". | Se rechaza con un mensaje legible (máquina de estados y trigger de la BD). | Igual al esperado | ✅ | `Unit/OrderStatusFlowTest::skipping_steps_is_not_allowed` |
| CP-18 | Flujo completo del MVP | BD con catálogos | Recepción → asignación → diagnóstico → cotización → aprobación → reparación → liberación → entrega y cobro → portal. | Cada paso cambia el estado correcto y el cliente lo ve en su portal. | Igual al esperado | ✅ | `Portal/PortalTest::full_mvp_flow_from_reception_to_the_customer_portal` |

### 1.3 Punto de venta, caja e inventario

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Prueba automatizada |
|---|---|---|---|---|---|---|---|
| CP-19 | Venta con efectivo, IVA y salida de stock | Turno abierto, producto con stock | 1. `POST /sales` con 2 piezas y pago en efectivo. | Ticket con IVA desglosado y cambio; el stock baja 2 y queda en el kardex. | Igual al esperado | ✅ | `Pos/PosTest::sells_products_with_cash_change_iva_and_stock_out` |
| CP-20 | Sin stock suficiente se revierte toda la venta | Producto con stock 1 | 1. Vender 3 piezas. | `422 INSUFFICIENT_STOCK`; no se guarda la venta ni el pago (RNF-04). | Igual al esperado | ✅ | `Pos/PosTest::out_of_stock_rolls_back_the_whole_sale` |
| CP-21 | Descuento mayor al permitido | Cajera con máximo 10 % | 1. Vender con 15 % sin autorización. 2. Repetir con la clave de un superior. | Paso 1: `422` en `authorization`. Paso 2: se cobra y queda en la auditoría. | Igual al esperado | ✅ | `Pos/PosTest::discount_above_the_limit_requires_a_superior_authorization` |
| CP-22 | Entrega de equipo reparado | Orden lista para recoger | 1. Cobrar el saldo en el POS. | La orden queda "Entregado" y la garantía empieza a contar. | Igual al esperado | ✅ | `Pos/PosTest::delivering_a_repaired_order_charges_the_balance_and_marks_it_delivered` |
| CP-23 | Cancelar una venta del turno abierto | Venta pagada en el turno actual | 1. `POST /sales/{folio}/cancel`. | El stock regresa y el efectivo esperado del corte baja. | Igual al esperado | ✅ | `Pos/ReturnTest::cancelling_a_sale_returns_the_stock_and_takes_it_out_of_the_cut` |
| CP-24 | Devolución con nota de crédito y uso de la nota | Venta pagada | 1. Devolver 2 piezas en nota de crédito. 2. Pagar una venta nueva con la nota y efectivo. | Nota `NC-…` con el saldo; al usarla queda aplicada y no se puede volver a usar. | Igual al esperado | ✅ | `Pos/ReturnTest::credit_note_from_a_return_pays_a_new_sale` |
| CP-25 | Corte de caja con diferencia | Turno con ventas en efectivo | 1. Cerrar declarando menos efectivo del esperado. | Se calcula el faltante y se notifica al administrador. | Igual al esperado | ✅ | `Cash/CashShiftTest::closing_with_a_difference_notifies_the_admin` |
| CP-26 | El stock nunca queda negativo | Producto con stock 2 | 1. Ajuste o salida de 3 piezas. | Se rechaza; el kardex no cambia. | Igual al esperado | ✅ | `Inventory/InventoryTest::stock_can_never_go_below_zero` |
| CP-27 | Recepción parcial de un pedido | Pedido enviado por 2 piezas | 1. Caja recibe 1. 2. Recibe la otra. | El pedido queda "Recibido en parte" y luego "Recibido"; la solicitud del técnico vuelve a "Pendiente" para que el jefe la entregue. | Igual al esperado | ✅ | `Purchasing/PurchaseTest::partial_reception_raises_stock_and_full_reception_frees_the_request` |

### 1.4 Portal, garantías y otros módulos

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Prueba automatizada |
|---|---|---|---|---|---|---|---|
| CP-28 | El cliente solo ve sus órdenes | Dos clientes con órdenes | 1. Cliente A pide el folio del cliente B. | `404`: no revela que el folio existe. | Igual al esperado | ✅ | `Portal/PortalTest::another_customers_folio_returns_404` |
| CP-29 | Garantía cubierta | Orden entregada dentro de la garantía | 1. Cliente solicita. 2. Técnico revisa. 3. Jefe dictamina "aplica". 4. Se repara y entrega. | Se entrega sin costo. | Igual al esperado | ✅ | `Workshop/WarrantyTest::covered_warranty_is_repaired_and_delivered_without_cost` |
| CP-30 | Abandono a los 90 días | Equipo listo sin recoger | 1. Correr el proceso diario. | Avisos únicos antes del plazo; a los 90 días pasa a "En Abandono". | Igual al esperado | ✅ | `Workshop/StorageTest::daily_process_sends_each_notice_once_and_abandons_after_90_days` |
| CP-31 | Chat cliente ↔ jefe | Cliente con orden | 1. Cliente escribe. 2. Jefe responde. | El jefe recibe la notificación; el cliente lee la respuesta. Los mensajes no se pueden editar ni borrar. | Igual al esperado | ✅ | `Chat/ChatTest::customer_writes_about_her_order_and_the_head_is_notified`, `messages_cannot_be_edited_or_deleted` |
| CP-32 | Factura individual (simulada) | Venta pagada | 1. `POST /invoices` con datos fiscales. | XML con estructura CFDI 4.0 y leyenda de simulación; gasta un timbre. | Igual al esperado | ✅ | `Invoicing/InvoiceTest::cashier_issues_an_individual_invoice_with_the_customer_fiscal_data`, `the_xml_has_the_cfdi_structure_and_the_simulated_legend` |
| CP-33 | Cambios de configuración quedan auditados | Administrador | 1. `PUT /settings`. 2. `GET /audit-logs`. | El cambio aparece en la bitácora con el valor anterior y el nuevo. | Igual al esperado | ✅ | `Admin/ConfigurationTest::admin_saves_settings_and_each_change_goes_to_the_audit_log` |

### 1.5 Agregados en la versión 1.0.0 (despliegue)

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Prueba automatizada |
|---|---|---|---|---|---|---|---|
| CP-34 | Las fotos de recepción las ve el técnico | Orden asignada a un técnico | 1. Cajera sube 2 fotos. 2. Técnico abre la orden. 3. Abrir el enlace de la foto sin token. 4. Abrir la foto sin firma. | Las 2 fotos aparecen; con firma abre (200), sin firma `403`. Queda en la bitácora de la orden. | Igual al esperado | ✅ | `Workshop/OrderPhotoTest::reception_photos_from_the_counter_are_seen_by_the_technician` |
| CP-35 | El técnico solo sube fotos a sus órdenes | Orden de otro técnico | 1. `POST /service-orders/{folio}/photos`. | `403`. Máximo 6 fotos de recepción; solo imágenes. | Igual al esperado | ✅ | `Workshop/OrderPhotoTest::a_technician_cannot_add_photos_to_someone_elses_order`, `reception_photos_are_limited_to_six_and_only_images_are_accepted` |
| CP-36 | Alta y desactivación de cajas | Administrador; cajera con turno abierto en Caja 01 | 1. Agregar Caja 02. 2. Desactivar Caja 01. 3. Cajera abre turno en una caja desactivada. | Caja 02 creada y disponible; Caja 01 no se desactiva con turno abierto; una caja desactivada no se puede abrir. | Igual al esperado | ✅ | `Admin/ConfigurationTest::admin_adds_a_cash_register_and_cashiers_can_open_it` y 3 más |
| CP-37 | El jefe manda una foto del avance y el cliente no puede mandar fotos | Conversación de un equipo | 1. Jefe envía foto con pie. 2. Cliente lee el chat. 3. Cliente intenta subir una foto. | El cliente ve la foto; el intento del cliente responde `404`/`403` y no se guarda nada. | Igual al esperado | ✅ | `Chat/ChatTest::the_head_sends_a_progress_photo_and_the_customer_sees_it`, `the_customer_cannot_send_photos_to_the_head` |
| CP-38 | Correo por la API de Brevo | `MAIL_MAILER=brevo` | 1. Enviar un correo con adjunto. 2. Simular una llave rechazada. | Se llama a `api.brevo.com` con la llave, remitente, destinatario y adjunto; si Brevo rechaza, se registra el error. | Igual al esperado | ✅ | `Mail/BrevoTransportTest` (2 pruebas) |
| CP-39 | Garantía pedida en el portal y recibida en caja | Orden entregada con garantía vigente | 1. El cliente pide la garantía en el portal. 2. El técnico intenta enviar su reporte. 3. La cajera recibe el equipo desde la orden. 4. El técnico envía su reporte. | 2: `422` "El equipo todavía no llega a la sucursal…". 3: se recibe la misma garantía (no se crea otra) y pasa a revisión. 4: pasa a "por dictaminar". | Igual al esperado | ✅ | `Workshop/WarrantyTest::a_portal_request_is_received_at_the_counter_and_then_the_technician_can_report` |
| CP-40 | No se registra dos veces al pulsar varias veces | Cualquier pantalla que guarda | 1. Pulsar "Registrar". 2. Mientras responde el servidor, volver a pulsar o presionar Enter. | Aparece "Guardando…" y el segundo clic o Enter no hace nada; al responder (bien o con error) la pantalla se desbloquea. Las consultas no bloquean. | Igual al esperado | ✅ | `api/carga.spec.ts` (5 pruebas unitarias) |

---

## 2. Casos detallados por módulo

### 2.1 Autenticación del personal

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| CP-AUT-01 | Inicio de sesión con usuario y contraseña | Usuario activo, MFA desactivado | 1. `POST /auth/login` con usuario y contraseña correctos | 200 con token y lista de permisos | 200 con token y permisos | ✅ | `Auth/StaffAuthTest › staff_can_log_in_with_username_and_receives_token_and_permissions` |
| CP-AUT-02 | Inicio de sesión con correo | Usuario activo | 1. Iniciar sesión con el correo en lugar del usuario | 200 con token | 200 con token | ✅ | `StaffAuthTest › staff_can_log_in_with_email` |
| CP-AUT-03 | Contraseña incorrecta no revela si el usuario existe | Usuario activo | 1. Contraseña incorrecta<br>2. Usuario inexistente | El mismo mensaje genérico en ambos casos; se cuenta el intento | Mismo mensaje; intento registrado | ✅ | `StaffAuthTest › wrong_password_returns_generic_message_and_counts_the_attempt`, `unknown_user_gets_the_same_generic_message` |
| CP-AUT-04 | Bloqueo tras 3 intentos fallidos | Usuario activo | 1. Tres contraseñas incorrectas<br>2. Intentar con la correcta | Cuenta bloqueada hasta que el administrador la desbloquee | Bloqueada; solo el admin la desbloquea | ✅ | `StaffAuthTest › account_is_locked_after_three_failed_attempts_until_the_admin_unlocks_it` |
| CP-AUT-05 | Límite de peticiones en el login | — | 1. Enviar muchas peticiones de login seguidas | 429 Too Many Requests | 429 | ✅ | `StaffAuthTest › login_endpoint_is_rate_limited` |
| CP-AUT-06 | Usuario desactivado no puede entrar | Usuario con `active = 0` | 1. Iniciar sesión | Acceso denegado | Denegado | ✅ | `StaffAuthTest › inactive_user_cannot_log_in` |
| CP-AUT-07 | Cerrar sesión revoca el token | Sesión iniciada | 1. `POST /auth/logout`<br>2. Usar el mismo token | 401 al reutilizar el token | 401 | ✅ | `StaffAuthTest › logout_revokes_the_current_token` |
| CP-AUT-08 | Token vencido es rechazado | Token con fecha de expiración pasada | 1. Llamar `GET /auth/me` | 401 | 401 | ✅ | `StaffAuthTest › expired_token_is_rejected` |
| CP-AUT-09 | Desactivar a un usuario le quita el acceso al instante | Usuario con sesión abierta | 1. El admin lo desactiva<br>2. El usuario hace una petición | 401/403 inmediato | Acceso retirado | ✅ | `StaffAuthTest › deactivated_user_loses_access_immediately` |

### 2.2 Autenticación multifactor (MFA)

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| CP-MFA-01 | La contraseña sola no abre sesión | MFA activado | 1. Login correcto | Se pide el código; no se entrega token | Se pide código, sin token | ✅ | `Auth/TwoFactorTest › password_alone_does_not_open_a_session_when_mfa_is_on` |
| CP-MFA-02 | El código correcto abre la sesión | Reto MFA pendiente | 1. `POST /auth/2fa/verify` con el código del correo | 200 con token | 200 con token | ✅ | `TwoFactorTest › correct_code_opens_the_session` |
| CP-MFA-03 | El código solo sirve una vez | Código ya usado | 1. Reutilizar el código | Rechazado | Rechazado | ✅ | `TwoFactorTest › code_can_only_be_used_once` |
| CP-MFA-04 | Código vencido | Código expirado | 1. Verificar | Rechazado | Rechazado | ✅ | `TwoFactorTest › expired_code_is_rejected` |
| CP-MFA-05 | Reto anulado tras 5 códigos incorrectos | Reto pendiente | 1. Cinco códigos incorrectos | Reto anulado; hay que volver a iniciar sesión | Anulado | ✅ | `TwoFactorTest › challenge_is_burned_after_five_wrong_codes` |
| CP-MFA-06 | Los códigos se guardan cifrados | — | 1. Revisar `two_factor_challenges` | Código y reto con hash, nunca en texto plano | Con hash | ✅ | `TwoFactorTest › code_and_challenge_are_stored_hashed` |
| CP-MFA-07 | Pantalla de código MFA en el navegador | Frontend y API corriendo | 1. Entrar con `jefe`<br>2. Capturar el código del correo | Entra a su módulo | Código incorrecto: "El código no es correcto. Te quedan 4 intento(s)."; el correcto entra a su inicio | ✅ | `e2e/acceso.spec.ts` · Playwright 1 dic ([pruebas-frontend.md](pruebas-frontend.md#23-resultado-con-playwright-1-dic-2026)) |

### 2.3 Multisesión

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| CP-SES-01 | Listar solo mis sesiones activas | Dos sesiones del mismo usuario | 1. `GET /auth/sessions` | Lista con IP, dispositivo y cuál es la actual | Correcto | ✅ | `Auth/SessionTest › user_lists_only_own_active_sessions_and_sees_which_is_current` |
| CP-SES-02 | Cerrar una sesión de otro dispositivo | Dos sesiones | 1. Cerrar la sesión B desde la A | La sesión B pierde el acceso | Pierde el acceso | ✅ | `SessionTest › user_closes_a_session_on_another_device` |
| CP-SES-03 | No se puede cerrar la sesión de otra persona | Sesión de otro usuario | 1. Intentar cerrarla | 404/403 | Denegado | ✅ | `SessionTest › user_cannot_close_someone_elses_session` |
| CP-SES-04 | Cerrar todas las demás sesiones | Tres sesiones | 1. `DELETE /auth/sessions` | Solo queda la actual | Solo la actual | ✅ | `SessionTest › close_all_other_sessions_keeps_the_current_one` |
| CP-SES-05 | El administrador cierra las sesiones de un empleado | Empleado con sesiones | 1. `DELETE /users/{id}/sessions` | Todas cerradas | Cerradas | ✅ | `SessionTest › admin_sees_and_closes_all_sessions_of_a_staff_member` |
| CP-SES-06 | Pantalla "Mis sesiones" | Integración terminada | 1. Abrir Mi perfil → Sesiones<br>2. Cerrar otra sesión | La otra pestaña regresa al login | "Se cerró la sesión en web."; el token del otro equipo responde 401 | ✅ | E2E-15 (`e2e/venta-y-sesiones.spec.ts`) · Playwright 1 dic |

### 2.4 Recuperación de contraseña

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| CP-REC-01 | Flujo completo: pregunta → contraseña temporal → nueva contraseña | Usuario con pregunta secreta | 1. `forgot`<br>2. `answer` correcta<br>3. Entrar con la temporal y crear la nueva | Contraseña cambiada | Correcto | ✅ | `Auth/PasswordRecoveryTest › full_flow_question_then_temporary_password_then_create_password` |
| CP-REC-02 | No revela si el usuario existe | — | 1. `forgot` con usuario inexistente | Misma respuesta que con un usuario real | Igual | ✅ | `PasswordRecoveryTest › unknown_user_and_user_without_question_get_the_same_answer` |
| CP-REC-03 | 3 respuestas incorrectas cancelan la recuperación | Recuperación iniciada | 1. Tres respuestas incorrectas | Recuperación cancelada | Cancelada | ✅ | `PasswordRecoveryTest › three_wrong_answers_cancel_the_recovery` |
| CP-REC-04 | La recuperación vence a los 15 minutos | Recuperación de hace 16 min | 1. Responder | Rechazada | Rechazada | ✅ | `PasswordRecoveryTest › recovery_expires_after_fifteen_minutes` |
| CP-REC-05 | La contraseña temporal no se guarda en texto plano | — | 1. Revisar la BD | Solo hash | Solo hash | ✅ | `PasswordRecoveryTest › temporary_password_is_not_stored_in_plain_text` |
| CP-REC-06 | El cliente recupera su acceso por correo | Cliente del portal | 1. Recuperar con su correo | Recibe contraseña temporal | Correcto | ✅ | `PasswordRecoveryTest › customer_recovers_portal_access_with_email` |
| CP-REC-07 | Recuperación desde el navegador | Frontend integrado | 1. "Olvidé mi contraseña" → responder → crear contraseña | Entra con la nueva contraseña | Entra a crear su contraseña y después a su inicio; el enlace a la temporal ya trae el usuario (BUG-24 corregido) | ✅ | E2E-05 (`e2e/recuperacion.spec.ts`) · Playwright 1 dic |

### 2.5 Control de acceso y seguridad

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| CP-SEG-01 | El técnico no puede usar el punto de venta (RF-01) | Sesión de técnico | 1. Llamar a una ruta del POS | 403 | 403 | ✅ | `Auth/AccessControlTest › technician_cannot_use_the_point_of_sale` |
| CP-SEG-02 | Token del cliente no entra a rutas del personal | Token del portal | 1. Llamar a una ruta interna | 403 | 403 | ✅ | `AccessControlTest › customer_token_cannot_reach_staff_routes` |
| CP-SEG-03 | Token del personal no entra al portal | Token del personal | 1. Llamar a una ruta del portal | 403 | 403 | ✅ | `AccessControlTest › staff_token_cannot_reach_portal_routes` |
| CP-SEG-04 | Un cliente no ve el folio de otro (IDOR) | Dos clientes | 1. Consultar el folio ajeno | 404 | 404 | ✅ | `Portal/PortalTest › another_customers_folio_returns_404` |
| CP-SEG-05 | Encabezados de seguridad OWASP en todas las respuestas | — | 1. Revisar encabezados en respuestas correctas y de error | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, etc.; HSTS solo con HTTPS | Presentes | ✅ | `Security/SecurityHeadersTest` (3 pruebas) |
| CP-SEG-06 | El PIN del equipo se guarda cifrado | Orden con PIN | 1. Revisar la BD | PIN cifrado | Cifrado | ✅ | `Workshop/ReceptionTest › device_pin_is_stored_encrypted` |
| CP-SEG-07 | Nadie puede asignar el rol de súper usuario | Sesión de admin | 1. Intentar asignar el rol | Rechazado | Rechazado | ✅ | `Admin/SuperUserTest › nobody_can_assign_the_super_user_role_from_the_users_screen` |
| CP-SEG-08 | Inyección SQL en búsquedas y login | — | 1. Enviar `' OR 1=1 --` en usuario y en la búsqueda de folios | Sin acceso ni error 500; consultas parametrizadas | Sin acceso ni error 500: las consultas usan *bindings* y las búsquedas escapan `%` y `_` | ✅ | [SEG-19](pruebas-de-seguridad.md#4-inyección-xss-y-csrf-owasp-a03-a05) · `ReceptionTest::counter_lists_and_searches_orders`, `InventoryTest::catalog_search_filters_and_cost_visibility` |
| CP-SEG-09 | XSS almacenado en campos de texto | — | 1. Guardar `<script>alert(1)</script>` en la falla reportada<br>2. Verla en el portal | Se muestra como texto, no se ejecuta | Se muestra como texto: Angular escapa todo y no se usa `innerHTML` ni `bypassSecurityTrust` | ✅ | [SEG-21](pruebas-de-seguridad.md#4-inyección-xss-y-csrf-owasp-a03-a05) · `SecurityHeadersTest::public_responses_have_the_security_headers` |
| CP-SEG-10 | CSRF | API con token Bearer | 1. Petición desde otro origen sin token | 401; CORS solo permite el frontend | 401 sin token; CORS solo acepta `https://shuri-six.vercel.app` (verificado en producción, README §20.5) | ✅ | [SEG-22](pruebas-de-seguridad.md#4-inyección-xss-y-csrf-owasp-a03-a05) · `config/cors.php`, `config/sanctum.php` |
| CP-SEG-11 | Rutas del frontend protegidas por rol | Frontend integrado | 1. Como cajera, escribir `/jefe/inicio` en la URL | Regresa a su inicio | Regresa a `/cajera/inicio` desde `/jefe/…` y `/administrador/…`; la API responde 403 con su token y 401 sin token | ✅ | `app.routes.spec.ts` (unitaria) · `e2e/acceso.spec.ts` · Playwright 1 dic |

### 2.6 Taller (MVP prioridades 1 y 2)

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| CP-TAL-01 | Recepción de equipo de cliente nuevo (RF-03) | Sesión de cajera | 1. Registrar cliente, equipo y falla | Orden con folio único y correo con acceso al portal | Correcto | ✅ | `Workshop/ReceptionTest › cashier_receives_a_device_of_a_new_customer`, `reception_email_has_folio_and_portal_access` |
| CP-TAL-02 | Folios consecutivos | Varias recepciones | 1. Recibir tres equipos | Folios consecutivos sin huecos | Correcto | ✅ | `ReceptionTest › folios_are_consecutive` |
| CP-TAL-03 | Si la recepción falla a la mitad, no se guarda nada (RNF-04) | Error simulado | 1. Recepción que falla | Rollback completo | Nada guardado | ✅ | `ReceptionTest › nothing_is_saved_if_reception_fails_midway` |
| CP-TAL-04 | Asignación a técnico (RF-04) | Orden recibida | 1. El jefe asigna a un técnico | Estado "Asignado"; queda en la bitácora | Correcto | ✅ | `Workshop/AssignmentTest › head_assigns_a_received_order_to_a_technician`, `assignment_is_written_to_the_order_log` |
| CP-TAL-05 | El técnico solo ve sus órdenes | Órdenes de dos técnicos | 1. Listar como `carlos` | Solo las suyas | Correcto | ✅ | `Workshop/WorkbenchTest › technician_sees_only_his_own_orders` |
| CP-TAL-06 | Un técnico no trabaja dos órdenes a la vez | Orden en curso | 1. Iniciar otra | Rechazado | Rechazado | ✅ | `WorkbenchTest › a_technician_cannot_work_on_two_orders_at_the_same_time` |
| CP-TAL-07 | Cotización y aprobación del cliente (RF-07, RF-10) | Diagnóstico hecho | 1. El jefe cotiza y envía<br>2. El cliente aprueba en el portal | Orden pasa a "En reparación" | Correcto | ✅ | `Workshop/QuoteTest › head_prices_and_sends_the_quote_with_catalog_prices`, `customer_approves_from_the_portal_and_the_order_goes_to_repair` |
| CP-TAL-08 | Flujo completo del MVP | Base limpia | 1. Recepción → asignación → diagnóstico → cotización → aprobación → reparación → entrega → consulta en el portal | Cada paso cambia el estado y el cliente lo ve | Correcto | ✅ | `Portal/PortalTest › full_mvp_flow_from_reception_to_the_customer_portal` |
| CP-TAL-09 | El flujo de estados solo permite transiciones válidas | — | 1. Probar transiciones del diagrama | Las no permitidas lanzan error | Correcto | ✅ | `Unit/OrderStatusFlowTest` (5 pruebas) |

### 2.7 Caja, punto de venta e inventario (MVP prioridad 3)

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| CP-POS-01 | No se vende sin turno abierto | Cajera sin turno | 1. Intentar una venta | Rechazado | Rechazado | ✅ | `Pos/PosTest › cashier_needs_an_open_shift_to_sell` |
| CP-POS-02 | Venta con cambio, IVA y salida de stock (RF-02, RF-08) | Turno abierto, producto con stock | 1. Vender y pagar en efectivo | Ticket, cambio correcto y stock descontado | Correcto | ✅ | `PosTest › sells_products_with_cash_change_iva_and_stock_out` |
| CP-POS-03 | Sin stock se revierte toda la venta (RNF-04) | Producto sin existencias | 1. Vender | Rollback; nada se cobra | Rollback | ✅ | `PosTest › out_of_stock_rolls_back_the_whole_sale` |
| CP-POS-04 | El precio siempre sale del catálogo | — | 1. Enviar un precio alterado | Se cobra el precio del catálogo | Correcto | ✅ | `PosTest › the_price_always_comes_from_the_catalog` |
| CP-POS-05 | Descuento mayor al límite requiere autorización | Cajera con límite de descuento | 1. Aplicar un descuento mayor al límite | Se pide la clave de un superior | Correcto | ✅ | `PosTest › discount_above_the_limit_requires_a_superior_authorization` |
| CP-POS-06 | Entrega de equipo reparado cobra el saldo | Orden lista | 1. Entregar | Cobra el saldo y la marca como entregada | Correcto | ✅ | `PosTest › delivering_a_repaired_order_charges_the_balance_and_marks_it_delivered` |
| CP-CAJ-01 | Solo un turno abierto por caja | Turno abierto | 1. Abrir otro | Rechazado | Rechazado | ✅ | `Cash/CashShiftTest › a_register_can_only_have_one_open_shift` |
| CP-CAJ-02 | Corte con diferencia notifica al administrador | Turno con faltante | 1. Cerrar con un monto distinto | Se registra la diferencia y se avisa al admin | Correcto | ✅ | `CashShiftTest › closing_with_a_difference_notifies_the_admin` |
| CP-INV-01 | El stock nunca queda negativo | Producto con stock 1 | 1. Sacar 2 | Rechazado | Rechazado | ✅ | `Inventory/InventoryTest › stock_can_never_go_below_zero` |
| CP-INV-02 | Toda entrada queda en el kárdex | — | 1. Registrar entrada | Movimiento en `inventory_movements` | Correcto | ✅ | `InventoryTest › stock_in_adds_stock_and_writes_the_kardex` |

### 2.8 Portal del cliente y chat (MVP prioridad 4)

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| CP-POR-01 | Primer acceso con contraseña temporal obliga a crear una propia | Cliente recién registrado | 1. Entrar con la temporal | Se le pide crear su contraseña | Correcto | ✅ | `Auth/CustomerAuthTest › customer_logs_in_with_temporary_password_and_must_change_it` |
| CP-POR-02 | El cliente solo ve sus órdenes | Dos clientes | 1. Listar órdenes | Solo las suyas | Correcto | ✅ | `Portal/PortalTest › customer_sees_only_her_own_orders` |
| CP-CHT-01 | El cliente escribe y el jefe recibe aviso | Orden del cliente | 1. Enviar mensaje | Notificación al jefe | Correcto | ✅ | `Chat/ChatTest › customer_writes_about_her_order_and_the_head_is_notified` |
| CP-CHT-02 | Los mensajes no se editan ni se borran | Mensaje enviado | 1. Intentar editar o borrar | Rechazado | Rechazado | ✅ | `ChatTest › messages_cannot_be_edited_or_deleted` |

### 2.9 Interfaz y flujos en el navegador (E2E)

| ID | Descripción | Precondiciones | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| CP-E2E-01 | Cada rol llega a su módulo | Frontend + API + BD | 1. Entrar con `admin`, `jefe`, `carlos` y `sofia` | Cada uno ve su inicio y su menú | Cada rol llega a su inicio con su menú (administrador con el súper usuario) | ✅ | `e2e/acceso.spec.ts` · Playwright 1 dic |
| CP-E2E-02 | Venta completa desde el POS | Turno abierto | 1. Buscar producto → agregar → cobrar | Ticket y stock actualizado en la BD | Venta V-2026-00001 `paid` por $890.00 con su pago; stock de 6 a 5 | ✅ | E2E-14 (`e2e/venta-y-sesiones.spec.ts`) · Playwright 1 dic |
| CP-E2E-03 | Orden de principio a fin | Usuarios de prueba | 1. Cajera recibe → jefe asigna → técnico diagnostica → cliente aprueba en el portal | El estado se ve igual en los cuatro roles | Por partes: recepción con folio (E2E-12), la orden en el tablero del jefe y en la lista del técnico (E2E-10, E2E-11) y el portal del cliente (E2E-13); falta el recorrido en una sola prueba | ⏳ | `e2e/taller-y-portal.spec.ts`; el flujo completo lo cubren la prueba de API `full_mvp_flow_from_reception_to_the_customer_portal` y CPM-01 a CPM-07 |
| CP-UI-01 | Diseño adaptativo (RNF-03) | — | 1. Revisar cada módulo en 360, 768, 1366 y 1920 px | Sin desbordes; igual a Figma | Sin desbordes en 768, 1366 y 1920; a 360 px el punto de venta se desplaza 11 px (BUG-25) | ✅ | Revisión de Félix 30 nov ([pruebas-frontend.md §3](pruebas-frontend.md#3-diseño-adaptativo-cp-ui-01)) |
| CP-UI-02 | Compilación del frontend | — | 1. `ng build` | Sin errores ni avisos | 0 errores, 0 avisos | ✅ | Ejecución del 29 nov sobre `e68f69c` |

---

## 3. Trazabilidad: pruebas automatizadas por archivo

| Archivo | Pruebas | Requisitos que cubre |
|---|---:|---|
| `Auth/StaffAuthTest` | 17 | RF-01, RNF-01 |
| `Auth/TwoFactorTest` | 14 | RNF-01 (MFA) |
| `Auth/PasswordRecoveryTest` | 18 | RF-06, RNF-01 |
| `Auth/PasswordChangeTest` | 5 | RF-06, RNF-01 |
| `Auth/SessionTest` | 10 | RNF-01 (multisesión) |
| `Auth/AccessControlTest` | 6 | RF-01 |
| `Auth/CustomerAuthTest` | 4 | RF-06 |
| `Auth/ConfirmPasswordTest` | 4 | RNF-01 |
| `Admin/UserManagementTest` | 10 | RF-01, RF-14 |
| `Admin/RolePermissionsTest` | 4 | RF-01 |
| `Admin/SuperUserTest` | 8 | RF-01 |
| `Admin/ConfigurationTest` | 11 | RF-09, RF-13, RF-14 |
| `Admin/ReportTest` | 1 | Reportes (AD2) |
| `Workshop/ReceptionTest` | 19 | RF-03, RF-06, RF-17 |
| `Workshop/AssignmentTest` | 14 | RF-04 |
| `Workshop/WorkbenchTest` | 17 | RF-05 |
| `Workshop/QuoteTest` | 20 | RF-07, RF-10 |
| `Workshop/PartsTest` | 11 | RF-05, RF-15 |
| `Workshop/WarrantyTest` | 12 | RF-11 |
| `Workshop/StorageTest` | 8 | RF-09 |
| `Workshop/CustomerDirectoryTest` | 3 | RF-03 |
| `Workshop/OrderPhotoTest` | 5 | RF-03, RF-05 (fotos de recepción y evidencias) |
| `Pos/PosTest` | 16 | RF-02, RF-08, RF-14, RNF-04 |
| `Pos/ReturnTest` | 6 | Devoluciones y notas de crédito (C3) |
| `Cash/CashShiftTest` | 14 | RF-13 |
| `Cash/CashShiftDetailsTest` | 3 | RF-13 |
| `Inventory/InventoryTest` | 15 | RF-02 |
| `Purchasing/PurchaseTest` | 11 | RF-15 |
| `Invoicing/InvoiceTest` | 8 | RF-16 |
| `Portal/PortalTest` | 9 | RF-06, RF-07 |
| `Chat/ChatTest` | 14 | RF-12 |
| `Mail/BrevoTransportTest` | 2 | RF-17 (correos en producción) |
| `Security/SecurityHeadersTest` | 3 | RNF-01 |
| `ExampleTest` | 1 | Arranque de la aplicación |
| `Unit/OrderStatusFlowTest` | 5 | Diagrama de estados (README §14.4) |
| `Unit/ExampleTest` | 1 | — |
| **Total** | **329** | |

### 3.1 Pruebas del frontend

**Unitarias** (Jasmine + Karma, `npm run test:cobertura`) · 121 pruebas · 1 dic 2026: ✅ 121 de 121. Las de Félix (acceso, interceptor, guards, permisos, POS, Excel y QR) están detalladas en [pruebas-frontend.md §1.2](pruebas-frontend.md#12-qué-se-prueba); estas son las que se agregaron con las fotos, el chat y el bloqueo "Guardando…":

| Archivo | Pruebas | Qué verifica |
|---|---:|---|
| `compartido/formato.spec.ts` | 5 | Importes en pesos, fechas, horas, duraciones y saludo (reglas de Figma) |
| `compartido/fotos-orden/imagen.spec.ts` | 4 | Conversión de la foto reducida al archivo que se sube; nombres `.jpg` |
| `compartido/fotos-orden/fotos-orden.component.spec.ts` | 6 | Miniaturas, texto de vacío, máximo de fotos, quitar, "Guardando fotos…" y motivo del error, vista grande |
| `cajera/ordenes/ordenes.api.spec.ts` | 14 | Estado en pantalla según el estado de la API, fotos de recepción vs. evidencias, folios y teléfonos |
| `jefe/mensajes/mensajes.spec.ts` | 6 | Mensajes del chat (cliente, jefe, foto del avance, avisos) e iniciales del jefe |
| `api/api.spec.ts` | 13 | Tokens del personal y del portal, mensajes de error de la API e interceptor (token, JSON, contraseña temporal) |
| `api/carga.spec.ts` | 5 | Bloqueo "Guardando…" (CP-40) |
| `acceso/auth.spec.ts` | 2 | Turnos asignados y normalización de la respuesta secreta |

**End-to-end** (Playwright en navegador real, `npm run e2e`, base `shuri_e2e`) · 18 pruebas · 1 dic 2026: ✅ 18 de 18. Las E2E de Brisa y de Félix se unieron en una sola suite con base propia (las de Félix que repetían un flujo quedaron como el mismo caso):

| ID | Archivo | Flujo | Casos que cubre |
|---|---|---|---|
| E2E-01 | `e2e/acceso.spec.ts` | Cada rol (admin, jefe, técnico, cajera) entra a su propio inicio | CP-01, CP-08, CP-E2E-01 |
| E2E-02 | `e2e/acceso.spec.ts` | Contraseña equivocada: no entra y ve el motivo | CP-03 |
| E2E-03 | `e2e/acceso.spec.ts` | MFA: pide el código, rechaza uno equivocado y entra con el del correo | CP-01, CP-02, CP-MFA-07 |
| E2E-04 | `e2e/acceso.spec.ts` | Tres intentos equivocados bloquean la cuenta | CP-03 |
| E2E-05 | `e2e/recuperacion.spec.ts` | Pregunta secreta → contraseña temporal por correo → el enlace ya trae el usuario (BUG-24) → crear una nueva | CP-04, CP-05, CP-06, CP-REC-07 |
| E2E-06 | `e2e/rutas-seguras.spec.ts` | Sin sesión, las pantallas internas regresan al acceso (personal y portal) | CP-08 |
| E2E-07, E2E-08 | `e2e/rutas-seguras.spec.ts` | El técnico no abre pantallas del administrador; la cajera no abre las del jefe | CP-09, CP-SEG-11 |
| E2E-09 | `e2e/rutas-seguras.spec.ts` | La API responde 401 sin token o con token inventado, y 403 sin permiso | CP-08, CP-SEG-11 |
| E2E-10, E2E-11 | `e2e/taller-y-portal.spec.ts` | El técnico ve su orden asignada; el jefe ve las órdenes del taller | CP-12 |
| E2E-12 | `e2e/taller-y-portal.spec.ts` | La cajera abre turno, recibe un equipo de un cliente existente con anticipo y la orden queda con folio | CP-10 |
| E2E-13 | `e2e/taller-y-portal.spec.ts` | El cliente entra a su portal y solo ve sus equipos | CP-28 |
| E2E-14 | `e2e/venta-y-sesiones.spec.ts` | Venta en el punto de venta: busca por SKU, cobra exacto, ve el folio `V-…` y el stock baja 1 en la API | CP-19, CP-E2E-02 |
| E2E-15 | `e2e/venta-y-sesiones.spec.ts` | "Mis sesiones": con otra sesión abierta, "Cerrar todas las demás" y el token del otro equipo responde 401 | CP-07, CP-SES-06 |

Antes de las pruebas, `e2e/calentar.setup.ts` hace las primeras peticiones a la API para que ninguna prueba espere la compilación inicial de Laravel.

---

## 4. Pruebas manuales de integración frontend ↔ backend

Cada pantalla se probó en el navegador contra la API local, con el rol que la usa. Resumen por rol:

| ID | Rol | Pantallas probadas | Resultado | Estado |
|---|---|---|---|---|
| CPM-01 | Acceso | Login con MFA, contraseña temporal, recuperación con pregunta secreta, perfil y sesiones activas | Funciona contra la API | ✅ |
| CPM-02 | Cajera | Inicio y apertura de caja, punto de venta, ventas (cancelar y devolver), órdenes de servicio, nueva orden, entrega, inventario, clientes, estadísticas, corte | Funciona contra la API | ✅ |
| CPM-03 | Jefe de técnicos | Tablero, asignación, cotizar, garantías, refacciones y pedidos, inventario, técnicos, equipos terminados, configuración, mensajes | Funciona contra la API | ✅ |
| CPM-04 | Técnico | Equipos asignados, banco de trabajo con cronómetro, garantías, refacciones, historial | Funciona contra la API | ✅ |
| CPM-05 | Administrador | Inicio, reportes, cortes, catálogo y precios, proveedores, facturación, usuarios y permisos, bitácora, configuración | Funciona contra la API | ✅ |
| CPM-06 | Cliente (portal) | Acceso, mis equipos, seguimiento, aprobar presupuesto, garantía, chat, autofactura, calificación | Funciona contra la API | ✅ |
| CPM-07 | Todos (producción) | Flujo completo de una reparación en https://shuri-six.vercel.app siguiendo la [guía de prueba manual](guia-de-prueba-manual.md): MFA por correo real, recepción con fotos, asignación, diagnóstico, cotización con fotos, aprobación en el portal, chat con foto del avance, reparación y entrega | Funciona en producción; los defectos encontrados (BUG-26 a BUG-38) quedaron corregidos | ✅ |

**Pasos generales de cada prueba manual:** 1) Levantar `php artisan serve` y `ng serve`. 2) Entrar con un usuario del rol. 3) Hacer la acción en la pantalla. 4) Verificar el cambio en la respuesta de la API (pestaña *Network*) y en la base de datos. 5) Recargar la página y confirmar que el dato persiste.

---

## 5. Resumen

| Sección | Casos | ✅ | ⏳ |
|---|---|---|---|
| 1. Casos principales (CP-01 a CP-40) | 40 | 40 | 0 |
| 2. Casos detallados por módulo | 68 | 67 | 1 |
| 4. Pruebas manuales por rol y en producción (CPM-01 a CPM-07) | 7 | 7 | 0 |
| **Total** | **115** | **114** | **1** |

### Detalle de la sección 2

| Módulo | Casos | ✅ | ⏳ |
|---|---|---|---|
| Autenticación del personal | 9 | 9 | 0 |
| MFA | 7 | 7 | 0 |
| Multisesión | 6 | 6 | 0 |
| Recuperación de contraseña | 7 | 7 | 0 |
| Control de acceso y seguridad | 11 | 11 | 0 |
| Taller | 9 | 9 | 0 |
| Caja, POS e inventario | 10 | 10 | 0 |
| Portal y chat | 4 | 4 | 0 |
| Interfaz y E2E | 5 | 4 | 1 |
| **Total** | **68** | **67** | **1** |

Queda 1 caso pendiente: CP-E2E-03 (la orden completa en una sola prueba de Playwright); hoy está cubierto por partes con E2E-10 a E2E-13 y por la prueba de API `full_mvp_flow_from_reception_to_the_customer_portal`. CP-SEG-08, CP-SEG-09 y CP-SEG-10 se aprobaron con los controles SEG-19, SEG-21 y SEG-22 de [pruebas-de-seguridad.md](pruebas-de-seguridad.md). Los casos E2E de Félix corren con Playwright desde el 1 de diciembre, dentro de la suite única de [§3.1](#31-pruebas-del-frontend) ([pruebas-frontend.md](pruebas-frontend.md)).
