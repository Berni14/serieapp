/**
 * Usuarios de demostración. Se cargan en localStorage la primera vez que se abre la app.
 * Las contraseñas se guardan como hash SHA-256:
 *   usuario / usuario123
 *   admin   / admin123
 */
import { ROLES } from './roles.js';

export const DEMO_USERS = Object.freeze([
  {
    username: 'usuario',
    name: 'Usuario Demo',
    role: ROLES.USER,
    passwordHash: 'dfa7a2273567dcd1efffb9a46308e91c20fa13c44c3441bc69cd6a7869b3f7fd',
  },
  {
    username: 'admin',
    name: 'Administrador',
    role: ROLES.ADMIN,
    passwordHash: '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
  },
]);

/** Credenciales que se muestran en el login para poder probar la app. */
export const DEMO_CREDENTIALS = Object.freeze([
  { username: 'usuario', password: 'usuario123', role: ROLES.USER },
  { username: 'admin', password: 'admin123', role: ROLES.ADMIN },
]);
