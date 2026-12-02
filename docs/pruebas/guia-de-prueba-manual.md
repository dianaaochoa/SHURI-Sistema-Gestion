# Guía de prueba manual de SHURI

Recorrido completo del sistema con un caso real: **un cliente trae un celular a reparar**, el taller lo diagnostica, el cliente aprueba el presupuesto desde su portal, se repara, se entrega y se cobra. Al final se prueban la venta de mostrador, el corte de caja y los reportes del administrador.

La misma guía sirve para probar **en local** y **en producción**; solo cambian las direcciones (sección 1).

---

## 1. Dónde se prueba

| | Local | Producción |
|---|---|---|
| Sistema del personal | http://localhost:4200/iniciar-sesion | https://shuri-six.vercel.app/iniciar-sesion |
| Portal del cliente | http://localhost:4200/portal | https://shuri-six.vercel.app/portal |
| API | http://localhost:8000/api/v1 | https://shuri-api.onrender.com/api/v1 |
| Base de datos | MySQL local (`shuri_db_v2`) | Aiven (`defaultdb`) |
| Correos (MFA, avisos) | Según `MAIL_MAILER` del `.env` local | Brevo (llegan al correo real; revisar spam) |

> En producción, si la API llevaba más de 15 minutos sin uso, la **primera petición tarda cerca de un minuto** (Render la está despertando). Es normal.

### 1.1 Preparar el entorno local

```bash
# Terminal 1 — backend
cd backend
composer install
php artisan migrate:fresh --seed     # ⚠️ borra la base local y la crea con catálogos, Super usuario y productos
php artisan serve                    # http://localhost:8000

# Terminal 2 — frontend
cd frontend
npm ci
npx ng serve                         # http://localhost:4200
```

**Correos en local.** Para no depender de internet, en `backend/.env` se puede poner `MAIL_MAILER=log`: los correos (código MFA, contraseña temporal del cliente) se escriben en `backend/storage/logs/laravel.log` y de ahí se copian. Con `MAIL_MAILER=smtp` llegan al correo real si las credenciales están bien.

---

## 2. Cuentas para la prueba

El seeder solo crea al **Super usuario** (correo y contraseña del `.env`: `SUPERUSER_EMAIL` / `SUPERUSER_PASSWORD`). El resto del personal se da de alta desde el sistema, que es parte de la prueba.

| Paso | Quién | Qué hacer |
|---|---|---|
| 2.1 | Super usuario | Iniciar sesión → escribir el **código MFA** que llega al correo. |
| 2.2 | Super usuario | **Usuarios y permisos** → dar de alta, cada uno con un **correo real distinto** (ahí les llega su acceso y sus códigos MFA): |
| | | • **Cajera** — caja *Caja 01*, turno *Matutino* (o *Completo*) |
| | | • **Jefe de técnicos** |
| | | • **Técnico** — con especialidad (ej. "Celulares") |
| 2.3 | Cada empleado | Entrar con su usuario y la **contraseña temporal** → crear su contraseña → elegir su **pregunta de seguridad**. |

> Para probar en una sola computadora con varios roles a la vez, abrir cada rol en un navegador distinto o en una ventana de incógnito (cada ventana guarda su propia sesión).

**Resultado esperado:** cada rol entra a su propio inicio y su menú solo muestra lo que le corresponde (la cajera no ve *Usuarios y permisos*; el técnico no ve *Punto de venta*).

---

## 3. Caso principal: un celular llega a reparar

**Datos del ejemplo**

| Dato | Valor |
|---|---|
| Cliente | Ana López · 55 1234 5678 · un correo real tuyo (distinto a los del personal) |
| Equipo | Celular · Apple · iPhone 11 · color negro |
| Falla reportada | "Se cayó y la pantalla quedó estrellada; el táctil no responde abajo." |
| Accesorios recibidos | Funda |
| Anticipo | $300 en efectivo |

