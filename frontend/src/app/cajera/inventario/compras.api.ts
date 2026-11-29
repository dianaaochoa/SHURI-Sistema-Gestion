import type { Entrada, FormaPago, Pedido } from './inventario.datos';

/** Proveedor como lo entrega la API (GET /suppliers). */
export interface ProveedorApi {
  id: number;
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  rfc: string | null;
  credit_days: number | null;
  notes: string | null;
  is_active: boolean;
  debt: number;
}

/** Pedido a proveedor (PurchaseOrderResource). */
export interface PedidoApi {
  folio: string;
  status: 'draft' | 'sent' | 'partially_received' | 'received' | 'cancelled';
  supplier?: { id: number; name: string };
  supplier_folio: string | null;
  requested_by?: string | null;
  expected_date: string | null;
  payment_terms: 'cash_on_delivery' | 'transfer' | 'credit';
  receive_at: 'counter' | 'workshop';
  notify_technician: boolean;
  estimated_total: number;
  notes: string | null;
  items?: {
    id: number;
    product_id: number | null;
    sku: string | null;
    description: string;
    quantity: number;
    received_quantity: number;
    pending_quantity: number;
    unit_cost: number;
    part_request_folio: string | null;
    service_order_folio: string | null;
  }[];
  created_at: string | null;
}

/** Compra con factura: entrada de mercancía y cuenta por pagar (PurchaseResource). */
export interface CompraApi {
  folio: string;
  supplier?: { id: number; name: string };
  purchase_order_folio?: string | null;
  supplier_invoice: string | null;
  purchase_date: string | null;
  subtotal: number;
  tax: number;
  total: number;
  amount_paid: number;
  balance: number;
  payment_status: 'pending' | 'partial' | 'paid';
  due_date: string | null;
  is_overdue: boolean;
  notes: string | null;
  received_by?: string | null;
  created_at?: string | null;
  items?: { product_id: number; product: string | null; sku: string | null; quantity: number; unit_cost: number; subtotal: number }[];
}

export const TERMINOS: Record<FormaPago, PedidoApi['payment_terms']> = { efectivo: 'cash_on_delivery', transferencia: 'transfer', credito: 'credit' };
const FORMA: Record<PedidoApi['payment_terms'], FormaPago> = { cash_on_delivery: 'efectivo', transfer: 'transferencia', credit: 'credito' };

/** Quién recibe el pedido (RECIBE de J5): el primero es caja, el segundo el taller. */
export const RECIBE_API: Record<string, PedidoApi['receive_at']> = { 'Caja · mostrador': 'counter', 'Jefe de técnicos': 'workshop' };
const RECIBE_DE: Record<PedidoApi['receive_at'], string> = { counter: 'Caja · mostrador', workshop: 'Jefe de técnicos' };

/** "2026-11-15" → mediodía local, para que no cambie de día con la zona horaria. */
const fechaLocal = (dia: string) => new Date(`${dia}T12:00:00`).toISOString();

/** Solo lo que falta por llegar: así caja ve lo pendiente de un pedido recibido en parte. */
export function pedidoDeApi(p: PedidoApi): Pedido {
  const items = (p.items ?? []).filter((i) => i.pending_quantity > 0);
  return {
    folio: p.folio,
    proveedor: p.supplier?.name ?? '',
    pago: FORMA[p.payment_terms],
    llega: p.expected_date ? fechaLocal(p.expected_date) : (p.created_at ?? new Date().toISOString()),
    jefe: p.requested_by ?? '',
    recibe: RECIBE_DE[p.receive_at],
    nota: p.notes ?? undefined,
    creado: p.created_at ?? undefined,
    lineas: items.map((i) => ({
      sku: i.sku ?? '',
      cantidad: i.pending_quantity,
      costo: i.unit_cost,
      orden: i.service_order_folio ? `#${i.service_order_folio}` : undefined,
      itemId: i.id,
      descripcion: i.description,
    })),
  };
}

/**
 * Cómo se pagó: con fecha de vencimiento es crédito; pagada completa sin vencimiento es efectivo
 * en caja al recibir; lo demás lo paga gerencia por transferencia.
 */
function formaDe(c: CompraApi): FormaPago {
  if (c.due_date) return 'credito';
  return c.payment_status === 'paid' ? 'efectivo' : 'transferencia';
}

export function compraDeApi(c: CompraApi, faltan?: number): Entrada {
  return {
    folio: c.folio,
    fecha: c.created_at ?? (c.purchase_date ? fechaLocal(c.purchase_date) : new Date().toISOString()),
    proveedor: c.supplier?.name ?? '',
    documento: c.supplier_invoice ?? c.folio,
    pedido: c.purchase_order_folio ?? null,
    lineas: (c.items ?? []).map((i) => ({ sku: i.sku ?? '', nombre: i.product ?? '', cantidad: i.quantity, costo: i.unit_cost })),
    subtotal: c.subtotal,
    iva: c.tax,
    total: c.total,
    pago: formaDe(c),
    recibio: c.received_by ?? '',
    fotoFactura: false,
    nota: c.notes ?? undefined,
    faltan: faltan || undefined,
    pagado: c.amount_paid,
    saldo: c.balance,
    vence: c.due_date ? fechaLocal(c.due_date) : undefined,
  };
}

/** "2026-11-15" para la API a partir de una fecha ISO (en hora local). */
export function diaApi(iso: string): string {
  const f = new Date(iso);
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
}
