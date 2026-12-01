# 🎨 SHURI · Frontend (SPA)

**Angular 17 · TypeScript · Tailwind CSS / Angular Material**

Documentación del frontend: prototipo, navegación, pantallas por rol, sistema de diseño e instalación.
Responsable: **Félix Martínez** (Frontend & UX/UI). ← [Volver al README principal](../README.md)

## Índice

1. [Prototipo](#1-prototipo)
2. [Mapa de navegación](#2-mapa-de-navegación)
3. [Pantallas por rol](#3-pantallas-por-rol)
4. [Sistema de diseño](#4-sistema-de-diseño)
5. [Instalación](#5-instalación)
6. [📖 Manual de usuario](#6--manual-de-usuario)

---

## 1. Prototipo

Prototipo de alta fidelidad en **Figma**: [abrir en Figma](https://www.figma.com/design/wUFXid6RcC3a6H9iEdokWi/Untitled?node-id=62-22047&t=5qUdxVh60Zgiw0Ah-0).
La exportación completa está en [`docs/diseno/`](../docs/diseno/). Cada imagen es una sección de Figma con todas sus pantallas en orden.

| Dispositivo | Tamaño base | Uso |
|---|---|---|
| Escritorio | 1440 × 900 (menú lateral de 184 px) | Administrador, Cajera, Jefe de Técnicos, Técnico |
| Escritorio compacto | 1366 × 768 (riel de 72 px) | Monitores de mostrador |
| Tablet | 1180 × 820 | Técnico en el banco de trabajo |
| Celular | 390 × 844 | Portal del cliente y Jefe de Técnicos en movimiento |

---

## 2. Mapa de navegación

```mermaid
flowchart TD
    Login["🔐 Acceso del personal<br/>(usuario + contraseña;<br/>temporal la primera vez)"] --> RBAC{"¿Rol?"}

    RBAC -->|Administrador| AD1["AD1 Inicio"]
    AD1 --> AD2["AD2 Reportes"] & AD3["AD3 Cortes de caja"] & AD4["AD4 Catálogo y precios"]
    AD1 --> AD5["AD5 Proveedores"] & AD6["AD6 Facturación"] & AD7["AD7 Usuarios y permisos"]
    AD1 --> AD8["AD8 Bitácora"] & AD9["AD9 Configuración"]

    RBAC -->|Cajera| C1["01 Inicio y apertura de caja"]
    C1 --> C2["02 Punto de venta"] & C3["03 Ventas"] & C4["04 Órdenes de servicio"]
    C4 --> C5["05 Nueva orden"] & C6["06 Entrega de equipo"]
    C1 --> C7["07 Inventario"] & C8["08 Clientes"] & C9["09 Estadísticas"]
    C1 --> C10["10 Corte de caja"] --> C11["11 Documentos impresos"]

    RBAC -->|Jefe de Técnicos| J1["J1 Inicio"]
    J1 --> J2["J2 Tablero de órdenes"] --> J3["J3 Cotizar"]
    J1 --> J4["J4 Garantías"] & J5["J5 Refacciones"] & J6["J6 Inventario"]
    J1 --> J7["J7 Técnicos"] & J8["J8 Equipos terminados"] & J11["J11 Mensajes de clientes"]

    RBAC -->|Técnico| T1["T1 Inicio"]
    T1 --> T2["T2 Equipos asignados"] --> T3["T3 Banco de trabajo"]
    T1 --> T4["T4 Garantías"] & T5["T5 Refacciones"] & T6["T6 Mi historial"]

    Portal["🌐 Portal del cliente<br/>(correo + contraseña)"] --> P1["P1 Acceso y mis equipos"]
    P1 --> P2["P2 Seguimiento de la reparación"]
    P1 --> P3["P3 Garantía"] & P4["P4 Información"] & P5["P5 Chat con el jefe"]
    J11 -. chat .- P5
```

---

## 3. Pantallas por rol

| Entorno | Pantallas | Versiones |
|---|---|---|
| **Acceso** | A.1–A.6: inicio de sesión, datos incorrectos, olvidé mi contraseña, crear y cambiar contraseña. | Escritorio |
| **Administrador** | AD1 Inicio · AD2 Reportes · AD3 Cortes de caja · AD4 Catálogo y precios · AD5 Proveedores · AD6 Facturación · AD7 Usuarios y permisos (asignar contraseña temporal) · AD8 Bitácora · AD9 Configuración (negocio, marca y correo). | Escritorio |
| **Cajera** | 01 Inicio y apertura de caja · 02 Punto de venta · 03 Ventas · 04 Órdenes de servicio · 05 Nueva orden · 06 Entrega de equipo · 07 Inventario · 08 Clientes · 09 Estadísticas · 10 Corte de caja · 11 Documentos impresos. | Escritorio |
| **Jefe de Técnicos** | J1 Inicio · J2 Tablero de órdenes · J3 Cotizar · J4 Garantías · J5 Refacciones · J6 Inventario · J7 Técnicos · J8 Equipos terminados · J9 Configuración · J11 Mensajes de clientes. | Escritorio + J10 celular |
| **Técnico** | T1 Inicio · T2 Equipos asignados · T3 Banco de trabajo · T4 Garantías · T5 Refacciones · T6 Mi historial. | Escritorio + T7 tablet |
| **Portal del cliente** | P1 Acceso y mis equipos · P2 Seguimiento de la reparación · P3 Garantía (solo si se solicita) · P4 Información · P5 Chat con el Jefe de Técnicos · P6 Correos que recibe el cliente. | Celular |
| **Sistema de diseño** | Componentes, tokens (color, espaciado, radios, sombras), iconos, reglas de comportamiento y versión a 1366 px. | — |

<details>
<summary><b>Ver todas las pantallas</b></summary>

| Módulo | Archivos |
|---|---|
| Acceso | [00 Acceso del personal](../docs/diseno/01-acceso/00-acceso-del-personal.png) |
| Administrador | [AD1](../docs/diseno/02-administrador/ad1-inicio.png) · [AD2](../docs/diseno/02-administrador/ad2-reportes.png) · [AD3](../docs/diseno/02-administrador/ad3-cortes-de-caja.png) · [AD4](../docs/diseno/02-administrador/ad4-catalogo-y-precios.png) · [AD5](../docs/diseno/02-administrador/ad5-proveedores.png) · [AD6](../docs/diseno/02-administrador/ad6-facturacion.png) · [AD7](../docs/diseno/02-administrador/ad7-usuarios-y-permisos.png) · [AD8](../docs/diseno/02-administrador/ad8-bitacora.png) · [AD9](../docs/diseno/02-administrador/ad9-configuracion.png) |
| Cajera | [01](../docs/diseno/03-cajera/01-inicio-y-apertura-de-caja.png) · [02](../docs/diseno/03-cajera/02-punto-de-venta.png) · [03](../docs/diseno/03-cajera/03-ventas.png) · [04](../docs/diseno/03-cajera/04-ordenes-de-servicio.png) · [05](../docs/diseno/03-cajera/05-nueva-orden-de-servicio.png) · [06](../docs/diseno/03-cajera/06-entrega-de-equipo.png) · [07](../docs/diseno/03-cajera/07-inventario.png) · [08](../docs/diseno/03-cajera/08-clientes.png) · [09](../docs/diseno/03-cajera/09-estadisticas.png) · [10](../docs/diseno/03-cajera/10-corte-de-caja.png) · [11](../docs/diseno/03-cajera/11-documentos-impresos.png) |
| Jefe de Técnicos | [J1](../docs/diseno/04-jefe-de-tecnicos/j1-inicio.png) · [J2](../docs/diseno/04-jefe-de-tecnicos/j2-tablero-de-ordenes.png) · [J3](../docs/diseno/04-jefe-de-tecnicos/j3-cotizar.png) · [J4](../docs/diseno/04-jefe-de-tecnicos/j4-garantias.png) · [J5](../docs/diseno/04-jefe-de-tecnicos/j5-refacciones.png) · [J6](../docs/diseno/04-jefe-de-tecnicos/j6-inventario.png) · [J7](../docs/diseno/04-jefe-de-tecnicos/j7-tecnicos.png) · [J8](../docs/diseno/04-jefe-de-tecnicos/j8-equipos-terminados.png) · [J9](../docs/diseno/04-jefe-de-tecnicos/j9-configuracion.png) · [J10](../docs/diseno/04-jefe-de-tecnicos/j10-version-celular.png) · [J11](../docs/diseno/04-jefe-de-tecnicos/j11-mensajes-de-clientes.png) |
| Técnico | [T1](../docs/diseno/05-tecnico/t1-inicio.png) · [T2](../docs/diseno/05-tecnico/t2-equipos-asignados.png) · [T3](../docs/diseno/05-tecnico/t3-banco-de-trabajo.png) · [T4](../docs/diseno/05-tecnico/t4-garantias.png) · [T5](../docs/diseno/05-tecnico/t5-refacciones.png) · [T6](../docs/diseno/05-tecnico/t6-mi-historial.png) · [T7](../docs/diseno/05-tecnico/t7-version-tablet.png) |
| Portal del cliente | [P1](../docs/diseno/06-portal-cliente/p1-acceso-y-mis-equipos.png) · [P2](../docs/diseno/06-portal-cliente/p2-seguimiento-de-la-reparacion.png) · [P3](../docs/diseno/06-portal-cliente/p3-garantia-solo-si-se-solicita.png) · [P4](../docs/diseno/06-portal-cliente/p4-informacion.png) · [P5](../docs/diseno/06-portal-cliente/p5-chat-con-el-jefe-de-tecnicos.png) · [P6](../docs/diseno/06-portal-cliente/p6-correos-que-recibe-el-cliente.png) |
| Componentes | [Componentes y tokens](../docs/diseno/07-componentes/componentes-y-tokens.png) · [Iconos y navegación](../docs/diseno/07-componentes/componentes-parte-2-iconos-navegacion-portal.png) · [Chat, marca y celular](../docs/diseno/07-componentes/componentes-parte-3-chat-marca-y-celular.png) · [Reglas de comportamiento](../docs/diseno/07-componentes/reglas-de-comportamiento-para-desarrollo.png) · [Versión 1366 px](../docs/diseno/07-componentes/comportamiento-a-1366-px-menu-compacto.png) |

</details>

---

## 4. Sistema de diseño

| Recurso | Contenido |
|---|---|
| [Componentes y tokens](../docs/diseno/07-componentes/componentes-y-tokens.png) | Colores, tipografía, espaciado, radios y sombras. |
| [Iconos y navegación](../docs/diseno/07-componentes/componentes-parte-2-iconos-navegacion-portal.png) | Iconografía y navegación del portal. |
| [Chat, marca y celular](../docs/diseno/07-componentes/componentes-parte-3-chat-marca-y-celular.png) | Componentes del chat y adaptación a celular. |
| [Reglas de comportamiento](../docs/diseno/07-componentes/reglas-de-comportamiento-para-desarrollo.png) | Cómo deben comportarse los componentes al programarlos. |
| [Versión 1366 px](../docs/diseno/07-componentes/comportamiento-a-1366-px-menu-compacto.png) | Menú compacto para pantallas pequeñas. |

**Colores por estado de la orden:** azul (recibido / asignado) · amarillo y naranja (diagnóstico / presupuesto pendiente) · verde (listo / aprobado) · rojo y gris (rechazado / en abandono).
**Tipografía:** sans-serif moderna (Inter / Roboto).

---

## 5. Instalación

**Requisitos:** Node.js 18+, Angular CLI 17 (`npm install -g @angular/cli@17`).

```bash
cd frontend
npm install
ng serve                      # http://localhost:4200
```

| Comando | Uso |
|---|---|
| `ng serve` | Servidor de desarrollo con recarga automática. |
| `ng build` | Compila el proyecto en `dist/`. |
| `ng test` | Ejecuta las pruebas unitarias. |
| `ng generate component <nombre>` | Crea un componente nuevo. |

---

## 6. 📖 Manual de usuario

Guía para usar SHURI según el rol de cada persona. Las imágenes son **capturas reales del sistema funcionando** con datos de ejemplo (diciembre de 2026); las del portal del cliente están en tamaño celular, que es como lo usan los clientes.

### Contenido

- [6.1 Antes de empezar](#61-antes-de-empezar)
- [6.2 Iniciar sesión](#62-iniciar-sesión)
- [6.3 Mi perfil, contraseña y sesiones](#63-mi-perfil-contraseña-y-sesiones)
- [6.4 Cajera](#64-cajera)
- [6.5 Jefe de técnicos](#65-jefe-de-técnicos)
- [6.6 Técnico](#66-técnico)
- [6.7 Administrador](#67-administrador)
- [6.8 Portal del cliente](#68-portal-del-cliente)
- [6.9 Recorrido completo de una reparación](#69-recorrido-completo-de-una-reparación)
- [6.10 Problemas frecuentes](#610-problemas-frecuentes)

---

### 6.1 Antes de empezar

**¿Qué necesito?** Un navegador actualizado (Chrome, Edge, Firefox o Safari) y la dirección del sistema:

| Ambiente | Dirección |
|---|---|
| En la nube (producción) | La dirección publicada del frontend (README principal, sección 20) |
| En una computadora del equipo (desarrollo) | `http://localhost:4200` con el backend corriendo (`php artisan serve`) |

**Roles del sistema.** Cada persona ve solo el menú de su rol:

| Rol | Qué hace | Entra por |
|---|---|---|
| **Cajera** | Cobra en el punto de venta, recibe y entrega equipos, abre y cierra la caja | Acceso del personal |
| **Jefe de técnicos** | Asigna órdenes, cotiza reparaciones, decide garantías y atiende el chat de clientes | Acceso del personal |
| **Técnico** | Diagnostica y repara los equipos que tiene asignados | Acceso del personal |
| **Administrador** | Administra usuarios, catálogo, precios, reportes, cortes, bitácora y configuración | Acceso del personal |
| **Cliente** | Consulta el avance de su equipo, aprueba presupuestos, pide garantías y escribe al jefe | Portal del cliente (`/portal`) |

**¿Cómo obtengo una cuenta?**
- **Personal:** el **administrador** la crea en *Usuarios y permisos* ([6.7](#67-administrador)). Llega un correo con una **contraseña temporal**.
- **Clientes:** la **cajera** los registra al recibir su equipo. Llega un correo con el folio y una **contraseña temporal** del portal, que también va impresa en la hoja de recepción.

**Usuarios de prueba (solo en desarrollo).** En una base local se crean con `php artisan db:seed --class="Database\Seeders\Pruebas\DemoUsersSeeder"`. Todos usan la contraseña `password`:

| Usuario | Rol |
|---|---|
| `admin` | Administrador |
| `jefe` | Jefe de técnicos |
| `carlos`, `laura` | Técnicos |
| `sofia` | Cajera (Caja 01) |

---

### 6.2 Iniciar sesión

![Pantalla de inicio de sesión](../docs/manual/01-acceso-iniciar-sesion.png)

1. Escribe tu **usuario o correo** y tu **contraseña**.
2. Presiona **Iniciar sesión**.

![Código de verificación (MFA)](../docs/manual/02-acceso-codigo-mfa.png)

3. El sistema te envía un **código de 6 dígitos a tu correo** (autenticación de dos pasos). Escríbelo y presiona **Verificar y entrar**.
   - El código **vence en 10 minutos** y solo sirve **una vez**.
   - Si no llega, espera un minuto y presiona **Reenviar código**.
   - *En desarrollo* el correo no se envía: el código aparece al final de `backend/storage/logs/laravel.log` (con `MAIL_MAILER=log`).
4. Entras directamente al **inicio de tu rol**.

**Primera vez (contraseña temporal).** El sistema te pide **crear tu propia contraseña** (mínimo 8 caracteres, con mayúscula, número y símbolo) y elegir una **pregunta secreta** para recuperarla si la olvidas.

**¿Olvidaste tu contraseña?** En la pantalla de inicio de sesión presiona **Olvidé mi contraseña**, escribe tu usuario o correo, responde tu **pregunta secreta** y recibirás una **contraseña temporal** por correo.

**Seguridad:**
- Con **3 contraseñas incorrectas seguidas** la cuenta se **bloquea** y solo el administrador puede desbloquearla.
- Después de **30 minutos sin uso**, la pantalla se bloquea y pide tu contraseña.
- Si escribes en la barra de direcciones una pantalla que no es de tu rol, el sistema te regresa a tu inicio.

---

### 6.3 Mi perfil, contraseña y sesiones

Abre **Mi perfil** desde tu nombre, en la esquina inferior izquierda del menú.

![Mi perfil](../docs/manual/03-perfil-sesiones.png)

| Sección | Para qué sirve |
|---|---|
| **Mis datos** | Tu usuario, correo, rol y descuento máximo permitido |
| **Cambiar contraseña** | Pide la actual y la nueva. Al cambiarla se **cierran tus sesiones en otros equipos** |
| **Pregunta secreta** | Cambiar la pregunta que se usa para recuperar la contraseña |
| **Mis sesiones** | Lista de los equipos donde tienes la sesión abierta. Puedes **cerrar una** o **cerrar todas las demás**: si no reconoces un equipo, ciérralo y cambia tu contraseña |

---

### 6.4 Cajera

#### Inicio y apertura de caja

![Inicio de la cajera](../docs/manual/10-cajera-inicio.png)

Al entrar ves el **estado de tu caja**, accesos rápidos (**Nueva venta F1**, **Nueva orden F3**, **Entregar equipo F4**, **Buscar folio F5**), lo vendido en el turno, el efectivo en caja, los equipos listos para entregar y el stock bajo.

**Abrir la caja:** si la caja está cerrada, presiona **Abrir turno de caja**, cuenta el **fondo inicial** y confírmalo. Sin turno abierto puedes consultar, pero no cobrar ni entregar equipos.

#### Punto de venta

![Punto de venta](../docs/manual/11-cajera-punto-de-venta.png)

1. **Busca** el producto por nombre, SKU o **escanea el código de barras** (F2).
2. Ajusta cantidades. Si el cliente lo pide, asígnale un **cliente** (F4) y aplica un **descuento** (F6). Un descuento mayor a tu límite pide la **clave de autorización** de un superior.
3. Presiona **Cobrar** (F12 o Enter), elige el método (efectivo, tarjeta, transferencia o mixto) y registra lo recibido; el sistema calcula el cambio.
4. Se genera el **ticket** y el inventario se descuenta en ese momento.

También puedes **pausar** una venta (F8) y retomarla desde **En espera** (F9). La barra inferior muestra todos los atajos.

#### Ventas

![Ventas del turno](../docs/manual/12-cajera-ventas.png)

Historial de ventas. Desde aquí se **reimprime** un ticket, se **cancela** una venta del turno abierto o se registra una **devolución** (en efectivo o con nota de crédito).

#### Nueva orden de servicio (recibir un equipo)

![Recepción de taller](../docs/manual/14-cajera-nueva-orden.png)

1. **A · Datos del cliente:** búscalo por teléfono, nombre o correo. Si es nuevo, captura sus datos (el **correo es obligatorio**, ahí recibe su acceso al portal).
2. **B · Equipo y condición física:** tipo, marca, modelo, IMEI o serie, PIN (se guarda cifrado y **no se imprime**), accesorios que deja, **falla reportada** y **condición física**. Puedes tomar hasta 6 fotos.
3. **C · Anticipo y acceso al portal:** registra el anticipo o costo de revisión y su método de pago.
4. Presiona **Registrar e imprimir orden**. Se genera un **folio único** (por ejemplo `OS-2026-00004`), se imprime la orden y el cliente recibe un correo con su **contraseña temporal del portal**.

#### Órdenes de servicio

![Órdenes de servicio](../docs/manual/13-cajera-ordenes.png)

Todas las órdenes del taller con su **estado**. Filtra por etapa (Por cotizar, Por aprobar, En taller, Listas, Garantía, Bodega) o busca por folio, cliente, teléfono o IMEI. Al seleccionar una ves su avance, su historial y botones para **reimprimir** la orden o **reenviar el acceso** al cliente. Si el cliente responde un presupuesto en mostrador o por teléfono, aquí se registra su respuesta.

#### Entrega de equipo

![Entrega de equipo](../docs/manual/15-cajera-entrega.png)

1. Busca el equipo **listo para recoger**.
2. El sistema muestra el **saldo pendiente** (total menos anticipo).
3. Cobra el saldo y registra quién recoge. La orden pasa a **Entregado** y empieza a correr la **garantía**.

#### Inventario y clientes

![Inventario](../docs/manual/16-cajera-inventario.png)

**Inventario:** consulta existencias, registra **entradas de mercancía** y **ajustes** (con motivo), y revisa el **kárdex** de cada producto. El stock **nunca** puede quedar negativo.

![Clientes](../docs/manual/17-cajera-clientes.png)

**Clientes:** directorio con su historial de órdenes y compras. Desde aquí se edita un cliente o se le genera una **nueva contraseña temporal** del portal.

#### Corte de caja

![Corte de caja](../docs/manual/18-cajera-corte.png)

1. Revisa el resumen del turno: fondo inicial, ventas de mostrador, cobros de reparación, retiros y pagos.
2. Si sacaste o metiste efectivo durante el turno, regístralo con **Registrar retiro** o **Registrar ingreso**.
3. Cuenta el efectivo del cajón y escríbelo en **Efectivo contado**. Si no coincide con el esperado, el **comentario es obligatorio** y se avisa al administrador.
4. Presiona **Cerrar turno e imprimir corte**. La caja queda cerrada hasta una nueva apertura.

---

### 6.5 Jefe de técnicos

#### Inicio

![Inicio del jefe de técnicos](../docs/manual/20-jefe-inicio.png)

Resumen del taller: órdenes por asignar, presupuestos por cotizar, equipos listos, mensajes de clientes y carga de trabajo de cada técnico.

#### Tablero de órdenes y asignación

![Tablero de órdenes](../docs/manual/21-jefe-tablero.png)

Las órdenes se ordenan en columnas por etapa: **Recibido → Diagnóstico → Por cotizar → Por aprobar → En taller → Listo**.

**Asignar una orden:** en una tarjeta **Sin asignar**, presiona **Asignar** (o **Asignar técnico** arriba), elige al técnico (aparecen primero los menos ocupados), la **prioridad**, la **fecha prometida** y una nota. La orden aparece solo en la lista de ese técnico.

#### Por cotizar

![Por cotizar](../docs/manual/22-jefe-por-cotizar.png)

Aquí llegan los **diagnósticos que envían los técnicos**. Para cada uno:
1. Revisa el diagnóstico y agrega las **refacciones** (el precio sale del catálogo), la **mano de obra** y otros conceptos.
2. Define descuento, garantía y fecha estimada de entrega.
3. Presiona **Enviar al cliente**. La orden pasa a **Presupuesto pendiente** y el cliente recibe un correo y un aviso en su portal.

También puedes **regresar** el diagnóstico al técnico o **confirmar "sin reparación"**. Las pestañas muestran las re-cotizaciones (daño adicional) y los presupuestos ya enviados.

#### Técnicos, equipos terminados y mensajes

![Técnicos](../docs/manual/23-jefe-tecnicos.png)

**Técnicos:** carga de trabajo y desempeño de cada técnico.

![Equipos terminados](../docs/manual/24-jefe-equipos-terminados.png)

**Equipos terminados:** equipos reparados para revisar y **liberar** a mostrador. Al liberarlos, el cliente recibe el aviso "Tu equipo está listo".

![Mensajes de clientes](../docs/manual/25-jefe-mensajes.png)

**Mensajes:** el chat con los clientes del portal. Responde desde aquí; también hay respuestas rápidas. Si un día no estarás, márcate como **"no disponible hoy"** y el portal se lo indica al cliente.

---

### 6.6 Técnico

#### Inicio y equipos asignados

![Inicio del técnico](../docs/manual/30-tecnico-inicio.png)

![Equipos asignados](../docs/manual/31-tecnico-equipos-asignados.png)

Solo ves **tus** órdenes, con su prioridad y fecha prometida.

#### Banco de trabajo

![Banco de trabajo](../docs/manual/32-tecnico-banco.png)

1. Abre la orden e **inicia el trabajo**: arranca el **cronómetro**. Solo puedes trabajar **una orden a la vez**; puedes **pausar** indicando el motivo.
2. Escribe el **diagnóstico**: falla encontrada, causa, dificultad y tiempo estimado. Puedes subir fotos de evidencia, que el cliente verá con su presupuesto.
3. En **Propuesta para cotizar**, agrega las refacciones del inventario y la mano de obra estimada.
4. Presiona **Enviar diagnóstico al jefe**. **No inicies la reparación hasta que el cliente autorice.**
5. Cuando el cliente aprueba, la orden vuelve a tu banco **En reparación**. Al terminar, registra el trabajo realizado y marca el equipo como **reparado**.

Otras opciones: **No tiene reparación** (con el motivo), **Necesito información del cliente** y **Daño adicional** (genera un presupuesto adicional para el jefe).

#### Mi historial

![Mi historial](../docs/manual/33-tecnico-historial.png)

Tus reparaciones terminadas y el tiempo trabajado.

---

### 6.7 Administrador

#### Inicio y reportes

![Inicio del administrador](../docs/manual/40-admin-inicio.png)

Resumen del negocio: ingresos, utilidad, efectivo en caja, órdenes en taller y avisos.

![Reportes](../docs/manual/41-admin-reportes.png)

**Ventas y utilidad** y **Taller**: reportes por periodo, exportables a Excel.

#### Cortes de caja

![Cortes de caja](../docs/manual/42-admin-cortes.png)

Revisa cada corte cerrado. Si hubo diferencia, decide cómo se resuelve y deja un comentario.

#### Catálogo y precios

![Catálogo y precios](../docs/manual/43-admin-catalogo.png)

Alta y edición de productos, precios de compra y venta, y stock mínimo. Cada cambio de precio queda en el **historial de precios**.

#### Usuarios y permisos

![Usuarios y permisos](../docs/manual/44-admin-usuarios.png)

**Dar de alta a un empleado:**
1. Presiona **Nuevo usuario**.
2. Captura nombre, usuario, **correo real** (ahí recibe su contraseña temporal y sus códigos de acceso), rol (Cajera, Técnico, Jefe de técnicos o Administrador) y, si es cajera, su caja.
3. Guarda. El empleado recibe un correo con su **contraseña temporal** y la cambia al entrar por primera vez.

Desde **Editar** se cambia el rol, el descuento máximo o la clave de autorización; se **desactiva** una cuenta (pierde el acceso al instante), se **desbloquea** tras 3 intentos fallidos o se **cierran sus sesiones**. **Permisos por rol** muestra la matriz de lo que puede hacer cada rol.

#### Bitácora

![Bitácora](../docs/manual/45-admin-bitacora.png)

Registro de **todas las acciones sensibles**: inicios de sesión, cambios de usuarios, precios, descuentos, cancelaciones, etc. Se filtra por fecha y tipo de acción y se puede **exportar**. **No se puede editar ni borrar.**

#### Configuración

![Configuración](../docs/manual/46-admin-configuracion.png)

Datos del negocio y su marca, cajas, horarios, días de garantía y de resguardo, cobro de almacenaje, IVA, descuento máximo y la activación de la autenticación de dos pasos.

---

### 6.8 Portal del cliente

El cliente entra desde su celular a la dirección del sistema seguida de **`/portal`**.

| Acceso | Crear contraseña | Mis equipos |
|:---:|:---:|:---:|
| <img src="../docs/manual/50-portal-acceso.png" width="230" alt="Acceso al portal"> | <img src="../docs/manual/51-portal-crear-contrasena.png" width="230" alt="Crear contraseña"> | <img src="../docs/manual/52-portal-mis-equipos.png" width="230" alt="Mis equipos"> |

1. **Acceso:** escribe tu **correo** y la **contraseña temporal** que recibiste por correo o que viene en tu hoja de recepción.
2. **Primera vez:** crea tu propia contraseña y elige tu pregunta secreta.
3. **Mis equipos:** todos tus equipos con su etapa. Si dice **"Presupuesto · requiere tu respuesta"**, entra para revisarlo.

| Seguimiento y presupuesto | Chat con el jefe de técnicos |
|:---:|:---:|
| <img src="../docs/manual/53-portal-seguimiento.png" width="260" alt="Seguimiento y presupuesto"> | <img src="../docs/manual/54-portal-chat.png" width="260" alt="Chat"> |

4. **Seguimiento:** la barra muestra las 6 etapas (**Recibido → Revisión → Aprobación → Taller → Listo → Terminado**). Con presupuesto pendiente ves la falla encontrada, el desglose de refacciones y mano de obra, el IVA, el anticipo y el **restante**. Presiona **Aprobar** o **Rechazar**; tu respuesta llega al taller al instante.
5. **Chat:** escríbele al jefe de técnicos sobre tu equipo. También recibes avisos por correo cuando hay presupuesto, cuando tu equipo está listo o antes del abandono.
6. Después de la entrega puedes **calificar el servicio**, **solicitar una garantía** si vuelve a fallar dentro del plazo y generar tu **factura**.

> La recepción y la entrega se hacen **solo en la sucursal**: el portal sirve para consultar y autorizar, no para pagar.

---

### 6.9 Recorrido completo de una reparación

```mermaid
sequenceDiagram
    actor Cliente
    participant Cajera
    participant Jefe as Jefe de técnicos
    participant Tec as Técnico
    Cliente->>Cajera: Entrega su equipo en sucursal
    Cajera->>Cliente: Orden con folio + acceso al portal (correo)
    Cajera->>Jefe: Orden "Recibido"
    Jefe->>Tec: Asigna la orden
    Tec->>Jefe: Diagnóstico y propuesta
    Jefe->>Cliente: Presupuesto (portal + correo)
    Cliente->>Jefe: Aprueba en el portal
    Jefe->>Tec: Orden "En reparación"
    Tec->>Jefe: Equipo reparado
    Jefe->>Cliente: "Tu equipo está listo" (portal + correo)
    Cliente->>Cajera: Recoge y paga el saldo
    Cajera->>Cliente: Ticket · inicia la garantía
```

| Paso | Quién | Pantalla |
|---|---|---|
| 1. Recibir el equipo | Cajera | [Nueva orden](#nueva-orden-de-servicio-recibir-un-equipo) |
| 2. Asignar | Jefe | [Tablero de órdenes](#tablero-de-órdenes-y-asignación) |
| 3. Diagnosticar | Técnico | [Banco de trabajo](#banco-de-trabajo) |
| 4. Cotizar | Jefe | [Por cotizar](#por-cotizar) |
| 5. Aprobar | Cliente | [Portal · Seguimiento](#68-portal-del-cliente) |
| 6. Reparar | Técnico | [Banco de trabajo](#banco-de-trabajo) |
| 7. Liberar | Jefe | [Equipos terminados](#técnicos-equipos-terminados-y-mensajes) |
| 8. Cobrar y entregar | Cajera | [Entrega de equipo](#entrega-de-equipo) |

---

### 6.10 Problemas frecuentes

| Problema | Solución |
|---|---|
| No me llega el código de acceso | Revisa spam. Espera un minuto y presiona **Reenviar código**. En desarrollo, búscalo en `backend/storage/logs/laravel.log` |
| "Tu cuenta está bloqueada" | Escribiste mal la contraseña 3 veces. Pide al **administrador** que te desbloquee en *Usuarios y permisos* |
| Olvidé mi contraseña | **Olvidé mi contraseña** → pregunta secreta → contraseña temporal por correo |
| No puedo cobrar | Tu caja está cerrada: abre el turno desde el **Inicio** |
| No aparece una pantalla en mi menú | Tu rol no tiene ese permiso; pídeselo al administrador |
| La pantalla se bloqueó sola | Pasaron 30 minutos sin uso; escribe tu contraseña para continuar |
| En la nube la primera carga tarda | El servidor gratuito se "duerme" tras 15 minutos sin uso; la primera petición tarda cerca de un minuto |
