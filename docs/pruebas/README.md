# 🧪 Pruebas · SHURI

Documentación de calidad del sistema SHURI (Laravel 10 + Angular 17 + MySQL 8): qué se prueba, cómo, con qué herramientas, quién es responsable y cuándo una entrega se considera aceptada.

| Documento | Contenido |
|---|---|
| [Plan de pruebas](plan-de-pruebas.md) | Objetivos, alcance, tipos de prueba, herramientas, ambientes, criterios de entrada, salida y aceptación, responsables, gestión de defectos, calendario y riesgos |
| [Casos de prueba](casos-de-prueba.md) | Casos con ID, precondiciones, pasos, resultado esperado y obtenido, estado y prueba automática; trazabilidad a los requisitos y pruebas manuales por rol |
| [Pruebas de seguridad](pruebas-de-seguridad.md) | Controles organizados según OWASP: autenticación, MFA, sesiones, autorización, inyección, XSS, CSRF, datos sensibles y auditoría |
| [Registro de defectos](registro-de-defectos.md) | Defectos encontrados, con severidad, pasos para reproducir, causa, resolución, prueba que los cubre y estado |

Las pruebas automáticas corren en cada Pull Request con **GitHub Actions** ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)); cada ejecución queda en la pestaña [Actions](https://github.com/dianaaochoa/SHURI-Sistema-Gestion/actions).

## Resultados

| Fecha | Ejecución | Resultado |
|---|---|---|
| 24 nov 2026 | `php artisan test` (local, MySQL 8) · Brisa | ✅ 313 pruebas aprobadas · 1,775 verificaciones |
| 24 nov 2026 | `ng test --watch=false --browsers=ChromeHeadless` · Brisa | ✅ 1 de 1 |
| 24 nov 2026 | `ng build` · Brisa | ✅ Compila (aviso: paquete inicial de 598 kB, presupuesto de 500 kB) |
| 29 nov 2026 | `php artisan test` sobre la integración de la Unidad 4 · Diana | ✅ **313 pruebas aprobadas · 1,775 verificaciones** |
| 29 nov 2026 | `ng test --watch=false --browsers=ChromeHeadless` · Diana | ✅ 1 de 1 |
| 29 nov 2026 | `ng build` · Diana | ✅ Compila sin errores (aviso: paquete inicial de 510.7 kB tras la limpieza de Félix; ver BUG-23) |
| 29 nov 2026 | `php artisan migrate:fresh --seed` · Diana | ✅ Sin errores |
