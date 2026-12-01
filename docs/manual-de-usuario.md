# 📘 Manual de usuario · SHURI

Guía para usar el sistema de gestión de **SHURI Reparaciones y Ventas**: cómo entrar, qué hace cada rol y los flujos principales del día a día.

**Elaboró:** Félix Gael Martínez Saldívar (Frontend / UX-UI) · **Versión del sistema:** v0.4.0 · **Fecha:** 30 de noviembre de 2026

---

## Índice

1. [Cómo entrar](#1-cómo-entrar)
2. [Credenciales de prueba](#2-credenciales-de-prueba)
3. [Iniciar sesión, código y contraseña](#3-iniciar-sesión-código-y-contraseña)
4. [Lo que comparten todos los roles](#4-lo-que-comparten-todos-los-roles)
5. [Cajera](#5-cajera)
6. [Jefe de técnicos](#6-jefe-de-técnicos)
7. [Técnico](#7-técnico)
8. [Administrador y súper usuario](#8-administrador-y-súper-usuario)
9. [Portal del cliente](#9-portal-del-cliente)
10. [Problemas comunes](#10-problemas-comunes)

---

## 1. Cómo entrar

| Ambiente | Dirección | Para qué |
|---|---|---|
| **Producción** | <https://shuri-six.vercel.app/iniciar-sesion> | Uso real. Los correos (código de acceso, contraseñas temporales) llegan al correo de cada persona. |
| **Local (desarrollo y pruebas)** | <http://localhost:4200/iniciar-sesion> | Para probar en una computadora del equipo. Hay que levantar la API y el frontend ([backend/README.md §4](../backend/README.md)). |

- **Personal del taller** (cajera, jefe de técnicos, técnico y administrador): entra en **/iniciar-sesion**. Un solo acceso: el sistema manda a cada quien a su módulo.
- **Clientes**: entran al **Portal** en **/portal** con su correo.
- Funciona en computadora, tablet y celular (de 360 px a 1920 px de ancho). El jefe de técnicos tiene además una versión de celular con barra inferior.
- En producción, el servidor gratuito se "duerme" si nadie lo usa: la primera vez puede tardar hasta un minuto en responder.

## 2. Credenciales de prueba

> Solo para el **ambiente local** con la base de pruebas (`migrate:fresh --seed` + `DemoUsersSeeder`). En producción cada persona usa su propia cuenta.

| Usuario | Contraseña | Rol | Entra a |
|---|---|---|---|
| `admin` | `password` | Administrador | `/administrador/inicio` |
| `jefe` | `password` | Jefe de técnicos | `/jefe/inicio` |
| `carlos`, `laura` | `password` | Técnicos | `/tecnico/inicio` |
| `sofia` | `password` | Cajera (Caja 01) | `/cajera/inicio` |
| Súper usuario | La del `.env` (`SUPERUSER_*`) | Super usuario (pantallas del administrador con todos los permisos) | `/administrador/inicio` |

**Código de acceso en local:** con `MAIL_MAILER=log` el correo no se envía; el código de 6 dígitos aparece al final de `backend/storage/logs/laravel.log`, junto al texto "Usa este código". En PowerShell:

```powershell
Select-String -Path backend\storage\logs\laravel.log -Pattern '^\s+\d{6}\s*$' | Select-Object -Last 1
```

## 3. Iniciar sesión, código y contraseña

### 3.1 Iniciar sesión (A.1)
1. Escribe tu **usuario** (o correo) y tu **contraseña**.
2. Marca **Recordar este equipo** solo en una computadora tuya: la sesión sigue abierta aunque cierres el navegador.
3. Pulsa **Iniciar sesión**. Si los datos están mal, el aviso dice cuántos intentos te quedan; al tercer error la cuenta se bloquea y el administrador la desbloquea.

### 3.2 Código de verificación (A.1b)
1. Te llega un **código de 6 dígitos** al correo (vence en 10 minutos y solo sirve una vez).
2. Escríbelo y pulsa **Verificar y entrar**. Si te equivocas, el aviso dice cuántos intentos quedan.
3. ¿No llegó? Espera el contador y pulsa **Reenviar código**, o **Volver** para empezar de nuevo.

### 3.3 Primer ingreso: crea tu contraseña (A.5)
Cuando el administrador te da de alta (o te asigna una contraseña temporal), al entrar el sistema te pide:
1. **Nueva contraseña** (mínimo 8 caracteres, una mayúscula, un número y un símbolo; la barra indica qué tan segura es) y repetirla.
2. **Pregunta secreta** y su respuesta (no importan mayúsculas ni acentos). Sirve para recuperar tu contraseña.
3. **Guardar y entrar**: la contraseña temporal deja de funcionar.

### 3.4 ¿Olvidaste tu contraseña? (A.3 · A.4)
1. En el inicio de sesión pulsa **¿Olvidaste tu contraseña?**.
2. Escribe tu usuario o correo y pulsa **Continuar**.
3. Contesta tu **pregunta secreta**. Si es correcta, te llega una **contraseña temporal** al correo.
4. Entra con ella; el sistema te pide crear una nueva (3.3).
5. Si no tienes pregunta secreta, pídele una contraseña temporal al administrador.

### 3.5 Pantalla bloqueada
Tras 30 minutos sin usar el sistema, la pantalla se bloquea. Escribe tu contraseña para seguir donde estabas (no pide código).

## 4. Lo que comparten todos los roles

| Dónde | Qué hace |
|---|---|
| **Menú lateral** | Los destinos de tu rol. Se contrae a íconos; en celular se abre con ☰. Solo ves lo que tu rol tiene permitido. |
| **Campana** 🔔 | Avisos recientes (equipo listo, pedido que llega, presupuesto respondido…). **Ver todas las notificaciones** abre la lista con filtros y **Marcar todo como leído**. |
| **Tu nombre** (abajo del menú) | **Mi perfil**, **Cambiar contraseña** y **Cerrar sesión**. |
| **Mi perfil** | Tus datos, cambiar contraseña, **pregunta secreta** (si no la tienes, aparece un aviso amarillo "Configura tu pregunta secreta") y **Mis sesiones**: equipos donde tu cuenta está abierta; **Cerrar** saca a ese equipo y **Cerrar todas las demás** deja solo el actual. |

## 5. Cajera

Menú: **Inicio · Punto de venta · Ventas · Órdenes de servicio · Nueva orden · Entrega de equipo · Inventario · Clientes · Estadísticas · Corte de caja**.

### 5.1 Abrir turno
Al entrar a **Punto de venta** con la caja cerrada aparece **Abrir turno de caja**:
1. Revisa caja y turno (vienen preseleccionados con los que te asignó el administrador).
2. Cuenta el efectivo del cajón y escribe el total (o pulsa **Es justo el fondo asignado**).
3. **Abrir caja y empezar a vender**.

### 5.2 Vender (C2)
1. Busca por nombre, SKU o código de barras (o escanéalo) y pulsa Enter: el producto se agrega al ticket.
2. Cambia cantidades, aplica descuento (hasta el máximo que te asignaron) o elige **Cliente** si quiere factura.
3. **Cobrar** (Enter) y elige el método: **Efectivo** (montos rápidos y cambio), **Tarjeta** (número de autorización; se suma la comisión de la terminal), **Transferencia** (CLABE y rastreo) o **Mixto**.
4. Si el cliente tiene **nota de crédito**, aparece "Usar NC-…" y solo se cobra lo que falta.
5. **Confirmar cobro e imprimir**: sale el ticket con QR para facturar.

**Atajos:** F2 buscar · F4 cliente · F6 descuento · F7 producto temporal · F8 pausar venta · F9 ventas en espera · F12 cobrar · Esc cancelar.

### 5.3 Ventas, devoluciones y cancelaciones (C3)
En **Ventas** se ven las ventas del periodo (y los cobros de entrega de reparaciones). Al elegir una venta: **Reimprimir**, **Enviar** por correo, **Cancelar venta** o **Devolución** (efectivo, tarjeta, **nota de crédito** o **cambio por otro**).

### 5.4 Recibir un equipo (C5)
**Nueva orden** → busca o da de alta al cliente → datos del equipo (marca, modelo, IMEI, contraseña o patrón, accesorios, fotos) → falla reportada → anticipo opcional → **Registrar orden**. Se imprime la hoja de recepción con el **folio** y el QR para seguir la orden en el portal; el cliente recibe su acceso.

### 5.5 Órdenes de servicio (C4)
Lista de órdenes con su estado y filtros (por aprobar, listas, en bodega). En el detalle se responde en mostrador un presupuesto o cargo adicional que el cliente aceptó o rechazó en persona.

### 5.6 Entregar un equipo (C6)
**Entrega de equipo** → folio → quién recoge (el titular u otra persona con carta poder; la foto se toma con la cámara) → revisión → cobro del saldo → **Entregar**. Sale el comprobante de entrega.

### 5.7 Inventario, clientes y estadísticas
- **Inventario** (C7): catálogo con stock, entradas de mercancía, ajustes, movimientos (kárdex) e importar/exportar **Excel**.
- **Clientes** (C8): ficha, historial de equipos y compras, contraseña temporal del portal.
- **Estadísticas** (C9): ventas e ingresos por periodo.

### 5.8 Corte de caja (C10)
**Corte de caja** muestra lo esperado por método; registra retiros e ingresos, cuenta el efectivo y **Cerrar turno**. El administrador revisa el corte después.

## 6. Jefe de técnicos

Menú: **Inicio · Tablero de órdenes · Por cotizar · Garantías · Mensajes · Refacciones · Inventario · Técnicos · Equipos terminados · Configuración**.

| Pantalla | Qué hace |
|---|---|
| **Tablero de órdenes** (J2) | Las órdenes por columna de estado. **Asignar** a un técnico (con fecha prometida, prioridad y nota), cambiar prioridad y agregar notas internas. |
| **Por cotizar** (J3) | Revisar el diagnóstico del técnico y **Enviar presupuesto** (mano de obra del tabulador, refacciones por SKU y vigencia), re-cotizar, confirmar "sin reparación" o regresar al técnico. |
| **Garantías** (J4) | Dictaminar las garantías: sin costo, con costo o sin reparar. |
| **Mensajes** (J11) | Chat con los clientes del portal, con respuestas rápidas y modo "no disponible hoy". |
| **Refacciones · Inventario** (J5 · J6) | Pedidos a proveedores y solicitudes de los técnicos; stock del taller. |
| **Técnicos · Equipos terminados** (J7 · J8) | Carga de cada técnico; equipos listos, en bodega y almacenaje. |
| **Configuración** (J9) | Tabulador de mano de obra, tiempos, garantía, bodega y horario del chat. |

## 7. Técnico

Menú: **Inicio · Equipos asignados · Banco de trabajo · Garantías · Refacciones · Mi historial**.

1. **Equipos asignados** (T2): lo que te asignó el jefe, por prioridad.
2. **Banco de trabajo** (T3): **Iniciar** arranca el cronómetro (solo una orden a la vez) → **Diagnóstico** (lo revisa el jefe para cotizar) → con el presupuesto aprobado, marca los pasos del trabajo → **Equipo listo** (o **Daño adicional**, **Pausar**, **Devolver a caja**).
3. **Garantías** (T4): revisar el equipo que regresó y reportar.
4. **Refacciones** (T5): pedir piezas al jefe.
5. **Mi historial** (T6): equipos terminados y tiempos.

En tablet el banco tiene una vista de pantalla completa.

## 8. Administrador y súper usuario

Menú: **Inicio · Ventas y utilidad · Taller · Cortes de caja · Catálogo y precios · Proveedores · Facturación · Usuarios y permisos · Bitácora · Configuración**.

| Pantalla | Qué hace |
|---|---|
| **Usuarios y permisos** (AD7) | **Nuevo usuario** (le llega su acceso por correo), editar, desactivar, **asignar contraseña temporal** y desbloquear, dispositivos permitidos y **Permisos por rol**. |
| **Ventas y utilidad · Taller** (AD2) | Reportes del mes con gráficas; **Exportar Excel**. Taller incluye las calificaciones del portal. |
| **Cortes de caja** (AD3) | Revisar cada corte: la diferencia se descuenta, se absorbe o se investiga. |
| **Catálogo y precios · Proveedores** (AD4 · AD5) | Precios, márgenes y ajustes en grupo; proveedores y estado de cuenta. |
| **Facturación** (AD6) | Facturas emitidas, factura global y autofactura. |
| **Bitácora** (AD8) | Quién hizo qué y cuándo; exportar a Excel, CSV o PDF. |
| **Configuración** (AD9) | Datos del negocio, cajas y formas de pago (comisión de tarjeta), documentos, taller, facturación, mensajes automáticos y correo. |

El **súper usuario** usa las mismas pantallas con todos los permisos; el administrador no puede editarlo ni bloquearlo.

## 9. Portal del cliente

Dirección: **/portal**. El cliente recibe su acceso (correo y contraseña temporal) al dejar su primer equipo.

1. **Entrar** con correo y contraseña; la primera vez crea la suya y su pregunta secreta.
2. **Mis equipos**: cada equipo con su estado y avance.
3. En el **seguimiento** de un equipo: aprobar o rechazar el **presupuesto** o el **cargo adicional**, ver la garantía restante, descargar el comprobante y **calificar** el servicio.
4. **Solicitar garantía**: falla, desde cuándo y fotos.
5. **Chat** con el taller sobre su equipo (en horario de atención).
6. **Solicitar factura** (también sin sesión, en `/portal/factura`) con el folio y el total del ticket.
7. **¿Olvidaste tu contraseña?**: correo → pregunta secreta → contraseña temporal al correo.

## 10. Problemas comunes

| Problema | Qué hacer |
|---|---|
| "No hay conexión con el servidor" | La API no responde: en local, revisa que corra `php artisan serve`; en producción, espera un minuto (el servidor se estaba despertando). |
| No llega el código | Revisa correo no deseado; espera y pulsa **Reenviar código**. En local, el código está en `laravel.log`. |
| "Tu cuenta está bloqueada" | Tras 3 intentos fallidos. El administrador la desbloquea en Usuarios y permisos. |
| No puedo recuperar mi contraseña | Si no tienes pregunta secreta, pide una temporal al administrador. Después configúrala en Mi perfil. |
| Una pantalla me regresa al Inicio | Tu rol no tiene permiso para esa sección. |
| El POS dice "Sin conexión" | Puedes seguir cobrando en efectivo; las ventas se guardan en el equipo y se suben al volver el internet. |
