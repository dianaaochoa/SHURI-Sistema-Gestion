import { APIRequestContext, expect, test } from '@playwright/test';
import { CONTRASENA, entrarComo } from './apoyo';

/**
 * E2E-14 y E2E-15 · Punto de venta y multisesión. Adaptadas de CP-E2E-02 y CP-SES-06 de Félix
 * (PR #42) a la base propia de las E2E (E2eSeeder): mismo flujo y mismas verificaciones.
 */
const API = 'http://localhost:8010/api/v1';

/** Sesión directa contra la API, como si fuera otro equipo (las cuentas e2e.* no tienen MFA). */
async function sesionPorApi(request: APIRequestContext, usuario: string, equipo: string): Promise<string> {
  const login = await request.post(`${API}/auth/login`, {
    data: { login: usuario, password: CONTRASENA, device_name: equipo },
    headers: { Accept: 'application/json' },
  });
  expect(login.ok()).toBeTruthy();
  return (await login.json()).token;
}

/** Producto del CatalogoProductosSeeder que se vende en mostrador. */
const SKU = 'SSD-SATA-480';

test('E2E-14 · venta completa en el punto de venta: cobra, muestra el folio y baja el stock (CP-E2E-02)', async ({ page, request }) => {
  // Sin turno abierto no se puede cobrar: se abre por la API (422 si ya estaba abierto)
  const token = await sesionPorApi(request, 'e2e.cajera', 'Playwright');
  const headers = { Accept: 'application/json', Authorization: `Bearer ${token}` };
  const turno = await request.post(`${API}/cash-shifts`, { headers, data: { cash_register_id: 1, shift: 'morning', opening_amount: 1000 } });
  expect([201, 422]).toContain(turno.status());

  const stockDe = async () => {
    const r = await request.get(`${API}/products`, { headers, params: { search: SKU } });
    const productos: { sku: string; stock: number }[] = (await r.json()).data;
    return productos.find((p) => p.sku === SKU)!.stock;
  };
  const stockAntes = await stockDe();

  await entrarComo(page, 'e2e.cajera');
  await page.goto('/cajera/punto-de-venta');

  // Busca el producto y lo agrega al ticket
  const buscador = page.getByPlaceholder('Buscar producto, SKU o escanear código de barras...');
  await buscador.fill(SKU);
  await expect(page.getByText(`1 resultado para “${SKU}”`)).toBeVisible();
  await page.getByRole('button', { name: 'Agregar' }).first().click();
  await expect(page.locator('tbody tr', { hasText: SKU })).toBeVisible();

  // Cobra en efectivo exacto y espera la respuesta de la API
  await page.getByRole('button', { name: /Cobrar/ }).click();
  const cobro = page.locator('app-cobro');
  await cobro.getByRole('button', { name: 'Exacto' }).click();
  const [respuesta] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/sales') && r.request().method() === 'POST', { timeout: 60_000 }),
    cobro.getByRole('button', { name: /Confirmar/ }).click(),
  ]);
  expect(respuesta.ok()).toBeTruthy();

  // La API asigna el folio de venta y el kardex descuenta la pieza
  await expect(page.getByText(/Venta V-\d{4}-\d{5} cobrada/)).toBeVisible({ timeout: 60_000 });
  expect(await stockDe()).toBe(stockAntes - 1);
});

test('E2E-15 · "Mis sesiones": cierra la sesión de otro equipo y su token deja de servir (CP-SES-06)', async ({ page, request }) => {
  await entrarComo(page, 'e2e.jefe');

  // Otro equipo con la misma cuenta
  const otro = await sesionPorApi(request, 'e2e.jefe', 'Celular de prueba');
  const me = () => request.get(`${API}/auth/me`, { headers: { Accept: 'application/json', Authorization: `Bearer ${otro}` } });
  expect((await me()).status()).toBe(200);

  await page.goto('/jefe/perfil');
  const sesiones = page.locator('section', { hasText: 'Mis sesiones' });
  // Puede haber sesiones de pruebas anteriores: se cierran todas las demás (el otro equipo incluido)
  const cerrarDemas = sesiones.getByRole('button', { name: /Cerrar todas las demás \([1-9]\d*\)/ });
  await expect(cerrarDemas).toBeVisible();
  await cerrarDemas.click();
  await expect(sesiones.getByRole('button', { name: /Cerrar todas las demás \(0\)/ })).toBeVisible();

  // El token del otro equipo ya no sirve
  expect((await me()).status()).toBe(401);
});
