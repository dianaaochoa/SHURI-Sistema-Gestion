import type { ReglasTaller } from '../compartido/reglas-taller';
import type { NivelManoObra } from '../jefe/configuracion/configuracion.service';
import type { CajaConfig, Configuracion, MensajeAuto } from './configuracion.service';

/** GET /settings: cada clave con su valor ya tipado, más los catálogos de AD9. */
export interface ConfiguracionApi {
  data: Record<string, { value: unknown; type: string; group: string; description: string | null }>;
  labor_levels: { id: number; name: string; typical_time: string | null; examples: string | null; price: number | string; is_inspection: boolean }[];
  cash_registers: { id: number; name: string; location: string | null; default_opening_amount: number | string; shifts: string | null; terminal: string | null; is_active: boolean }[];
  message_templates: { code: string; name: string; sent_when: string | null; via_portal: boolean; via_email: boolean; is_active: boolean; body: string }[];
  quick_replies: { id: number; title: string; body: string }[];
}

/** Código del mensaje en la API → id que usan las pantallas y los correos (AVISOS_CORREO). */
const MENSAJE_DE: Record<string, string> = {
  temporary_password: 'temporal',
  device_received: 'recibido',
  quote_ready: 'presupuesto',
  info_request: 'dato',
  additional_charge: 'adicional',
  ready_for_pickup: 'listo',
  storage_reminder: 'bodega',
  warranty_ruling: 'garantia',
  chat_reply: 'respuesta',
};
const DESPUES: Record<string, ReglasTaller['despuesResguardo']> = { custody: 'resguardo', charge: 'cobrar', notify: 'avisar' };
const DESPUES_API: Record<ReglasTaller['despuesResguardo'], string> = { resguardo: 'custody', cobrar: 'charge', avisar: 'notify' };
const SEGURIDAD: Record<string, Configuracion['correo']['seguridad']> = { tls: 'TLS', ssl: 'SSL', '': 'Ninguna', none: 'Ninguna' };
const SEGURIDAD_API: Record<Configuracion['correo']['seguridad'], string> = { TLS: 'tls', SSL: 'ssl', Ninguna: '' };

const num = (v: unknown, otro: number) => (v === undefined || v === null || v === '' ? otro : Number(v));
const txt = (v: unknown, otro: string) => (v === undefined || v === null ? otro : String(v));
const bool = (v: unknown, otro: boolean) => (v === undefined || v === null ? otro : v === true || v === 1 || v === '1');

export function reglasDeApi(r: ConfiguracionApi, base: ReglasTaller): ReglasTaller {
  const v = (k: string) => r.data[k]?.value;
  return {
    slaDiagnosticoH: num(v('diagnosis_sla_hours'), base.slaDiagnosticoH),
    vigenciaDias: num(v('quote_valid_days'), base.vigenciaDias),
    garantiaDias: num(v('default_warranty_days'), base.garantiaDias),
    garantiaDesde: v('warranty_starts_from') === undefined ? base.garantiaDesde : v('warranty_starts_from') === 'delivery' ? 'entrega' : 'reparacion',
    diasSinCobro: num(v('pickup_grace_days'), base.diasSinCobro),
    almacenajeDia: num(v('storage_fee_amount'), base.almacenajeDia),
    diasResguardo: num(v('abandonment_days'), base.diasResguardo),
    despuesResguardo: DESPUES[txt(v('after_abandonment'), '')] ?? base.despuesResguardo,
    revision: num(v('inspection_fee'), base.revision),
    chatAbre: num(v('chat_opens_hour'), base.chatAbre),
    chatCierra: num(v('chat_closes_hour'), base.chatCierra),
  };
}

