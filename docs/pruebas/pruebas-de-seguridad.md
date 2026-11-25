# 🔐 Pruebas de seguridad · SHURI

Pruebas de seguridad del sistema organizadas según los riesgos de **OWASP Top 10**. Para cada control se indica cómo está implementado y con qué prueba automatizada se verifica. Las 81 pruebas de `backend/tests/Feature/Auth` y `backend/tests/Feature/Security` corren en cada ejecución del CI.

**Resultado de la última ejecución (24 nov 2026):** ✅ 81 de 81 pruebas de seguridad aprobadas.

---

## 1. Autenticación (OWASP A07 · Fallas de identificación y autenticación)

| ID | Control | Implementación | Prueba automatizada | Estado |
|---|---|---|---|---|
| SEG-01 | Usuario o correo + contraseña + token | Laravel Sanctum emite un token Bearer; se guarda con hash en `personal_access_tokens`. | `StaffAuthTest::staff_can_log_in_with_username_and_receives_token_and_permissions`, `staff_can_log_in_with_email` | ✅ |
| SEG-02 | **MFA** por correo | Tras la contraseña se envía un código de 6 dígitos; sin él no hay token. Código y reto se guardan con hash; vencen en 10 minutos y se invalidan tras 5 intentos. | `TwoFactorTest` (14 pruebas): `password_alone_does_not_open_a_session_when_mfa_is_on`, `code_and_challenge_are_stored_hashed`, `code_can_only_be_used_once`, `challenge_is_burned_after_five_wrong_codes`, `expired_code_is_rejected` | ✅ |
| SEG-03 | Mensaje genérico ante credenciales incorrectas | El mismo mensaje para usuario inexistente y contraseña errónea (no permite enumerar usuarios). | `StaffAuthTest::wrong_password_returns_generic_message_and_counts_the_attempt`, `unknown_user_gets_the_same_generic_message` | ✅ |
| SEG-04 | Bloqueo de la cuenta | 3 intentos fallidos bloquean la cuenta del personal hasta que el admin la desbloquea; el portal se bloquea por tiempo. | `StaffAuthTest::account_is_locked_after_three_failed_attempts_until_the_admin_unlocks_it`, `CustomerAuthTest::customer_wrong_password_is_counted` | ✅ |
| SEG-05 | Limitación de peticiones (fuerza bruta) | `throttle:login`: 5 intentos por minuto por cuenta e IP y 20 por IP; responde `429 TOO_MANY_REQUESTS`. | `StaffAuthTest::login_endpoint_is_rate_limited` | ✅ |
| SEG-06 | Contraseñas con hash seguro (RNF-01) | Bcrypt (`$2y$`); nunca se guardan ni se envían en texto plano, tampoco las temporales. | `PasswordChangeTest::passwords_are_stored_hashed_with_bcrypt`, `PasswordRecoveryTest::temporary_password_is_not_stored_in_plain_text` | ✅ |
| SEG-07 | Política de contraseñas | Se rechazan contraseñas débiles; la temporal obliga a crear una propia antes de operar. | `PasswordChangeTest::weak_password_is_rejected`, `user_with_temporary_password_is_blocked_from_operational_routes` | ✅ |
| SEG-08 | Recuperación de contraseña segura | Pregunta secreta + contraseña temporal por correo. El identificador de la recuperación se guarda con hash, vence en 15 minutos, sirve una sola vez y se cancela tras 3 respuestas incorrectas. | `PasswordRecoveryTest` (18 pruebas): `recovery_id_is_stored_hashed`, `recovery_can_only_be_used_once`, `recovery_expires_after_fifteen_minutes`, `three_wrong_answers_cancel_the_recovery`, `unknown_user_and_user_without_question_get_the_same_answer` | ✅ |

## 2. Sesiones y tokens

