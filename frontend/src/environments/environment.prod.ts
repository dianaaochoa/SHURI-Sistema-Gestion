/**
 * Configuración de producción (`ng build`, la usa Vercel). Reemplaza a environment.ts
 * por `fileReplacements` en angular.json.
 */
export const environment = {
  production: true,
  /** API de Laravel desplegada en Render (con HTTPS). */
  apiUrl: 'https://shuri-api.onrender.com/api/v1',
};
