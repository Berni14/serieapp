/**
 * Vista del login: formulario de usuario/admin, acceso como invitado y credenciales de prueba.
 * Solo genera HTML; el controlador gestiona los eventos y los estados.
 */
import { escapeHTML } from '../utils/dom.js';
import { ROLE_LABELS } from '../config/roles.js';

export function LoginView({ demoCredentials = [] } = {}) {
  const demos = demoCredentials
    .map(({ username, password, role }) => `
      <li>
        <button type="button" class="demo-fill" data-action="fill"
                data-username="${escapeHTML(username)}" data-password="${escapeHTML(password)}">
          <span class="role-badge role-${role}">${ROLE_LABELS[role]}</span>
          <code>${escapeHTML(username)}</code> / <code>${escapeHTML(password)}</code>
        </button>
      </li>`)
    .join('');

  return `
    <section class="login-page">
      <div class="login-card card p-4 p-sm-5">
        <h1 class="login-title text-center mb-0">Cartelera</h1>
        <p class="text-muted-app text-center mb-4">Inicia sesión para guardar tus películas</p>

        <div class="login-alert" data-ref="alert" aria-live="polite"></div>

        <form class="login-form" data-ref="form" novalidate>
          <div class="mb-3">
            <label for="login-username" class="form-label">Usuario</label>
            <input type="text" class="form-control" id="login-username" name="username"
                   autocomplete="username" autocapitalize="none" spellcheck="false" required>
            <div class="invalid-feedback">Escribe tu usuario.</div>
          </div>

          <div class="mb-4">
            <label for="login-password" class="form-label">Contraseña</label>
            <div class="input-group has-validation">
              <input type="password" class="form-control" id="login-password" name="password"
                     autocomplete="current-password" required>
              <button type="button" class="btn btn-outline-light" data-action="toggle-password"
                      aria-controls="login-password" aria-pressed="false">Mostrar</button>
              <div class="invalid-feedback">Escribe tu contraseña.</div>
            </div>
          </div>

          <button type="submit" class="btn btn-primary w-100" data-ref="submit">
            <span class="spinner-border spinner-border-sm me-2 d-none" aria-hidden="true" data-ref="spinner"></span>
            <span data-ref="submit-text">Iniciar sesión</span>
          </button>
        </form>

        <div class="login-divider my-4"><span>o</span></div>

        <button type="button" class="btn btn-outline-light w-100" data-action="guest">
          Entrar como invitado
        </button>
        <p class="small text-muted-app text-center mt-2 mb-0">
          Como invitado puedes ver la cartelera y el catálogo.
        </p>

        ${demos ? `
        <details class="login-demo mt-4">
          <summary>Cuentas de prueba</summary>
          <ul class="list-unstyled mt-2 mb-0">${demos}</ul>
        </details>` : ''}
      </div>
    </section>`;
}

/** HTML del aviso de error. */
export function LoginErrorView(message) {
  return `<div class="alert alert-danger py-2" role="alert">${escapeHTML(message)}</div>`;
}
