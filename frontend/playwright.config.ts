/// <reference types="node" />
import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas end-to-end de SHURI (npm run e2e). Levantan la API de pruebas (puerto 8010, base shuri_e2e)
 * y el frontend con el entorno e2e (puerto 4300), y recorren los flujos en un navegador real.
 * En local se usa Microsoft Edge (ya instalado en Windows); en el CI, el Chromium de Playwright.
 */
const ci = !!process.env['CI'];

/**
 * Modo presentación (npm run e2e:ver): abre el navegador visible y hace una pausa entre cada acción
 * (clic, escritura) para que se pueda seguir lo que hace cada prueba. Al final abre el reporte.
 */
const verEnPantalla = process.argv.includes('--headed');
const pausaEntreAcciones = verEnPantalla ? 800 : 0;

/**
 * API de pruebas con el servidor de PHP y OPcache (sin él, cada petición vuelve a compilar Laravel y
 * una pantalla puede tardar más de 30 s). APP_ENV=e2e hace que Laravel lea backend/.env.e2e.
 * En Windows (XAMPP) OPcache viene sin cargar; en el CI ya está cargado y se usan 4 procesos.
 */
const servidorApi = [
  'php',
  ...(ci ? [] : ['-d', 'zend_extension=opcache']),
  '-d opcache.enable_cli=1 -d opcache.validate_timestamps=0',
  // Igual que `php artisan serve`: se arranca desde public/ (el script de Laravel busca ahí index.php)
  '-S 127.0.0.1:8010 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php',
].join(' ');

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  // Un reintento: una prueba que falla por lentitud del servidor de pruebas se repite; un error real falla las dos veces
  retries: 1,
  // `php artisan serve` atiende una petición a la vez: márgenes amplios para no fallar por lentitud
  // (en modo presentación se duplica, por las pausas entre acciones)
  timeout: verEnPantalla ? 240_000 : 120_000,
  expect: { timeout: 30_000 },
  reporter: ci ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4300',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'es-MX',
    timezoneId: 'America/Mexico_City',
  },
  projects: [
    // Primero se calienta la API (OPcache) para que ninguna prueba espere la primera compilación
    { name: 'calentar', testMatch: /calentar\.setup\.ts/ },
    {
      name: ci ? 'chromium' : 'edge',
      use: {
        ...devices['Desktop Chrome'],
        channel: ci ? undefined : 'msedge',
        launchOptions: { slowMo: pausaEntreAcciones },
      },
      dependencies: ['calentar'],
    },
  ],
  webServer: [
    {
      command: servidorApi,
      cwd: '../backend/public',
      env: { APP_ENV: 'e2e', PHP_CLI_SERVER_WORKERS: ci ? '4' : '1' },
      url: 'http://127.0.0.1:8010/api/v1/security-questions',
      reuseExistingServer: false,
      timeout: 240_000,
    },
    {
      command: 'npx ng serve --configuration e2e --port 4300',
      url: 'http://localhost:4300',
      reuseExistingServer: false,
      timeout: 240_000,
    },
  ],
});
