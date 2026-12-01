import { expect, test } from '@playwright/test';
import { API, iniciarSesion, tokenDe } from './apoyo';

/** Producto de CatalogoProductosSeeder que se vende en mostrador. */
const SKU = 'SSD-SATA-480';

test('CP-E2E-02 · Venta completa desde el POS: ticket y stock en la BD', async ({ page, request }) => {
  await iniciarSesion(page, 'sofia');
  await expect(page).toHaveURL('/cajera/inicio');
  const token = await tokenDe(page);
  const encabezados = { Accept: 'application/json', Authorization: `Bearer ${token}` };

  const stockDe = async () => {
    const r = await request.get(`${API}/products`, { headers: encabezados, params: { search: SKU } });
    const productos: { sku: string; stock: number }[] = (await r.json()).data;
    return productos.find((p) => p.sku === SKU)!.stock;
  };
  const stockAntes = await stockDe();

  await page.goto('/cajera/punto-de-venta');

  // Si la caja está cerrada, se abre con el fondo asignado (el modal tarda en aparecer: se espera)
  const abrir = page.getByRole('button', { name: 'Abrir caja y empezar a vender' });
  const buscador = page.getByPlaceholder('Buscar producto, SKU o escanear código de barras...');
  await expect(abrir.or(buscador).first()).toBeVisible();
  const cajaCerrada = await abrir
    .waitFor({ state: 'visible', timeout: 3_000 })
    .then(() => true)
    .catch(() => false);
  if (cajaCerrada) {
    await page.getByRole('button', { name: /Es justo el fondo asignado/ }).click();
    await abrir.click();
    await expect(abrir).toBeHidden();
  }

  await buscador.fill(SKU);
  // Se espera a que la API devuelva el resultado y se agrega con su botón
  await expect(page.getByText(`1 resultado para “${SKU}”`)).toBeVisible();
  await page.getByRole('button', { name: 'Agregar' }).first().click();
  await expect(page.locator('tbody tr', { hasText: SKU })).toBeVisible();

  await page.getByRole('button', { name: /Cobrar/ }).click();
  const cobro = page.locator('app-cobro');
  await cobro.getByRole('button', { name: 'Exacto' }).click();
  // Se espera la respuesta de la API a la venta (el servidor local atiende una petición a la vez)
  const [respuesta] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/sales') && r.request().method() === 'POST', { timeout: 60_000 }),
    cobro.getByRole('button', { name: /Confirmar/ }).click(),
  ]);
  expect(respuesta.ok()).toBeTruthy();

  await expect(page.getByText(/Venta V-\d{4}-\d{5} cobrada/)).toBeVisible({ timeout: 60_000 });
  expect(await stockDe()).toBe(stockAntes - 1);
});
