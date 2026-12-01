# Manual de usuario de SHURI

SHURI es el sistema de **SHURI Reparaciones y Ventas**: recepción y reparación de equipos electrónicos, venta de mostrador, inventario, caja y un portal para que el cliente siga su reparación.

Este manual explica cómo usar el sistema según tu puesto. Para probarlo paso a paso con un ejemplo, usa la [guía de prueba manual](pruebas/guia-de-prueba-manual.md).

## Índice
1. [Dónde se entra](#1-dónde-se-entra)
2. [Cuentas de prueba](#2-cuentas-de-prueba)
3. [Iniciar sesión y tu cuenta](#3-iniciar-sesión-y-tu-cuenta)
4. [Cajera](#4-cajera)
5. [Jefe de técnicos](#5-jefe-de-técnicos)
6. [Técnico](#6-técnico)
7. [Administrador y Super usuario](#7-administrador-y-super-usuario)
8. [Portal del cliente](#8-portal-del-cliente)
9. [Estados de una orden](#9-estados-de-una-orden)
10. [Preguntas frecuentes](#10-preguntas-frecuentes)

---

## 1. Dónde se entra

| Quién | Dirección |
|---|---|
| Personal del taller (cajera, jefe, técnico, administrador) | https://shuri-six.vercel.app/iniciar-sesion |
| Clientes | https://shuri-six.vercel.app/portal |

Funciona en computadora, tableta y celular. Las pantallas se acomodan al tamaño de la pantalla.

> Si el sistema no se usó en un rato, la primera vez puede tardar cerca de un minuto en responder (el servidor gratuito se "despierta"). Después funciona normal.

---

## 2. Cuentas de prueba

### En producción
| Rol | Usuario | Contraseña |
|---|---|---|
| Super usuario | `brisa` | Se entrega por separado al profesor (no se publica en el repositorio). |
| Administrador, cajera, jefe de técnicos y técnico | Los da de alta el Super usuario en **Usuarios y permisos** | Cada uno recibe una contraseña temporal en su correo. |

### En local (con los seeders de prueba)
Con `php artisan migrate:fresh --seed` y después `php artisan db:seed --class="Database\Seeders\Pruebas\DemoUsersSeeder"`:

| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | `admin` | `password` |
| Jefe de técnicos | `jefe` | `password` |
| Técnico | `carlos` / `laura` | `password` |
| Cajera | `sofia` | `password` |

En local, con `MAIL_MAILER=log` en `backend/.env`, los códigos MFA se leen en `backend/storage/logs/laravel.log`.

---

## 3. Iniciar sesión y tu cuenta

### 3.1 Entrar
1. Escribe tu **usuario o correo** y tu **contraseña**.
2. Te llega un **código de 6 dígitos** a tu correo (MFA). Escríbelo. Si no llega, revisa *spam* o pide uno nuevo.
3. Entras a tu inicio. Cada puesto ve solo su menú.

### 3.2 Primer ingreso
Si entraste con una contraseña temporal, el sistema te pide:
1. **Crear tu contraseña**: mínimo 8 caracteres, con mayúsculas, minúsculas y números.
2. **Elegir tu pregunta de seguridad** y su respuesta. La usarás si olvidas tu contraseña.

### 3.3 Olvidé mi contraseña
En la pantalla de acceso → **¿Olvidaste tu contraseña?** → escribe tu usuario → responde tu pregunta de seguridad → te llega una **contraseña temporal** por correo. Al entrar con ella creas una nueva.

### 3.4 Bloqueo de cuenta
- Después de **3 intentos** con contraseña equivocada la cuenta se bloquea. El **administrador** la desbloquea en *Usuarios y permisos*.
- Si dejas el sistema **30 minutos sin usar**, la pantalla se bloquea; escribe tu contraseña para seguir.

### 3.5 Mi perfil y mis sesiones
En tu nombre (menú) → **Mi perfil**: cambia tu contraseña o tu pregunta de seguridad y revisa **dónde tienes la sesión abierta** (computadora, celular). Puedes **cerrar una sesión de otro dispositivo** desde ahí.

### 3.6 Notificaciones
La **campana** de arriba avisa lo que te toca: una orden asignada, un mensaje del cliente, una refacción lista, etc.

---

## 4. Cajera

| Menú | Para qué |
|---|---|
| Inicio | Resumen del día y apertura de caja |
| Punto de venta | Cobrar productos y servicios |
| Ventas | Historial, cancelaciones y devoluciones |
| Órdenes de servicio / Nueva orden | Recibir equipos y darles seguimiento |
| Entrega de equipo | Entregar y cobrar equipos reparados |
| Inventario | Existencias, entradas de mercancía y ajustes |
| Clientes | Datos, historial y acceso al portal |
| Estadísticas | Ventas y servicios del periodo |
| Corte de caja | Cerrar el turno |

### 4.1 Abrir turno
Al entrar, **Abrir turno**: aparecen tu caja y tu turno asignados (marcado "tu turno"). Escribe el **fondo inicial** contado y confirma. Si otra cajera ya tiene abierta esa caja, el sistema no deja abrirla.

### 4.2 Recibir un equipo (Nueva orden)
1. **Nueva orden** → busca al cliente o captura uno nuevo (nombre, teléfono, **correo real**: ahí le llega su acceso al portal).
2. Datos del equipo: tipo, marca, modelo, IMEI o serie, color, **falla que reporta**, accesorios que deja y estado físico.
3. **Fotos del equipo** (hasta 6): toma o sube fotos de cómo llegó. Las verán el jefe y el técnico.
4. Anticipo (opcional) y forma de pago.
5. **Registrar**: se genera el **folio** (ej. `OS-2026-00012`) y la **hoja de recepción** para imprimir con las cláusulas y la contraseña temporal del portal.

### 4.3 Punto de venta
Busca por nombre, SKU o código de barras → agrega al carrito → aplica descuento si lo necesitas (más del 10 % pide autorización) → cobra en efectivo, tarjeta, transferencia o mixto → imprime el ticket. Puedes **poner una venta en espera** y retomarla.

### 4.4 Entregar un equipo
**Entrega de equipo** → busca por folio o cliente → revisa el saldo (reparación − anticipo, más almacenaje si aplica) → verifica identificación de quien recoge → cobra → **Entregar**. Desde ese día corre la garantía.

### 4.5 Devoluciones y cancelaciones
**Ventas** → la venta → **Cancelar** toda la venta o **Devolver** piezas (dentro de los días que marque la configuración): el producto regresa al inventario y se genera una **nota de crédito** que el cliente usa en otra compra.

### 4.6 Corte de caja
**Corte de caja** → cuenta el efectivo → el sistema lo compara con lo esperado (fondo + cobros + anticipos − retiros − pagos a proveedor) → **Cerrar turno**. Si hay diferencia, el administrador la revisa.

---

## 5. Jefe de técnicos

| Menú | Para qué |
|---|---|
| Tablero de órdenes | Todas las órdenes del taller; asignar, priorizar y anotar |
| Por cotizar | Armar presupuestos con el diagnóstico del técnico |
| Garantías | Dictaminar si aplica la garantía |
| Mensajes | Chat con los clientes |
| Refacciones / Inventario | Solicitudes de piezas de los técnicos y existencias |
| Técnicos | Carga de trabajo de cada técnico |
| Equipos terminados | Listos para entregar, bodega y almacenaje |
| Configuración | Reglas del taller y tabulador de mano de obra |

### 5.1 Asignar
**Tablero de órdenes** → la orden → elige al **técnico** (se ve su carga de trabajo), la prioridad y una fecha prometida.

### 5.2 Cotizar
**Por cotizar** → la orden: ves el diagnóstico del técnico **con sus fotos** → agrega las **refacciones del inventario** y la **mano de obra** (del tabulador) → **Enviar presupuesto**. Al cliente le llega un correo y lo aprueba en su portal (o la cajera registra su respuesta en mostrador).

También desde aquí: **re-cotizar** si el técnico encontró un daño adicional, **confirmar "sin reparación"** o **regresar la orden** al técnico.

### 5.3 Mensajes
**Mensajes** → la conversación del cliente → responde, usa **respuestas rápidas**, **comparte el estado** de su equipo o manda una **foto del avance** (botón *Foto del avance*; lo que escribiste va como pie de foto). Los clientes no pueden mandar fotos.

### 5.4 Garantías
**Garantías** → la solicitud → revisa el reporte y las fotos del técnico → dictamina: **aplica** (sin costo), **no aplica** o **aplica con costo**.

---

## 6. Técnico

| Menú | Para qué |
|---|---|
| Equipos asignados | Tus órdenes por atender |
| Banco de trabajo | Diagnosticar y reparar |
| Garantías | Revisar equipos que regresaron por garantía |
| Refacciones | Pedir piezas para tus órdenes |
| Mi historial | Lo que ya terminaste |

### 6.1 Diagnosticar
**Banco de trabajo** → la orden → **Iniciar** (arranca el cronómetro) → revisa el equipo y las **fotos de recepción** → escribe el diagnóstico, la causa, la refacción que propones y el nivel de mano de obra → agrega **fotos del diagnóstico** → **Enviar diagnóstico**. La orden pasa al jefe para cotizar.

Si falta un dato del cliente (por ejemplo el PIN), usa **Necesito información**. Si el equipo no tiene arreglo, **Sin reparación**.

### 6.2 Reparar
Cuando el cliente aprueba, la orden vuelve a tu banco → **Iniciar** → marca los pasos → usa las refacciones (se descuentan del inventario) → si encuentras otro daño, **Daño adicional** (el jefe re-cotiza) → al terminar, **Equipo listo** con lo que hiciste y fotos de salida. Al cliente le llega el aviso.

Puedes **pausar** el cronómetro si te detienes. Solo ves y modificas tus órdenes asignadas.

---

## 7. Administrador y Super usuario

| Menú | Para qué |
|---|---|
| Inicio | Indicadores del negocio |
| Ventas y utilidad / Taller | Reportes de ingresos, utilidad y desempeño de técnicos |
| Cortes de caja | Revisar cortes con diferencia |
| Catálogo y precios | Productos, precios y costos |
| Proveedores | Pedidos, recepción de mercancía y cuentas por pagar |
| Facturación | Facturas, factura global y cancelaciones |
| Usuarios y permisos | Alta de personal, roles, permisos y sesiones |
| Bitácora | Quién hizo qué y cuándo |
| Configuración | Datos del negocio, cajas, formas de pago, documentos, mensajes y correo |

### 7.1 Dar de alta personal
**Usuarios y permisos → Nuevo usuario**: nombre, usuario, **correo real**, rol; para cajeras, su **caja y turno** (Matutino, Vespertino o Completo) y su descuento máximo. Al guardar, la persona recibe su contraseña temporal.

Desde ahí también se **desbloquea** una cuenta, se asigna una **contraseña temporal**, se **cierran sesiones** de un empleado y se editan los **permisos por rol**.

### 7.2 Cajas
**Configuración → Cajas y pagos**: **Agregar caja** (se crea al guardar), editar fondo inicial y terminal, y **Desactivar** una caja que ya no se usa (sus cortes se conservan). No se puede desactivar una caja con turno abierto.

### 7.3 Super usuario
Tiene todos los permisos, incluidos los del técnico. Es la única cuenta que puede dar de alta administradores y el administrador no la ve. Hay una sola.

---

## 8. Portal del cliente

1. Entra a `/portal` con tu **correo** y la **contraseña temporal** que llegó a tu correo (o viene en tu hoja de recepción). Vence a las 72 horas.
2. Crea tu contraseña y elige tu pregunta de seguridad.
3. **Mis equipos**: tus equipos y su estado.
4. En cada equipo: **seguimiento** paso a paso, **presupuesto** para aprobar o rechazar, **chat** con el jefe de técnicos (te puede mandar fotos del avance), **garantía** y **calificación** del servicio.
5. **Factura**: con los datos de tu ticket puedes pedir tu factura.

---

## 9. Estados de una orden

```mermaid
flowchart LR
    A[Recibido] --> B[Asignado] --> C[En diagnóstico] --> D[En cotización] --> E[Presupuesto pendiente]
    E -- aprueba --> F[En reparación] --> G[Listo para recoger] --> H[Entregado y pagado]
    E -- rechaza --> I[Presupuesto rechazado] --> G
    C -- sin arreglo --> J[Sin reparación] --> G
    G -- no lo recoge --> K[En abandono] --> L[Desechado]
```

| Estado | Qué significa | Quién actúa |
|---|---|---|
| Recibido | El equipo llegó al mostrador | Jefe (asignar) |
| Asignado / En diagnóstico | Un técnico lo revisa | Técnico |
| En cotización | El técnico terminó; el jefe arma el presupuesto | Jefe |
| Presupuesto pendiente | Espera la respuesta del cliente | Cliente |
| En reparación | El cliente aprobó | Técnico |
| Listo para recoger | Terminado; el cliente pasa a pagar y recoger | Cajera |
| Entregado y pagado | Cerrado; corre la garantía | — |

---

## 10. Preguntas frecuentes

| Pregunta | Respuesta |
|---|---|
| No me llega el código MFA | Revisa *spam*. Espera un minuto y pide otro. Si sigue sin llegar, avisa al administrador. |
| No veo una orden que me asignaron | Las órdenes se actualizan cada minuto; también al volver a la pestaña. Si no aparece, recarga con Ctrl + F5. |
| No se guardó una foto | Junto a las fotos aparece en rojo el motivo. Solo se aceptan imágenes de hasta 5 MB. |
| Olvidé mi contraseña y no recuerdo mi pregunta | El administrador te asigna una contraseña temporal desde *Usuarios y permisos*. |
| ¿Por qué no puedo abrir la caja? | Otra cajera la tiene abierta; debe hacer su corte primero, o elige otra caja. |
