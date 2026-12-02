import { FotoApi, OrdenApi, POR_ASIGNAR, estadoDeApi, folioDeApi, folioParaApi, ordenDeApi, tecnicoDeApi, telefonoLegible } from './ordenes.api';

/** Orden mínima como la responde la API (ServiceOrderResource). */
function orden(cambios: Partial<OrdenApi> = {}): OrdenApi {
  return {
    id: 1,
    folio: 'OS-2026-00001',
    status: { code: 'received', name: 'Recibido en Sucursal', color: '#2563EB', portal_step: 1 },
    priority: 'normal',
    customer: { id: 7, name: 'Ana', last_name: 'López', phone: '8711234567', email: 'ana@correo.com' },
    device: { id: 3, type: 'Celular', brand: 'Apple', model: 'iPhone 11', serial_number: null, color: 'Negro', label: 'Apple iPhone 11' },
    reported_issue: 'Pantalla estrellada',
    received_accessories: null,
    physical_condition: null,
    has_device_pin: false,
    diagnosis: null,
    failure_cause: null,
    no_repair_reason: null,
    technician: null,
    is_paused: false,
    pause_reason: null,
    estimated_cost: 0,
    deposit: 0,
    total: 0,
    is_paid: false,
    promised_date: null,
    created_at: '2026-11-30T10:00:00-06:00',
    assigned_at: null,
    ready_at: null,
    delivered_at: null,
    labor_cost: 0,
    parts_cost: 0,
    location: 'workshop',
    sent_to_storage_at: null,
    storage_fee_waived: false,
    warranty_until: null,
    picked_up_by_name: null,
    ...cambios,
  };
}

const conEstado = (code: string, cambios: Partial<OrdenApi> = {}) => orden({ status: { code, name: code, color: '', portal_step: 0 }, ...cambios });

const foto = (id: number, type: FotoApi['type'], stage: string | null = null): FotoApi => ({
  id,
  type,
  stage,
  name: `foto-${id}.jpg`,
  url: `https://api.test/order-photos/${id}/content?signature=x`,
  user: 'Sofía',
  created_at: '2026-11-30T10:00:00-06:00',
});

describe('ordenes.api', () => {
  describe('folios, teléfonos y técnicos', () => {
    it('el folio lleva # en pantalla y sin # hacia la API', () => {
      expect(folioDeApi('OS-2026-00001')).toBe('#OS-2026-00001');
      expect(folioParaApi('#OS-2026-00001')).toBe('OS-2026-00001');
    });

    it('el teléfono de 10 dígitos se muestra en grupos', () => {
      expect(telefonoLegible('8711234567')).toBe('871 123 4567');
      expect(telefonoLegible('123')).toBe('123');
    });

    it('el técnico de la API trae sus iniciales', () => {
      expect(tecnicoDeApi({ id: 5, name: 'Felix Gael' }).nombre).toBe('Felix Gael');
    });

    it('una orden sin técnico usa el mismo objeto "Por asignar" (las pantallas lo comparan por referencia)', () => {
      expect(ordenDeApi(orden()).tecnico).toBe(POR_ASIGNAR);
    });
  });

  describe('estado de la orden en pantalla', () => {
    it('recibida o en diagnóstico va a "por cotizar"', () => {
      expect(estadoDeApi(conEstado('received'))).toBe('por-cotizar');
      expect(estadoDeApi(conEstado('diagnosing'))).toBe('por-cotizar');
    });

    it('presupuesto pendiente: "por aprobar", o "adicional" si es re-cotización', () => {
      expect(estadoDeApi(conEstado('quote_pending'))).toBe('por-aprobar');
      expect(estadoDeApi(conEstado('quote_pending', { quote: { type: 'additional' } as OrdenApi['quote'] }))).toBe('adicional');
    });

    it('en reparación pausada por refacción: "esperando refacción"', () => {
      expect(estadoDeApi(conEstado('in_repair'))).toBe('en-taller');
      expect(estadoDeApi(conEstado('in_repair', { is_paused: true, pause_reason: 'Esperando refacción' }))).toBe('esperando-refaccion');
    });

    it('lista para recoger: "lista", "vencida" tras 30 días sin recoger, o "bodega" si se guardó', () => {
      const hace = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString();
      expect(estadoDeApi(conEstado('ready_for_pickup', { ready_at: hace(2) }))).toBe('lista');
      expect(estadoDeApi(conEstado('ready_for_pickup', { ready_at: hace(31) }))).toBe('vencida');
      expect(estadoDeApi(conEstado('ready_for_pickup', { location: 'storage' }))).toBe('bodega');
    });

    it('entregada: "terminada", o "sin reparar" si el cliente rechazó el presupuesto', () => {
      expect(estadoDeApi(conEstado('delivered'))).toBe('terminada');
      expect(estadoDeApi(conEstado('delivered', { no_repair_reason: 'Placa dañada' }))).toBe('sin-reparar-entregada');
    });

    it('abandonada o desechada: "bodega"', () => {
      expect(estadoDeApi(conEstado('abandoned'))).toBe('bodega');
      expect(estadoDeApi(conEstado('disposed'))).toBe('bodega');
    });
  });

  describe('fotos de la orden', () => {
    it('separa las fotos de recepción de las evidencias del técnico, con su etapa', () => {
      const o = ordenDeApi(orden({ photos: [foto(1, 'intake'), foto(2, 'evidence', 'diagnosis'), foto(3, 'evidence', 'exit'), foto(4, 'warranty', 'warranty')] }));

      expect(o.fotos?.map((f) => f.id)).toEqual(['1']);
      expect(o.fotos?.[0].por).toBe('Sofía');
      expect(o.evidencias?.map((f) => [f.id, f.etapa])).toEqual([
        ['2', 'diagnostico'],
        ['3', 'salida'],
        ['4', 'garantia'],
      ]);
    });

    it('las fotos del avance que el jefe manda por el chat no se mezclan con las del técnico', () => {
      const o = ordenDeApi(orden({ photos: [foto(9, 'progress')] }));
      expect(o.fotos).toBeUndefined();
      expect(o.evidencias).toBeUndefined();
    });

    it('con la API manda lo del servidor; sin fotos de la API usa las guardadas en el navegador (modo de prueba)', () => {
      const local = [{ id: 'x', url: 'data:', nombre: 'local.jpg', fecha: '', por: '' }];
      expect(ordenDeApi(orden({ photos: [] }), { fotos: local }).fotos).toBeUndefined();
      expect(ordenDeApi(orden(), { fotos: local }).fotos).toEqual(local);
    });
  });

  it('arma el nombre completo del cliente y el equipo sin repetir "Apple"', () => {
    const o = ordenDeApi(orden());
    expect(o.folio).toBe('#OS-2026-00001');
    expect(o.cliente.nombre).toBe('Ana López');
    expect(o.cliente.telefono).toBe('871 123 4567');
    expect(o.equipo).toBe('iPhone 11');
  });
});
