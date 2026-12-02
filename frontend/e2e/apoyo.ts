import { Page, expect } from '@playwright/test';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Datos del seeder backend/database/seeders/Pruebas/E2eSeeder.php */
export const CONTRASENA = 'Shuri2026!';
export const CONTRASENA_CLIENTE = 'Cliente2026!';
export const RESPUESTA = 'firulais';

/** Con MAIL_MAILER=log, los correos que manda la API quedan en el log de Laravel. */
const LOG = join(__dirname, '..', '..', 'backend', 'storage', 'logs', 'laravel.log');

/** Posición actual del log: se lee solo lo que se escriba después. */
export function marcaDelLog(): number {
  return existsSync(LOG) ? statSync(LOG).size : 0;
}

/** Correos escritos en el log desde `marca`, ya sin la codificación quoted-printable. */
function correosDesde(marca: number): string {
  if (!existsSync(LOG)) return '';
  const texto = readFileSync(LOG).subarray(marca).toString('utf8');
  return texto.replace(/=\r?\n/g, '').replace(/=3D/g, '=');
}

/** Espera el correo y devuelve lo que capture el patrón (el código MFA o la contraseña temporal). */
export async function leerDelCorreo(marca: number, patron: RegExp): Promise<string> {
  let encontrado = '';
  await expect
    .poll(
      () => {
        const coincidencias = [...correosDesde(marca).matchAll(new RegExp(patron.source, 'g'))];
        encontrado = coincidencias.at(-1)?.[1] ?? '';
        return encontrado;
      },
      { message: 'El correo no llegó al log de la API', timeout: 20_000 },
    )
    .not.toBe('');
  return encontrado;
}

/** Código MFA: el número grande de 6 dígitos de la plantilla two-factor-code. */
export const CODIGO_MFA = /letter-spacing:8px;[^>]*>(\d{6})</;
/** Contraseña temporal: va en letra monoespaciada en la plantilla temporary-password. */
export const CONTRASENA_TEMPORAL = /monospace;">([A-Za-z0-9]{8,})</;

/** Inicio de sesión del personal (sin MFA). */
export async function iniciarSesion(page: Page, usuario: string, contrasena = CONTRASENA): Promise<void> {
  await page.goto('/iniciar-sesion');
  await page.locator('#usuario').fill(usuario);
  await page.locator('#contrasena').fill(contrasena);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
}

/** Inicia sesión y espera a llegar a su inicio (antes de abrir otra pantalla). */
export async function entrarComo(page: Page, usuario: string): Promise<void> {
  await iniciarSesion(page, usuario);
  await expect(page).toHaveURL(/\/(administrador|cajera|jefe|tecnico)\/inicio$/);
}

/** Cierra la sesión borrando lo que guarda el navegador (token y sesión). */
export async function salir(page: Page): Promise<void> {
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
}
