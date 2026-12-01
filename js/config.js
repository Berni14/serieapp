/**
 * CONFIGURACIÓN: datos fijos de la app.
 * La API key viene de env.js (en .gitignore). Si no existe, copia env.example.js como env.js.
 */
import { ENV } from './env.js';

export const API_KEY = ENV.TMDB_API_KEY;
export const API_URL = 'https://api.themoviedb.org/3';
export const IMG_URL = 'https://image.tmdb.org/t/p/w342';

/** Roles de la app. */
export const ROLES = {
  INVITADO: 'invitado',
  USUARIO: 'usuario',
  ADMIN: 'admin',
};

/**
 * Usuarios de prueba (el login es simulado: no hay servidor).
 * El invitado no está aquí: entra con su propio botón, sin contraseña.
 */
export const USUARIOS = [
  { usuario: 'usuario', password: 'usuario123', nombre: 'Usuario Demo', rol: ROLES.USUARIO },
  { usuario: 'admin', password: 'admin123', nombre: 'Administrador', rol: ROLES.ADMIN },
];
