import { expect, test } from '@playwright/test';
import { CODIGO_MFA, CONTRASENA, iniciarSesion, leerDelCorreo, marcaDelLog } from './apoyo';

/** E2E-01 a E2E-04 · Inicio de sesión del personal: un solo login, cada rol a su inicio, MFA y bloqueo. */
test.describe('Acceso del personal', () => {
  for (const [usuario, inicio] of [
    ['e2e.admin', '/administrador/inicio'],
    ['e2e.jefe', '/jefe/inicio'],
    ['e2e.tecnico', '/tecnico/inicio'],
    ['e2e.cajera', '/cajera/inicio'],
  ] as const) {
    test(`E2E-01 · ${usuario} entra a su propio inicio`, async ({ page }) => {
      await iniciarSesion(page, usuario);
      await expect(page).toHaveURL(new RegExp(`${inicio}$`));
    });
  }

  test('E2E-02 · con la contraseña equivocada no entra y ve el motivo', async ({ page }) => {
    await iniciarSesion(page, 'e2e.admin', 'NoEsLaContrasena1');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/iniciar-sesion/);
  });

  test('E2E-03 · con MFA pide el código que llega por correo y entra con él', async ({ page }) => {
    const marca = marcaDelLog();
    await iniciarSesion(page, 'e2e.mfa');
    await expect(page.getByRole('heading', { name: 'Revisa tu correo' })).toBeVisible();

    // Un código equivocado no entra
    await page.locator('#codigo').fill('000000');
    await page.getByRole('button', { name: 'Verificar y entrar' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    // El código real llega al correo (log de la API)
    const codigo = await leerDelCorreo(marca, CODIGO_MFA);
    await page.locator('#codigo').fill(codigo);
    await page.getByRole('button', { name: 'Verificar y entrar' }).click();
    await expect(page).toHaveURL(/\/administrador\/inicio$/);
  });

  test('E2E-04 · tres intentos equivocados bloquean la cuenta aunque después use la contraseña correcta', async ({ page }) => {
    for (let i = 0; i < 3; i++) {
      await iniciarSesion(page, 'e2e.bloqueo', `Equivocada${i}x`);
      await expect(page.getByRole('alert')).toBeVisible();
    }
    await iniciarSesion(page, 'e2e.bloqueo', CONTRASENA);
    await expect(page.getByRole('alert')).toContainText(/bloquead/i);
    await expect(page).toHaveURL(/\/iniciar-sesion/);
  });
});
