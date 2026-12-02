# Bitácora del frontend · SHURI

Registro vivo de lo que se construye en el frontend (Angular 17). Se actualiza **en cada avance** para no perder el contexto entre sesiones: qué está hecho, cómo está organizado, qué decisiones se tomaron y qué sigue.

- **Diseño fuente:** [Figma · SHURI](https://www.figma.com/design/wUFXid6RcC3a6H9iEdokWi/Untitled) (exportes en [`docs/diseno/`](../docs/diseno/README.md))
- **Rama de trabajo:** `feature/frontend-ui`
- **Última actualización:** 1 dic 2026 (defectos de diseño: línea del stepper del técnico, doble barra de desplazamiento al subir fotos y selector de pregunta secreta con tarjetas)

---

## 1. Grafo de avance por módulo

Cada nodo es una sección de Figma. Verde = hecho · amarillo = en curso · gris = pendiente.

```mermaid
flowchart LR
  classDef hecho fill:#eaf6ef,stroke:#187047,color:#17374e
  classDef curso fill:#fff4dc,stroke:#925d0b,color:#17374e
  classDef pendiente fill:#f3f4f6,stroke:#94a3b8,color:#64748b

  BASE["Tokens y estilos base<br/>styles.css"]:::hecho

  subgraph ACC["01 · Acceso del personal"]
    A1["A.1 Iniciar sesión"]:::hecho
    A2["A.2 Datos incorrectos"]:::hecho
    A3["A.3 ¿Olvidaste tu contraseña?<br/>+ pregunta de seguridad"]:::hecho
    A4["A.4 Correo enviado"]:::hecho
    A5["A.5 Crea tu contraseña"]:::hecho
    A6["A.6 Cambiar contraseña<br/>(en Mi perfil, C1.6)"]:::hecho
    A7["Confirma que eres tú<br/>pregunta de seguridad"]:::hecho
    A8["Elegir pregunta de seguridad<br/>(primer acceso y Mi perfil)"]:::hecho
  end

  subgraph SHELL["Estructura de la app"]
    MENU["Menú lateral 184 px<br/>+ riel 72 px + cajón celular"]:::hecho
    MOV["Jefe en celular (J10)<br/>barra superior + barra inferior"]:::hecho
    USR["Menú de usuario"]:::hecho
    NOT["Panel de notificaciones"]:::hecho
    NOT2["Ver todas las notificaciones"]:::hecho
    BLQ1["Bloqueo tras 30 min sin uso"]:::hecho
  end

  subgraph ADM["02 · Administrador"]
    AD1["AD1 Inicio<br/>AD1.1 resumen del negocio · AD1.2 notificaciones · AD1.3 menú"]:::hecho
    AD2["AD2 Reportes<br/>AD2.1 ventas y utilidad · AD2.2 desempeño del taller · AD2.3 mes sin ventas"]:::hecho
    AD3["AD3 Cortes de caja<br/>AD3.1 cortes del mes · AD3.2 revisión y visto bueno"]:::hecho
    AD4["AD4 Catálogo y precios<br/>AD4.1 catálogo con costos · AD4.2 editar precio · AD4.3 ajustar en grupo"]:::hecho
    AD5["AD5 Proveedores<br/>AD5.1 lista y compras · AD5.2 registrar pago · AD5.3 nuevo proveedor"]:::hecho
    AD6["AD6 Facturación<br/>AD6.1 facturas del mes · AD6.2 cancelar · AD6.3 factura global"]:::hecho
    AD7["AD7 Usuarios y permisos<br/>AD7.1 lista · AD7.2 nuevo/editar · AD7.3 permisos por rol · AD7.4 contraseña temporal"]:::hecho
    AD8["AD8 Bitácora<br/>AD8.1 acciones sensibles · AD8.2 exportar"]:::hecho
    AD9["AD9 Configuración<br/>negocio y marca · cajas y pagos · documentos<br/>taller · facturación · mensajes · correo"]:::hecho
  end
  subgraph CAJ["03 · Cajera"]
    C1["C1 Inicio y apertura de caja<br/>C1.1–C1.5 · C1.7"]:::hecho
    C16["C1.6 Mi perfil y contraseña<br/>(la misma pantalla en todos los roles)"]:::hecho
    C2A["C2 Punto de venta · fase 1<br/>C2.1–C2.4 · C2.7 · C2.10–C2.12"]:::hecho
    C2B["C2 fase 2 · cliente, descuento,<br/>pausar y en espera (C2.5 C2.6 C2.8 C2.9)"]:::hecho
    C2C["C2 fase 3 · mixto, errores, sin conexión,<br/>atajos, facturación (C2.13–C2.18)"]:::hecho
    C3["C3 Ventas<br/>C3.1 historial · C3.2 sin resultados · C3.3 devolución"]:::hecho
    C4["C4 Órdenes de servicio<br/>C4.1–C4.9"]:::hecho
    C5["C5 Nueva orden<br/>C5.1 recepción (+ fotos del equipo) · C5.2 cliente nuevo · C5.3 confirmación"]:::hecho
    C6["C6 Entrega de equipo<br/>C6.1 normal · C6.2 sin reparar · C6.3 garantía · C6.4 otra persona"]:::hecho
    C7["C7 Inventario<br/>C7.1 alta · C7.2 Excel · C7.3 entrada · C7.4 ajuste<br/>C7.5 pedido del jefe · C7.6 pago · C7.7 historial"]:::hecho
    C8["C8 Clientes<br/>C8.1 lista y ficha · C8.2 nuevo cliente<br/>C8.3 historial · C8.4 contraseña temporal"]:::hecho
    C9["C9 Estadísticas<br/>Hoy · Semana · Mes · Año"]:::hecho
    C10["C10 Corte de caja<br/>C10.1 turno · C10.2 historial · C10.3 retiro o ingreso<br/>C10.4 cerrar turno · C10.5 turno cerrado"]:::hecho
    C11["C11 Documentos impresos<br/>ticket de venta · orden (ticket y carta) · entrega<br/>devolución · garantía · corte · retiro"]:::hecho
  end
  subgraph JEF["04 · Jefe de técnicos"]
    J1["J1 Inicio<br/>J1.1 tablero de inicio · J1.2 notificaciones · J1.3 menú"]:::hecho
    J2["J2 Tablero de órdenes<br/>J2.1 tablero · J2.2 asignar técnico · J2.3 detalle<br/>J2.4 cargando · J2.5 sin conexión"]:::hecho
    J3["J3 Por cotizar<br/>J3.1 lista · J3.2 cotizar orden<br/>J3.3 sin reparación · J3.4 re-cotización"]:::hecho
    J4["J4 Garantías<br/>J4.1 lista por etapa · J4.2 dictamen"]:::hecho
    J5["J5 Refacciones<br/>J5.1 solicitudes · J5.2 pedir · J5.3 devolución<br/>J5.4 pedidos a proveedor · J5.5 nuevo pedido"]:::hecho
    J6["J6 Inventario del taller<br/>refacciones y consumibles con costos"]:::hecho
    J7["J7 Técnicos<br/>carga, desempeño del mes y órdenes por técnico"]:::hecho
    J8["J8 Equipos terminados<br/>J8.1 en bodega · más de 30 días · entregados<br/>J8.2 política de bodega"]:::hecho
    J9["J9 Configuración del taller<br/>tabulador de mano de obra · tiempos · garantía · bodega"]:::hecho
    J10["J10 Versión celular<br/>barra superior con campana · 6 destinos abajo"]:::hecho
    J["J11 Mensajes de clientes<br/>J11.1 chat · J11.2 respuestas rápidas · J11.3 todo respondido<br/>J11.4 celular · J11.5 no disponible hoy"]:::hecho
  end
  subgraph TEC["05 · Técnico"]
    T1["T1 Inicio<br/>T1.1 sigue con esto · avisos · mi día<br/>T1.2 notificaciones · T1.3 menú"]:::hecho
    T2["T2 Equipos asignados<br/>T2.1 lista con filtros · T2.2 sin equipos"]:::hecho
    T3["T3 Banco de trabajo<br/>T3.1 diagnóstico · T3.2 esperando · T3.3 en taller · T3.9 devolver · T3.10 garantía<br/>modales: listo, daño adicional, pausa, sin reparación, necesito info, orden en curso"]:::hecho
    T4["T4 Garantías<br/>T4.1 lista por etapa · T4.2 revisión y reporte"]:::hecho
    T5["T5 Refacciones<br/>T5.1 lista · T5.2 nueva solicitud · T5.3 devolver · T5.4 sin solicitudes"]:::hecho
    T6["T6 Mi historial<br/>T6.1 terminados por mes · T6.2 orden de solo lectura"]:::hecho
    T7["T7 Versión tablet<br/>riel con nombres · banco con pestañas y botones grandes"]:::hecho
  end
  subgraph POR["06 · Portal del cliente"]
    P1["P1 Acceso y mis equipos<br/>P1.1 entrar · P1.2 mis equipos<br/>P1.3 olvidé (con pregunta) · P1.4 crear contraseña<br/>pregunta de seguridad del cliente"]:::hecho
    P2["P2 Seguimiento de la reparación<br/>P2.1–P2.11 · aprobar o rechazar desde el portal"]:::hecho
    P3["P3 Garantía<br/>P3.1 solicitar · P3.2 costo extra · P3.3 aprobada<br/>P3.4 rechazada · P3.5 cerrada"]:::hecho
    P4["P4 Información<br/>P4.1 cláusulas · P4.2 autofactura · P4.3 privacidad"]:::hecho
    P5["P5 Chat con el jefe de técnicos<br/>P5.1 vacío · P5.2 chat · P5.3 fuera de horario<br/>P5.4 aviso · P5.5 no disponible"]:::hecho
    P6["P6 Correos al cliente<br/>acceso · cotización · listo · bodega · respuesta del chat"]:::hecho
  end

  BASE --> ACC
  BASE --> SHELL
  ACC -->|"un solo login,<br/>cada rol a su inicio"| SHELL
  SHELL --> ADM & CAJ & JEF & TEC
  USR --> A6
  USR --> C16
  C1 -->|"F1 Nueva venta"| C2A
  C2A --> C2B --> C2C
  C2C -->|"cada venta cobrada<br/>entra al historial"| C3
  C5 -->|"la orden queda<br/>Por cotizar"| C4
  C4 -->|"Entregar equipo<br/>(con el folio)"| C6
  C6 -->|"la orden queda<br/>Terminado"| C4
  C7 -->|"llega la refacción:<br/>se aparta y la orden<br/>vuelve a En taller"| C4
  C8 -->|"Nueva orden para<br/>este cliente"| C5
  C5 & C4 & C3 -.->|"equipos y compras<br/>del cliente"| C8
  C3 & C4 -.->|"ventas, entregas<br/>y presupuestos"| C9
  C1 -->|"Ir a corte de caja"| C10
  C2C & C6 & C5 -.->|"lo cobrado en el turno"| C10
  C7 -.->|"pago a proveedor<br/>en efectivo"| C10
  C10 -->|"Abrir nuevo turno"| C1
  C4 & C5 -.->|"órdenes, técnicos<br/>y garantías"| J1
  J1 -->|"Ir al tablero · Asignar"| J2
  J1 & J2 -->|"Cotizar · Confirmar<br/>· Re-cotizar"| J3
  J3 -->|"presupuesto y re-cotización<br/>quedan Por aprobar"| C4
  J3 -->|"sin reparación:<br/>se entrega en C6.2"| C6
  J3 -.->|"aparta piezas<br/>en stock"| C7
  C4 -->|"recibir en garantía<br/>(C4.5)"| J4
  J1 & J2 -->|"Dictaminar"| J4
  J4 -->|"sin reparar: se entrega<br/>en C6.3"| C6
  J1 -->|"Pedir"| J5
  J5 -->|"pedidos por recibir"| C7
  C7 -.->|"llega: se aparta<br/>para la orden"| J5
  C7 -.->|"mismo catálogo<br/>y entrada de mercancía"| J6
  J6 -->|"Pedir · Ver pedido"| J5
  J7 -->|"Ver · Reasignar"| J2
  J8 -->|"almacenaje: caja lo cobra<br/>al entregar"| C6
  J9 -.->|"SLA, vigencia, revisión,<br/>mano de obra y almacenaje"| J2 & J3 & J8
  J10 -.->|"en celular"| J1 & J2 & J3 & J4 & J5
  J1 -->|"cada pendiente abre<br/>su módulo"| J
  C2C & C3 & C4 & C5 & C6 & C10 -->|"imprimir"| C11
  BASE --> POR
```

## 2. Grafo de navegación (rutas actuales)

```mermaid
flowchart TD
  classDef ruta fill:#e7f5f7,stroke:#087f91,color:#17374e
  classDef guarda fill:#fff4dc,stroke:#925d0b,color:#17374e
  classDef rol fill:#ffffff,stroke:#17374e,color:#17374e

  RAIZ(["/"]) --> LOGIN
  LOGIN["/iniciar-sesion<br/>A.1 · A.2"]:::ruta
  OLV["/olvide-contrasena<br/>A.3 · A.4"]:::ruta
  CREAR["/crear-contrasena<br/>A.5"]:::ruta
  INICIO{{"/inicio · aSuInicio"}}:::guarda
  G1{{"conContrasenaTemporal"}}:::guarda

  LOGIN -->|"¿Olvidaste tu contraseña?"| OLV
  OLV -->|"usuario o correo → su pregunta → temporal al correo"| OLV
  OLV -->|"Volver / Entrar con temporal"| LOGIN
  LOGIN -->|"entra con contraseña temporal"| G1 --> CREAR
  LOGIN -->|"entra con su contraseña"| INICIO
  CREAR -->|"Guardar y entrar"| INICIO
  CREAR -->|"Salir sin guardar"| LOGIN

  INICIO --> ADMR["/administrador/…<br/>soloRol"]:::rol
  INICIO --> CAJR["/cajera/…<br/>soloRol"]:::rol
  INICIO --> JEFR["/jefe/…<br/>soloRol"]:::rol
  INICIO --> TECR["/tecnico/…<br/>soloRol"]:::rol

  ADMR & CAJR & JEFR & TECR -->|"Menú de usuario › Cerrar sesión"| LOGIN
```

Cada rol tiene `inicio`, una ruta por cada destino de su menú, `perfil` y `cambiar-contrasena`. Las rutas se generan desde `sistema/navegacion.ts`, así que agregar un destino al menú crea también su ruta. Si un rol entra a una ruta de otro rol, `soloRol` lo regresa a su propio inicio.

## 3. Grafo de componentes

```mermaid
flowchart LR
  classDef comp fill:#ffffff,stroke:#087f91,color:#17374e
  classDef serv fill:#e7f5f7,stroke:#087f91,color:#17374e
  classDef css fill:#f9fafb,stroke:#dce2e8,color:#64748b

  APP["AppComponent<br/>router-outlet"]:::comp
  RUT["app.routes.ts<br/>aSuInicio · soloRol · conContrasenaTemporal<br/>pantallas con loadComponent"]:::serv
  NAV["sistema/navegacion.ts<br/>menú de cada rol"]:::serv

  subgraph ACCESO["acceso/"]
    LAY["AccesoLayout"]:::comp
    IS["IniciarSesion"]:::comp
    OC["OlvideContrasena"]:::comp
    CC["CrearContrasena"]:::comp
    VPR["VerificarPregunta<br/>su pregunta al entrar"]:::comp
    EPR["ElegirPregunta<br/>primer acceso, Mi perfil y portal"]:::comp
  end

  subgraph SISTEMA["sistema/"]
    SL["SistemaLayout<br/>barra celular + contenido"]:::comp
    NM["NavegacionMovil<br/>J10 · 6 destinos del jefe"]:::comp
    ML["MenuLateral<br/>184 / 72 / cajón"]:::comp
    MU["MenuUsuario"]:::comp
    PN["PanelNotificaciones"]:::comp
    NTF["Notificaciones<br/>ver todas · filtros · Abrir"]:::comp
    PP["PaginaPendiente<br/>lugar de cada pantalla"]:::comp
    PF["Perfil<br/>C1.6 · A.6 · todos los roles"]:::comp
    BLQ["BloqueoSesion<br/>30 min sin uso · pide la contraseña"]:::comp
  end

  subgraph JEFE["jefe/"]
    IJ["InicioJefe<br/>J1.1"]:::comp
    TB["Tablero<br/>J2.1 · J2.4 · J2.5"]:::comp
    AS["AsignarTecnico<br/>modal J2.2"]:::comp
    OJ["OrdenJefe<br/>J2.3"]:::comp
    PC["PorCotizar<br/>J3.1"]:::comp
    CO["CotizarOrden<br/>J3.2 conceptos"]:::comp
    RZ["ResumenCotizacion<br/>J3.2 total y envío"]:::comp
    AR["AgregarRefaccion<br/>modal J3.2"]:::comp
    SR["SinReparacion<br/>modal J3.3"]:::comp
    RE["Recotizacion<br/>modal J3.4"]:::comp
    RT["RegresarTecnico<br/>modal J3.2 · J3.3"]:::comp
    GA["Garantias<br/>J4.1"]:::comp
    DG["DictamenGarantia<br/>J4.2"]:::comp
    TD["TuDictamen<br/>J4.2 aplica · con costo · sin reparar"]:::comp
    GT["garantia.ts<br/>etapas y vencimiento"]:::serv
    RF["Refacciones<br/>J5.1 · J5.4"]:::comp
    PS["PedirSolicitud<br/>modal J5.2"]:::comp
    RD["RecibirDevolucion<br/>modal J5.3"]:::comp
    NP["NuevoPedido<br/>modal J5.5"]:::comp
    VP["VerPedido<br/>modal J5.4"]:::comp
    RS["RefaccionesService<br/>solicitudes, devoluciones<br/>e historial (simulado)"]:::serv
    IT["InventarioTaller<br/>J6"]:::comp
    VR["VerProducto<br/>modal J6"]:::comp
    TQ["Tecnicos<br/>J7"]:::comp
    CG["carga.ts · desempeno.ts<br/>estado del técnico y<br/>cifras del mes (prueba)"]:::serv
    ET8["Terminados<br/>J8.1"]:::comp
    PB["PoliticaBodega<br/>modal J8.2"]:::comp
    CF["Configuracion<br/>J9"]:::comp
    CFS["ConfiguracionTallerService<br/>tabulador y bitácora de cambios"]:::serv
    ET["etapas.ts<br/>columnas y SLA (J9)"]:::serv
    JD["jefe.datos.ts<br/>preguntas de los técnicos"]:::serv
    MSJ["Mensajes<br/>J11.1 · J11.3 · J11.5"]:::comp
    CH["Chat<br/>J11.1 · J11.4"]:::comp
    RDC["Redactar<br/>J11.2 respuestas rápidas"]:::comp
    RO["ResumenOrden<br/>panel de la orden"]:::comp
    MS["MensajesService<br/>conversaciones, respuestas<br/>rápidas y disponible (simulado)"]:::serv
  end
  subgraph ADMIN["administrador/"]
    IAD["InicioAdmin<br/>AD1.1"]:::comp
    VYU["VentasUtilidad<br/>AD2.1 · AD2.3"]:::comp
    TRP["TallerReporte<br/>AD2.2"]:::comp
    RPT["reportes.ts<br/>meses y exportar Excel (.xlsx)"]:::serv
    CAD["CortesAdmin<br/>AD3.1 · DetalleCorte AD3.2"]:::comp
    CTA["CatalogoAdmin<br/>AD4.1 · EditarPrecio AD4.2<br/>AjustarPrecios AD4.3"]:::comp
    PRV["ProveedoresAdmin<br/>AD5.1 · RegistrarPago AD5.2<br/>NuevoProveedor AD5.3"]:::comp
    FAC["FacturacionAdmin<br/>AD6.1 · DetalleFactura<br/>CancelarFactura AD6.2 · FacturaGlobal AD6.3"]:::comp
    NEG["negocio.ts<br/>utilidad, lo que más deja<br/>y de dónde viene el dinero"]:::serv
  end
  subgraph TECNICO["tecnico/"]
    TI["InicioTecnico<br/>T1.1"]:::comp
    EA["EquiposAsignados<br/>T2.1 · T2.2"]:::comp
    BNC["Banco<br/>T3 cabecera, cronómetro y etapas"]:::comp
    GTC["GarantiasTecnico<br/>T4.1 · RevisionGarantia T4.2"]:::comp
    RFT["RefaccionesTecnico<br/>T5.1 · T5.4 · NuevaSolicitud T5.2 · DevolverPieza T5.3"]:::comp
    HST["HistorialTecnico<br/>T6.1 · DetalleHistorial T6.2"]:::comp
    TTB["TallerTablet<br/>T7 pestañas y acciones"]:::comp
    BPN["Paneles: Diagnóstico T3.1 · Espera T3.2<br/>Taller T3.3 / T3.10 · Devolver T3.9"]:::comp
    BMD["Modales: MarcarListo T3.4 · DañoAdicional T3.5<br/>Pausar T3.6 · SinReparación T3.7<br/>NecesitoInfo T3.8 · OrdenEnCurso T3.11"]:::comp
    BTS["BancoService<br/>equipo en curso y jornada<br/>(simulado)"]:::serv
    MT["mi-trabajo.ts<br/>asignadas, trabajables, cola"]:::serv
  end
  subgraph CAJERA["cajera/"]
    IC["InicioCajera<br/>C1.1 · C1.2"]:::comp
    AT["AbrirTurno<br/>modal C1.3 · un solo monto"]:::comp
    ST["SalirConTurno<br/>modal C1.7"]:::comp
    subgraph PDVG["punto-de-venta/"]
      PDV["PuntoDeVenta<br/>C2.1 · C2.2"]:::comp
      BB["BarraBusqueda<br/>C2.3 · C2.4"]:::comp
      TT["TablaTicket"]:::comp
      CB["Cobro<br/>C2.10–C2.12"]:::comp
      PT["ProductoTemporal<br/>C2.7"]:::comp
      SC["SeleccionarCliente<br/>C2.5"]:::comp
      AD["AplicarDescuento<br/>C2.6"]:::comp
      PV["PausarVenta<br/>C2.8"]:::comp
      VE["VentasEnEspera<br/>C2.9"]:::comp
      PM["PagoMixto<br/>C2.13"]:::comp
      TR["TarjetaRechazada<br/>C2.14"]:::comp
      EI["ErrorImpresora<br/>C2.15"]:::comp
      SCX["AvisoSinConexion<br/>C2.16"]:::comp
      AK["AtajosTeclado<br/>C2.17"]:::comp
      DF["DatosFactura<br/>C2.18"]:::comp
    end
    subgraph VTG["ventas/"]
      VEN["Ventas<br/>C3.1 · C3.2"]:::comp
      DV["DetalleVenta<br/>panel del ticket"]:::comp
      DEV["Devolucion<br/>C3.3"]:::comp
    end
    subgraph ORG["ordenes/"]
      ORD["Ordenes<br/>C4.1 · C4.6 · C4.9"]:::comp
      DO["DetalleOrden<br/>C4.1 C4.3 C4.4 C4.6 C4.8"]:::comp
      SO["SeguimientoOrden<br/>6 pasos"]:::comp
      RC["RespuestaCliente<br/>C4.2 · adicional"]:::comp
      RG["RecibirGarantia<br/>C4.5"]:::comp
      EB["EnviarBodega<br/>C4.7"]:::comp
      NO["NuevaOrden<br/>C5.1"]:::comp
      NC["NuevoCliente<br/>C5.2"]:::comp
      OR["OrdenRegistrada<br/>C5.3"]:::comp
    end
    subgraph ENG["entrega/"]
      ENT["Entrega<br/>C6.1–C6.4"]:::comp
      QR["QuienRecoge<br/>titular u otra persona"]:::comp
      CE["CobroEntrega<br/>saldo y método"]:::comp
    end
    subgraph INVG["inventario/"]
      INV["Inventario<br/>encabezado, pestañas y modales"]:::comp
      CTL["Catalogo<br/>filtros, Excel y paginación"]:::comp
      AP["AltaProducto<br/>C7.1 (también edita)"]:::comp
      IE["ImportarExcel<br/>C7.2"]:::comp
      EN["Entrada<br/>C7.3 · C7.5"]:::comp
      PJ["PedidosJefe<br/>C7.5"]:::comp
      PP2["PagoProveedor<br/>C7.6"]:::comp
      HE["HistorialEntradas<br/>C7.7 y detalle"]:::comp
      AJ["AjusteInventario<br/>C7.4"]:::comp
      AJS["Ajustes<br/>registro de ajustes"]:::comp
      MOV["Movimientos<br/>historial del producto"]:::comp
      PAG["Paginacion"]:::comp
    end
    subgraph CLIG["clientes/"]
      CLS["Clientes<br/>C8.1 lista"]:::comp
      FC["FichaCliente<br/>portal, equipos y compras"]:::comp
      HC["HistorialCliente<br/>C8.3"]:::comp
      CT["ContrasenaTemporal<br/>C8.4"]:::comp
    end
    subgraph ESTG["estadisticas/"]
      EST["Estadisticas<br/>C9"]:::comp
      GI["GraficaIngresos<br/>barras con globo"]:::comp
    end
    subgraph CORG["corte/"]
      COR["Corte<br/>encabezado y pestañas"]:::comp
      TA["TurnoActual<br/>C10.1 y arqueo"]:::comp
      CTU["CerrarTurno<br/>C10.4 · total contado y fondo"]:::comp
      HCO["HistorialCortes<br/>C10.2"]:::comp
      ME["MovimientoEfectivo<br/>C10.3"]:::comp
      TC["TurnoCerrado<br/>C10.5"]:::comp
    end
    subgraph DOCG["documentos/"]
      VI["VistaImpresion<br/>en el layout · Imprimir"]:::comp
      TK["Ticket<br/>80 mm · 8 documentos"]:::comp
      OCA["OrdenCarta<br/>hoja carta"]:::comp
      HCA["HistorialCarta<br/>historial del cliente en hoja carta"]:::comp
    end
  end
  VS["VentaService<br/>venta en curso, cliente,<br/>descuento y pausadas (simulado)"]:::serv
  CAT["catalogo.datos.ts<br/>precios de las ventas de prueba"]:::serv
  CLI["clientes.datos.ts<br/>clientes, motivos y catálogos del SAT"]:::serv
  DIS["DispositivosService<br/>conexión e impresora (simulado)"]:::serv
  HV["HistorialVentasService<br/>ventas, cancelaciones y<br/>devoluciones (simulado)"]:::serv
  OS["OrdenesService<br/>órdenes, respuestas, garantías<br/>y bodega (simulado)"]:::serv
  INS["InventarioService<br/>productos, entradas, pedidos<br/>y ajustes (simulado)"]:::serv
  DOS["DocumentosService<br/>qué se imprime y folios<br/>DEV- y NC-"]:::serv
  COS["CorteService<br/>movimientos y arqueo del turno,<br/>cortes anteriores (simulado)"]:::serv
  ESV["EstadisticasService<br/>historial de prueba por día<br/>+ ventas y órdenes de la app"]:::serv
  CLSV["ClientesService<br/>registro único: une clientes de<br/>caja, órdenes y ventas (simulado)"]:::serv
  PVS["ProveedoresService<br/>condiciones, facturas a crédito<br/>y pagos (simulado)"]:::serv
  FCS["FacturacionService<br/>CFDI timbrados, cancelaciones<br/>y timbres (simulado)"]:::serv

  AUTH["AuthService<br/>sesión, cuentas del personal,<br/>bloqueos y pedidos (simulado)"]:::serv
  USA["UsuariosAdmin AD7.1<br/>UsuarioForm AD7.2 · PermisosRol AD7.3<br/>AsignarTemporal AD7.4"]:::comp
  PMS["PermisosService<br/>permisos por rol y puede(permiso)<br/>(simulado)"]:::serv
  BTA["BitacoraAdmin AD8.1<br/>ExportarBitacora AD8.2"]:::comp
  BIT["BitacoraService<br/>solo agrega: junta precios, ajustes, pagos,<br/>facturas, cortes, caja, descuentos,<br/>almacenaje perdonado y dictámenes"]:::serv
  NOTS["NotificacionesService<br/>(simulado)"]:::serv
  CAJA["CajaService<br/>turno (de quién lo abrió), retiros,<br/>ingresos y pagos a proveedor (simulado)"]:::serv
  FMT["compartido/formato.ts<br/>$1,234.56 · 16 oct 2026"]:::serv
  RT9["compartido/reglas-taller.ts<br/>REGLAS_TALLER (J9)"]:::serv
  ADO["compartido/ajustes-documentos.ts<br/>AJUSTES_TICKET, CLAUSULAS_RECEPCION,<br/>FORMAS_PAGO_CAJA y AVISOS_CORREO"]:::serv
  FTO["compartido/fotos-orden<br/>FotosOrden: miniaturas, agregar,<br/>quitar y visor (recepción y técnico)"]:::comp
  SPR["compartido/selector-pregunta<br/>SelectorPregunta: tarjetas con ícono<br/>(Mi perfil, Crea tu contraseña y portal)"]:::comp
  CDN["compartido/campo-dinero.directive.ts<br/>[(campoDinero)]: 1000 al escribir,<br/>$1,000.00 fuera del campo"]:::comp
  CFA["ConfiguracionAdmin AD9<br/>7 pestañas: Negocio · Cajas · Documentos<br/>Taller · Facturación · Mensajes · Correo"]:::comp
  CFS["ConfiguracionService<br/>borrador que se guarda junto"]:::serv
  GLB["styles.css<br/>tokens + .campo .boton .icono .avatar .popover<br/>.panel .fila .indicador .estado .tecla .modal<br/>.selector .alternar .boton-icono .sugerencias"]:::css

  APP --> RUT
  RUT --> LAY --> IS & OC & CC & VPR & EPR
  VPR & EPR --> AUTH
  PF --> EPR
  RUT --> SL --> ML --> MU & PN
  SL --> NM & PN
  SL --> BLQ --> AUTH
  PN --> NTF
  NTF --> NOTS
  SC --> NC & CLSV
  CAJA --> AUTH
  COS --> VS
  EN --> PVS
  RUT & ML & NM & VS & EN --> PMS
  NM & ML --> MS
  ML --> ST
  SL --> PP & IC & PDV & VEN
  VEN --> DV & DEV
  PDV & VEN & DEV --> HV
  VEN --> DIS & CAJA
  SL --> ORD
  ORD --> DO & RC & RG & EB & NO & OR
  NO --> NC
  NO & NC --> CLI
  DO --> SO
  ORD --> OS & DIS
  SL --> ENT
  ENT --> QR & CE & DF
  ENT --> OS & DIS
  SL --> INV
  INV --> CTL & AP & IE & EN & HE & AJ & AJS & MOV
  CTL --> PAG
  EN --> PJ & PP2
  INV & CTL & AP & IE & EN & HE & AJ & AJS & MOV --> INS
  EN --> OS & CAJA & DIS
  PP2 --> CAJA
  SL --> CLS
  CLS --> FC & HC & CT & NC
  CLS & FC & HC & NC & NO --> CLSV
  CLSV --> OS & HV & CLI
  HC & CT --> DIS
  SL --> EST
  EST --> GI
  EST --> ESV
  ESV --> HV & OS
  SL --> PF
  PF --> AUTH & CAJA
  SL --> COR
  COR --> TA & HCO & ME & TC & AT
  TA --> CTU
  COR & TA & HCO & ME --> COS
  COS --> CAJA & HV & OS
  EN & PP2 --> COS
  SL --> VI
  VI --> TK & OC
  VI --> DOS
  OCA --> CLSV
  PDV & VEN & ORD & ENT & TA & HCO & ME & TC --> DOS
  DOS --> DIS & HV & OS
  IC --> AT
  PDV --> BB & TT & CB & PT & AT
  PDV --> SC & AD & PV & VE & EI & SCX & AK
  CB --> PM & TR & DF
  PDV & BB & CB & SCX --> DIS
  DF --> CLI
  PDV & BB & TT & SC & AD & PV & VE --> VS
  BB --> INS
  VS --> CAT
  SC & AD --> CLI
  PDV --> CAJA
  NAV --> RUT & ML & PP
  IS & OC & CC & ML & MU & PP --> AUTH
  SL --> USA
  USA --> AUTH & PMS & BIT
  SL --> BTA
  BTA --> BIT
  BIT --> INS & CAJA & COS & FCS & PVS & OS
  SL --> CFA
  CFA --> CFS & BIT & CAJA
  CFS --> ADO & RT9 & FCS
  PTA["portal/ (fuera del menú)<br/>AccesoPortal P1.1 · MisEquipos P1.2<br/>OlvidePortal P1.3 (con pregunta) · CrearPortal P1.4<br/>PreguntaPortal · pregunta de seguridad<br/>Seguimiento P2.1–P2.11 · Garantía P3<br/>Factura P4.2 · hoja de cláusulas y privacidad<br/>Chat P5 · aviso de respuesta"]:::comp
  PTS["PortalService<br/>entrar, pregunta y recuperación,<br/>temporal, equipos del cliente"]:::serv
  PSE["PortalSesion<br/>sesión del cliente (guardas)"]:::serv
  RUT --> PTA
  RUT --> PSE
  PTA --> PTS
  PTA --> EPR
  PTS --> PSE & CLSV & OS
  CRS["compartido/correos.service.ts<br/>bandeja de correos enviados<br/>+ correos.ts (plantillas, bajo demanda)"]:::serv
  OS & CLSV & MS --> CRS
  NO & DO & OJ & PTA & BPN & BMD & TTB --> FTO
  BNC --> FTO
  AT & CTU --> CDN
  CB & PM & NO --> CDN
  CB & PM & ML & PTA --> ADO
  CFA --> CRS
  PTA --> ADO & FCS & MS
  TK & OCA --> ADO
  QRC["compartido/qr<br/>generador de QR propio"]:::comp
  XLS["compartido/excel.ts<br/>leer y escribir .xlsx sin librerías"]:::serv
  RPT --> XLS
  TK & OCA --> QRC
  VI --> TK & OCA & HCA
  HC --> HCA
  PN --> NOTS --> AUTH
  IC & AT & ST & ML & MU & PP --> CAJA
  IC & AT & ST --> FMT
  SL --> IJ
  IJ --> OS & JD & AUTH
  IJ --> MS
  SL --> MSJ
  MSJ --> CH & RO & MS
  CH --> RDC --> MS
  CF --> MS
  IJ --> ET
  SL --> TB
  TB --> AS & OJ
  TB --> OS & ET & DIS
  OJ --> SO
  SL --> PC
  PC --> CO & SR & RE & RT
  CO --> RZ & AR
  PC & SR & RE --> OS
  CO & RZ & AR & RE --> INS
  SL --> GA
  GA --> DG --> TD
  GA & TD --> OS
  GA & DG --> GT
  SL --> RF
  RF --> PS & RD & NP & VP
  RF & PS & RD & NP --> RS
  RS --> INS & OS
  RF & PS & NP & VP --> INS
  IJ --> RS
  SL --> IT
  IT --> VR & NP & INS
  IT --> EN & PAG
  SL --> TQ
  TQ --> CG & OS & AS
  IJ --> CG
  SL --> ET8
  ET8 --> PB
  ET8 & PB --> OS
  SL --> CF
  CF --> CFS
  CFS --> RT9
  ET & PB --> RT9
  GLB -.-> ACCESO & SISTEMA & CAJERA & JEFE & TECNICO
  SL --> TI & EA & BNC & GTC & RFT & HST & IAD
  IAD --> ESV & NEG & COS & INS & OS & HV
  SL --> VYU & TRP & CAD & CTA & PRV & FAC
  FAC --> FCS & ESV
  PDV & ENT --> FCS
  CTA --> INS
  PRV --> PVS
  PVS --> INS & CAJA
  CAD --> COS & HV & RPT
  VYU --> ESV & NEG & RPT & COS & HV
  TRP --> OS & ESV & BTS & RPT
  HST --> OS & BTS & RS
  RFT --> RS
  GTC --> OS
  BNC --> BPN & BMD & BTS & TTB
  TTB --> BTS & RS
  BPN & BMD --> OS & RS
  BNC --> JD
  EA --> BTS & MT
  TI --> BTS & MT & RS
  BTS & MT --> OS
  ML --> MT
```

---

## 4. Cómo correrlo

```bash
cd frontend
npm install
npm start          # http://localhost:4200
npm run build      # compilación de producción
```

**Con la API (desde la integración completa, v0.4.0).** El personal y el portal usan el backend de Laravel; hay que levantar los dos:

```bash
cd backend
composer install                    # en PowerShell (el unzip de Git Bash se traba)
copy .env.example .env              # y llenar DB_*, SUPERUSER_* y MAIL_*
php artisan key:generate
php artisan migrate:fresh --seed    # catálogos, el súper usuario del .env y productos
php artisan db:seed --class="Database\Seeders\Pruebas\DemoUsersSeeder"   # admin, jefe, carlos, laura y sofia (contraseña: password)
php artisan serve --port=8000       # API en http://localhost:8000/api/v1
```

- `DatabaseSeeder` ya no crea usuarios ni datos de prueba: solo catálogos, el **súper usuario** (`SUPERUSER_NAME`, `SUPERUSER_USERNAME`, `SUPERUSER_EMAIL`, `SUPERUSER_PASSWORD` del `.env`) y los productos. Los de prueba están en `database/seeders/Pruebas`.
- Todos entran con contraseña + **código por correo**. Con `MAIL_MAILER=log` el código se lee en `backend/storage/logs/laravel.log` (sirve para cualquier correo). Para mandarlos de verdad: `MAIL_MAILER=smtp` con la cuenta del taller, o `MAIL_MAILER=brevo` con `BREVO_API_KEY`.
- Lo que sigue abajo (usuarios `vcastillo`, `amartinez`…) es de cuando el frontend funcionaba sin API.

**Usuarios de prueba** (mientras no exista la API de Laravel), definidos en `src/app/acceso/auth.service.ts`:

| Usuario | Contraseña | Rol / resultado |
|---|---|---|
| `vcastillo` | `Shuri2026!` | Administradora → `/administrador/inicio` |
| `amartinez` | `Shuri2026!` | Cajera → `/cajera/inicio` |
| `jlopez` | `Shuri2026!` | Jefe de técnicos → `/jefe/inicio` |
| `cruiz` | `Shuri2026!` | Técnico → `/tecnico/inicio` |
| `lortega` | `temporal123` | Simula primer ingreso → A.5 (técnico Luis Ortega) |
| `lpena`, `mvega` | `Shuri2026!` | Cajero vespertino y técnica de AD7 |
| `rsanchez` | `Shuri2026!` | Inactivo: “Tu usuario está desactivado” |
| cualquier otro | — | A.2: “Te quedan N intentos”; al 3.º fallo la cuenta se bloquea |

**Pregunta de seguridad:** como en el backend, cada cuenta tiene **una** pregunta, elegida del mismo catálogo de 6 (`first_pet`, `birth_city`, `first_school`, `childhood_friend`, `favorite_teacher`, `first_job`). Se pide después de usuario y contraseña (“Confirma que eres tú”). Los usuarios de prueba tienen “¿Cómo se llamaba tu primera mascota?” → `Firulais` (no importan mayúsculas ni acentos). Las respuestas mal cuentan para el bloqueo (3 intentos). `lortega`, después de crear su contraseña, elige su pregunta. En Mi perfil se cambia (pide la contraseña actual). Si alguien olvida la respuesta, el administrador le asigna una contraseña temporal (AD7.4): eso también borra su pregunta y al entrar elige otra. La pantalla bloqueada (30 min) solo pide la contraseña.

**¿Olvidaste tu contraseña? (A.3):** como la API, pide usuario o correo, hace la pregunta de la cuenta y, si la respuesta es correcta, “envía” una contraseña temporal de 10 letras y números y desbloquea la cuenta. Sin backend no sale el correo: la temporal aparece en la consola del navegador (`[demo] Contraseña temporal de …`). Con 3 respuestas mal se anula. Una cuenta sin pregunta (`lortega`) recibe “No podemos recuperar esta cuenta en línea…” y su pedido le llega al administrador (AD7).

Los nombres y puestos son los de las pantallas de Figma (AD7.1). Las cuentas nuevas, contraseñas temporales y bloqueos se manejan en Usuarios y permisos (AD7) y viven en memoria.

**Notificaciones:** el pie del panel de la campana, “Ver todas las notificaciones”, abre `/<rol>/notificaciones`: todos los avisos del rol con filtros (Todas, Sin leer y por tipo), “Marcar como leída”, “Marcar todo como leído” y “Abrir”, que lleva a la pantalla del aviso y lo marca como leído.

**QR:** el ticket de venta (factura), la orden de servicio en ticket y en carta (seguimiento en el portal) y la nota de crédito llevan un QR real, hecho por `compartido/qr` (sin librerías).

**Pantalla bloqueada (30 min sin uso):** sin tocar el mouse, el teclado ni la pantalla por 30 minutos, se cubre todo con “Pantalla bloqueada” y se pide la contraseña; al escribirla se sigue donde se quedó (una venta a medias sigue ahí). Los fallos cuentan para el bloqueo de la cuenta (3 intentos). “Entrar con otro usuario” cierra la sesión. Para probarlo sin esperar: en la consola, `localStorage.setItem('shuri.actividad', Date.now() - 31 * 60000)` y luego mover el mouse.

**Configuración (`/administrador/configuracion`):** siete pestañas que se guardan juntas con “Guardar cambios” (un punto marca las que tienen cambios; “Descartar” los quita). Si falta algo obligatorio no se guarda y se abre la pestaña a corregir.
- Negocio y marca: el nombre (SHURI · Reparaciones y Ventas) y el logo son fijos de SHURI y no se pueden cambiar; se editan razón social, dirección y teléfono, y el ticket (encabezado, pie, logo, desglose de IVA y quién cobró) con vista previa. El ticket impreso (C11) los usa al guardar.
- Cajas y pagos: fondo, ubicación y terminal de cada caja (el fondo pasa a la apertura de turno), formas de pago y CLABE (se ve tapada; “Cambiar” pide los 18 dígitos). Al guardar, el cobro del punto de venta solo ofrece las formas activas (el efectivo siempre) y muestra la cuenta y CLABE de aquí.

- Documentos: cláusulas que se imprimen en la hoja de recepción; llevan variables como `{garantia}` que se llenan con lo del taller. Aviso de privacidad y vista previa.
- Taller: el mismo tabulador y reglas de J9; lo que cambia queda también en el historial de J9.
- Facturación: RFC, razón social, régimen, C.P., CSD (solo guarda el nombre del archivo), serie y timbres. Las facturas nuevas usan la serie y el emisor guardados.
- Mensajes: medio y texto de cada aviso automático, con variables y vista previa. Correo: cuenta de envío y “Enviar correo de prueba” (simulado).

**Usuarios y permisos (`/administrador/usuarios-y-permisos`):**
- Activos e inactivos con rol, turno o área, último acceso, tipo de acceso y estado (activo, en turno, pendiente, bloqueado).
- El aviso amarillo muestra el último pedido de “¿Olvidaste tu contraseña?” (A.3); “Asignar contraseña temporal” (AD7.4) genera una clave tipo `Q8T-3ZK`, puede desbloquear la cuenta y quita el pedido. Al entrar con ella, el login manda a A.5.
- “Nuevo usuario” (AD7.2) sugiere el usuario a partir del nombre, pide rol, caja y turno (cajeras) u horario (taller) y el descuento máximo; “Editar” permite cambiar datos, desactivar o reactivar (no a uno mismo) y asignar temporal.
- Cada alta, cambio, desactivación, contraseña temporal y cambio de permisos queda en la Bitácora (AD8).
- “Permisos por rol” (AD7.3): matriz de 12 permisos; el descuento de la cajera (0 a 20 %) es el valor por omisión de las cajeras nuevas. El punto de venta ya respeta el descuento máximo de cada cajera.
- Los permisos aplican al guardar: sin “Vender” la cajera no ve Punto de venta; sin “Aplicar descuentos” el botón y la columna de descuento quedan apagados; sin “Cancelar ventas y devoluciones” esos botones de Ventas se desactivan; sin “Retiros y pagos a proveedor” no hay retiro ni ingreso en el corte ni pago en efectivo en las entradas; sin “Recibir mercancía” Inventario solo muestra el catálogo. Al jefe, “Cotizar y dictaminar” quita Por cotizar y Garantías, y “Pedidos” quita Refacciones; al técnico, “Trabajar órdenes en banco” quita Banco y Garantías; al administrador, “Ver reportes” quita los tres reportes. Una ruta sin permiso regresa al inicio del rol.

**Portal del cliente (`/portal`):** sesión aparte de la del personal (no usa el menú).

| Correo | Contraseña | Resultado |
|---|---|---|
| `maria.hdz@gmail.com` | `Shuri2026!` | Mis equipos: Samsung S22 Ultra en reparación y 2 entregados |
| `laura.medina@gmail.com` | `P4R-8XK` (temporal) | P1.4 crear contraseña → Mis equipos |

- 5 intentos fallidos bloquean el acceso 15 minutos.
- Pregunta de seguridad (como `PUT /portal/security-question`): al crear su contraseña (P1.4) se le ofrece elegirla (“Ahora no” la salta) y en Mis equipos › “Pregunta de seguridad” la cambia; pide la contraseña actual. María tiene “¿Cómo se llamaba tu primera mascota?” → `Firulais`.
- “¿Olvidaste tu contraseña?” (P1.3), como `/portal/password/forgot` y `/answer`: correo → su pregunta → temporal nueva (como C8.4) por correo, y se quita el bloqueo. La temporal sale en la consola (`[demo] Contraseña temporal de …`) y en la bandeja de correos (P6). Con 3 respuestas mal se anula. Sin pregunta o sin cuenta: “No podemos recuperar esta cuenta en línea. Pide una contraseña temporal en la sucursal.”
- La tarjeta de cada equipo abre `/portal/equipo/:folio` (P2): la pantalla cambia con el estado de la orden (recibido, en diagnóstico, necesitamos un dato, presupuesto, rechazado, sin reparación, en taller, cargo adicional, listo, entregado). Con presupuesto o cargo adicional el cliente aprueba o rechaza ahí mismo y el taller lo ve en el historial (“Aprobado en el portal”). Ya entregado: garantía restante, comprobante en PDF y calificación.
- Garantía (P3): con la orden entregada y dentro de los días de garantía, “Solicitar garantía” abre la hoja de P3.1 (falla, desde cuándo y hasta 3 fotos). La orden pasa a “En garantía” y el jefe la dictamina en J4: sin costo, con costo extra (el cliente acepta o rechaza en el portal) o sin reparar. Al entregarla queda “Garantía cerrada”.
- Información (P4): “Cláusulas” y “Aviso de privacidad” abren una hoja desde abajo con los textos de Configuración (AD9.3). “Solicitar factura” (o `/portal/factura`, también sin sesión) pide folio y total del ticket; con sesión y folio de un equipo del cliente llena todo con sus datos fiscales. Solo se factura dentro del mismo mes, con el total correcto y si el folio no tiene factura; no acepta el RFC de público en general.
- Chat (P5): “Contactar” abre `/portal/chat/:folio`, la misma conversación que el jefe ve en Mensajes (J11). Sin mensajes muestra preguntas rápidas; fuera de horario (lunes a sábado 9:00–19:00) o con “Disponible hoy” apagado en J11 avisa cuándo se responde. Si el jefe contesta mientras el cliente está en otra pantalla del portal, aparece el aviso de arriba (P5.4).
- Correos (P6): al enviar un presupuesto, marcar listo, mandar un recordatorio para recoger, contestar en el chat o generar una contraseña temporal, se arma el correo al cliente (si tiene correo) y queda en la bandeja. En Configuración › Correo se ven las 5 plantillas con los datos de Figma y los correos de la sesión, y se puede descargar su HTML.
- Para ver las variantes con María: en J3 enviar la re-cotización de #1024 (daño adicional) y aprobarla en el portal; marcarla lista (T3) y entregarla (C6).

**Caja de la cajera:**
- La primera vez entra con la **caja cerrada** (C1.2).
- Para abrirla se cuenta el fondo en el modal; con 2×$200, 3×$100, 4×$50 y 5×$20 coincide con el fondo asignado de $1,000.
- El turno se guarda en `localStorage` (`shuri.turno`). Para volver a probar la caja cerrada, borra esa clave o ejecuta `localStorage.clear()` en la consola.

**Punto de venta (`/cajera/punto-de-venta`, F1 desde el inicio):**
- Pago con tarjeta: se suma la comisión de la terminal de Configuración (AD9.2, 3.5 %): “Cobra $195.62 en la terminal (incluye 3.5 % de comisión, $6.62)”. En el mixto se avisa cuánto sumar a la parte con tarjeta. El ticket lo muestra y el corte lo cuenta en tarjeta.
- Sin conexión (prueba: en la consola `dispatchEvent(new Event('offline'))`), las ventas se guardan en el equipo (`localStorage`, `shuri.ventas-sin-conexion`) y la barra dice “Sin conexión · N por sincronizar”. Si se recarga la página, Ventas las vuelve a leer y, con internet, se suben.
- Los productos, precios y disponibles salen de Inventario (los de uso interno del taller no aparecen). Se busca por nombre (“cargador”), SKU (`ACC-020`) o código de barras (`7501000000205`). Si el administrador cambia un precio en Catálogo y precios (AD4), caja lo cobra desde ese momento: la Mica a $120.00 sale “$103.45” antes de IVA y el total da $120.00.
- La venta de Figma C2.1: `ACC-001` ×2, `ACC-020` con 10 % de descuento, `ACC-014` y `ACC-052`. Con los precios de Inventario (IVA incluido) da $775.00; en Figma da $899.00 porque ahí los precios van antes de IVA.
- `ACC-030` no tiene disponibles: sale atenuado con “Vender como temporal”. Un código que no existe (`7501234567899`) muestra C2.4.
- Teclas:
  - F2: buscar
  - F4: cliente
  - F6: descuento
  - F7: producto temporal
  - F8: pausar la venta
  - F9: ventas en espera
  - F12 o Enter: cobrar
  - Esc: cancelar la venta (dentro de un modal, solo lo cierra)
  - En los resultados y en la lista de clientes, ↑/↓ y Enter para elegir
- Cliente (F4) busca en el registro de Clientes (C8): los de prueba (María Hernández, Martha Treviño, Raúl Ortiz…), los de las órdenes y los que se dan de alta. Se buscan por nombre, teléfono o correo. Si no aparece, “Crear cliente nuevo” abre el alta ahí mismo con lo buscado (nombre, teléfono o correo); Esc regresa a la lista y al guardar queda como cliente de la venta y en Clientes.
- Con esa venta, un descuento del 10 % a toda la venta da $697.50. Arriba de 10 % el modal marca el error y no deja aplicar.
- Al cobrar, “Monto recibido” (efectivo y transferencia) y los montos del pago mixto muestran el número tal cual mientras se escribe (`1000`) y como dinero fuera del campo (`$1,000.00`), también con “Exacto” y los montos rápidos. Igual el anticipo de Nueva orden.
- Al entrar hay 2 ventas en espera de prueba (V-00864 y V-00863). Retomar una con el ticket lleno pausa primero la venta actual. Al hacer el corte (C10.4) se descartan junto con la venta sin cobrar; el cierre lo avisa antes (“Al cerrar se descartan 2 ventas en espera y la venta sin cobrar…”).
- Más teclas: `?` abre todos los atajos (C2.17), Supr quita la fila enfocada del ticket, Ctrl+P reimprime el último ticket, F3 va a Nueva orden y F5 a Ventas.
- Casos de error simulados (fase 3):
  - **Tarjeta rechazada (C2.14):** cobrar con tarjeta poniendo `0000` en “Últimos 4 dígitos”.
  - **Impresora sin papel (C2.15):** en la consola, `localStorage.setItem('shuri.demo.impresora', 'falla')`; para quitarlo, `localStorage.removeItem('shuri.demo.impresora')`.
  - **Sin conexión (C2.16):** DevTools › Network › Offline. Las ventas en efectivo o tarjeta se cuentan “por sincronizar” y se suben al volver la conexión.
- Factura (C2.18): casilla “Facturar” en el cobro. María Hernández ya tiene datos fiscales (HEMM850312QX4).

- Sin turno abierto, el punto de venta pide abrir caja (C1.3): se escribe el total con el que se abre (o “Es justo el fondo asignado”) y Enter abre la caja. Si se cierra el modal, regresa al inicio.

**Ventas (`/cajera/ventas`):**
- Hay 7 ventas de prueba (V-00856 a V-00862) con los folios, clientes, métodos y estados de Figma; las fechas son relativas a hoy (V-00862 es de hoy).
- Cada venta cobrada en el punto de venta aparece arriba del historial mientras no se recargue la página.
- V-00860 ya tiene una devolución parcial; V-00857 está cancelada; V-00856 es de otra cajera (Luis Pérez).
- Para ver C3.2, busca algo que no exista (“audífonos gamer”).
- También aparecen los cobros de la entrega de reparaciones (folio de la orden, p. ej. #1002 con un rango desde octubre). Son de solo lectura: “Reimprimir” saca el comprobante de entrega y las garantías se hacen desde la orden.
- Devolución en **Nota de crédito**: deja un saldo a nombre del cliente (NC-0007, NC-0008…, válido 90 días). En el cobro de Punto de venta aparece “Usar NC-0007 · saldo $…” para ese cliente; la de Público en general se aplica escribiendo el folio. Lo pagado con la nota no entra a la caja (el corte solo cuenta lo cobrado con el método).
- Devolución en **Cambio por otro**: deja la nota y abre Punto de venta con el cliente y el aviso de qué nota usar al cobrar lo que se lleva.

**Órdenes de servicio (`/cajera/ordenes-de-servicio`):**
- 13 órdenes de prueba con los folios, clientes y equipos de Figma, una por cada estado: #1043 por cotizar, #1035 por aprobar (C4.2), #1029 cargo adicional (C4.8), #1026 lista (C4.3), #0998 terminada con garantía (C4.4/C4.5), #1037 sin reparación, #0961/#0957/#0963 vencidas y #0954/#0948/#0939 en bodega (C4.6/C4.7).
- Los indicadores “Por aprobar”, “Listas” y “En bodega” filtran la lista; el chip “Bodega” cambia encabezado, indicadores y columnas a la vista C4.6.
- Se busca por folio, cliente, equipo, teléfono o IMEI (4 dígitos o más). “Samsung A15” muestra C4.9.
- “Entregar equipo” y “Sacar de bodega y entregar” abren `/cajera/entrega-de-equipo?folio=…` (C6 todavía es página pendiente).

**Nueva orden (`/cajera/nueva-orden`, o “Nueva orden” en Órdenes):**
- Es un modal sobre la lista de órdenes. Busca al cliente con Enter: `55 1234 5678` encuentra a María Hernández (con domicilio); un teléfono que no existe (`55 9876 5432`) abre “Nuevo cliente” con el teléfono ya puesto.
- Al registrar, la orden queda “Por cotizar” sin técnico (lo asigna el jefe de taller) y se ve la confirmación C5.3. “Ver en Órdenes” abre la lista con esa orden seleccionada (`?folio=1044`).
- “Fotos del equipo (opcional)”: “Tomar foto” abre la cámara en celular o tablet y el explorador en la computadora (hasta 6, JPG, PNG o HEIC de hasta 15 MB). Tocar una foto la abre en grande (flechas para pasar, Escape cierra). En Órdenes, el detalle deja agregar o quitar fotos mientras la orden siga en el taller; el jefe (tablero), el técnico (banco) y el cliente (portal, “Recibimos tu equipo”) las ven sin poder cambiarlas.

**Entrega de equipo (`/cajera/entrega-de-equipo`, o “Entregar equipo” en Órdenes):**
- Las tarjetas de arriba son lo que se puede entregar: #1026 y #1021 listas (C6.1/C6.4), #0991 garantía lista (C6.3), #1037 sin reparar (C6.2), vencidas y en bodega.
- Se busca por folio con Enter (`1026` o `#1026`); un folio que no existe o que aún no está listo muestra el motivo.
- Hay que marcar toda la verificación (y, si recoge otra persona, nombre completo, carta poder y copia de la identificación del titular) para habilitar “Cobrar y entregar”.

**Inventario (`/cajera/inventario`; la pestaña va en `?vista=entradas|historial|ajustes`):**
- Al registrar una entrada pagada desde caja, y con “Reimprimir comprobante” en el historial de entradas, sale el comprobante de 80 mm “ENTRADA DE MERCANCÍA” (productos, costos, IVA, total, forma de pago y firmas de quien recibió y del proveedor).
- Catálogo con 19 productos de prueba (los 12 de Figma y los del punto de venta). “Stock bajo” y “Sin existencias” filtran; la búsqueda acepta nombre, SKU o código de barras (`7501000000465`).
- “Añadir Producto” abre C7.1; el lápiz edita y el reloj muestra los movimientos del producto (con “Ajustar stock”).
- Importar: se leen de verdad `.xlsx` (la primera hoja; el número de fila es el de Excel) y `.csv` con las columnas de la plantilla. Un `.xls` viejo pide guardarlo como `.xlsx`. La plantilla, las filas con error y “exportar” bajan `.xlsx`.
- Entradas: PED-0123 llega hoy y se paga con efectivo de caja (C7.5 → C7.6). Al registrarla, el kit de sellos queda apartado para #1028 y esa orden pasa de “Esperando refacción” a “En taller”.
- Con “Crédito del proveedor” se ve el crédito disponible (Distribuidora MovilTec: $9,241.00 de $20,000.00). Una factura que lo rebasa no se registra; un proveedor de contado (Refacciones Móviles del Centro, Importadora Celular GDL) cambia solo a transferencia y no acepta crédito.

**Clientes (`/cajera/clientes`):**
- “Imprimir historial” (C8.3) sale en hoja carta con los datos del cliente, el total pagado y los movimientos del periodo y pestaña elegidos.
- La lista junta los clientes de Punto de venta, los de las órdenes y los de las ventas (se reconocen por teléfono o nombre). “Equipos activos”, “Última visita” y “Total gastado” se calculan con Órdenes y Ventas.
- María Hernández tiene el historial de Figma C8.3 (su equipo #1024 en taller y compras viejas de archivo).
- “Generar contraseña temporal” abre C8.4 y cambia la ficha a “Temporal · enviada hoy…”. “Nueva orden para este cliente” abre la recepción con el cliente ya buscado (`/cajera/nueva-orden?cliente=55 1234 5678`).
- Un teléfono o correo que ya tiene otro cliente no se puede registrar (prueba con `jorge.salinas@gmail.com`).
- “Editar” cambia también sus órdenes: si a María le pones `55 1234 9999`, el detalle de #1024 en Órdenes ya lo muestra, y los correos de aviso de sus órdenes van al correo nuevo.

**Estadísticas (`/cajera/estadisticas`):**
- Hoy, Semana, Mes y Año. Los días anteriores salen de un historial de prueba de dos años (determinista, con la escala de Figma: ~$48,000 de mostrador y ~$32,000 de reparaciones al mes); a eso se suman las ventas de Ventas y las entregas y presupuestos de Órdenes, así que una venta cobrada en Punto de venta aparece en “Hoy”.
- “Reparaciones por estado” es lo que hay en el taller ahora mismo (no depende del periodo).
- “Exportar” baja un `.xlsx` con todo lo que se ve.

**Corte de caja (`/cajera/corte-de-caja`):**
- “Turno actual” solo trae lo que pasó desde que se abrió el turno: ventas cobradas, anticipos de órdenes nuevas, entregas cobradas, pagos a proveedor, retiros, ingresos y devoluciones. Para probarlo: abre turno, cobra una venta en Punto de venta, entrega #1026 en efectivo y registra un retiro.
- El efectivo esperado es fondo + lo cobrado en efectivo − retiros, pagos y devoluciones en efectivo. Lo mismo usan los retiros y el pago a proveedor de Inventario (C7.6): con la caja cerrada no se puede pagar en efectivo.
- “Cerrar turno e imprimir corte” (C10.4) pide solo el total que hay en el cajón (llega con lo que escribiste en el arqueo) y cuánto se queda como fondo; el resto se entrega a gerencia. Con diferencia pide comentario. Al cerrar se ve C10.5 y la caja queda cerrada.
- “Historial de cortes” trae ~80 cortes de prueba (Ana Martínez matutino, Luis Peña vespertino) y los que cierres.
- El turno queda a nombre de quien lo abre. Si Ana sale sin corte y entra `lpena`, su Inicio dice “Caja 01 sigue abierta a nombre de Ana Martínez” y el punto de venta no le deja vender ni abrir turno (“Ir a Corte de caja”). En el corte ve el aviso, no puede registrar retiros ni ingresos, y al cerrar el corte queda a nombre de Ana con “Contó y cerró · Luis Peña”; después ya puede abrir su turno.

**Inicio del jefe de técnicos (`/jefe/inicio`, usuario `jlopez`):**
- Indicadores, “Requiere tu atención”, “Carga por técnico” y “Hoy en el taller” salen de las órdenes de la app; las preguntas de los técnicos salen de `PREGUNTAS_TECNICOS` (una de prueba y las que manda el banco, T3.8); los mensajes de clientes salen de `MensajesService` (J11) y las solicitudes de refacción de `RefaccionesService` (J5).
- Cada pendiente y cada indicador abre su módulo con el folio (`/jefe/por-cotizar?folio=1043`); salvo el tablero, esos módulos todavía son páginas pendientes.
- Las notificaciones de la campana (J1.2) son las de Figma.

**Tablero de órdenes (`/jefe/tablero-de-ordenes`, usuario `jlopez`):**
- Seis columnas: Recibido (sin técnico), Diagnóstico, Por cotizar (el técnico ya envió diagnóstico), Por aprobar, En taller (en curso, en pausa, adicional y garantía) y Listo. Las urgentes y altas van primero.
- Atrasada = más de 24 h desde que se recibió sin haberse cotizado (borde rojo). Los chips “1 atrasada” y “1 en pausa” filtran el tablero; también se filtra por texto, técnico y prioridad.
- Clic en una tarjeta sin técnico abre “Asignar técnico” (J2.2): recomienda al de la especialidad del equipo con menos carga; con 5 órdenes o más dice “carga alta”. Las demás abren el detalle (`?folio=1028`) con Reasignar, Cambiar prioridad y notas internas.
- Para ver J2.5 (sin conexión) apaga la red del navegador o, en consola, pon `enLinea` del `DispositivosService` en `false`; “Reintentar ahora” vuelve a revisar.

**Por cotizar (`/jefe/por-cotizar`, usuario `jlopez`):**
- Pestañas: Por cotizar (diagnóstico enviado; atrasadas primero), Re-cotización (daño adicional que reportó el técnico), Sin reparación (por confirmar) y Enviados (esperan respuesta del cliente). Los indicadores también cambian de pestaña.
- “Cotizar” (`?folio=1043`) abre J3.2 con lo que sugirió el técnico: se cambian cantidades y precios, se agregan refacciones del inventario o conceptos a mano, descuento, entrega estimada, vigencia y mensaje. Al enviar, la orden pasa a “Por aprobar” (la ve la cajera en Órdenes) y las piezas en stock quedan apartadas en Inventario.
- La utilidad estimada se calcula sin IVA (total ÷ 1.16 − costo de las piezas), igual que el margen de Inventario.
- “Revisar” (#1038) abre J3.3: cobrar o no la revisión de $300. Al confirmar, la orden queda “Sin reparación” y Entrega (C6.2) muestra el cobro o el anticipo a devolver.
- “Re-cotizar” (#1024) abre J3.4: al enviar, la orden queda “Cargo adicional” para que el cliente decida.
- “Regresar al técnico” deja la pregunta como nota interna y la orden vuelve a “Diagnóstico” en el tablero.

**Garantías (`/jefe/garantias`, usuario `jlopez`):**
- Etapas: En revisión (el técnico no manda su reporte), Por dictaminar (ya lo mandó), En reparación (ya dictaminaste y el equipo sigue en el taller) y Cerradas (lista para entregar o entregada). La tasa es garantías pedidas en 30 días entre equipos entregados en 30 días (con el historial de prueba de Estadísticas).
- “Dictaminar” (`?folio=0986`) abre J4.2. La opción sugerida es la que recomienda el técnico y el texto para el cliente se arma con su hallazgo (se puede editar).
- Aplica: el equipo pasa a “En reparación”. Con costo: queda en reparación esperando que el cliente acepte en su portal (P3.2). Sin reparar: queda “Garantía lista” y caja lo entrega en C6.3 como “No aplica · sin reparar”.

**Refacciones (`/jefe/refacciones`, usuario `jlopez`):**
- Solicitudes: lo que piden los técnicos. Con stock: “Entregar” (sale del inventario y se anota en la orden) o “Rechazar”. Sin stock: “Pedir a proveedor” (J5.2); si es de una re-cotización sin aprobar dice “Pedir si aprueba” y avisa antes de pedir. Las devoluciones (#1037) se reciben nuevas, abiertas o dañadas (J5.3).
- Al pedir, el pedido sale con folio PED (sigue a PED-0124), aparece en Inventario de la cajera como “Pedido del jefe” (C7.5) y, si la orden está en el taller, se pausa “Esperando refacción”.
- Pedidos a proveedor (J5.4): pendientes (Pedido, En camino si llega hoy, Atrasado) y recibidos por caja (Recibido o Recibido parcial con “Reclamar”). “Nuevo pedido” (J5.5) sirve para surtir stock o varias órdenes.
- Desde el Inicio, “Pedir” abre directo el pedido de esa solicitud (`?folio=1040`).

**Inventario del taller (`/jefe/inventario`, usuario `jlopez`):**
- El mismo catálogo de caja, solo Refacciones y Consumibles, con costo y precio. Lo que falta va primero: En camino (hay pedido), Sin stock, Stock bajo y OK. Se filtra por texto, categoría y marca (la marca sale del nombre).
- “Pedir” abre el nuevo pedido de J5.5 con la pieza ya agregada; “Ver pedido” lleva a Refacciones › Pedidos; “Ver” muestra apartados y movimientos.
- “Entrada de mercancía” (`?vista=entrada`) es la misma de caja (C7.3); si se paga en efectivo, necesita el turno de caja abierto.

**Técnicos (`/jefe/tecnicos`, usuario `jlopez`):**
- Una tarjeta por técnico: estado (Ocupado con 5 órdenes o más, En pausa, Disponible, la misma regla del Inicio), lo que trae en curso o en pausa y las cifras del mes elegido. Clic en la tarjeta filtra la tabla.
- La tabla muestra sus órdenes en el taller con etapa, tiempo en la etapa, fecha prometida y si va a tiempo. “Ver” abre el detalle del tablero; “Reasignar” (las que están en pausa) abre el modal de J2.2.
- Terminadas, promedio y % de garantías son de prueba (escala de Figma) más lo que la app entregó ese mes.

**Equipos terminados (`/jefe/equipos-terminados`, usuario `jlopez`):**
- En bodega: todo lo que espera a su dueño (listos, garantías listas, sin reparación y los que caja ya mandó a bodega), del más antiguo al más nuevo. Más de 30 días: los que ya pasan del plazo. Entregados: los de los últimos 30 días.
- “Reenviar” manda un recordatorio al portal. “Aplicar política” (J8.2) calcula el almacenaje ($20 por día después de 30) y deja elegir: cobrarlo al entregar (Entrega C6 lo suma al saldo), enviar último aviso o perdonarlo.

**Configuración del taller (`/jefe/configuracion`, usuario `jlopez`):**
- Tabulador de mano de obra (Editar en cada nivel, Agregar nivel) y reglas: SLA de diagnóstico, vigencia del presupuesto, garantía, días sin cobro en bodega, almacenaje por día y qué pasa a los 90 días. “Guardar cambios” anota cada cambio en “Últimos cambios”.
- Al guardar, el tablero y Por cotizar usan el SLA nuevo, el cotizador pone la mano de obra según el nivel del técnico (“nivel medio” → precio de Medio), la revisión sin reparación usa el nivel “Revisión / diagnóstico” y la política de bodega usa los días y el precio por día. Las pantallas toman el valor nuevo al volver a abrirse.

**Mensajes de clientes (`/jefe/mensajes`, usuario `jlopez`):**
- Sin responder, Todos y Resueltos. En escritorio se abre la primera sin responder; con todo respondido se ve “Todo respondido”. El contador del menú y el Inicio salen de las conversaciones sin responder.
- En el chat: respuestas rápidas (se editan en Configuración), compartir el estado de la orden, foto del avance, Enter para enviar y “Resuelto”. El panel derecho muestra la orden y su acción (dictaminar, cotizar, re-cotizar o ver orden).
- “Disponible hoy” apagado muestra el aviso de lo que verán los clientes. En celular la lista y el chat van por separado, con tira de la orden y respuestas rápidas como chips.

**Mi perfil (`/cajera/perfil` y `/cajera/cambiar-contrasena`; igual en `/jefe/…`, `/tecnico/…` y `/administrador/…`):**
- Se abre desde el menú de usuario. “Cambiar contraseña” lleva a la misma pantalla con el cursor en la contraseña actual.
- Para cambiarla: la actual (`Shuri2026!` en los usuarios de prueba), una nueva con 8 caracteres, mayúscula y número, y repetirla. El símbolo es opcional y sube la seguridad de “Buena” a “Segura”.

**Documentos impresos (C11):**
- Cada vez que la app imprime, se abre la vista de impresión con el documento real: ticket de venta (Punto de venta, Ventas › Reimprimir), orden de servicio en ticket o carta (Nueva orden, Órdenes › Reimprimir orden), comprobante de entrega (Entrega de equipo), devolución con nota de crédito (Ventas › Devolución), recepción en garantía (Órdenes), corte de caja y retiro o ingreso de efectivo (Corte de caja).
- “Imprimir” (o Enter) manda solo la hoja a la impresora del navegador, en rollo de 80 mm o en carta; Esc cierra sin tocar lo que está debajo.
- Para ver la orden de #1024 como en Figma: Órdenes › #1024 › Reimprimir orden › Carta.
- La impresora sigue simulada: con `localStorage.setItem('shuri.demo.impresora', 'falla')` no se abre la vista y aparecen los avisos de error de siempre.

**Inicio del técnico (`/tecnico/inicio`, usuario `cruiz`):**
- Indicadores de sus equipos (asignados, por cotizar, por aprobar, en taller y garantías), el equipo en curso con su cronómetro, la cola por fecha prometida, avisos (piezas entregadas, aprobaciones, dictámenes, equipos nuevos) y “Mi día”.
- “Continuar”, “Ir a mi banco” y cada equipo de la cola llevan al banco de trabajo (T3, todavía pendiente). La campana (T1.2) y el menú de usuario (T1.3) son los del menú lateral.

**Equipos asignados (`/tecnico/equipos-asignados`, usuario `cruiz`):**
- Tabla con sus equipos: el que trae en el banco va primero y resaltado con “Abrir banco”; los demás por fecha. Buscador (folio, cliente, equipo, falla o estatus), filtros de estado y prioridad, e indicadores que filtran al hacer clic.
- “Abrir banco” y “Ver orden” llevan al banco de trabajo (T3) y “Revisar” a Garantías (T4, pendiente). Si no tiene equipos se ve el estado vacío de T2.2.

**Banco de trabajo (`/tecnico/banco-de-trabajo`, usuario `cruiz`):**
- Sin `?folio=` abre la orden en curso (#1029) o la primera que puede trabajar. Cada etapa tiene su vista: diagnóstico (T3.1), esperando al jefe o al cliente (T3.2), en taller (T3.3), garantía aprobada (T3.10) y presupuesto rechazado (T3.9).
- El cronómetro corre por orden; “Pausar” pide el motivo (T3.6) y “Reanudar” la retoma. Iniciar otra con una corriendo abre T3.11.
- Para ver las demás vistas sin otro usuario (desde la consola, mientras no exista la API): el jefe asigna #1041 → diagnóstico; dictamina #1002 “aplica” → garantía; caja registra que #1035 se rechazó → devolver.
- “Enviar diagnóstico”, “No tiene reparación”, “Reportar daño adicional” y “Necesito información” llegan al jefe (J3, J1); “Marcar como listo” y “Devolver a caja” pasan la orden a caja (C6).

**Garantías del técnico (`/tecnico/garantias`, usuario `cruiz`):**
- Lista de sus garantías abiertas por etapa (por revisar, esperando dictamen, en reparación) con indicadores que filtran; “Cerradas este mes” cuenta las ya resueltas.
- “Revisar” abre T4.2: reparación original, lo que reporta el cliente, evidencia y el reporte para el jefe (falla, relación con la reparación, mal uso, trabajo y recomendación). Al enviarlo queda “Esperando dictamen” y el jefe lo ve en J4.2. “Ver reporte” lo muestra sin editar y “Abrir banco” lleva a la reparación (T3.10).
- Las garantías de prueba de Carlos ya traen reporte; para ver una “Por revisar” hay que recibir una en caja (C4.5) asignada a él.

**Refacciones del técnico (`/tecnico/refacciones`, usuario `cruiz`):**
- Sus solicitudes con stock y estado: pendiente (Cancelar), por pedir a proveedor, pedida, entregada, por devolver (Devolver) y devuelta. Los indicadores filtran.
- “Nueva solicitud” (T5.2): orden, pieza del inventario con su stock, cantidad, urgencia y nota; llega al jefe en J5.1. “Devolver” (T5.3) le avisa al jefe cómo regresa la pieza y él la recibe en J5.3.
- De prueba: R-214 pendiente (#1029), R-212 y R-210 entregadas y R-207 por devolver (#0954 no tuvo reparación).

**Mi historial (`/tecnico/mi-historial`, usuario `cruiz`):**
- Equipos que terminó, por mes (selector arriba a la derecha) y buscador por folio, cliente, modelo o IMEI. Indicadores: terminados, tiempo promedio, garantías recibidas (sobre todos sus equipos) y garantías aplicadas.
- “Ver” abre la orden en solo lectura (T6.2): diagnóstico y trabajo, fotos, notas, refacciones usadas y la vigencia de la garantía; si la garantía sigue abierta lleva a su revisión (T4.2).
- En noviembre salen #1026 y #1021; en octubre, #1002, #0986 y #0957.

**Inicio del administrador (`/administrador/inicio`, usuario `vcastillo`):**
- Indicadores de ingresos, utilidad bruta (con margen), efectivo en caja y órdenes en taller; el selector cambia entre hoy, esta semana y este mes.
- Ingresos de los últimos 14 días (hoy resaltado), el mes a la fecha contra el mes anterior, ticket promedio, de dónde viene el dinero y lo que más deja.
- “Atención”: corte con faltante de la última semana, pago a proveedor a crédito por vencer, productos bajo el mínimo, descuentos del día, equipo sin recoger más de 30 días y la tasa de garantías contra la meta de 5 %. Sus enlaces llevan a AD2–AD9 (pendientes).
- El resumen del menú dice “Caja 01 abierta / cerrada” según la caja real.

**Reportes del administrador (`/administrador/ventas-y-utilidad` y `/administrador/taller`):**
- Ventas y utilidad (AD2.1) por mes: ventas contra el mes anterior, utilidad bruta, ticket promedio, descuentos, ventas por semana, utilidad por categoría, cómo se cobró en mostrador, quién cobró, devoluciones, cancelaciones y faltantes. Si el mes no tiene ventas sale AD2.3 con “Ver el mes anterior”.
- Desempeño del taller (AD2.2) por mes, con las órdenes de la app: recibidas y entregadas, presupuestos aprobados, tiempo a cotizar contra el SLA, tasa de garantías, tabla por técnico, órdenes por resultado y motivos de rechazo.
- “Exportar Excel” descarga un `.xlsx` con lo que se ve.
- Taller › “Calificaciones del portal”: promedio y lista del mes (folio, cliente, equipo, técnico, estrellas, lo que le gustó y su comentario). Hay 2 de prueba (#1002 y #1006).

**Cortes de caja del administrador (`/administrador/cortes-de-caja`):**
- Cortes del mes (los tres últimos meses) con pestañas Por revisar, Todos y Revisados, indicadores (cortes, diferencia acumulada, por revisar, pagos a proveedor) y páginas de 8. Con un turno abierto aparece arriba “Hoy · Abierto · Ver en vivo”.
- “Revisar” abre AD3.2: movimientos del turno, arqueo, comentario de la cajera y la decisión (descontar a la cajera, absorber o investigar con nota). Queda con el nombre de quien revisó y deja de avisar en el Inicio (AD1).

**Catálogo y precios (`/administrador/catalogo-y-precios`):**
- Los productos de Inventario que se venden, con costo promedio, precio, margen (verde desde 50 %, ámbar de 35 a 49 %, rojo debajo de 35 %) y proveedor. Buscador, filtros de categoría y margen, y páginas de 9.
- Clic en un producto (AD4.2): precio, stock mínimo y proveedor principal, con el margen calculado al escribir y el historial de costo de sus compras.
- “Ajustar precios” (AD4.3): por categoría y proveedor, subir o bajar un porcentaje, fijar un margen sobre el costo o redondear (terminar en $0 o $9), con vista previa.
- “Añadir producto” abre el mismo alta de Inventario de caja (C7.1).

**Proveedores (`/administrador/proveedores`):**
- Por pagar, comprado este mes, pagado desde caja y pedidos incompletos. La tabla de proveedores muestra contacto, qué surte, condición y lo que se les debe; clic en uno para ver su detalle a la derecha.
- “Últimas compras” son las entradas de mercancía de caja (C7.3) con cómo se pagaron; las de crédito dicen cuándo vencen y si están parciales.
- “Registrar pago” (AD5.2) abona a la factura que vence primero: transferencia (no toca la caja) o efectivo de caja (solo con turno abierto; entra al corte como pago a proveedor). El aviso de AD1 se actualiza.
- “Ver estado de cuenta” descarga un `.xlsx` con compras, pagos y saldo. “Nuevo proveedor” (AD5.3) lo agrega también a las listas de pedidos del jefe y entradas de caja.

**Facturación (`/administrador/facturacion`):**
- Facturas (CFDI 4.0) del mes elegido con pestañas Todas, Timbradas, Canceladas y Errores; lo facturado, tickets con cliente sin factura, canceladas y timbres que quedan.
- Las ventas con factura del punto de venta (C2.18) y las entregas con factura (C6) se timbran solas y aparecen aquí; cada una gasta un timbre.
- PDF y XML se descargan desde la fila. “Ver” muestra el detalle (UUID, subtotal, IVA) y permite cancelar (AD6.2) con motivo del SAT: con motivo 01 se timbra la que la sustituye.
- “Factura global del mes” (AD6.3) suma lo vendido y cobrado del mes menos lo ya facturado aparte. En el mes en curso no deja timbrar; en un mes cerrado avisa si ya pasó el plazo del 1 al 3, y si ya existe la global no deja repetirla. “Ver tickets incluidos” descarga el detalle por día.

**Versión tablet del técnico (T7, de 769 a 1180 px de ancho):**
- El menú es un riel de 80 px con el nombre corto bajo cada ícono (Inicio, Equipos, Banco, Garantías, Refacc., Historial).
- En el banco, una orden en taller o en garantía se ve como Figma T7: encabezado corto con el PIN, pestañas (Trabajo, Refacciones, Fotos, Notas, Equipo), pasos grandes para el dedo y botones de acción (Tomar foto, Pedir refacción, Necesito información, Pausar, Daño adicional y Marcar como listo con los pasos pendientes). Las demás etapas y las otras pantallas usan su vista normal.

## 5. Estructura de carpetas

```
frontend/src/
├── index.html                 # lang="es", fuente Inter (Google Fonts)
├── styles.css                 # tokens de Figma + clases compartidas
├── assets/
│   ├── acceso/                # logo-shuri.png, elipses del panel de marca
│   ├── iconos/                # SVG de las pantallas de acceso
│   ├── menu/                  # SVG del menú lateral, usuario y notificaciones
│   └── cajera/                # SVG de las pantallas de la cajera
└── app/
    ├── app.routes.ts          # rutas + guardas; PANTALLAS = las ya construidas
    ├── compartido/
    │   ├── formato.ts         # dinero, fechas, horas, duración, saludo
    │   ├── reglas-taller.ts   # SLA, vigencia, garantía, bodega y revisión (las cambia J9)
    │   ├── fotos-orden/       # fotos del equipo al recibirlo: miniaturas, agregar, quitar y visor
    │   ├── selector-pregunta/ # pregunta secreta en tarjetas (radios nativos, sirve con formControlName)
    │   ├── campo-dinero.directive.ts  # campos de dinero: 1000 al escribir, $1,000.00 fuera del campo
    │   ├── qr/                # generador de códigos QR propio y <app-qr> en SVG
    │   └── excel.ts           # leer y escribir .xlsx (ZIP + XML) sin librerías
    ├── jefe/                  # 04 · Jefe de técnicos
    │   ├── jefe.datos.ts      # preguntas de los técnicos (de prueba)
    │   ├── etapas.ts          # columnas del tablero, SLA de diagnóstico (24 h), atrasadas y tiempos
    │   ├── inicio-jefe/       # J1.1
    │   ├── tablero/           # J2.1 · J2.4 · J2.5
    │   │   ├── asignar-tecnico/   # J2.2 modal (también reasigna)
    │   │   └── orden-jefe/        # J2.3 detalle de la orden
    │   ├── por-cotizar/       # J3.1 lista con pestañas
    │   │   ├── existencia.ts      # "3 en stock · se aparta" / "Sin stock · llega 9 nov"
    │   │   ├── cotizar-orden/     # J3.2 diagnóstico y conceptos
    │   │   ├── resumen-cotizacion/  # J3.2 total, utilidad, entrega, vigencia y envío
    │   │   ├── agregar-refaccion/ # J3.2 buscar en el inventario
    │   │   ├── regresar-tecnico/  # J3.2 · J3.3 la orden vuelve a Diagnóstico
    │   │   ├── sin-reparacion/    # J3.3
    │   │   └── recotizacion/      # J3.4
    │   ├── lista-pagina.css   # indicadores, pestañas y tabla de J3.1, J4.1, J5, J6, J7 y J8
    │   ├── garantias/         # J4.1 lista por etapa
    │   │   ├── garantia.ts        # etapa, vencimiento, días usados y recomendación
    │   │   ├── dictamen-garantia/ # J4.2 reparación original, cliente y reporte del técnico
    │   │   └── tu-dictamen/       # J4.2 aplica · con costo · sin reparar
    │   ├── refacciones/       # J5.1 solicitudes · J5.4 pedidos · devoluciones · historial
    │   │   ├── refacciones.service.ts  # solicitudes de los técnicos, devoluciones e historial (de prueba)
    │   │   ├── pedido.ts          # formas de pago, quién recibe y fechas de los pedidos
    │   │   ├── pedir-solicitud/   # J5.2
    │   │   ├── recibir-devolucion/  # J5.3
    │   │   ├── nuevo-pedido/      # J5.5
    │   │   └── ver-pedido/        # J5.4 "Ver"
    │   ├── inventario-taller/ # J6 (reusa paginación y entrada de mercancía de C7, y el nuevo pedido de J5.5)
    │   │   └── ver-producto/      # J6 "Ver": apartados y movimientos
    │   ├── tecnicos/          # J7 (Reasignar usa el modal de J2.2)
    │   │   ├── carga.ts           # órdenes, en curso o en pausa y estado del técnico (también J1)
    │   │   └── desempeno.ts       # terminadas, promedio y % de garantías del mes (de prueba)
    │   ├── terminados/        # J8.1 en bodega · más de 30 días · entregados
    │   │   ├── avisos.ts          # avisos para recoger que recibió el cliente
    │   │   └── politica-bodega/   # J8.2 cobrar almacenaje, último aviso o perdonar
    │   ├── configuracion/     # J9 tabulador de mano de obra y reglas del taller
    │   │   └── configuracion.service.ts  # niveles, precio por nivel y bitácora de cambios
    │   └── mensajes/          # J11.1 · J11.3 · J11.5 lista, vacío y "no disponible hoy"
    │       ├── mensajes.service.ts  # conversaciones, respuestas rápidas y disponible (de prueba)
    │       ├── estado-orden.ts    # estado de la orden en el chat y acción del panel
    │       ├── chat/              # J11.1 · J11.4 conversación
    │       ├── redactar/          # J11.2 respuestas rápidas, compartir estado, foto y mensaje
    │       └── resumen-orden/     # panel derecho con la orden
    ├── portal/                # 06 · Portal del cliente (rutas /portal, sin menú)
    │   ├── portal-sesion.ts   # sesión del cliente (la usan las guardas)
    │   ├── portal.service.ts  # entrar, temporal, crear contraseña y equipos del cliente
    │   ├── portal.css · compartido/   # columna de celular, marca, pie y modal de cláusulas/privacidad
    │   ├── acceso/ · olvide/ · crear/ · mis-equipos/   # P1.1 · P1.3 · P1.4 · P1.2
    │   ├── pregunta/          # pregunta de seguridad del cliente
    │   ├── seguimiento/       # P2.1–P2.11 (seguimiento.component + tarjetas.css)
    │   ├── garantia/          # P3.1 solicitar-garantia · P3.2–P3.5 garantia-portal
    │   ├── factura/           # P4.2 autofactura (/portal/factura)
    │   └── chat/              # P5 chat-portal · aviso-chat (P5.4)
    ├── administrador/         # 02 · Administrador
    │   ├── negocio.ts         # utilidad (costo de Inventario y margen de taller de prueba), lo que más deja, origen del dinero
    │   ├── reportes.ts · reportes.css   # meses, exportar Excel y estilos de AD2
    │   ├── inicio-admin/      # AD1.1
    │   ├── ventas-utilidad/   # AD2.1 · AD2.3
    │   ├── taller-reporte/    # AD2.2
    │   ├── cortes/            # AD3.1 · detalle-corte/ AD3.2
    │   ├── catalogo/          # AD4.1 · editar-precio/ AD4.2 · ajustar-precios/ AD4.3
    │   ├── proveedores/       # AD5.1 · registrar-pago/ AD5.2 · nuevo-proveedor/ AD5.3
    │   ├── proveedores.service.ts
    │   ├── facturacion/       # AD6.1 · detalle-factura/ · cancelar-factura/ AD6.2 · factura-global/ AD6.3 · archivos-cfdi.ts
    │   ├── facturacion.service.ts
    │   ├── usuarios/          # AD7.1 · usuario-form/ AD7.2 · permisos-rol/ AD7.3 · asignar-temporal/ AD7.4 · temporal.ts
    │   ├── permisos.service.ts
    │   ├── bitacora/          # AD8.1 · exportar-bitacora/ AD8.2
    │   ├── bitacora.service.ts
    │   ├── pdf-simple.ts      # PDF de texto sin librerías (facturas y bitácora)
    │   ├── configuracion/     # AD9 · una carpeta por pestaña (negocio-tab, cajas-tab, documentos-tab, taller-tab, facturacion-tab, mensajes-tab, correo-tab)
    │   └── configuracion.service.ts
    ├── tecnico/               # 05 · Técnico
    │   ├── mi-trabajo.ts      # sus equipos, cuáles puede trabajar, etiqueta de la cola y turno
    │   ├── banco.service.ts   # equipo en curso (paso y cronómetro) y tiempo del día (simulado)
    │   ├── inicio-tecnico/    # T1.1 (usa los estilos de inicio-jefe)
    │   ├── equipos-asignados/ # T2.1 · T2.2 (usa jefe/lista-pagina.css)
    │   ├── garantias/         # T4.1 lista · revision-garantia/ T4.2 reporte para el jefe
    │   ├── refacciones/       # T5.1 · T5.4 · nueva-solicitud/ T5.2 · devolver-pieza/ T5.3
    │   ├── historial/         # T6.1 · detalle-historial/ T6.2 · historial.ts (qué cuenta como terminado y estado de la garantía)
    │   ├── tablet.ts          # T7 · señal enTablet() (769–1180 px)
    │   └── banco/             # T3 · cabecera, cronómetro y etapas (taller-tablet/ = T7)
    │       ├── banco-comun.css · modal-banco.css   # estilos de los paneles y de los modales
    │       ├── diagnostico-panel/ espera-panel/ taller-panel/ devolver-panel/   # T3.1 · T3.2 · T3.3 y T3.10 · T3.9
    │       ├── marcar-listo/ dano-adicional/ pausar/ sin-reparacion/ necesito-info/ orden-en-curso/   # T3.4–T3.8 · T3.11
    │       └── ficha-equipo/ buscar-pieza/   # tarjeta del equipo con PIN y buscador del inventario (las fotos usan compartido/fotos-orden)
    ├── cajera/
    │   ├── caja.service.ts    # turno de caja abierto/cerrado (simulado)
    │   ├── inicio-cajera/     # C1.1 · C1.2 (+ .paneles.ts: paneles con datos reales)
    │   ├── abrir-turno/       # C1.3 modal: total del fondo inicial
    │   ├── salir-con-turno/   # C1.7 modal al cerrar sesión con caja abierta
    │   ├── ordenes/           # C4
    │   │   ├── ordenes.service.ts          # órdenes, estados, respuestas, garantía y bodega (simulado)
    │   │   ├── ordenes.component.*         # C4.1 lista · C4.6 vista de bodega · C4.9 sin resultados
    │   │   ├── detalle-orden/              # panel según el estado (C4.1 C4.3 C4.4 C4.6 C4.8)
    │   │   ├── seguimiento-orden/          # los 6 pasos
    │   │   ├── respuesta-cliente/          # C4.2 (y respuesta al adicional)
    │   │   ├── recibir-garantia/           # C4.5
    │   │   ├── enviar-bodega/              # C4.7
    │   │   ├── nueva-orden/                # C5.1 recepción de taller
    │   │   ├── nuevo-cliente/              # C5.2 (también “Editar cliente”)
    │   │   └── orden-registrada/           # C5.3
    │   ├── entrega/           # C6
    │   │   ├── entrega.component.*         # tarjetas, datos de la orden y verificación
    │   │   ├── quien-recoge/               # titular u otra persona (C6.4)
    │   │   └── cobro-entrega/              # cobro, revisión (C6.2) o costo de garantía (C6.3)
    │   ├── inventario/        # C7
    │   │   ├── inventario.datos.ts         # productos, pedidos, entradas y ajustes de prueba
    │   │   ├── inventario.service.ts       # stock, costo promedio, apartados, ajustes (simulado)
    │   │   ├── inventario.component.*      # encabezado, pestañas y modales
    │   │   ├── catalogo/  paginacion/      # tabla del catálogo
    │   │   ├── alta-producto/              # C7.1 (también edita)
    │   │   ├── importar-excel/  csv.ts     # C7.2
    │   │   ├── entrada/  pedidos-jefe/     # C7.3 · C7.5
    │   │   ├── pago-proveedor/             # C7.6
    │   │   ├── historial-entradas/         # C7.7
    │   │   ├── ajuste-inventario/  ajustes/  # C7.4 y registro de ajustes
    │   │   └── movimientos/                # historial de un producto
    │   ├── clientes/          # C8
    │   │   ├── clientes.service.ts         # registro único, historial, resumen y contraseña temporal (simulado)
    │   │   ├── clientes.component.*        # C8.1 lista (el alta y la edición usan ordenes/nuevo-cliente)
    │   │   ├── ficha-cliente/              # panel derecho de C8.1
    │   │   ├── historial-cliente/          # C8.3
    │   │   └── contrasena-temporal/        # C8.4
    │   ├── estadisticas/      # C9
    │   │   ├── estadisticas.datos.ts       # historial de prueba por día (2 años)
    │   │   ├── estadisticas.service.ts     # suma por periodo, comparación y estados del taller
    │   │   ├── estadisticas.component.*    # indicadores, estados, productos y métodos de pago
    │   │   └── grafica-ingresos/           # barras de ventas y reparaciones
    │   ├── corte/             # C10
    │   │   ├── corte.service.ts            # movimientos y arqueo del turno, cerrar y cortes (simulado)
    │   │   ├── corte.component.*           # encabezado, pestañas, caja cerrada y modales
    │   │   ├── turno-actual/  cerrar-turno/  # C10.1 y C10.4
    │   │   ├── historial-cortes/           # C10.2
    │   │   ├── movimiento-efectivo/        # C10.3
    │   │   └── turno-cerrado/              # C10.5
    │   ├── documentos/        # C11
    │   │   ├── documentos.service.ts       # documento en la vista, folios DEV- y NC-, datos del negocio
    │   │   ├── ticket/                     # 8 tickets de 80 mm (con la entrada de mercancía)
    │   │   ├── orden-carta/                # orden de servicio en hoja carta
    │   │   ├── historial-carta/            # historial del cliente en hoja carta
    │   │   └── vista-impresion/            # vista previa e Imprimir (marco oculto)
    │   ├── ventas/            # C3
    │   │   ├── historial-ventas.service.ts # ventas registradas, cancelar y devolver (simulado)
    │   │   ├── ventas.component.*          # C3.1 historial · C3.2 sin resultados
    │   │   ├── detalle-venta/              # panel del ticket seleccionado
    │   │   └── devolucion/                 # C3.3
    │   └── punto-de-venta/    # C2
    │       ├── venta.service.ts      # líneas, totales, IVA, folio, cobrar (simulado)
    │       ├── catalogo.datos.ts     # precios de Figma para las ventas de prueba (historial y en espera)
    │       ├── clientes.datos.ts     # clientes de prueba y motivos de descuento
    │       ├── barra-busqueda/       # buscador + resultados C2.3 + no encontrado C2.4 + reloj
    │       ├── tabla-ticket/         # líneas del ticket con −/+, descuento y quitar
    │       ├── cobro/                # C2.10 efectivo · C2.11 tarjeta · C2.12 transferencia
    │       ├── producto-temporal/    # C2.7
    │       ├── seleccionar-cliente/  # C2.5
    │       ├── aplicar-descuento/    # C2.6
    │       ├── pausar-venta/         # C2.8
    │       ├── ventas-en-espera/     # C2.9
    │       ├── pago-mixto/           # C2.13 (dentro del cobro)
    │       ├── tarjeta-rechazada/    # C2.14 (dentro del cobro)
    │       ├── error-impresora/      # C2.15
    │       ├── aviso-sin-conexion/   # C2.16
    │       ├── atajos-teclado/       # C2.17
    │       ├── datos-factura/        # C2.18 (encima del cobro)
    │       └── dispositivos.service.ts # conexión, ventas por sincronizar, impresora y último ticket
    ├── acceso/
    │   ├── auth.service.ts    # sesión, intentos, contraseña temporal (simulado)
    │   ├── acceso-layout/     # marco común A.1–A.5
    │   ├── iniciar-sesion/    # A.1 · A.2
    │   ├── verificar-pregunta/ # “Confirma que eres tú”: la pregunta de seguridad
    │   ├── elegir-pregunta/   # elegir la pregunta (primer acceso, Mi perfil y portal)
    │   ├── olvide-contrasena/ # A.3 · A.4
    │   └── crear-contrasena/  # A.5 + indicador de seguridad
    └── sistema/
        ├── navegacion.ts            # menú de cada rol (fuente única de menú y rutas)
        ├── notificaciones.service.ts# avisos de la campana (simulado)
        ├── sistema-layout/          # menú + contenido; barra superior en celular (la del jefe con campana, J10)
        ├── navegacion-movil/        # J10 barra inferior del jefe en celular
        ├── menu-lateral/            # 184 px · riel 72 px · cajón
        ├── menu-usuario/            # desplegable del avatar
        ├── panel-notificaciones/    # panel de la campana
        ├── pagina-pendiente/        # lugar temporal de cada pantalla por construir
        ├── perfil/                  # C1.6 Mi perfil, cambiar contraseña y pregunta de seguridad (todos los roles)
        ├── notificaciones/          # “Ver todas las notificaciones” (todos los roles)
        └── bloqueo-sesion/          # pantalla bloqueada tras 30 min sin uso
```

## 6. Convenciones

- **Componentes standalone**, `signal()` / `computed()` para estado, `input()` / `output()` de señales, **Reactive Forms** (`NonNullableFormBuilder`), control de flujo nuevo (`@if`, `@for`).
- **Nombres en español** (componentes, clases CSS, variables), igual que en Figma.
- **Colores:** siempre `var(--color-*)` de `styles.css`. Los nombres salen de las variables de Figma (`color/primario` → `--color-primario`).
- **Estilos compartidos en `styles.css`**, uno por componente de Figma:
  - Formularios: `.tarjeta`, `.campo`, `.campo__control--40` (modales), `.campo__control--fijo` (solo lectura), `.campo__select`, `.casilla`
  - Botones: `.boton--primario`, `.boton--contorno`, `.boton--secundario`, `.boton--peligro` (con su estado deshabilitado gris de Figma), `.boton--40`/`--44`, `.enlace`
  - Avisos y popovers: `.aviso--error`, `.aviso--advertencia`, `.aviso--exito`, `.popover`, `.modal-fondo`, `.modal`
  - Componentes de datos: `.panel`, `.fila`, `.indicador`, `.estado--<tono>`, `.tecla`
  - Selección: `.selector` / `.selector__opcion--elegida` (tarjetas de opción, como el método de pago) y `.alternar` (botones segmentados, como % / $)
  - Otros: `.icono`, `.avatar`, `.encabezado-pagina`, `.oculto` (texto solo para lectores de pantalla)
- **Si el CSS de un componente pasa de 4 kB** (límite que rompe `ng build`), se divide en componentes hijos, no se sube el límite. Ejemplo: el punto de venta se separó en `BarraBusqueda` y `TablaTicket`.
- **Rejillas con campos:** usar `repeat(n, minmax(0, 1fr))`, no `1fr`. Con `1fr` los inputs no se encogen y el modal se desborda.

  El presupuesto de CSS por componente es 2 kB de aviso y 4 kB de error, así que lo reutilizable va global y lo específico va en el componente.
- **Pantallas construidas:** se registran en `PANTALLAS` de `app.routes.ts` con carga bajo demanda: `'cajera/ventas': () => import('./cajera/ventas/ventas.component').then((m) => m.VentasComponent)`. Así cada pantalla baja en su propio archivo y el paquete inicial no crece. Las que no están ahí usan `PaginaPendienteComponent`.
- **Datos de prueba de una pantalla:** en un archivo `<pantalla>.datos.ts` junto al componente, con los textos de Figma y la forma que tendrá la respuesta de la API.
- **Formatos:** siempre con `compartido/formato.ts` (`formatearDinero`, `formatearFechaLarga`, `formatearHora`, `formatearDuracion`, `saludoDelDia`).
- **Íconos:** se descargan de Figma, no se redibujan.
  - Con color fijo: `<img>` con su `width`/`height` original.
  - Si cambian de color según el estado (menú): `<span class="icono" [style.--icono]="'url(assets/menu/x.svg)'">`, que usa el SVG como máscara y lo pinta con `color`.
- **Menú y rutas:** para agregar una pantalla, primero se añade el destino en `sistema/navegacion.ts`. Su ruta se crea sola con `PaginaPendienteComponent`. Al construirla, se cambia `component` en `rutasDeRol` (o se agrega una excepción para esa ruta).
- **Reglas de Figma aplicadas** (página “Componentes y tokens › Reglas de comportamiento”):
  - Campo en foco: borde 1.5 px `--color-primario`. Campo con error: borde 1.5 px `--color-peligro`.
  - Validación al salir del campo y al guardar; el mensaje va en rojo debajo del campo.
  - Campos obligatorios con `*`.
  - Base 1440 × 900 con menú de 184 px. En 1366 × 768 o menos, el menú se compacta a íconos (72 px) y se abre al pasar el mouse.
  - Un solo login: cada rol entra a su inicio.
- **Responsivo:** mínimo 360 px de ancho (lo exige el checklist de PR).
  - Acceso: debajo de 960 px se oculta el panel de marca.
  - Sistema: debajo de 768 px el menú pasa a un cajón que se abre desde una barra superior.

## 7. Flujo de trabajo del equipo

Reglas tomadas del [README principal](../README.md) (sección 12) y de [`.github/`](../.github/):

- Flujo de ramas: `feature/frontend-ui` → **PR a `develop`** → `develop` pasa a `main` al cierre de cada sprint. **Nunca abrir el PR directo a `main`.**
- **Diana** (`@dianaaochoa`, CODEOWNERS) revisa y aprueba todos los PR. Política de unión: *merge commit*.
- Checklist del PR ([plantilla](../.github/pull_request_template.md)):
  - rama actualizada con `develop`
  - commits `tipo(modulo): descripción`
  - `ng build` sin errores
  - sin `node_modules/`
  - vista adaptable a **360 px** y escritorio
- Antes de abrir un PR: traer `origin/develop` a esta rama (merge, no rebase) y volver a compilar.
- Sprint 3: 26 oct – 8 nov · Sprint 4: 9 – 22 nov 2026 (cierre del proyecto).

## 8. Decisiones y desviaciones del diseño

| Tema | Decisión | Motivo |
|---|---|---|
| Pastillas y círculos del panel de marca | Fondo blanco 8 % / borde 18 %; círculos con la opacidad de los SVG de A.5 | El exporte de Figma de A.1–A.3 pierde la transparencia (salían blancos). Se siguió el PNG de `docs/diseno` y A.5. |
| “Recordar este equipo” | Guarda la sesión en `localStorage` (si no, en `sessionStorage`) | El diseño no lo especifica. |
| Niveles del indicador de contraseña | 0–2 requisitos: Débil (rojo) · 3: Media (ámbar) · 4: Segura (verde) | Figma solo trae la variante “Segura”. |
| Requisito no cumplido | Círculo gris vacío | Figma solo muestra requisitos cumplidos. |
| Estilos | CSS propio con tokens de Figma, sin Tailwind ni Angular Material | `frontend/README.md` menciona “Tailwind CSS / Angular Material”, pero ninguno está instalado. Con CSS propio se copia el diseño de Figma tal cual. Pendiente acordarlo con el equipo. |
| Destino activo en el riel | Fondo `marino-activo` + ícono cian, igual que en el menú de 184 px | El componente “Navegación lateral · Ancho=72” usa fondo `primario`, pero las pantallas a 1366 px usan el mismo estilo que el menú ancho. Se siguieron las pantallas. |
| Fijar el riel abierto | Al pasar el mouse, el riel muestra “Fijar abierto”; en 184 px dice “Contraer”. La preferencia se guarda en `localStorage`. | Figma muestra “Contraer” pero no cómo volver a expandir. |
| Menú en celular | Cajón de 260 px con barra superior (☰ SHURI). El jefe (J10) tiene su propia barra superior (logo, “Jefe de técnicos”, campana) y barra inferior con Inicio, Mensajes, Tablero, Cotizar, Garantías y Refacc.; tocar el logo abre el cajón con el resto (Inventario, Técnicos, Configuración, perfil y salir) | Figma J10 no muestra cómo llegar a esos destinos en celular. La tablet del técnico (T7) queda para T. |
| Avisos de la campana | Datos de prueba por rol; los del técnico son los de T1.2 | No hay API todavía. |
| Menú de usuario de la cajera | “Turno abierto desde HH:MM” como línea informativa (no clicable) | Así aparece en C1.5; Figma no indica a dónde lleva. |
| Pantallas no construidas | `PaginaPendiente` con título, saludo en Inicio y clave de Figma | Permite navegar todo el menú desde ya. |
| Estado inicial de la caja (demo) | La cajera entra con la caja cerrada (C1.2) | Así se puede probar todo el flujo C1.2 → C1.3 → C1.1. |
| Fondo contado distinto al asignado | Se permite abrir; el total se pinta en ámbar con “Faltan/Sobran $X” | Figma solo muestra el caso que coincide. |
| Centavos en el conteo | Se capturan como importe (0.00–0.99), no como cantidad | Figma muestra “—” en la cantidad de centavos. |
| Atajos F1–F5 | F1/F4 con la caja cerrada abren el modal de abrir turno. F5 no recarga la página mientras se está en el inicio. | Las teclas vienen de Figma; el comportamiento con la caja cerrada no está definido. |
| Cifras del inicio | Las de Figma (ventas, entregas, paneles). “Efectivo en caja” = $6,180 de ventas + el fondo contado. | No hay API todavía. |
| C1.7 · “Salir sin cerrar el turno” | Al elegir esa opción, el botón principal cambia a “Salir sin cerrar el turno” | Figma solo muestra el botón de la opción recomendada. |
| Notificaciones | Ícono de color por tipo (éxito, advertencia, info, neutro), como en C1.4 | El componente “Notificación” usa una campana fija; las pantallas reales no. |
| C2 por fases | Fase 1: C2.1–C2.4, C2.7 y C2.10–C2.12. Fase 2: C2.5, C2.6, C2.8 y C2.9. Fase 3: C2.13–C2.18. | Son 18 pantallas; así cada fase queda completa y probada. |
| Tabla del ticket | Las columnas ocupan todo el ancho | En Figma terminan en ~816 px y dejan vacío el lado derecho. |
| Barra de atajos | Alto natural (~35 px), sin “? Ver todos los atajos” (C2.17, fase 3) | En Figma mide 118 px por un marco vacío de 100 px. |
| Cancelar venta | Modal de confirmación “¿Cancelar la venta V-…?” | Figma no define confirmación y cancelar borra todo el ticket. |
| Venta cobrada | Aviso verde arriba del ticket: “Venta V-… cobrada · $… · entrega $… de cambio” | Figma no muestra qué pasa después de cobrar. |
| Impresión del ticket | `DispositivosService.imprimir()` simula la impresora: siempre imprime salvo con la falla de prueba en `localStorage` | No hay impresora conectada; el ticket impreso es C11. |
| Cobro mixto (C2.13) | Cada parte tiene su monto; tarjeta pide autorización y transferencia clave de rastreo. Al entrar a un monto vacío se propone lo que falta. Solo el efectivo puede dar cambio. La tarjeta se llama “Tarjeta” (Figma: “Tarjeta de débito”). | Figma muestra el caso ya cuadrado, sin cómo se captura la autorización ni qué pasa si sobra. |
| “Agregar otro método de pago” | Muestra botones para Efectivo, Tarjeta y Transferencia (sin conexión, sin Transferencia) | Figma no muestra el menú. |
| Tarjeta rechazada (C2.14) | Terminal simulada: rechaza la tarjeta terminada en `0000` con “fondos insuficientes (código 51)”. Reintentar vuelve a los datos capturados, Otra tarjeta los limpia y Cambiar método pasa a efectivo. | Todavía no hay terminal real. |
| Error de impresora (C2.15) | “Reintentar” cuenta los intentos (“Sigue sin responder (2 intentos)”). “Enviar ticket por correo” se deshabilita si el cliente no tiene correo. | Figma solo muestra el primer intento. |
| Sin conexión (C2.16) | Se usa la conexión real del navegador. Sin conexión se deshabilitan Transferencia, Facturar y el botón de cliente. “Reintentar” vuelve a revisar la conexión. | Es lo que dice el aviso de Figma. |
| Atajos (C2.17) | Se abren con `?` y con “? Ver todos los atajos” en la barra. En el punto de venta: F1 enfoca el buscador, F3 va a Nueva orden, F5 a Ventas; F4 es Cliente (no Entrega de equipo). | Figma lista F4 dos veces: el modal aclara que la de Entrega es “fuera del POS”. |
| Factura (C2.18) | Casilla “Facturar” en el cobro que abre el modal encima. Valida RFC (12–13 caracteres), CP de 5 dígitos y razón social. Los datos se guardan en el cliente para la próxima vez; con Público general no se guardan. | Figma no muestra desde dónde se abre. |
| Régimen y uso del CFDI | Lista corta de los catálogos del SAT más usados en mostrador | El catálogo completo vendrá de la API (AD6). |
| Tope de descuento | 10 % por línea y por venta (`DESCUENTO_MAXIMO`). El campo de la tabla no deja pasar de 10; el modal muestra “El máximo permitido es 10 %.” y deshabilita Aplicar. | Es la regla que muestra C2.6. Falta definir si un supervisor puede autorizar más. |
| Descuento en $ | Se escribe sobre el total con IVA y se guarda sin IVA, igual que el producto temporal | La cajera ve y cobra totales con IVA; el ticket muestra precios antes de IVA. |
| Motivo del descuento | Lista: Cliente frecuente, Producto con detalle, Promoción vigente, Ajuste de precio, Otro. Solo se pide para toda la venta. | Figma muestra el campo pero no las opciones. |
| Lista de clientes (C2.5) | “Público general” siempre va primero. Busca en `ClientesService` (antes en la lista fija de `clientes.datos.ts`). “Crear cliente nuevo” abre `NuevoClienteComponent` (C8.2) en el mismo modal con lo buscado; al guardar entra a Clientes y queda como cliente de la venta | Figma no define qué abre ese botón. Antes llevaba a Clientes y se perdía lo buscado, y quien se daba de alta allá no salía en caja. |
| Totales de las ventas en espera | Se calculan con sus productos ($522.00 y $464.00) | Los $479 y $400 de Figma no salen de los artículos que lista. |
| Retomar con el ticket lleno | La venta actual se pausa sola y el subtítulo del modal lo avisa | Figma no define qué pasa con la venta en curso. |
| Esc dentro de un modal | Solo cierra el modal | Antes el mismo Esc llegaba al punto de venta y abría “¿Cancelar la venta?”. |
| Producto temporal | Se captura el precio con IVA (C2.7); en el ticket se guarda sin IVA para que el total coincida | El ticket muestra “Precios antes de IVA”. |
| Montos rápidos de efectivo | Siguiente centena, siguiente $500, siguiente $1,000 y +$500/+$1,000 (para $899: $900, $1,000, $1,500, $2,000) | Es la regla que reproduce los montos de Figma. |
| Ticket en celular | Se ocultan SKU, precio unitario y descuento | Con todas las columnas el navegador del celular alejaba la página. |
| Fondo de los modales | `marino-profundo` #0f172a al 50 % | Color de Figma “Fondo atenuado” (antes era un supuesto). |
| Datos del historial (C3.1) | Folios, clientes, métodos y estados de Figma; totales calculados con los productos del catálogo (V-00862 sí da $899.00) y fechas relativas a hoy | Los totales de Figma no salen de productos del catálogo y sus fechas son de octubre. |
| Indicadores de Ventas | Se calculan con las ventas del periodo elegido (no con los filtros): cobradas y ticket promedio, total con IVA, número de devoluciones y lo reembolsado, canceladas | Figma muestra cifras de un mes completo (312 ventas). |
| Periodo | Turno actual (desde la apertura), Hoy, Semana (desde el lunes), Mes y Rango con fechas Desde/Hasta. “Ver todo el año” (C3.2) pone el año en curso. | Figma no muestra el selector de rango. |
| Importe a reembolsar (C3.3) | Con IVA y con la parte proporcional de los descuentos: el cargador de V-00862 reembolsa $261.00 | Figma muestra $225.00 (el precio antes de IVA), que es menos de lo que pagó el cliente. |
| Devolución | Solo hasta 7 días después de la compra; marcar un artículo elige todas sus piezas disponibles; “A la misma tarjeta” solo si se pagó con tarjeta; el estado del producto dice qué pasa con el inventario. Si se devuelve todo, la venta queda “Devuelta”. | Figma solo muestra el caso de 1 de 1. |
| Botón del modal de devolución | “Reembolsar e imprimir comprobante” | La capa de Figma se llama “Solicitar autorización y reembolsar”, pero el texto visible es el otro; la autorización de un superior queda pendiente con RF-14. |
| Cancelar venta | Solo ventas pagadas y sin devoluciones, con confirmación; regresa el total y los artículos | Figma dice “Antes de entregar mercancía” sin más detalle. |
| Pantallas bajo demanda | `loadComponent` en `PANTALLAS`: el paquete inicial bajó de 549 kB a 371 kB | Con Ventas el paquete pasaba el aviso de 500 kB. |
| Datos de órdenes (C4) | Folios, clientes, equipos y técnicos de Figma con fechas relativas a hoy; los conteos de chips e indicadores se calculan (13 órdenes, no 52) | Figma muestra cifras de un taller lleno. |
| Vista de bodega (C4.6) | Es el chip “Bodega” de la misma pantalla: cambia subtítulo, indicadores, la columna “Listo desde” y agrega “Enviar vencidos a bodega”. Se usa un solo juego de chips. | En Figma C4.6 tiene chips distintos a C4.1. |
| Vencidas | Las órdenes listas con 30 días o más sin recoger salen como “Vencido · por enviar”; en C4.7 van marcadas las de más de 30 días (como en Figma). Desde el panel, “Enviar a bodega” abre el modal solo con esa orden. | Figma no muestra el panel de una vencida. |
| Respuesta en mostrador (C4.2) | Aprobó: la orden pasa a “En taller”. Rechazó: pasa a “Sin reparación” y queda lista para recoger. En el adicional (C4.8) el mismo modal suma o no el monto al total. | Figma solo muestra “Aprobó”. |
| Garantía (C4.5) | Falla y condición física son obligatorias; el estado pasa a “En garantía” con el técnico elegido. El botón se deshabilita si la garantía ya venció. | Reglas del texto de Figma. |
| Panel según estado | Por cotizar, en taller y esperando refacción muestran un aviso y sin botón principal; las listas y vencidas, “Entregar equipo” | Figma solo dibuja 5 de los estados. |
| Columna “Días” | Desde la recepción; en la vista de bodega, desde el aviso de “Listo” | Así coinciden los números de C4.1 y C4.6. |
| Nueva orden (C5) | Es un modal sobre Órdenes. La ruta `/cajera/nueva-orden` carga la misma pantalla y lo abre; al cerrarlo regresa a `/cajera/ordenes-de-servicio`. | Figma la dibuja encima de la lista y el menú tiene su propio destino “Nueva orden”. |
| Búsqueda del cliente (C5.1) | Con Enter: teléfono (4 dígitos o más), nombre o correo. Si hay varios, se elige de una lista; si no hay ninguno se abre “Nuevo cliente” con el dato ya puesto. | Figma solo muestra “encontrado” y “sin resultados”. |
| Nuevo cliente (C5.2) | Nombre (nombre y apellido), teléfono de 10 dígitos y correo son obligatorios (el correo es el usuario del portal). País México con lista de estados; Coahuila y Torreón de inicio. El mismo modal sirve para “Editar cliente”. | Así lo marca Figma; la lista de estados no viene en Figma. |
| Contraseña temporal | 3 + 3 caracteres sin 0/O ni 1/I (p. ej. K7M-4Q2), con “Regenerar” | Para que no se confundan al dictarla. |
| Técnico de la orden nueva | “Por asignar (jefe de taller)”; diagnóstico estimado al día hábil siguiente a las 18:00 | Así lo dice C5.3. |
| Entrega (C6) | Una sola pantalla con 4 variantes según el estado: lista (cobra el saldo e inicia la garantía de 30 días), sin reparar (sin saldo, sin garantía), garantía lista (sin costo; la garantía original no se reinicia) y otra persona. Las vencidas y en bodega se entregan como una lista. | Figma dibuja las 4 variantes por separado. |
| Verificación de entrega | Empieza sin marcar y el botón se habilita hasta marcar todo; abajo se dice qué falta | En Figma vienen marcados los dos primeros puntos y el botón siempre activo. |
| Tarjetas de “por entregar” | Todas las entregables, con desplazamiento horizontal (3 visibles a 1440 px) | Figma muestra solo 3. |
| Garantía lista (C6.3) | Nuevo estado “Garantía lista” en Órdenes; dato de prueba #0991 (Paola Cruz) | #0998 sigue mostrando C4.4/C4.5. |
| Factura en la entrega | La casilla abre el mismo modal de datos fiscales del punto de venta (C2.18) | Figma solo muestra la casilla. |
| Inventario (C7) | Una sola pantalla con 3 pestañas; el encabezado cambia con la pestaña (“Inventario y Catálogo”, “Inventario”, “Historial de entradas”, “Ajustes de inventario”). El historial se abre con “Historial de entradas” dentro de la pestaña Entradas. | En Figma el catálogo (C7.1) no tiene pestañas y la pestaña “Ajustes” no tiene diseño propio (solo el modal C7.4): se hizo un registro de ajustes con filtro por tipo. |
| Cifras del catálogo | Conteos reales de los datos de prueba (19 productos, stock bajo 4, sin existencias 4) y paginación real (25/50/100 por página) | Figma muestra 3,450 productos y 69 páginas. |
| Pastilla de stock | Sin disponibles = advertencia; en el mínimo o debajo = peligro; hasta el doble del mínimo = neutro; si no, éxito | Figma no explica la regla; se dedujo de sus 12 filas. |
| Totales de entradas | Se calculan (ENT-0055 da $9,275.00 + IVA = $10,759.00) | Figma suma $9,725.00 / $11,281.00 con las mismas líneas. |
| Resultado de importar | Dice qué cambia (“Actualiza costo y nombre”) | Figma dice “Actualiza precio” en ACC-001 aunque el precio no cambia. |
| Entrada de mercancía | Se agregaron “Forma de pago” también en compra directa (el historial C7.7 muestra Crédito y Transferencia), “Diferencia con la factura” (alimenta el aviso del historial) y la opción “Registrar compra directa” para soltar un pedido | En C7.3 no aparecen. |
| Diseño de C8 | Se tomó de `docs/diseno/03-cajera/08-clientes.png` (recortado por pantalla) porque el MCP de Figma seguía sin llamadas disponibles | Medidas comprobadas contra el PNG: buscador 420 px, filtro 200 px, tabla 792 px, ficha 400 px, filas de 52 px. |
| Clientes de C8 | Los de Figma C8 (Lucía Torres, Elena Díaz, Pedro Ruiz) no se agregaron: sus teléfonos ya son de Laura Medina y Pedro Núñez en las órdenes. La lista sale de los datos que ya existen y sus cifras se calculan | En Figma, María tiene 6 compras y $3,240 gastados; aquí 4 compras y $2,938 (lo que suman sus ventas y pagos de prueba). |
| Orden #1024 | Se agregó a Órdenes (María, Samsung S22 Ultra, en taller) para que su ficha muestre el equipo de Figma | Órdenes tiene ahora 16 órdenes de prueba. |
| Correo en el alta | Sigue obligatorio, como en Nueva orden (C5.2): es el usuario del portal | En C8.2 la etiqueta no lleva asterisco. Sin correo, la ficha dice que no puede entrar al portal. |
| Teléfono o correo repetido | El formulario de cliente (C5.2 y C8.2) no deja guardar un teléfono o correo de otro cliente | Figma no lo muestra. |
| Diseño de C9 | Se tomó de `docs/diseno/03-cajera/09-estadisticas.png` (una sola pantalla, Mes) porque el MCP de Figma seguía sin llamadas | Hoy, Semana y Año no tienen diseño: la gráfica cambia a “por hora” (bloques de 2 h), “por día” y “por mes”. |
| Cifras de C9 | Se calculan; el mes actual (noviembre) va en su día 7, así que es menor que el octubre de Figma. La comparación es contra el mismo tramo del periodo anterior (“+25 % vs octubre (1–7)”) | Figma: “+12 % vs septiembre”. |
| Reparaciones por estado | Renglones según los estados reales de Órdenes: Por cotizar, Por aprobar, En taller, Listo para entregar, Vencidos y en bodega, En garantía | Figma tiene “Recibido” y “Diagnóstico”, que no existen como estados de la orden. |
| Colores de la gráfica | Los de Figma (#087F91 y #33B1BD). El validador de la guía de gráficas dice que el par se distingue con daltonismo (ΔE 15) pero el turquesa claro tiene contraste 2.5:1 y los 3 colores de “Métodos de pago” quedan muy cerca: por eso hay leyenda, total bajo cada grupo, globo al pasar o enfocar, 2–4 px entre barras y los montos en lista junto a la barra apilada | Figma no tiene globo ni separación entre los segmentos. |
| Diseño de C10 | Se tomó de `docs/diseno/03-cajera/10-corte-de-caja.png` (5 pantallas) porque el MCP de Figma seguía sin llamadas | — |
| Cifras del turno | Se calculan con lo que pasó desde que se abrió el turno; recién abierto solo aparece la apertura | Figma muestra un turno con 23 ventas, 4 entregas y 3 anticipos. |
| Turno cerrado (C10.5) | Aparece sobre Corte de caja al cerrar, con “Abrir nuevo turno” (C1.3), “Cerrar sesión” y “Ver el corte en el historial” | En Figma aparece sobre Punto de venta. |
| Caja cerrada | “Turno actual” muestra un aviso con “Abrir turno” y “Ver historial”; los botones de retiro e ingreso se ocultan | Figma no lo muestra. |
| Orden: anticipo y entrega | La orden guarda cómo se pagó el anticipo y cuánto y cómo se cobró al entregar (para el corte) | Antes solo guardaba el total. |
| Diseño de C11 | Se tomó de `docs/diseno/03-cajera/11-documentos-impresos.png` (8 documentos) porque el MCP de Figma seguía sin llamadas | — |
| Cuándo se ve un documento | Al imprimir se abre una vista previa con “Imprimir”; el navegador no puede mandar a una impresora térmica sin preguntar (salvo Chrome con `--kiosk-printing`) | Figma solo dibuja los documentos. |
| QR | Recuadro con la palabra QR, como en Figma | Falta generar el QR de verdad (enlace al portal o a la factura). |
| Devolución | El importe devuelto incluye IVA, igual que el total (C3.3) | Figma pone $225.00 en el renglón (sin IVA) y $225.00 de total. |
| Corte impreso | Los cortes cerrados en la app traen el desglose (entregas, anticipos, devoluciones, retiros, pagos e ingresos); los de prueba solo los totales | Figma muestra el desglose completo. |
| Orden #1024 | Se le pusieron los datos de recepción de Figma (tipo, color, condición, anticipo de $300 en efectivo, contraseña K7M-4Q2) | Antes tenía $500 de anticipo. |
| Mi perfil (C1.6) | Una sola pantalla para todos los roles; también resuelve A.6 (“Cambiar contraseña” del menú). Las filas de datos dependen del rol (el descuento máximo solo sale a la cajera) y la etiqueta suma el turno si la caja está abierta | Figma solo dibuja la de la cajera. |
| Requisitos de contraseña | En Mi perfil son obligatorios 8 caracteres, mayúscula y número (como dice su aviso); el símbolo es opcional. En A.5 (primer ingreso) siguen siendo obligatorios los cuatro. Las reglas viven en `acceso/contrasena.ts` | Los dos diseños piden cosas distintas. |
| Inicio del jefe (J1) | Hecho con Figma (J1.1) y el PNG (J1.2) cuando se volvieron a acabar las llamadas. Las cifras se calculan con las órdenes de prueba: 12 abiertas, 2 por cotizar (1 fuera de tiempo), 1 garantía, 3 listos | Figma: 14, 2, 2, 2 y 2. |
| Órdenes nuevas de prueba | #1041 (sin técnico), #1034 (por cotizar fuera de tiempo) y #0986 (garantía por dictaminar) para que J1 tenga sus casos | Aparecen también en Órdenes, Entrega y Clientes de la cajera. |
| “Sin reparación · Confirmar” | Con J3.3 ya existe el paso: el técnico reporta (`sinReparacion`) y el jefe confirma. Aparece en el Inicio (J1), en el tablero (columna Diagnóstico, “Confirmar”) y en Por cotizar | La orden de prueba es #1038 (Xiaomi Mi 11 Lite); #1037 sigue como la ya confirmada que usa la cajera en C6.2. |
| Tablero del jefe (J2) | Hecho con los PNG de `docs/diseno/04-jefe-de-tecnicos` (Figma sin llamadas). Las columnas salen del estado de la orden: “Por cotizar” de la app se parte en Recibido (sin técnico), Diagnóstico y Por cotizar (con diagnóstico) | El tiempo de cada tarjeta es el de su etapa; en las atrasadas, las horas desde que se recibió (“32 h”). |
| Campos nuevos de la orden | `prioridad`, `prometida`, `diagnostico`, `pausa` y `notas` (internas) en `Orden`; `especialidad` en `Tecnico` | Los usará también el técnico (T1–T7). Las notas internas no las ve el cliente. |
| Órdenes nuevas de prueba (J2) | #1040 Moto G84 y #1039 Redmi Note 12 en diagnóstico con Luis | Con ellas J1 marca 14 órdenes abiertas, como Figma. |
| “Técnica: Mariana Vega” | El detalle dice “A cargo de: …” | No se adivina el género por el nombre. |
| Tiempo trabajado | El resumen muestra prioridad en lugar de “Tiempo trabajado”; las fotos de recepción y del técnico ya son reales | No hay registro de tiempos hasta que la API exista. |
| Por cotizar (J3) | Hecho con los PNG de `docs/diseno/04-jefe-de-tecnicos/j3-cotizar.png` (Figma sin llamadas) | Figma usa #1029 para la re-cotización; aquí es #1024 porque #1029 ya está enviada (la usa la cajera en C4.8). |
| Conceptos del presupuesto | `Concepto` (refacción, mano de obra u otro) con costo interno y precio al público con IVA. El presupuesto guarda conceptos, descuento y vigencia; `refacciones` y `manoObra` se siguen guardando sin IVA para C4 y los documentos | El técnico sugiere los conceptos en su diagnóstico (`diagnostico.conceptos`, `danoAdicional.conceptos`). |
| Cobro de revisión | El precio del nivel “Revisión / diagnóstico” del tabulador (J9, $300 de inicio). La orden guarda `revision` y `saldo()` la cobra al entregar si el anticipo no alcanza | Las órdenes sin reparación anteriores siguen cobrando el anticipo como revisión. |
| Precios del flex de iPhone 14 | Inventario: costo $180 y precio $400, como Figma J3.2 | Antes $95 y $240. |
| Garantías (J4) | Hecho con el PNG `docs/diseno/04-jefe-de-tecnicos/j4-garantias.png` (Figma sin llamadas). Figma usa #1024 y #1002; aquí #0986 (la de J1) y #1002 | #1006 queda en revisión y #1010 en reparación para llenar las pestañas. |
| Reporte y dictamen de garantía | `garantia.reporte` (lo que manda el técnico) y `garantia.decision` (aplica, con costo o sin reparar); `garantia.dictamen` sigue siendo el texto corto que usan Entrega (C6.3) y el Inicio | Sin `recibio` se entiende que el cliente la pidió desde el portal. |
| Órdenes abiertas en el Inicio | Con las garantías de prueba nuevas el Inicio marca 18 órdenes abiertas | Figma: 14. |
| CSS compartido de listas | `jefe/lista-pagina.css` lo usan Por cotizar y Garantías | Antes era `por-cotizar.component.css`. |
| Refacciones (J5) | Hecho con el PNG `docs/diseno/04-jefe-de-tecnicos/j5-refacciones.png` (Figma sin llamadas). Figma pide el flex del iPhone 14 en R-213, pero ese ya está pedido en PED-0124; aquí R-213 es el conector de carga del Moto G84 (#1040) y R-215 el flex de cámara de #1024 | Productos nuevos de prueba: conector Moto G84, flex de cámara S22 Ultra y batería Huawei P30 (la devolución de #1037). |
| Pedidos del jefe | Siguen en `InventarioService.pedidos` (los mismos que recibe caja en C7.5) con `recibe`, `nota` y `creado`; los recibidos se leen de las entradas con pedido. `Entrada.faltan` marca el recibido parcial | Las solicitudes de J1 (`SOLICITUDES_REFACCION`) se movieron a `RefaccionesService`. |
| Indicadores del Inicio | “Refacciones” cuenta las 3 solicitudes pendientes | Figma: 2. |
| Inventario del taller (J6) | Hecho con el PNG `docs/diseno/04-jefe-de-tecnicos/j6-inventario.png` (Figma sin llamadas). Las cifras salen del inventario de prueba: 13 refacciones y consumibles de 22 productos | Figma: 286 de 3,450. La paginación es la de C7 (25, 50 o 100 por página). |
| Técnicos (J7) | Hecho con el PNG `docs/diseno/04-jefe-de-tecnicos/j7-tecnicos.png` (Figma sin llamadas). Carga y tabla salen de las órdenes; el desempeño del mes es de prueba (`desempeno.ts`) porque aún no hay registro de tiempos | Con las órdenes de prueba de J3–J5, Carlos y Luis salen “Ocupado” con 7 órdenes y Mariana “Disponible”; Figma: 5, 4 y 3. |
| Equipos terminados (J8) | Hecho con el PNG `docs/diseno/04-jefe-de-tecnicos/j8-equipos-terminados.png` (Figma sin llamadas). “En bodega” es lo que espera a su dueño en el taller; incluye los estados “Vencido” y “En bodega” de caja (C4.7) | Con las órdenes de prueba: 10 en bodega, 5 de más de 30 días y ninguna entregada esta semana (Figma: 4, 1 y 7). |
| Almacenaje | `Orden.almacenaje` (días, monto, quién y si se perdonó). `saldo()` lo suma en los estados por entregar y el panel de cobro de Entrega lo muestra | Días sin cobro, precio por día y qué pasa a los 90 días salen de Configuración (J9). |
| Configuración del taller (J9) | Hecho con el PNG `docs/diseno/04-jefe-de-tecnicos/j9-configuracion.png` (Figma sin llamadas; su columna “Editar” sale cortada). Las reglas viven en `REGLAS_TALLER` (objeto simple, no señal) para que `atrasada()` y la política las lean sin inyectar nada | La garantía y los días para recoger de caja (C4, C6) siguen con sus constantes; se unificarán al conectar la API (AD9.4 las cambia también). |
| Versión celular del jefe (J10) | Hecha con el PNG `docs/diseno/04-jefe-de-tecnicos/j10-version-celular.png`. Las pantallas J2–J9 ya se adaptaban a 360 px; J10 agrega el marco (barras) y el Inicio compacto (2 × 2 indicadores, total de órdenes en el subtítulo) | El dictamen y el pedido de Figma J10 son J4.2 y J5.2 apilados; Mensajes llega con J11. |
| Mensajes de clientes (J11) | Hecho con el PNG `docs/diseno/04-jefe-de-tecnicos/j11-mensajes-de-clientes.png` (Figma sin llamadas). Las conversaciones usan órdenes de la app: María (#1024) tiene un daño adicional en lugar de la garantía de Figma | Las respuestas rápidas se editan en Configuración (J9, nueva sección) y se guardan al escribir. |
| Interruptor | Clase global `.interruptor` (Figma J11 “Disponible hoy”) | Para reusar en otros “sí/no”. |
| Fondo al cerrar turno (C10.4) | Sigue al conteo: el fondo asignado ($1,000) pero nunca más de lo contado, hasta que la cajera lo escriba. Si falta algo para cerrar, se dice junto al botón | Antes se quedaba en $1,000 aunque se contara menos y el cierre se rechazaba con un error pequeño junto al campo. |
| Inicio de la cajera (C1.1 / C1.2) | Indicadores y paneles se calculan (`inicio-cajera.paneles.ts`): ventas y efectivo del turno (C10), ventas en espera, listos, por enviar a bodega, stock bajo, último corte y avisos de inventario | Ya no coinciden con las cifras de Figma; `inicio-cajera.datos.ts` quedó con los tipos y los accesos rápidos. |
| Inventario al vender | Cobrar una venta baja el stock; cancelarla lo regresa; una devolución “Buen estado · regresa a venta” lo suma. El buscador del punto de venta muestra los disponibles de Inventario | Los productos temporales no tocan el inventario. |
| Anticipo devuelto (C6.2) | Al entregar sin reparar con revisión perdonada, el anticipo sale de la caja como “Devolución de anticipo” (cobro negativo en la orden) | Antes solo se mostraba en el panel de cobro. |
| Plazos en caja | `DIAS_PARA_RECOGER` y `DIAS_GARANTIA` pasaron a `diasParaRecoger()` y `diasGarantia()`, que leen Configuración (J9); las cláusulas de la orden impresa (C11) también | Cambiar los días en J9 cambia caja, garantías y el papel. |
| Nombres de clase locales | Una clase de un componente no debe llamarse igual que una global de `styles.css` si no quiere sus estilos: el login usa `.portada`, la fuerza de contraseña `.fuerza`, el tablero `.tarjeta-orden` y Técnicos `.tarjeta-tecnico` | Con el mismo nombre se heredaban color, borde, sombra y ancho máximo de la clase global (el título del login salía azul marino). |
| Inicio del técnico (T1) | Hecho con el PNG `docs/diseno/05-tecnico/t1-inicio.png`. Todo sale de las órdenes de la app: Carlos tiene 5 equipos (Figma: 8) y su equipo en curso es #1029 | El paso (3 de 6), el cronómetro (desde hace 45 min) y la jornada (3 h 40 min, 25 min en pausa) son de prueba en `BancoService` hasta que existan el banco (T3) y la API. |
| Cola del técnico | Muestra todos sus equipos sin terminar, también los que esperan al jefe o al cliente, con su etiqueta (Diagnóstico, Por cotizar, Por aprobar, En taller, En pausa, Garantía) | En Figma solo aparecen equipos que puede trabajar; con los datos de prueba la cola quedaría vacía. |
| Técnico de la sesión | Se busca por nombre en `TECNICOS` (`tecnicoDe`) | Con la API vendrá en la sesión. El resumen del menú (“5 equipos asignados”) usa el mismo conteo. |
| Equipos asignados (T2) | Hecho con el PNG `docs/diseno/05-tecnico/t2-equipos-asignados.png`. Estados para el técnico: Diagnóstico, Por cotizar, Por aprobar, Cargo adicional, En taller, En pausa · refacción y Garantía (revisar, con el jefe, en taller); la acción es “Abrir banco” si puede trabajarlo, “Revisar” en garantías por revisar y “Ver orden” si espera a alguien | En celular se ocultan cliente, falla, prioridad, fecha y acción: la fila entera abre el equipo. |
| Estado vacío de T2.2 | Usa los mismos 4 indicadores de T2.1 en cero | Figma T2.2 muestra otros títulos (Recibidos, En diagnóstico); se dejó uno solo para que la pantalla no cambie al quedarse sin equipos. |
| Banco de trabajo (T3) | Hecho con el PNG `docs/diseno/05-tecnico/t3-banco-de-trabajo.png` (11 vistas). Una vista por etapa de la orden y un componente por modal para no pasar el límite de CSS | Las vistas salen del estado real: Carlos arranca con #1029 en taller; diagnóstico, garantía y rechazo se ven al asignar, dictaminar o rechazar desde jefe y caja. |
| Cronómetro | `BancoService` guarda el tiempo de cada orden y la que trae cada técnico; solo una corre a la vez (T3.11). Pausar, enviar diagnóstico, marcar listo o devolver lo detienen y suman lo corrido a “Mi día” (T1) | Arranca como Figma: #1029 desde hace 45 min con 3 pasos hechos y las órdenes con diagnóstico con 00:42:10. |
| Pasos del trabajo | Se arman con lo autorizado (`pasosDe`): desarmar, una línea por refacción del presupuesto (o el trabajo), limpiar, probar y armar; en garantía, corregir la falla, probar y armar | Figma usa pasos escritos para #1029; los nuestros cambian con cada orden. |
| Acciones nuevas | `OrdenesService`: `enviarDiagnostico`, `reportarSinReparacion`, `reportarDanoAdicional`, `pausar`, `reanudar`, `marcarLista`, `devolverACaja`. `RefaccionesService.solicitar`, `InventarioService.liberar`. Las preguntas al jefe (`PREGUNTAS_TECNICOS`) pasaron a señal | Usan los campos que ya leían el jefe (J1, J3.3, J3.4, J5) y caja (C6). |
| Presupuesto rechazado (T3.9) | La orden sigue entregable en caja como antes; el técnico la ve hasta que la arma y la devuelve (`devueltoACaja`) | Así caja no espera al técnico si el cliente llega antes. |
| PIN del equipo | Caja ya lo guarda al recibir (`ficha.pin`, C5) y el técnico lo ve en su banco; no se imprime | Las órdenes de prueba no tienen PIN y muestran “—”. |
| Fotos del técnico | `Orden.evidencias` con etapa (diagnóstico, reparación, daño adicional, salida, sin reparación, devolución, revisión de garantía). En los paneles del banco se guardan al tomarlas; en los modales (daño adicional, listo, sin reparación, devolver, garantía) se guardan al confirmar y siguen siendo obligatorias donde Figma lo marca. El jefe las ve todas (J2.3); el cliente ve las de diagnóstico en el presupuesto, las del daño adicional y cómo quedó el equipo al estar listo | Usan el mismo `FotosOrdenComponent` que las de recepción (reducidas a 1280 px). Se quitó el componente de fotos vacías. En memoria como data URL hasta la API. |
| Garantías del técnico (T4) | Hecho con el PNG `docs/diseno/05-tecnico/t4-garantias.png`. Pestañas Todas, Por revisar, Esperando dictamen y En reparación; la columna “Días restantes” usa la misma cuenta que J4 (días usados de la garantía) | En celular quedan folio, cliente y estado; la fila abre la revisión. |
| Reporte de garantía | `OrdenesService.enviarReporteGarantia` guarda `garantia.reporte` con los campos que ya leía el jefe (J4.2); el motivo se arma con la relación y el mal uso (“pieza defectuosa”, “humedad posterior”) y, si no aplica, un costo sugerido opcional | El técnico solo recomienda; el dictamen sigue siendo del jefe. |
| Técnico de la reparación original | Muestra el técnico actual de la orden | Al recibir la garantía, caja reasigna la orden; con la API habrá que guardar quién hizo la reparación original. |
| Refacciones del técnico (T5) | Hecho con el PNG `docs/diseno/05-tecnico/t5-refacciones.png`. Estado para el técnico: pendiente con stock, “Por pedir a proveedor” si no alcanza el stock, pedida, entregada (con hora si fue hoy), por devolver si la orden no se reparó, devuelta o rechazada | Cancelar quita la solicitud de la lista del jefe; Ver abre la orden en el banco. |
| Solicitudes entregadas de prueba | `RefaccionesService` suma R-212, R-210 y R-207 de Carlos y guarda `entregada` (hora) y `nota` | J5 solo lista pendientes y devoluciones, así que no cambia; el banco (T3.3) ya muestra la pieza “Entregada” con su hora. |
| Devolver pieza | `devolverPieza` crea la devolución que el jefe recibe en J5.3 con el estado que dijo el técnico (nueva, abierta o dañada) | El técnico usa los textos de Figma T5.3 (“Abierta, sin instalar”); el jefe confirma con los suyos. |
| Mi historial (T6) | Hecho con el PNG `docs/diseno/05-tecnico/t6-mi-historial.png`. Cuenta los equipos que terminó (con fecha de “Listo”), estén por entregar, entregados, en bodega o de vuelta en garantía; no cuenta los “sin reparación” | La garantía cuenta desde la entrega o desde la reparación según Configuración (J9); si no se ha entregado, dice “Por entregar”. |
| Tiempo de equipos anteriores al banco | `BancoService` les pone de 40 a 89 min según el folio (dato de prueba) para que “Tiempo” y “Tiempo promedio” tengan valores | Lo terminado en el banco usa su cronómetro real. Como el tiempo va por folio, una garantía en reparación arranca su cronómetro con el tiempo de la reparación original. |
| Versión tablet (T7) | Hecho con el PNG `docs/diseno/05-tecnico/t7-version-tablet.png`. Rango 769–1180 px (`enTablet()`); el banco cambia a `TallerTabletComponent` solo en taller y garantía | “Tomar foto” abre la pestaña Fotos para tomarla o subirla; “Pedir refacción” abre la pestaña Refacciones con el buscador. El botón verde cuenta los pasos sin marcar. |
| Riel con nombres | `rielConEtiquetas` en la navegación del técnico y `corta` por destino; los estilos van en `styles.css` con `!important` | El CSS del menú lateral ya está en el límite de 4 kB; los otros roles conservan su riel de solo íconos. |
| Inicio del administrador (AD1) | Hecho con el PNG `docs/diseno/02-administrador/ad1-inicio.png`. Ingresos, gráfica y tablas salen de `EstadisticasService` (el mismo historial de prueba de C9 más las ventas y órdenes de la app; `suma()` pasó a público) | Las cifras no son las de Figma (octubre); el día de hoy usa lo real de la app. |
| Utilidad bruta | Mostrador: precio sin IVA menos el costo de Inventario (40 % si el producto no está); taller: margen fijo de prueba del 50 % (`MARGEN_TALLER_DEMO`) | Con la API de reportes vendrá el costo real de cada reparación. |
| Pagos a proveedor | Las entradas a crédito vencen a los 30 días (`DIAS_CREDITO_DEMO`) | Las entradas no guardan plazo de crédito todavía. |
| Avisos del administrador (AD1.2) | Los 4 de Figma (contraseña, corte con faltante, pago a proveedor y timbres) como datos de prueba | Se conectan cuando existan AD3, AD5, AD6 y AD7. |
| Ventas y utilidad (AD2.1) | Hecho con el PNG `docs/diseno/02-administrador/ad2-reportes.png`. Mismo origen que AD1 y C9 (`EstadisticasService.suma`); utilidad por categoría con `porCategoria` (costo de Inventario y margen de taller de prueba) | Los descuentos del historial de prueba son el 1.7 % de mostrador (`DESCUENTO_DEMO`); los de la app son los reales. |
| Quién cobró | La parte de cada cajera según sus cortes del mes, aplicada a las ventas del mes | Los cortes de prueba y el historial de prueba son independientes; sin esto las cajeras sumaban más que el mes. Los cortes de prueba solo cubren ~40 días. |
| Cómo se cobró | Solo mostrador (el historial no guarda con qué se pagaron las reparaciones) | Figma lo muestra para todo; el título dice “en mostrador”. |
| Desempeño del taller (AD2.2) | Con las órdenes de la app (pocas: 10 recibidas en octubre); la tasa de garantías usa las entregas del mes de Estadísticas, como AD1 y J4. Las garantías de cada técnico se miden contra todo lo que ha terminado | Las garantías del mes vienen de reparaciones de meses anteriores; contra lo terminado en el mes daba más de 100 %. “En pausa” cuenta sus órdenes pausadas ahora. |
| Exportar e importar Excel | `compartido/excel.ts`: el .xlsx es un ZIP con XML. Al escribir se guarda sin comprimir (texto como `inlineStr`, números como números); al leer se descomprime con `DecompressionStream('deflate-raw')` del navegador y se leen `sharedStrings`, las relaciones del libro y la primera hoja. `exportarExcel` en reportes; la bitácora conserva su opción CSV | La instalación de una librería quedó bloqueada; con esto no se agrega nada al proyecto. No lee `.xls` (Excel 97-2003), fórmulas ni formatos: solo valores. |
| Paquete inicial | Iniciar sesión, ¿Olvidaste tu contraseña? y Crea tu contraseña se cargan aparte (`loadComponent`), y el panel de notificaciones, “Salir con turno abierto” y la vista de impresión con `@defer` | Bajó de 508.8 a 428.7 kB (también salió `@angular/forms` del arranque). El bloqueo por inactividad se queda: debe escuchar desde el inicio. |
| Presupuesto de CSS por componente | Aviso a 4 kB y error a 6 kB (antes 2 y 4) | Los 41 estilos que pasaban de 2 kB no tenían reglas sin uso (se revisó acceso-layout y menu-lateral) y cada uno se carga solo con su pantalla; recortarlos arriesgaba cambiar pantallas que ya coinciden con Figma. El más grande mide 3.8 kB. |
| Logo | `logo-shuri.png` reducido de 2000 a 256 px (1.2 MB → 36 KB) | Lo más grande que se dibuja es 56 px; 256 alcanza para pantallas de alta densidad. |
| Cortes de caja (AD3) | Hecho con el PNG `docs/diseno/02-administrador/ad3-cortes-de-caja.png`. `Corte.revision` guarda la decisión (descontar, absorber o investigar), quién y cuándo; `revisionDe()` da el estado (Revisado si cuadró, Por revisar, Descontado, Absorbido, En investigación) | Los cortes de prueba con diferencia de hace más de 3 días ya vienen revisados; “En investigación” sigue contando como por revisar. |
| Movimientos de un corte | `CorteService.movimientosEntre()` sirve para el turno abierto y para cualquier corte cerrado | Los cortes de prueba no tienen sus ventas en la app: AD3.2 muestra la apertura y una nota; su arqueo sí es el del corte. |
| Arqueo (AD3.2) | Fondo + ventas + reparaciones − lo cobrado con tarjeta o transferencia − retiros − pagos = efectivo esperado | Figma no muestra el renglón de tarjeta y transferencia, pero sin él el arqueo no cuadra. |
| Catálogo y precios (AD4) | Hecho con el PNG `docs/diseno/02-administrador/ad4-catalogo-y-precios.png`. Lee y cambia los productos de `InventarioService`; los cambios de precio quedan en `cambiosPrecio` (antes, después, motivo y quién) para la bitácora (AD8) | “Costo subió” cuenta los productos cuya última compra de los últimos 30 días costó más que su costo promedio. |
| Proveedores (AD5) | `ProveedoresService` guarda condición de pago, límite y qué surte; las compras son las entradas de `InventarioService` y los pagos en efectivo usan `CajaService.pagarProveedor` (entran al corte) | Los días de crédito salen de la condición del proveedor (antes eran fijos en AD1). Un pago se aplica a una sola factura y no puede pasar su saldo. |
| Facturación (AD6) | `FacturacionService` guarda los CFDI con serie A y folio consecutivo; el punto de venta y la entrega llaman a `timbrar()` cuando el cliente pidió factura | El timbrado, el UUID, el XML y el PDF son simulados (emisor con el RFC genérico de pruebas del SAT) hasta conectar el PAC. La global toma ventas y cobros del taller de `EstadisticasService` y resta lo facturado aparte. |
| Usuarios y permisos (AD7) | Las cuentas viven en `AuthService` (sin exponer contraseñas); el login respeta inactivos, bloqueos y contraseñas temporales | El puesto que se muestra (“Cajero”, “Administradora”) lo guarda el administrador; no se deduce del nombre. “En turno”: cajera con su turno de caja abierto o técnico que entró hoy dentro de su horario. |
| Bitácora (AD8) | `BitacoraService` no guarda copias: arma la lista con lo que ya registran los módulos (cambios de precio, ajustes, pedidos del jefe, pagos a proveedor, facturas canceladas, cortes revisados, retiros e ingresos de caja, ventas con descuento) más lo que se registra con `registrar()` (usuarios y permisos) y un historial de prueba | No hay forma de editar ni borrar. “Excel” descarga una hoja XML (.xls) que Excel abre directo; .xlsx real necesitaría una librería. Los retiros salen como “Caja 01” porque el turno todavía no guarda a la cajera. |
| Configuración (AD9) | `ConfiguracionService` guarda un borrador; al guardar copia el ticket y las cláusulas a `compartido/ajustes-documentos.ts`, el encabezado a `NEGOCIO`, el emisor a `EMISOR_FISCAL` y el taller a J9 | Los documentos leen objetos simples (como `REGLAS_TALLER`) para no cargar la configuración completa al inicio. Las cláusulas de la hoja de recepción ahora son las 5 de Figma AD9.3 (antes eran 7 fijas). Las contraseñas del CSD y del correo nunca se muestran ni se guardan en el navegador. “Comprar más timbres” solo avisa: la compra será con el proveedor. |
| Correos al cliente (P6) | `CorreosService` (sin dependencias) guarda lo que se enviaría; `OrdenesService`, `ClientesService` y `MensajesService` lo llaman en cada evento. Las plantillas (`correos.ts`) se cargan bajo demanda | El HTML usa tablas y estilos en línea para clientes de correo. Saludo neutro (“Bienvenido a tu portal”, como en AD9.7): no se deduce el género del nombre. El envío real (SMTP de AD9.7) le toca a la API. |
| Permisos por rol (AD7.3) | `PermisosService.puede(clave)` con el rol de la sesión. `DestinoMenu.permiso` quita el destino del menú (y de la barra J10) y pone la guarda `conPermiso` en su ruta. Dentro de las pantallas: descuentos (máximo 0), cancelar/devolver, retiros (corte y entradas en efectivo) y mercancía (pestañas y ajustes de Inventario) | Así el administrador ve el efecto en cuanto guarda. “Ver costos”, “Editar precios” y “Administrar usuarios” no quitan nada: la cajera y el técnico no tienen pantallas de costos ni de precios (salvo el precio de C7.1) y la configuración del taller (J9) es del jefe. Con la API, el servidor también revisará cada permiso. |
| Límite de crédito en entradas (C7.3) | `Entrada` consulta `ProveedoresService`: disponible = límite − saldo de sus facturas a crédito. Con un proveedor de contado (o límite 0) no hay crédito; al elegirlo, la forma de pago pasa sola a transferencia | AD5 pide el límite a cada proveedor con crédito, pero nada lo consultaba. Un proveedor que no está en el directorio no se frena (llega con la API). |
| Bitácora del taller (AD8) | `BitacoraService` lee de las órdenes el almacenaje perdonado (J8.2, con fecha e importe nuevos en `Orden.almacenaje`) y el dictamen de garantía (J4, con la respuesta del cliente si fue con costo). Los retiros e ingresos guardan quién los hizo (`MovimientoCaja.por`) | Antes solo salían en los datos de prueba y los movimientos de caja decían “Caja 01”. Los perdones viejos de los datos de prueba no tienen fecha y no se repiten. |
| Editar un cliente | `ClientesService.guardar` busca cómo estaba el cliente y llama a `OrdenesService.actualizarCliente` con sus órdenes (mismo id, teléfono o nombre): toman nombre, teléfono y correo nuevos. Las ventas ya cobradas conservan los datos de su ticket | Órdenes de servicio, sus documentos y los correos de aviso (cotización, listo) usan los datos guardados en la orden; un ticket de venta es un comprobante que no cambia. |
| Ventas en espera al hacer el corte | `CorteService.cerrar` llama a `VentaService.descartarAlCerrarTurno`: se borran las ventas en espera y la venta sin cobrar. El cierre (C10.4) avisa cuántas se pierden | Lo dice el aviso de C2.9 (“se descartan solas al cerrar el turno”). Así no pasan al turno ni a la cajera siguientes; no apartaban inventario, así que no hay nada que regresar. |
| Turno de caja de una cajera | `Turno` guarda `usuario` y `cajera`. `CajaService.turno`/`abierta` son solo el turno de quien tiene la sesión (punto de venta, Inicio, entregas, pagos en efectivo); `turnoDeCaja` es el de la caja, sea de quien sea (administrador y corte); `ajeno` es el que otra cajera dejó abierto. No se abre un segundo turno sobre uno abierto | Una caja, un turno. Si la cajera sale sin corte (C1.7), la siguiente hace ese corte contando el efectivo: queda a nombre de quien abrió y con `cerradoPor` (en el ticket “Contó y cerró”, en AD3.2 “Cerrado por”). Figma no tiene esta pantalla: se usaron los modales de C1.3 y los avisos de C10. Los turnos guardados antes del cambio no traen cajera y valen para cualquiera. |
| Formas de pago (AD9) y nombre y logo fijos | Al guardar, `ConfiguracionService` pone las formas de pago y la cuenta en `FORMAS_PAGO_CAJA` (`compartido/ajustes-documentos.ts`); cobro y pago mixto filtran las formas apagadas y la CLABE del cobro sale de AD9.2. **El nombre comercial y el logo son siempre los de SHURI** (pedido del usuario, 21 nov): se quitó “Marca del negocio” y “Nombre comercial” de AD9.1 | La CLABE de C2.12 (Figma) cambia a la de AD9.2. La comisión de tarjeta todavía no se suma. Los mensajes automáticos (AD9.6) no se conectaron: sus valores de Figma apagan el correo de la contraseña temporal, el presupuesto y el recordatorio de bodega, que P6 sí manda; falta decidir cuál manda. |
| Permisos de costos y precios (AD7.3) | Sin “Ver costos y utilidad” no se ve el margen en C7.1 ni el costo de un producto ya dado de alta, y J5/inventario del taller oculta la columna Costo. Sin “Editar precios del catálogo” el precio de un producto existente queda fijo (“Tu rol no puede cambiar precios”) | Al dar de alta un producto sí se escriben costo y precio (son obligatorios). Las entradas de mercancía siguen pidiendo el costo de la factura: es parte de recibir mercancía. |
| Nota de crédito y cambio por otro (C3) | `HistorialVentasService.notas`: cada devolución “nota” o “cambio” es una nota con folio NC-0007… y saldo = monto − lo usado en ventas (`VentaRegistrada.nota`). El cobro (C2.10) la aplica hasta el total; lo demás se cobra con el método. “Cambio por otro” abre Punto de venta con `?cliente=…&nota=…` | El folio sale del orden de las devoluciones, como antes (así no cambia el de los comprobantes impresos). Se usa una nota por venta. |
| Comisión de tarjeta (AD9.2) | Se suma a lo que paga el cliente con tarjeta (sola o la parte del mixto); `VentaRegistrada.comision`; el ticket la muestra y el corte la cuenta en tarjeta | El total de la venta no cambia (la comisión no es venta). |
| Cobros de entrega en Ventas (C3) | `VentasComponent.cobrosDeEntrega` arma filas de solo lectura con las órdenes entregadas (lo cobrado al entregar; en las de prueba, pagado − anticipo) | No se guardan en `HistorialVentasService` para que el corte no los cuente dos veces (ya los cuenta por la orden). |
| Avisos automáticos (AD9.6) contra correos (P6) | **Manda AD9.6**: `AVISOS_CORREO` (de Configuración al guardar) y `CorreosService.enviar` no manda un correo si su aviso está apagado o sin “Correo”. La respuesta del chat se manda siempre | Los valores de Figma apagaban el correo de contraseña temporal, presupuesto y bodega; en los datos de prueba se encendieron porque P6 sí diseña esos correos. |
| Horario del chat (P5) | `REGLAS_TALLER.chatAbre/chatCierra` (9 y 19); el jefe lo cambia en J9 › Respuestas rápidas del chat | Antes estaba fijo en el código. |
| Foto de la carta poder (C6) | “Tomar foto de la carta poder” abre la cámara (o el explorador), guarda la foto reducida y la muestra con “Cambiar” y “Quitar”; queda en `Orden.entrega.cartaPoder` | Como las fotos de la orden, vive en memoria como data URL hasta la API. |
| Tiempo de la garantía (T) | Mientras la orden está “en garantía”, el cronómetro y los pasos usan la clave `#folio·garantia`; `tiempoReparacion` y `tiempoGarantia` los leen aparte | El historial del técnico y el reporte del taller usan el tiempo de la reparación original; el detalle del historial muestra también el de la garantía. |
| Ventas sin conexión (C2.16) | `DispositivosService` guarda la cola en `localStorage`; `HistorialVentasService` la vuelve a registrar al cargar y, con internet, la sube | Con la API, “subir” será mandarlas al servidor. |
| Una sola pregunta de seguridad (pedido del usuario, 22 nov) | `Registro.pregunta` (una, como `users.security_question`); `responderPregunta`, `guardarPregunta`, `preguntaDeSesion`, `requierePregunta`; rutas `verificar` y `pregunta-seguridad`. El portal guarda la suya en `PortalService` (como `customers.security_question`), la elige en `/portal/pregunta-seguridad` con el mismo `ElegirPregunta` (`guardarCon`) y P1.3 la pide como `/portal/password/forgot` y `/answer` | Si el backend guarda una, el frontend también. El personal la contesta al iniciar sesión (pedido del usuario); el backend aún no la pide ahí. El cliente no la contesta al entrar al portal: en la API solo sirve para recuperar la contraseña. |
| Preguntas de seguridad iguales al backend (pedido del usuario, 22 nov) | `PREGUNTAS_SEGURIDAD` es `{ clave, texto }` con las 6 de `App\Support\SecurityQuestions` (`GET /security-questions`); se guarda la clave, como `users.security_question`. A.3 sigue `POST /auth/password/forgot` y `/answer`: usuario o correo, la pregunta 1, 3 intentos y temporal al correo con la cuenta desbloqueada | Así el frontend manda al backend claves que conoce. Después quedó una sola pregunta (fila de arriba). |
| Preguntas de seguridad (pedido del usuario, 21 nov; luego una sola) | Después de usuario y contraseña, “Confirma que eres tú” pedía 2 preguntas (`AuthService.porVerificar`, `responderPreguntas`); sin preguntas (primer acceso o tras una temporal) la sesión trae `requierePreguntas` y las guardas mandan a elegirlas. Respuestas guardadas sin acentos ni mayúsculas, nunca salen del servicio; los fallos suman al mismo bloqueo de 3 intentos. La pantalla bloqueada solo pide la contraseña | No están en Figma: se usaron los estilos de A.1/A.5. **La API de Diana usa una sola pregunta y solo para “¿Olvidaste tu contraseña?”**: para pedir 2 al iniciar sesión hay que ajustar el backend. |
| Ver todas las notificaciones | Pantalla `/<rol>/notificaciones` con filtros por tipo y “Abrir”; cada aviso trae su `ruta`. El panel de la campana tiene el pie de Figma que lleva ahí | Figma dibuja el enlace pero no la pantalla: se armó con los estilos del panel y de las listas. |
| Impresos nuevos y QR | Comprobante de entrada de mercancía en ticket (C7) e historial del cliente en hoja carta (C8.3). QR con generador propio (`compartido/qr`, modo byte, nivel M, versiones 1–10) en ticket de venta, orden (ticket y carta) y nota de crédito. El papel de la vista de impresión se carga con `@defer` | Figma no tiene esos dos formatos. Instalar una librería de QR fue bloqueado por el sistema de permisos; el propio se probó leyendo con OpenCV 6 códigos (v1 a v10, con acentos) y el QR de la orden en pantalla. Con `@defer` el paquete inicial bajó de 542 a 500 kB. |
| Abrir y cerrar turno sin denominaciones | C1.3 pide solo “Efectivo con el que abres la caja” y C10.4 solo “Efectivo que hay en el cajón” y “Efectivo que se queda como fondo”, con `campoDinero` | **Lo pidió el usuario (17 nov):** anotar la cantidad que hay o la que se deja, no billete por billete. Figma C1.3 y C10.4 traen la tabla por denominación; se conservan el total, la diferencia con el fondo asignado o el esperado, el comentario y lo que se entrega a gerencia. |
| Bloqueo tras 30 min sin uso | `BloqueoSesionComponent` en `SistemaLayout` (solo personal; el portal del cliente no). Cuenta como uso mover el mouse, teclear, tocar o desplazar; el último uso (`shuri.actividad`) y el bloqueo (`shuri.bloqueada`) van en `localStorage`, así que valen para todas las pestañas y siguen al recargar. Bloquea en vez de cerrar la sesión: atrás queda todo igual, con `inert` y sin que las teclas lleguen a la página (los atajos del punto de venta y Esc no hacen nada). `AuthService.desbloquear` usa el mismo login, así que los fallos cuentan para bloquear la cuenta | Figma solo da la regla general, sin pantalla: se usaron los estilos del login (A.1). Cerrar la sesión haría perder una venta a medias. Con la API, el servidor también debe vencer el token. Sube 6 kB el paquete inicial (va con el menú). |
| Campos de dinero | Directiva `campoDinero` (`compartido/campo-dinero.directive.ts`) en el cobro (efectivo, transferencia, mixto) y el anticipo de Nueva orden: con el cursor dentro se ve el número sin formato y se selecciona para reemplazarlo; al salir, o si el monto llega de un botón, se ve con `formatearDinero`. Acepta “$1,2a50” y lo lee como 1250; más de 2 decimales se cortan | Dar formato mientras se escribe mueve el cursor. Los campos `type="number"` (corte, entradas, alta de producto) no pueden mostrar “$” y se quedaron igual. |
| Precios del punto de venta | Caja busca en `InventarioService` y cobra el “Precio de venta (IVA incluido)” de Inventario/AD4; el renglón guarda el precio ÷ 1.16 sin redondear. `calcularTotales` suma sin redondear y redondea solo subtotal y total (el IVA es la resta) | **Figma choca:** en C2 la Mica cuesta $100 + IVA ($116) y en C7/AD4 su precio es $100 con IVA. El usuario eligió el de Inventario (lo que pone el administrador es lo que paga el cliente), así que una venta nueva ya no da los totales de la venta de ejemplo de C2. El historial de Ventas y las ventas en espera siguen con los precios de Figma (`catalogo.datos.ts`) y dan lo mismo que antes ($899.00, $290.00, $406.00). |
| Fotos del equipo al recibirlo | Caja las toma en Nueva orden (C5.1) y en el detalle de Órdenes (C4); `FotosOrdenComponent` las muestra en el tablero del jefe (J2.3), el banco del técnico (T3/T7) y el seguimiento del cliente (P2.1). Se reducen a 1280 px en JPEG (≈ 100–300 kB), máximo 6 por orden, y cada alta o baja queda en el historial con el nombre de la cajera | **No está en Figma C5**: los cuadros de fotos de J2.3, T3 y P2.1 no tenían de dónde salir. Sirve de evidencia del estado en que llegó el equipo (rayones, golpes). Viven en memoria como data URL hasta que la API las guarde. Ya no se pueden cambiar al entregar la orden. |
| Chat del portal (P5) | Usa `MensajesService` de J11: `escribirCliente` abre la conversación si no existía y `marcarLeidos` marca lo del jefe al abrir el chat | El mensaje del cliente dice “Leído” cuando el jefe ya contestó después. Las fotos del cliente se avisan con su nombre (la API las guardará). El nombre del jefe sale de `NEGOCIO.encargado`. |
| Autofactura (P4.2) | Timbra con `FacturacionService` (“Pidió: Autofactura”) y guarda los datos fiscales en el cliente; respeta el interruptor de AD9 (`EMISOR_FISCAL.autofactura`) | Folio y total juntos funcionan como comprobante: sin sesión nadie factura una compra ajena sin conocer su total. El aviso de privacidad ahora va por secciones (“1. Título” y su texto) para mostrarse numerado. |
| Garantía en el portal (P3) | `OrdenesService.solicitarGarantiaPortal` pone la orden en garantía sin `recibio` (así J4 ya la marca “desde el portal”); `responderGarantia` guarda la respuesta del cliente en el dictamen y, si rechaza, la deja lista para devolver | El costo extra aceptado se suma a lo que caja cobra al entregar (`saldo`). En J4 la recomendación dice “Con costo · aceptado / rechazado”. De las fotos solo se guarda cuántas son (las recibirá la API). |
| Seguimiento (P2) | Una sola pantalla que elige su variante con el estado de la orden; `OrdenesService.registrarRespuesta` acepta `desdePortal` para dejar “en el portal” en el historial | El cliente solo ve textos para él: el diagnóstico del técnico y las notas internas no se muestran hasta que hay presupuesto. Las fotos de recepción salen de caja (C5); las evidencias del técnico todavía no se muestran. El anticipo y las fotos no cuentan como avance: la orden sigue en “Recibimos tu equipo” hasta que empieza la revisión. “Solicitar garantía” y “Responder” llaman al taller hasta P3 y P5; “Solicitar factura” explica la autofactura. |
| Portal del cliente (P1) | `PortalService` usa los clientes y órdenes que ya maneja caja (`ClientesService`, `OrdenesService`); la sesión vive en `PortalSesion` (sessionStorage `shuri.portal`) | En pantallas grandes se ve la misma columna de celular centrada (máx. 440 px). Los equipos muestran 6 pasos; el ámbar marca el paso que espera la respuesta del cliente. El aviso de privacidad y las cláusulas salen de Configuración (AD9) vía `compartido/ajustes-documentos.ts`. “Contactar” llama al taller hasta que exista el chat (P5). |
| Ajustar precios en grupo | Filtra por categoría y proveedor | Figma pide “Marca”, pero los productos no tienen marca guardada. El margen fijo usa precio = costo ÷ (1 − margen) × 1.16. |
| Clase `.fila` | Las filas del panel de órdenes pasaron a `.dato` y las rejillas de la recepción a `.rejilla` | Chocaban con la clase global `.fila` (filas de los paneles de C1) y les agregaba relleno y borde. |

## 9. Pendientes conocidos

- [ ] Pregunta de seguridad: el catálogo, la cantidad (una), la recuperación del personal y la del portal ya son iguales a la API (PR #10). Falta que el backend pida la pregunta al iniciar sesión del personal (hablar con Diana). Las respuestas viven en memoria.
- [ ] Conectar `AuthService` y `NotificacionesService` a la API de Laravel (Sanctum); quitar los datos de prueba.
- [ ] El texto de resumen bajo la marca ya se calcula para los 4 roles (caja, órdenes abiertas, equipos asignados, estado de la caja); con la API vendrá del servidor.
- [ ] El contador de Mensajes del jefe ya sale de las conversaciones sin responder (`MensajesService`, de prueba); con la API vendrá del servidor y del portal del cliente.
- [x] Todas las pantallas de Figma: cajera (C1–C11 y C1.6), jefe de técnicos (J1–J11), técnico (T1–T7), administrador (AD1–AD9) y portal del cliente (P1–P6).
- [ ] Correos (P6): el envío real y los interruptores de “Correo” por mensaje de AD9.6 los aplicará la API; hoy se arma el correo cada vez que el cliente tiene correo.
- [ ] Chat (P5): el aviso de respuesta solo aparece con el portal abierto (notificaciones push y correo le tocan a la API).
- [ ] Autofactura: el envío por correo de la factura y la validación del RFC contra el SAT le tocan a la API.
- [ ] Seguimiento (P2): las calificaciones viven en memoria (el administrador ya las ve en Reportes › Taller).
- [ ] Fotos de recepción y del técnico: viven en memoria como data URL (se pierden al recargar); la API debe subirlas a un almacenamiento y dar su URL. El cliente solo las ve mientras la orden está “Recibida”.
- [ ] Portal: las contraseñas que crea el cliente viven en memoria (al recargar vuelve a la de prueba); el envío real de la temporal por correo le toca a la API.
- [ ] Configuración: el texto de los mensajes automáticos (AD9.6) todavía no se usa en los correos (solo sus interruptores) y el interruptor “Portal” no cambia nada; la configuración vive en memoria; los CSD y el correo de prueba se conectarán con la API.
- [ ] Permisos por rol: el servidor debe revisar cada permiso y cerrar sesiones en otros equipos (API).
- [ ] Facturación: conectar un PAC real (timbrado, cancelación y acuse del SAT).
- [ ] Cortes de caja: la revisión debe llegar a la nómina cuando se descuente.
- [ ] Reportes: unir cortes, ventas e historial en la API de reportes (hoy son datos de prueba independientes) y guardar el método de pago de las reparaciones.
- [ ] Tiempos del técnico: traer los tiempos reales de la API (la garantía ya se mide aparte).
- [ ] Banco del técnico: cronómetros, pasos marcados y jornada viven en memoria (`BancoService`); los avisos del Inicio se arman con las órdenes y Refacciones, no con la campana.
- [ ] Mensajes (J11 y chat P5): las conversaciones viven en memoria; falta guardarlas en la API.
- [ ] Configuración (J9): se guarda en memoria (al recargar vuelve a los valores de inicio).
- [ ] Equipos terminados: el paso a resguardo a los 90 días y el chat del cliente (último aviso) llegan con J11 y la API.
- [ ] Técnicos: el turno (9:00–18:00), el tiempo promedio y las terminadas deben venir de la API (registro de tiempos del técnico, T).
- [ ] Refacciones: los avisos al técnico y el reclamo al proveedor solo se anotan; las solicitudes las mandarán los técnicos desde T (por ahora son de prueba).
- [ ] Por cotizar: el aviso a caja y al portal solo se anota en el historial; las piezas sin stock no generan pedido solo (se pedirán desde Refacciones, J5).
- [ ] Tablero: tiempo trabajado sin pausas (llega con el registro de tiempos del técnico). La prioridad y las asignaciones viven en memoria.
- [ ] Cambiar la contraseña en Mi perfil solo cambia la del usuario de prueba en memoria (al recargar vuelve a `Shuri2026!`); cerrar las sesiones en otros equipos le toca a la API.
- [ ] Documentos: conectar una impresora térmica de verdad (hoy se imprime desde el navegador).
- [ ] Estadísticas usa un historial de prueba generado; la API de reportes debe dar las cifras por periodo (y sus ventas reales por hora para “Hoy”).
- [ ] Las órdenes viven en memoria (`OrdenesService`): respuestas, garantías y envíos a bodega se pierden al recargar. El aviso al portal y el correo solo se anotan en el historial.
- [ ] Una orden lista no pasa sola a “Vencido” al cumplir 30 días: el estado viene de los datos de prueba; debe calcularlo la API.
- [ ] Los clientes viven en memoria (`ClientesService`): altas, ediciones y contraseñas temporales se pierden al recargar. La contraseña temporal no se envía de verdad.
- [ ] Los clientes de prueba se unen por teléfono o nombre; la API debe tener un solo registro con un id y las órdenes deben apuntar a él.
- [ ] En la entrega, la tarjeta no pide autorización de la terminal.
- [ ] Las ventas en espera viven en memoria: se pierden al recargar. Deben guardarse en la API (ligadas al turno).
- [ ] Terminal bancaria, impresora térmica y timbrado de facturas son simulados: falta conectarlos (la factura no se timbra ni se envía).
- [ ] Las ventas cobradas sin conexión se guardan en el equipo; subirlas de verdad le toca a la API.
- [ ] Las ventas cobradas, cancelaciones y devoluciones viven en memoria (`HistorialVentasService`): se pierden al recargar. Deben ir a la API.
- [ ] El inventario (C7) vive en memoria: productos, entradas, ajustes, pedidos y cambios de precio se pierden al recargar. El punto de venta ya cobra con sus nombres, precios y disponibles.
- [ ] Excel: no se leen `.xls` viejos, fórmulas ni varias hojas (solo la primera). Falta probar un archivo hecho en Excel de verdad.
- [ ] Retiros, ingresos, pagos a proveedor y cortes viven en memoria (el turno abierto sí queda en el navegador): al recargar con el turno abierto, el arqueo pierde esos movimientos.
- [ ] Los pedidos del jefe se crean en Refacciones (J5) y viven en memoria. Avisar al técnico y al jefe solo se anota en el historial de la orden.
- [ ] La foto del producto y la de la factura no se suben a ningún lado (la del producto solo se ve mientras dura la sesión).

---

## 10. Registro de sesiones

### 2 nov 2026 · Acceso del personal (A.1–A.5)
- Se revisó todo el archivo de Figma: 3 páginas (Sistema del personal, Portal del cliente, Componentes y tokens) y las secciones de cada rol.
- Tokens de color de Figma pasados a `styles.css` y fuente Inter en `index.html`.
- Construidas A.1 Iniciar sesión, A.2 Datos incorrectos, A.3/A.4 ¿Olvidaste tu contraseña?, A.5 Crea tu contraseña, con su panel de marca compartido.
- `AuthService` simulado: 3 intentos y bloqueo, contraseña temporal, cambio obligatorio en el primer ingreso.
- Guardas de ruta: `conSesion` y `conContrasenaTemporal`.
- Verificado en el navegador a 1440×900 (posiciones iguales a Figma) y en ancho de celular.

### 2 nov 2026 · Rama al día con `develop`
- Se unió `origin/develop` a `feature/frontend-ui` sin conflictos. Llegaron solo cambios de documentación del equipo: README, `backend/README.md`, `frontend/README.md`, `.gitignore` y la plantilla de PR.
- Tras unirla: `ng build` correcto y login revisado a 360 px sin scroll horizontal.
- Se documentó el flujo de trabajo del equipo (sección 7).

### 2 nov 2026 · Estructura de la app con menú lateral
- Revisados en Figma los menús de los 4 roles, los componentes “Navegación lateral” (184 y 72 px), “Menú de usuario” y “Notificación”, y las pantallas C1.5 y T1.2.
- Nuevo `sistema/`:
  - layout con menú lateral
  - menú de cada rol en `navegacion.ts`
  - menú de usuario (Mi perfil, Cambiar contraseña, Cerrar sesión)
  - panel de notificaciones con pestañas Nuevas/Todas y “Marcar todo como leído”
- Login conectado: cada rol entra a `/<rol>/inicio`. La guarda `soloRol` impide entrar a secciones de otro rol. La guarda `conSesion` se reemplazó por `aSuInicio` y `soloRol`.
- Usuarios de prueba para los 4 roles.
- 27 íconos del menú descargados de Figma a `assets/menu/`.
- Verificado:
  - a 1440×900, con posiciones iguales a Figma
  - a 1366×768: riel de 72 px que se abre al pasar el mouse sin mover el contenido
  - a 360 px: cajón que se cierra al navegar, sin scroll horizontal
  - redirección por rol y cierre de sesión

### 2 nov 2026 · Cajera C1: inicio y apertura de caja
- Revisadas en Figma C1.1–C1.7.
- Construidas:
  - C1.1 inicio con turno abierto y C1.2 con caja cerrada (aviso marino, accesos atenuados, último corte)
  - C1.3 modal de conteo del fondo por denominación, con total en verde o ámbar
  - C1.7 modal al cerrar sesión con el turno abierto
- Integrado en lo existente:
  - C1.4: panel de notificaciones con íconos de color y los avisos de la cajera
  - C1.5: “Turno abierto desde HH:MM” en el menú de usuario
  - El estado del menú lateral cambia entre “Caja 01 · Turno abierto” y “Caja 01 · Caja cerrada” (en rojo claro)
- Nuevo `CajaService` (turno guardado en el navegador) y `compartido/formato.ts`.
- Pasaron a `styles.css` los componentes de Figma Panel, Fila, Indicador KPI, Estado, Tecla, Modal y Botón contorno. El CSS del inicio pasaba el límite de 4 kB.
- Verificado:
  - a 1440×900: posiciones iguales a Figma C1.2 (aviso en y=88, indicadores en y=290, pendientes en y=370)
  - flujo completo: abrir turno → C1.1 → F3 → notificaciones → cerrar sesión → C1.7 → salir sin cerrar → volver a entrar con la caja abierta
  - a 1366×768: cabe sin scroll
  - a 360 px: una columna, modal con scroll interno, sin scroll horizontal

### 2 nov 2026 · Cajera C2: punto de venta (fase 1)
- Revisadas en Figma las 18 pantallas de C2 y divididas en 3 fases.
- Construidas en esta fase:
  - C2.1 venta activa y C2.2 carrito vacío
  - C2.3 búsqueda por nombre, SKU o código de barras, con disponibilidad (verde, “Últimas N” en ámbar, sin disponibles)
  - C2.4 código no encontrado
  - C2.7 producto temporal, con cálculo de margen
  - C2.10–C2.12 cobro en efectivo (montos rápidos y cambio), tarjeta (débito/crédito, terminal, autorización) y transferencia (CLABE con Copiar, clave de rastreo y verificación)
- Nuevo `VentaService`: líneas, cantidades limitadas a lo disponible, descuento por línea, subtotal, IVA 16 % y total.
- El punto de venta se dividió en `BarraBusqueda` y `TablaTicket` porque su CSS pasaba de 4 kB. Pasaron a `styles.css` los botones secundario y de peligro y los campos de 40 px.
- Corregido en lo existente:
  - color del fondo de los modales (`marino-profundo` de Figma)
  - las rejillas de campos de los modales usan `minmax(0, 1fr)` para no desbordarse
- Verificado:
  - a 1440×900 la venta de Figma da subtotal $775.00, IVA $124.00 y total $899.00, con “Descuento aplicado: $25.00”
  - posiciones iguales a Figma: barra de 96 px, buscador de 1048×56, ticket en y=120, modal de cobro en 440,183 de 560×534
  - cobro en efectivo con $1,000: cambio de $101.00; montos rápidos $900, $1,000, $1,500 y $2,000
  - producto temporal: TMP-0013, $180.00 con IVA y margen 47 %
  - Esc pide confirmación y cancela; sin turno pide abrir caja
  - a 1366×768 cabe sin scroll de página
  - a 360 px la tabla cabe y no hay scroll horizontal

### 3 nov 2026 · Cajera C2: punto de venta (fase 2)
- Construidas:
  - C2.5 seleccionar cliente: búsqueda por nombre, teléfono o correo, estado del equipo en taller, ↑/↓ y Enter
  - C2.6 aplicar descuento a toda la venta o a un artículo, en % o en $, con equivalente, tope de 10 %, motivo y resumen del nuevo total
  - C2.8 pausar venta con nota opcional
  - C2.9 ventas en espera: retomar, descartar, hora y nota de cada una
- `VentaService` ahora guarda cliente, descuento de la venta y ventas pausadas; los totales salen de `calcularTotales()`.
- Los botones del encabezado del ticket y las teclas F4, F6, F8 y F9 ya funcionan. El botón muestra “Descuento (10 %)” y el nombre del cliente cuando se aplican.
- Pasaron a `styles.css` el selector de opciones y los botones segmentados (antes solo en el cobro).
- Corregido: Esc dentro de cualquier modal del punto de venta abría además “¿Cancelar la venta?”. El listener de teclas del punto de venta pasó de `window` a `document` para correr antes que los de los modales.
- Verificado:
  - a 1440×900, posiciones de los modales como en Figma: cliente en 420,203 (600×495), descuento en 460,166 (520×568)
  - venta de Figma con 10 % a toda la venta: subtotal $697.50, IVA $111.60, total $809.10; con 15 % marca el error
  - pausar V-00865 deja la caja en “Venta nueva” y “En espera (3)”; retomar con ticket lleno pausa la actual; descartar la quita
  - Esc cierra cada modal sin abrir la confirmación de cancelar
  - a 1366×768 y 360 px sin scroll horizontal

### 3 nov 2026 · Cajera C2: punto de venta (fase 3) · C2 completo
- El PR #6 (`feature/frontend-ui` → `develop`) quedó abierto con las fases 1 y 2; esta fase se suma al mismo PR.
- Construidas:
  - C2.13 cobro mixto: partes con monto, autorización o clave de rastreo, agregar y quitar métodos, resumen pagado / restante / cambio
  - C2.14 tarjeta rechazada: Reintentar, Otra tarjeta, Cambiar método y Cancelar cobro
  - C2.15 error de impresora: reintentar, enviar ticket por correo o continuar; Ctrl+P reimprime el último ticket
  - C2.16 sin conexión: aviso con Reintentar, estado “Sin conexión · N por sincronizar” y aviso al sincronizar
  - C2.17 atajos de teclado (`?`), Supr para quitar la fila enfocada, F1, F3 y F5
  - C2.18 datos de facturación con validación de RFC, código postal y razón social
- Nuevo `DispositivosService` (conexión, ventas por sincronizar, impresora y último ticket). La barra de búsqueda ya no escucha la conexión por su cuenta.
- Corregido: con el aviso sin conexión y el aviso verde a la vez, el carrito vacío cortaba el total a 1366×768.
- Verificado:
  - a 1440×900, posiciones como en Figma: cobro mixto en 440,113 (560×675), tarjeta rechazada en 440,170 (560×560), impresora en 480,239 (480×421), atajos en 360,189 (720×522), factura en 420,162 (600×577)
  - venta de Figma ($899.00) cobrada con $500 en efectivo y $399 con tarjeta, con factura de María Hernández; aviso “pagada con efectivo y tarjeta · factura enviada por correo”
  - impresora: 2 intentos fallidos y luego impreso; Ctrl+P reimprime
  - sin conexión: venta en efectivo queda “1 por sincronizar” y al reconectar “1 venta sincronizada”
  - a 360 px los 6 modales y el aviso caben sin scroll horizontal (la factura se desbordaba: sus rejillas pasaron a `minmax(0, 1fr)`)

### 3 nov 2026 · Cajera C3: Ventas
- Revisadas en Figma C3.1 historial, C3.2 sin resultados y C3.3 devolución.
- Construidas:
  - C3.1: periodo (Turno actual, Hoy, Semana, Mes, Rango), 4 indicadores, búsqueda por folio, cliente o producto, filtros de cajera, método y estado, tabla con selección (clic, Enter, ↑/↓) y panel del ticket con Reimprimir, Enviar, Cancelar venta y Devolución
  - C3.2: sin resultados con “Limpiar filtros” y “Ver todo el año”
  - C3.3: devolución por artículo y cantidad, motivo, estado del producto, forma de reembolso y resumen
- Nuevo `HistorialVentasService`; el punto de venta registra ahí cada venta cobrada.
- Las pantallas construidas se cargan bajo demanda (`loadComponent`): el paquete inicial pasó de 549 kB a 371 kB.
- Verificado:
  - a 1440×900, posiciones como en Figma: encabezado y=24, indicadores y=88, filtros y=167, columnas y=223 (1208×653), tabla 792 px y panel 400 px; modal de devolución en 360,92 (720×717)
  - devolución del cargador de V-00862: $261.00 en efectivo, la venta queda “Devolución parcial” y los indicadores suben a 2 devoluciones
  - “audífonos gamer” muestra C3.2; Limpiar filtros, Turno actual y un rango del 1 oct funcionan
  - cancelar V-00861 pide confirmación y la deja “Cancelada” con Devolución deshabilitada
  - una venta cobrada con tarjeta en el punto de venta aparece primera en el historial
  - a 1366×768 cabe sin scroll; a 360 px todo se apila sin scroll horizontal (la tabla tenía alto cero al apilarse; corregido)

### 6 nov 2026 · Cajera C4: Órdenes de servicio
- Revisadas en Figma las 9 pantallas de C4.
- Construidas:
  - C4.1 lista con filtros por estado, búsqueda (folio, cliente, equipo, teléfono o IMEI), indicadores que filtran y panel con el seguimiento de 6 pasos
  - C4.2 registrar respuesta en mostrador (aprobó / rechazó con nota) y la misma respuesta para el cargo adicional de C4.8
  - C4.3 orden lista (entregar, avisar al cliente) · C4.4 terminada con días de garantía · C4.5 recibir en garantía
  - C4.6 vista de bodega · C4.7 enviar equipos a bodega · C4.9 sin resultados
- Nuevo `OrdenesService`. En `styles.css`: `.boton--32`, `.indicador--boton` (indicador que filtra) y `.indicador__valor--advertencia`.
- Íconos exportados de Figma a `assets/ordenes/`.
- Verificado:
  - a 1440×900, posiciones como en Figma: columnas en y=223 con lista de 762 px y panel de 430 px; respuesta en 420,182 (600×536); garantía 680×498; bodega en 400,193 (640×513) con #0961 y #0957 marcados y estante B-4
  - #1035 aprobado pasa a “En taller” con la nota en el historial; el adicional de #1029 rechazado sigue con $1,180.00
  - la garantía de #0998 pide falla y condición, y queda “En garantía”
  - enviar 2 equipos a bodega actualiza estados e indicadores; “Samsung A15” muestra C4.9; teléfono e IMEI encuentran su orden
  - “Entregar equipo” abre `/cajera/entrega-de-equipo?folio=1026`
  - a 1366×768 cabe sin scroll; a 360 px se apila sin scroll horizontal (la tabla se desliza dentro de su caja) y los tres modales caben

### 6 nov 2026 · Cajera C5: Nueva orden
- Revisadas en Figma C5.1 recepción con cliente encontrado, C5.2 cliente nuevo y C5.3 orden registrada.
- Construidas:
  - C5.1: búsqueda del cliente con Enter, resumen con domicilio y “Editar cliente”; equipo con sugerencias de tipo, marca y modelo; IMEI, PIN, accesorios, falla y condición física; anticipo, método y contraseña temporal del portal con “Regenerar”
  - C5.2: alta de cliente con teléfono, correo y domicilio; se abre sola cuando la búsqueda no encuentra nada
  - C5.3: confirmación con técnico, diagnóstico estimado, usuario y contraseña del portal; Reimprimir, Reenviar por correo, Ver en Órdenes y Registrar otra orden
- `/cajera/nueva-orden` ya es pantalla construida (abre el modal sobre Órdenes). `OrdenesService.crear()` agrega la orden y calcula el siguiente folio.
- Corregido: las filas del panel de órdenes (C4) heredaban relleno y borde de la clase global `.fila`.
- Corregido: el Enter que abría “Nuevo cliente” llegaba también al modal nuevo y lo intentaba guardar vacío.
- Verificado:
  - a 1440×900, posiciones como en Figma: recepción en 200,67 (1040×767), nuevo cliente en 380,173 (680×554), confirmación en 440,201 (560×498)
  - guardar vacío marca los campos obligatorios y enfoca el primero
  - María Hernández → orden #1044 “Por cotizar” con anticipo de $300.00; `55 9876 5432` → alta de Jorge Alberto Salinas Ruiz y su orden
  - “Ver en Órdenes” deja la orden seleccionada; Esc regresa a la lista
  - a 360 px los tres modales caben sin scroll horizontal

### 7 nov 2026 · Cajera C6: Entrega de equipo
- Revisadas en Figma C6.1 entrega normal, C6.2 equipo sin reparar, C6.3 regreso de garantía y C6.4 recoge otra persona.
- Construida una sola pantalla con las 4 variantes: búsqueda por folio (también llega con `?folio=` desde Órdenes), tarjetas de equipos por entregar, datos de la orden, quién recoge, verificación y panel de cobro con método de pago, factura y comprobante.
- `OrdenesService.entregar()`: lista → “Terminado” con garantía desde hoy; sin reparar → “Entregado sin reparar”; garantía lista → “Terminado” sin reiniciar la garantía. Nuevo estado “Garantía lista” y campos de accesorios, trabajo realizado, rechazo y garantía en la orden.
- Corregido: el aviso de una entrega sin reparar decía “garantía hasta…” porque se leía el tipo después de entregar.
- Verificado:
  - a 1440×900, columnas como en Figma: datos de la orden de 792 px y cobro de 400 px
  - #1026 entregado con tarjeta ($890.00) y garantía hasta 30 días después; #1021 recogido por Ana Núñez Ruiz con carta poder; #1037 sin reparar; #0991 tras garantía; en Órdenes aparecen “Entregado sin reparar” y “Terminado · garantía”
  - folio `1035` avisa que está “Por aprobar”; `9999` que no existe
  - a 1366×768 y 360 px sin scroll horizontal (el botón “Escanear folio” baja a su propia fila en celular)

### 7 nov 2026 · Cajera C7: Inventario
- Revisadas en Figma C7.1 alta de producto, C7.2 importar desde Excel, C7.3 entrada de mercancía, C7.4 ajuste, C7.5 entrada contra pedido del jefe, C7.6 pago al proveedor y C7.7 historial de entradas. A media revisión se agotaron las llamadas al MCP de Figma (plan Starter); los íconos se bajaron de las URL de los recursos que ya había dado.
- Construido `InventarioService`: disponible = stock − apartadas, costo promedio ponderado al recibir, apartado automático para la orden del pedido, ajustes con valor a costo y movimientos por producto. `CajaService` lleva los pagos a proveedor y `OrdenesService.refaccionRecibida()` regresa la orden a “En taller”.
- Componentes nuevos: catálogo con filtros y paginación reutilizable, alta/edición, importar (CSV real + vista previa de `.xlsx`), entrada, pedidos del jefe, pago al proveedor, historial con detalle, ajuste, registro de ajustes y movimientos. Globales nuevos: `.boton-icono`, `.aviso--info` y `.sugerencias`.
- Corregido durante la prueba:
  - los `<select>` con `[value]` mostraban la primera opción (“25 por página”): ahora cada opción lleva `[selected]`
  - `??` dentro del `track` de un `@for` rompe Angular 17 (`tmp_191_0 is not defined`): la clave pasó a un método
  - el aviso de entrada registrada se borraba al cambiar de pestaña; el resumen de importar salía vacío porque se contaba después de importar
- Verificado:
  - a 1440×900: barra de herramientas de 384/208 px, filas de 48 px y tabla hasta 24 px del borde como en Figma; modales de 720, 820, 600 y 540 px
  - alta de ACC-047 con margen “62 % · $74.83”, código de barras repetido rechazado; filtros, chips, orden por nombre y búsqueda por código de barras
  - PED-0123: $340.00 + $54.40 = $394.40, entregado $400.00, cambio $5.60, caja de $7,180.00 a $6,785.60; ENT-0056 en el historial y #1028 “En taller”; la misma remisión no se puede registrar dos veces
  - importar `.csv` (comillas, `$80.00`, categoría inválida); ajustes de merma (−$1,208.00) y conteo físico (+2) con lector de código
  - a 1366×768 y 360 px sin scroll horizontal (en celular la tabla oculta foto, SKU, categoría, apartadas y stock; los cinco modales caben en 328 px)

### 7 nov 2026 · Cajera C8: Clientes
- El MCP de Figma siguió sin llamadas (plan Starter), así que C8 se construyó desde `docs/diseno/03-cajera/08-clientes.png`, recortado en sus 4 pantallas: C8.1 lista con ficha, C8.2 nuevo cliente, C8.3 historial y C8.4 contraseña temporal enviada.
- `ClientesService`: un solo registro que une los clientes de Punto de venta, de las órdenes y de las ventas; calcula equipos activos (“1 en taller”, “1 listo”, “1 por aprobar”, “1 por devolver”…), última visita, visitas y total gastado, y arma el historial (compras, equipos y garantías). Nueva orden ahora busca en ese registro y guarda ahí sus clientes nuevos.
- El formulario de cliente de C5.2 se reutilizó para C8.2 y para editar (con el texto de Clientes) y ahora rechaza teléfonos o correos que ya tiene otro cliente.
- Nueva orden acepta `?cliente=` para abrir la recepción con el cliente ya buscado (“Nueva orden para este cliente”).
- Verificado:
  - a 1440×900, medidas como en el PNG (buscador 420 px, filtro 200 px, tabla 792 px, ficha 400 px, filas de 52 px, botón principal en y 815); historial de 860×695 (Figma 860×698) con las 8 filas de María
  - contraseña temporal: modal C8.4 y la ficha cambia a “Temporal · enviada hoy…”; “Enviar por correo” avisa a dónde se mandó
  - alta de Jorge Alberto Salinas Ruiz (datos de C8.2): con `jorge.salinas@gmail.com` avisa que ya es el usuario de Jorge Salinas; con otro correo se guarda y queda primero en la lista
  - filtros por equipo listo, por aprobar y sin equipos; búsqueda por teléfono (4 dígitos o más)
  - “Nueva orden para este cliente” abre la recepción con María elegida
  - a 1366×768 y 360 px sin scroll horizontal; en celular la tabla oculta teléfono y última visita y, al tocar un cliente, baja a su ficha

### 7 nov 2026 · Cajera C9: Estadísticas
- Figma seguía sin llamadas; C9 se hizo con `docs/diseno/03-cajera/09-estadisticas.png` (una pantalla).
- `EstadisticasService` suma por periodo un historial de prueba por día (2 años, determinista) más lo que ya registra la app: ventas cobradas (sin canceladas ni lo devuelto), entregas de equipos y presupuestos aprobados o rechazados. Compara contra el mismo tramo del periodo anterior.
- Pantalla con selector Hoy/Semana/Mes/Año, 4 indicadores, gráfica de ventas y reparaciones (componente aparte por el límite de CSS), reparaciones por estado del taller, productos más vendidos y métodos de pago. “Exportar” baja un CSV.
- Antes de la gráfica se cargó la guía de gráficas y se corrió su validador de colores (resultado en Decisiones).
- Corregido durante la prueba:
  - la mica salía dos veces: el historial y el catálogo del punto de venta la escriben distinto; las ventas de la app se agrupan por SKU
  - con 400 días de historial, 2025 salía incompleto y “Año” daba +859 %: ahora son 760 días (+7 %)
  - en “Año” las 12 barras dobles no cabían: el ancho se ajusta al grupo (36 px como en Figma, 24 px con 12 meses) y en celular el total pasa al globo
  - las semanas o días futuros dibujaban un trazo; un estado con 0 equipos dibujaba un punto rojo
- Verificado:
  - a 1440×900, gráfica de 812 px y estados de 380 px como en el PNG; barras de 36 px
  - Mes: $11,848 + $7,650 = $19,498 (lo que muestra Sem 1); Hoy usa las ventas reales de la app por bloque de horas
  - a 1366×768 y 360 px sin scroll horizontal en los cuatro periodos; sin errores en consola

### 8 nov 2026 · Cajera C10: Corte de caja
- Figma seguía sin llamadas; C10 se hizo con `docs/diseno/03-cajera/10-corte-de-caja.png`, recortado en sus 5 pantallas (C10.1 turno actual, C10.2 historial, C10.3 movimiento de efectivo, C10.4 cerrar turno, C10.5 turno cerrado).
- `CorteService` arma los movimientos del turno abierto desde Ventas, Órdenes y la caja, separa efectivo, tarjeta y transferencia (los cobros mixtos por sus partes) y cierra el turno guardando el corte. `CajaService` ahora lleva retiros e ingresos además de los pagos a proveedor; el efectivo fijo de prueba ($7,180.00) que usaba C7.6 se quitó.
- `OrdenesService` guarda el método del anticipo y lo cobrado al entregar, con su método.
- Corregido durante la prueba: el aviso del retiro decía “quedan $2,289.00” (restaba dos veces porque leía el saldo después de registrar).
- Verificado:
  - a 1440×900, tabla de 772 px y arqueo de 420 px (C10.1), tabla de 812 px y detalle de 380 px (C10.2) como en el PNG; modales de 560, 760 y 520 px
  - turno con fondo de $1,000.00, venta en efectivo de $899.00, venta mixta de $1,403.60 ($500.00 en efectivo), entrega de #1026 por $890.00 en efectivo y anticipo de $300.00 con tarjeta: efectivo esperado $3,289.00 y tarjeta $1,203.60, cuadrados a mano
  - retiro de $500.00: con $5,000.00 avisa que en caja solo hay $3,289.00; registrado deja $2,789.00
  - cierre contando $2,759.00 por denominación: faltante de −$30.00, pide comentario, a gerencia $1,759.00; C10.5 con corte #C-0412, el menú pasa a “Caja cerrada” y el corte queda primero en el historial
  - con la caja cerrada, la entrada de PED-0123 pagada en efectivo pide abrir el turno
  - a 1366×768 y 360 px sin scroll horizontal; sin errores en consola

### 8 nov 2026 · Cajera C11: Documentos impresos
- Figma seguía sin llamadas; C11 se hizo con `docs/diseno/03-cajera/11-documentos-impresos.png`, recortado en sus 8 documentos.
- `DocumentosService` decide qué se imprime (pasa por la impresora simulada) y abre la vista de impresión, montada en el layout. Siete tickets de 80 mm (302 px) en un solo componente y la orden en hoja carta (816 × 1056 px) en otro. “Imprimir” copia la hoja con los estilos de la app a un marco oculto con `@page` de 80 mm o carta y lo imprime.
- Las órdenes guardan su ficha de recepción (tipo, marca, modelo, color, condición, quién recibió y la contraseña temporal) y la garantía su condición al reingresar; los retiros e ingresos llevan folio (RET-0031, ING-0005…) y el corte su desglose.
- Se cambiaron a documentos reales las impresiones de Punto de venta, Ventas, Órdenes, Nueva orden, Entrega y Corte de caja.
- Verificado:
  - ticket de V-00862 igual a Figma: subtotal $775.00, ahorro $25.00, IVA $124.00, total $899.00, cambio $101.00
  - orden #1024 en ticket y en carta (816 × 1056, una hoja) con la contraseña K7M-4Q2; comprobante de entrega con $1,508.00 − $300.00 = $1,208.00 pagado hoy con tarjeta; recepción en garantía de #0998 con “20 días restantes”; devolución DEV-0013 con nota NC-0007; retiro RET-0031; corte C-0412 con su desglose
  - “Imprimir” manda un marco con solo la hoja (302 px, fuentes de la app, `@page` de 80 mm o carta); Esc cierra la vista y deja abierto el modal de abajo
  - a 360 px el ticket cabe y la carta se desplaza dentro de la vista; sin errores en consola

### 8 nov 2026 · Cajera C1.6: Mi perfil · cajera completa
- Hecho con `docs/diseno/03-cajera/01-inicio-y-apertura-de-caja.png` (pantalla 6), porque Figma seguía sin llamadas.
- `PerfilComponent` en `sistema/perfil/`: “Mis datos” (usuario, teléfono, correo, descuento máximo, último acceso) y “Cambiar contraseña” con barras de seguridad y requisitos. Se usa para `perfil` y `cambiar-contrasena` en los cuatro roles, así que también quedó A.6.
- `AuthService`: guarda la hora de inicio de sesión, da los datos del perfil y cambia la contraseña pidiendo la actual. Las reglas de contraseña pasaron a `acceso/contrasena.ts` y las comparte A.5.
- Verificado:
  - a 1440×900, dos tarjetas de 596 px en x 208 y 820 como en el PNG
  - campos vacíos, contraseña débil (“Muy débil”), repetida distinta y actual incorrecta dan su error; “Shuri2027” da “Buena” con 3 barras y el símbolo pendiente; al guardar se limpian los campos y la contraseña anterior ya no sirve
  - “Cambiar contraseña” enfoca la contraseña actual; con el jefe de técnicos (`jlopez`) la pantalla sale sin descuento; A.5 sigue funcionando con las reglas compartidas
  - a 360 px las tarjetas se apilan sin scroll horizontal; sin errores en consola

### 8 nov 2026 · Jefe de técnicos J1: Inicio
- Figma volvió a responder y J1.1 se tomó de su código de diseño; para J1.2 se agotaron otra vez las llamadas y se usó `docs/diseno/04-jefe-de-tecnicos/j1-inicio.png`. J1.3 (menú de usuario) ya existía.
- `InicioJefeComponent`: saludo con la fecha, 5 indicadores que abren su módulo, “Requiere tu atención” (mensajes, preguntas de técnicos, por cotizar a tiempo y fuera de las 24 h, garantías por dictaminar, órdenes sin técnico y la primera refacción por pedir), carga por técnico (órdenes en el taller, en curso o en pausa) y “Hoy en el taller”.
- Notificaciones del jefe actualizadas a las de Figma J1.2.
- Verificado:
  - a 1440×900, indicadores de 229 × 64, columnas de 772 y 420 px, panel de carga de 216 px y filas de 58 px como en Figma
  - “#1034 · Samsung A54 · Por cotizar · fuera de tiempo: 31 h de 24 h”; Carlos “Ocupado” con 6 órdenes, Mariana “En pausa #1028”, Luis “Disponible”
  - un pendiente lleva a `/jefe/por-cotizar?folio=1043`; la campana muestra las 4 nuevas de Figma
  - a 1366×768 y 360 px sin scroll horizontal (en celular los indicadores van de dos en dos); sin errores en consola

### 8 nov 2026 · Jefe de técnicos J2: Tablero de órdenes
- Figma sin llamadas disponibles: J2.1–J2.5 se tomaron de los PNG de `docs/diseno/04-jefe-de-tecnicos`.
- `jefe/etapas.ts` reúne columnas, SLA de 24 h, atrasadas y tiempos; Inicio (J1) ahora lo usa también.
- `TableroComponent` (J2.1 con filtros y chips, J2.4 tarjetas fantasma al cargar, J2.5 aviso sin conexión con el tablero atenuado), `AsignarTecnicoComponent` (J2.2, también para reasignar) y `OrdenJefeComponent` (J2.3, reutiliza el seguimiento de 6 pasos de la cajera).
- `OrdenesService`: `asignar`, `cambiarPrioridad` y `agregarNota`; datos de prueba con diagnóstico, pausa (#1028, R-211) y fechas prometidas.
- Verificado:
  - a 1440×900, seis columnas como en Figma; #1034 con borde rojo y “32 h”, #1041 “Sin asignar · Asignar”
  - asignar #1041 a Mariana con nota: pasa a Diagnóstico con “MV”, aviso de confirmación y la nota en el historial; desde `?folio=1041` se abre directo la asignación
  - detalle #1028: “En pausa desde hace 3 h · Esperando refacción”, prioridad a Urgente y nota interna arriba del historial
  - J2.5 a 1366×768: aviso rojo y “Reintentar ahora” lo quita al volver la red
  - a 360 px sin scroll horizontal (las columnas se recorren de lado dentro del tablero); sin errores en consola

### 8 nov 2026 · Jefe de técnicos J3: Por cotizar
- Figma sin llamadas: J3.1–J3.4 se tomaron del PNG `docs/diseno/04-jefe-de-tecnicos/j3-cotizar.png` recortado en cuatro marcos.
- `PorCotizarComponent` (J3.1) con indicadores, pestañas y tabla; abre por `?folio=` la página de cotizar (J3.2) o los modales de sin reparación (J3.3) y re-cotización (J3.4). “Regresar al técnico” es un modal compartido.
- `OrdenesService`: `Concepto`, `importeConceptos`, `enviarPresupuesto`, `regresarAlTecnico`, `confirmarSinReparacion` y `enviarRecotizacion`; nuevos campos `sinReparacion`, `danoAdicional` y `revision`, y diagnóstico con resumen, causa, dificultad, nota y conceptos. `InventarioService`: `apartar`, `paraOrden` y `llegada`.
- El tablero (J2) y el Inicio (J1) muestran “Confirmar” y “Re-cotizar”, y llevan a Por cotizar. Entrega (C6.2) respeta el cobro de revisión.
- Verificado:
  - a 1440×900, J3.1 como Figma: 2 por cotizar (1 fuera de tiempo), 1 re-cotización, 1 sin reparación, 2 enviados; #1034 “Atrasada”, #1043 “Nueva”
  - cotizar #1043: batería “3 en stock · se aparta”, flex “Sin stock · llega 9 nov”; al agregar el adhesivo del inventario el total sube a $1,890.00; al enviar queda “Por aprobar”, 2 piezas apartadas y la pestaña Enviados pasa a 3
  - #1038 sin cobrar revisión: “Sin reparación” y en Entrega “Sin costo · Anticipo a devolver $300.00”; #1024 re-cotizada por $530.00 queda “Cargo adicional”; #1034 regresada a Luis con la pregunta como nota
  - a 1366×768 y 360 px sin scroll horizontal (la tabla de conceptos se recorre dentro de su caja); sin errores en consola

### 8 nov 2026 · Jefe de técnicos J4: Garantías
- Figma sin llamadas: J4.1 y J4.2 se tomaron del PNG `docs/diseno/04-jefe-de-tecnicos/j4-garantias.png` recortado en dos marcos.
- `GarantiasComponent` (J4.1) con indicadores, pestañas por etapa y tabla; `DictamenGarantiaComponent` (J4.2) y `TuDictamenComponent` (las tres opciones y la publicación). Los estilos de lista se comparten con Por cotizar.
- `OrdenesService`: `ReporteGarantia`, `DecisionGarantia` y `dictaminarGarantia`; #0986 trae el reporte de Figma y se agregaron #1002, #1006 y #1010.
- El Inicio (J1) cuenta solo las garantías por dictaminar y dice qué recomienda el técnico; el tablero marca “Dictaminar” y lleva a J4.2. Entrega (C6.3) muestra “No aplica · sin reparar” cuando corresponde.
- Verificado:
  - a 1440×900, J4.1: 2 por dictaminar, 1 en revisión, 1 en reparación y tasa de 7 % (Figma 8 %); #0986 “No aplica · humedad posterior”, #1002 “Aplica · pieza defectuosa”
  - J4.2 de #0986 como Figma (“23 de 30 días”, reporte y costo de $450.00); al publicar con costo pasa a En reparación
  - #1002 devuelto sin reparar: “Garantía lista” y aparece en Cerradas junto a #0991
  - a 1366×768 y 360 px sin scroll horizontal; Por cotizar sigue igual con el CSS compartido; sin errores en consola

### 8 nov 2026 · Jefe de técnicos J5: Refacciones
- Figma sin llamadas: J5.1–J5.5 se tomaron del PNG `docs/diseno/04-jefe-de-tecnicos/j5-refacciones.png` recortado en cinco marcos.
- `RefaccionesService` (solicitudes, devoluciones, historial y reclamos) sobre `InventarioService` (nuevos `siguientePedido`, `registrarPedido`, `surtir` y `devolver`) y `OrdenesService` (`anotar` y `esperarRefaccion`).
- `RefaccionesComponent` con cuatro pestañas y sus indicadores (cambian en Pedidos a proveedor), y los modales `PedirSolicitud` (J5.2), `RecibirDevolucion` (J5.3), `NuevoPedido` (J5.5) y `VerPedido`.
- El Inicio (J1) cuenta las solicitudes pendientes y su “Pedir” abre el pedido de esa solicitud.
- Verificado:
  - a 1440×900, J5.1 como Figma: 1 por entregar, 2 por pedir, 2 en camino, 1 devolución; R-214 “12 en stock”, R-213 “Hoy”, R-215 “Pedir si aprueba”, R-205 “Nueva, sin abrir”
  - pedir R-213: PED-0125 con 1 pieza para #1040 y 1 extra para stock ($190.00); entregar R-214 baja el adhesivo de 12 a 11; recibir R-205 sube la batería P30 a 1
  - J5.4: PED-0121 “Recibido parcial” → “Reclamar”; “Ver” muestra piezas y total; un nuevo pedido de stock por $1,540.00 aparece arriba como “Pedido”
  - a 1366×768 y 360 px sin scroll horizontal; sin errores en consola

### 8 nov 2026 · Jefe de técnicos J6: Inventario del taller
- Figma sin llamadas: J6 se tomó del PNG `docs/diseno/04-jefe-de-tecnicos/j6-inventario.png`.
- `InventarioTallerComponent`: indicadores, filtros por texto, categoría y marca, tabla con apartadas, disponible, costo y estado, y paginación de C7. Reusa `EntradaComponent` (C7.3) en `?vista=entrada` y `NuevoPedidoComponent` (J5.5, ahora acepta un producto inicial). `VerProductoComponent` muestra apartados y movimientos.
- Verificado:
  - a 1440×900, como Figma: REF-IP14-FLX y REF-IP11-SEL “En camino · Ver pedido”, REF-G84-USB “Sin stock · Pedir”, REF-IP12-PAN “1 · #1035” y disponible 0 en rojo, REF-IP14-BAT “1 · #1043”
  - “Pedir” del conector Moto G84 abre el pedido con Distribuidora MovilTec y 2 piezas ($190.00); “Ver” del adhesivo muestra su ajuste AJ-0016; “Ver pedido” lleva a Refacciones › Pedidos
  - la entrada de mercancía abre con “Recibió: Jorge López”
  - a 1366×768 y 360 px sin scroll horizontal; sin errores en consola

### 8 nov 2026 · Jefe de técnicos J7: Técnicos
- Figma sin llamadas: J7 se tomó del PNG `docs/diseno/04-jefe-de-tecnicos/j7-tecnicos.png`.
- `jefe/tecnicos/carga.ts` saca del Inicio (J1) la regla de estado del técnico; J1 y J7 la usan. `desempeno.ts` da las cifras del mes (prueba con la escala de Figma, el mes en curso proporcional a los días).
- `TecnicosComponent`: selector de mes (los últimos 6), tarjetas que filtran la tabla y tabla de órdenes en el taller; “Reasignar” reusa `AsignarTecnicoComponent`.
- Verificado:
  - a 1440×900, tres tarjetas con estado, orden en curso y cuatro cifras; la tabla marca #1034 “Atrasada” y #1028 “En pausa · Reasignar”
  - clic en Mariana deja solo #1010 (Garantía) y #1028; octubre cambia el subtítulo y las cifras; reasignar #1028 a Luis la quita de Mariana
  - el Inicio sigue igual con la regla compartida; a 1366×768 y 360 px sin scroll horizontal; sin errores en consola

### 8 nov 2026 · Jefe de técnicos J8: Equipos terminados
- Figma sin llamadas: J8.1 y J8.2 se tomaron del PNG `docs/diseno/04-jefe-de-tecnicos/j8-equipos-terminados.png` recortado en dos marcos.
- `TerminadosComponent` (indicadores, tres pestañas, “Reenviar” y “Ver”) y `PoliticaBodegaComponent` (cobrar, último aviso o perdonar). `OrdenesService.aplicarAlmacenaje`; `saldo()` y el cobro de Entrega (C6) suman el almacenaje.
- Verificado:
  - a 1440×900, 10 equipos en bodega del más antiguo (#0939, 57 días en rojo) al más nuevo; #1037 “Sin reparación”, #0991 “Garantía”
  - política de #0961: “6 días × $20.00 = $120.00”; al cobrar, la tabla dice “Almacenaje $120.00” y en Entrega (cajera) el restante sube de $420.00 a $540.00 con el renglón “Almacenaje (6 días)”
  - “Reenviar” de #1026 anota el recordatorio; Entregados cambia columnas (Entregado, Recogió, Cobrado)
  - a 1366×768 y 360 px sin scroll horizontal; sin errores en consola

### 8 nov 2026 · Jefe de técnicos J9: Configuración del taller
- Figma sin llamadas: J9 se tomó del PNG `docs/diseno/04-jefe-de-tecnicos/j9-configuracion.png`.
- `compartido/reglas-taller.ts` (`REGLAS_TALLER`) y `ConfiguracionTallerService` (niveles, `precioDe`, `guardar` con bitácora). `SLA_DIAGNOSTICO_H`, `COBRO_REVISION`, `ALMACENAJE_POR_DIA` y `DIAS_RESGUARDO` se cambiaron por lecturas de las reglas; el cotizador (J3.2) y la re-cotización (J3.4) ponen la mano de obra con el tabulador.
- Verificado:
  - a 1440×900, como Figma: cinco niveles ($150, $300, $580, $650 y $300), 24 h, 7 días, 30 días, la entrega, 30 días, $20 / día y resguardo
  - Medio a $600, SLA a 48 h y almacenaje a $25 → “3 cambios guardados” y la lista de últimos cambios; luego, sin recargar: Por cotizar dice 48 h y #1034 pasa a “A tiempo”, la mano de obra de #1043 sale en $600.00 y la política de #0961 da 6 días × $25.00 = $150.00
  - a 1366×768 y 360 px sin scroll horizontal (la tabla del tabulador se recorre dentro de su caja); sin errores en consola

### 8 nov 2026 · Jefe de técnicos J10: Versión celular
- Hecha con el PNG `docs/diseno/04-jefe-de-tecnicos/j10-version-celular.png` (cuatro pantallas de 390 px).
- `SistemaLayoutComponent`: si la sesión es del jefe, en celular muestra barra superior (logo y nombre que abren el cajón, campana con el panel de notificaciones) y `NavegacionMovilComponent` abajo; el contenido deja 80 px para la barra. Los demás roles siguen con ☰.
- Inicio (J1) en celular: subtítulo “18 órdenes abiertas · 3 técnicos en turno”, cuatro indicadores 2 × 2 con el número arriba y pendientes en tarjetas con su acción (sin flecha).
- Verificado:
  - a 390 × 844 como Figma J10.1; la campana abre el panel (de 16 a 374 px) y se cierra al tocar fuera; el logo abre el cajón; “Garantías” abajo lleva a `/jefe/garantias` y queda marcada
  - a 360 px el dictamen deja “Publicar dictamen” arriba de la barra (703 px contra 736 px) y el pedido J5.2 se abre encima de la barra; sin scroll horizontal
  - a 1440 × 900 y 1366 × 768 no aparece ninguna barra y el Inicio sigue con sus cinco indicadores

### 8 nov 2026 · Jefe de técnicos J11: Mensajes de clientes (jefe completo)
- Figma sin llamadas: J11.1–J11.5 se tomaron del PNG `docs/diseno/04-jefe-de-tecnicos/j11-mensajes-de-clientes.png`.
- `MensajesService` (conversaciones, pendientes por conversación, respuestas rápidas y disponible) y `MensajesComponent` con `ChatComponent`, `RedactarComponent` y `ResumenOrdenComponent`. El menú lateral, la barra inferior de J10 y el Inicio (J1) leen las conversaciones sin responder; los mensajes de prueba de `jefe.datos.ts` se quitaron. Configuración (J9) tiene la sección de respuestas rápidas.
- Verificado:
  - a 1440×900 como Figma J11.1: María (#1024) abierta con su estado compartido y el panel “Orden #1024 · En taller · daño adicional” con “Re-cotizar”
  - respuesta rápida “Qué traer” y enviar → Sin responder (1) y el menú marca 1; compartir estado agrega la tarjeta; Resuelto la pasa a Resueltos; contestar a Andrés con Enter deja Sin responder (0) y quita el contador; volver a Mensajes muestra “Todo respondido”; apagar “Disponible hoy” muestra el aviso
  - a 390 px: lista sola; al abrir, chat con tira de la orden, chips y la barra de escribir arriba de la barra inferior; volver regresa a la lista
  - a 1366×768 con el panel de la orden; editar una respuesta rápida en Configuración se ve en el chat; sin errores en consola

### 9 nov 2026 · Corrección: no se podía cerrar turno (C10.4)
- Causa: en “Cerrar turno” el “Efectivo que se queda como fondo” arrancaba en $1,000 fijo. Si la cajera contaba por denominación menos de $1,000 (o el arqueo daba menos), el fondo quedaba mayor que lo contado y el botón no hacía nada visible: el error “Entre $0.00 y …” aparecía solo bajo ese campo.
- `CerrarTurnoComponent`: el fondo es un cálculo (asignado, tope lo contado) hasta que la cajera lo escribe; aviso “No se puede cerrar todavía: …” junto al botón con lo que falte (conteo, comentario por diferencia o fondo).
- Verificado como `amartinez`: turno con esperado $1,899 y $800 contados por denominación → fondo $800 solo, pide comentario y al escribirlo cierra (corte C-0412, fondo $800); turno con fondo escrito a mano de $500 → “A gerencia se entregan $1,399.00” y cierra; sin errores en consola.

### 10 nov 2026 · Pendientes de cajera y jefe
- Menú del jefe: el texto bajo el logo cuenta las órdenes abiertas igual que su Inicio (18).
- Caja usa la configuración (J9): plazo para recoger y días de garantía en Órdenes, Entrega, Garantías, tickets y cláusulas de la orden impresa.
- Anticipo devuelto al entregar sin reparar: sale de la caja y aparece en el corte como “Devolución de anticipo”.
- Inventario: baja al vender, regresa al cancelar y con devoluciones en buen estado; el punto de venta muestra esos disponibles.
- Inicio de la cajera y el aviso de salir con turno abierto usan datos reales (corte, ventas, órdenes, inventario).
- Verificado como `amartinez` y `jlopez`:
  - caja cerrada: 3 listos, 3 por enviar a bodega, último corte C-0411 y avisos (PED-0123 llega hoy, sin existencias)
  - vender 2 cargadores ACC-020 lo baja de 32 a 30, cancelar lo regresa a 32; vender 1 y devolverlo en buen estado vuelve a 32; el punto de venta dice “31 disponibles” tras una venta
  - con turno abierto: “$290 vendido · 1 venta · 2 en espera”, efectivo en caja $1,290; entregar #1038 sin reparar con revisión perdonada deja “Devolución de anticipo #1038 · −$300.00” y el esperado en $990
  - menú del jefe “18 órdenes abiertas” como su indicador; sin errores en consola

### 10 nov 2026 · Revisión general (cajera y jefe)
- Login: “Tu mostrador y tu taller, en un solo lugar” vuelve a ser blanco; el panel de marca heredaba `.panel` y `.panel__titulo` globales (borde y texto azul marino). Clases renombradas a `.portada…`.
- Crear contraseña: la fuerza de la contraseña heredaba `.indicador` (caja con borde, contenido centrado, sin saltos de línea); ahora es `.fuerza…`.
- Tablero y Técnicos del jefe: las tarjetas heredaban `.tarjeta` del login (sombra y ancho máximo de 440 px); ahora `.tarjeta-orden` y `.tarjeta-tecnico`.
- Ventas a 360 px: el selector de periodo se salía 22 px de la pantalla; ahora se desplaza dentro de su ancho.
- Inicio del jefe: “Carlos necesita un dato del cliente · Escribir” abre la conversación de esa orden.
- Inicio de la cajera: las filas de “Listos para entregar” y “Por enviar a bodega” abren esa orden en Entrega / Órdenes.
- Revisado con un recorrido automático de todas las pantallas de cajera (caja cerrada y abierta) y jefe a 1440, 1366 y 360 px: sin errores en consola, sin imágenes rotas, sin “NaN/undefined/null” en pantalla y sin desplazamiento horizontal; todos los enlaces del jefe llevan a rutas que existen y los botones de ambos Inicios llegan a su destino.

### 10 nov 2026 · Técnico T1: Inicio
- Hecho con el PNG `docs/diseno/05-tecnico/t1-inicio.png` (T1.1; T1.2 y T1.3 ya eran la campana y el menú de usuario del menú lateral).
- Nuevo `tecnico/`: `mi-trabajo.ts` (equipos del técnico y su etiqueta), `BancoService` (equipo en curso y jornada, para T3) e `InicioTecnicoComponent`, que reusa los estilos del inicio del jefe.
- El resumen del menú del técnico cuenta sus equipos asignados.
- Desde hoy va un solo commit por pedido (código y bitácora juntos).
- Verificado como `cruiz`:
  - a 1440×900: 5 asignados, 1 por cotizar, 1 por aprobar, 1 en taller, 2 garantías “con el jefe”; en curso #1029 Samsung S21 · Andrés Vega con el cronómetro corriendo; cola #1043, #0986, #1002 y #1035; aviso “Refacción entregada · Batería iPhone 14 para #1043”; “Mi día” 3 h 40 min y 1 refacción pendiente
  - a 1366×768 y 360 px sin desplazamiento horizontal (en celular 2 × 2 indicadores y “Continuar” a lo ancho); sin errores en consola

### 10 nov 2026 · Técnico T2: Equipos asignados
- Hecho con el PNG `docs/diseno/05-tecnico/t2-equipos-asignados.png` (T2.1 lista y T2.2 sin equipos).
- `EquiposAsignadosComponent` reusa `jefe/lista-pagina.css`; el estado, la nota bajo la fecha y la acción de cada fila salen de la orden (`filaDe`).
- Verificado como `cruiz`:
  - a 1440×900: 5 equipos; #1029 primero y resaltado (“En curso · 00:45”, “Abrir banco”); buscar “iphone” deja 3; “zzz” muestra “No hay equipos con estos filtros” y “Limpiar filtros” regresa los 5; el indicador Garantías filtra 2 y marca el select
  - clic en #0986 abre `/tecnico/banco-de-trabajo?folio=0986`
  - sin órdenes (reasignadas en memoria) aparece T2.2 con los indicadores en 0
  - a 1366×768 la tabla cabe; a 360 px queda Folio · Equipo · Estado sin desplazamiento; sin errores en consola

### 10 nov 2026 · Técnico T3: Banco de trabajo
- Hecho con el PNG `docs/diseno/05-tecnico/t3-banco-de-trabajo.png`: 11 vistas (T3.1 diagnóstico, T3.2 esperando aprobación, T3.3 en taller, T3.4 marcar listo, T3.5 daño adicional, T3.6 pausar, T3.7 sin reparación, T3.8 necesito información, T3.9 presupuesto rechazado, T3.10 garantía, T3.11 orden en curso).
- `BancoService` reescrito: cronómetro por orden, una en curso por técnico, pasos marcados y reloj compartido (T1 y T2 ya lo usan).
- Acciones nuevas en órdenes, refacciones e inventario para que lo del técnico llegue al jefe y a caja; el PIN que captura caja llega al banco.
- Verificado como `cruiz` (lo de jefe y caja simulado desde la consola):
  - #1029 en taller como Figma T3.3; pausar con “Comida / descanso” detiene el cronómetro (00:45:34) y “Reanudar” lo sigue; nota interna guardada
  - iniciar #1041 con #1029 corriendo abre T3.11; “Pausar #1029 e iniciar #1041” deja #1029 en pausa “Atender otra orden urgente”
  - diagnóstico de #1041 sin texto marca el error; con la pantalla OLED iPhone 13 y nivel medio llega al jefe como “Por cotizar” ($2,400 + $580) y la vista cambia a T3.2
  - #1035 rechazado: con las 3 revisiones y una foto se devuelve a caja, la pantalla apartada queda libre y el banco pasa a #1002
  - #1002 garantía aprobada (T3.10): marcar lista sin pruebas avisa “Falta marcar 6 pruebas”; con todo queda “Garantía lista” y se avisa en el portal
  - necesito información pausa #1029 con el mensaje; daño adicional con flex de cámara frontal llega al jefe ($380 + $150); solicitar adhesivo crea R-216; sin reparación de #1041 queda “con el jefe”
  - a 1366×768 y 360 px sin desplazamiento horizontal; sin errores en consola

### 11 nov 2026 · Técnico T4: Garantías
- Hecho con el PNG `docs/diseno/05-tecnico/t4-garantias.png` (T4.1 lista y T4.2 revisión de garantía).
- `GarantiasTecnicoComponent` (reusa `jefe/lista-pagina.css`) y `RevisionGarantiaComponent` (reusa los estilos del banco); `OrdenesService.enviarReporteGarantia`.
- Verificado como `cruiz` (caja y jefe simulados desde la consola):
  - lista con #1002 y #0986 “Esperando dictamen”; caja recibe #0998 en garantía asignada a Carlos → aparece primero “Por revisar · 9 de 30 · Revisar”
  - T4.2 de #0998 como Figma; reporte “No, daño posterior · Humedad · no aplica · $450” → aviso “queda Esperando dictamen”, el jefe lo recibe como “No aplica · humedad posterior”
  - el jefe aplica #0986 → pestaña En reparación “Aprobada · Abrir banco”; “Ver reporte” de #1002 muestra el reporte sin editar
  - a 1366×768 la tabla cabe; a 360 px quedan folio, cliente y estado sin desplazamiento; sin errores en consola

### 11 nov 2026 · Técnico T5: Refacciones
- Hecho con el PNG `docs/diseno/05-tecnico/t5-refacciones.png` (T5.1 lista, T5.2 nueva solicitud, T5.3 devolver, T5.4 sin solicitudes).
- `RefaccionesTecnicoComponent` (reusa `jefe/lista-pagina.css`), `NuevaSolicitudComponent` y `DevolverPiezaComponent`; `RefaccionesService.cancelar` y `devolverPieza`.
- Verificado como `cruiz`:
  - lista con R-214 pendiente (12 en stock), R-212 y R-210 entregadas y R-207 por devolver; indicadores 1 · 0 · 2 · 1
  - nueva solicitud del conector flex de iPhone 14 para #1043 → R-216 “Sin stock · Por pedir a proveedor”; Cancelar la quita
  - devolver R-207 como “Abierta, sin instalar” → queda “Devuelta” y el jefe tiene 2 devoluciones por recibir
  - sin solicitudes aparece T5.4; a 1366×768 la tabla cabe y a 360 px quedan solicitud, orden, refacción y estado; sin errores en consola

### 11 nov 2026 · Técnico T6: Mi historial
- Hecho con el PNG `docs/diseno/05-tecnico/t6-mi-historial.png` (T6.1 lista por mes y T6.2 orden de solo lectura).
- `HistorialTecnicoComponent` (reusa `jefe/lista-pagina.css`), `DetalleHistorialComponent` (reusa los estilos del banco) y `historial.ts`.
- Verificado como `cruiz`:
  - noviembre: #1026 y #1021 “Por entregar”, tiempo promedio 1 h 20; octubre: #1002 y #0986 “Esperando dictamen” y #0957, promedio 1 h 02
  - detalle de #1002: puerto de carga, 54 min, vigencia “29 oct – 28 nov · 18 días restantes”, solicitud de garantía y botón “Ir a la revisión de garantía”
  - buscar “galaxy” en noviembre dice “Ningún equipo coincide”
  - a 1366×768 la tabla cabe; a 360 px sin desplazamiento horizontal; sin errores en consola

### 11 nov 2026 · Técnico T7: versión tablet (técnico completo)
- Hecho con el PNG `docs/diseno/05-tecnico/t7-version-tablet.png`.
- Riel del técnico con nombres cortos y `TallerTabletComponent` para el banco en tablet; `tecnico/tablet.ts` con la señal del rango.
- Verificado como `cruiz`:
  - a 1180×820 #1029 como Figma T7: “#1029 · Samsung S21”, pestañas, 5 pasos grandes y botones; marcar un paso cambia “2 pasos pendientes” a “1”; Tomar foto abre Fotos con una más; Pedir refacción abre Refacciones; Pausar y Marcar como listo abren sus modales
  - #1043 (esperando) sigue con la vista normal; a 1024×768 también entra la vista tablet sin desplazamiento
  - a 1440 vuelve el banco de escritorio y el menú de 184 px; a 360 px la vista de celular; sin errores en consola

### 11 nov 2026 · Administrador AD1: Inicio
- Hecho con el PNG `docs/diseno/02-administrador/ad1-inicio.png` (AD1.1 resumen; AD1.2 y AD1.3 son la campana y el menú de usuario, con los avisos de Figma).
- Nuevo `administrador/`: `InicioAdminComponent` y `negocio.ts`; el menú del administrador muestra el estado real de la caja.
- Verificado como `vcastillo`:
  - a 1440×900 como Figma AD1.1: hoy $1,189 de mostrador, 18 órdenes en taller (1 atrasada), 14 barras con hoy resaltado, “vs octubre +19 %”, lo que más deja con reparaciones del taller arriba y 5 avisos (faltante del 10 nov, pago a MovilTec, 11 productos bajo el mínimo, descuentos del día y #0939 con 57 días)
  - “Este mes” cambia los indicadores a $31,339 y 54 % de margen, igual que la gráfica
  - la campana muestra los 4 avisos de AD1.2; a 1366×768 y 360 px sin desplazamiento horizontal; sin errores en consola

### 11 nov 2026 · Administrador AD2: Reportes
- Hecho con el PNG `docs/diseno/02-administrador/ad2-reportes.png` (AD2.1 ventas y utilidad, AD2.2 desempeño del taller, AD2.3 mes sin ventas).
- `VentasUtilidadComponent`, `TallerReporteComponent`, `reportes.ts` (meses y CSV) y `porCategoria` en `negocio.ts`.
- Verificado como `vcastillo`:
  - octubre: $89,453 (+18 % vs septiembre), 53 % de margen, 5 semanas, utilidad por categoría y faltantes en cortes; noviembre: $31,339 repartidos entre Ana Martínez ($17,439) y Luis Peña ($13,900), 1 devolución de $174
  - taller de noviembre: 11 recibidas, tabla por técnico y órdenes por resultado; octubre: 10 recibidas, 5 entregadas, 13 h 42 a cotizar (4 fuera del SLA)
  - a 1366×768 las tablas caben; a 360 px las tablas quedan sin desplazamiento (se ocultan costo, participación, ingreso, tiempo y estado); sin errores en consola
  - AD2.3 no se pudo ver con los datos de prueba: todos los meses tienen ventas

### 12 nov 2026 · Administrador AD3: Cortes de caja
- Hecho con el PNG `docs/diseno/02-administrador/ad3-cortes-de-caja.png` (AD3.1 cortes del mes y AD3.2 revisión).
- `CortesAdminComponent` y `DetalleCorteComponent`; en `CorteService`: `revision`, `revisionDe()`, `revisar()` y `movimientosEntre()`. El Inicio (AD1) solo avisa de faltantes sin revisar.
- Verificado como `vcastillo`:
  - noviembre: 20 cortes, −$70 acumulado (4 faltantes, 2 sobrantes), 3 por revisar y páginas de 8
  - corte del 11 nov matutino: arqueo $1,000 + $6,720 + $3,744 − $2,957 − $1,000 = $7,507 esperado, $7,477 contado, faltante −$30 con el comentario de Ana; “Descontar a la cajera” lo deja “Descontado” y Por revisar baja a 2; el Inicio pasa a avisar del siguiente faltante
  - sobrante de +$20: “Investigar” sin nota marca el error; con nota queda “En investigación” y sigue en Por revisar
  - a 1366×768 y 360 px sin desplazamiento horizontal; sin errores en consola
  - “Ver en vivo” no se probó: la caja estaba cerrada en esta sesión

### 13 nov 2026 · Administrador AD4: Catálogo y precios
- Hecho con el PNG `docs/diseno/02-administrador/ad4-catalogo-y-precios.png` (AD4.1 catálogo, AD4.2 editar precio, AD4.3 ajustar en grupo).
- `CatalogoAdminComponent`, `EditarPrecioComponent` y `AjustarPreciosComponent`; en `InventarioService`: `historialCosto`, `cambiarPrecio`, `ajustarPrecios` y `cambiosPrecio`.
- Verificado como `vcastillo`:
  - 22 productos, $28,384 a costo, 52 % de margen promedio, 1 con costo que subió; páginas de 9
  - Pantalla OLED iPhone 13: $2,400 → $2,200 baja el margen de 42 % a 36 % mientras se escribe; la fila cambia y queda el registro con “Verónica Castillo”
  - Accesorios +5 % terminando en $0: vista previa (Mica $100 → $110) y “Aplicar a 9 productos”; con margen fijo de 100 % el botón se desactiva y con 50 % los precios dejan 50 %
  - filtros: Consumibles 1, margen alto 14, “iphone” 7; “Añadir producto” abre el alta de C7.1
  - a 1366×768 la tabla cabe; a 360 px tabla y modales sin desplazamiento; sin errores en consola

### 13 nov 2026 · Administrador AD5: Proveedores
- Hecho con el PNG `docs/diseno/02-administrador/ad5-proveedores.png` (AD5.1 lista y compras, AD5.2 registrar pago, AD5.3 nuevo proveedor).
- `ProveedoresService` nuevo; `ProveedoresAdminComponent`, `RegistrarPagoComponent` y `NuevoProveedorComponent`. El aviso de pago de AD1 ya usa las facturas reales.
- Verificado como `vcastillo`:
  - FAC-A-20931 por $10,759: pago de $5,000 por transferencia con referencia → “Parcial $5,759” y Por pagar baja; después de otro pago de $759 de caja, el Inicio avisa $5,000
  - con la caja cerrada la opción de efectivo se desactiva; con turno abierto el pago entra a `pagosAProveedor` y “Pagado desde caja” sube de $348 a $1,107
  - monto mayor al saldo marca error; Escape cierra
  - nuevo proveedor: pide nombre y teléfono, detecta nombre repetido, RFC inválido y crédito sin límite; al guardar queda elegido
  - el estado de cuenta descarga compras, pagos y saldo
  - a 1366×768 todo cabe; a 360 px tablas y modales sin desplazamiento; sin errores en consola

### 13 nov 2026 · Administrador AD6: Facturación
- Hecho con el PNG `docs/diseno/02-administrador/ad6-facturacion.png` (AD6.1 facturas, AD6.2 cancelar, AD6.3 factura global).
- `FacturacionService` nuevo; `FacturacionAdminComponent`, `DetalleFacturaComponent`, `CancelarFacturaComponent`, `FacturaGlobalComponent` y `archivos-cfdi.ts` (XML con forma de CFDI 4.0 y PDF de una hoja). El punto de venta y la entrega timbran cuando el cliente pide factura.
- Verificado como `vcastillo`:
  - noviembre: A-0409 a A-0412 como en Figma (V-00862 por $899), $6,379 facturado, 3 tickets con cliente sin factura, 1 cancelada, 436 timbres
  - cancelar A-0411 con motivo 01: queda cancelada, se timbra A-0413 que la sustituye y los timbres bajan a 435
  - el PDF descargado tiene la tabla de posiciones correcta y el XML trae serie, folio, totales y UUID
  - global de noviembre bloqueada (mes en curso); octubre: 121 ventas y 69 entregas por $89,453.20 con aviso de plazo vencido; al timbrarla ya no deja repetirla; “Ver tickets incluidos” descarga 31 días
  - pestañas y “No hay facturas con error en noviembre 2026”
  - a 1366×768 la tabla cabe; a 360 px se ocultan fecha, RFC, origen y pidió y la tabla y los modales caben; sin errores nuevos en consola

### 13 nov 2026 · Administrador AD7: Usuarios y permisos
- Hecho con el PNG `docs/diseno/02-administrador/ad7-usuarios-y-permisos.png` (AD7.1 a AD7.4).
- `AuthService` ahora guarda las cuentas del personal (crear, editar, desactivar, temporal, bloqueos, pedidos de contraseña); `PermisosService` nuevo; el usuario de prueba `nuevo` pasó a ser `lortega`.
- Verificado como `vcastillo`:
  - 7 activos (1 admin · 2 caja · 4 taller), 1 temporal, aviso del pedido de Ana; asignarle temporal quita el aviso
  - nuevo usuario Daniela Ortiz Méndez → `dortiz`, errores de nombre, usuario y correo; queda Pendiente
  - desactivar a Luis Peña → Inactivos (2) y su login dice “desactivado”; 3 fallos de `cruiz` → Bloqueado; temporal con desbloqueo → entra, A.5 pide la nueva y llega a su inicio
  - no puede quitarse el rol ni desactivarse a sí misma; permisos: 2 cambios guardados y el descuento de 15 % pasa a las cajeras nuevas
  - a 1366×768 y 360 px tablas y modales sin desplazamiento (encabezados cortos en permisos)

### 14 nov 2026 · Administrador AD8: Bitácora
- Hecho con el PNG `docs/diseno/02-administrador/ad8-bitacora.png` (AD8.1 bitácora, AD8.2 exportar).
- `BitacoraService`, `BitacoraAdminComponent` y `ExportarBitacoraComponent`; `pdf-simple.ts` sale de lo que hacía el PDF de facturas y ahora lo usan los dos. AD7 registra sus acciones.
- Verificado como `vcastillo`:
  - las 8 acciones de Figma con la misma distancia entre ellas; filtros por periodo y acción, páginas de 8 (“Mostrando 8 de 62 acciones de los últimos 30 días”, 1 2 … 8)
  - salen la factura A-0409 cancelada, los cortes revisados y los ajustes de Inventario; asignar contraseña temporal a Ana y guardar permisos aparecen arriba al instante
  - “Ver” lleva al módulo; exportar: fechas del 1 del mes a hoy, error si “Desde” es después de “Hasta”, .xls con 39 filas, CSV sin la columna Detalle al quitar la casilla y PDF de 2 hojas con la tabla de posiciones correcta
  - a 1366×768 la tabla cabe; a 360 px el detalle pasa debajo de la acción y la tabla y el modal caben; sin errores en consola

### 14 nov 2026 · Administrador AD9: Configuración
- Hecho con el PNG `docs/diseno/02-administrador/ad9-configuracion.png` (AD9.1 a AD9.7). Con esto el administrador quedó completo.
- `ConfiguracionService`, `ConfiguracionAdminComponent` y una pestaña por componente; `compartido/ajustes-documentos.ts` nuevo; el ticket y la hoja de recepción (C11) leen de ahí; las facturas toman serie y emisor de AD9; `CajaService.fondoAsignado` se puede cambiar.
- Verificado como `vcastillo`:
  - pestañas como en Figma (vista previa a la derecha en 1056–1416 px); cambiar el encabezado y quitar el IVA se ve al instante en la vista previa y marca la pestaña
  - CLABE incompleta: no guarda, avisa y abre Cajas y pagos; garantía de 60 días en Taller cambia el dato y la cláusula 3 en Documentos
  - guardar 5 pestañas: aviso, sin puntos pendientes y en la Bitácora “Configuración … · Garantía por defecto: 30 → 60”; con serie B, la factura que sustituye a A-0411 sale como B-0413
  - RFC inválido, “Comprar más timbres” (solo avisa), variables en el mensaje, vista previa del documento de recepción y correo de prueba
  - a 1366×768 todo cabe; a 360 px las siete pestañas sin desplazamiento (se ocultan columnas secundarias); sin errores en consola
- La factura de prueba A-0412 ya no queda con hora futura en la madrugada.

### 14 nov 2026 · Portal del cliente P1: acceso y mis equipos
- Hecho con el PNG `docs/diseno/06-portal-cliente/p1-acceso-y-mis-equipos.png` (P1.1 a P1.4).
- `PortalService`, `PortalSesion` y las pantallas del portal con rutas `/portal`; Laura Medina tiene una temporal de prueba; `NEGOCIO` ya trae teléfono y dirección corta; el aviso de privacidad pasó a `ajustes-documentos.ts`.
- Verificado:
  - campos vacíos, contraseña mala (“Te quedan 4 intentos”) y al quinto fallo bloqueo de 15 minutos
  - María entra a Mis equipos: 3 equipos con su teléfono, S22 Ultra con 4 de 6 pasos y 2 entregados; la tarjeta abre el lugar de P2; Cláusulas abre el modal; Cerrar sesión regresa al acceso y `/portal/mis-equipos` ya no deja entrar
  - Laura entra con `P4R-8XK` (sin importar mayúsculas), no puede saltarse P1.4, una contraseña débil marca error y “Segura” la deja pasar; después la temporal ya no funciona y la nueva sí
  - “¿Olvidaste tu contraseña?” valida el correo y confirma el envío sin decir si existe; la contraseña anterior de María deja de funcionar
  - a 360 px como en Figma; a 1366 y 1440 px la columna se centra; sin errores en consola

### 14 nov 2026 · Portal del cliente P2: seguimiento de la reparación
- Hecho con el PNG `docs/diseno/06-portal-cliente/p2-seguimiento-de-la-reparacion.png` (11 pantallas, P2.1 a P2.11).
- `SeguimientoComponent` reemplaza el lugar provisional; `PortalService` suma `ordenDe`, `responder` y `calificar`; `registrarRespuesta` distingue sucursal y portal.
- Verificado con María (y, solo en memoria, con órdenes de prueba asignadas a ella para ver cada variante):
  - #1024 en taller como en Figma P2.7 ($1,508.00 y restante $1,208.00); re-cotización de $530.00 (base $456.90 + IVA $73.10) → “Aprobar $530.00” → en taller con restante $1,738.00 y “Adicional aprobado en el portal” en el historial; lista (plazo de 30 días) y entregada (garantía de 30 días, comprobante PDF)
  - #1035 presupuesto: rechazar con comentario → “Rechazaste el presupuesto”, revisión cubierta y saldo $0.00; el taller ve “Rechazado en el portal · …”
  - en diagnóstico, “Necesitamos un dato tuyo” (pausa esperando al cliente), sin reparación y entregado; calificación de 4 estrellas con “Rapidez” y “Trato”
  - el historial interno del taller no aparece en la pantalla; a 360 px como en Figma, a 1366/1440 px la columna centrada; sin errores en consola

### 14 nov 2026 · Portal del cliente P3: garantía
- Hecho con el PNG `docs/diseno/06-portal-cliente/p3-garantia-solo-si-se-solicita.png` (P3.1 a P3.5).
- `SolicitarGarantiaComponent` (hoja) y `GarantiaPortalComponent` (8 pasos en dos filas) dentro del seguimiento; `OrdenesService.solicitarGarantiaPortal` y `responderGarantia`; `saldo` cobra el costo extra aceptado; J4 muestra la respuesta del cliente.
- Verificado con María:
  - #1024 entregada: “Solicitar garantía” (sin falla marca error; con falla → “Garantía en revisión” y “Lleva tu equipo…”, historial “Garantía solicitada desde el portal”)
  - dictamen con costo de $450.00 → “Aceptar costo extra” → “Garantía aprobada · costo extra aceptado” (total a pagar $450.00) → lista → entregada: “Garantía terminada”, costo extra pagado y “Garantía utilizada”
  - #0998 (solo en memoria, asignada a María): costo extra rechazado → “Rechazaste el costo extra”, sin reparar y 30 días para recogerlo
  - en Mis equipos un dictamen con costo pendiente se ve “Dictamen de garantía listo · Garantía · requiere tu respuesta” como en Figma P1.2; a 360 px sin desplazamiento; sin errores en consola

### 14 nov 2026 · Portal del cliente P4: información y autofactura
- Hecho con el PNG `docs/diseno/06-portal-cliente/p4-informacion.png` (P4.1 cláusulas, P4.2 solicita tu factura, P4.3 aviso de privacidad).
- `InformacionModalComponent` ahora es hoja inferior con folio y secciones numeradas; `FacturaPortalComponent` nuevo; el aviso de privacidad pasó a secciones y AD9 lo muestra con sus saltos de línea; `EMISOR_FISCAL` lleva el interruptor de autofactura.
- Verificado:
  - hoja de cláusulas “Contrato de servicio · Folio #1024” con las 5 cláusulas de AD9 llenas con los valores del taller
  - María, #1024 entregada → “Solicitar factura”: folio, $1,508.00, RFC, razón social, C.P. 06700, 605 y S01 ya llenos; sin aceptar el aviso marca error; al aceptarlo sale A-0413 (Orden #1024, $1,508.00) con PDF y XML
  - sin sesión: campos vacíos marcan cada error; V-00862 dice “ya tiene la factura A-0412” y deja descargarla; total equivocado, RFC inválido o de público en general marcan error; V-00861 por $290.00 se factura
  - a 360 px como en Figma; en 1440 px la hoja se ve centrada; sin errores en consola

### 14 nov 2026 · Portal del cliente P5: chat con el jefe de técnicos
- Hecho con el PNG `docs/diseno/06-portal-cliente/p5-chat-con-el-jefe-de-tecnicos.png` (P5.1 a P5.5).
- `ChatPortalComponent` y `AvisoChatComponent`; `MensajesService.escribirCliente` y `marcarLeidos`; “Contactar” (Mis equipos, seguimiento y garantía) y “Responder por chat” (P2.3) abren el chat.
- Verificado con María:
  - #1024 muestra la conversación de J11 (mensajes, tarjeta “Tu equipo” con “Ver seguimiento”, “Leído / Enviado”)
  - escribir “Perfecto, gracias”: el botón se activa, el jefe la ve pendiente; su respuesta queda leída al estar el chat abierto
  - con “Disponible hoy” apagado sale el aviso de P5.5; en horario no hay franja
  - en el seguimiento, una respuesta nueva del jefe muestra el aviso de arriba; al tocarlo abre el chat y queda leída
  - #1035 (solo en memoria) sin conversación: preguntas rápidas; tocar una abre la conversación que ve el jefe
  - a 360 px como en Figma; en 1440 px la columna se centra; sin errores en consola

### 15 nov 2026 · Portal del cliente P6: correos que recibe el cliente
- Hecho con el PNG `docs/diseno/06-portal-cliente/p6-correos-que-recibe-el-cliente.png` (5 correos). Con esto quedan todas las pantallas de Figma.
- `CorreosService` (bandeja) y `correos.ts` (plantillas y HTML); avisos desde órdenes (cotización, listo, recordatorio), clientes (contraseña temporal) y mensajes (respuesta del jefe); Configuración › Correo con selector de plantillas y enviados y “Descargar HTML”.
- Verificado:
  - las 5 plantillas con los textos de Figma (K7M-4Q2, $1,508.00, $1,208.00, Ricardo · Galaxy A12, respuesta de Jorge)
  - contraseña temporal de María, #1024 lista, presupuesto de #1043 y respuesta del chat → 4 correos en la bandeja con su asunto y destinatario; Ricardo Gil no tiene correo y no se le manda; recordatorio de Laura → “pasará a bodega en 27 días”
  - el HTML descargado enlaza a `shuri.mx/portal/chat/1024`; a 360 px sin desplazamiento; sin peticiones fallidas

### 15 nov 2026 · Fotos del equipo al recibirlo
- La cajera no tenía dónde subir fotos del equipo que recibe (Figma C5.1 no trae el campo), aunque el jefe, el técnico y el portal sí tenían cuadros de fotos vacíos.
- `FotosOrdenComponent` nuevo en `compartido/fotos-orden/` (miniaturas, agregar con cámara o archivo, quitar y visor) y `reducirImagen` (1280 px, JPEG 0.8). `OrdenesService`: `Orden.fotos`, `crear` las guarda y `agregarFotos` / `quitarFoto` dejan el historial.
- Nueva orden (C5.1) y el detalle de Órdenes (C4) las agregan; tablero del jefe (J2.3), banco del técnico (diagnóstico, taller y tablet) y seguimiento del cliente (P2.1) las muestran. En el banco, “Ver todas (6)” pasó a contar las fotos reales.
- Corrección: en el portal, una orden con anticipo se brincaba “Recibimos tu equipo” porque contaba cualquier evento del historial; ahora el anticipo y las fotos no cuentan.
- Verificado:
  - Nueva orden de María (Moto G54, anticipo $300): 2 fotos reducidas a ≈ 16 kB; un .txt se rechaza con “Solo se agregan fotos (JPG, PNG o HEIC de hasta 15 MB), máximo 6.”; el visor dice “1 de 2 · Recepción · 15 nov · 10:02” y Escape cierra solo la foto
  - #1044 en Órdenes: 2 fotos; agregar una deja 3 y “Foto de recepción agregada por Ana Martínez”; quitar una deja 2 y “Foto de recepción quitada por Ana Martínez”
  - portal de María, #1044: “Recibimos tu equipo” con las 2 fotos; el visor dice “2 de 2 · Ana Martínez · 15 nov · 10:06”; a 360 px sin desplazamiento; sin errores en consola
  - jefe (Jorge López) asigna #1044 a Mariana Vega: el detalle muestra “Recepción” con las 2 fotos y “Del técnico · Aún no sube fotos”; en el banco de Mariana, #1044 dice “Fotos de recepción (caja) · 2 fotos”; sin errores en consola

### 15 nov 2026 · Limpieza de pendientes
- Se revisaron los pendientes contra el código y se quitaron los que ya estaban hechos: versión tablet del técnico (T7), autofactura del portal (P4), respuesta y cobro de la garantía con costo (P3 y `saldo`) y Entrega de equipo con `?folio=` (C6).
- Se dejó solo lo que falta en dos: los mensajes (el chat P5 ya los manda; falta guardarlos en la API) y “Crear cliente nuevo” (C2.5: lleva a Clientes, C8, sin el nombre buscado).

### 15 nov 2026 · Punto de venta con los precios de Inventario
- Pendiente de solo frontend: los precios que cambiaba el administrador en AD4 no llegaban a caja porque el punto de venta leía `catalogo.datos.ts`.
- `BarraBusqueda` ahora busca en `InventarioService` (sin lo de uso interno) y arma el producto con el precio de Inventario ÷ 1.16; `VentaService.agregar` usa ese producto. `catalogo.datos.ts` queda solo para las ventas de prueba.
- `calcularTotales` redondea al final: antes, 7 fundas de $128.45 + otros daban un centavo menos.
- Decisión del usuario: el cliente paga el precio de Inventario (IVA incluido), no el de la venta de ejemplo de Figma C2.
- Verificado:
  - AD4 (Verónica Castillo): Mica de $100.00 a $120.00 → margen 73 %
  - caja (Ana Martínez, turno abierto con $1,000): “mica” muestra “Mica Cristal templado universal · 124 disponibles · $103.45”; al agregarla el total es $120.00
  - 3 micas, cable, 7 fundas y audífonos: subtotal $1,348.11, IVA $215.70, total $1,563.81 (lo mismo que sumar los precios con IVA)
  - Ventas sigue igual a Figma: V-00862 $899.00, V-00861 $290.00, V-00860 $406.00

### 15 nov 2026 · Montos con formato de dinero
- Pendientes de solo frontend: los montos del cobro se veían “500” y “1000” en lugar de $500.00 y $1,000.00.
- `CampoDineroDirective` nueva (`[(campoDinero)]`, con `leerDinero`) en Cobro (efectivo y transferencia), PagoMixto y el anticipo de NuevaOrden; se quitaron sus tres `leerNumero` repetidos.
- Se corrigieron dos datos de “Cómo correrlo” que quedaron viejos con los precios de Inventario: la venta de ejemplo de C2.1 da $775.00 y con 10 % a toda la venta $697.50.
- Verificado (venta de $464.66: cargador 20W y audífonos):
  - efectivo: al escribir se ve “1000” y el cambio $535.34; al salir “$1,000.00”; el botón $500 deja “$500.00”; al volver a entrar “500”
  - mixto: efectivo “$200.00”; al entrar a tarjeta propone “264.66” y al salir “$264.66”; restante $0.00
  - transferencia: arranca en “$464.66”; “300.555” queda “$300.55”
  - Nueva orden: el anticipo arranca en “$300.00”; “$1,2a50” se lee como 1250 y se ve “$1,250.00”
  - `ng build` sin errores; sin errores en consola

### 15 nov 2026 · Bloqueo de pantalla tras 30 min sin uso
- Pendiente de solo frontend (regla general de Figma): `BloqueoSesionComponent` en `sistema/bloqueo-sesion/`, dentro de `SistemaLayout`; `AuthService` suma `desbloquear` y las claves `shuri.actividad` y `shuri.bloqueada` (entrar o desbloquear las reinicia; cerrar sesión las borra).
- Verificado como Ana Martínez en el punto de venta (con el último uso puesto 31 min atrás):
  - al mover el mouse aparece “Pantalla bloqueada · Pasaron 30 minutos sin uso. Ana, escribe tu contraseña…” con el cursor en la contraseña; lo de atrás queda con `inert`
  - Esc con la pantalla bloqueada no cancela la venta (sigue con su producto)
  - contraseña incorrecta → “Contraseña incorrecta. Te quedan 2 intentos antes de que la cuenta se bloquee.”
  - al recargar sigue bloqueada; con la contraseña correcta se quita y la venta a medias (cable USB-C) sigue en el ticket
  - a 360 px la tarjeta cabe sin desplazamiento; “Entrar con otro usuario” lleva a iniciar sesión y borra sesión, último uso y bloqueo
  - `ng build` sin errores (paquete inicial 524 kB, +6 kB); sin errores en consola

### 15 nov 2026 · “Crear cliente nuevo” desde caja
- Pendiente de solo frontend: “Crear cliente nuevo” (C2.5) llevaba a Clientes sin lo buscado. Ahora `SeleccionarCliente` abre `NuevoCliente` ahí mismo (`desdeVenta`, con su propio texto) y al guardar llama a `ClientesService.guardar` y lo pone en la venta.
- Además el selector busca en `ClientesService` en lugar de la lista fija: los clientes dados de alta en C8 o en Nueva orden ya aparecen en caja.
- Verificado como Ana Martínez (turno abierto):
  - F4 · “Sofía Ramírez” → “No hay clientes que coincidan”; “Crear cliente nuevo” abre el alta con el nombre lleno, el cursor en Teléfono y “No encontramos “Sofía Ramírez”. Al guardar queda como cliente de esta venta y en Clientes.”
  - Esc regresa a la lista con “Sofía Ramírez” en el buscador
  - con teléfono 87 1123 4567 y correo de prueba, “Guardar cliente” cierra todo y el botón de cliente dice “Sofía Ramírez”
  - F4 · “871 123” la encuentra; en Clientes aparece “Sofía Ramírez · 87 1123 4567 · Sin equipos”
  - `ng build` sin errores; sin errores en consola

### 15 nov 2026 · Turno de caja a nombre de la cajera
- Pendientes de solo frontend: el turno no guardaba quién lo abrió, otra cajera lo veía como suyo y cualquiera hacía el corte.
- `CajaService`: `Turno.usuario` y `cajera`, `turnoDeCaja`, `ajeno` y `turno`/`abierta` solo con el de la sesión; `CorteService` trabaja con el turno de la caja y guarda `cerradoPor`. Abrir turno (C1.3) e Inicio avisan cuando la caja está abierta por otra cajera; el corte muestra el aviso y oculta retiros e ingresos. El administrador (cortes, AD3.2, Cajas en AD9, Usuarios e Inicio) usa el turno de la caja con el nombre de quien lo abrió. El ticket del corte firma “Contó y cerró”.
- Verificado:
  - Ana abre turno → se guarda con `usuario: amartinez` y `cajera: Ana Martínez`; sale sin corte
  - `lpena`: Inicio “Caja abierta por Ana Martínez” y “Caja 01 sigue abierta a nombre de Ana Martínez”; el punto de venta muestra “Caja 01 sigue abierta · Turno vespertino de Ana Martínez · desde las 20:28” con “Ir a Corte de caja”
  - en el corte: aviso “Este turno lo abrió Ana Martínez…”, sin retiro ni ingreso; al contar $1,000.00 sale C-0412 a nombre de Ana con `cerradoPor: Luis Peña`; luego abre su turno (`lpena`) y ya tiene retiros e ingresos
  - Ana vuelve a entrar y ve la caja abierta por Luis Peña
  - administración: la fila en vivo de cortes dice “Hoy · Vespertino · Luis Peña · Abierto”; en Usuarios Luis “En turno” y Ana “Activo”; Efectivo en caja “turno abierto”
  - “Contó y cerró” del ticket: solo compilado (el corte de prueba se perdió al recargar)
  - `ng build` sin errores; sin errores en consola

### 15 nov 2026 · Ventas en espera al hacer el corte
- Pendiente de solo frontend: el aviso de C2.9 dice que las ventas en espera se descartan al cerrar el turno, pero seguían ahí.
- `VentaService.pendientesDelTurno` y `descartarAlCerrarTurno`; `CorteService.cerrar` las descarta junto con la venta sin cobrar; `CerrarTurno` (C10.4) muestra el aviso antes de cerrar.
- Verificado como Luis Peña (turno abierto, V-00864 y V-00863 en espera y una mica en la venta):
  - el cierre dice “Al cerrar se descartan 2 ventas en espera y la venta sin cobrar del punto de venta: no se cobraron ni apartan inventario.”
  - al contar $1,000.00 sale C-0412; después el punto de venta tiene 0 ventas en espera y la venta vacía
  - `ng build` sin errores

### 16 nov 2026 · Editar un cliente actualiza sus órdenes
- Pendiente de solo frontend: al editar a un cliente (C8.2 o desde Nueva orden) sus órdenes se quedaban con el nombre, teléfono y correo viejos.
- `OrdenesService.actualizarCliente` y `ClientesService.guardar` (compara con cómo estaba antes de guardar). Las ventas cobradas no se tocan.
- Verificado como Ana Martínez: en Clientes, María Hernández → Editar → teléfono `55 1234 9999` → “Se guardaron los cambios de María Hernández.”; sigue una sola María en la lista y el detalle de #1024 en Órdenes dice “María Hernández · 55 1234 9999”. `ng build` sin errores.

### 16 nov 2026 · Bitácora AD8: almacenaje perdonado y dictámenes de garantía
- Pendiente de solo frontend: perdonar almacenaje (J8.2) y dictaminar garantías (J4) no llegaban a la bitácora del administrador.
- Al revisar se vio que las cancelaciones de factura, los pagos a proveedor y la revisión de cortes ya entraban (desde AD8): se corrigieron esos tres pendientes.
- `Orden.almacenaje` guarda `fecha` e `importe`; la política de bodega manda el monto también al perdonar. `BitacoraService` lee de `OrdenesService` los perdones y dictámenes; `MovimientoCaja.por` guarda quién hizo el retiro o ingreso.
- Grafo 3: `BTS` se usaba para BancoService y para BitacoraService; la bitácora ahora es `BIT`.
- Verificado:
  - Jorge López, Equipos terminados: #0939 (Rosa Núñez, 27 días × $20.00 = $540.00) → Perdonar almacenaje → “#0939: almacenaje perdonado; queda registrado a tu nombre”
  - Garantías: #0986 (Karla Ibarra) → Publicar dictamen con costo $450.00
  - Verónica Castillo, Bitácora: “Jorge López · Perdonó almacenaje · #0939 · $540.00 · 27 días en bodega” y “Dictamen de garantía · #0986 · con costo $450.00 · espera respuesta del cliente”
  - el nombre en retiros e ingresos: solo compilado
  - `ng build` sin errores; sin errores en consola

### 16 nov 2026 · Límite de crédito en las entradas de mercancía
- Pendiente de solo frontend: el límite de crédito de AD5 se guardaba pero caja podía registrar a crédito cualquier factura.
- `Entrada` (C7.3): `credito` (disponible con `ProveedoresService.deudaDe`), `elegirProveedor` y dos errores nuevos en la forma de pago; texto “Crédito disponible” bajo la forma de pago.
- Verificado como Ana Martínez en Inventario › Entradas:
  - Distribuidora MovilTec: “Crédito disponible: $9,241.00 de $20,000.00”
  - 8 pantallas OLED iPhone 13 a $1,208 ($11,210.24) → “Rebasa el crédito: quedan $9,241.00 de $20,000.00…” y no se registra
  - al cambiar a Refacciones Móviles del Centro la forma de pago pasa a transferencia; forzar crédito → “Refacciones Móviles del Centro vende de contado…”
  - 5 pantallas ($7,006.40) a crédito con MovilTec → ENT-0056; después quedan $2,234.60 disponibles
  - `ng build` sin errores; sin errores en consola

### 16 nov 2026 · Permisos por rol aplicados
- Pendiente de solo frontend: la matriz de AD7.3 se guardaba pero las pantallas no la consultaban (solo el descuento).
- `PermisosService.puede`; `DestinoMenu.permiso` en `navegacion.ts` (vender, cotizar, pedidos, banco, reportes); guarda `conPermiso` en `app.routes.ts`; `MenuLateral` y `NavegacionMovil` filtran destinos. En pantallas: `VentaService.descuentoMaximo` (0 sin permiso, botón y columna apagados), `DetalleVenta` (cancelar/devolver), `Corte` (retiro/ingreso), `Entrada` (pago en efectivo), `Inventario` y `Movimientos` (entradas, ajustes y “Ajustar stock”).
- Verificado:
  - Verónica Castillo quita a la cajera vender, descuentos, cancelar, retiros y mercancía, y al jefe cotizar → “Permisos guardados (6 cambios)”
  - Ana Martínez: el menú ya no tiene Punto de venta y `/cajera/punto-de-venta` regresa a Inicio; Inventario solo tiene “Catálogo” (aunque se pida `?vista=entradas`); en Ventas “Cancelar venta” y “Devolución” desactivados con “Tu rol no tiene permiso para cancelar ventas ni hacer devoluciones”
  - Jorge López: menú sin Por cotizar ni Garantías, barra de celular con 4 destinos; `/jefe/garantias` regresa a Inicio
  - descuentos, retiros del corte y pago en efectivo de entradas: solo compilados
  - `ng build` sin errores (paquete inicial 528 kB)

### 17 nov 2026 · Fotos reales del técnico
- Pendiente de solo frontend: las fotos del técnico eran cuadros vacíos (en el banco, los modales, su historial, el tablero del jefe y el seguimiento del cliente).
- `OrdenesService`: `EtapaFoto`, `ETAPAS_FOTO`, `Orden.evidencias`, `evidenciasDe`, `agregarEvidencias` y `quitarEvidencia` (quedan en el historial). `fotosSinGuardar` en `fotos-orden` para los modales.
- Banco: diagnóstico, taller y tablet guardan al momento; daño adicional, marcar listo, sin reparación, devolver y revisión de garantía al confirmar. Devolver muestra las de recepción reales; T6.2 muestra recepción y salida. Jefe (J2.3) “Del técnico” y portal (presupuesto, adicional y listo). Se borró `tecnico/banco/fotos/`.
- Verificado:
  - Luis Ortega (`lortega`, con contraseña nueva de prueba): #1040 en diagnóstico → subir una foto → “1 foto de diagnóstico (Luis Ortega)” en el historial
  - #1024 en tablet: “Tomar foto” abre la pestaña Fotos (“0 de 6”); Marcar como listo sin nada → “Falta marcar 6 pruebas…” y “Agrega al menos una foto de salida.”; con las pruebas y una foto → la orden queda lista con su foto de salida
  - María en el portal, #1024: “Tu equipo está listo” con “Así quedó tu equipo:” y la foto
  - Jorge López, #1040: “Del técnico” con la foto
  - sin probar en la app: daño adicional, sin reparación, devolver, revisión de garantía, T6.2 y las fotos del presupuesto y del adicional en el portal (solo compilado)
  - `ng build` sin errores; sin errores en consola

### 17 nov 2026 · Abrir y cerrar turno con un solo monto
- Pedido del usuario: abrir y cerrar turno escribiendo solo la cantidad (lo que hay o lo que se deja), sin contar por denominación.
- `AbrirTurno` (C1.3): un campo con `campoDinero`, atajo “Es justo el fondo asignado” y Enter para abrir. `CerrarTurno` (C10.4): “Efectivo que hay en el cajón” (arranca con el arqueo) y el fondo que se queda, también con `campoDinero`. Se quitaron las tablas y su CSS.
- Verificado como Ana Martínez:
  - abrir: el cursor queda en el campo; “1500” → “Sobran $500.00 respecto al fondo asignado ($1,000.00)” y $1,500.00; Enter abre el turno con fondo 1500
  - cerrar: esperado $1,500.00; “1450” → faltante −$50.00; fondo $500.00 → “A gerencia se entregan $950.00”; sin comentario → “No se puede cerrar todavía: Explica la diferencia.”; con comentario sale C-0412 (contado 1450, fondo 500)
  - `ng build` sin errores; sin errores en consola

### 19 nov 2026 · Logo y formas de pago de Configuración aplicados
- La rama se puso al día con `develop` (avance rápido: solo traía el backend del PR #10).
- Pendiente de solo frontend: el logo y las formas de pago de AD9 se guardaban pero nadie los usaba.
- `compartido/ajustes-documentos.ts`: `LOGO_NEGOCIO`, `rutaLogo`, `FORMAS_PAGO_CAJA` y `clabeLegible`; `ConfiguracionService.guardar` los actualiza. Logo en `MenuLateral`, `SistemaLayout`, `AccesoLayout`, `PortalMarca`, Mis equipos, Seguimiento, Factura y `OrdenCarta`. `Cobro` y `PagoMixto` filtran las formas apagadas y usan la cuenta de AD9.2.
- Verificado:
  - Verónica Castillo sube un logo de prueba y apaga “Tarjeta de débito / crédito” → “Cambios guardados en Negocio y marca, Cajas y pagos…”; el menú ya muestra el logo nuevo
  - el inicio de sesión y el portal (`/portal`) muestran el logo nuevo
  - Ana Martínez abre turno y cobra: métodos “Efectivo, Transferencia, Mixto” (sin tarjeta); transferencia “Cuenta SHURI · BBVA · CLABE 012 180 0012 3456 4821”; mixto arranca con Efectivo y Transferencia y “Agregar otro método” solo ofrece esos dos
  - `ng build` sin errores; sin errores en consola

### 22 nov 2026 · Preguntas de seguridad, notificaciones, impresos y QR, nombre y logo fijos
- Pedido del usuario: quitar de Configuración el logo y el nombre del negocio (solo los de SHURI); hacer lo que no tenía pantalla en Figma (“Ver todas las notificaciones”, impresos de entradas e historial y QR reales); y 2 preguntas de seguridad al iniciar sesión con sus vistas.
- **Configuración (AD9.1):** sin “Marca del negocio” ni “Nombre comercial”; se quitaron `LOGO_NEGOCIO`/`rutaLogo` y `negocio.logo` (el menú, el acceso, el portal y la hoja carta vuelven al logo fijo).
- **Notificaciones:** `NotificacionesComponent` en `sistema/notificaciones/`, ruta `notificaciones` para los 4 roles, `Notificacion.ruta` y el pie del panel.
- **Impresos:** tipos `entrada` e `historial` en `DocumentosService`; ticket de entrada; `HistorialCartaComponent`; `compartido/qr` (`generarQr` y `<app-qr>`); el papel de la vista de impresión con `@defer`.
- **Preguntas de seguridad:** `PREGUNTAS_SEGURIDAD`, `normalizarRespuesta`, `responderPreguntas`, `guardarPreguntas`, `preguntasDeSesion` en `AuthService`; pantallas `verificar` y `preguntas-seguridad`; sección en Mi perfil; la temporal de AD7.4 borra las preguntas; desbloquear solo pide la contraseña.
- Grafo 3: `OC` se usaba para OlvideContrasena y OrdenCarta; la hoja carta ahora es `OCA`.
- Verificado:
  - Ana Martínez: tras la contraseña sale “Confirma que eres tú” con sus 2 preguntas; “Max/Pepe” → “Alguna respuesta no coincide. Te quedan 2 intentos…”; “FIRULÁIS/pepe” → entra a su Inicio
  - campana → “Ver todas las notificaciones” → 4 avisos (3 sin leer) con filtros Todas, Sin leer, Pendientes, Listos e Informativos; “Abrir” en PED-0123 lleva a Inventario › Entradas y quedan 2 sin leer
  - ENT-0055 › Reimprimir comprobante → “ENTRADA DE MERCANCÍA · ENT-0055”, 5 productos, 108 piezas, total $10,759.00, crédito del proveedor
  - María Hernández › Historial › Imprimir → hoja carta con 8 movimientos y total pagado $2,738.00
  - QR: 6 códigos de prueba (v1 a v10, con ñ y acentos) leídos con OpenCV; el QR de la orden #1024 en pantalla se lee como `https://shuri.mx/portal/equipo/1024`; el ticket de V-00862 lleva el de la factura
  - Mi perfil: cambiar a “¿En qué ciudad naciste?” con contraseña mal → “La contraseña actual no es correcta.”; con la buena → “Preguntas guardadas…”
  - pantalla bloqueada: se desbloquea solo con la contraseña
  - `lortega`: temporal → crea contraseña → “Elige tus preguntas de seguridad” (ir a `/tecnico/inicio` lo regresa ahí) → al guardar entra a su Inicio
  - Verónica Castillo (con sus preguntas): Configuración › Negocio y marca sin subir logo ni nombre (“El nombre y el logo son siempre los de SHURI.”)
  - `ng build` sin errores (paquete inicial 499.9 kB); sin errores en consola

### 22 nov 2026 · Preguntas de seguridad iguales al backend
- Pedido del usuario: que el frontend coincida con el backend en las preguntas de seguridad.
- `AuthService`: `PREGUNTAS_SEGURIDAD` con las 6 claves y textos de `App\Support\SecurityQuestions`, `ClavePregunta`, `textoPregunta`; las cuentas guardan la clave. `iniciarRecuperacion` y `responderRecuperacion` (como `/auth/password/forgot` y `/answer`) reemplazan a `solicitarContrasenaTemporal`.
- `ElegirPreguntas`: el select usa las claves; aviso de que la pregunta 1 sirve para recuperar la contraseña.
- `OlvideContrasena`: paso nuevo “Contesta tu pregunta de seguridad”; acepta usuario o correo; “Entrar con mi contraseña temporal” llena el usuario aunque se haya escrito el correo.
- Verificado:
  - `amartinez@shuri.mx` → “¿Cómo se llamaba tu primera mascota?”; “Max” → “La respuesta no es correcta. Te quedan 2 intentos.”; “FIRULÁIS” → “Te enviamos una contraseña temporal a am•••••••@shuri.mx”; con la temporal de la consola entra a A.5
  - `lortega` → “No podemos recuperar esta cuenta en línea. Pide una contraseña temporal al administrador.”
  - Verónica Castillo: “Confirma que eres tú” muestra la pregunta de la mascota y la del mejor amigo(a); “firulais/Pepe” entra; Mi perfil › Cambiar preguntas lista las 6 del backend
  - `ng build` sin errores (paquete inicial 504.3 kB); sin errores en consola

### 22 nov 2026 · Una sola pregunta de seguridad y pregunta del cliente en el portal
- Pedido del usuario: si el backend guarda una sola pregunta, el frontend también; y terminar lo pendiente (pregunta del cliente en el portal y validar los grafos).
- `AuthService`: `Registro.pregunta` (una) en lugar de `preguntas`; `responderPregunta`, `guardarPregunta(clave, respuesta, actual)`, `preguntaDeSesion`, `Sesion.requierePregunta`. `enmascararCorreo` se exporta para el portal.
- `acceso/verificar-pregunta/` y `acceso/elegir-pregunta/` (antes en plural): un campo; `ElegirPregunta` acepta `guardarCon` para el portal. Ruta `pregunta-seguridad` (antes `preguntas-seguridad`). Mi perfil muestra “Pregunta de seguridad” y “Cambiar pregunta”.
- Portal: `PortalService.preguntaDelCliente`, `guardarPregunta`, `iniciarRecuperacion`, `responderRecuperacion` (reemplazan a `solicitarTemporal`); `portal/pregunta/` (`/portal/pregunta-seguridad`); P1.3 con el paso de la pregunta; P1.4 ofrece elegirla si no tiene; enlace “Pregunta de seguridad” en Mis equipos.
- Verificado:
  - Ana Martínez: “Confirma que eres tú” con una sola pregunta (“¿Cómo se llamaba tu primera mascota?”); “Max” → “La respuesta no coincide. Te quedan 2 intentos…”; “Firuláis” → su Inicio
  - Mi perfil: “Cambiar pregunta” → “¿En qué ciudad naciste?” con su contraseña → “Pregunta guardada…” y muestra la nueva
  - Portal: `maria.hdz@gmail.com` en “¿Olvidaste tu contraseña?” → su pregunta; “Rocky” → “Te quedan 2 intentos”; “firulais” → “Te enviamos una contraseña temporal a ma•••••••@gmail.com” (la temporal sale en la consola)
  - Portal: Laura entra con `P4R-8XK`, crea su contraseña y llega a “Pregunta de seguridad”; la guarda con su contraseña → “Pregunta guardada…”; desde Mis equipos › “Pregunta de seguridad” se abre con su pregunta actual
  - Los 3 grafos de Mermaid validados; `ng build` sin errores (paquete inicial 504.3 kB); sin errores en consola

### 22 nov 2026 · Pendientes de funcionalidad que no necesitan backend
- Pedido del usuario: hacer primero los pendientes de funcionalidad que no esperan a la API.
- **Permisos (AD7.3):** `AltaProducto` (`verCostos`, `editarPrecios`) e inventario del taller (columna Costo).
- **Nota de crédito y cambio por otro:** `NotaCredito`, `HistorialVentasService.notas`, `folioNota`, `notasUsables`; `Pago.nota`, `VentaRegistrada.nota`; `Cobro` (`aPagar`, “Usar NC-…”, folio); `DocumentosService.folioNota` usa el del historial; Ventas abre Punto de venta en el cambio; el corte cuenta solo lo cobrado.
- **Comisión de tarjeta:** `FORMAS_PAGO_CAJA.comisionTarjeta`, `Cobro.comision`, ticket y corte.
- **Cobros de entrega en Ventas:** `VentasComponent.cobrosDeEntrega`, `VentaRegistrada.orden`; el detalle no ofrece cancelar ni devolver.
- **AD9.6:** `AVISOS_CORREO` y `CorreosService`.
- **Calificaciones:** panel en `TallerReporteComponent`; 2 de prueba en `PortalService`.
- **Horario del chat:** `REGLAS_TALLER.chatAbre/chatCierra`, J9 y `enHorario`.
- **Carta poder:** `QuienRecoge` con cámara y `Orden.entrega.cartaPoder`.
- **Garantía:** `BancoService.clave`, `tiempoReparacion`, `tiempoGarantia`, `claveGarantia`.
- **Sin conexión:** cola en `DispositivosService` (`localStorage`) y relectura en `HistorialVentasService`.
- Verificado:
  - Ana Martínez: Inventario › Editar “Puerto USB-C Samsung S22 Ultra” sin costo ni margen y con el precio fijo (“Tu rol no puede cambiar precios…”)
  - Ventas (rango desde 1 oct): #0998, #1002, #1006, #1010, #0991 y #0986 como cobros de entrega; #1002 “Cobro de la entrega de la orden #1002…” sin cancelar ni devolver
  - V-00862: devolver 1 cargador en nota de crédito → “$261.00 en nota de crédito” y comprobante con NC-0007; en Punto de venta, María con funda + cargador ($450.00) → “Usar NC-0007 · saldo $261.00” → “Resta por cobrar $189.00”; con tarjeta “Cobra $195.62… (incluye 3.5 % de comisión, $6.62)”; en efectivo → V-00865 y el ticket dice “Pagado con nota NC-0007 $261.00”; el corte cuenta $189.00
  - V-00862: cambio por otro de un cable → Punto de venta con María y “Cambio por otro · … nota NC-0008…”
  - Verónica Castillo: Reportes › Taller › Calificaciones del portal: promedio 4.5 de 5 con #1002 (★★★★★) y #1006 (★★★★☆)
  - Entrega de equipo › Otra persona › foto de prueba → miniatura con “Foto de la carta poder adjunta · Cambiar · Quitar”
  - Sin conexión: V-00866 → “se sincroniza al reconectar”, guardada en `localStorage` y “Sin conexión · 1 por sincronizar”; al recargar con internet la cola se subió y se vació
  - No se probaron en pantalla el horario del chat en J9 ni el tiempo de garantía del técnico (sí compilan)

### 23 nov 2026 · Limpieza y rendimiento
- Pedido del usuario: seguir con los pendientes de limpieza y rendimiento.
- **Logo:** `assets/acceso/logo-shuri.png` a 256 px (1.2 MB → 36 KB), reducido con OpenCV.
- **Paquete inicial:** rutas de acceso con `loadComponent`; `@defer` en el panel de notificaciones (menú lateral y barra del jefe), “Salir con turno abierto” y la vista de impresión. 508.8 → 428.7 kB.
- **CSS:** presupuesto `anyComponentStyle` a 4 kB / 6 kB en `angular.json`; el build ya no muestra avisos.
- **Clientes de prueba:** las órdenes de Laura Medina, Raúl Ortiz, Andrés Vega y Pedro Núñez usan el teléfono del directorio; Pedro ya tiene correo.
- **Excel:** `compartido/excel.ts` (`descargarXlsx`, `crearXlsx`, `leerXlsx`); importar lee `.xlsx`; plantilla, errores, catálogo, estadísticas y los reportes del administrador bajan `.xlsx`; la bitácora (AD8) ofrece Excel (.xlsx), CSV y PDF. Se quitó la vista previa de Figma (`FILAS_XLSX`) y `descargarCsv`.
- Verificado:
  - un `.xlsx` generado con `crearXlsx`: ZIP válido (CRC correctos con `zipfile` de Python) y XML válido en sus 5 partes
  - un `.xlsx` como los de Excel (comprimido con deflate, `sharedStrings`, hoja “Productos” en otra ruta y una fila en blanco) en Inventario › importar: ACC-090 “Nuevo”, ACC-001 “Actualiza precio y 2 más”, fila 5 “Categoría no válida” y “Hoja “Productos””; al importar, “1 producto nuevo y 1 actualizado” y ACC-090 en el catálogo
  - el inicio de sesión carga aparte; el panel de notificaciones abre; “Reimprimir” en Ventas abre la vista de impresión; el logo nuevo carga (256 px)
  - `ng build` sin avisos (paquete inicial 428.7 kB); sin errores en consola
  - no se pudo abrir el `.xlsx` con Excel ni con `openpyxl` (la instalación quedó bloqueada)

### 30 nov 2026 · Rama al día con main y el backend completo en el equipo
- Pedido del usuario: revisar todo lo subido y dejar el sistema corriendo en su equipo con el backend completo; súper usuario con sus datos y correos en el log.
- En GitHub: la integración completa ya está en `develop` y `main` (PR #37 de Brisa, #38 docs de pruebas, #40 y #41 de Diana, v0.4.0 con 299 pruebas aprobadas). `feature/backend` trae 5 commits más (29–30 nov): correo por Brevo y seeders de producción con súper usuario, alta y estado real de las cajas, turno y caja preseleccionados, ícono de SHURI y el nombre del jefe en el chat del portal.
- Se unió `main` a esta rama (los 7 conflictos con la versión de `main`; la rama quedó idéntica a `main`) y después `feature/backend` (sin conflictos). El PR #32 quedó superado por la integración completa.
- Equipo local: `composer install`, `backend/.env` con el súper usuario `gael`, `MAIL_MAILER=log`, `migrate:fresh --seed` y `DemoUsersSeeder`.
- Verificado:
  - `gael` → código del log → `/administrador/inicio` (“Buenas noches, Gael”)
  - Usuarios y permisos lista los 6 usuarios de la base (gael como Super usuario); Catálogo y precios muestra los productos de `CatalogoProductosSeeder`
  - `ng build` sin errores; aviso de tamaño (paquete inicial 511.2 kB contra 500 kB); sin errores en consola

### 30 nov 2026 · Documentación y pruebas del frontend (rúbrica de la Unidad 4)
- Pedido del usuario: revisar en la rúbrica de la Unidad 4 qué documentación le toca como frontend y hacerla. **Sin commit ni push** (pedido del usuario).
- Según el plan de pruebas (§3, §7 y §11), a Félix le tocan: pruebas unitarias de Angular, pruebas E2E con Playwright y la revisión de diseño adaptativo (CP-UI-01). Se agregó el manual de usuario (criterio de la rúbrica sin responsable).
- **Unitarias (Jasmine + Karma):** 8 archivos `*.spec.ts` nuevos (token, errores e interceptor de la API, `AuthService`, pantalla de inicio de sesión, guards de `app.routes`, `PermisosService` y utilidades: formatos, reglas de contraseña, navegación, totales del POS, Excel y QR). **66 de 66** aprobadas; cobertura global de líneas 26.5 % y 70–100 % en las clases principales.
- **E2E:** `playwright.config.ts` (Chrome instalado), `e2e/apoyo.ts` (lee el código MFA y la contraseña temporal del log) y 4 archivos con CP-E2E-01, CP-E2E-02, CP-MFA-07, CP-SES-06, CP-REC-07, CP-SEG-11 y CP-E2E-03 (`test.fixme`). Script `npm run e2e`. La instalación de `@playwright/test` quedó bloqueada en el equipo: los 6 flujos se ejecutaron paso a paso en el navegador contra la API local y se verificaron en la base de datos.
- **CP-UI-01:** cajera, acceso y portal medidos en 360, 768, 1366 y 1920 px; solo el punto de venta a 360 px se desplaza 11 px.
- **Defectos nuevos:** BUG-24 (el enlace "Entrar con mi contraseña temporal" no llena el usuario) y BUG-25 (punto de venta a 360 px). Ambos de severidad baja y abiertos.
- **Documentos:** `docs/pruebas/pruebas-frontend.md` y `docs/manual-de-usuario.md` (nuevos); actualizados el plan de pruebas, los casos de prueba (103 de 107 aprobados), el registro de defectos (25), el índice de `docs/pruebas` y el README.

### 1 dic 2026 · Playwright instalado y E2E corriendo
- Pedido del usuario: instalar Playwright. **Sin commit ni push.**
- `@playwright/test` 1.49.1 en `devDependencies` (usa el Chrome instalado: no descarga navegadores).
- Ajustes a los scripts tras la primera corrida: etiqueta exacta de "Nueva contraseña", "Cerrar todas las demás" con cualquier número, esperar el modal de abrir turno, agregar con el botón "Agregar" cuando llega el resultado y esperar la respuesta de `POST /sales`.
- `php artisan serve` atiende una petición a la vez y las pruebas quedaban detrás de la cola de la pantalla anterior: `esperarApiLibre` en `e2e/apoyo.ts`, esperas de 30 s y 1 reintento en `playwright.config.ts`.
- Resultado sobre base recién sembrada: **9 de 9 aprobadas en 8.5 min, sin reintentos**; CP-E2E-03 sigue pendiente. Documentación actualizada (pruebas-frontend.md, casos, plan, índice y README: 388 pruebas automatizadas).

### 1 dic 2026 · Defectos de diseño del técnico y de Mi perfil
- Pedido del usuario: corregir tres defectos que reportó con capturas.
- **Línea del stepper (Banco de trabajo):** la línea entre etapas se pintaba encima del círculo siguiente. Ahora va de centro a centro con `z-index: 0` y el círculo (`.paso__marca`) con `z-index: 1`, así queda por detrás.
- **Doble barra de desplazamiento al subir una foto:** el `input type="file"` oculto (`.oculto`, `position: absolute`) no tenía un padre posicionado, así que se ubicaba respecto a la página y no lo recortaba el `main` que se desplaza. Al moverse las miniaturas estiraba el documento: salía una segunda barra y un espacio en blanco abajo. Arreglo de raíz: `.sistema__contenido` con `position: relative` (cubre todos los `.oculto` del sistema) y `.agregar` de `FotosOrden` también.
- **Pregunta secreta:** el `<select>` sin estilo se cambió por `SelectorPreguntaComponent` (`compartido/selector-pregunta`): 6 tarjetas con ícono (`assets/preguntas/`), radio a la derecha y estado elegido en el color primario; 2 columnas en escritorio y 1 en celular. Usa radios nativos (flechas del teclado y lector de pantalla) y funciona con `formControlName` o `[(valor)]`. Se usa en Mi perfil, Crea tu contraseña (personal) y Crear contraseña del portal. CP-REC-07 ahora elige la pregunta con `getByRole('radio')`.
- Verificado:
  - técnico con una orden en diagnóstico (OS-2026-00001): al subir una foto el documento queda en 768 px de alto (antes 769: segunda barra) y solo se desplaza el contenido; la línea pasa por detrás de los círculos
  - Mi perfil: elegir “¿En qué ciudad naciste?”, respuesta y contraseña → “Pregunta secreta guardada”; a 375 px una columna sin desbordarse
  - `ng build` sin errores (mismo aviso de tamaño, 511.2 kB); `ng test` 66 de 66