| ID | Control | Implementación | Prueba automatizada | Estado |
|---|---|---|---|---|
| SEG-09 | Expiración del token | Los tokens vencen a las 8 horas (`SANCTUM_EXPIRATION=480`). | `StaffAuthTest::expired_token_is_rejected` | ✅ |
| SEG-10 | Cerrar sesión revoca el token | `POST /auth/logout` borra el token actual. | `StaffAuthTest::logout_revokes_the_current_token` | ✅ |
| SEG-11 | Multisesión con control de dispositivos | Lista de sesiones con IP, navegador y sistema; cerrar una, todas las demás, o todas las de un empleado (admin). | `SessionTest` (10 pruebas): `user_closes_a_session_on_another_device`, `user_cannot_close_someone_elses_session`, `admin_sees_and_closes_all_sessions_of_a_staff_member` | ✅ |
| SEG-12 | Desactivar a un usuario corta su acceso al instante | Al desactivarlo se borran todos sus tokens. | `StaffAuthTest::deactivated_user_loses_access_immediately`, `UserManagementTest::deactivating_closes_all_sessions_immediately` | ✅ |
| SEG-13 | Tokens separados para personal y clientes | El middleware `actor` rechaza un token del portal en rutas del personal y al revés (`403 WRONG_ACCOUNT_TYPE`). | `AccessControlTest::customer_token_cannot_reach_staff_routes`, `staff_token_cannot_reach_portal_routes` | ✅ |

## 3. Autorización y rutas seguras (OWASP A01 · Control de acceso roto)

| ID | Control | Implementación | Prueba automatizada | Estado |
|---|---|---|---|---|
| SEG-14 | Permisos por rol en cada ruta | Middleware `auth:sanctum` → `actor` → `password.changed` → `permission:<código>` en `routes/api.php`. | `AccessControlTest::technician_cannot_use_the_point_of_sale`, `Cash/CashShiftTest::technician_has_no_access_to_the_cash_register`, `Pos/ReturnTest::technician_cannot_cancel_or_return` | ✅ |
| SEG-15 | Un usuario solo ve lo suyo | El técnico solo ve sus órdenes; la cajera solo sus turnos y ventas; el cliente solo sus órdenes y conversaciones. | `WorkbenchTest::technician_cannot_open_an_order_assigned_to_someone_else`, `PortalTest::another_customers_folio_returns_404`, `ChatTest::customer_cannot_open_another_customers_conversation` | ✅ |
| SEG-16 | El admin no puede escalar ni dañar su propia cuenta | No cambia su propio rol ni se desactiva; nadie asigna el rol de súper usuario desde la pantalla. | `UserManagementTest::admin_cannot_change_own_role_or_deactivate_herself`, `SuperUserTest::nobody_can_assign_the_super_user_role_from_the_users_screen` | ✅ |
| SEG-17 | Límites de negocio en el servidor | El precio siempre sale del catálogo y los descuentos mayores al máximo piden la clave de un superior. | `PosTest::the_price_always_comes_from_the_catalog`, `discount_above_the_limit_requires_a_superior_authorization` | ✅ |
| SEG-18 | Ruta inexistente o sin token | Responde JSON (`404`, `401 UNAUTHENTICATED`), sin páginas de error con detalles. | `AccessControlTest::unknown_api_route_returns_json_404`, `StaffAuthTest::me_requires_a_token` | ✅ |

## 4. Inyección, XSS y CSRF (OWASP A03, A05)

