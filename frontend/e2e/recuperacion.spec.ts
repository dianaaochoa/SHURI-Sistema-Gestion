import { expect, test } from '@playwright/test';
import { CONTRASENA_TEMPORAL, RESPUESTA, leerDelCorreo, marcaDelLog } from './apoyo';

/** E2E-05 · Recuperación de contraseña: pregunta secreta → contraseña temporal por correo → crear una nueva. */
test('E2E-05 · recupera su contraseña con la pregunta secreta y el correo', async ({ page }) => {
  await page.goto('/iniciar-sesion');
  await page.getByRole('link', { name: '¿Olvidaste tu contraseña?' }).click();
  await expect(page).toHaveURL(/\/olvide-contrasena/);

  await page.locator('#usuario').fill('e2e.recupera');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByText('¿Cómo se llamaba tu primera mascota?')).toBeVisible();

  // Respuesta equivocada: no manda nada
  await page.locator('#respuesta').fill('otra mascota');
  await page.getByRole('button', { name: 'Enviar contraseña temporal' }).click();
  await expect(page.getByRole('alert')).toBeVisible();

  // Respuesta correcta (sin importar mayúsculas ni espacios): llega la contraseña temporal
  const marca = marcaDelLog();
  await page.locator('#respuesta').fill(`  ${RESPUESTA.toUpperCase()} `);
  await page.getByRole('button', { name: 'Enviar contraseña temporal' }).click();
  await expect(page.getByRole('heading', { name: 'Listo, revisa tu correo' })).toBeVisible();
  const temporal = await leerDelCorreo(marca, CONTRASENA_TEMPORAL);

  // Entra con la temporal y el sistema le pide crear la suya
  // El enlace ya trae su usuario escrito (BUG-24)
  await page.getByRole('link', { name: 'Entrar con mi contraseña temporal' }).click();
  await expect(page.locator('#usuario')).toHaveValue('e2e.recupera');
  await page.locator('#contrasena').fill(temporal);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page).toHaveURL(/\/crear-contrasena/);

  // La política pide 8+ caracteres, mayúscula, número y símbolo
  await page.locator('#nueva').fill('NuevaClave2026!');
  await page.locator('#repetida').fill('NuevaClave2026!');
  // La pregunta secreta se elige con opciones (selector de pregunta de Félix)
  if (await page.locator('#pregunta').isVisible()) {
    await page.getByRole('radio', { name: /primera mascota/ }).check();
    await page.locator('#respuesta').fill(RESPUESTA);
  }
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/cajera\/inicio$/);
});
