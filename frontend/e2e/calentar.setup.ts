import { expect, test as setup } from '@playwright/test';
import { CONTRASENA } from './apoyo';

const API = 'http://localhost:8010/api/v1';

/**
 * Calentamiento: antes de las pruebas se recorren una vez las rutas más pesadas de la API, para que
 * OPcache compile Laravel (la primera petición tarda cerca de un minuto) y ninguna prueba espere por eso.
 */
setup('calentar la API de pruebas', async ({ request }) => {
  setup.setTimeout(300_000);
  const login = await request.post(`${API}/auth/login`, { data: { login: 'e2e.admin', password: CONTRASENA, device_name: 'Calentamiento' }, timeout: 240_000 });
  expect(login.ok()).toBeTruthy();
  const headers = { Accept: 'application/json', Authorization: `Bearer ${(await login.json()).token}` };

  for (const ruta of ['auth/me', 'service-orders?per_page=500', 'products?per_page=500', 'customers?per_page=500', 'settings', 'notifications']) {
    await request.get(`${API}/${ruta}`, { headers, timeout: 120_000 });
  }
});
