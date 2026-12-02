import { blobDeDataUrl, nombreJpg } from './imagen';

/** Conversión de la foto reducida (data URL) al archivo que se sube a la API. */
describe('imagen', () => {
  it('convierte un data URL en un archivo con su tipo y sus bytes', async () => {
    const blob = blobDeDataUrl(`data:image/jpeg;base64,${btoa('hola')}`);
    expect(blob.type).toBe('image/jpeg');
    expect(blob.size).toBe(4);
    expect(await blob.text()).toBe('hola');
  });

  it('si el data URL no trae tipo, usa image/jpeg', () => {
    expect(blobDeDataUrl(`data:;base64,${btoa('x')}`).type).toBe('image/jpeg');
  });

  it('pone la extensión .jpg al nombre, porque la foto ya se reduce a JPEG', () => {
    expect(nombreJpg('pantalla.png')).toBe('pantalla.jpg');
    expect(nombreJpg('IMG_2034.HEIC')).toBe('IMG_2034.jpg');
    expect(nombreJpg('sin-extension')).toBe('sin-extension.jpg');
  });

  it('si no hay nombre, usa foto-N según su posición', () => {
    expect(nombreJpg('', 0)).toBe('foto-1.jpg');
    expect(nombreJpg('', 2)).toBe('foto-3.jpg');
  });
});
