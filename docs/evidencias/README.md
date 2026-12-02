# Evidencias de funcionamiento en producción

Capturas de SHURI funcionando en https://shuri-six.vercel.app (frontend) y https://shuri-api.onrender.com (API). Las comprobaciones técnicas (HTTPS, CORS, encabezados, migraciones) están en [README §20.5](../../README.md#205-evidencias-de-funcionamiento).

## Capturas que van en esta carpeta

| Archivo | Qué debe verse |
|---|---|
| `01-login-https.png` | Pantalla de inicio de sesión con el candado de HTTPS en la barra del navegador. |
| `02-codigo-mfa.png` | Correo con el código MFA recibido (Brevo). |
| `03-inicio-por-rol.png` | Inicio del administrador o de la cajera con datos reales. |
| `04-orden-con-fotos.png` | Detalle de una orden con las fotos de recepción, vista por el técnico. |
| `05-cotizacion.png` | Pantalla "Cotizar orden" del jefe con el diagnóstico y las fotos. |
| `06-portal-cliente.png` | Portal del cliente con el seguimiento y el presupuesto. |
| `07-chat-foto-avance.png` | Chat del portal con una foto del avance enviada por el jefe. |
| `08-mis-sesiones.png` | *Mi perfil → Mis sesiones* con dos dispositivos (multisesión). |
| `09-bitacora.png` | Bitácora del administrador con acciones registradas. |
| `10-render-live.png` | Render: servicio `shuri-api` en estado **Live** y su pestaña Logs. |
| `11-vercel-deploy.png` | Vercel: despliegue de producción en estado **Ready**. |
| `12-github-actions.png` | Ejecución del CI en verde en la pestaña Actions. |

## Reglas
- Usar datos de prueba (por ejemplo "Ana López (prueba)"); no mostrar contraseñas, llaves ni correos personales completos.
- Formato PNG, nombre con el número y la descripción como en la tabla.
