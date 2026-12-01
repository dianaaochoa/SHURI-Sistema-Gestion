import { HttpErrorResponse } from '@angular/common/http';
import { codigoDeError, erroresDeCampos, mensajeDeError } from './errores-api';

const error = (status: number, cuerpo: unknown) => new HttpErrorResponse({ status, error: cuerpo });

describe('errores-api', () => {
  describe('mensajeDeError', () => {
    it('sin conexión (status 0) pide revisar el internet', () => {
      expect(mensajeDeError(error(0, null))).toBe('No hay conexión con el servidor. Revisa tu internet.');
    });

    it('usa el mensaje en español que manda la API', () => {
      expect(mensajeDeError(error(422, { message: 'Usuario o contraseña incorrectos.' }))).toBe('Usuario o contraseña incorrectos.');
    });

    it('sin mensaje (o con un error que no es HTTP) da uno genérico', () => {
      const generico = 'Ocurrió un error inesperado. Inténtalo de nuevo.';
      expect(mensajeDeError(error(500, null))).toBe(generico);
      expect(mensajeDeError(new Error('x'))).toBe(generico);
    });
  });

  describe('erroresDeCampos', () => {
    it('toma el primer mensaje de cada campo de un 422', () => {
      const e = error(422, { message: 'Datos inválidos', errors: { email: ['Obligatorio', 'Formato'], password: ['Muy corta'] } });
      expect(erroresDeCampos(e)).toEqual({ email: 'Obligatorio', password: 'Muy corta' });
    });

    it('fuera de un 422 no hay errores de campos', () => {
      expect(erroresDeCampos(error(500, { errors: { email: ['x'] } }))).toEqual({});
      expect(erroresDeCampos('texto')).toEqual({});
    });
  });

  describe('codigoDeError', () => {
    it('devuelve el código de la API (FORBIDDEN, ACCOUNT_LOCKED…)', () => {
      expect(codigoDeError(error(423, { message: 'Bloqueada', code: 'ACCOUNT_LOCKED' }))).toBe('ACCOUNT_LOCKED');
    });

    it('null si la API no mandó código o no es un error HTTP', () => {
      expect(codigoDeError(error(400, { message: 'x' }))).toBeNull();
      expect(codigoDeError(null)).toBeNull();
    });
  });
});