/** Lo que cambió de las reglas del taller, como valores de PUT /settings. */
export function valoresDeReglas(r: ReglasTaller): Record<string, unknown> {
  return {
    diagnosis_sla_hours: r.slaDiagnosticoH,
    quote_valid_days: r.vigenciaDias,
    default_warranty_days: r.garantiaDias,
    warranty_starts_from: r.garantiaDesde === 'entrega' ? 'delivery' : 'repair',
    pickup_grace_days: r.diasSinCobro,
    storage_fee_amount: r.almacenajeDia,
    abandonment_days: r.diasResguardo,
    after_abandonment: DESPUES_API[r.despuesResguardo],
    chat_opens_hour: r.chatAbre,
    chat_closes_hour: r.chatCierra,
  };
}

/** Tabulador: "Adicional" y la revisión conservan los ids que usa el cotizador (adicional, revision). */
export function nivelesDeApi(r: ConfiguracionApi): NivelManoObra[] {
  return r.labor_levels.map((l) => ({
    id: l.is_inspection ? 'revision' : l.name.trim().toLowerCase() === 'adicional' ? 'adicional' : `nivel-${l.id}`,
    apiId: l.id,
    nivel: l.name,
    tiempo: l.typical_time ?? '—',
    ejemplos: l.examples ?? '',
    precio: Number(l.price),
  }));
}

export function nivelesApi(niveles: NivelManoObra[]) {
  return niveles.map((n) => ({
    id: n.apiId ?? null,
    name: n.nivel.trim(),
    typical_time: n.tiempo && n.tiempo !== '—' ? n.tiempo : null,
    examples: n.ejemplos || null,
    price: n.precio,
    is_inspection: n.id === 'revision',
  }));
}

export function configuracionDeApi(r: ConfiguracionApi, base: Configuracion): Configuracion {
  const v = (k: string) => r.data[k]?.value;
  const clausulas = Array.isArray(v('receipt_clauses')) ? (v('receipt_clauses') as { title: string; text: string }[]).map((c) => ({ titulo: c.title, texto: c.text })) : base.clausulas;
  const cajas: CajaConfig[] = r.cash_registers.length
    ? r.cash_registers.map((c) => ({ id: c.id, nombre: c.name, ubicacion: c.location ?? '', fondo: Number(c.default_opening_amount), turnos: c.shifts ?? '', terminal: c.terminal ?? '', activa: !!c.is_active }))
    : base.cajas;
  const mensajes: MensajeAuto[] = r.message_templates.length
    ? r.message_templates.map((m) => ({
        id: MENSAJE_DE[m.code] ?? m.code,
        codigo: m.code,
        nombre: m.name,
        cuando: m.sent_when ?? '',
        portal: m.via_portal,
        correo: m.via_email,
        activo: m.is_active,
        texto: m.body,
      }))
    : base.mensajes;
  return {
    negocio: {
      nombre: base.negocio.nombre,
      razonSocial: txt(v('legal_name'), base.negocio.razonSocial),
      direccion: txt(v('address'), base.negocio.direccion),
      telefono: txt(v('business_phone'), base.negocio.telefono),
      rfc: txt(v('issuer_rfc'), base.negocio.rfc),
    },
    ticket: {
      encabezado: txt(v('receipt_header'), base.ticket.encabezado),
      pie: txt(v('receipt_footer'), base.ticket.pie),
      logo: bool(v('receipt_show_logo'), base.ticket.logo),
      desgloseIva: bool(v('receipt_show_tax'), base.ticket.desgloseIva),
      quienCobro: bool(v('receipt_show_cashier'), base.ticket.quienCobro),
    },
    cajas,
    pagos: {
      tarjeta: bool(v('card_payments_enabled'), base.pagos.tarjeta),
      comisionTarjeta: num(v('card_fee_pct'), base.pagos.comisionTarjeta),
      transferencia: bool(v('transfer_payments_enabled'), base.pagos.transferencia),
      mixto: bool(v('mixed_payments_enabled'), base.pagos.mixto),
    },
    transferencia: {
      banco: txt(v('transfer_bank'), base.transferencia.banco),
      clabe: txt(v('transfer_clabe'), base.transferencia.clabe),
      titular: txt(v('transfer_holder'), base.transferencia.titular),
    },
    clausulas,
    privacidad: txt(v('privacy_notice'), base.privacidad),
    fiscal: {
      rfc: txt(v('issuer_rfc'), base.fiscal.rfc),
      razonSocial: txt(v('issuer_name'), base.fiscal.razonSocial),
      regimen: txt(v('issuer_tax_regime'), base.fiscal.regimen),
      cp: txt(v('issuer_postal_code'), base.fiscal.cp),
      serie: txt(v('invoice_series'), base.fiscal.serie),
      global: v('global_invoice_period') === 'bimonthly' ? 'bimestral' : 'mensual',
      autofactura: bool(v('self_invoicing_enabled'), base.fiscal.autofactura),
      vigenciaCsd: txt(v('csd_valid_until'), base.fiscal.vigenciaCsd),
      cer: txt(v('csd_cer_path'), base.fiscal.cer),
      key: txt(v('csd_key_path'), base.fiscal.key),
    },
    mensajes,
    correo: {
      remitente: txt(v('mail_from_name'), base.correo.remitente),
      correoRemitente: txt(v('mail_from_address'), base.correo.correoRemitente),
      responderA: txt(v('mail_reply_to'), base.correo.responderA),
      servidor: txt(v('mail_host'), base.correo.servidor),
      puerto: num(v('mail_port'), base.correo.puerto),
      seguridad: SEGURIDAD[txt(v('mail_encryption'), 'tls').toLowerCase()] ?? 'TLS',
      usuario: txt(v('mail_username'), base.correo.usuario),
    },
  };
}

