import { expect, test } from '@playwright/test';
import { CONTRASENA, iniciarSesion } from './apoyo';

const API = 'http://localhost:8010/api/v1';

/** E2E-06 a E2E-09 · Rutas protegidas en el frontend (guards) y en la API (middleware). */
test.describe('Rutas seguras', () => {
  test('E2E-06 · sin sesión, una pantalla interna regresa al inicio de sesión', async ({ page }) => {
    await page.goto('/administrador/usuarios-y-permisos');
    await expect(page).toHaveURL(/\/iniciar-sesion/);

    await page.goto('/portal/mis-equipos');
    await expect(page).toHaveURL(/\/portal$/);
  });

  test('E2E-07 · el técnico no puede abrir pantallas del administrador', async ({ page }) => {
    await iniciarSesion(page, 'e2e.tecnico');
    await expect(page).toHaveURL(/\/tecnico\/inicio$/);

    await page.goto('/administrador/usuarios-y-permisos');
    await expect(page).toHaveURL(/\/tecnico\/inicio$/);
  });

  test('E2E-08 · la cajera no puede abrir pantallas del jefe de técnicos', async ({ page }) => {
    await iniciarSesion(page, 'e2e.cajera');
    await expect(page).toHaveURL(/\/cajera\/inicio$/);

    await page.goto('/jefe/tablero-de-ordenes');
    await expect(page).toHaveURL(/\/cajera\/inicio$/);
  });

  test('E2E-09 · la API rechaza peticiones sin token (401) y sin permiso (403)', async ({ request }) => {
    expect((await request.get(`${API}/users`, { headers: { Accept: 'application/json' } })).status()).toBe(401);

    const login = await request.post(`${API}/auth/login`, { data: { login: 'e2e.tecnico', password: CONTRASENA, device_name: 'Playwright' } });
    expect(login.ok()).toBeTruthy();
    const token = (await login.json()).token as string;
    expect(token).toBeTruthy();

    const usuarios = await request.get(`${API}/users`, { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } });
    expect(usuarios.status()).toBe(403);

    // Un token inventado tampoco sirve
    const falso = await request.get(`${API}/auth/me`, { headers: { Accept: 'application/json', Authorization: 'Bearer 1|inventado' } });
    expect(falso.status()).toBe(401);
  });
});
