/**
 * Guards: deciden si la sesión actual puede entrar en una ruta.
 * Funciones puras (no leen localStorage ni el DOM) para poder testearlas.
 *
 * Devuelven { allowed: true } o { allowed: false, redirect: '/ruta' }.
 */
import { HOME, LOGIN, FORBIDDEN } from './routes.js';

export function canAccess(route, session) {
  // Rutas solo para usuarios sin sesión (login)
  if (route.publicOnly) {
    return session ? { allowed: false, redirect: HOME } : { allowed: true };
  }

  // Rutas públicas (403, 404)
  if (!route.roles) return { allowed: true };

  // Rutas protegidas
  if (!session) return { allowed: false, redirect: LOGIN };
  if (!route.roles.includes(session.role)) return { allowed: false, redirect: FORBIDDEN };

  return { allowed: true };
}
