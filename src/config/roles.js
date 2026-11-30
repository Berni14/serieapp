/**
 * Roles de la aplicación y sus nombres visibles.
 */
export const ROLES = Object.freeze({
  GUEST: 'guest',
  USER: 'user',
  ADMIN: 'admin',
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.GUEST]: 'Invitado',
  [ROLES.USER]: 'Usuario',
  [ROLES.ADMIN]: 'Admin',
});

export const ALL_ROLES = Object.freeze(Object.values(ROLES));