| ID | Riesgo | Control | Evidencia | Estado |
|---|---|---|---|---|
| SEG-19 | **Inyección SQL** | Todas las consultas usan Eloquent o Query Builder con parámetros (*bindings*). Las 8 expresiones SQL crudas del código (`selectRaw`, `orderByRaw`, `DB::raw`) son fijas y no reciben datos del usuario. Las búsquedas con `LIKE` escapan `%` y `_`. | Revisión de código (`grep -rn "Raw\|DB::raw" app`). Las pruebas de búsqueda (`ReceptionTest::counter_lists_and_searches_orders`, `InventoryTest::catalog_search_filters_and_cost_visibility`) pasan texto libre del usuario. | ✅ |
| SEG-20 | **Validación de entradas** | Cada endpoint valida tipo, longitud y formato (`$request->validate` / Form Requests) con mensajes en español; los datos no válidos responden `422`. | `StaffAuthTest::login_validates_required_fields_in_spanish`, `ReceptionTest::required_fields_are_validated_in_spanish`, `InvoiceTest::fiscal_data_is_validated` | ✅ |
| SEG-21 | **XSS** | El frontend Angular escapa todo lo que muestra (no se usa `innerHTML` ni `bypassSecurityTrust` en el código). La API responde con `Content-Security-Policy: default-src 'none'` y `X-Content-Type-Options: nosniff`. | `grep -rn "innerHTML\|bypassSecurityTrust" frontend/src/app` sin resultados. `SecurityHeadersTest::public_responses_have_the_security_headers` | ✅ |
| SEG-22 | **CSRF** | La API no usa cookies de sesión: se autentica con el token Bearer en la cabecera `Authorization`, que un sitio ajeno no puede enviar. CORS solo acepta el origen del frontend (`FRONTEND_URL`). | Configuración en `config/cors.php` y `config/sanctum.php`. | ✅ |
| SEG-23 | **Clickjacking y cabeceras** | `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `nosniff`, HSTS solo en HTTPS. También en las respuestas de error. | `SecurityHeadersTest` (3 pruebas): `public_responses_have_the_security_headers`, `errors_also_have_them`, `hsts_only_over_https` | ✅ |

## 5. Datos sensibles (OWASP A02 · Fallas criptográficas)

| ID | Control | Implementación | Prueba automatizada | Estado |
|---|---|---|---|---|
| SEG-24 | PIN del equipo cifrado | `service_orders.device_pin` con cast `encrypted` (AES-256 con `APP_KEY`); solo lo ven el jefe y el técnico asignado. | `ReceptionTest::device_pin_is_stored_encrypted`, `device_pin_is_visible_to_the_head_technician` | ✅ |
| SEG-25 | Clave de autorización con hash | `users.authorization_code` con cast `hashed`. | `UserManagementTest::admin_edits_role_discount_and_authorization_code_with_audit` | ✅ |
| SEG-26 | El portal no expone datos internos | El cliente no ve notas internas, el cronómetro, el reporte del técnico ni el nombre completo del personal. | `PortalTest::detailed_orders_hide_what_the_customer_must_not_see`, `WarrantyTest::customer_does_not_see_the_internal_report_or_other_customers_orders` | ✅ |
| SEG-27 | Secretos fuera del repositorio | `.env`, llaves y certificados están en `.gitignore`; solo se versiona `.env.example` sin contraseñas. En producción `APP_DEBUG=false`. | Revisión de `.gitignore` y de `backend/.env.example` | ✅ |

## 6. Auditoría (OWASP A09 · Fallas de registro y monitoreo)

| ID | Control | Implementación | Prueba automatizada | Estado |
|---|---|---|---|---|
| SEG-28 | Bitácora inmutable | `audit_logs`, `order_logs` y `messages` son de solo inserción: triggers de la BD impiden editarlos o borrarlos. | `ChatTest::messages_cannot_be_edited_or_deleted`, `ConfigurationTest::admin_reads_the_audit_log_with_filters` | ✅ |
| SEG-29 | Acciones sensibles registradas | Descuentos autorizados, cambios de usuario, permisos, configuración, cancelaciones y devoluciones quedan con usuario, IP y valores anteriores y nuevos. | `UserManagementTest::admin_edits_role_discount_and_authorization_code_with_audit`, `ReturnTest::cancelling_a_sale_returns_the_stock_and_takes_it_out_of_the_cut` | ✅ |

---

## Hallazgos y pendientes

| ID | Observación | Riesgo | Acción |
|---|---|---|---|
| H-01 | La recuperación de contraseña no incluye SMS ni llamada telefónica. | Bajo | Limitación declarada en el [README §5.2](../../README.md#52-limitaciones): el sistema solo se comunica por portal y correo. Se cubren dos factores (pregunta secreta + correo). |
| H-02 | No hay análisis automático de dependencias vulnerables. | Medio | Correr `composer audit` y `npm audit` antes de cada versión (checklist de liberación). |
| H-03 | Las pruebas de XSS y CSRF son por revisión de código y configuración, no automatizadas. | Bajo | Angular escapa por defecto y la API no usa cookies; se revisan en cada Pull Request. |
