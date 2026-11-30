/**
 * Envoltorio seguro de localStorage.
 * Guarda/lee JSON y nunca lanza errores (modo privado, datos corruptos, cuota llena…).
 */
export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* sin acceso a localStorage: no hay nada que borrar */
    }
  },
};