### Paso 1 · Cajera: abrir turno
1. Iniciar sesión como **cajera**.
2. Abrir turno: debe aparecer **preseleccionada su caja y su turno asignados** ("(tu turno)").
3. Escribir el fondo inicial (ej. $1,000) → **Abrir**.

✅ Esperado: el encabezado dice "Caja 01 · Turno abierto". Si otra cajera intenta abrir la misma caja, aparece "Caja 01 sigue abierta" y no la deja.

### Paso 2 · Cajera: registrar la orden (recepción)
1. **Nueva orden**.
2. Cliente nuevo: capturar nombre, teléfono y correo de Ana.
3. Equipo: Celular / Apple / iPhone 11; falla reportada, accesorios, estado físico ("pantalla estrellada, sin golpes en el marco"), PIN si lo da.
4. Anticipo $300 en efectivo → **Registrar**.

✅ Esperado:
- Se genera un folio **OS-2026-0000X** y la hoja de recepción para imprimir, con la **contraseña temporal del portal**.
- A Ana le llega el correo **"Equipo recibido"** con su folio y su acceso al portal.
- La orden aparece en **Órdenes de servicio** como *Recibido en Sucursal*.
- El anticipo aparece en el **Corte de caja** del turno.

### Paso 3 · Jefe de técnicos: asignar
1. Iniciar sesión como **jefe de técnicos** → **Tablero de órdenes**.
2. Abrir la orden de Ana → **asignar** al técnico.

✅ Esperado: la orden pasa a *Asignado a Técnico*; al técnico le llega una notificación (campana).

### Paso 4 · Técnico: diagnosticar
1. Iniciar sesión como **técnico** → **Equipos asignados** → la orden de Ana → **Banco de trabajo**.
2. **Iniciar** (arranca el cronómetro).
3. Registrar el diagnóstico: "Pantalla y táctil dañados; batería al 82 %, funciona". Refacción necesaria: *Pantalla iPhone 11 incell* (existe en el inventario).
4. Si la refacción no hubiera, se pide desde **Refacciones**.
5. **Enviar diagnóstico**.

✅ Esperado: la orden pasa a *En Cotización* y aparece en **Por cotizar** del jefe. Sale del banco del técnico hasta que el cliente apruebe (por eso el técnico "deja de verla": es correcto).

### Paso 5 · Jefe de técnicos: armar el presupuesto
1. **Por cotizar** → la orden de Ana.
2. Agregar la refacción (Pantalla iPhone 11 incell, $850) y la mano de obra (nivel *Bajo*, $300).
3. **Enviar presupuesto**.

✅ Esperado: la orden pasa a *Presupuesto Pendiente*; a Ana le llega el correo **"Tu cotización está lista"**.

### Paso 6 · Cliente (Ana): portal
1. Abrir el **portal** → correo de Ana + contraseña temporal.
2. Crear su contraseña y elegir su pregunta de seguridad.
3. **Mis equipos** → el iPhone 11 → ver el presupuesto ($1,150 − $300 de anticipo).
4. **Aprobar**.
5. (Opcional) **Chat**: escribir "¿Para cuándo estaría?". El encabezado debe mostrar el **nombre del jefe de técnicos dado de alta**.

✅ Esperado: la orden pasa a *En Reparación*. El jefe ve el mensaje en **Mensajes** y puede contestar; a Ana le llega un aviso por correo y lo ve en su portal.

> Variante: si Ana **rechaza**, la orden pasa a *Presupuesto Rechazado*; el técnico devuelve el equipo a caja y se cobra solo la **revisión** ($300) al entregar.

### Paso 7 · Técnico: reparar
1. **Banco de trabajo** → la orden ya aparece de nuevo → **Iniciar**.
2. Marcar los pasos del trabajo, usar la refacción (se descuenta del inventario).
3. **Equipo listo** con lo que se hizo ("Cambio de pantalla; prueba táctil y Face ID correctas").

✅ Esperado: la orden pasa a *Listo para Recoger*; a Ana le llega **"Tu equipo está listo"**. En **Inventario** la pantalla iPhone 11 baja una pieza (y queda en el kardex).

