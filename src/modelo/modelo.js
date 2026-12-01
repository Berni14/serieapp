/**
 * MODELO: todos los datos de la app. Nunca toca el DOM.
 *
 *  1. localStorage seguro
 *  2. API de TMDB (fetch, errores y formato de las películas)
 *  3. Buscar, filtrar y ordenar
 *  4. Lista "Ver más tarde"
 *  5. Usuarios y sesión
 */
import { CONFIG, ROLES, ALL_ROLES, DEMO_USERS } from '../config/config.js';

/* =========================================================
   1. localStorage seguro
   Guarda/lee JSON y nunca lanza errores (modo privado, datos corruptos, cuota llena…)
   ========================================================= */

const storage = {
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

/* =========================================================
   2. API de TMDB
   ========================================================= */

/** Tamaños de imagen de TMDB que usa la app. */
const IMG_SIZES = Object.freeze({ POSTER: 'w342', POSTER_LARGE: 'w500', BACKDROP: 'w1280' });

/** Mensajes para el usuario según el código HTTP. */
const HTTP_MESSAGES = {
  401: 'La clave de la API no es válida.',
  404: 'No se ha encontrado lo que buscabas.',
  429: 'Demasiadas peticiones seguidas. Espera unos segundos y vuelve a intentarlo.',
};

/**
 * Error de la API con un mensaje que se puede enseñar tal cual al usuario.
 * `status` es el código HTTP (0 si ni siquiera hubo respuesta).
 */
export class TmdbError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'TmdbError';
    this.status = status;
  }
}

/**
 * Hace una petición GET a TMDB y devuelve el JSON.
 * @param {string} path      Ruta de la API, p. ej. '/movie/now_playing'
 * @param {object} params    Parámetros de la URL (además de la key y el idioma)
 * @param {AbortSignal} [signal]  Para cancelar la petición si el usuario cambia de página
 */
async function request(path, params = {}, signal) {
  // Decisión: URL + searchParams, porque codifica bien cada valor (tildes, espacios, &)
  // (y no concatenar strings, porque una búsqueda como "fast & furious" rompería la URL).
  const url = new URL(CONFIG.TMDB_BASE_URL + path);
  const query = { api_key: CONFIG.TMDB_API_KEY, language: CONFIG.LANGUAGE, ...params };
  Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value));

  // Decisión: fetch + async/await, porque se lee de arriba abajo como código síncrono
  // (y no .then() encadenados, porque con varios pasos y un try/catch se vuelve difícil de seguir).
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error; // cancelada a propósito: no es un fallo
    // fetch solo lanza si no hay respuesta (sin conexión, DNS, CORS…)
    throw new TmdbError('No se ha podido conectar con TMDB. Revisa tu conexión a internet.');
  }

  // Decisión: comprobar response.ok, porque fetch NO lanza error con un 401 o un 500
  // (y no confiar en que llegue un JSON válido, porque sería un objeto de error de TMDB).
  if (!response.ok) {
    const message =
      HTTP_MESSAGES[response.status] ??
      (response.status >= 500
        ? 'TMDB no está disponible ahora mismo. Inténtalo más tarde.'
        : `Error al cargar los datos (código ${response.status}).`);
    throw new TmdbError(message, response.status);
  }

  return response.json();
}

/** URL completa de una imagen de TMDB, o null si la película no tiene. */
function imageUrl(path, size = IMG_SIZES.POSTER) {
  return path ? `${CONFIG.TMDB_IMG_URL}${size}${path}` : null;
}

/**
 * Convierte una película de TMDB al formato de la app.
 * @param {object} raw          Película tal como llega de TMDB
 * @param {Map<number,string>} genreNames  id de género → nombre
 */
function toMovie(raw, genreNames = new Map()) {
  // Decisión: desestructurar el parámetro, porque deja a la vista qué campos de TMDB se usan
  // (y no ir leyendo raw.x, raw.y por toda la función).
  const {
    id, title, genre_ids = [], genres, vote_average, vote_count,
    poster_path, backdrop_path, overview, release_date, original_language, runtime,
  } = raw;

  const genreList = genres
    ? genres.map(({ name }) => name)
    : genre_ids.map((gid) => genreNames.get(gid)).filter(Boolean);

  // Decisión: Object.freeze, porque los datos de la API nunca deben modificarse al buscar,
  // filtrar u ordenar (y no confiar solo en tener cuidado: si alguien hace un sort() sobre
  // el original, el error salta en el momento en vez de pasar desapercibido).
  return Object.freeze({
    id,
    title: title ?? 'Sin título',
    genres: Object.freeze(genreList),
    rating: Math.round((vote_average ?? 0) * 10) / 10,
    votes: vote_count ?? 0,
    poster: imageUrl(poster_path),
    posterLarge: imageUrl(poster_path, IMG_SIZES.POSTER_LARGE),
    backdrop: imageUrl(backdrop_path, IMG_SIZES.BACKDROP),
    overview: overview || 'Sin sinopsis disponible.',
    releaseDate: release_date || null,
    year: release_date ? Number(release_date.slice(0, 4)) : null,
    language: original_language ?? '',
    runtime: runtime ?? null,
  });
}

