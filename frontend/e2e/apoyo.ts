import { APIRequestContext, Page, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** API local (backend/README.md: php artisan serve --port=8000). */
export const API = process.env['E2E_API'] ?? 'http://localhost:8000/api/v1';

/** Con MAIL_MAILER=log, los correos (código MFA, contraseña temporal) quedan en este archivo. */
const LOG = process.env['E2E_LOG'] ?? resolve(__dirname, '../../backend/storage/logs/laravel.log');

/** Contraseña de los usuarios de prueba (database/seeders/Pruebas/DemoUsersSeeder.php). */
export const CONTRASENA_PRUEBA = 'password';

const textoDelLog = () => readFileSync(LOG, 'utf8').replace(/<[^>]+>/g, ' ');
const ultimo = (re: RegExp) => [...textoDelLog().matchAll(re)].pop()?.[1] ?? null;

const RE_CODIGO = /Usa este c(?:ó|=C3=B3)digo[^0-9]*?(\d{6})/g;
const RE_TEMPORAL = /Contrase(?:ñ|=C3=B1)a temporal\s+([A-Za-z0-9-]{6,})/g;

/** Espera a que el log tenga un valor nuevo (distinto al de antes de la acción). */
async function esperarNuevo(re: RegExp, anterior: string | null): Promise<string> {
  for (let i = 0; i < 40; i++) {
    const valor = ultimo(re);
    if (valor && valor !== anterior) return valor;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('No llegó el correo al log (¿MAIL_MAILER=log?)');
}

export const ultimoCodigo = () => ultimo(RE_CODIGO);
export const esperarCodigo = (anterior: string | null) => esperarNuevo(RE_CODIGO, anterior);
export const ultimaTemporal = () => ultimo(RE_TEMPORAL);
export const esperarTemporal = (anterior: string | null) => esperarNuevo(RE_TEMPORAL, anterior);

/**
 * `php artisan serve` atiende una petición a la vez: al terminar una prueba pueden quedar en cola las
 * peticiones de la pantalla anterior (inicio, notificaciones). Esta consulta ligera espera su turno,
 * así la prueba empieza con la API libre.
 */
export async function esperarApiLibre(request: APIRequestContext): Promise<void> {
  const r = await request.get(`${API}/security-questions`, { headers: { Accept: 'application/json' }, timeout: 90_000 });
  expect(r.ok()).toBeTruthy();
}

/** A.1 + A.1b: usuario y contraseña, después el código que llegó "por correo". */
export async function iniciarSesion(page: Page, usuario: string, contrasena = CONTRASENA_PRUEBA): Promise<void> {
  await esperarApiLibre(page.request);
  const antes = ultimoCodigo();
  await page.goto('/iniciar-sesion');
  await page.getByLabel('Usuario').fill(usuario);
  await page.getByLabel('Contraseña', { exact: true }).fill(contrasena);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.getByText('Revisa tu correo')).toBeVisible();
  await page.locator('#codigo').fill(await esperarCodigo(antes));
  await page.getByRole('button', { name: 'Verificar y entrar' }).click();
}

/** Token de la sesión del personal guardado por el frontend (para revisar datos en la API). */
export async function tokenDe(page: Page): Promise<string> {
  return page.evaluate(() => localStorage.getItem('shuri.token') ?? sessionStorage.getItem('shuri.token') ?? '');
}

/** Sesión del personal directo contra la API, como si fuera otro equipo. */
export async function sesionPorApi(request: APIRequestContext, usuario: string, contrasena = CONTRASENA_PRUEBA): Promise<string> {
  const antes = ultimoCodigo();
  const login = await request.post(`${API}/auth/login`, { data: { login: usuario, password: contrasena }, headers: { Accept: 'application/json' } });
  expect(login.ok()).toBeTruthy();
  const { challenge_id } = await login.json();
  const verifica = await request.post(`${API}/auth/2fa/verify`, {
    data: { challenge_id, code: await esperarCodigo(antes) },
    headers: { Accept: 'application/json' },
  });
  expect(verifica.ok()).toBeTruthy();
  return (await verifica.json()).token;
}
