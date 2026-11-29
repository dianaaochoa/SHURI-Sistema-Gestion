import type { DatosFiscales } from '../cajera/punto-de-venta/clientes.datos';
import type { Cfdi, MotivoCancelacion, QuienPidio } from './facturacion.service';

/** Factura como la entrega la API (InvoiceResource). Todas son simuladas, sin validez fiscal. */
export interface FacturaApi {
  id: number;
  /** "A-12" */
  folio: string;
  uuid: string;
  type: 'individual' | 'global';
  /** Factura global: "2026-11". */
  period: string | null;
  status: 'issued' | 'cancelled';
  is_simulated: boolean;
  receiver: { rfc: string; business_name: string; tax_regime: string; postal_code: string; cfdi_use: string };
  customer?: { id: number; name: string } | null;
  total: number;
  origin: 'counter' | 'portal' | 'admin';
  sales?: { folio: string; total: number }[];
  issued_at: string;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  replaced_by?: string | null;
}

const PIDIO: Record<FacturaApi['origin'], QuienPidio> = { counter: 'Caja', portal: 'Autofactura', admin: 'Admin' };

/** "2026-11" → "Global nov" */
function etiquetaGlobal(periodo: string): string {
  const [a, m] = periodo.split('-').map(Number);
  return `Global ${new Date(a, m - 1, 1).toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')}`;
}

export function cfdiDeApi(f: FacturaApi): Cfdi {
  const [serie, numero] = f.folio.split('-');
  const sustituta = f.replaced_by ? f.replaced_by : undefined;
  return {
    id: f.id,
    serie,
    folio: Number(numero),
    fecha: f.issued_at,
    cliente: f.type === 'global' ? 'Público en general' : f.customer?.name || f.receiver.business_name,
    rfc: f.receiver.rfc,
    origen: f.type === 'global' && f.period ? etiquetaGlobal(f.period) : (f.sales ?? []).map((v) => `Venta ${v.folio}`).join(', ') || '—',
    total: f.total,
    pidio: PIDIO[f.origin],
    estado: f.status === 'issued' ? 'timbrada' : 'cancelada',
    uuid: f.uuid,
    global: f.type === 'global' ? (f.period ?? undefined) : undefined,
    cancelacion:
      f.status === 'cancelled'
        ? { motivo: (f.cancellation_reason ?? '02') as MotivoCancelacion, fecha: f.cancelled_at ?? f.issued_at, por: '', sustituta: sustituta ? serieFolioApi(sustituta) : undefined }
        : undefined,
    ventas: (f.sales ?? []).map((v) => v.folio),
  };
}

/** "A-2" (API) → "A-0002" (como lo muestran las pantallas). */
export const serieFolioApi = (folio: string) => {
  const [serie, numero] = folio.split('-');
  return `${serie}-${String(numero).padStart(4, '0')}`;
};

/** Datos fiscales de la pantalla → campos del receptor que pide la API. */
export function receptorApi(d: DatosFiscales) {
  return {
    rfc: d.rfc.trim().toUpperCase(),
    business_name: d.razonSocial.trim(),
    tax_regime: d.regimen,
    postal_code: d.codigoPostal.trim(),
    cfdi_use: d.usoCfdi,
    invoice_email: d.correo.trim() || null,
  };
}
