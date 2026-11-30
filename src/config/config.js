/**
 * Configuración de la app.
 * Los secretos (API key) vienen de .env a través de env.js, que genera `npm run env`.
 * El resto de valores no son secretos y se pueden subir.
 */
import { ENV } from './env.js';

export const CONFIG = Object.freeze({
  TMDB_API_KEY: ENV.TMDB_API_KEY,
  TMDB_BASE_URL: 'https://api.themoviedb.org/3',
  TMDB_IMG_URL: 'https://image.tmdb.org/t/p/',
  LANGUAGE: 'es-ES',
  REGION: 'ES',
});
