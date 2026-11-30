/**
 * Router hash (#/ruta).
 *
 * Por cada navegación:
 *  1. Busca la ruta que coincide con el hash (con parámetros).
 *  2. Aplica redirecciones y guards por rol.
 *  3. Destruye el controlador anterior.
 *  4. Carga el CSS de la página y su controlador (import dinámico).
 *  5. Llama a controller.render(outlet, { params, props }).
 *  6. Ejecuta los hooks afterEach (navbar, etc.).
 *
 * Contrato de un controlador:
 *   export default { render(outlet, { params, props }) {}, destroy() {} }   // destroy opcional
 */
import { canAccess } from './guards.js';

/** Compara un patrón ('/pelicula/:id') con una ruta ('/pelicula/42'). Devuelve params o null. */
export function matchPath(pattern, path) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = path.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const p = patternParts[i];
    if (p.startsWith(':')) {
      try {
        params[p.slice(1)] = decodeURIComponent(pathParts[i]);
      } catch {
        return null; // codificación % inválida
      }
    } else if (p !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

/** Extrae la ruta del hash: '#/catalogo?page=2' -> '/catalogo' */
export function pathFromHash(hash) {
  const path = hash.replace(/^#/, '').split('?')[0];
  return path.startsWith('/') ? path : '/' + path;
}

export class Router {
  #routes;
  #notFound;
  #outlet;
  #getSession;
  #hooks = [];
  #current = null;
  #navId = 0;

  constructor({ routes, notFound, outlet, getSession, appName = 'Cartelera' }) {
    this.#routes = routes;
    this.#notFound = notFound;
    this.#outlet = outlet;
    this.#getSession = getSession;
    this.appName = appName;
  }

  /** Registra una función que se ejecuta tras cada navegación: fn(route, path, session) */
  afterEach(fn) {
    this.#hooks.push(fn);
  }

  start() {
    window.addEventListener('hashchange', () => this.#resolve());
    this.#resolve();
  }

  /** Navega a una ruta. Con replace no deja entrada en el historial. */
  navigate(path, { replace = false } = {}) {
    const target = '#' + path;
    if (location.hash === target) {
      this.#resolve();
    } else if (replace) {
      location.replace(target); // dispara hashchange
    } else {
      location.hash = path;     // dispara hashchange
    }
  }

  #match(path) {
    for (const route of this.#routes) {
      const params = matchPath(route.path, path);
      if (params) return { route, params };
    }
    return { route: this.#notFound, params: {} };
  }

  async #resolve() {
    const navId = ++this.#navId;
    const path = pathFromHash(location.hash || '#/');
    const session = this.#getSession();
    const { route, params } = this.#match(path);

    if (route.redirect) {
      this.navigate(route.redirect(session), { replace: true });
      return;
    }

    const access = canAccess(route, session);
    if (!access.allowed) {
      this.navigate(access.redirect, { replace: true });
      return;
    }

    try {
      const [{ default: controller }] = await Promise.all([route.load(), this.#loadCss(route.css)]);
      if (navId !== this.#navId) return; // hubo otra navegación mientras cargaba

      await this.#current?.destroy?.();
      this.#current = controller;
      this.#outlet.innerHTML = '';
      document.title = route.title ? `${route.title} · ${this.appName}` : this.appName;

      await controller.render(this.#outlet, { params, props: route.props ?? {} });
    } catch (error) {
      console.error('[Router] Error al cargar la ruta', path, error);
      if (navId !== this.#navId) return;
      this.#outlet.innerHTML =
        '<div class="alert alert-danger" role="alert">No se ha podido cargar la página.</div>';
    }

    this.#hooks.forEach((fn) => fn(route, path, session));
    this.#outlet.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /** Cambia el <link id="page-css"> y espera a que cargue para evitar parpadeos. */
  #loadCss(name) {
    const link = document.getElementById('page-css');
    const href = name ? `assets/css/pages/${name}.css` : '';
    if (!link || link.getAttribute('href') === href) return Promise.resolve();
    if (!href) {
      link.removeAttribute('href');
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      link.onload = link.onerror = () => resolve();
      link.href = href;
    });
  }
}
