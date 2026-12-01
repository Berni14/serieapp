/**
 * CONTROLADOR: une el modelo con las plantillas y gestiona los eventos.
 *
 *  1. Cartelera y catálogo (createMovieBrowser)
 *  2. Login
 *  3. Ver más tarde
 *  4. Páginas sencillas (admin, error)
 *  5. Navbar y footer
 *
 * Cada página es un objeto { render(outlet, props), destroy() } que usa el router (rutas.js).
 */
import { ROLES, DEMO_CREDENTIALS } from '../config/config.js';
import {
  TmdbModel, TmdbError, WatchlistModel, SessionModel, UserModel,
  queryMovies, genreCounts, SORT_OPTIONS,
} from '../modelo/modelo.js';
import { routes, navigate, HOME, LOGIN } from '../rutas/rutas.js';
import { nav } from '../plantillas/nav.js';
import { footer } from '../plantillas/footer.js';
import { login, loginError } from '../plantillas/login.js';
import { tarjetaPelicula, tarjetasCargando, textoGuardar } from '../plantillas/tarjetaPelicula.js';
import { peliculaDesplegada } from '../plantillas/peliculaDesplegada.js';
import { chipsGenero } from '../plantillas/filtrosPelicula.js';
import {
  cuerpoCartelera, textoResultados, estadoError, estadoVacio, avisoInvitado, paginaMensaje,
  cuerpoVerMasTarde, resumenGuardadas, estadoSinGuardadas,
} from '../plantillas/cuerpoCartelera.js';

/**
 * Cierra del todo el modal al salir de la página.
 * Si se cambia de página con el modal abierto (botón Atrás), Bootstrap deja el fondo oscuro puesto.
 */
function disposeModal(modal) {
  modal?.dispose();
  document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());
  document.body.classList.remove('modal-open');
  document.body.style.removeProperty('overflow');
  document.body.style.removeProperty('padding-right');
}

/* =========================================================
   1. Cartelera y catálogo
   Flujo:
    1. render(): pinta la estructura vacía, añade los listeners y empieza la carga.
    2. load(): pide las películas a TMDB y las guarda en el ESTADO.
    3. Cada vez que cambia el estado (búsqueda, género, orden…) se llama a paintGrid(),
       que vuelve a pintar las tarjetas a partir del estado.
   ========================================================= */

/**
 * @param {{ list: string, pages: number, texts: {eyebrow,title,subtitle} }} options
 *   list   Lista de TMDB ('now_playing', 'popular'…)
 *   pages  Cuántas páginas de 20 películas se piden
 *   texts  Textos de la cabecera de la página
 */
