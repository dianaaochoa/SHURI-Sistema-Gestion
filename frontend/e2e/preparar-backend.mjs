/**
 * Prepara la API para las pruebas end-to-end (se corre antes de Playwright con `npm run e2e`):
 *  1. Escribe backend/.env.e2e (ignorado por Git) con la base `shuri_e2e`, correo en el log y CORS para :4300.
 *  2. Crea la base si no existe.
 *  3. La recrea desde cero con el seeder E2eSeeder (cuentas de cada rol, cliente con orden y productos).
 *
 * Los datos de conexión salen de backend/.env (local) o de las variables E2E_DB_* (CI).
 */
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const backend = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'backend');

const leerEnv = (archivo) =>
  existsSync(archivo)
    ? Object.fromEntries(
        readFileSync(archivo, 'utf8')
          .split(/\r?\n/)
          .filter((l) => /^[A-Z0-9_]+=/.test(l))
          .map((l) => {
            const i = l.indexOf('=');
            return [l.slice(0, i), l.slice(i + 1).replace(/^"(.*)"$/, '$1')];
          }),
      )
    : {};

const local = leerEnv(join(backend, '.env'));
const db = {
  host: process.env.E2E_DB_HOST ?? local.DB_HOST ?? '127.0.0.1',
  port: process.env.E2E_DB_PORT ?? local.DB_PORT ?? '3306',
  user: process.env.E2E_DB_USERNAME ?? local.DB_USERNAME ?? 'root',
  pass: process.env.E2E_DB_PASSWORD ?? local.DB_PASSWORD ?? '',
  name: process.env.E2E_DB_DATABASE ?? 'shuri_e2e',
};

const valores = {
  APP_NAME: 'SHURI',
  APP_ENV: 'e2e',
  APP_KEY: `base64:${randomBytes(32).toString('base64')}`,
  APP_DEBUG: 'true',
  APP_URL: 'http://localhost:8010',
  APP_TIMEZONE: 'America/Mexico_City',
  FRONTEND_URL: 'http://localhost:4300',
  PORTAL_URL: 'http://localhost:4300/portal',
  STAFF_LOGIN_URL: 'http://localhost:4300/iniciar-sesion',
  LOG_CHANNEL: 'single',
  LOG_LEVEL: 'debug',
  DB_CONNECTION: 'mysql',
  DB_HOST: db.host,
  DB_PORT: db.port,
  DB_DATABASE: db.name,
  DB_USERNAME: db.user,
  DB_PASSWORD: db.pass,
  DB_TIMEZONE: '-06:00',
  // Sin caché compartida: el límite de intentos por minuto no estorba entre pruebas
  CACHE_DRIVER: 'array',
  SESSION_DRIVER: 'array',
  QUEUE_CONNECTION: 'sync',
  // Los correos (código MFA, contraseña temporal) se escriben en storage/logs/laravel.log
  MAIL_MAILER: 'log',
  MAIL_FROM_ADDRESS: 'pruebas@shuri.test',
  MAIL_FROM_NAME: 'SHURI Pruebas',
};
writeFileSync(
  join(backend, '.env.e2e'),
  Object.entries(valores)
    .map(([k, v]) => `${k}="${v}"`)
    .join('\n') + '\n',
);

const php = (args) => execFileSync('php', args, { cwd: backend, stdio: 'inherit' });

php([
  '-r',
  `$p = new PDO("mysql:host=${db.host};port=${db.port}", ${JSON.stringify(db.user)}, ${JSON.stringify(db.pass)}); $p->exec("CREATE DATABASE IF NOT EXISTS \`${db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");`,
]);
php(['artisan', 'config:clear']);
php(['artisan', 'migrate:fresh', '--env=e2e', '--force', '--seed', '--seeder=Database\\Seeders\\Pruebas\\E2eSeeder']);

console.log(`\nAPI de pruebas lista: base ${db.name}, cuentas e2e.* con la contraseña del E2eSeeder.\n`);
