# 🚀 Proceso de liberación (release) · SHURI

Cómo se versiona, se prepara, se publica y, si hace falta, se revierte una versión de SHURI.
Responsable de aprobar cada liberación: **Diana Ochoa** (líder del proyecto).

---

## 1. Versionado (SemVer)

Se usa **Versionado Semántico** `MAYOR.MENOR.PARCHE`:

| Parte | Cuándo sube | Ejemplo |
|---|---|---|
| **MAYOR** | Cambio que rompe la compatibilidad (API o base de datos incompatibles) o la entrega final | `1.0.0` |
| **MENOR** | Funcionalidades nuevas compatibles; normalmente una por sprint | `0.3.0` |
| **PARCHE** | Solo correcciones de errores | `0.3.1` |

- Mientras el sistema esté en desarrollo, las versiones son `0.x.y`. La entrega final será **`v1.0.0`**.
- Cada versión se marca con una **etiqueta (tag)** de Git sobre el commit de `main`: `v0.3.0`, `v1.0.0`…
- La primera etiqueta, `v0.1.0-sprint2`, se creó antes de adoptar SemVer completo; desde la `v0.2.0` se usa el formato estándar.
- Los cambios de cada versión se documentan en el [`CHANGELOG.md`](../../CHANGELOG.md).

## 2. Ramas y flujo de liberación

```mermaid
flowchart LR
    F["feature/*"] -- "PR aprobado por Diana" --> D["develop<br/>(staging)"]
    D -- "PR de liberación" --> M["main<br/>(producción)"]
    M -- "tag vX.Y.Z" --> R["GitHub Release"]
    M -. falla grave .-> H["hotfix/*"]
    H -- "PR" --> M
    H -- "PR" --> D
```

| Rama | Ambiente | Quién combina |
|---|---|---|
| `feature/*`, `fix/*`, `docs/*` | Local | El autor, por PR hacia `develop` |
| `develop` | **Staging**: pruebas E2E y revisión | Diana aprueba los PR |
| `main` | **Producción** | Diana, por el PR de liberación `develop` → `main` |
| `hotfix/*` | Corrección urgente de producción | Sale de `main` y se combina en `main` **y** en `develop` |

## 3. Checklist de liberación

Se copia en la descripción del PR `develop` → `main`:

```markdown
## Checklist de liberación vX.Y.Z
### Antes de combinar
- [ ] Todos los PR del sprint están combinados en `develop`.
- [ ] GitHub Actions en verde: backend (Pint + PHPUnit), frontend (build + Karma) y E2E (Playwright).
- [ ] `php artisan test` → 100 % aprobadas.
- [ ] `vendor/bin/pint --test` sin archivos con problemas de formato.
- [ ] `ng build` sin errores.
- [ ] `npm run e2e` → 100 % aprobadas.
- [ ] Se recorrió la [guía de prueba manual](../pruebas/guia-de-prueba-manual.md) (al menos el caso principal).
- [ ] Las migraciones nuevas son compatibles hacia atrás (solo agregan tablas o columnas); si alguna borra o renombra, hay respaldo previo.
- [ ] Si hay variables de entorno nuevas, ya están en Render y documentadas en el README §20.2.
- [ ] `php artisan migrate:fresh --seed` corre desde cero sin errores.
- [ ] Casos de prueba críticos y altos en ✅ (docs/pruebas/casos-de-prueba.md).
- [ ] Sin defectos abiertos de severidad crítica o alta.
- [ ] CHANGELOG.md actualizado con la nueva versión.
- [ ] README y documentación al día.
- [ ] Ningún secreto en el repositorio (.env fuera de Git).
- [ ] Respaldo de la base de datos de producción tomado.

### Después de combinar
- [ ] Etiqueta vX.Y.Z creada sobre el commit de main.
- [ ] GitHub Release publicado con las notas del CHANGELOG.
- [ ] Despliegue realizado y verificado (prueba de humo).
- [ ] Issues del sprint cerradas y milestone cerrado.
```

## 4. Pasos para liberar una versión

1. **Congelar `develop`**: no se combinan funcionalidades nuevas mientras se prepara la versión, solo correcciones.
2. **Actualizar el `CHANGELOG.md`**: mover lo de *Sin publicar* a la nueva versión, con fecha.
3. **Abrir el PR `develop` → `main`** con el título `release: vX.Y.Z` y el checklist del punto 3.
4. **Verificar** que GitHub Actions esté en verde y completar el checklist.
5. **Combinar** con *Create a merge commit*.
6. **Crear la etiqueta y el Release**: en GitHub, *Releases → Draft a new release → Choose a tag* → `vX.Y.Z` sobre `main`, con las notas del CHANGELOG.
7. **Desplegar** (punto 5) y hacer la **prueba de humo** (punto 6).

## 5. Estrategia de despliegue