// Decisión: guardar los géneros en una variable del módulo, porque casi nunca cambian
// y se necesitan en todas las listas (y no pedirlos en cada página, que sería repetir la misma petición).
let genresCache = null;

export const TmdbModel = {
  /** Géneros de películas como Map(id → nombre). Solo se piden la primera vez. */
  async getGenres(signal) {
    if (!genresCache) {
      const { genres } = await request('/genre/movie/list', {}, signal);
      genresCache = new Map(genres.map(({ id, name }) => [id, name]));
    }
    return genresCache;
  },

  /**
   * Películas de una lista de TMDB, ya convertidas al formato de la app.
   * @param {'now_playing'|'popular'|'top_rated'|'upcoming'} list
   * @param {{ pages?: number, signal?: AbortSignal }} options
   *   `pages`: cuántas páginas de 20 se piden (todas a la vez).
   */
  async getList(list, { pages = 1, signal } = {}) {
    const params = list === 'now_playing' || list === 'upcoming' ? { region: CONFIG.REGION } : {};
    const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1);

    // Decisión: Promise.all, porque las páginas no dependen unas de otras y así llegan a la vez
    // (y no un bucle con await, que las pediría de una en una y tardaría N veces más).
    const [genreNames, ...responses] = await Promise.all([
      this.getGenres(signal),
      ...pageNumbers.map((page) => request(`/movie/${list}`, { ...params, page }, signal)),
    ]);

    // TMDB puede repetir una película en dos páginas seguidas: se queda solo la primera aparición
    // (si la primera posición con ese id no es esta, es un duplicado).
    const movies = responses
      .flatMap(({ results }) => results)
      .filter((movie, index, all) => all.findIndex(({ id }) => id === movie.id) === index)
      .map((raw) => toMovie(raw, genreNames));

    return Object.freeze(movies);
  },
};

/* =========================================================
   3. Buscar, filtrar y ordenar
   Funciones puras: reciben la lista y devuelven una NUEVA. La lista de la API nunca se toca.
   ========================================================= */

/** Criterios de orden que se ofrecen al usuario. */
export const SORT_OPTIONS = Object.freeze([
  { value: 'popular', label: 'Más populares' },
  { value: 'rating', label: 'Mejor valoradas' },
  { value: 'recent', label: 'Más recientes' },
  { value: 'title', label: 'Título (A-Z)' },
]);

