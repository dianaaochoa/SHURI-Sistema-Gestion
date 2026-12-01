# Proceso de liberación (release)

Cómo se publica una versión nueva de SHURI: numeración, revisión previa, despliegue y qué hacer si algo sale mal.

| Rol | Persona | Responsabilidad en una liberación |
|---|---|---|
| Líder / dueña del repositorio | Diana Ochoa | Aprueba el PR a `main`, crea el tag y el *Release* en GitHub |
| Backend y base de datos | Brisa Luna | Migraciones, despliegue de la API en Render y verificación de la base en Aiven |
| Frontend | Félix Gael | Build y despliegue del frontend en Vercel |

---

## 1. Versionado

SHURI usa **Versionado Semántico** (`vMAYOR.MENOR.PARCHE`), con un tag de Git por versión:

| Cambio | Se sube | Ejemplo |
|---|---|---|
| Rompe algo que ya existía: cambia la API de forma incompatible o requiere rehacer datos | **MAYOR** | `v1.4.2 → v2.0.0` |
| Funcionalidad nueva que no rompe lo anterior | **MENOR** | `v1.0.0 → v1.1.0` |
| Corrección de errores sin funcionalidad nueva | **PARCHE** | `v1.1.0 → v1.1.1` |

- Cada versión tiene su sección en [`CHANGELOG.md`](../../CHANGELOG.md) con *Agregado*, *Cambiado*, *Corregido* y *Seguridad*.
- Mientras se trabaja, los cambios se anotan en **[Sin liberar]**; al liberar, esa sección toma el número y la fecha.
- A partir de `v1.0.0`, los tags se crean **solo sobre `main`**. Las versiones anteriores se etiquetan en el commit donde se terminaron (las dos primeras ya están en `main`; `v0.4.0` llega a `main` con el PR de `v1.0.0`).

