import { inicialesDe } from '../../portal/chat/chat-portal.service';
import { MensajeApi, mensajeDeApi } from './mensajes.service';

const mensaje = (cambios: Partial<MensajeApi>): MensajeApi => ({
  id: 1,
  sender: 'staff',
  author: 'Pao',
  mine: false,
  type: 'text',
  body: 'Hola',
  read_at: null,
  created_at: '2026-11-30T10:00:00-06:00',
  ...cambios,
});

/** Chat del portal y del jefe (P5, J11): cómo se muestra cada mensaje de la API. */
describe('mensajes del chat', () => {
  it('lo que escribe el cliente sale como "cliente"', () => {
    expect(mensajeDeApi(mensaje({ sender: 'customer', body: '¿Ya está?' }))).toEqual(jasmine.objectContaining({ de: 'cliente', texto: '¿Ya está?' }));
  });

  it('lo que contesta el jefe sale como "jefe" y marca si ya se leyó', () => {
    const m = mensajeDeApi(mensaje({ read_at: '2026-11-30T11:00:00-06:00' }));
    expect(m.de).toBe('jefe');
    expect(m.leido).toBeTrue();
  });

  it('la foto del avance trae la dirección de la imagen y su pie', () => {
    const m = mensajeDeApi(mensaje({ type: 'photo', body: 'Ya quedó la pantalla', photo_url: 'https://api.test/foto?signature=x' }));
    expect(m.de).toBe('foto');
    expect(m.foto).toBe('https://api.test/foto?signature=x');
    expect(m.texto).toBe('Ya quedó la pantalla');
  });

  it('una foto sin dirección se muestra como texto del jefe (no deja un hueco)', () => {
    expect(mensajeDeApi(mensaje({ type: 'photo', photo_url: null })).de).toBe('jefe');
  });

  it('los avisos automáticos de SHURI salen como "estado"', () => {
    expect(mensajeDeApi(mensaje({ sender: 'system', body: 'Tu equipo está listo' })).de).toBe('estado');
  });

  it('las iniciales del jefe salen de su nombre (máximo 2, en mayúsculas)', () => {
    expect(inicialesDe('Pao Altamirano')).toBe('PA');
    expect(inicialesDe('pao')).toBe('P');
    expect(inicialesDe('Ana María López Ruiz')).toBe('AM');
    expect(inicialesDe('  Jefe   de técnicos ')).toBe('JD');
  });
});
