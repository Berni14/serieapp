/**
 * Modelo de sesión: quién está conectado y con qué rol.
 * Persiste en localStorage. No toca el DOM.
 */
import { storage } from '../utils/storage.js';
import { ROLES, ALL_ROLES } from '../config/roles.js';

const KEY = 'cartelera_session';

function isValid(session) {
  return Boolean(
    session &&
    typeof session.username === 'string' &&
    typeof session.name === 'string' &&
    ALL_ROLES.includes(session.role)
  );
}

export const SessionModel = {
  /** Devuelve la sesión actual o null. Si los datos guardados están corruptos, los borra. */
  get() {
    const session = storage.get(KEY);
    if (session === null) return null;
    if (!isValid(session)) {
      storage.remove(KEY);
      return null;
    }
    return session;
  },

  start({ username, name, role }) {
    const session = { username, name, role };
    if (!isValid(session)) throw new Error('Sesión no válida');
    storage.set(KEY, session);
    return session;
  },

  startAsGuest() {
    return this.start({ username: 'invitado', name: 'Invitado', role: ROLES.GUEST });
  },

  clear() {
    storage.remove(KEY);
  },
};
