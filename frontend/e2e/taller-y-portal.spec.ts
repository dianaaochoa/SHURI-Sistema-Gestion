import { expect, test } from '@playwright/test';
import { CONTRASENA, CONTRASENA_CLIENTE, entrarComo } from './apoyo';

/**
 * E2E-10 a E2E-13 · Flujos del taller de punta a punta: lo que se guarda en la base desde una pantalla
 * lo ven las demás (frontend ↔ API ↔ base de datos). La orden OS-E2E-00001 de Ana la crea el seeder.
 */
test.describe('Taller y portal del cliente', () => {
  test('E2E-10 · el técnico ve en Equipos asignados la orden que tiene asignada', async ({ page }) => {
    await entrarComo(page, 'e2e.tecnico');
    await page.goto('/tecnico/equipos-asignados');
    await expect(page.getByText('OS-E2E-00001').first()).toBeVisible();
  });

  test('E2E-11 · el jefe de técnicos ve las órdenes del taller en su tablero', async ({ page }) => {
    await entrarComo(page, 'e2e.jefe');
    await page.goto('/jefe/tablero-de-ordenes');
    await expect(page.getByText('OS-E2E-00001').first()).toBeVisible();
    await expect(page.getByText('OS-E2E-00002').first()).toBeVisible();
  });

  test('E2E-12 · la cajera recibe un equipo y la orden queda registrada con folio', async ({ page, request }) => {
    // El anticipo entra a la caja: sin turno abierto el sistema no deja cobrarlo. Se abre por la API.
    const API = 'http://localhost:8010/api/v1';
    const login = await request.post(`${API}/auth/login`, { data: { login: 'e2e.cajera', password: CONTRASENA, device_name: 'Playwright' } });
    const headers = { Accept: 'application/json', Authorization: `Bearer ${(await login.json()).token}` };
    const turno = await request.post(`${API}/cash-shifts`, { headers, data: { cash_register_id: 1, shift: 'morning', opening_amount: 1000 } });
    expect([201, 422]).toContain(turno.status()); // 422: ya estaba abierto (reintento)

    await entrarComo(page, 'e2e.cajera');
    await page.goto('/cajera/nueva-orden');
    const modal = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Recepción de taller' }) });
    await expect(modal).toBeVisible();

    // Cliente que ya existe: se busca por teléfono y se confirma con Enter. La búsqueda filtra la
    // lista de clientes que la pantalla descarga al entrar; si todavía no llega, se abre "Nuevo
    // cliente": se cancela y se vuelve a buscar, como lo haría la cajera.
    await expect(async () => {
      const nuevo = page.getByRole('heading', { name: 'Nuevo cliente' });
      // "Cancelar" del formulario de cliente nuevo (el último que se abrió, encima de la recepción)
      if (await nuevo.isVisible()) await page.getByRole('button', { name: 'Cancelar', exact: true }).last().click();
      await modal.locator('#buscar-cliente').fill('8711111111');
      await modal.locator('#buscar-cliente').press('Enter');
      await expect(modal.getByText('Cliente encontrado')).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 45_000 });
    await expect(modal.getByText('Ana Prueba')).toBeVisible();

    // Equipo y falla
    await modal.locator('#tipo').fill('Celular');
    await modal.locator('#marca').fill('Samsung');
    await modal.locator('#modelo').fill('Galaxy A54');
    await modal.locator('#color').fill('Negro');
    await modal.locator('#falla-orden').fill('No carga, el puerto está flojo.');
    await modal.locator('#condicion-orden').fill('Sin golpes, rayones leves en la tapa.');
    await modal.getByRole('button', { name: 'Registrar e imprimir orden' }).click();

    // La API asigna el folio (OS-AAAA-00001) y se abre la vista de impresión con el ticket
    const ticket = page.getByText(/Folio #OS-\d{4}-\d{5}/).first();
    await expect(ticket).toBeVisible();
    const folio = /OS-\d{4}-\d{5}/.exec((await ticket.textContent()) ?? '')?.[0];
    expect(folio).toBeTruthy();
    await expect(page.getByText('ANTICIPO').first()).toBeVisible();

    await page.goto('/cajera/ordenes-de-servicio');
    await expect(page.getByText(folio!).first()).toBeVisible();
    await expect(page.getByText('Galaxy A54').first()).toBeVisible();
  });

  test('E2E-13 · el cliente entra a su portal y solo ve sus equipos', async ({ page }) => {
    await page.goto('/portal');
    await page.locator('#correo').fill('ana.e2e@shuri.test');
    await page.locator('#contrasena').fill(CONTRASENA_CLIENTE);
    await page.getByRole('button', { name: 'Ingresar' }).click();

    // El servidor de pruebas de PHP atiende una petición a la vez: se da más margen al ingreso
    await expect(page).toHaveURL(/\/portal\/mis-equipos/, { timeout: 45_000 });
    await expect(page.getByRole('heading', { name: 'Mis equipos' })).toBeVisible();
    await expect(page.getByText('iPhone 11').first()).toBeVisible();
    // La orden de otro cliente no aparece
    await expect(page.getByText('OS-E2E-00002')).toHaveCount(0);
  });
});
