# 🧪 Pruebas · SHURI

Documentación de calidad del sistema SHURI (Laravel 10 + Angular 17 + MySQL 8): qué se prueba, cómo, con qué herramientas, quién es responsable y cuándo una entrega se considera aceptada.

| Documento | Contenido |
|---|---|
| [Plan de pruebas](plan-de-pruebas.md) | Objetivos, alcance, tipos de prueba, herramientas, ambientes, criterios de entrada, salida y aceptación, responsables, gestión de defectos, calendario y riesgos |
| [Casos de prueba](casos-de-prueba.md) | Casos con ID, precondiciones, pasos, resultado esperado y obtenido, estado y prueba automática; trazabilidad a los requisitos y pruebas manuales por rol |
| [Pruebas de seguridad](pruebas-de-seguridad.md) | Controles organizados según OWASP: autenticación, MFA, sesiones, autorización, inyección, XSS, CSRF, datos sensibles y auditoría |
| [Registro de defectos](registro-de-defectos.md) | Defectos encontrados, con severidad, pasos para reproducir, causa, resolución, prueba que los cubre y estado |
| [Pruebas del frontend](pruebas-frontend.md) | Pruebas unitarias de Angular (Jasmine + Karma) con cobertura, pruebas E2E con Playwright y su ejecución, y revisión de diseño adaptativo (CP-UI-01) |
| [Guía de prueba manual](guia-de-prueba-manual.md) | Recorrido completo de una reparación con todos los roles, en local y en producción |
| [Manual de usuario](../manual-de-usuario.md) | Cómo entrar, credenciales de prueba y los flujos principales de cada rol y del portal |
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
| 30 nov 2026 | `ng test --watch=false --browsers=ChromeHeadless --code-coverage` · Félix | ✅ **66 de 66** · líneas 26.5 % global; 70–100 % en token, errores, interceptor, permisos, navegación, QR y Excel |
| 1 dic 2026 | `npx playwright test` contra la API local (CP-E2E-01, CP-E2E-02, CP-MFA-07, CP-SES-06, CP-REC-07, CP-SEG-11) · Félix | ✅ **9 de 9** en 8.5 min; CP-E2E-03 pendiente |
| 30 nov 2026 | CP-UI-01 en 360, 768, 1366 y 1920 px · Félix | ✅ con BUG-25 (punto de venta a 360 px) |
| 1 dic 2026 | Guía de prueba manual en producción (Vercel + Render + Aiven) · Brisa | ✅ Flujo completo; 13 defectos encontrados y corregidos (BUG-26 a BUG-38) |
| 1 dic 2026 | `vendor/bin/pint --test` · Brisa | ✅ Sin archivos con problemas de formato (BUG-22 cerrado); ahora corre en el CI |
| 1 dic 2026 | `php artisan test` después del formato con Pint · Brisa | ✅ **329 pruebas aprobadas · 1,869 verificaciones** |
| 1 dic 2026 | `npm run e2e` con base propia `shuri_e2e` (E2E-01 a E2E-13) · Brisa | ✅ **16 de 16** en 6 min; también corre en el CI |
| 1 dic 2026 | `npm run test:cobertura` después de unir `develop` con `feature/backend` · Brisa | ✅ **121 de 121** (66 de Félix + 55 de Brisa) · cobertura 28.2 % de líneas |
| 1 dic 2026 | `npm run e2e` con la suite unida (E2E-01 a E2E-15, incluye CP-E2E-02 y CP-SES-06 de Félix) · Brisa | ✅ **18 de 18** |
