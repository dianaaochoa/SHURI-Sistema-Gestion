/** Foto ya reducida (data URL JPEG) → archivo para subirla a la API. */
export function blobDeDataUrl(dataUrl: string): Blob {
  const [cabecera, base64] = dataUrl.split(',');
  const tipo = /data:([^;]+)/.exec(cabecera)?.[1] ?? 'image/jpeg';
  const bytes = atob(base64 ?? '');
  const arreglo = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arreglo[i] = bytes.charCodeAt(i);
  return new Blob([arreglo], { type: tipo });
}

/** La foto se reduce a JPEG en el navegador: el nombre lleva esa extensión. */
export const nombreJpg = (nombre: string, i = 0) => `${(nombre || `foto-${i + 1}`).replace(/\.[^.]+$/, '')}.jpg`;