| Componente | Plataforma | Dirección | Cómo se publica |
|---|---|---|---|
| Frontend (Angular) | **Vercel** (HTTPS automático) | https://shuri-six.vercel.app | `cd frontend` → `npx vercel --prod` |
| Backend (Laravel API) | **Render**, imagen Docker (HTTPS automático) | https://shuri-api.onrender.com/api/v1 | Render → **shuri-api → Manual Deploy → Deploy latest commit** |
| Base de datos | **Aiven** MySQL 8 con SSL | — | Las migraciones pendientes corren solas al arrancar la API |
| Correo | **Brevo** (API HTTP) | — | `MAIL_MAILER=brevo`; el plan gratuito de Render bloquea los puertos SMTP |

El repositorio está en la cuenta de la líder, así que Render y Vercel **no reciben el aviso automático** de cada push: cada liberación se publica a mano con estos pasos.

**Pasos del despliegue:**

1. **Backend primero**, para que la API nueva exista cuando el frontend la use. En Render → **Manual Deploy → Deploy latest commit** (o *Deploy a specific commit* con el commit del tag). Al arrancar, [`docker/start.sh`](../../backend/docker/start.sh) guarda la configuración en caché y corre `php artisan migrate --force` en Aiven. Esperar a que diga **Live** y revisar **Logs**.
2. **Frontend después:**
   ```bash
   cd frontend
   npx vercel --prod
   ```
   Recargar con Ctrl + F5 para ver la versión nueva.

**Variables de entorno:** se configuran en el panel de Render (`APP_KEY`, `DB_*`, `DB_SSL_CA_CERT`, `BREVO_API_KEY`, `MAIL_FROM_ADDRESS`, `FRONTEND_URL`, `APP_ENV=production`, `APP_DEBUG=false`), detalladas en el README §20.2. **Nunca** se suben al repositorio.

**Estrategia:** despliegue manual desde `main` (cada liberación etiquetada) con **migraciones hacia adelante y compatibles hacia atrás** (agregan, no borran): una API anterior sigue funcionando con la base nueva. Ventana fuera del horario del taller o avisando al personal, porque el plan gratuito de Render reinicia el servicio.

## 6. Prueba de humo (después de cada despliegue)

| # | Verificación | Resultado esperado |
|---|---|---|
| 1 | Abrir https://shuri-six.vercel.app | Carga el login con candado de HTTPS |
| 2 | `GET https://shuri-api.onrender.com/api/v1/security-questions` | 200 con las preguntas de seguridad (la primera petición tarda ~1 min si Render estaba dormido) |
| 3 | Iniciar sesión con el súper usuario | Llega el código MFA por correo (Brevo) y entra a su inicio |
| 4 | Abrir un módulo de cada rol y el portal `/portal` | Sin errores en la consola del navegador |
| 5 | Recargar una ruta interna (`/cajera/punto-de-venta`) | No da 404 |
| 6 | Render → **Logs** | Sin errores 500 nuevos |

Si alguna falla, se aplica el **plan de reversión**.

## 7. Plan de reversión (rollback)

| Situación | Acción |
|---|---|
| **El frontend nuevo falla** | Vercel → *Deployments* → despliegue anterior → **Promote to Production**, o `npx vercel ls` y `npx vercel rollback <url-anterior>`. Tarda segundos y no afecta la base de datos. |
| **El backend nuevo falla sin cambios en la BD** | Render → **shuri-api → Deploys** → en el último que funcionaba, **Rollback** (vuelve a esa imagen sin reconstruir), o `git revert` del merge en `main` y Manual Deploy. |
| **El backend falla con migraciones nuevas** | 1. `php artisan migrate:rollback --step=N --env=aiven` desde una computadora del equipo (las N migraciones de la versión). 2. Rollback en Render. 3. Si hubo pérdida de datos, restaurar el **respaldo tomado antes de liberar**: `mysql --ssl-ca=ca.pem -h <DB_HOST> -P <DB_PORT> -u avnadmin -p defaultdb < respaldo-vX.Y.Z.sql`. |
| **Error crítico que no se puede revertir rápido** | Activar el modo mantenimiento (`php artisan down`), crear `hotfix/descripcion` desde `main`, corregir, y liberar una versión de parche (`vX.Y.Z+1`). |

**Reglas para que la reversión sea posible:**
- Cada migración tiene su método `down()`.
- Se toma un respaldo de la base de datos de producción **antes** de cada liberación:
  ```bash
  mysqldump --ssl-ca=ca.pem -h <DB_HOST> -P <DB_PORT> -u avnadmin -p defaultdb > respaldo-vX.Y.Z.sql
  ```
- Después de una reversión, el defecto se registra en el [registro de defectos](../pruebas/registro-de-defectos.md), se corrige en `hotfix/*` con una prueba automática y se libera un parche.
- Las etiquetas nunca se borran ni se mueven: siempre se puede regresar a cualquier versión.

## 8. Versiones publicadas

Ver el [`CHANGELOG.md`](../../CHANGELOG.md) y la sección **Releases** del repositorio.
