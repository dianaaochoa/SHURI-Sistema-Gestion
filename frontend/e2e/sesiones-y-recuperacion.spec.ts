import { expect, test } from '@playwright/test';
import { API, CONTRASENA_PRUEBA, esperarApiLibre, esperarCodigo, esperarTemporal, iniciarSesion, sesionPorApi, ultimaTemporal, ultimoCodigo } from './apoyo';

test('CP-SES-06 · "Mis sesiones": cerrar la sesión de otro equipo', async ({ page, request }) => {
  await iniciarSesion(page, 'sofia');
  await expect(page).toHaveURL('/cajera/inicio');

  // Otro equipo con la misma cuenta
  const otro = await sesionPorApi(request, 'sofia');
  const me = () => request.get(`${API}/auth/me`, { headers: { Accept: 'application/json', Authorization: `Bearer ${otro}` } });
  expect((await me()).status()).toBe(200);

  await page.goto('/cajera/perfil');
  const sesiones = page.locator('section', { hasText: 'Mis sesiones' });
  // Puede haber más sesiones de pruebas anteriores: se cierran todas las demás (el otro equipo incluido)
  const cerrarDemas = sesiones.getByRole('button', { name: /Cerrar todas las demás \([1-9]\d*\)/ });
  await expect(cerrarDemas).toBeVisible();
  await cerrarDemas.click();
  await expect(sesiones.getByRole('button', { name: /Cerrar todas las demás \(0\)/ })).toBeVisible();

  // El token del otro equipo ya no sirve
  expect((await me()).status()).toBe(401);
});

/**
 * CP-REC-07 · Recuperar la contraseña desde el navegador.
 * Cambia la contraseña de `laura`: correr sobre una base recién sembrada (ver playwright.config.ts).
 */
test('CP-REC-07 · Olvidé mi contraseña → pregunta → temporal → contraseña nueva', async ({ page, request }) => {
  await esperarApiLibre(request);
  // Preparación: laura configura su pregunta secreta (como en Mi perfil)
  const token = await sesionPorApi(request, 'laura');
  const pregunta = await request.put(`${API}/auth/security-question`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    data: { current_password: CONTRASENA_PRUEBA, question: 'first_pet', answer: 'Firulais' },
  });
  expect(pregunta.ok()).toBeTruthy();

  // 1. Olvidé mi contraseña
  await page.goto('/olvide-contrasena');
  await page.getByLabel('Usuario o correo').fill('laura');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByText('¿Cómo se llamaba tu primera mascota?')).toBeVisible();

  // 2. La respuesta no distingue mayúsculas ni acentos
  const antesTemporal = ultimaTemporal();
  await page.getByLabel('¿Cómo se llamaba tu primera mascota?').fill('FIRULÁIS');
  await page.getByRole('button', { name: 'Enviar contraseña temporal' }).click();
  await expect(page.getByText('Listo, revisa tu correo')).toBeVisible();
  const temporal = await esperarTemporal(antesTemporal);

  // 3. Entra con la temporal (+ código) y crea su contraseña y pregunta
  const antesCodigo = ultimoCodigo();
  await page.goto('/iniciar-sesion');
  await page.getByLabel('Usuario').fill('laura');
  await page.getByLabel('Contraseña', { exact: true }).fill(temporal);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.locator('#codigo').fill(await esperarCodigo(antesCodigo));
  await page.getByRole('button', { name: 'Verificar y entrar' }).click();
  await expect(page).toHaveURL('/crear-contrasena');

  const nueva = 'Laura2026!';
  await page.getByLabel('Nueva contraseña *', { exact: true }).fill(nueva);
  await page.getByLabel('Repite la nueva contraseña *').fill(nueva);
  await page.getByRole('radio', { name: /primera mascota/ }).check();
  await page.getByLabel('Tu respuesta *').fill('Firulais');
  await page.getByRole('button', { name: 'Guardar y entrar' }).click();
  await expect(page).toHaveURL('/tecnico/inicio');

  // La contraseña anterior ya no funciona
  const vieja = await request.post(`${API}/auth/login`, { headers: { Accept: 'application/json' }, data: { login: 'laura', password: CONTRASENA_PRUEBA } });
  expect(vieja.status()).toBe(422);
});