| Versión | Fecha | Commit | Contenido |
|---|---|---|---|
| `v0.1.0-sprint2` | 2026-10-20 | `db037e6` | Documentación, prototipo y modelo de datos |
| `v0.2.0` | 2026-11-09 | `dc33064` | Autenticación y pantallas de cajera y jefe (PR #6, #7) |
| `v0.3.0` | 2026-11-17 | `d15a392` | Backend completo y pantallas de todos los roles (PR #9, #10) |
| `v0.4.0` | 2026-11-24 | `1145060` | Integración con la API, CI y documentación de pruebas |
| `v1.0.0` | 2026-12-01 | _al combinar en `main`_ | Primera versión en producción |

---

## 2. Flujo de ramas hasta producción

```mermaid
flowchart LR
    F["feature/*<br/>fix/*"] -- "PR + CI verde<br/>+ 1 aprobación" --> D["develop"]
    D -- "PR de liberación<br/>(checklist)" --> M["main"]
    M -- "tag vX.Y.Z" --> R["Release en GitHub"]
    M -- "Manual Deploy" --> API["Render · API"]
    M -- "npx vercel --prod" --> WEB["Vercel · Frontend"]
    H["hotfix/*"] -. "corrección urgente" .-> M
    H -. "se regresa a" .-> D
```

- **Funcionalidades** (`feature/*`) y **correcciones** (`fix/*`) entran a `develop` por Pull Request, con el CI en verde y una aprobación ([README §12](../../README.md#-12-flujo-de-trabajo-workflow)).
- **Liberación**: un PR de `develop` hacia `main` titulado `release: vX.Y.Z`, con el checklist de la sección 3 en la descripción.
- **Corrección urgente en producción**: rama `hotfix/descripcion` desde `main`, PR a `main` (sube el PARCHE) y después se combina de regreso en `develop`.

---

## 3. Checklist de liberación

Se copia en la descripción del PR `release: vX.Y.Z` y se marca antes de combinar.

**Antes de combinar en `main`**
- [ ] El CI está en verde: pruebas del backend con MySQL, build y pruebas del frontend.
- [ ] `php artisan test` pasa completo en local.
- [ ] `npx ng build --configuration production` compila sin errores.
- [ ] Se recorrió la [guía de prueba manual](../pruebas/guia-de-prueba-manual.md) (al menos el caso principal de la sección 3).
- [ ] `CHANGELOG.md`: la sección **[Sin liberar]** pasó a `[X.Y.Z] · fecha`.
- [ ] Las migraciones nuevas son **compatibles hacia atrás** (solo agregan tablas o columnas). Si alguna borra o renombra, hay respaldo previo (sección 5.3).
- [ ] No hay secretos en el diff (`.env`, contraseñas, llaves, certificados).
- [ ] Si hay variables de entorno nuevas, ya están capturadas en Render y documentadas en [README §20.2](../../README.md#202-variables-de-entorno-de-producción).
- [ ] El registro de defectos tiene los bugs corregidos con su estado.

**Después de combinar**
- [ ] Tag y Release creados (sección 4.1).
- [ ] Backend desplegado y verificado (sección 4.2).
- [ ] Frontend desplegado y verificado (sección 4.3).
- [ ] Prueba rápida en producción (sección 4.4).

---

## 4. Pasos de la liberación

### 4.1 Tag y Release en GitHub
```bash
git checkout main
git pull origin main
git tag -a v1.0.0 -m "SHURI v1.0.0: primera version en produccion"
git push origin v1.0.0
```
En GitHub → **Releases → Draft a new release**: elegir el tag y pegar la sección del CHANGELOG como descripción.

### 4.2 Backend (Render)
1. En Render → **shuri-api → Manual Deploy → Deploy latest commit** (o *Deploy a specific commit* con el commit del tag).
2. Al arrancar, `docker/start.sh` corre `php artisan migrate --force`: las migraciones pendientes se aplican solas en Aiven.
3. Esperar a que el deploy diga **Live** y revisar la pestaña **Logs** (sin errores).
4. Verificar: `https://shuri-api.onrender.com/api/v1/security-questions` responde JSON (HTTP 200).

### 4.3 Frontend (Vercel)
Siempre **después** del backend, para que el frontend no llame rutas que todavía no existen:
```bash
cd frontend
npx vercel --prod
```
Verificar que `https://shuri-six.vercel.app` cargue y que, recargando con Ctrl + F5, se vea la versión nueva.

### 4.4 Prueba rápida en producción (*smoke test*)
| # | Prueba | Esperado |
|---|---|---|
| 1 | Iniciar sesión con el Super usuario | Llega el código MFA y entra a su inicio |
| 2 | Abrir **Órdenes de servicio** | Carga la lista sin errores |
| 3 | Abrir el **portal** `/portal` | Carga la pantalla de acceso |
| 4 | Recargar una ruta interna (`/cajera/punto-de-venta`) | No da 404 |
| 5 | Render → Logs | Sin errores 500 en los últimos minutos |

---

## 5. Plan de reversa (rollback)

Si después de liberar algo falla en producción:

### 5.1 API (Render)
**Render → shuri-api → Deploys**: en el último deploy que funcionaba, botón **Rollback**. Render vuelve a esa imagen en un par de minutos, sin reconstruir.

### 5.2 Frontend (Vercel)
```bash
cd frontend
npx vercel ls                   # lista de despliegues, el más reciente primero
npx vercel rollback <url-del-despliegue-anterior>
```
O en el panel de Vercel → **Deployments** → despliegue anterior → **Promote to Production**.

### 5.3 Base de datos (Aiven)
- Las migraciones se escriben **compatibles hacia atrás** (agregan, no borran), así que una API anterior sigue funcionando con la base nueva: normalmente **no hay que tocar la base**.
- Antes de liberar una migración que borra o cambia datos, se hace un respaldo desde una computadora del equipo:
  ```bash
  mysqldump --ssl-ca=ca.pem -h <DB_HOST> -P <DB_PORT> -u avnadmin -p defaultdb > respaldo-vX.Y.Z.sql
  ```
- Para regresar la base a ese respaldo: `mysql --ssl-ca=ca.pem -h <DB_HOST> -P <DB_PORT> -u avnadmin -p defaultdb < respaldo-vX.Y.Z.sql`.
- Una migración puntual se puede revertir con `php artisan migrate:rollback --step=1 --env=aiven` (usa el método `down()` de la migración).

### 5.4 Después de la reversa
1. Registrar el defecto en [`registro-de-defectos.md`](../pruebas/registro-de-defectos.md) con su severidad.
2. Corregir en una rama `hotfix/*`, con una prueba automática que lo cubra.
3. Liberar un PARCHE (`vX.Y.Z+1`) con este mismo proceso.

---

## 6. Estrategia de despliegue

| Aspecto | Decisión |
|---|---|
| Orden | Primero backend (con migraciones), después frontend. |
| Migraciones | Automáticas al arrancar la API (`migrate --force`), compatibles hacia atrás. |
| Ventana | Fuera del horario del taller, o avisando al personal, porque el plan gratuito de Render reinicia el servicio. |
| Verificación | *Smoke test* de la sección 4.4 y revisión de logs. |
| Reversa | Botón Rollback de Render y Vercel (minutos); respaldo de la base solo si la migración no es compatible. |
