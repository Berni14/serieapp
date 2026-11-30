/**
 * Controlador de la navbar. Se ejecuta tras cada navegación (router.afterEach).
 * Los enlaces salen de la tabla de rutas: las que tienen `nav` y permiten el rol actual.
 */
import { routes, HOME, LOGIN } from '../routes/routes.js';
import { router } from '../routes/index.js';
import { SessionModel } from '../models/SessionModel.js';
import { NavbarView } from '../views/components/NavbarView.js';

let listening = false;

function onClick(event) {
  if (event.target.closest('[data-action="logout"]')) {
    SessionModel.clear();
    router.navigate(LOGIN);
  }
}

export function updateNavbar(route, path, session) {
  const container = document.getElementById('app-navbar');
  if (!container) return;

  if (route.hideNavbar || !session) {
    container.innerHTML = '';
    return;
  }

  const links = routes
    .filter((r) => r.nav && r.roles?.includes(session.role))
    .map((r) => ({ path: r.path, label: r.nav }));

  container.innerHTML = NavbarView({ links, activePath: path, session, homePath: HOME });

  if (!listening) {
    container.addEventListener('click', onClick);
    listening = true;
  }
}