/** Minúsculas y sin tildes, para que "accion" encuentre "Acción". */
function normalizeText(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Funciones de comparación para sort(). 'popular' es el orden en que llegan de TMDB. */
const COMPARATORS = {
  popular: null,
  // Empate en nota: va antes la que tiene más votos (es una nota más fiable)
  rating: (a, b) => b.rating - a.rating || b.votes - a.votes,
  // Las fechas 'AAAA-MM-DD' se ordenan bien como texto. Sin fecha → al final
  recent: (a, b) => (b.releaseDate ?? '').localeCompare(a.releaseDate ?? ''),
  title: (a, b) => a.title.localeCompare(b.title, 'es'),
};

/**
 * Aplica búsqueda, género y orden.
 * @param {ReadonlyArray<object>} movies  Lista original (no se modifica)
 * @param {{ search?: string, genre?: string, sort?: string }} query
 * @returns {object[]} Lista nueva
 */
export function queryMovies(movies, { search = '', genre = '', sort = 'popular' } = {}) {
  const text = normalizeText(search);

  // Decisión: filter, porque devuelve un array NUEVO con las que cumplen la condición
  // (y no un bucle con splice, que borraría películas de la lista original).
  const filtered = movies.filter(
    ({ title, genres }) =>
      (!genre || genres.includes(genre)) && (!text || normalizeText(title).includes(text)),
  );

  // Decisión: sort es MUTABLE (ordena el propio array) y se usa a propósito sobre `filtered`,
  // que es una copia recién creada por filter (y nunca sobre `movies`, que es la lista de la API).
  const compare = COMPARATORS[sort];
  return compare ? filtered.sort(compare) : filtered;
}

/**
 * Géneros presentes en la lista, con cuántas películas tiene cada uno, ordenados por nombre.
 * @returns {{ name: string, count: number }[]}
 */
export function genreCounts(movies) {
  // Decisión: reduce, porque convierte la lista de géneros en un único objeto { género: total }
  // (y no un forEach con una variable de fuera, que mezcla el recorrido con el resultado).
  const counts = movies
    .flatMap(({ genres }) => genres)
    .reduce((acc, name) => ({ ...acc, [name]: (acc[name] ?? 0) + 1 }), {});

  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/* =========================================================
   4. Lista "Ver más tarde" (los favoritos del enunciado)
   ========================================================= */

const WATCHLIST_PREFIX = 'cartelera_watchlist_';

// Decisión: una clave por usuario, porque cada cuenta tiene su propia lista
// (y no una sola clave para todos, porque al cambiar de usuario se verían las películas del otro).
const watchlistKey = (username) => WATCHLIST_PREFIX + String(username).toLowerCase();

const isValidEntry = (movie) =>
  Boolean(movie && Number.isInteger(movie.id) && typeof movie.title === 'string');

export const WatchlistModel = {
  /** Películas guardadas por el usuario. Si no hay nada (o los datos están rotos), lista vacía. */
  getAll(username) {
    const list = storage.get(watchlistKey(username), []);
    return Array.isArray(list) ? list.filter(isValidEntry) : [];
  },

  has(username, id) {
    return this.getAll(username).some((movie) => movie.id === id);
  },

  /** Añade una película (si no estaba). Devuelve la lista nueva. */
  add(username, movie) {
    const list = this.getAll(username);
    if (list.some(({ id }) => id === movie.id)) return list;

    // Decisión: spread para crear una lista nueva con la película al final
    // (y no push, que modificaría la lista que tenga cualquier otra parte del código).
    const next = [...list, { ...movie, savedAt: Date.now() }];
    storage.set(watchlistKey(username), next);
    return next;
  },

  /** Quita una película. Devuelve la lista nueva. */
  remove(username, id) {
    const next = this.getAll(username).filter((movie) => movie.id !== id);
    storage.set(watchlistKey(username), next);
    return next;
  },

  /** Si estaba la quita y si no la añade. Devuelve si ha quedado guardada y la lista nueva. */
  toggle(username, movie) {
    const saved = !this.has(username, movie.id);
    const list = saved ? this.add(username, movie) : this.remove(username, movie.id);
    return { saved, list };
  },

  /** Lista para mostrar: la última guardada, la primera. */
  sortedBySaved(list) {
    // Decisión: copiar con spread antes de sort, porque sort cambia el array sobre el que se llama
    // (y no ordenar `list` directamente, que es la lista que guarda el estado del controlador).
    return [...list].sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0));
  },

  /**
   * Cuántas películas hay y su puntuación media.
   * La media solo cuenta las que tienen nota (las que aún no tienen votos salen con 0 y la bajarían).
   * @returns {{ count: number, average: number }}
   */
  stats(list) {
    const rated = list.filter(({ rating }) => rating > 0);
    // Decisión: reduce, porque suma todas las notas en un solo valor
    // (y no un bucle for con una variable acumuladora fuera).
    const total = rated.reduce((sum, { rating }) => sum + rating, 0);
    return { count: list.length, average: rated.length ? total / rated.length : 0 };
  },
};

/* =========================================================
   5. Usuarios y sesión (simulados en localStorage)
   ========================================================= */

/** Hash SHA-256 en hexadecimal, para no guardar contraseñas en texto plano. */
async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const USERS_KEY = 'cartelera_users';
const SESSION_KEY = 'cartelera_session';

const normalizeUsername = (username) => String(username ?? '').trim().toLowerCase();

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

function isValidSession(session) {
  return Boolean(
    session &&
    typeof session.username === 'string' &&
    typeof session.name === 'string' &&
    ALL_ROLES.includes(session.role)
  );
}

export const UserModel = {
  /** Lista de usuarios. Si no hay o los datos están corruptos, carga los de demostración. */
  getAll() {
    const users = storage.get(USERS_KEY);
    if (Array.isArray(users) && users.length && users.every(isValidUser)) return users;
    const seed = DEMO_USERS.map((u) => ({ ...u }));
    storage.set(USERS_KEY, seed);
    return seed;
  },

  /**
   * Comprueba usuario y contraseña. Nunca devuelve el hash.
   * @returns {Promise<{username, name, role} | null>}
   */
  async authenticate(username, password) {
    const wanted = normalizeUsername(username);
    if (!wanted || !password) return null;

    const user = this.getAll().find((u) => normalizeUsername(u.username) === wanted);
    if (!user) return null;

    const hash = await sha256(password);
    if (hash !== user.passwordHash) return null;
    const { name, role } = user;
    return { username: user.username, name, role };
  },
};

export const SessionModel = {
  /** Devuelve la sesión actual o null. Si los datos guardados están corruptos, los borra. */
  get() {
    const session = storage.get(SESSION_KEY);
    if (session === null) return null;
    if (!isValidSession(session)) {
      storage.remove(SESSION_KEY);
      return null;
    }
    return session;
  },

  start({ username, name, role }) {
    const session = { username, name, role };
    if (!isValidSession(session)) throw new Error('Sesión no válida');
    storage.set(SESSION_KEY, session);
    return session;
  },

  startAsGuest() {
    return this.start({ username: 'invitado', name: 'Invitado', role: ROLES.GUEST });
  },

  clear() {
    storage.remove(SESSION_KEY);
  },
};
