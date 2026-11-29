import type { Devolucion, EstadoPieza, Solicitud } from './refacciones.service';

/** Solicitud de refacción como la entrega la API (PartRequestResource). */
export interface SolicitudApi {
  folio: string;
  status: 'pending' | 'approved' | 'delivered' | 'ordered' | 'rejected' | 'cancelled';
  status_name: string;
  urgency: 'normal' | 'urgent';
  description: string;
  quantity: number;
  notes: string | null;
  product?: { id: number; sku: string; name: string; stock: number; can_deliver: boolean } | null;
  service_order?: { folio: string };
  technician?: string | null;
  handled_by?: string | null;
  handled_at: string | null;
  rejection_reason: string | null;
  created_at: string;
}

/** Pieza entregada al técnico para una orden (GET /my/order-parts). */
export interface PiezaApi {
  id: number;
  service_order_folio: string | null;
  part_request_folio: string | null;
  product: { id: number; sku: string | null; name: string | null };
  quantity: number;
  returned_quantity: number;
  pending_return_quantity: number;
  delivered_at: string | null;
}

/** Devolución de una pieza que no se usó (GET /part-returns). */
export interface DevolucionApi {
  id: number;
  status: 'pending' | 'received' | 'rejected';
  quantity: number;
  reason: string;
  condition: 'new' | 'open' | 'damaged' | null;
  returns_to_stock: boolean;
  order_part_id: number;
  part_request_folio: string | null;
  product: string | null;
  sku: string | null;
  service_order_folio: string | null;
  technician: string | null;
  received_by: string | null;
  received_at: string | null;
  created_at: string;
}

const ESTADO: Record<SolicitudApi['status'], Solicitud['estado'] | null> = {
  pending: 'pendiente',
  approved: 'pendiente',
  delivered: 'entregada',
  ordered: 'pedida',
  rejected: 'rechazada',
  // Las canceladas ya no se muestran (igual que al cancelar sin API)
  cancelled: null,
};

export const CONDICION: Record<EstadoPieza, 'new' | 'open' | 'damaged'> = { nueva: 'new', abierta: 'open', danada: 'damaged' };
const ESTADO_PIEZA: Record<'new' | 'open' | 'damaged', EstadoPieza> = { new: 'nueva', open: 'abierta', damaged: 'danada' };

/** La orden se identifica en pantalla con "#" + folio de la API. */
const conGato = (folio?: string | null) => (folio ? `#${folio}` : '');

export function solicitudDeApi(s: SolicitudApi, tecnico?: string): Solicitud | null {
  const estado = ESTADO[s.status];
  if (!estado) return null;
  return {
    id: s.folio,
    orden: conGato(s.service_order?.folio),
    tecnico: s.technician ?? tecnico ?? '',
    sku: s.product?.sku ?? '',
    nombre: s.product?.name ?? s.description,
    cantidad: s.quantity,
    urgencia: s.urgency === 'urgent' ? 'hoy' : 'normal',
    fecha: s.created_at,
    estado,
    entregada: s.status === 'delivered' ? (s.handled_at ?? undefined) : undefined,
    nota: s.notes ?? undefined,
    stock: s.product?.stock,
    atendio: s.handled_by ?? undefined,
    atendida: s.handled_at ?? undefined,
    motivoRechazo: s.rejection_reason ?? undefined,
  };
}

export function devolucionDeApi(d: DevolucionApi): Devolucion {
  const condicion = ESTADO_PIEZA[d.condition ?? 'new'];
  return {
    id: d.part_request_folio ?? `DEV-${d.id}`,
    apiId: d.id,
    orden: conGato(d.service_order_folio),
    tecnico: d.technician ?? '',
    sku: d.sku ?? '',
    nombre: d.product ?? '',
    cantidad: d.quantity,
    segunTecnico: condicion,
    motivo: d.reason,
    fecha: d.created_at,
    recibida: d.status === 'received' ? { estado: condicion, fecha: d.received_at ?? d.created_at, por: d.received_by ?? '' } : undefined,
  };
}