### Paso 8 · Cajera: entregar y cobrar
1. **Entrega de equipo** → buscar por folio o por nombre de Ana.
2. Verificar identificación → cobrar el restante ($850) → **Entregar**.

✅ Esperado: la orden pasa a *Entregado y Pagado*; se imprime el ticket; el cobro aparece en el corte. Desde ese día corre la **garantía** (30 días por defecto).

### Paso 9 (opcional) · Garantía
1. Ana, desde su portal, solicita garantía ("el táctil volvió a fallar").
2. Cajera recibe el equipo → el técnico revisa → el jefe en **Garantías** dictamina (*aplica* / *no aplica*).

✅ Esperado: si aplica, la reparación es sin costo con el mismo folio; Ana ve el dictamen en su portal.

---

## 4. Venta de mostrador (sin orden)

1. Cajera → **Punto de venta**.
2. Buscar *Mica de cristal templado 9D iPhone 13 / 14* ($99) y *Cable USB-C a Lightning 1 m* ($199).
3. Cobrar con tarjeta o efectivo → imprimir ticket.

✅ Esperado: el inventario baja; la venta aparece en **Ventas** y en el corte.

Variantes:
- Intentar un descuento mayor al permitido a la cajera (10 %) → pide autorización.
- **Ventas** → cancelar o devolver una pieza → se genera nota de crédito y el producto regresa al inventario.

---

## 5. Cierre del día

| Quién | Pantalla | Qué revisar |
|---|---|---|
| Cajera | **Corte de caja** | Contar el efectivo; el sistema compara contra lo esperado (fondo + anticipo + cobros − retiros). Cerrar turno. |
| Administrador | **Cortes de caja** | Ver el corte; si hubo diferencia, revisarlo. |
| Administrador | **Ventas y utilidad** / **Taller** | Ingresos del día, desempeño del técnico. |
| Administrador | **Bitácora** | Cada acción quedó registrada con quién y cuándo (alta de usuarios, asignación, presupuesto, entrega…). |
| Administrador | **Configuración → Cajas y pagos** | Agregar *Caja 02*; desactivar una caja (no se puede si tiene turno abierto). |

---

## 6. Pruebas de seguridad rápidas

| Prueba | Esperado |
|---|---|
| Contraseña incorrecta 3 veces (personal) | La cuenta se bloquea hasta que el administrador la desbloquea en **Usuarios y permisos** (el Super usuario se desbloquea solo a los 15 minutos). |
| Código MFA incorrecto | No deja entrar. |
| Técnico escribe `/administrador/usuarios-y-permisos` en la barra | Regresa a su inicio. |
| Cliente abre `/portal/equipo/<folio de otro cliente>` | No ve la orden. |
| Recargar `/cajera/punto-de-venta` en producción | Carga la pantalla (no da 404). |

---

## 7. Diferencias al probar en producción

1. **Despertar la API** antes: abrir https://shuri-api.onrender.com/api/v1/security-questions y esperar a que responda.
2. **Correos reales** por Brevo: usar correos que puedas abrir; revisar **spam** la primera vez.
3. Los datos que se capturen **se quedan** en la base de producción (Aiven). Para la presentación, usar nombres de prueba claros (ej. "Ana López (prueba)").
4. Si se cambió código: el backend se publica con **Render → Manual Deploy → Deploy latest commit** y el frontend con `npx vercel --prod` desde `frontend/`.

---

## 8. Si algo falla

| Síntoma | Dónde ver |
|---|---|
| "No pudimos enviar el código a tu correo" | Tabla `sent_emails` (columna `error`) o **Render → Logs**. |
| Error 500 / pantalla en blanco | **Render → Logs** (producción) o `backend/storage/logs/laravel.log` (local). |
| El frontend no conecta con la API | Consola del navegador (F12): si dice *CORS*, revisar `FRONTEND_URL` en Render. |
| Datos que no cuadran | Consultar la base con MySQL Workbench (solo lectura en producción). |
