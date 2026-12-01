import { defineConfig } from '@playwright/test';

/**
 * Pruebas E2E (docs/pruebas/plan-de-pruebas.md §3): frontend + API + BD desde el navegador.
 *
 * Antes de correrlas:
 *   1. Base limpia:  cd backend && php artisan migrate:fresh --seed
 *                    php artisan db:seed --class="Database\Seeders\Pruebas\DemoUsersSeeder"
 *   2. Con MAIL_MAILER=log en backend/.env (los códigos MFA se leen de storage/logs/laravel.log).
 *   3. API y frontend corriendo:  php artisan serve --port=8000  ·  npm start
 *
 * Correr:  npx playwright test            (usa el Chrome instalado: no descarga navegadores)
 * Reporte: npx playwright show-report
 */
export default defineConfig({
  testDir: './e2e',
  // Las pruebas comparten la misma base y los mismos usuarios: una a la vez.
  workers: 1,
  fullyParallel: false,
  // Un reintento por si el servidor local se atrasa (no oculta fallas reales: el reporte marca la prueba como "flaky").
  retries: 1,
  // `php artisan serve` atiende una petición a la vez: en Windows el login (bcrypt + correo al log) puede tardar.
  timeout: 120_000,
  expect: { timeout: 30_000 },
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL: process.env['E2E_URL'] ?? 'http://localhost:4200',
    channel: 'chrome',
    locale: 'es-MX',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
