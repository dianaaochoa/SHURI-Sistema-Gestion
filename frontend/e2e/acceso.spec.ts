import { expect, test } from '@playwright/test';
import { API, esperarApiLibre, esperarCodigo, iniciarSesion, tokenDe, ultimoCodigo } from './apoyo';

/** CP-E2E-01 · Cada rol llega a su inicio y ve su menú. */
const ROLES = [
  { usuario: 'admin', inicio: '/administrador/inicio', menu: '/administrador/usuarios-y-permisos' },
  { usuario: 'jefe', inicio: '/jefe/inicio', menu: '/jefe/tablero-de-ordenes' },
  { usuario: 'carlos', inicio: '/tecnico/inicio', menu: '/tecnico/banco-de-trabajo' },
  { usuario: 'sofia', inicio: '/cajera/inicio', menu: '/cajera/punto-de-venta' },
];

test.describe('CP-E2E-01 · Cada rol llega a su módulo', () => {
  for (const rol of ROLES) {
    test(`${rol.usuario} → ${rol.inicio}`, async ({ page }) => {
      await iniciarSesion(page, rol.usuario);
      await expect(page).toHaveURL(rol.inicio);
      await expect(page.locator(`a[href="${rol.menu}"]`).first()).toBeVisible();
    });
  }
});

test('CP-MFA-07 · Pantalla del código: uno incorrecto avisa y el correcto entra', async ({ page }) => {
  await esperarApiLibre(page.request);
  const antes = ultimoCodigo();
  await page.goto('/iniciar-sesion');
  await page.getByLabel('Usuario').fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('password');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.getByText('Revisa tu correo')).toBeVisible();

  const codigo = await esperarCodigo(antes);
  const incorrecto = codigo === '111111' ? '222222' : '111111';
  await page.locator('#codigo').fill(incorrecto);
  await page.getByRole('button', { name: 'Verificar y entrar' }).click();
  await expect(page.getByRole('alert')).toContainText('El código no es correcto');

  await page.locator('#codigo').fill(codigo);
  await page.getByRole('button', { name: 'Verificar y entrar' }).click();
  await expect(page).toHaveURL('/jefe/inicio');
});

test('CP-SEG-11 · La cajera no entra a rutas de otros roles (frontend y API)', async ({ page, request }) => {
  await iniciarSesion(page, 'sofia');
  await expect(page).toHaveURL('/cajera/inicio');

  await page.goto('/jefe/inicio');
  await expect(page).toHaveURL('/cajera/inicio');
  await page.goto('/administrador/usuarios-y-permisos');
  await expect(page).toHaveURL('/cajera/inicio');

  // La API también lo rechaza: 403 con su token y 401 sin token.
  const token = await tokenDe(page);
  const conToken = await request.get(`${API}/users`, { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } });
  expect(conToken.status()).toBe(403);
  const sinToken = await request.get(`${API}/users`, { headers: { Accept: 'application/json' } });
  expect(sinToken.status()).toBe(401);
});