/** Valores de PUT /settings para las secciones de la configuración del negocio. */
export function valoresDeConfiguracion(c: Configuracion): Record<string, unknown> {
  return {
    legal_name: c.negocio.razonSocial,
    address: c.negocio.direccion,
    business_phone: c.negocio.telefono,
    receipt_header: c.ticket.encabezado,
    receipt_footer: c.ticket.pie,
    receipt_show_logo: c.ticket.logo,
    receipt_show_tax: c.ticket.desgloseIva,
    receipt_show_cashier: c.ticket.quienCobro,
    card_payments_enabled: c.pagos.tarjeta,
    card_fee_pct: c.pagos.comisionTarjeta,
    transfer_payments_enabled: c.pagos.transferencia,
    mixed_payments_enabled: c.pagos.mixto,
    transfer_bank: c.transferencia.banco,
    transfer_clabe: c.transferencia.clabe,
    transfer_holder: c.transferencia.titular,
    receipt_clauses: c.clausulas.map((k) => ({ title: k.titulo, text: k.texto })),
    privacy_notice: c.privacidad,
    issuer_rfc: c.fiscal.rfc,
    issuer_name: c.fiscal.razonSocial,
    issuer_tax_regime: c.fiscal.regimen,
    issuer_postal_code: c.fiscal.cp,
    invoice_series: c.fiscal.serie,
    global_invoice_period: c.fiscal.global === 'bimestral' ? 'bimonthly' : 'monthly',
    self_invoicing_enabled: c.fiscal.autofactura,
    csd_valid_until: c.fiscal.vigenciaCsd,
    csd_cer_path: c.fiscal.cer,
    csd_key_path: c.fiscal.key,
    mail_from_name: c.correo.remitente,
    mail_from_address: c.correo.correoRemitente,
    mail_reply_to: c.correo.responderA,
    mail_host: c.correo.servidor,
    mail_port: c.correo.puerto,
    mail_encryption: SEGURIDAD_API[c.correo.seguridad],
    mail_username: c.correo.usuario,
  };
}

/** Solo las claves cuyo valor cambió (comparando como JSON). */
export function soloCambios(antes: Record<string, unknown>, despues: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(despues).filter(([k, v]) => JSON.stringify(antes[k]) !== JSON.stringify(v)));
}