function createMovieBrowser({ list, pages, texts }) {
  // Decisión: los datos viven en este objeto `state`, no en el HTML,
  // porque así el HTML siempre se puede volver a generar a partir de él (y no leer el DOM para saber qué hay).
  let state = null;
  let root = null;
  let session = null;
  let abort = null;       // AbortController de la carga en curso
  let modal = null;       // Instancia de bootstrap.Modal
  let lastFocus = null;   // Elemento que tenía el foco antes de abrir el modal

  const $ = (ref) => root.querySelector(`[data-ref="${ref}"]`);

  /** Invitado: ve el botón y al pulsarlo se le invita a iniciar sesión. Usuario: puede guardar. Admin: no lo ve. */
  const canSave = () => session?.role === ROLES.USER || session?.role === ROLES.GUEST;
  const isSaved = (id) => state.saved.includes(id);
  const findMovie = (id) => state.movies.find((movie) => movie.id === id);

  /* ---------- Carga de datos ---------- */

  async function load() {
    abort?.abort();
    abort = new AbortController();
    const { signal } = abort;

    state.status = 'loading';
    paint();

    try {
      state.movies = await TmdbModel.getList(list, { pages, signal });
      state.status = 'ready';
    } catch (error) {
      if (error.name === 'AbortError') return; // el usuario se ha ido de la página: no hay que hacer nada
      state.status = 'error';
      // Decisión: el mensaje se enseña en la página (y no solo con console.error),
      // porque un error que solo aparece en la consola el usuario no lo ve.
      state.error = error instanceof TmdbError ? error.message : 'Ha ocurrido un error inesperado.';
    }

    if (signal.aborted) return;
    if (state.status === 'ready') $('genres').innerHTML = chipsGenero(genreCounts(state.movies));
    paint();
  }

  /* ---------- Pintar ---------- */

  /** Pinta la página según el estado de la carga. */
  function paint() {
    const ready = state.status === 'ready';
    $('search').disabled = !ready;
    $('sort').disabled = !ready;
    $('grid').setAttribute('aria-busy', String(state.status === 'loading'));

    if (state.status === 'loading') {
      $('count').textContent = 'Cargando películas…';
      $('grid').innerHTML = tarjetasCargando(10);
    } else if (state.status === 'error') {
      $('count').textContent = '';
      $('grid').innerHTML = estadoError(state.error);
    } else {
      markActiveGenre();
      paintGrid();
    }
  }

  /** Vuelve a pintar las tarjetas a partir del estado (búsqueda + género + orden). */
  function paintGrid() {
    const visible = queryMovies(state.movies, state);
    $('count').textContent = textoResultados(visible.length, state.movies.length);
    $('grid').innerHTML = visible.length
      ? visible.map((movie) => tarjetaPelicula(movie, { saved: isSaved(movie.id), canSave: canSave() })).join('')
      : estadoVacio();
  }

  /** Marca el botón del género activo. */
  function markActiveGenre() {
    // Decisión: classList.toggle con un segundo argumento, porque pone o quita la clase según una condición
    // en una sola línea (y no reescribir className, que borraría las demás clases del botón).
    root.querySelectorAll('[data-action="genre"]').forEach((chip) => {
      const active = chip.dataset.genre === state.genre;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
  }

  /** Actualiza todos los botones de guardar de una película (tarjeta y modal) sin repintar la lista. */
  function markSaved(id, saved) {
    const { label, text } = textoGuardar(saved);
    root.querySelectorAll(`[data-action="toggle-save"][data-id="${id}"]`).forEach((button) => {
      button.classList.toggle('is-saved', saved);
      button.setAttribute('aria-pressed', String(saved));
      button.setAttribute('aria-label', label);
      button.title = label;
      const textEl = button.querySelector('.btn-save-text');
      if (textEl) textEl.textContent = text;
    });
  }

  /* ---------- Acciones ---------- */

  function toggleSave(id) {
    if (session.role === ROLES.GUEST) {
      $('notice').innerHTML = avisoInvitado();
      return;
    }
    const movie = findMovie(id);
    if (!movie) return;
    const { saved, list: savedList } = WatchlistModel.toggle(session.username, movie);
    state.saved = savedList.map(({ id: savedId }) => savedId);
    markSaved(id, saved);
  }

  function openModal(id) {
    const movie = findMovie(id);
    if (!movie) return;
    lastFocus = document.activeElement;
    $('modal-content').innerHTML = peliculaDesplegada(movie, { saved: isSaved(id), canSave: canSave() });
    modal.show();
  }

  function setGenre(genre) {
    state.genre = genre;
    markActiveGenre();
    paintGrid();
  }

  function clearFilters() {
    state.search = '';
    $('search').value = '';
    setGenre('');
  }

  /* ---------- Eventos ---------- */

  // Decisión: delegación de eventos. Un solo listener en la página atiende los clics de todas las
  // tarjetas y botones, también de los que se crean después al repintar
  // (y no un listener por tarjeta, que habría que volver a poner cada vez que cambia la lista).
  function onClick(event) {
    const button = event.target.closest('[data-action]');

    switch (button?.dataset.action) {
      case 'genre': return setGenre(button.dataset.genre);
      case 'retry': return load();
      case 'clear-filters': return clearFilters();
      case 'toggle-save': return toggleSave(Number(button.dataset.id)); // el botón del modal
      case 'login':
        SessionModel.clear();
        return navigate(LOGIN);
    }

    // Clic en cualquier parte de una tarjeta → detalle
    const card = event.target.closest('.movie-card[data-id]');
    if (card) openModal(Number(card.dataset.id));
  }

  // El botón de guardar está DENTRO de la tarjeta: su clic sube (burbujea) hasta la página
  // y onClick abriría también el modal.
  // Decisión: stopPropagation en la rejilla, que está entre el botón y la página, para que el clic
  // se quede aquí (y no comprobar en onClick el orden de cada caso, que es más fácil de romper).
  function onGridClick(event) {
    const button = event.target.closest('[data-action="toggle-save"]');
    if (!button) return;
    event.stopPropagation();
    toggleSave(Number(button.dataset.id));
  }

  // Decisión: evento input, porque salta con cada letra (también al pegar o borrar)
  // (y no change, que solo salta al salir del campo, ni keyup, que no detecta pegar con el ratón).
  function onInput(event) {
    if (!event.target.matches('[data-ref="search"]')) return;
    state.search = event.target.value;
    paintGrid();
  }

  function onChange(event) {
    if (!event.target.matches('[data-ref="sort"]')) return;
    state.sort = event.target.value;
    paintGrid();
  }

  /** Atajos de teclado: "/" va al buscador y Escape lo vacía. */
  function onKeydown(event) {
    const search = $('search');
    const typing = event.target.matches('input, textarea, select');

    if (event.key === '/' && !typing && !search.disabled && !root.querySelector('.modal.show')) {
      event.preventDefault(); // que no escriba la "/" en el buscador
      search.focus();
    } else if (event.key === 'Escape' && event.target === search && search.value) {
      search.value = '';
      state.search = '';
      paintGrid();
    }
  }

  /** Al cerrar el modal, el foco vuelve a la tarjeta (importante para quien usa el teclado). */
  function onModalHidden() {
    lastFocus?.focus?.();
    lastFocus = null;
  }

  /* ---------- Contrato del router ---------- */

  return {
    render(outlet) {
      root = outlet;
      session = SessionModel.get();
      state = {
        status: 'loading',
        error: '',
        movies: [],
        search: '',
        genre: '',
        sort: 'popular',
        saved: session?.role === ROLES.USER ? WatchlistModel.getAll(session.username).map(({ id }) => id) : [],
      };

      outlet.innerHTML = cuerpoCartelera({ ...texts, sortOptions: SORT_OPTIONS });

      outlet.addEventListener('click', onClick);
      outlet.addEventListener('input', onInput);
      outlet.addEventListener('change', onChange);
      $('grid').addEventListener('click', onGridClick);
      document.addEventListener('keydown', onKeydown);

      const modalEl = $('modal');
      modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
      modalEl.addEventListener('hidden.bs.modal', onModalHidden);

      load();
    },

    destroy() {
      abort?.abort();
      root?.removeEventListener('click', onClick);
      root?.removeEventListener('input', onInput);
      root?.removeEventListener('change', onChange);
      document.removeEventListener('keydown', onKeydown);

      disposeModal(modal);
      root = modal = abort = lastFocus = state = session = null;
    },
  };
}

const cartelera = createMovieBrowser({
  list: 'now_playing',
  pages: 2,
  texts: {
    eyebrow: 'Ahora en cines',
    title: 'En cartelera',
    subtitle: 'Las películas que se proyectan esta semana en los cines de España.',
  },
});

const catalogo = createMovieBrowser({
  list: 'popular',
  pages: 5,
  texts: {
    eyebrow: 'Para ver cuando quieras',
    title: 'Catálogo',
    subtitle: 'Las películas más populares del momento. Busca, filtra por género y guarda las que te interesen.',
  },
});

/* =========================================================
   2. Login
   Valida el formulario, autentica con UserModel y abre la sesión con SessionModel.
   ========================================================= */

const loginPage = (() => {
  let root = null;
  let busy = false;

  const $ = (ref) => root.querySelector(`[data-ref="${ref}"]`);

  function showError(message) {
    $('alert').innerHTML = message ? loginError(message) : '';
  }

  function setBusy(value) {
    busy = value;
    $('submit').disabled = value;
    $('spinner').classList.toggle('d-none', !value);
    $('submit-text').textContent = value ? 'Entrando…' : 'Iniciar sesión';
  }

  /** Marca los campos vacíos. Devuelve true si el formulario es válido. */
  function validate(form) {
    let valid = true;
    for (const input of form.querySelectorAll('input[required]')) {
      const empty = !input.value.trim();
      input.classList.toggle('is-invalid', empty);
      input.setAttribute('aria-invalid', String(empty));
      if (empty) valid = false;
    }
    if (!valid) form.querySelector('.is-invalid')?.focus();
    return valid;
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    showError('');
    if (!validate(form)) return;

    setBusy(true);
    try {
      const user = await UserModel.authenticate(form.username.value, form.password.value);
      if (!user) {
        setBusy(false);
        showError('Usuario o contraseña incorrectos.');
        form.password.value = '';
        form.password.focus();
        return;
      }
      SessionModel.start(user);
      navigate(HOME);
    } catch {
      setBusy(false);
      showError('No se ha podido iniciar sesión. Inténtalo de nuevo.');
    }
  }

  function onInput(event) {
    // Quita el aviso de campo vacío al escribir
    if (event.target.matches('.is-invalid') && event.target.value.trim()) {
      event.target.classList.remove('is-invalid');
      event.target.setAttribute('aria-invalid', 'false');
    }
  }

  function onClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    switch (button.dataset.action) {
      case 'guest':
        SessionModel.startAsGuest();
        navigate(HOME);
        break;

      case 'toggle-password': {
        const input = root.querySelector('#login-password');
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.textContent = show ? 'Ocultar' : 'Mostrar';
        button.setAttribute('aria-pressed', String(show));
        break;
      }

      case 'fill': {
        const form = $('form');
        form.username.value = button.dataset.username;
        form.password.value = button.dataset.password;
        form.querySelectorAll('.is-invalid').forEach((i) => i.classList.remove('is-invalid'));
        showError('');
        $('submit').focus();
        break;
      }
    }
  }

  return {
    render(outlet) {
      root = outlet;
      busy = false;
      outlet.innerHTML = login({ demoCredentials: DEMO_CREDENTIALS });

      $('form').addEventListener('submit', onSubmit);
      $('form').addEventListener('input', onInput);
      outlet.addEventListener('click', onClick);

      outlet.querySelector('#login-username').focus();
    },

    destroy() {
      root?.removeEventListener('click', onClick);
      root = null;
    },
  };
})();

/* =========================================================
   3. Ver más tarde (los favoritos del enunciado). Solo rol usuario.
   Las películas se leen de localStorage, así que siguen ahí al recargar o cambiar de página.
   ========================================================= */

const verMasTarde = (() => {
  let root = null;
  let session = null;
  let saved = [];         // Estado: películas guardadas
  let modal = null;
  let lastFocus = null;

  const $ = (ref) => root.querySelector(`[data-ref="${ref}"]`);
  const findMovie = (id) => saved.find((movie) => movie.id === id);

  /** Vuelve a pintar el resumen y las tarjetas a partir del estado. */
  function paint() {
    const list = WatchlistModel.sortedBySaved(saved);
    $('summary').innerHTML = resumenGuardadas(WatchlistModel.stats(list));
    $('grid').innerHTML = list.length
      ? list.map((movie) => tarjetaPelicula(movie, { saved: true, canSave: true })).join('')
      : estadoSinGuardadas();
  }

  function remove(id) {
    saved = WatchlistModel.remove(session.username, id);
    paint();
  }

  function openModal(id) {
    const movie = findMovie(id);
    if (!movie) return;
    lastFocus = document.activeElement;
    $('modal-content').innerHTML = peliculaDesplegada(movie, { saved: true, canSave: true });
    modal.show();
  }

  function onClick(event) {
    // Quitar: el botón está dentro de la tarjeta, así que se comprueba ANTES que el clic en la tarjeta
    const button = event.target.closest('[data-action="toggle-save"]');
    if (button) {
      // Si se quita desde el modal, se cierra: la película ya no está en la lista
      if (button.closest('.modal')) modal.hide();
      remove(Number(button.dataset.id));
      return;
    }

    const card = event.target.closest('.movie-card[data-id]');
    if (card) openModal(Number(card.dataset.id));
  }

  /** Al cerrar el modal, el foco vuelve a la tarjeta; si se ha quitado, al principio de la página (<main>). */
  function onModalHidden() {
    (lastFocus?.isConnected ? lastFocus : root)?.focus?.();
    lastFocus = null;
  }

  return {
    render(outlet) {
      root = outlet;
      session = SessionModel.get();
      saved = WatchlistModel.getAll(session.username);

      outlet.innerHTML = cuerpoVerMasTarde();
      outlet.addEventListener('click', onClick);

      const modalEl = $('modal');
      modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
      modalEl.addEventListener('hidden.bs.modal', onModalHidden);

      paint();
    },

    destroy() {
      root?.removeEventListener('click', onClick);
      disposeModal(modal);
      root = modal = lastFocus = session = null;
      saved = [];
    },
  };
})();

/* =========================================================
   4. Páginas sencillas
   ========================================================= */

const ERROR_MESSAGES = {
  403: { title: 'Acceso denegado', text: 'Tu rol no tiene permiso para ver esta página.' },
  404: { title: 'Página no encontrada', text: 'La página que buscas no existe.' },
};

const errorPage = {
  render(outlet, { code }) {
    outlet.innerHTML = paginaMensaje({ code, ...(ERROR_MESSAGES[code] ?? ERROR_MESSAGES[404]), link: true });
  },
};

const admin = {
  render(outlet) {
    outlet.innerHTML = paginaMensaje({
      title: 'Panel de administración',
      text: 'Panel decorativo: estadísticas y gestión de ejemplo, sin funcionalidad real.',
    });
  },
};

/** Páginas que usa el router. Los nombres coinciden con `page` en la tabla de rutas (rutas.js). */
export const paginas = { login: loginPage, cartelera, catalogo, verMasTarde, admin, error: errorPage };

/* =========================================================
   5. Navbar y footer
   ========================================================= */

let navListening = false;

function onNavClick(event) {
  if (event.target.closest('[data-action="logout"]')) {
    SessionModel.clear();
    navigate(LOGIN);
  }
}

/**
 * Vuelve a pintar la navbar tras cada navegación.
 * Los enlaces salen de la tabla de rutas: las que tienen `nav` y permiten el rol actual.
 */
export function pintarNav(route, path, session) {
  const container = document.getElementById('app-navbar');
  if (route.hideNavbar || !session) {
    container.innerHTML = '';
    return;
  }

  const links = routes
    .filter((r) => r.nav && r.roles?.includes(session.role))
    .map((r) => ({ path: r.path, label: r.nav }));

  container.innerHTML = nav({ links, activePath: path, session, homePath: HOME });

  if (!navListening) {
    container.addEventListener('click', onNavClick);
    navListening = true;
  }
}

export function pintarFooter() {
  document.getElementById('app-footer').innerHTML = footer();
}
