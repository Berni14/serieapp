/**
 * RUTAS: router hash (#/ruta) y permisos por rol.
 *
 * Por cada navegación:
 *  1. Busca la ruta que coincide con el hash.
 *  2. Aplica redirecciones y permisos por rol.
 *  3. Destruye la página anterior y pinta la nueva en <main id="app">.
 *  4. Avisa a afterEach (la navbar se vuelve a pintar).
 *
 * Cada página (en controlador.js) es un objeto { render(outlet, props), destroy() }.
 */
import { ROLES, ALL_ROLES } from '../config/config.js';
import { SessionModel } from '../modelo/modelo.js';

export const HOME = '/cartelera';
export const LOGIN = '/login';
const FORBIDDEN = '/403';

/**
 * Tabla de rutas.
 *  - page        Nombre de la página en controlador.js
 *  - roles       Roles con acceso. Sin `roles` = ruta pública
 *  - publicOnly  Solo sin sesión (login). Con sesión redirige a la home
 *  - hideNavbar  Oculta la barra de navegación
 *  - nav         Texto del enlace en la navbar (si no hay, no sale en el menú)
 *  - props       Datos fijos que se pasan a la página
 *  - redirect    Función (session) => path. La ruta solo redirige
 */
export const routes = [
  { path: '/', redirect: (session) => (session ? HOME : LOGIN) },
  { path: LOGIN, title: 'Iniciar sesión', page: 'login', publicOnly: true, hideNavbar: true },
  { path: '/cartelera', title: 'Cartelera', page: 'cartelera', roles: ALL_ROLES, nav: 'Cartelera' },
  { path: '/catalogo', title: 'Catálogo', page: 'catalogo', roles: ALL_ROLES, nav: 'Catálogo' },
  { path: '/ver-mas-tarde', title: 'Ver más tarde', page: 'verMasTarde', roles: [ROLES.USER], nav: 'Ver más tarde' },
  { path: '/admin', title: 'Administración', page: 'admin', roles: [ROLES.ADMIN], nav: 'Administración' },
  { path: FORBIDDEN, title: 'Acceso denegado', page: 'error', props: { code: 403 } },
];

const notFoundRoute = { path: '*', title: 'Página no encontrada', page: 'error', props: { code: 404 } };

/** ¿Puede la sesión actual entrar en la ruta? Devuelve { allowed } o { allowed: false, redirect }. */
function canAccess(route, session) {
  if (route.publicOnly) return session ? { allowed: false, redirect: HOME } : { allowed: true };
  if (!route.roles) return { allowed: true };                             // pública (403, 404)
  if (!session) return { allowed: false, redirect: LOGIN };
  if (!route.roles.includes(session.role)) return { allowed: false, redirect: FORBIDDEN };
  return { allowed: true };
}

/** '#/catalogo?x=1' → '/catalogo' */
const pathFromHash = (hash) => '/' + hash.replace(/^#\/?/, '').split('?')[0];

let pages = {};
let outlet = null;
let afterEach = () => {};
let current = null;

/** Arranca el router. Se llama una vez desde app.js. */
export function startRouter(options) {
  ({ pages, outlet, afterEach } = options);
  window.addEventListener('hashchange', resolve);
  resolve();
}

/** Navega a una ruta. Con replace no deja entrada en el historial. */
export function navigate(path, { replace = false } = {}) {
  if (location.hash === '#' + path) resolve();
  else if (replace) location.replace('#' + path); // dispara hashchange
  else location.hash = path;                      // dispara hashchange
}

function resolve() {
  const path = pathFromHash(location.hash);
  const session = SessionModel.get();
  const route = routes.find((r) => r.path === path) ?? notFoundRoute;

  if (route.redirect) return navigate(route.redirect(session), { replace: true });

  const access = canAccess(route, session);
  if (!access.allowed) return navigate(access.redirect, { replace: true });

  current?.destroy?.();
  current = pages[route.page];
  outlet.innerHTML = '';
  document.title = `${route.title} · Cartelera`;
  current.render(outlet, route.props ?? {});

  afterEach(route, path, session);
  outlet.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
