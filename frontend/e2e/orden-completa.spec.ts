import { test } from '@playwright/test';

/**
 * CP-E2E-03 · Orden de principio a fin con los cuatro roles y el portal.
 * Pendiente: el flujo toca 5 pantallas (recepción, tablero, banco, cotización y portal) y necesita
 * datos que hoy no siembra ningún seeder (un cliente con correo para el portal). Los pasos quedan
 * escritos para completarlo; mientras tanto el flujo lo cubren la prueba de API
 * `Portal/…::full_mvp_flow_from_reception_to_the_customer_portal` y las pruebas manuales CPM-01 a CPM-06.
 */
test.fixme('CP-E2E-03 · Cajera recibe → jefe asigna → técnico diagnostica → cliente aprueba', async () => {
  // 1. sofia: /cajera/nueva-orden → cliente nuevo con correo, equipo, falla y anticipo → "Registrar orden".
  // 2. jefe: /jefe/tablero-de-ordenes → asignar la orden a carlos.
  // 3. carlos: /tecnico/banco-de-trabajo → iniciar → diagnóstico → enviar.
  // 4. jefe: /jefe/por-cotizar → enviar presupuesto.
  // 5. cliente: /portal con la contraseña temporal del log → aprobar el presupuesto.
  // 6. Verificar que el estado ("En taller") es el mismo en las 4 vistas.
});
