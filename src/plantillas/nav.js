/**
 * Plantilla: barra de navegación.
 * Recibe los enlaces que puede ver el rol actual y la sesión.
 */
import { escapeHTML } from '../utils/utils.js';
import { ROLES, ROLE_LABELS } from '../config/config.js';

/**
 * @param {{ links: {path,label}[], activePath: string, session: object, homePath: string }} datos
 */
export function nav({ links, activePath, session, homePath }) {
  const items = links
    .map(({ path, label }) => {
      const active = path === activePath;
      return `
        <li class="nav-item">
          <a class="nav-link ${active ? 'active' : ''}" ${active ? 'aria-current="page"' : ''} href="#${path}">
            ${escapeHTML(label)}
          </a>
        </li>`;
    })
    .join('');

  const isGuest = session.role === ROLES.GUEST;

  return `
    <nav class="navbar navbar-expand-md" aria-label="Navegación principal">
      <div class="container">
        <a class="navbar-brand" href="#${homePath}">Cartelera</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#main-nav"
                aria-controls="main-nav" aria-expanded="false" aria-label="Abrir menú">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="main-nav">
          <ul class="navbar-nav me-auto">${items}</ul>
          <div class="d-flex align-items-center gap-3 py-2 py-md-0">
            <span class="small text-muted-app">
              ${escapeHTML(session.name)}
              <span class="role-badge role-${session.role}">${ROLE_LABELS[session.role]}</span>
            </span>
            <button type="button" class="btn btn-sm btn-outline-light" data-action="logout">
              ${isGuest ? 'Iniciar sesión' : 'Cerrar sesión'}
            </button>
          </div>
        </div>
      </div>
    </nav>`;
}
