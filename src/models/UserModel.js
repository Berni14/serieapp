/**
 * Modelo de usuarios registrados (simulado en localStorage).
 * No toca el DOM. Nunca devuelve el hash de la contraseña.
 */
import { storage } from '../utils/storage.js';
import { sha256 } from '../utils/crypto.js';
import { DEMO_USERS } from '../config/demoUsers.js';
import { ALL_ROLES, ROLES } from '../config/roles.js';

const KEY = 'cartelera_users';

const normalize = (username) => String(username ?? '').trim().toLowerCase();

function isValidUser(u) {
  return Boolean(
    u &&
    typeof u.username === 'string' &&
    typeof u.name === 'string' &&
    typeof u.passwordHash === 'string' &&
    ALL_ROLES.includes(u.role) &&
    u.role !== ROLES.GUEST
  );
}

/** Quita el hash antes de devolver un usuario fuera del modelo. */
const toPublic = ({ username, name, role }) => ({ username, name, role });

export const UserModel = {
  /** Lista de usuarios. Si no hay o los datos están corruptos, carga los de demostración. */
  getAll() {
    const users = storage.get(KEY);
    if (Array.isArray(users) && users.length && users.every(isValidUser)) return users;
    const seed = DEMO_USERS.map((u) => ({ ...u }));
    storage.set(KEY, seed);
    return seed;
  },

  /**
   * Comprueba usuario y contraseña.
   * @returns {Promise<{username, name, role} | null>}
   */
  async authenticate(username, password) {
    const wanted = normalize(username);
    if (!wanted || !password) return null;

    const user = this.getAll().find((u) => normalize(u.username) === wanted);
    if (!user) return null;

    const hash = await sha256(password);
    return hash === user.passwordHash ? toPublic(user) : null;
  },
};
