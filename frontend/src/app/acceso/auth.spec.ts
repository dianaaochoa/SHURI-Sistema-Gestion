import { TURNO_A_API, TURNO_DE_API, normalizarRespuesta } from './auth.service';

/** Acceso: turnos asignados a la cajera y respuesta de la pregunta secreta. */
describe('acceso', () => {
  it('los tres turnos van y vienen de la API sin perderse (Completo ya no se muestra como Matutino)', () => {
    expect(TURNO_DE_API['morning']).toBe('Matutino');
    expect(TURNO_DE_API['evening']).toBe('Vespertino');
    expect(TURNO_DE_API['full_day']).toBe('Completo');
    for (const turno of ['Matutino', 'Vespertino', 'Completo'] as const) {
      expect(TURNO_DE_API[TURNO_A_API[turno]]).toBe(turno);
    }
  });

  it('la respuesta secreta no distingue mayúsculas, acentos ni espacios de más (igual que el backend)', () => {
    expect(normalizarRespuesta('  FIRULÁIS ')).toBe('firulais');
    expect(normalizarRespuesta('San  Pedro   de las Colonias')).toBe('san pedro de las colonias');
  });
});
